---
title: "Sécuriser votre serveur web : suEXEC, suPHP et PHP-FPM par site"
description: "suPHP a disparu : faire tourner le PHP de chaque site sous son propre utilisateur avec un pool PHP-FPM par site sur Apache, et remplacer les php_value."
date: 2011-08-31T14:11:58Z
updated: 2026-11-30T08:49:23Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/security.jpg","width":1140,"height":280,"alt":"sécuriser son serveur"}
archive: "/wp-content/uploads/2026/11/archive-serveur-dedie-securite-apache-original.html"
aiUpdate: true
wpId: 1657
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 31 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-serveur-dedie-securite-apache-original.html">télécharger l’article original</a>.</p></aside>

Dans cet épisode ([sommaire ici](/installation-et-configuration-dun-serveur-dedie-debia/ "Sommaire des tutos sur l'administration d'un serveur")), on s’occupe d’un problème de sécurité classique sur un serveur qui héberge plusieurs sites. Par défaut, quand Apache exécute un script PHP, il le fait en tant qu’utilisateur **www-data**, le même pour tous les sites. Si un script mal conçu a une faille, le pirate se retrouve avec les droits de www-data, et donc la possibilité de lire ou modifier les fichiers des autres sites.

En 2011, la solution était d’installer deux modules Apache, **suEXEC** et **suPHP**, pour que chaque script tourne sous l’utilisateur propriétaire des fichiers. Si vous avez suivi la série depuis le début, vous avez déjà la bonne organisation : **un site = un utilisateur**. C’est maintenant que ça prend tout son sens.

Il y a un autre avantage, très concret : les CMS comme WordPress savent se mettre à jour et installer des extensions tout seuls, à condition de pouvoir écrire dans leurs propres fichiers. Quand PHP tourne en www-data et que les fichiers appartiennent à l’utilisateur du site, ça ne marche pas. Quand PHP tourne sous l’utilisateur du site, si.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=nxlw9v7UyxU" class="video-poster" data-youtube="nxlw9v7UyxU" data-title="Sécuriser son serveur web avec suEXEC et suPHP" aria-label="Lire la vidéo « Sécuriser son serveur web avec suEXEC et suPHP »"><img src="/images/youtube/nxlw9v7UyxU.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.dailymotion.com/video/xks1ja_tutoriel-video-securiser-son-serveur-web-avec-2-modules-apache-suexec-et-suphp_tech">cliquez sur ce lien</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Le principe montré dans la vidéo tient toujours, mais les outils ont changé :

- **suPHP n’existe plus**. Il n’est plus maintenu depuis des années et a disparu des paquets Debian. Il était aussi lent, parce qu’il relançait PHP à chaque requête ;
- son remplaçant, c’est **PHP-FPM**, déjà installé dans [l’épisode sur Apache et PHP](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/). On crée un « pool » de processus PHP par site, chacun avec son utilisateur ;
- **suEXEC** existe toujours (paquets `apache2-suexec-pristine` et `apache2-suexec-custom`), mais il ne concerne que les scripts CGI. Si vous n’utilisez que du PHP, vous n’en avez plus besoin ;
- le module `php5` qu’on désactivait dans la vidéo s’appelle maintenant `php8.4` (s’il est installé), et l’extension suhosin, dont je parlais pour Roundcube, n’est plus d’actualité ;
- pour les réglages PHP propres à un site, les fichiers `.user.ini` remplacent l’astuce du `php.ini` avec `suPHP_ConfigPath`.

## Un pool PHP-FPM par site

Si `mod_php` est encore activé (le paquet `libapache2-mod-php`), on le désactive pour laisser PHP-FPM faire le travail, et on passe Apache sur le MPM `event` :

```bash title="Passer de mod_php à PHP-FPM"
a2dismod php8.4
a2dismod mpm_prefork
a2enmod mpm_event proxy_fcgi setenvif
a2enconf php8.4-fpm
```

Ensuite, pour chaque site, un fichier de pool dans `/etc/php/8.4/fpm/pool.d/`. L’exemple suivant reprend le site `monsite` créé dans [l’épisode sur les virtual hosts](/installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn/) :

```bash title="/etc/php/8.4/fpm/pool.d/monsite.conf"
[monsite]
; le PHP de ce site tourne sous son propre utilisateur
user = monsite
group = monsite

; socket propre au site, lisible par Apache
listen = /run/php/php8.4-fpm-monsite.sock
listen.owner = www-data
listen.group = www-data
listen.mode = 0660

; processus lancés à la demande : économe pour les petits sites
pm = ondemand
pm.max_children = 10
pm.process_idle_timeout = 30s

; le site ne peut pas lire en dehors de son dossier
php_admin_value[open_basedir] = /home/monsite/www:/home/monsite/tmp
; fichiers temporaires et sessions séparés des autres sites
php_admin_value[upload_tmp_dir] = /home/monsite/tmp
php_admin_value[session.save_path] = /home/monsite/tmp
php_admin_value[sys_temp_dir] = /home/monsite/tmp
```

Le dossier temporaire doit exister et appartenir à l’utilisateur du site :

```bash title="Dossier temporaire du site"
mkdir -m 700 /home/monsite/tmp
chown monsite:monsite /home/monsite/tmp
```

Le pool par défaut, `www.conf`, peut rester en place pour le site par défaut. Vérifiez la conf puis rechargez PHP-FPM :

```bash title="Vérifier et recharger PHP-FPM"
php-fpm8.4 -t
systemctl reload php8.4-fpm
```

## Modification des virtual hosts

Dans la vidéo, on ajoutait la ligne `SuexecUserGroup` dans chaque virtual host. Avec PHP-FPM, on indique à la place à quel pool envoyer les fichiers PHP du site. Ajoutez ce bloc dans le `<VirtualHost>` de chaque site :

```apacheconf title="À ajouter dans le virtual host du site"
# les fichiers PHP de ce site partent vers son pool, donc tournent en "monsite"
<FilesMatch "\.php$">
    SetHandler "proxy:unix:/run/php/php8.4-fpm-monsite.sock|fcgi://localhost"
</FilesMatch>
```

C’est là que la règle « un site = un utilisateur » simplifie tout : un utilisateur, un pool, un socket, une ligne dans le virtual host. On recharge Apache :

```bash title="Recharger Apache"
apache2ctl configtest
systemctl reload apache2
```

Pour vérifier, mettez un fichier `test.php` contenant `<?php echo get_current_user(), ' / ', exec('whoami');` dans le dossier du site, ouvrez-le, puis supprimez-le. Il doit afficher deux fois le nom de l’utilisateur du site, et plus `www-data`.

### Les droits sur les fichiers

Apache lit toujours lui-même les fichiers statiques (images, CSS, JavaScript), donc il doit pouvoir les lire. Les fichiers PHP, eux, ne sont lus que par le pool, sous l’utilisateur du site. Ça permet de protéger les fichiers sensibles. Par exemple, le `wp-config.php` de WordPress, qui contient le mot de passe de la base, peut passer en `chmod 600` : seul l’utilisateur du site peut le lire, ni Apache ni les autres sites.

## Problèmes avec les .htaccess et les erreurs 500

Le même piège qu’avec suPHP existe avec PHP-FPM. Les directives `php_value` et `php_flag` dans un `.htaccess` ne fonctionnent qu’avec `mod_php`. Une fois `mod_php` désactivé, Apache ne les connaît plus et répond par une erreur 500. Il faut donc les retirer de tous les `.htaccess`.

Pour les remplacer, PHP-FPM lit les fichiers `.user.ini` placés à la racine du site (et dans ses sous-dossiers). La syntaxe est celle du `php.ini`, sans l’astuce `suPHP_ConfigPath` de l’époque :

```bash title="/home/monsite/www/.user.ini"
; exemple : l'équivalent de "php_value upload_max_filesize 64M" dans un .htaccess
upload_max_filesize = 64M
post_max_size = 64M
```

PHP relit ces fichiers toutes les cinq minutes par défaut, ne vous étonnez pas si un changement n’est pas pris en compte tout de suite. Les réglages qui doivent s’imposer au site sans qu’il puisse les changer vont plutôt dans le pool, avec `php_admin_value`. Toutes les directives sont dans [la documentation de PHP](https://www.php.net/manual/fr/ini.list.php "Liste des directives PHP.ini").

## Et ensuite ?

Pour aller plus loin sur la sécurité du serveur web, vous pouvez regarder du côté de ModSecurity, un pare-feu applicatif pour Apache. Il est dans les dépôts Debian (`libapache2-mod-security2`), avec les règles OWASP CRS (`modsecurity-crs`). Commencez en mode détection seule, sinon il risque de bloquer des requêtes légitimes. Et le reste ne change pas depuis 2011 : désactiver les services inutiles, garder le système à jour et regarder les logs régulièrement.

Si vous allez jusqu’à chrooter les pools PHP-FPM, certaines fonctions cassent sans message clair, curl en HTTPS par exemple. J’ai raconté comment trouver les fichiers manquants dans [faire fonctionner curl en HTTPS dans un PHP-FPM chrooté](https://madrzejewski.com/articles/faire-fonctionner-curl-en-https-dans-un-environnement-php-fpm-chroote/).

_(Image à la une : Barbed wire fence)_
