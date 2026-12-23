---
title: "Ajouter un système de sauvegarde automatique sur son serveur"
seoTitle: "Sauvegarde automatique d'un serveur Linux"
description: "Sauvegarder un serveur Debian automatiquement : backup-manager mis à jour, dumps MariaDB propres, puis restic chiffré avec un minuteur systemd."
date: 2011-09-02T12:44:57Z
updated: 2026-11-30T08:48:56Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/09/disque_dur_2_2.jpg","width":1140,"height":300,"alt":"sauvegarde serveur"}
archive: "/wp-content/uploads/2026/11/archive-ajouter-un-systeme-de-sauvegarde-automatique-sur-son-serveur-original.html"
aiUpdate: true
wpId: 1692
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 2 septembre 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-ajouter-un-systeme-de-sauvegarde-automatique-sur-son-serveur-original.html">télécharger l’article original</a>.</p></aside>

<img src="/wp-content/uploads/2011/09/backup_ftp_server_tuto.png" alt="" width="128" height="128" class="alignright" loading="lazy" decoding="async">Dans cet épisode ([sommaire des tutos ici](/installation-et-configuration-dun-serveur-dedie-debia/ "Sommaire des tutoriels sur les serveurs dédiés")), on ajoute des **sauvegardes automatiques** au serveur. Dans la vidéo, j’utilisais backup-manager, un outil en ligne de commande qui crée tous les jours des archives de certains dossiers et peut les envoyer sur un serveur distant. OVH fournissait (et fournit toujours) un espace de sauvegarde FTP avec ses serveurs dédiés, c’est lui qui recevait les archives : fichiers de configuration, bases de données, mails et sites.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=wHWnh7Jg6C4" class="video-poster" data-youtube="wHWnh7Jg6C4" data-title="Comment installer un système de Backup/sauvegarde sur son serveur - Tutoriel vidéo" aria-label="Lire la vidéo « Comment installer un système de Backup/sauvegarde sur son serveur - Tutoriel vidéo »"><img src="/images/youtube/wHWnh7Jg6C4.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.dailymotion.com/video/xksf9l_tutoriel-video-installer-un-systeme-de-sauvergarde-automatique-sur-son-serveur_tech">la vidéo sur Dailymotio</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

- backup-manager est toujours dans les paquets de Debian 13 et la méthode de la vidéo marche encore. Il n’a par contre plus beaucoup évolué depuis des années ;
- la configuration d’origine sauvegardait `/var/lib/mysql` en copiant les fichiers pendant que la base tournait. C’est la mauvaise méthode : la copie peut être incohérente et inutilisable le jour où on en a besoin. Il faut sauvegarder un dump de la base, et backup-manager sait le faire ;
- l’envoi par FTP fait passer le mot de passe et les archives en clair. Mieux vaut SSH, et chiffrer les sauvegardes ;
- des outils comme **restic** ou **BorgBackup**, tous les deux dans Debian, sont devenus la référence : sauvegardes chiffrées, dédupliquées (seul ce qui a changé est envoyé) et faciles à restaurer. On en installe un à la fin de l’article ;
- les tâches planifiées peuvent passer par des minuteurs systemd à la place de cron.

## Installation de backup-manager

L’installation ne change pas. Le paquet pose quelques questions, mais pas de panique si vous vous trompez, on reprend la configuration à la main juste après.

```bash title="Installer backup-manager"
apt install backup-manager
```

## Configuration

Le fichier de configuration est toujours `/etc/backup-manager.conf`. Voici les options intéressantes, corrigées par rapport à la vidéo : la base est sauvegardée par un dump, et l’envoi passe par SSH.

```bash title="Extrait de /etc/backup-manager.conf"
# dossier local où sont stockées les archives
export BM_REPOSITORY_ROOT="/var/archives"
# durée de conservation des archives, en jours
export BM_ARCHIVE_TTL="5"
# archives de dossiers + dump des bases MariaDB
export BM_ARCHIVE_METHOD="tarball mysql"
# format des archives
export BM_TARBALL_FILETYPE="tar.gz"
# dossiers à sauvegarder (plus de /var/lib/mysql, la base passe par le dump)
export BM_TARBALL_DIRECTORIES="/etc /home /var/www /var/vmail"
# fichiers à exclure
export BM_TARBALL_BLACKLIST="/var/archives *.log *.iso"

# dump des bases : toutes les bases, avec un compte qui a le droit de les lire
export BM_MYSQL_DATABASES="__ALL__"
export BM_MYSQL_ADMINLOGIN="sauvegarde"
export BM_MYSQL_ADMINPASS="mot-de-passe-du-compte-sauvegarde"

# envoi par SSH vers le serveur de sauvegarde
export BM_UPLOAD_METHOD="ssh"
export BM_UPLOAD_SSH_USER="sauvegarde"
export BM_UPLOAD_SSH_KEY="/root/.ssh/id_ed25519_sauvegarde"
export BM_UPLOAD_SSH_HOSTS="backup.example.com"
export BM_UPLOAD_SSH_DESTINATION="/srv/sauvegardes/serveur"
# purge des vieilles archives sur le serveur distant
export BM_UPLOAD_SSH_PURGE="true"
export BM_UPLOAD_SSH_TTL="10"
```

Le compte MariaDB `sauvegarde` n’a besoin que des droits de lecture. Pour le créer :

```sql title="Compte MariaDB en lecture pour les sauvegardes"
CREATE USER 'sauvegarde'@'localhost' IDENTIFIED BY 'mot-de-passe-du-compte-sauvegarde';
GRANT SELECT, SHOW VIEW, TRIGGER, LOCK TABLES, EVENT ON *.* TO 'sauvegarde'@'localhost';
```

La clé SSH se crée avec `ssh-keygen -t ed25519 -f /root/.ssh/id_ed25519_sauvegarde`, et la partie publique va sur le serveur de sauvegarde (voir [le tuto sur les clés SSH](/connexion-ssh-sans-mot-passe-keygen/)). Si votre seul espace distant est un FTP, comme l’espace de sauvegarde des dédiés OVH, la méthode `ftp` de la vidéo fonctionne toujours (avec `BM_UPLOAD_FTP_SECURE="true"` pour chiffrer la connexion, si l’espace l’accepte). Cet espace n’est accessible que depuis l’adresse IP du serveur, impossible de s’y connecter depuis FileZilla sur votre PC, c’est voulu.

## Automatisation des backups

Le paquet Debian ne lance pas backup-manager tout seul. Comme dans la vidéo, on ajoute un petit script dans `/etc/cron.daily/` :

```bash title="/etc/cron.daily/backup-manager"
#!/bin/sh
# lancement quotidien de backup-manager
test -x /usr/sbin/backup-manager || exit 0
/usr/sbin/backup-manager
```

Et on le rend exécutable avec `chmod 755 /etc/cron.daily/backup-manager`. Lancez-le une fois à la main pour vérifier que les archives arrivent bien de l’autre côté.

## Aller plus loin avec restic

backup-manager fait des archives complètes tous les jours. Ça marche, mais on renvoie tout à chaque fois, et rien n’est chiffré sur le serveur distant. restic règle les deux problèmes : il découpe les fichiers en morceaux, n’envoie que les morceaux nouveaux, et chiffre tout avant l’envoi. Il sait écrire sur un serveur SFTP, sur un stockage S3 (comme l’Object Storage d’OVHcloud), et sur à peu près tout ce que gère rclone, FTP compris.

```bash title="Installer restic et créer le dépôt"
apt install restic
# mot de passe du dépôt : sans lui, les sauvegardes sont illisibles, gardez-en une copie ailleurs
openssl rand -base64 32 > /root/.restic-password
chmod 600 /root/.restic-password
export RESTIC_REPOSITORY="sftp:sauvegarde@backup.example.com:/srv/restic/serveur"
export RESTIC_PASSWORD_FILE="/root/.restic-password"
restic init
```

Le script de sauvegarde, dans `/usr/local/bin/sauvegarde` :

```bash title="/usr/local/bin/sauvegarde"
#!/bin/bash
set -euo pipefail
export RESTIC_REPOSITORY="sftp:sauvegarde@backup.example.com:/srv/restic/serveur"
export RESTIC_PASSWORD_FILE="/root/.restic-password"

# dump cohérent de toutes les bases, envoyé directement dans restic
mariadb-dump --all-databases --single-transaction --routines --events \
  | restic backup --stdin --stdin-filename bases.sql --tag mariadb

# les fichiers
restic backup /etc /home /var/www /var/vmail --tag fichiers

# on garde 7 sauvegardes quotidiennes, 4 hebdomadaires, 6 mensuelles
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
```

En root, `mariadb-dump` se connecte sans mot de passe grâce à l’authentification par le système. Pour le lancer tous les jours, un minuteur systemd remplace cron. Deux petits fichiers :

```bash title="/etc/systemd/system/sauvegarde.service"
[Unit]
Description=Sauvegarde restic

[Service]
Type=oneshot
ExecStart=/usr/local/bin/sauvegarde
```

```bash title="/etc/systemd/system/sauvegarde.timer"
[Unit]
Description=Sauvegarde restic quotidienne

[Timer]
OnCalendar=*-*-* 03:30
RandomizedDelaySec=15m
# rattrape la sauvegarde si le serveur était éteint à l'heure prévue
Persistent=true

[Install]
WantedBy=timers.target
```

```bash title="Activer le minuteur"
chmod 700 /usr/local/bin/sauvegarde
systemctl daemon-reload
systemctl enable --now sauvegarde.timer
# l'état des minuteurs et la prochaine exécution
systemctl list-timers sauvegarde.timer
# le résultat de la dernière sauvegarde
journalctl -u sauvegarde.service
```

## Tester la restauration

Une sauvegarde qu’on n’a jamais restaurée, c’est une sauvegarde dont on ne sait pas si elle marche. Faites le test au moins une fois, puis de temps en temps :

```bash title="Vérifier et restaurer avec restic"
# la liste des sauvegardes
restic snapshots
# vérifier l'intégrité du dépôt
restic check
# restaurer la dernière sauvegarde des fichiers dans un dossier de test
restic restore --tag fichiers latest --target /tmp/restauration
# récupérer le dump SQL
restic dump --tag mariadb latest /bases.sql > /tmp/bases.sql
```

Avec backup-manager, le test revient à récupérer une archive sur le serveur distant, la décompresser dans un dossier de test et importer le dump dans une base temporaire.

Pour une base de données très active, un dump par nuit peut ne plus suffire : on perd tout ce qui s’est passé depuis. J’ai détaillé une architecture de [réplication MariaDB et de restauration à un instant précis (PITR)](https://madrzejewski.com/projets/mariadb-replication-pitr/) pour ce cas-là.

Dernier point : un script de sauvegarde qui échoue sans rien dire est un vrai piège, parce qu’on se croit couvert. J’en parle plus en détail dans [un code de retour 0 n’est pas une sauvegarde réussie](https://madrzejewski.com/articles/sauvegarde-echouer-bruyamment/).

_(Image à la une : Hard Disk)_
