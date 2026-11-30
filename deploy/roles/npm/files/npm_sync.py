#!/usr/bin/env python3
"""Make Nginx Proxy Manager match the wanted proxy hosts, through its API.

Run on the machine by the npm role (deploy/roles/npm). Standard library only.

    npm_sync.py wanted.json [--check]

wanted.json:
    {"api": "http://127.0.0.1:8081", "forward_host": "127.0.0.1",
     "letsencrypt_email": "...", "dns_provider": "acmedns",
     "dns_propagation_seconds": 30,
     "custom_certificates": [{"cn": "example.org", "names": ["example.org", "*.example.org"]}],
     "hosts": [{"domains": ["www.example.org"], "port": 18080,
                "advanced_config": "", "websocket": false,
                "ssl_forced": true, "certificate_id": 0,
                "hsts": true, "hsts_subdomains": false}]}

ssl_forced (default true), HTTP/2 and HSTS (hsts, default false) only apply
when the host has a certificate. certificate_id: use this NPM certificate
instead of looking for one (it must exist); 0 or absent = look for one.

Credentials come from the environment: NPM_IDENTITY and NPM_SECRET (an NPM
user's e-mail and password), or NPM_TOKEN. The DNS challenge credentials, if
a certificate has to be requested: NPM_DNS_CREDENTIALS.

For each wanted host, it:
  1. finds a certificate that covers all its names (a wildcard counts), or
     asks NPM for one (Let's Encrypt, DNS challenge) when dns_provider is set;
  2. creates the proxy host, or updates the one that already serves these
     names, only if something differs.
It never deletes anything. Prints a JSON report: {"changed", "actions", "warnings"}.

custom_certificates: certificates uploaded to NPM ("Custom", for example by
acme.sh's deploy hook). NPM only records their common name, so their real
list of names is given here. Each one is found by "cn" (every custom
certificate with this common name: the one that expires last is used) or by
"id" (its number in NPM).
"""
import json
import os
import sys
import urllib.error
import urllib.request

# Fields this script manages on a proxy host; anything else is left alone.
MANAGED = ("domain_names", "forward_scheme", "forward_host", "forward_port",
           "certificate_id", "ssl_forced", "http2_support", "block_exploits",
           "allow_websocket_upgrade", "advanced_config", "caching_enabled",
           "access_list_id", "hsts_enabled", "hsts_subdomains")


class Api:
    def __init__(self, base):
        self.base = base.rstrip("/")
        self.token = None

    def call(self, method, path, body=None, timeout=60):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + "/api" + path, data=data, method=method)
        req.add_header("Content-Type", "application/json")
        if self.token:
            req.add_header("Authorization", "Bearer " + self.token)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read()
        except urllib.error.HTTPError as err:
            detail = err.read().decode(errors="replace")[:500]
            raise SystemExit(f"NPM API {method} {path}: HTTP {err.code}: {detail}")
        except urllib.error.URLError as err:
            raise SystemExit(f"NPM API unreachable at {self.base}: {err.reason}. This runs on the "
                             "machine itself: NPM's admin port must be published there "
                             "(npm_api_url in deploy/group_vars/all/main.yml, deploy/README.md).")
        return json.loads(raw) if raw else None

    def login(self):
        token = os.environ.get("NPM_TOKEN")
        if not token:
            identity, secret = os.environ.get("NPM_IDENTITY"), os.environ.get("NPM_SECRET")
            if not identity or not secret:
                raise SystemExit("Set NPM_IDENTITY and NPM_SECRET (or NPM_TOKEN).")
            token = self.call("POST", "/tokens", {"identity": identity, "secret": secret})["token"]
        self.token = token


def covers(cert_names, domain):
    """True if a certificate name list covers this domain (exact or wildcard)."""
    names = {n.lower() for n in cert_names}
    domain = domain.lower()
    return domain in names or ("." in domain and "*." + domain.split(".", 1)[1] in names)


def find_certificate(certs, domains):
    usable = [c for c in certs if all(covers(c.get("domain_names", []), d) for d in domains)]
    # The one that expires last, if several.
    usable.sort(key=lambda c: c.get("expires_on") or "", reverse=True)
    return usable[0]["id"] if usable else 0


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    check = "--check" in sys.argv
    if len(args) != 1:
        raise SystemExit(__doc__)
    with open(args[0], encoding="utf-8") as fh:
        wanted = json.load(fh)

    api = Api(wanted["api"])
    api.login()
    certs = api.call("GET", "/nginx/certificates") or []
    hosts = api.call("GET", "/nginx/proxy-hosts") or []
    actions, warnings = [], []

    for custom in wanted.get("custom_certificates") or []:
        if "id" in custom:
            label = f"#{custom['id']}"
            found = [c for c in certs if c["id"] == int(custom["id"])]
        else:
            label = custom["cn"]
            found = [c for c in certs if c.get("provider") == "other"
                     and custom["cn"].lower() in [n.lower() for n in c.get("domain_names") or []]]
        if not found:
            warnings.append(f"custom certificate {label} not found in NPM, or this NPM user cannot "
                            "see it (Item Visibility: All Items).")
        for cert in found:
            cert["domain_names"] = list(custom["names"])

    for want in wanted["hosts"]:
        domains = sorted(d.lower() for d in want["domains"])
        label = domains[0]
        try:
            sync_host(api, want, domains, label, wanted, certs, hosts, actions, warnings, check)
        except SystemExit as err:
            hint = ""
            if "403" in str(err) and want.get("advanced_config"):
                hint = (" This host has an advanced configuration: NPM only lets an admin "
                        "account set one (Users > the deployment user > Roles: Administrator).")
            raise SystemExit(f"{label}: {err}{hint} Done before: {actions or 'nothing'}")

    print(json.dumps({"changed": bool(actions) and not check, "actions": actions, "warnings": warnings}))


def sync_host(api, want, domains, label, wanted, certs, hosts, actions, warnings, check):
    """Certificate and proxy host of one wanted host (see the module docstring)."""
    forced = int(want.get("certificate_id") or 0)
    if forced:
        cert = next((c for c in certs if c["id"] == forced), None)
        if cert is None:
            raise SystemExit(f"certificate #{forced} (certificate_id) not found in NPM, or this NPM "
                             "user cannot see it (Item Visibility: All Items).")
        missing = [d for d in domains if not covers(cert.get("domain_names") or [], d)]
        if missing:
            warnings.append(f"{label}: certificate #{forced} does not list {', '.join(missing)} "
                            "(for a Custom certificate NPM only records its first name: check it covers them).")
        cert_id = forced
    else:
        cert_id = find_certificate(certs, domains)
    if not cert_id:
        provider = wanted.get("dns_provider") or ""
        if not provider:
            warnings.append(f"{label}: no certificate covers {', '.join(domains)} and no DNS "
                            "provider is set: served in HTTP only. Create the certificate in NPM.")
        elif check:
            actions.append(f"{label}: would request a certificate ({provider})")
        else:
            cert = api.call("POST", "/nginx/certificates", {
                "provider": "letsencrypt",
                "nice_name": label,
                "domain_names": domains,
                "meta": {
                    "letsencrypt_email": wanted.get("letsencrypt_email", ""),
                    "letsencrypt_agree": True,
                    "dns_challenge": True,
                    "dns_provider": provider,
                    "dns_provider_credentials": os.environ.get("NPM_DNS_CREDENTIALS", ""),
                    "propagation_seconds": int(wanted.get("dns_propagation_seconds", 30)),
                },
            }, timeout=600)
            cert_id = cert["id"]
            certs.append(cert)
            actions.append(f"{label}: certificate requested (#{cert_id})")

    body = {
        "domain_names": domains,
        "forward_scheme": "http",
        "forward_host": wanted["forward_host"],
        "forward_port": int(want["port"]),
        "certificate_id": cert_id,
        "ssl_forced": bool(cert_id) and bool(want.get("ssl_forced", True)),
        "http2_support": bool(cert_id),
        # NPM only sends HSTS with a certificate and SSL forced.
        "hsts_enabled": bool(cert_id) and bool(want.get("ssl_forced", True)) and bool(want.get("hsts", False)),
        "hsts_subdomains": bool(cert_id) and bool(want.get("ssl_forced", True)) and bool(want.get("hsts", False))
                           and bool(want.get("hsts_subdomains", False)),
        "block_exploits": True,
        "allow_websocket_upgrade": bool(want.get("websocket", False)),
        "advanced_config": want.get("advanced_config", ""),
        "caching_enabled": False,
        "access_list_id": 0,
    }

    same = [h for h in hosts if sorted(d.lower() for d in h["domain_names"]) == domains]
    overlap = [h for h in hosts if set(d.lower() for d in h["domain_names"]) & set(domains)]
    current = (same or overlap or [None])[0]
    if len(overlap) > 1:
        warnings.append(f"{label}: several NPM hosts share these names "
                        f"(#{', #'.join(str(h['id']) for h in overlap)}); only #{current['id']} is managed.")

    if current is None:
        if check:
            actions.append(f"{label}: would create the proxy host")
        else:
            created = api.call("POST", "/nginx/proxy-hosts", dict(body, meta={}, locations=[]))
            hosts.append(created)
            actions.append(f"{label}: proxy host created (#{created['id']})")
        return

    diff = [k for k in MANAGED
            if (sorted(current.get(k) or []) if k == "domain_names" else current.get(k)) != body[k]
            and not (isinstance(body[k], bool) and bool(current.get(k)) == body[k])]
    if diff:
        if check:
            actions.append(f"{label}: would update #{current['id']} ({', '.join(diff)})")
        else:
            api.call("PUT", f"/nginx/proxy-hosts/{current['id']}", body)
            actions.append(f"{label}: proxy host #{current['id']} updated ({', '.join(diff)})")
    if not current.get("enabled", True):
        if check:
            actions.append(f"{label}: would enable #{current['id']}")
        else:
            api.call("POST", f"/nginx/proxy-hosts/{current['id']}/enable")
            actions.append(f"{label}: proxy host #{current['id']} enabled")


if __name__ == "__main__":
    main()
