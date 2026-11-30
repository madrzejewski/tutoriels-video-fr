# Déploiement (Ansible, Podman rootless, Nginx Proxy Manager)

Le site tourne sous un utilisateur Linux à part, `tutoriels-video`, dans un
conteneur Nginx Podman rootless décrit par un quadlet (systemd `--user`).
Nginx Proxy Manager (NPM), déjà installé sur la machine, fait le TLS et relaie
le domaine vers le port local du conteneur.

```text
Internet ──► NPM (TLS, http → https) ──► 127.0.0.1:18500 ──► tutoriels-video-nginx
                                                           (redirections SEO, fichiers du site)
```

À chaque push sur `main`, GitHub Actions construit et vérifie le site, puis
lance `ansible-playbook deploy/site.yml`, connecté en SSH sous
`tutoriels-video`. Le playbook :

1. envoie le site par rsync dans `~/site/releases/<commit>/` (les fichiers
   inchangés deviennent des liens durs vers la release en ligne : seul ce qui
   a changé passe sur le réseau) ;
2. envoie `deploy/nginx/` dans `~/site/conf/` et recharge Nginx s'il a changé
   (`nginx -t` d'abord : une config cassée fait échouer le déploiement, pas le site) ;
3. installe le quadlet `tutoriels-video-nginx.container`, et ne redémarre le
   conteneur que si l'unité a changé ;
4. bascule `~/site/current` vers la nouvelle release d'un seul renommage :
   **pas de coupure, pas de redémarrage** pour une nouvelle version du site ;
5. garde les 3 dernières releases ;
6. crée ou met à jour l'hôte NPM (`www.tutoriels-video.fr` + `tutoriels-video.fr`)
   par son API, avec le certificat, SSL forcé, HTTP/2 et HSTS ; il ne supprime
   jamais rien ;
7. vérifie que le site répond, qu'une ancienne URL redirige et que l'apex
   redirige vers www.

Sur un compte vide, le même playbook installe tout ; ensuite, il ne change que
ce qui diffère.

```text
/home/tutoriels-video/
├── .config/containers/systemd/tutoriels-video-nginx.container
└── site/
    ├── conf/            deploy/nginx/ (conf.d/default.conf, site.conf, maps.conf…)
    ├── current -> releases/<commit>
    └── releases/<commit>/  le site construit (dist/)
```

## 1. Préparer la machine (root, une fois)

Paquets : `podman` (4.8 ou plus, pour les quadlets), `passt` (réseau rootless),
`python3`, `rsync`, `curl`. Sur Debian 13 ou Ubuntu 24.04 :

```bash
apt install podman passt python3 rsync curl
```

Une paire de clés réservée à la CI, puis le script de préparation :

```bash
ssh-keygen -t ed25519 -N '' -C 'deploy tutoriels-video' -f deploy_key
scp deploy/bootstrap-root.sh deploy_key.pub root@serveur:
ssh root@serveur sh bootstrap-root.sh deploy_key.pub
```

Le script (relançable sans risque) crée l'utilisateur `tutoriels-video`, lui
donne une plage de sous-UID/GID, active le **linger** (le conteneur démarre au
boot sans session ouverte) et autorise la clé. Il vérifie aussi les paquets.
Rien d'autre ne demande root : le conteneur écoute sur un port au-dessus de
1024, et le déploiement n'a pas besoin de sudo.

### NPM : joindre le conteneur

Le conteneur publie son port sur le loopback de la machine
(`127.0.0.1:18500`). NPM tourne lui aussi en Podman rootless : dans son
conteneur, `127.0.0.1` est son propre loopback. Il faut donc que son réseau
pasta fasse suivre ce port vers celui de la machine, avec `-T`, à ajouter à
ceux qui y sont déjà :

```ini
[Container]
Network=pasta:-T,18500,…
```

Puis redémarrer NPM. Sans ça, NPM répond 502.

Dans l'autre sens, le playbook appelle l'API de NPM depuis la machine
(`npm_api_url`, `http://127.0.0.1:8081` dans `group_vars/all/main.yml`) : il
faut que NPM publie son port d'administration sur le loopback de la machine.

Le compte NPM utilisé (`npm_identity`) doit pouvoir gérer les proxy hosts et
les certificats. L'hôte a une configuration avancée (lire l'adresse du
visiteur dans `CF-Connecting-IP`, derrière Cloudflare) : NPM ne laisse
qu'un compte administrateur l'écrire. Sinon, mettre `npm_cloudflare_real_ip:
false` dans `group_vars/all/main.yml`.

Pour que le déploiement vérifie aussi le chemin complet à travers NPM, indiquer
dans `group_vars/all/main.yml` les ports que NPM publie sur la machine
(`npm_http_port`, `npm_https_port`) : un 502/504 fait alors échouer le
déploiement, avec la cause probable.

### Certificat, HTTP/2 et HSTS

Pour prendre un certificat déjà dans NPM : son numéro dans
`npm_certificate_id` (`group_vars/all/main.yml`). Il apparaît dans NPM, menu
SSL Certificates, ou dans l'adresse de sa page. Le déploiement échoue si ce
numéro n'existe pas, et prévient si le certificat ne liste pas les deux noms.

Sans numéro, le playbook cherche dans NPM un certificat qui couvre
`www.tutoriels-video.fr` et `tutoriels-video.fr` (un wildcard compte). S'il
n'y en a pas :

- avec `npm_dns_provider` (dans `group_vars/all/main.yml`) et
  `npm_dns_credentials` (dans `DEPLOY_SECRETS`), il en demande un à Let's
  Encrypt par le défi DNS : ça marche avant la bascule du DNS ;
- sinon l'hôte reste en HTTP, et le déploiement l'affiche en avertissement.
  Créer le certificat dans NPM (défi HTTP possible une fois le DNS basculé) :
  le déploiement suivant l'associe tout seul ;
- un certificat importé dans NPM (« Custom », par exemple par acme.sh) se
  déclare dans `npm_custom_certificates`, NPM ne gardant que son premier nom.

Dès qu'un certificat est associé, l'hôte a toujours **Force SSL** (http →
https), **HTTP/2** et **HSTS** (`npm_hsts: true`). Le HSTS de NPM a des
valeurs fixes : `max-age` de 2 ans et `preload`. Un navigateur qui l'a reçu
refuse ensuite le HTTP pour ce nom pendant 2 ans : à n'activer qu'avec un
HTTPS qui marche. Les sous-domaines (`npm_hsts_subdomains`) restent en dehors.
Le conteneur n'envoie pas de HSTS lui-même, pour éviter un en-tête en double.

## 2. GitHub

**Variables** (Settings → Secrets and variables → Actions → Variables, au
niveau du dépôt ; l'environnement `production` marche aussi pour les trois
`DEPLOY_*`) :

| Variable | Contenu |
|---|---|
| `DEPLOY_HOST` | nom ou IP du serveur |
| `DEPLOY_PORT` | port SSH (facultatif, 22 par défaut) |
| `DEPLOY_KNOWN_HOSTS` | ligne(s) `known_hosts` du serveur : `ssh-keyscan -p <port> <hôte>`, empreinte comparée avec `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` sur le serveur |
| `PUBLIC_ANALYTICS_URL` | URL de l'instance Umami, sans « / » final (au niveau du dépôt : lue par le build) |
| `PUBLIC_ANALYTICS_WEBSITE_ID` | ID du site dans Umami (idem) |
| `DEPLOY_DRY_RUN` | facultatif : `1` pour montrer ce qui changerait sans rien changer (`--check --diff`) |

**Secrets** (environnement `production`, avec la règle « Deployment branches :
`main` » pour qu'aucune autre branche ne les lise) :

| Secret | Contenu |
|---|---|
| `DEPLOY_SSH_KEY` | la clé privée `deploy_key`, lignes `BEGIN`/`END` comprises |
| `DEPLOY_SECRETS` | le bloc YAML de `deploy/secrets.example.yml` rempli (compte NPM) |

Sans `DEPLOY_HOST`, la CI construit et vérifie le site sans le déployer.

## 3. Premier déploiement

Un push sur `main`, ou **Actions → Build et déploiement → Run workflow**. Pour
voir d'abord ce qui serait fait : `DEPLOY_DRY_RUN=1` le temps d'un run.

Depuis un poste, avec Ansible et la clé (même commande que la CI) :

```bash
ansible-galaxy collection install -r deploy/requirements.yml
DEPLOY_HOST=… ANSIBLE_CONFIG=deploy/ansible.cfg ANSIBLE_PRIVATE_KEY_FILE=deploy_key \
  ansible-playbook deploy/site.yml -e @secrets.yml -e dist_dir=$PWD/dist
```

## Au quotidien

Sur le serveur, sous `tutoriels-video` :

```bash
systemctl --user status tutoriels-video-nginx
journalctl --user -u tutoriels-video-nginx -f       # logs Nginx (accès et erreurs)
readlink ~/site/current                             # release en ligne
```

**Retour arrière** vers la release précédente, sans redémarrage :

```bash
cd ~/site && ls -1t releases/
ln -sfn releases/<commit précédent> current.new && mv -T current.new current
```

Le prochain déploiement repart du commit poussé.

**Image Nginx** : `podman-auto-update.timer` tire chaque nuit la nouvelle image
derrière le tag (`nginx_image`, branche stable) et redémarre le conteneur, avec
retour à l'ancienne si la nouvelle ne démarre pas. Changer de branche
(1.32 en 2027) se fait dans `group_vars/all/main.yml`, `compose.yaml` et
`.github/workflows/deploy.yml`.

La bascule depuis le WordPress : [`docs/bascule-dns.md`](../docs/bascule-dns.md).
