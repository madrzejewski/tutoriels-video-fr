#!/bin/sh
# Autorise la clé de déploiement de la CI pour l'utilisateur tutoriels-video
# (ou DEPLOY_USER=…). Une fois par clé, en root. Relançable sans risque.
#
#   scp deploy/bootstrap-root.sh deploy_key.pub root@serveur:
#   ssh root@serveur sh bootstrap-root.sh deploy_key.pub
#
# L'utilisateur, ses sous-UID/GID, son linger et le port ouvert à Nginx Proxy
# Manager appartiennent au dépôt infra-alexis, qui les crée. Le script ne fait
# que compléter l'utilisateur s'il manque quelque chose (création, plage de
# sous-UID/GID, linger : sans effet quand infra-alexis est passé), puis :
#   - autorise la clé de déploiement de la CI ;
#   - vérifie les outils dont le playbook a besoin.
set -eu

user="${DEPLOY_USER:-tutoriels-video}"
KEY_FILE="${1:-}"

if [ "$(id -u)" -ne 0 ]; then echo "À lancer en root." >&2; exit 1; fi
if [ -z "$KEY_FILE" ] || [ ! -s "$KEY_FILE" ]; then
  echo "Usage : sh $0 <clé publique de déploiement de la CI, par exemple deploy_key.pub>" >&2
  exit 1
fi

next_subid() { # premier début libre après les plages déjà dans $1 (65536 de large)
  awk -F: 'BEGIN { max = 100000 } { end = $2 + $3; if (end > max) max = end } END { print max }' "$1"
}

if ! id "$user" >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash "$user"
  echo "utilisateur $user créé"
fi
for f in /etc/subuid /etc/subgid; do
  touch "$f"
  if ! grep -q "^$user:" "$f"; then
    echo "$user:$(next_subid "$f"):65536" >> "$f"
    echo "$f : plage ajoutée pour $user"
  fi
done
loginctl enable-linger "$user"

home="$(getent passwd "$user" | cut -d: -f6)"
install -d -m 700 -o "$user" -g "$user" "$home/.ssh"
touch "$home/.ssh/authorized_keys"
key="$(cat "$KEY_FILE")"
if ! grep -qxF "$key" "$home/.ssh/authorized_keys"; then
  echo "$key" >> "$home/.ssh/authorized_keys"
  echo "clé de déploiement autorisée pour $user"
fi
chown "$user:$user" "$home/.ssh/authorized_keys"
chmod 600 "$home/.ssh/authorized_keys"

echo
echo "Vérifications :"
missing=""
for tool in podman python3 rsync; do
  command -v "$tool" >/dev/null 2>&1 || missing="$missing $tool"
done
if [ -n "$missing" ]; then
  echo "  MANQUANT :$missing (à installer avec le gestionnaire de paquets)"
else
  echo "  podman $(podman --version | awk '{print $3}') (4.8 ou plus), python3, rsync : OK"
fi
for net in pasta slirp4netns; do
  command -v "$net" >/dev/null 2>&1 && { echo "  réseau rootless : $net"; break; }
done
echo
echo "Terminé. Le conteneur de $user démarrera au boot (linger), le déploiement n'a plus besoin de root."
