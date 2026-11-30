---
title: "Installation d'Apache, PHP, MariaDB et phpMyAdmin sur un serveur dédié"
description: "Installer Apache, PHP 8.4 en PHP-FPM, MariaDB et phpMyAdmin sur Debian 13 : paquets, fichiers de conf, sécurisation de la base et certificat HTTPS."
date: 2011-08-13T08:28:30Z
updated: 2026-11-30T08:48:58Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/servers2.jpg","width":1140,"height":300,"alt":"configurer apache php mysql"}
archive: "/wp-content/uploads/2026/11/archive-serveur-dedie-apache-mariadb-original.html"
aiUpdate: true
wpId: 1490
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-serveur-dedie-apache-mariadb-original.html">télécharger l’article original</a>.</p></aside>

Dans cet épisode de la série sur les serveurs dédiés ([sommaire des tutos](/installation-et-configuration-dun-serveur-dedie-debia/)), on installe ce qu’il faut pour mettre un site en ligne :

- le serveur web **Apache** ;
- **PHP**, pour les pages dynamiques ;
- une base de données **MariaDB** (MySQL dans la vidéo) ;
- **phpMyAdmin**, pour gérer les bases depuis le navigateur.

La vidéo montre aussi comment Apache s’organise et comment activer ou désactiver des modules et des sites. Pensez au plein écran avec la HD.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=J7tzhiMvRWM" class="video-poster" data-youtube="J7tzhiMvRWM" data-title="Tutoriel vidéo : installation d’apache, mysql, php et phpmyadmin sur un serveur dédié" aria-label="Lire la vidéo « Tutoriel vidéo : installation d’apache, mysql, php et phpmyadmin sur un serveur dédié »"><img src="/images/youtube/J7tzhiMvRWM.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=J7tzhiMvRWM">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xkclck_tutoriel-video-installation-d-apache-mysql-php-et-phpmyadmin-sur-un-serveur-dedie_tech">Voir sur Dailmyotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

La vidéo a été tournée sur une Debian de 2011, avec PHP 5 et MySQL 5. Sur Debian 13 « trixie », la version stable au moment de cette mise à jour :

- PHP est en version 8.4. Les paquets ne s’appellent plus `php5-*` mais `php8.4-*`, et les paquets `php-*` sans numéro suivent toujours la version de la distribution. Plusieurs extensions de la liste d’origine ont disparu de PHP (`mcrypt`, `mhash`, `ming`, `recode`…) ;
- Debian fournit MariaDB à la place de MySQL (MariaDB 11.8). Les commandes `mysql` fonctionnent toujours, et le compte root de la base s’authentifie maintenant par le système, sans mot de passe ;
- plusieurs options du `my.cnf` de l’époque n’existent plus (`log_slow_queries`, `default-character-set` côté serveur) ou ne servent plus à grand-chose (le cache de requêtes, désactivé par défaut) ;
- on pilote les services avec `systemctl` au lieu de `/etc/init.d/…` ;
- le dossier par défaut des sites est `/var/www/html` et plus `/var/www` ;
- HTTPS est devenu la norme, et Let’s Encrypt fournit des certificats gratuits. On l’ajoute à la fin.

Les codes de configuration de l’article d’origine ne s’affichaient d’ailleurs plus correctement sur la page. Ils sont refaits ci-dessous, et les versions de 2011 restent dans l’archive.

## Installation d’Apache

**Apache** est le serveur web, c’est lui qui **envoie les pages aux visiteurs**. Le paquet `apache2-common` de la vidéo n’existe plus, un seul paquet suffit :

```bash title="Installer Apache"
apt install apache2
```

Allez sur `http://adresse-ip-du-serveur/` : la page « It works! » de Debian doit s’afficher. La configuration par défaut est correcte, mais deux réglages méritent d’être changés. Sur Debian, ils sont déjà présents dans `/etc/apache2/conf-available/security.conf` : passez-les à ces valeurs pour qu’Apache arrête d’afficher sa version et celle du système sur les pages d’erreur.

```apacheconf title="/etc/apache2/conf-available/security.conf"
# ne pas afficher la version d'Apache et du système
ServerTokens Prod
ServerSignature Off
```

Pour donner un nom au serveur (et éviter l’avertissement « Could not reliably determine the server’s fully qualified domain name »), créez un petit fichier de conf et activez-le :

```bash title="Donner un nom au serveur"
echo "ServerName serveur.example.com" > /etc/apache2/conf-available/servername.conf
a2enconf servername
apache2ctl configtest
systemctl reload apache2
```

Remplacez `serveur.example.com` par le nom de votre machine (chez OVH, c’est le nom de type `nsXXXXXX.ip-XX-XX-XX.eu` fourni dans le mail d’installation, ou un nom de domaine à vous). `apache2ctl configtest` vérifie la syntaxe : prenez l’habitude de le lancer avant chaque rechargement.

Dans la vidéo, j’utilisais aussi ces commandes, qui n’ont pas changé :

- `a2enmod` / `a2dismod` : activer ou désactiver un module Apache ;
- `a2ensite` / `a2dissite` : activer ou désactiver un site ;
- `a2enconf` / `a2disconf` : la même chose pour les bouts de conf de `conf-available` ;
- `apache2ctl -M` : la liste des modules chargés.

Le principe reste le même : les modules disponibles sont dans `/etc/apache2/mods-available`, ceux qui sont activés dans `/etc/apache2/mods-enabled` (ce sont des liens symboliques). Pareil pour les sites avec `sites-available` et `sites-enabled`. Pour ajouter un site, on crée un fichier de configuration (un virtual host) dans `/etc/apache2/sites-available`, puis on l’active avec `a2ensite`. C’est l’objet de [l’épisode suivant](/installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn/).

## Installation de PHP

Un serveur qui ne sait servir que du HTML ne va pas très loin, il faut PHP pour les pages dynamiques. En 2011, la méthode classique était `mod_php`, chargé directement dans Apache. Elle existe toujours, mais aujourd’hui on préfère PHP-FPM : PHP tourne dans ses propres processus, Apache peut utiliser son mode `event` (plus économe), et on peut faire tourner chaque site sous un utilisateur différent, ce qui servira dans [l’épisode sur la sécurité d’Apache](/securiser-votre-serveur-web-avec-2-modules-apache-suexec-et-suphp/ "Sécuriser son serveur avec suEXEC et suPHP").

La liste des paquets est beaucoup plus courte qu’à l’époque. Voici une base qui couvre la plupart des applications (WordPress, Nextcloud, les frameworks PHP courants) :

```bash title="Installer PHP-FPM et les extensions courantes"
apt install php-fpm php-mysql php-curl php-gd php-intl php-mbstring php-xml php-zip php-imagick
a2enmod proxy_fcgi setenvif
a2enconf php8.4-fpm
systemctl reload apache2
```

Pour vérifier que PHP répond, créez un fichier de test, ouvrez-le dans le navigateur, puis supprimez-le aussitôt (il affiche beaucoup d’informations sur le serveur) :

```bash title="Tester PHP"
echo '<?php phpinfo();' > /var/www/html/info.php
# ouvrez http://adresse-ip-du-serveur/info.php, puis :
rm /var/www/html/info.php
```

Ensuite, quelques réglages dans le `php.ini`. Plutôt que de modifier le gros fichier `/etc/php/8.4/fpm/php.ini`, ajoutez un fichier à vous dans `/etc/php/8.4/fpm/conf.d/`, il est lu après et survit aux mises à jour :

```bash title="/etc/php/8.4/fpm/conf.d/99-perso.ini"
; ne pas annoncer la version de PHP dans les en-têtes HTTP
expose_php = Off
; pas d'erreurs affichées aux visiteurs, elles vont dans les logs
display_errors = Off
log_errors = On
; fuseau horaire
date.timezone = Europe/Paris
; taille maximale des fichiers envoyés
upload_max_filesize = 32M
post_max_size = 32M
; mémoire maximale par script
memory_limit = 256M
```

Les valeurs de taille et de mémoire dépendent de vos sites, adaptez-les. Toutes les directives sont décrites dans [la documentation de PHP](https://www.php.net/manual/fr/ini.list.php). Après chaque modification, rechargez PHP-FPM avec `systemctl reload php8.4-fpm`.

## Installation et configuration de MariaDB

Debian ne fournit plus MySQL, c’est MariaDB qui le remplace. C’est un fork de MySQL, compatible pour l’essentiel : les applications PHP ne voient pas la différence.

```bash title="Installer MariaDB"
apt install mariadb-server
```

L’installation ne demande plus de mot de passe root. Le compte root de MariaDB est lié au compte root du système : en root, la commande `mariadb` (ou `mysql`) vous connecte directement. Ensuite, lancez le script de sécurisation, l’équivalent du `mysql_secure_installation` de la vidéo :

```bash title="Sécuriser MariaDB"
mariadb-secure-installation
```

Il propose de supprimer les utilisateurs anonymes, la base de test et la connexion root à distance : répondez oui. Vous pouvez répondre non au passage à l’authentification par socket et au changement de mot de passe root, l’authentification par le système est déjà la plus sûre.

Pour les réglages, ajoutez un fichier dans `/etc/mysql/mariadb.conf.d/`. Voici l’équivalent à jour des options que je recommandais :

```bash title="/etc/mysql/mariadb.conf.d/99-perso.cnf"
[mysqld]
# messages d'erreur en français
lc_messages = fr_FR
# journal des requêtes lentes (remplace log_slow_queries)
slow_query_log = 1
slow_query_log_file = /var/log/mysql/mariadb-slow.log
# une requête est lente au-delà de 2 secondes
long_query_time = 2
# mémoire réservée au cache InnoDB : le réglage qui compte le plus
innodb_buffer_pool_size = 512M
```

Pas besoin de régler l’encodage : MariaDB utilise déjà `utf8mb4` par défaut sur Debian, qui gère tous les caractères Unicode (l’`utf8` de l’époque ne gérait pas les emoji, par exemple). Les options `key_buffer` et `query_cache` concernaient surtout les tables MyISAM et le cache de requêtes, deux choses qu’on n’utilise plus vraiment. Le réglage qui compte maintenant, c’est `innodb_buffer_pool_size` : sur un serveur qui ne fait que de la base de données, on lui donne souvent une grosse partie de la RAM, sur un serveur web qui fait tout, une valeur plus modeste comme ici. Appliquez les changements avec `systemctl restart mariadb`.

Pour chaque site, créez une base et un utilisateur dédiés, plutôt que de tout faire en root :

```sql title="Créer une base et son utilisateur"
CREATE DATABASE monsite;
CREATE USER 'monsite'@'localhost' IDENTIFIED BY 'un-mot-de-passe-solide';
GRANT ALL PRIVILEGES ON monsite.* TO 'monsite'@'localhost';
```

## Installation de phpMyAdmin

Pour gérer les bases depuis le navigateur, phpMyAdmin est toujours dans les dépôts de Debian 13 :

```bash title="Installer phpMyAdmin"
apt install phpmyadmin
```

Pendant l’installation, cochez **apache2** avec la **barre d’espace**. Si vous appuyez sur Entrée sans cocher, l’installation passe à la suite sans configurer Apache (ça m’est arrivé aussi, forcément). Pour rattraper le coup : `dpkg-reconfigure phpmyadmin`. Acceptez ensuite la configuration de la base avec dbconfig-common.

Comme root ne se connecte plus avec un mot de passe, il ne peut pas se connecter à phpMyAdmin. Créez un compte d’administration pour ça :

```sql title="Compte d'administration pour phpMyAdmin"
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'un-autre-mot-de-passe-solide';
GRANT ALL PRIVILEGES ON *.* TO 'admin'@'localhost' WITH GRANT OPTION;
```

phpMyAdmin est ensuite accessible sur `http://votre-serveur/phpmyadmin`. C’est une cible très visée par les robots, donc ne le laissez pas ouvert à tout internet. Le plus simple est de limiter l’accès à votre IP dans `/etc/apache2/conf-available/phpmyadmin.conf`, en ajoutant `Require ip 203.0.113.10` (votre adresse) dans le bloc `<Directory /usr/share/phpmyadmin>`. Autre solution : passer par un tunnel SSH et ne jamais l’exposer.

## HTTPS avec Let’s Encrypt

Dernier point, absent de la vidéo parce qu’en 2011 un certificat coûtait de l’argent : le HTTPS. Les navigateurs marquent maintenant les sites en HTTP comme non sécurisés, et Let’s Encrypt délivre des certificats gratuits renouvelés automatiquement. Une fois que votre nom de domaine pointe vers le serveur (voir l’épisode suivant) :

```bash title="Obtenir un certificat avec certbot"
apt install certbot python3-certbot-apache
certbot --apache -d www.example.com -d example.com
```

certbot modifie le virtual host pour activer HTTPS et installe un minuteur systemd qui renouvelle le certificat tout seul. Vous pouvez vérifier que le renouvellement marche avec `certbot renew --dry-run`.

Si plus tard vous mettez Nginx devant Apache pour gérer le HTTPS, attention : Apache croit alors servir du HTTP, avec des boucles de redirection et des IP client fausses à la clé. J’ai détaillé les pièges dans [terminer le TLS sur Nginx devant Apache](https://madrzejewski.com/articles/offloader-ssl-nginx-reverse-proxy-apache/).

Le tutoriel est terminé. Pour progresser, rien ne vaut quelques recherches et de la bidouille dans les fichiers de conf.

(Image à la une : DC-31 du kit de photo online)
