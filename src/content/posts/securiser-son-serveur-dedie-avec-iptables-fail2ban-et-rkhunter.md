---
title: "Sécuriser son serveur dédié avec nftables, fail2ban et rkhunter"
description: "Pare-feu nftables, fail2ban et rkhunter sur un serveur Debian : les règles, les jails et une alerte mail à chaque connexion SSH, remis à jour en 2026."
date: 2011-08-23T18:09:58Z
updated: 2026-11-30T08:49:24Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/no_entry.jpg","width":1140,"height":250,"alt":"parefeu serveur"}
archive: "/wp-content/uploads/2026/11/archive-securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter-original.html"
aiUpdate: true
wpId: 1615
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 23 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter-original.html">télécharger l’article original</a>.</p></aside>

<img src="/wp-content/uploads/2011/08/securite_serveur_firewall_iptable-300x260.jpg" alt="" width="180" height="156" class="alignright" srcset="/wp-content/uploads/2011/08/securite_serveur_firewall_iptable-300x260.jpg 300w, /wp-content/uploads/2011/08/securite_serveur_firewall_iptable.jpg 400w" sizes="(max-width: 180px) 100vw, 180px" loading="lazy" decoding="async">Cet épisode de la série sur le serveur dédié ([sommaire des tutos ici](/installation-et-configuration-dun-serveur-dedie-debia/ "Sommaire des tutoriels sur l'installation d'un serveur dédié")) s’occupe de la sécurité de base. On met en place trois choses :

- **un pare-feu** : en 2011 c’était iptables, aujourd’hui sur Debian c’est nftables. On bloque tout ce qui entre, puis on ouvre seulement les ports des services qu’on utilise ;
- **fail2ban** : il lit les logs et bannit automatiquement les IP qui ratent leur connexion trop de fois de suite. Ça calme les attaques par force brute sur SSH, le FTP ou le mail ;
- **rkhunter** : il compare les fichiers système sensibles à une empreinte de référence et vous prévient par mail quand quelque chose bouge. En gros, un détecteur de rootkits et de backdoors.

En bonus, il y a une astuce pour recevoir un mail dès que quelqu’un ouvre une session SSH sur le serveur. Après ça le serveur est déjà correctement protégé, mais la [vidéo suivante](/securiser-votre-serveur-web-avec-2-modules-apache-suexec-et-suphp/ "Sécuriser son serveur avec suEXEC et suPHP") va plus loin sur l’isolation des scripts PHP.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=5Qrtp0XcUAQ" class="video-poster" data-youtube="5Qrtp0XcUAQ" data-title="Tutoriel vidéo : Sécuriser son serveur avec un firewall, fail2ban et Rkhunter" aria-label="Lire la vidéo « Tutoriel vidéo : Sécuriser son serveur avec un firewall, fail2ban et Rkhunter »"><img src="/images/youtube/5Qrtp0XcUAQ.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=5Qrtp0XcUAQ">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xkoeda_tutoriel-video-securisation-de-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter_tech">Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

La vidéo montre la méthode de 2011 : un script shell plein de commandes `iptables`, posé dans `/etc/init.d/` et activé avec `update-rc.d`. Sur une Debian actuelle (Debian 13 « trixie » au moment de cette mise à jour), plusieurs choses ont bougé :

- nftables remplace iptables depuis Debian 10. La commande `iptables` existe encore, mais c’est une couche de compatibilité qui écrit des règles nftables. Autant écrire directement du nftables ;
- les règles vivent dans `/etc/nftables.conf` et sont chargées au démarrage par le service systemd `nftables`. Plus besoin de script d’init maison ;
- fail2ban lit sa conf perso dans `/etc/fail2ban/jail.local` (ou dans `/etc/fail2ban/jail.d/*.local`). Le fichier `jail.conf.local` de l’article d’origine n’était en fait jamais lu par fail2ban, ses réglages ne servaient à rien ;
- sur Debian, fail2ban bannit maintenant via nftables, le jail SSH s’appelle `[sshd]` (et plus `[ssh]`) et il est activé dès l’installation ;
- Courier n’est plus le serveur IMAP/POP le plus courant, la plupart des installs récentes utilisent Dovecot, qui a son propre jail `[dovecot]` ;
- le scanner « w00tw00t » qu’on traquait à l’époque a disparu des logs, son filtre n’a plus d’intérêt.

## Mise en place du pare-feu avec nftables

<img src="/wp-content/uploads/2011/08/firewall_iptable_tuto_serveur-150x150.png" alt="" width="80" height="80" class="alignleft" srcset="/wp-content/uploads/2011/08/firewall_iptable_tuto_serveur-150x150.png 150w, /wp-content/uploads/2011/08/firewall_iptable_tuto_serveur.png 256w" sizes="(max-width: 80px) 100vw, 80px" loading="lazy" decoding="async">C’est la partie la plus importante du tuto. Sur Debian, le paquet `nftables` est installé par défaut, mais il ne filtre rien tant qu’on ne lui a pas donné de règles. À l’époque, le noyau modifié d’OVH posait des soucis avec certaines règles (j’en parlais dans [la première vidéo](/se-connecter-en-ssh-a-un-serveur-dedie-ov/)). Si votre hébergeur installe un noyau maison, vérifiez d’abord que `nft list ruleset` répond sans erreur.

### Comment nftables s’organise

Le principe de base est le même qu’avec iptables, seul le vocabulaire change un peu :

- une **table** regroupe des chaînes. La famille `inet` gère IPv4 et IPv6 en même temps, alors qu’avec iptables il fallait tout doubler avec `ip6tables` ;
- une **chaîne** se branche sur un point de passage du noyau : `input` pour le trafic qui arrive sur le serveur, `output` pour celui qui en sort, `forward` pour ce qui le traverse (routage, conteneurs) ;
- chaque chaîne a une **politique** par défaut (`accept` ou `drop`) et une liste de **règles** lues dans l’ordre. La première qui correspond décide.

Pour voir ce qui est chargé en ce moment, `nft list ruleset`. Pour tout vider, `nft flush ruleset`, qui remplace à lui seul le petit script de remise à zéro que je donnais dans l’article d’origine.

### Le fichier de règles

La démarche ne change pas : on bloque tout ce qui entre, puis on ouvre au cas par cas. Voici l’équivalent du script de la vidéo, à mettre dans `/etc/nftables.conf`. Changez le port SSH si vous l’avez modifié, sinon vous allez vous enfermer dehors.

```bash title="/etc/nftables.conf"
#!/usr/sbin/nft -f

flush ruleset

define SSH_PORT = 22

table inet filter {
    chain input {
        type filter hook input priority filter; policy drop;

        # ne pas casser les connexions déjà établies
        ct state established,related accept
        ct state invalid drop

        # loopback (127.0.0.1 et ::1)
        iif "lo" accept

        # ping, et ICMPv6 dont IPv6 a besoin pour fonctionner
        meta l4proto icmp accept
        meta l4proto ipv6-icmp accept

        # SSH
        tcp dport $SSH_PORT accept

        # HTTP et HTTPS
        tcp dport { 80, 443 } accept

        # FTP, à garder seulement si vous avez un serveur FTP
        # tcp dport 21 accept

        # mail : SMTP, submission, IMAPS, POP3S
        # tcp dport { 25, 465, 587, 993, 995 } accept

        # Webmin, si vous l'installez (voir le tuto monitoring)
        # tcp dport 10000 accept
    }

    chain forward {
        type filter hook forward priority filter; policy drop;
    }

    chain output {
        type filter hook output priority filter; policy accept;
    }
}
```

Deux différences avec le script d’origine. La sortie reste ouverte : bloquer le trafic sortant d’un serveur web apporte peu, et ça casse vite les mises à jour, le DNS ou l’envoi de mails dès qu’on oublie une règle. Et le FTP passif n’a plus besoin d’une règle à part, la ligne `ct state established,related` s’en charge tant que le module de suivi FTP est chargé (sachant qu’en 2026, SFTP par SSH remplace avantageusement le FTP dans la plupart des cas).

Si Docker tourne sur la machine, attention : il gère ses propres règles, et le `flush ruleset` en haut du fichier les efface. Dans ce cas, redémarrez Docker après avoir rechargé les règles.

### Tester sans s’enfermer dehors

Avant de charger quoi que ce soit, vérifiez la syntaxe :

```bash title="Vérifier le fichier"
nft -c -f /etc/nftables.conf
```

Ensuite, programmez un filet de sécurité : un minuteur systemd qui vide toutes les règles dans cinq minutes. Si vous vous êtes bloqué, il vous rouvre la porte tout seul. Si tout va bien, vous l’annulez.

```bash title="Charger les règles avec un filet de sécurité"
systemd-run --on-active=5m --unit=nft-rollback /usr/sbin/nft flush ruleset
nft -f /etc/nftables.conf

# dans un autre terminal : ouvrez une nouvelle connexion SSH pour vérifier
# ça répond toujours ? on annule le filet de sécurité
systemctl stop nft-rollback.timer
```

Quand vous êtes sûr de vous, activez le chargement au démarrage :

```bash title="Activer le pare-feu au démarrage"
systemctl enable --now nftables
```

Tant que le service n’est pas activé, un simple redémarrage du serveur efface les règles. Si vraiment plus rien ne répond, la console KVM ou le mode rescue de votre hébergeur font le même travail que le reboot hardware dont je parlais à l’époque.

Si un jour vous installez un nouveau service et qu’il ne répond pas de l’extérieur, pensez au pare-feu. On l’oublie très vite une fois la conf terminée.

## Ban automatique des kikoolol avec fail2ban

<img src="/wp-content/uploads/2011/08/banned_fail2ban_tuto1-300x220.jpg" alt="" width="250" height="183" class="alignright" srcset="/wp-content/uploads/2011/08/banned_fail2ban_tuto1-300x220.jpg 300w, /wp-content/uploads/2011/08/banned_fail2ban_tuto1.jpg 410w" sizes="(max-width: 250px) 100vw, 250px" loading="lazy" decoding="async">La plupart des tentatives d’intrusion sont de la force brute : un robot essaie des milliers de couples identifiant / mot de passe, en commençant par les plus probables. Si votre mot de passe est simple, ça finit par passer. fail2ban surveille les logs et, au bout de quelques échecs, ajoute l’IP fautive dans une règle nftables pour un temps donné.

### Configuration de base

L’installation se fait comme avant :

```bash title="Installer fail2ban"
apt install fail2ban
```

On ne touche jamais à `/etc/fail2ban/jail.conf`, qui sera écrasé à la prochaine mise à jour. Les réglages perso vont dans `/etc/fail2ban/jail.local`. Debian fournit déjà un fichier `/etc/fail2ban/jail.d/defaults-debian.conf` qui active le jail `[sshd]` et choisit nftables pour les bannissements, donc le minimum tient en quelques lignes :

```bash title="/etc/fail2ban/jail.local"
[DEFAULT]
# durée du ban, fenêtre d'observation, nombre d'échecs autorisés
bantime  = 1h
findtime = 10m
maxretry = 5
# vos IP fixes, pour ne pas vous bannir vous-même
ignoreip = 127.0.0.1/8 ::1

[sshd]
enabled = true
# à adapter si SSH n'écoute pas sur le port 22
port    = 22
```

Pour les autres services, les jails existent déjà dans `jail.conf`, il suffit de les activer dans `jail.local` avec `enabled = true`. Ceux qui correspondent à l’installation de la série :

- `[apache-auth]`, `[apache-noscript]`, `[apache-overflows]` et `[apache-badbots]` pour Apache ;
- `[proftpd]` si vous avez gardé un serveur FTP ;
- `[postfix]` pour le SMTP, et `[dovecot]` ou `[courier-auth]` selon votre serveur IMAP/POP.

Sur Debian 12 et 13, sshd et Postfix écrivent dans le journal systemd et plus dans `/var/log/auth.log` ou `/var/log/mail.log`. Le paquet Debian règle déjà fail2ban pour lire le journal pour ces services, vous n’avez rien à faire.

### Ajouter un filtre personnalisé

Dans l’article d’origine je donnais trois filtres trouvés sur internet : `apache-404`, `apache-admin` et `apache-w00tw00t`. Les deux premiers lisaient le message « File does not exist » dans le log d’erreurs d’Apache. Avec Apache 2.4, ce message n’apparaît plus avec le niveau de log par défaut, donc les filtres ne voyaient plus rien. Le plus simple est de lire les 404 dans le log d’accès. Créez `/etc/fail2ban/filter.d/apache-404.conf` :

```bash title="/etc/fail2ban/filter.d/apache-404.conf"
[Definition]
# une requête GET, POST ou HEAD qui finit en 404 dans le log d'accès
failregex = ^<HOST> -[^"]*"(?:GET|POST|HEAD) [^"]*" 404\s
ignoreregex =
```

Et le jail qui va avec, à ajouter dans `jail.local` :

```bash title="Jail apache-404"
[apache-404]
enabled  = true
port     = http,https
filter   = apache-404
logpath  = /var/log/apache2/*access.log
maxretry = 20
findtime = 1m
```

Faites attention avec celui-là. S’il manque une image ou un fichier CSS sur votre site, chaque page vue génère des 404, et vous risquez de bannir vos propres visiteurs. D’où le `maxretry` assez large. Avant d’activer un filtre, testez-le sur vos vrais logs, fail2ban fournit un outil pour ça :

```bash title="Tester un filtre sur un fichier de log"
fail2ban-regex /var/log/apache2/access.log /etc/fail2ban/filter.d/apache-404.conf
```

Le filtre `apache-admin` était une variante qui ne regardait que les URL d’administration (`admin`, `PMA`, `mysql`). Vous pouvez reprendre le même principe en ajoutant ces mots dans la regex si vous en avez besoin.

### Relancer et vérifier

On ne passe plus par `/etc/init.d/fail2ban restart`, c’est systemd qui s’en occupe :

```bash title="Redémarrer et contrôler fail2ban"
systemctl restart fail2ban

# la liste des jails actifs
fail2ban-client status

# le détail d'un jail, avec les IP bannies
fail2ban-client status sshd

# débannir une IP (la vôtre, au hasard)
fail2ban-client set sshd unbanip 203.0.113.10
```

## Détecteur de backdoor : rkhunter

Le dernier logiciel est rkhunter. Il s’installe toujours depuis les dépôts Debian :

```bash title="Installer rkhunter"
apt install rkhunter
```

Dans `/etc/default/rkhunter`, vérifiez ces trois lignes :

```bash title="/etc/default/rkhunter"
CRON_DAILY_RUN="true"
REPORT_EMAIL="root"
# met à jour l'empreinte des fichiers après chaque apt upgrade
APT_AUTOGEN="true"
```

Juste après l’installation, enregistrez l’état actuel du système comme référence, puis lancez un premier contrôle :

```bash title="Créer la référence et lancer une vérification"
rkhunter --propupd
rkhunter --check --sk
```

Vous recevrez un mail quand un fichier sensible est modifié. Attendez-vous à quelques faux positifs, surtout après une mise à jour. Et sachez que rkhunter n’a plus vraiment de suivi en amont (sa dernière version, la 1.4.6, date de 2018). Il fait encore le travail, mais si vous voulez un contrôle d’intégrité plus complet, AIDE est aussi dans les dépôts Debian.

## Recevoir un email lors d’une connexion SSH

L’astuce de 2011 consistait à ajouter une ligne `mail` dans le `.bashrc` de chaque utilisateur. Ça marche, mais seulement pour les sessions bash interactives : une connexion SFTP ou un `ssh serveur commande` passent à côté. On peut faire plus fiable avec PAM, qui voit passer toutes les ouvertures de session SSH. Il faut que le serveur sache envoyer des mails (voir [le tuto sur le serveur mail](/installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier/ "Installation et configuration d'un serveur de mail")) et que la commande `mail` soit installée (`apt install bsd-mailx`).

Créez le script `/usr/local/bin/alerte-ssh` :

```bash title="/usr/local/bin/alerte-ssh"
#!/bin/sh
# appelé par PAM à chaque ouverture de session SSH
[ "$PAM_TYPE" = "open_session" ] || exit 0
printf 'Connexion SSH de %s depuis %s le %s\n' "$PAM_USER" "$PAM_RHOST" "$(date)" \
  | mail -s "SSH : $PAM_USER sur $(hostname)" root
```

Rendez-le exécutable, puis branchez-le à la fin de `/etc/pam.d/sshd` :

```bash title="Brancher le script sur PAM"
chmod 755 /usr/local/bin/alerte-ssh
echo 'session optional pam_exec.so /usr/local/bin/alerte-ssh' >> /etc/pam.d/sshd
```

Le `optional` compte : si le script plante, la connexion passe quand même. Gardez une session SSH ouverte pendant que vous testez, comme pour le pare-feu.

## Et après ?

Avec ça, le serveur a déjà une sécurité correcte. Aucun serveur n’est infaillible pour autant, et le plus efficace reste de le garder à jour. Sur Debian, le paquet `unattended-upgrades` installe les mises à jour de sécurité tout seul (`apt install unattended-upgrades`). Et si vous vous connectez encore en SSH avec un mot de passe, passez aux clés, c’est expliqué dans [le tuto sur la connexion SSH sans mot de passe](/connexion-ssh-sans-mot-passe-keygen/).

La suite de la série renforce la sécurité d’Apache, puis met en place [un système de sauvegarde](/ajouter-un-systeme-de-sauvegarde-automatique-sur-son-serveur/ "Configurer un système de sauvegarde sur son serveur").

Pour aller plus loin sur nftables, le [wiki officiel de nftables](https://wiki.nftables.org/) et la [page nftables du wiki Debian](https://wiki.debian.org/nftables) sont les deux références à garder sous la main.

Sur un serveur partagé entre plusieurs clients, il y a un autre problème : seul root peut modifier le pare-feu. J’ai décrit une façon de [laisser un client autoriser son IP dans le pare-feu sans lui donner root](https://madrzejewski.com/articles/pare-feu-self-service-sans-root/).

Et si vous voulez un regard extérieur sur un serveur déjà en production, je fais aussi des [audits de sécurité de serveurs Linux](https://madrzejewski.com/consulting/).

_(Image à la une : No entry sign)_
