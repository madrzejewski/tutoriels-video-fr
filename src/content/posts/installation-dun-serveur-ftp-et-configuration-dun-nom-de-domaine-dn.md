---
title: "Serveur FTP et ajout d'un nom de domaine sur un serveur dédié"
description: "Ajouter un site sur un serveur dédié Debian : SFTP ou ProFTPD, virtual host Apache 2.4, zone DNS avec Bind9 ou chez le registrar. Version mise à jour."
date: 2011-08-13T08:28:53Z
updated: 2026-11-30T08:48:57Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/servers.jpg","width":1140,"height":292,"alt":"serveur dédié ftp"}
archive: "/wp-content/uploads/2026/11/archive-installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn-original.html"
aiUpdate: true
wpId: 1492
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn-original.html">télécharger l’article original</a>.</p></aside>

Dans cet épisode de la série sur les serveurs dédiés ([cliquez ici](/installation-et-configuration-dun-serveur-dedie-debia/) pour le sommaire), on ajoute un site sur le serveur. Il faut trois choses : un moyen d’envoyer les fichiers (le FTP avec **ProFTPD** dans la vidéo), un **virtual host Apache** qui dit « pour ce nom de domaine, les fichiers sont là, et voilà les règles », et un **nom de domaine** qui pointe vers le serveur, ce qui passe par les **DNS** (avec Bind dans la vidéo).

C’est sans doute l’épisode le plus compliqué de la série, surtout à cause des DNS. Avant de commencer, lisez en diagonale [la page Wikipédia sur le DNS](https://fr.wikipedia.org/wiki/Domain_Name_System), ça aide à suivre.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=_tsBGE6Fp0M" class="video-poster" data-youtube="_tsBGE6Fp0M" data-title="Tuto vidéo : Installer un serveur FTP et configurer des noms de domaines sur son serveur" aria-label="Lire la vidéo « Tuto vidéo : Installer un serveur FTP et configurer des noms de domaines sur son serveur »"><img src="/images/youtube/_tsBGE6Fp0M.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=_tsBGE6Fp0M">YouTube</a> · <a href="https://www.dailymotion.com/video/xkhq72_tutoriel-video-installation-d-un-site-configuration-des-dns-et-du-ftp-sur-un-serveur_tech">Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

- le FTP envoie les mots de passe en clair. Aujourd’hui on lui préfère SFTP, qui passe par SSH et qui est déjà installé sur le serveur. ProFTPD existe toujours (le paquet s’appelle maintenant `proftpd-core`) si vous avez vraiment besoin du FTP ;
- Apache 2.4 a changé la syntaxe des droits d’accès : `Order allow,deny` et `Allow from all` sont remplacés par `Require all granted`. Et sur Debian, les fichiers de `sites-available` doivent se terminer par `.conf`, sinon `a2ensite` les ignore ;
- depuis Debian 12, les dossiers personnels sont créés avec les droits `0700`. Apache ne peut donc plus lire `/home/utilisateur/www` sans un réglage en plus ;
- héberger soi-même son serveur DNS principal est devenu rare. Le plus simple est de garder les DNS chez le registrar (ou chez un service DNS) et d’y créer les enregistrements. La partie Bind reste là pour ceux qui veulent le faire ;
- sur Debian 12 et 13, le service Bind s’appelle `named`, et `dig` remplace avantageusement `nslookup` pour les vérifications ;
- il faut penser à IPv6 (enregistrements `AAAA`) et au HTTPS, que l’on a ajouté dans [l’épisode précédent](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/).

## Envoyer les fichiers : SFTP ou FTP

### La solution simple : SFTP

SFTP fonctionne avec le serveur SSH déjà en place, sans rien installer. FileZilla, WinSCP ou Cyberduck savent s’y connecter : choisissez le protocole SFTP, l’adresse du serveur, le port SSH et l’utilisateur. Pour un site qui a son propre utilisateur (voir plus bas), c’est suffisant.

Si vous voulez qu’un utilisateur ne puisse faire que du SFTP, sans shell, et qu’il reste enfermé dans son dossier, OpenSSH sait le faire. Créez un groupe `sftponly`, mettez-y l’utilisateur, puis ajoutez ce bloc dans un fichier de `/etc/ssh/sshd_config.d/` :

```bash title="/etc/ssh/sshd_config.d/sftp.conf"
Match Group sftponly
    ChrootDirectory %h
    ForceCommand internal-sftp
    AllowTcpForwarding no
    X11Forwarding no
```

La contrainte à connaître : le dossier du chroot (ici le dossier personnel) doit appartenir à root et ne pas être modifiable par l’utilisateur. On lui donne donc un sous-dossier à lui, comme `www`. Testez avec `sshd -t`, puis `systemctl reload ssh`. Si vous avez mis une directive `AllowUsers` dans [le premier épisode](/se-connecter-en-ssh-a-un-serveur-dedie-ov/), ajoutez-y ces utilisateurs.

### Si vous avez besoin du FTP : ProFTPD

ProFTPD s’installe toujours en une commande. La question « inetd ou indépendamment » de l’époque n’existe plus, il tourne directement comme un service :

```bash title="Installer ProFTPD"
apt install proftpd-core
```

Voici l’équivalent à jour de la configuration que je recommandais, à mettre dans un fichier à vous, `/etc/proftpd/conf.d/perso.conf` :

```bash title="/etc/proftpd/conf.d/perso.conf"
# IPv6 activé (en 2011, je le coupais en me disant que ça risquait de changer sous peu)
UseIPv6 on
# pas de requête ident vers les clients
IdentLookups off
# enfermer chaque utilisateur dans le dossier www de son home
DefaultRoot ~/www
# autoriser la reprise des envois et des téléchargements
AllowStoreRestart on
AllowRetrieveRestart on
```

Comme le FTP envoie le mot de passe en clair, activez au minimum le chiffrement TLS (FTPS) : le module est fourni, sa configuration se trouve dans `/etc/proftpd/tls.conf`, et on peut réutiliser le certificat Let’s Encrypt du site. N’oubliez pas d’ouvrir le port 21 (et la plage de ports passifs si vous en définissez une) dans [le pare-feu](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié"). On redémarre avec `systemctl restart proftpd`, puis on teste avec un utilisateur système depuis FileZilla.

Si l’envoi de fichiers échoue, c’est presque toujours une histoire de droits, par exemple un dossier qui appartient à root. `chown utilisateur:utilisateur dossier` règle la question.

## Configuration d’Apache : les virtual hosts

Pour ajouter un site, il faut dire à Apache dans quel dossier aller chercher les fichiers et quelles règles appliquer. La règle que je suivais tient toujours : un nouveau site = un nouveau fichier virtual host dans `/etc/apache2/sites-available/`, avec l’extension `.conf`. Comme tous les virtual hosts se ressemblent, ça finit en copier-coller.

Ma configuration avait une particularité : un site = un utilisateur système. Chaque site a son propre compte, son propre accès SFTP ou FTP et ses fichiers dans son dossier, cloisonnés des autres. Ça reste une bonne idée, surtout avec PHP-FPM qui permet de faire tourner le PHP de chaque site sous son utilisateur (c’est l’objet de [l’épisode suivant sur la sécurité d’Apache](/securiser-votre-serveur-web-avec-2-modules-apache-suexec-et-suphp/ "Sécuriser son serveur avec suEXEC et suPHP")). Dans la vidéo, je passais par le module `userdir`. Pas besoin, il suffit de pointer le `DocumentRoot` vers le dossier du site.

On crée l’utilisateur et son dossier :

```bash title="Créer l'utilisateur du site"
adduser monsite
mkdir /home/monsite/www
chown monsite:monsite /home/monsite/www
# Debian 12+ crée les home en 0700 : on laisse Apache traverser le dossier, sans pouvoir le lister
chmod 711 /home/monsite
```

Puis le virtual host. Voici l’exemple de la vidéo, réécrit pour Apache 2.4 :

```apacheconf title="/etc/apache2/sites-available/example.com.conf"
<VirtualHost *:80>
    # adresse à contacter en cas de problème
    ServerAdmin webmaster@example.com
    # nom de domaine principal, avec les www
    ServerName www.example.com
    # les autres noms du site, en général le domaine sans les www
    ServerAlias example.com
    # là où sont stockés les fichiers du site
    DocumentRoot /home/monsite/www

    <Directory /home/monsite/www>
        # suivre les liens symboliques ; MultiViews permet d'appeler /index
        # et de tomber sur index.php ou index.html
        Options FollowSymLinks MultiViews
        # autoriser les .htaccess
        AllowOverride All
        # syntaxe Apache 2.4 (remplace Order allow,deny et Allow from all)
        Require all granted
    </Directory>

    # un fichier de log par site, plus pratique pour chercher un problème
    ErrorLog ${APACHE_LOG_DIR}/example.com-error.log
    CustomLog ${APACHE_LOG_DIR}/example.com-access.log combined
</VirtualHost>
```

Le bloc `<Directory />` de l’exemple d’origine n’est plus utile : la conf par défaut de Debian interdit déjà tout l’accès au système de fichiers, sauf aux dossiers qu’on autorise explicitement. On active le site, on vérifie, on recharge :

```bash title="Activer le site"
a2ensite example.com
apache2ctl configtest
systemctl reload apache2
```

Une fois que le domaine pointe vers le serveur, `certbot --apache -d www.example.com -d example.com` ajoute le HTTPS à ce virtual host. Pour les autres options, la [documentation d’Apache 2.4](https://httpd.apache.org/docs/2.4/fr/) existe en français.

## Faire pointer le nom de domaine

### La solution simple : les DNS du registrar

Dans la vidéo, le serveur était lui-même serveur DNS principal du domaine, avec Bind, et OVH servait de DNS secondaire. Ça marche, mais il faut maintenir deux serveurs DNS, et si le dédié tombe, le secondaire doit tenir seul. Aujourd’hui, la plupart des gens laissent les DNS chez le registrar (OVHcloud, Gandi et les autres fournissent un éditeur de zone) ou chez un service DNS dédié. Il suffit alors de créer quelques enregistrements dans l’interface :

- `example.com` de type **A** vers l’adresse IPv4 du serveur, et de type **AAAA** vers son adresse IPv6 ;
- `www.example.com` de type **CNAME** vers `example.com` (ou un A et un AAAA) ;
- éventuellement un **MX** pour le mail, voir [l’épisode sur le serveur mail](/installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier/ "Installation et configuration d'un serveur de mail").

C’est tout, rien à installer sur le serveur. Si vous voulez quand même gérer vos zones vous-même, la suite est pour vous.

### Configuration des DNS avec Bind9

On installe Bind, puis on distingue deux étapes : déclarer la zone dans `/etc/bind/named.conf.local`, et écrire le fichier de zone du domaine, par exemple `/etc/bind/db.example.com`.

```bash title="Installer Bind"
apt install bind9 bind9-dnsutils
```

Sur Debian, Bind écoute déjà sur toutes les interfaces, la modification de `listen-on` de la vidéo n’est plus nécessaire. Par contre, un serveur DNS faisant autorité ne doit pas répondre aux requêtes récursives pour tout internet, sinon il sert de relais pour des attaques par amplification. Dans `/etc/bind/named.conf.options`, ajoutez dans le bloc `options` :

```bash title="Extrait de /etc/bind/named.conf.options"
// serveur faisant autorité seulement, pas de résolveur ouvert
recursion no;
allow-query { any; };
```

La déclaration de la zone, dans `/etc/bind/named.conf.local` :

```bash title="/etc/bind/named.conf.local"
zone "example.com" {
    type primary;
    file "/etc/bind/db.example.com";
    // adresse du DNS secondaire, fournie par l'hébergeur
    allow-transfer { 198.51.100.53; };
    notify yes;
};
```

- **type primary** : ce serveur est le serveur principal de la zone. Dans la vidéo j’écrivais `master`, Bind accepte encore ce mot, mais la documentation utilise maintenant `primary` et `secondary` ;
- **allow-transfer** : l’adresse du DNS secondaire, qui a le droit de copier la zone. Elle vous est donnée par votre hébergeur (chez OVHcloud, dans la partie DNS secondaire du serveur) ;
- **notify** : prévient le secondaire à chaque mise à jour ;
- **file** : le fichier qui décrit le domaine et ses sous-domaines.

Et un exemple de fichier de zone, `/etc/bind/db.example.com` (les adresses sont des adresses de documentation, à remplacer par les vôtres) :

```bash title="/etc/bind/db.example.com"
$TTL 3600
@   IN  SOA ns1.example.com. hostmaster.example.com. (
        2026113001 ; SERIAL
        3600       ; REFRESH
        15M        ; RETRY
        1W         ; EXPIRE
        600 )      ; NEGATIVE CACHE TTL
;
; serveurs de noms
;
@       IN  NS      ns1.example.com.
@       IN  NS      ns-secondaire.hebergeur.example.
;
; machines du domaine
;
@       IN  A       203.0.113.10
@       IN  AAAA    2001:db8::10
ns1     IN  A       203.0.113.10
mail    IN  A       203.0.113.10
www     IN  CNAME   example.com.
@       IN  MX  10  mail.example.com.
;
; tous les autres sous-domaines
;
*       IN  A       203.0.113.10
```

- **$TTL** : la durée de vie, c’est-à-dire le temps maximum pendant lequel les autres serveurs gardent l’information en cache (ici 3600 s, soit 1 h) ;
- **@** : désigne le domaine de la zone (ici `example.com`) ;
- **IN** : la classe. Sur internet c’est toujours IN ;
- **SOA** : indique le serveur de noms principal, l’adresse mail du responsable (avec un point à la place du @) et les paramètres d’expiration ;
- **SERIAL** : un numéro de version au format AAAAMMJJNN, à augmenter à chaque modification du fichier, sinon le secondaire ne voit pas la mise à jour ;
- **REFRESH** : tous les combien le secondaire vérifie s’il y a une nouvelle version de la zone ;
- **RETRY** : combien de temps il attend avant de réessayer si la vérification a échoué ;
- **EXPIRE** : au bout de combien de temps sans nouvelles du principal le secondaire considère la zone comme expirée ;
- **NEGATIVE CACHE TTL** : combien de temps les autres serveurs gardent en cache une réponse « ce nom n’existe pas ».

Chaque ligne d’enregistrement suit le même ordre :

1. le nom concerné : pour `www.example.com`, on écrit simplement `www` ;
2. un TTL facultatif, propre à cette ligne ;
3. le mot clé `IN`, dans tous les cas ;
4. le type d’enregistrement : **A** associe une adresse IPv4 à un nom, **AAAA** une adresse IPv6, **MX** désigne le serveur de mail, **CNAME** crée un alias vers un autre nom ;
5. la valeur : une adresse IP ou un nom de domaine (avec un point final pour un nom complet).

Dans l’exemple de la vidéo, j’avais une ligne A pour chaque service (`smtp`, `pop`, `imap`, `ftp`…). Rien d’obligatoire, ne créez que les noms dont vous avez besoin.

### Vérifier la configuration

Bind fournit deux outils pour vérifier les fichiers avant de les charger :

```bash title="Vérifier et recharger Bind"
named-checkconf -z
named-checkzone example.com /etc/bind/db.example.com
systemctl reload named
```

Ensuite, depuis votre poste, interrogez directement le serveur pour voir s’il répond correctement :

```bash title="Interroger le serveur DNS"
dig @203.0.113.10 example.com A
dig @203.0.113.10 www.example.com
```

La réponse doit contenir l’adresse IP de votre serveur, avec le drapeau `aa` (réponse faisant autorité). Pensez à ouvrir le port 53 en TCP et en UDP dans le pare-feu.

### Déclarer le serveur chez l’hébergeur et le registrar

Il reste deux manipulations dans l’espace client de l’hébergeur. Les captures ci-dessous montrent l’ancien manager d’OVH : l’interface a changé depuis, mais les deux étapes restent les mêmes. D’abord, ajoutez le domaine au DNS secondaire de l’hébergeur, en indiquant l’IP de votre serveur. À l’époque, ça ressemblait à ça :

<a href="/wp-content/uploads/2011/08/serveur_dedie_ovh_dns2.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/08/serveur_dedie_ovh_dns2.png" alt="" width="546" height="249" class="aligncenter" srcset="/wp-content/uploads/2011/08/serveur_dedie_ovh_dns2.png 546w, /wp-content/uploads/2011/08/serveur_dedie_ovh_dns2-300x136.png 300w" sizes="(max-width: 546px) 100vw, 546px" loading="lazy" decoding="async"></a>[\
](/wp-content/uploads/2011/08/serveur_dedie_ovh_dns1.png)

Ensuite, dans la gestion du nom de domaine, remplacez les serveurs DNS par le vôtre en principal et celui de l’hébergeur en secondaire. Si votre serveur DNS porte un nom du domaine lui-même (`ns1.example.com`), le registrar vous demandera aussi son adresse IP (on appelle ça un enregistrement glue).

<a href="/wp-content/uploads/2011/08/serveur_dede_ovh_ndd_dns.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/08/serveur_dede_ovh_ndd_dns.png" alt="" width="540" height="379" class="aligncenter" srcset="/wp-content/uploads/2011/08/serveur_dede_ovh_ndd_dns.png 540w, /wp-content/uploads/2011/08/serveur_dede_ovh_ndd_dns-300x210.png 300w" sizes="(max-width: 540px) 100vw, 540px" loading="lazy" decoding="async"></a>Le changement de serveurs DNS peut mettre jusqu’à 24 à 48 heures pour être vu partout, souvent beaucoup moins. Si le registrar refuse la modification, vérifiez que votre serveur répond bien de l’extérieur avec `dig` (pare-feu, `allow-query`, zone chargée sans erreur dans `journalctl -u named`).

Pour aller plus loin, la [documentation de Bind 9](https://bind9.readthedocs.io/) détaille toutes les options. À l’époque, un article de SkyMinds m’avait bien aidé à faire marcher mes DNS la première fois.

Et pour déplacer des sites existants d’un serveur à un autre, la [migration de sites et de serveurs Linux](https://madrzejewski.com/consulting/) fait partie des missions que je propose.

_(Image à la une : Image du kit online)_
