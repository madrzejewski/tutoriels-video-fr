---
title: "Surveiller l'état de votre serveur avec Monit et Webmin"
seoTitle: "Monitoring d'un serveur avec Monit, Webmin et Munin"
description: "Surveiller un serveur Debian avec Monit, Webmin, Logwatch et Munin : installation et configuration à jour, sécurité des interfaces web et alternatives."
date: 2011-09-25T13:01:52Z
updated: 2026-11-30T08:48:55Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/09/monitoring-1.jpg","width":1140,"height":235,"alt":"monitoring serveur"}
archive: "/wp-content/uploads/2026/11/archive-surveiller-letat-de-votre-serveur-avec-monit-webmin-munin-logwatc-original.html"
aiUpdate: true
wpId: 1707
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 25 septembre 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-surveiller-letat-de-votre-serveur-avec-monit-webmin-munin-logwatc-original.html">télécharger l’article original</a>.</p></aside>

Dans cet épisode, on **surveille l’état du serveur** avec quatre outils de **monitoring** :

- **Monit** surveille les **services** (Apache, MariaDB, le FTP, le DNS…) et l’espace disque. Il peut envoyer une alerte, et même relancer un service qui ne répond plus. Chaque test se configure finement ;
- **Webmin** est une interface d’**administration** web. On gère le serveur depuis une page sécurisée, avec même un accès à la ligne de commande ;
- **Logwatch** envoie chaque jour par mail un résumé des logs des dernières 24 heures. On repère vite les tentatives d’intrusion ou un service qui plante en boucle ;
- **Munin** trace des graphiques : charge du processeur, mémoire, disques, et des statistiques pour les différents services.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=T2c3dwFgN1I" class="video-poster" data-youtube="T2c3dwFgN1I" data-title="Comment surveiller l’état de son serveur à l’aide d’outils de monitoring - Tutoriel vidéo" aria-label="Lire la vidéo « Comment surveiller l’état de son serveur à l’aide d’outils de monitoring - Tutoriel vidéo »"><img src="/images/youtube/T2c3dwFgN1I.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.dailymotion.com/video/xktfaa_tutoriel-video-surveiller-l-etat-de-son-serveur-dedie-avec-des-logiciels-de-monitoring_tech">Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Les quatre outils existent toujours et sont dans les paquets Debian, sauf Webmin qui a son propre dépôt. Ce qui change, c’est surtout autour :

- les services se pilotent avec systemd, donc les blocs Monit utilisent `systemctl start` et `systemctl stop` au lieu de `/etc/init.d/…`, et les chemins des fichiers PID ont bougé (`/run` au lieu de `/var/run`) ;
- il n’y a plus de fichier `/etc/default/monit` à modifier, on active le service avec `systemctl enable` ;
- la commande `apt-key` utilisée pour le dépôt Webmin n’existe plus sur les Debian récentes. Webmin fournit maintenant un script qui configure le dépôt ;
- Munin s’installe avec une configuration Apache toute prête, plus besoin de créer un dossier dans `/var/www` ;
- sans rsyslog, une bonne partie des logs ne sont plus dans des fichiers, ce qui limite Logwatch ;
- d’autres outils sont apparus, comme Netdata ou le trio Prometheus, node_exporter et Grafana. On en dit deux mots à la fin.

## Configuration de Monit

<img src="/wp-content/uploads/2011/09/tutoriel_monitoring_server_monit3.jpg" alt="" width="243" height="147" class="alignleft" loading="lazy" decoding="async">Monit se configure service par service, avec quelques lignes chacun. Ça ressemble un peu à de la programmation : on écrit une série de tests, et ce qu’il faut faire selon le résultat. C’est ce qui le rend si souple.

```bash title="Installer et activer Monit"
apt install monit
systemctl enable --now monit
```

Le fichier principal est `/etc/monit/monitrc`, ses commentaires font office de mini-tutoriel. Pour vos réglages, ajoutez des fichiers dans `/etc/monit/conf.d/`. Chaque bloc surveille un service. Pour un processus, on indique au moins trois choses :

1. la commande pour démarrer le service ;
2. la commande pour l’arrêter ;
3. comment retrouver le processus, avec son fichier PID ou son nom. En cas de problème, ça vient souvent d’un chemin de PID qui n’est plus le bon.

Ensuite viennent les tests et les actions. Voici une version à jour du fichier de la vidéo, à adapter à vos services et à votre adresse mail :

```bash title="/etc/monit/conf.d/config"
# vérification toutes les 2 minutes, première vérif après 4 minutes
set daemon 120
    with start delay 240
set log syslog

# serveur mail pour les alertes, et file d'attente s'il ne répond pas
set mailserver localhost
set eventqueue basedir /var/lib/monit/events slots 100
set mail-format {
    from: monit@$HOST
    subject: monit : $EVENT $SERVICE
}
set alert vous@example.com

# interface web de Monit, accessible seulement depuis le serveur lui-même
# (passez par un tunnel SSH pour la consulter)
set httpd port 2812 and
    use address localhost
    allow localhost
    allow admin:un-mot-de-passe-solide

# Apache
check process apache with pidfile /run/apache2/apache2.pid
    group web
    start program = "/usr/bin/systemctl start apache2" with timeout 60 seconds
    stop program  = "/usr/bin/systemctl stop apache2"
    if cpu > 70% for 2 cycles then alert
    if cpu > 90% for 5 cycles then restart
    if failed host 127.0.0.1 port 80 protocol http then restart
    if 5 restarts within 5 cycles then unmonitor

# MariaDB
check process mariadb with pidfile /run/mysqld/mysqld.pid
    group database
    start program = "/usr/bin/systemctl start mariadb"
    stop program  = "/usr/bin/systemctl stop mariadb"
    if failed unixsocket /run/mysqld/mysqld.sock then restart
    if 5 restarts within 5 cycles then unmonitor

# SSH
check process sshd with pidfile /run/sshd.pid
    start program = "/usr/bin/systemctl start ssh"
    stop program  = "/usr/bin/systemctl stop ssh"
    if failed host 127.0.0.1 port 22 protocol ssh then restart

# espace disque
check filesystem racine with path /
    if space usage > 85% then alert
```

Dans la vidéo, l’interface web de Monit écoutait sur toutes les interfaces (port 4598) avec un simple identifiant. Ici, elle n’écoute que sur le serveur lui-même : pour la consulter depuis chez vous, ouvrez un tunnel avec `ssh -L 2812:localhost:2812 utilisateur@serveur` et allez sur `http://localhost:2812`. Si vous avez changé le port SSH, adaptez le test du bloc SSH. Le fichier `monitrc` de Debian contient déjà quelques lignes `set` (comme `set daemon`) : gardez chaque réglage à un seul endroit, sinon Monit risque de refuser la conf. Vérifiez la syntaxe et rechargez :

```bash title="Vérifier et recharger Monit"
monit -t
systemctl reload monit
monit summary
```

L’ancien test `if 5 restarts within 5 cycles then timeout` s’écrit maintenant avec `unmonitor` : Monit arrête de surveiller le service au lieu de le relancer en boucle.

## <img src="/wp-content/uploads/2011/09/tutoriel_webmin_server_logo-300x234.jpg" alt="" width="130" height="101" class="alignright" srcset="/wp-content/uploads/2011/09/tutoriel_webmin_server_logo-300x234.jpg 300w, /wp-content/uploads/2011/09/tutoriel_webmin_server_logo-560x437.jpg 560w, /wp-content/uploads/2011/09/tutoriel_webmin_server_logo.jpg 640w" sizes="(max-width: 130px) 100vw, 130px" loading="lazy" decoding="async">Installation de Webmin

Webmin n’est pas dans les dépôts Debian. Dans la vidéo, on ajoutait son dépôt à la main et sa clé avec `apt-key`, qui a disparu depuis. Webmin fournit maintenant un script qui ajoute le dépôt et sa clé proprement. Comme toujours avec un script téléchargé, jetez un œil à son contenu avant de le lancer :

```bash title="Installer Webmin"
curl -o webmin-setup-repo.sh https://raw.githubusercontent.com/webmin/webmin/master/webmin-setup-repo.sh
less webmin-setup-repo.sh
sh webmin-setup-repo.sh
apt install --install-recommends webmin
```

L’interface est ensuite accessible sur `https://adresse-du-serveur:10000`, avec un certificat auto-signé au départ. Pensez à ouvrir le port 10000 dans [le pare-feu](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié"), ou mieux, limitez-le à votre adresse IP. Webmin a les pleins pouvoirs sur le serveur, c’est une cible de choix : activez l’authentification à deux facteurs dans ses réglages, et gardez-le à jour.

Si vous voulez une interface d’administration sans ajouter de dépôt externe, Cockpit est dans les dépôts Debian (`apt install cockpit`, puis `https://adresse-du-serveur:9090`). Il fait moins de choses que Webmin, mais il couvre les services, les logs, le stockage et un terminal.

## Installation de Logwatch

Logwatch envoie tous les jours **un résumé des logs par mail**. En un coup d’œil, on voit si le serveur subit des tentatives d’intrusion ou si un service a des soucis.

```bash title="Installer Logwatch"
apt install logwatch
mkdir -p /etc/logwatch/conf
cp /usr/share/logwatch/default.conf/logwatch.conf /etc/logwatch/conf/
```

Dans la copie, `/etc/logwatch/conf/logwatch.conf`, indiquez votre adresse sur la ligne `MailTo`. Modifier la copie plutôt que l’original dans `/usr/share` évite de perdre vos réglages à la prochaine mise à jour. Pour voir un rapport tout de suite dans le terminal : `logwatch --output stdout --range today`.

Logwatch lit surtout des fichiers de log. Sur Debian 12 et 13, sans rsyslog, SSH ou Postfix écrivent seulement dans le journal systemd, et le rapport sera donc assez maigre. Installez `rsyslog` si vous voulez retrouver des rapports complets.

## Des statistiques avec Munin

Munin dessine des graphiques sur l’état du serveur : charge, mémoire, disques, réseau, et des statistiques sur les services. Sur Debian, le paquet `munin` installe le serveur et l’agent local (`munin-node`), avec une configuration Apache toute prête :

```bash title="Installer Munin"
apt install munin munin-node
systemctl restart munin-node
```

Plus besoin de toucher à `htmldir` ni de créer de dossier dans `/var/www` comme dans la vidéo : les pages sont générées dans `/var/cache/munin/www`, et la conf Apache fournie (`/etc/munin/apache24.conf`) les sert sur `/munin`. Attendez 5 à 10 minutes pour voir apparaître les premiers graphiques.

Par défaut, cette conf n’autorise que l’accès depuis le serveur lui-même. Pour y accéder depuis l’extérieur, protégez-la par un mot de passe plutôt que de l’ouvrir à tout le monde. On crée d’abord le fichier des utilisateurs :

```bash title="Créer un utilisateur pour Munin"
htpasswd -c /etc/munin/htpasswd admin
```

Puis, dans `/etc/munin/apache24.conf`, remplacez `Require local` par ces lignes dans le bloc qui concerne `/var/cache/munin/www` :

```apacheconf title="Protection par mot de passe"
AuthType Basic
AuthName "Munin"
AuthUserFile /etc/munin/htpasswd
Require valid-user
```

Le `-c` de `htpasswd` crée le fichier, ne le remettez pas pour ajouter un deuxième utilisateur, sinon il écrase le premier. Rechargez Apache, et passez cette page en HTTPS, sinon le mot de passe circule en clair.

## Et les outils plus récents ?

Ces quatre outils suffisent largement pour un serveur ou deux. Si vous voulez des graphiques plus fins, deux options reviennent souvent. Netdata affiche en temps réel des centaines de métriques sans rien configurer. Prometheus et son agent node_exporter, tous les deux dans Debian, stockent les métriques sur la durée, et Grafana les met en forme dans des tableaux de bord. C’est plus long à mettre en place, mais ça passe bien à l’échelle de plusieurs serveurs.

Et si vous préférez déléguer la surveillance et les mises à jour de vos serveurs, je m’en occupe aussi dans mes prestations de [supervision et maintenance de serveurs Linux](https://madrzejewski.com/consulting/).

_(Image à la une : ekg)_
