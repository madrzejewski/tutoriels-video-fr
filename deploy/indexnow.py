#!/usr/bin/env python3
"""Post-deploy IndexNow helper for static sites (zero external dependencies).

Computes a content-based diff from built sitemaps and HTML files, verifies the
live IndexNow key file, submits only added/modified/removed URLs (or all URLs
on initial setup), and stays non-blocking on network errors unless --strict.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow"
KEY_FILE_RE = re.compile(r"^([0-9a-f]{32})\.txt$")
ROOT_SITEMAPS = (
    "sitemap-index.xml",
    "sitemap_index.xml",
    "sitemap.xml",
    "news-sitemap.xml",
)
TITLE_RE = re.compile(r"<title\b[^>]*>(.*?)</title>", re.I | re.S)
META_DESC_RE = re.compile(
    r"""<meta\b(?=[^>]*\bname=["']description["'])[^>]*\bcontent=["']([^"']*)["'][^>]*>""",
    re.I | re.S,
)
MAIN_RE = re.compile(r"<main\b[^>]*>(.*?)</main>", re.I | re.S)
BODY_RE = re.compile(r"<body\b[^>]*>(.*?)</body>", re.I | re.S)
HASHED_ASSET_RE = re.compile(r"/(?:_astro|static)/[A-Za-z0-9._-]+\.(?:css|js|mjs)\b")
SCRIPT_NON_LD_RE = re.compile(
    r"""<script\b(?![^>]*\btype=["']application/ld\+json["'])[^>]*>.*?</script>""",
    re.I | re.S,
)
STYLE_RE = re.compile(r"<style\b[^>]*>.*?</style>", re.I | re.S)


def log(msg: str) -> None:
    print(msg, file=sys.stderr)


def warn(msg: str) -> None:
    print(f"::warning::{msg}", file=sys.stderr)


def find_key(dist_dir: Path) -> str:
    matches: list[str] = []
    for entry in sorted(dist_dir.iterdir()):
        if not entry.is_file():
            continue
        m = KEY_FILE_RE.match(entry.name)
        if not m:
            continue
        key = m.group(1)
        if entry.read_text(encoding="utf-8").strip() == key:
            matches.append(key)
    if len(matches) != 1:
        raise RuntimeError(
            f"Expected exactly 1 IndexNow <32hex>.txt key file in {dist_dir}, found {len(matches)}"
        )
    return matches[0]


def _local_tag(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


def _parse_xml_sitemap(
    xml_bytes: bytes,
    host: str,
    fetch_child,
    visited: set[str],
    urls: dict[str, str],
) -> None:
    root = ET.fromstring(xml_bytes)
    kind = _local_tag(root.tag)
    if kind == "sitemapindex":
        for sm in root:
            if _local_tag(sm.tag) != "sitemap":
                continue
            loc = ""
            for child in sm:
                if _local_tag(child.tag) == "loc" and child.text:
                    loc = child.text.strip()
                    break
            if not loc:
                continue
            parsed = urllib.parse.urlparse(loc)
            if parsed.netloc and parsed.netloc != host:
                continue
            key = parsed.path
            if key in visited:
                continue
            visited.add(key)
            child_bytes = fetch_child(loc)
            if child_bytes is not None:
                _parse_xml_sitemap(child_bytes, host, fetch_child, visited, urls)
    elif kind == "urlset":
        for node in root:
            if _local_tag(node.tag) != "url":
                continue
            loc = ""
            lastmod = ""
            for child in node:
                t = _local_tag(child.tag)
                if t == "loc" and child.text:
                    loc = child.text.strip()
                elif t == "lastmod" and child.text:
                    lastmod = child.text.strip()
            if not loc:
                continue
            if urllib.parse.urlparse(loc).netloc != host:
                continue
            if loc not in urls or (lastmod and not urls[loc]):
                urls[loc] = lastmod


def collect_local_sitemaps(dist_dir: Path, host: str) -> dict[str, str]:
    urls: dict[str, str] = {}
    visited: set[str] = set()

    def fetch_local(loc: str) -> bytes | None:
        rel = urllib.parse.unquote(urllib.parse.urlparse(loc).path).lstrip("/")
        target = dist_dir / rel
        return target.read_bytes() if target.is_file() else None

    for name in ROOT_SITEMAPS:
        candidate = dist_dir / name
        if not candidate.is_file():
            continue
        rel_key = f"/{name}"
        if rel_key in visited:
            continue
        visited.add(rel_key)
        _parse_xml_sitemap(candidate.read_bytes(), host, fetch_local, visited, urls)
    return urls


def _http_get(url: str, timeout: float = 8.0) -> tuple[int, str]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "IndexNow-CI/1.0 (+https://www.indexnow.org/)"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as err:
        return err.code, ""
    except Exception:
        return 0, ""


def snapshot_live(host: str, key: str | None) -> dict:
    key_live = False
    if key:
        status, body = _http_get(f"https://{host}/{key}.txt", timeout=8.0)
        key_live = status == 200 and body.strip() == key

    urls: dict[str, str] = {}
    if key_live:
        visited: set[str] = set()

        def fetch_remote(loc: str) -> bytes | None:
            st, txt = _http_get(loc, timeout=8.0)
            return txt.encode("utf-8") if st == 200 and txt else None

        for name in ROOT_SITEMAPS:
            rel_key = f"/{name}"
            if rel_key in visited:
                continue
            visited.add(rel_key)
            st, txt = _http_get(f"https://{host}{rel_key}", timeout=8.0)
            if st == 200 and txt.lstrip().startswith("<"):
                try:
                    _parse_xml_sitemap(
                        txt.encode("utf-8"), host, fetch_remote, visited, urls
                    )
                except ET.ParseError:
                    pass
    return {"key_live": key_live, "urls": urls}


def resolve_html_file(dist_dir: Path, url: str) -> Path | None:
    path = urllib.parse.unquote(urllib.parse.urlparse(url).path).lstrip("/")
    if not path:
        candidate = dist_dir / "index.html"
        return candidate if candidate.is_file() else None
    direct = dist_dir / path
    if direct.is_file():
        return direct
    nested = dist_dir / path.rstrip("/") / "index.html"
    return nested if nested.is_file() else None


def content_hash(dist_dir: Path, url: str, lastmod: str) -> str:
    html_file = resolve_html_file(dist_dir, url)
    if html_file is None:
        return f"missing:{lastmod}"
    raw = html_file.read_text(encoding="utf-8", errors="replace")
    title_m = TITLE_RE.search(raw)
    desc_m = META_DESC_RE.search(raw)
    main_m = MAIN_RE.search(raw) or BODY_RE.search(raw)
    chunk = "\n".join(
        [
            title_m.group(1).strip() if title_m else "",
            desc_m.group(1).strip() if desc_m else "",
            main_m.group(1) if main_m else raw,
        ]
    )
    chunk = SCRIPT_NON_LD_RE.sub("", chunk)
    chunk = STYLE_RE.sub("", chunk)
    chunk = HASHED_ASSET_RE.sub("/ASSET", chunk)
    chunk = re.sub(r"\s+", " ", chunk).strip()
    return hashlib.sha256(chunk.encode("utf-8")).hexdigest()


def build_current_urls(dist_dir: Path, host: str) -> dict[str, dict[str, str]]:
    sitemap_urls = collect_local_sitemaps(dist_dir, host)
    return {
        url: {"hash": content_hash(dist_dir, url, lastmod), "lastmod": lastmod}
        for url, lastmod in sitemap_urls.items()
    }


def compute_diff(
    prev_state: dict | None,
    curr_urls: dict[str, dict[str, str]],
    key: str,
    live_before: dict | None = None,
) -> tuple[list[str], str]:
    if (
        isinstance(prev_state, dict)
        and prev_state.get("key") == key
        and isinstance(prev_state.get("urls"), dict)
    ):
        prev_urls = prev_state["urls"]
        added = [u for u in curr_urls if u not in prev_urls]
        modified = [
            u
            for u in curr_urls
            if u in prev_urls and curr_urls[u]["hash"] != prev_urls[u].get("hash")
        ]
        deleted = [u for u in prev_urls if u not in curr_urls]
        return (
            added + modified + deleted,
            f"+{len(added)} ~{len(modified)} -{len(deleted)}",
        )

    if (
        isinstance(live_before, dict)
        and live_before.get("key_live") is True
        and isinstance(live_before.get("urls"), dict)
        and live_before["urls"]
    ):
        prev_live = live_before["urls"]
        added = [u for u in curr_urls if u not in prev_live]
        modified = [
            u
            for u in curr_urls
            if u in prev_live
            and curr_urls[u]["lastmod"]
            and curr_urls[u]["lastmod"] != prev_live[u]
        ]
        deleted = [u for u in prev_live if u not in curr_urls]
        return (
            added + modified + deleted,
            f"live-fallback +{len(added)} ~{len(modified)} -{len(deleted)}",
        )

    return list(curr_urls.keys()), f"initial {len(curr_urls)}"


def verify_live_key(host: str, key: str, retries: int = 3, delay: float = 2.0) -> tuple[bool, str]:
    key_url = f"https://{host}/{key}.txt"
    last_status = 0
    for attempt in range(retries):
        status, body = _http_get(key_url, timeout=8.0)
        last_status = status
        if status == 200 and body.strip() == key:
            return True, key_url
        if attempt + 1 < retries:
            time.sleep(delay)
    return False, f"{key_url} returned HTTP {last_status} (expected 200 with key)"


def post_indexnow(
    host: str,
    key: str,
    urls: list[str],
    endpoint: str = INDEXNOW_ENDPOINT,
    timeout: float = 15.0,
) -> tuple[bool, str]:
    key_location = f"https://{host}/{key}.txt"
    total = 0
    for i in range(0, len(urls), 10_000):
        batch = urls[i : i + 10_000]
        payload = json.dumps(
            {
                "host": host,
                "key": key,
                "keyLocation": key_location,
                "urlList": batch,
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            endpoint,
            data=payload,
            headers={
                "Content-Type": "application/json; charset=utf-8",
                "User-Agent": "IndexNow-CI/1.0 (+https://www.indexnow.org/)",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                if resp.status not in (200, 202):
                    return False, f"unexpected HTTP {resp.status}"
                total += len(batch)
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", errors="replace")[:200]
            return False, f"HTTP {err.code}: {detail}"
        except Exception as err:
            return False, str(err)
    return True, f"HTTP 200/202 for {total} URL(s)"


def make_state(key: str, curr_urls: dict[str, dict[str, str]]) -> dict:
    return {
        "version": 1,
        "key": key,
        "updatedAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "urls": curr_urls,
    }


def _load_json_file(path: Path) -> dict | None:
    if not path.is_file():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Submit changed sitemap URLs to IndexNow.")
    parser.add_argument("--host", required=True, help="Canonical hostname (e.g. heyalexis.com)")
    parser.add_argument("--dist", type=Path, help="Built site directory containing sitemaps and <key>.txt")
    parser.add_argument("--prev-stdin-b64", action="store_true", help="Read base64-encoded previous state JSON from stdin")
    parser.add_argument("--stdout-state", action="store_true", help="Write updated state JSON to stdout when state should be saved")
    parser.add_argument("--state-file", type=Path, help="Path to read/write state JSON file")
    parser.add_argument("--live-before", type=Path, help="Pre-deploy live snapshot JSON file")
    parser.add_argument("--snapshot-live", action="store_true", help="Only snapshot live key + sitemap before deploy")
    parser.add_argument("--out-file", type=Path, help="Output path for --snapshot-live")
    parser.add_argument("--endpoint", default=INDEXNOW_ENDPOINT)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()

    if args.snapshot_live:
        key = find_key(args.dist) if args.dist and args.dist.is_dir() else None
        snap = snapshot_live(args.host, key)
        if args.out_file:
            args.out_file.parent.mkdir(parents=True, exist_ok=True)
            args.out_file.write_text(json.dumps(snap, indent=2), encoding="utf-8")
        else:
            print(json.dumps(snap, indent=2))
        log(f"IndexNow ({args.host}): pre-deploy live key={snap['key_live']}, sitemap URLs={len(snap['urls'])}")
        return 0

    if not args.dist or not args.dist.is_dir():
        raise SystemExit(f"--dist directory not found: {args.dist}")

    key = find_key(args.dist)
    curr_urls = build_current_urls(args.dist, args.host)

    prev_state: dict | None = None
    if args.prev_stdin_b64:
        raw_b64 = sys.stdin.read().strip()
        if raw_b64:
            try:
                prev_state = json.loads(base64.b64decode(raw_b64).decode("utf-8"))
            except Exception as err:
                warn(f"IndexNow ({args.host}): unreadable previous state ({err}), resetting baseline")
    elif args.state_file:
        prev_state = _load_json_file(args.state_file)

    live_before = _load_json_file(args.live_before) if args.live_before else None
    to_submit, reason = compute_diff(prev_state, curr_urls, key, live_before=live_before)

    if not to_submit:
        log(f"IndexNow ({args.host}): 0 changed URL(s) ({reason}), skipping submission.")
        if prev_state is None and curr_urls:
            state_json = json.dumps(make_state(key, curr_urls), indent=2) + "\n"
            if args.stdout_state:
                sys.stdout.write(state_json)
            if args.state_file and not args.dry_run:
                args.state_file.parent.mkdir(parents=True, exist_ok=True)
                args.state_file.write_text(state_json, encoding="utf-8")
        return 0

    if args.dry_run:
        log(f"IndexNow ({args.host}) [dry-run]: would submit {len(to_submit)} URL(s) ({reason})")
        for u in to_submit[:20]:
            log(f"  - {u}")
        if len(to_submit) > 20:
            log(f"  ... and {len(to_submit) - 20} more")
        return 0

    ok_key, key_info = verify_live_key(args.host, key)
    if not ok_key:
        warn(f"IndexNow ({args.host}): key check failed ({key_info}); skipping submission.")
        return 1 if args.strict else 0

    ok_post, post_info = post_indexnow(args.host, key, to_submit, endpoint=args.endpoint)
    if not ok_post:
        warn(f"IndexNow ({args.host}): submission failed ({post_info}); will retry next deploy.")
        return 1 if args.strict else 0

    log(f"IndexNow ({args.host}): SUBMITTED {len(to_submit)} URL(s) ({reason}) [{post_info}]")
    state_json = json.dumps(make_state(key, curr_urls), indent=2) + "\n"
    if args.stdout_state:
        sys.stdout.write(state_json)
    if args.state_file:
        args.state_file.parent.mkdir(parents=True, exist_ok=True)
        args.state_file.write_text(state_json, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
