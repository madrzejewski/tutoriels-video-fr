# Déploiement (Ansible, Podman rootless)

Le site tourne sous un utilisateur Linux à part, `tutoriels-video`, dans un
conteneur Nginx Podman rootless décrit par un quadlet (systemd `--user`).
Nginx Proxy Manager (NPM), sur la même machine, fait le TLS et relaie les deux
noms vers le port local du conteneur.

**Ce dépôt ne déploie que le contenu, sous son utilisateur.** Il ne parle
jamais à NPM. Tout ce qui entoure le site appartient au dépôt `infra-alexis`
(registre `inventory/group_vars/all/sites.yml`, doc `docs/sites.md`) :

| Dans `infra-alexis` | Dans ce dépôt |
|---|---|
| l'utilisateur `tutoriels-video`, ses sous-UID/GID, son linger | la clé de déploiement de la CI (`bootstrap-root.sh`) |
| le port 18500 ouvert à NPM (option `-T` de son réseau pasta) | le conteneur qui écoute sur `127.0.0.1:18500` |
| l'hôte NPM (`www.tutoriels-video.fr` + `tutoriels-video.fr`), son certificat, Force SSL, HTTP/2, HSTS, l'IP du visiteur derrière Cloudflare | les redirections SEO, la config Nginx, les releases |
| la surveillance (Uptime Kuma), la sauvegarde de `~/site/conf` | les vérifications de fin de déploiement, en local |

Changer de port, de domaine ou de certificat se fait donc dans `infra-alexis`
(et, pour le port ou les domaines, aussi dans `group_vars/all/main.yml`).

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
6. vérifie, directement sur `127.0.0.1:18500` (sans passer par NPM), que le
   site répond, qu'une ancienne URL redirige et que l'apex redirige vers www.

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

L'utilisateur `tutoriels-video` (avec ses sous-UID/GID et son linger) et
l'ouverture du port 18500 à NPM sont faits par `infra-alexis`. Paquets
attendus sur la machine : `podman` (4.8 ou plus, pour les quadlets), `passt`
(réseau rootless), `python3`, `rsync`.

Reste à autoriser la clé de la CI. Une paire de clés réservée à la CI, puis le
script :

```bash
ssh-keygen -t ed25519 -N '' -C 'deploy tutoriels-video' -f deploy_key
scp deploy/bootstrap-root.sh deploy_key.pub root@serveur:
ssh root@serveur sh bootstrap-root.sh deploy_key.pub
```

Le script (relançable sans risque) ajoute la clé à
`~tutoriels-video/.ssh/authorized_keys` et vérifie les paquets. Si
l'utilisateur, sa plage de sous-UID/GID ou son linger manquent, il les
complète ; sinon il n'y touche pas. Rien d'autre ne demande root : le
conteneur écoute sur un port au-dessus de 1024, et le déploiement n'a pas
besoin de sudo.

Si NPM répond 502 alors que le déploiement passe, NPM ne joint pas le
conteneur : voir le port `-T` côté `infra-alexis`.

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

Aucun identifiant NPM : le déploiement n'en a pas besoin.

Sans `DEPLOY_HOST`, la CI construit et vérifie le site sans le déployer.

## 3. Premier déploiement

Un push sur `main`, ou **Actions → Build et déploiement → Run workflow**. Pour
voir d'abord ce qui serait fait : `DEPLOY_DRY_RUN=1` le temps d'un run.

Depuis un poste, avec Ansible et la clé (même commande que la CI) :

```bash
ansible-galaxy collection install -r deploy/requirements.yml
DEPLOY_HOST=… ANSIBLE_CONFIG=deploy/ansible.cfg ANSIBLE_PRIVATE_KEY_FILE=deploy_key \
  ansible-playbook deploy/site.yml -e dist_dir=$PWD/dist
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
