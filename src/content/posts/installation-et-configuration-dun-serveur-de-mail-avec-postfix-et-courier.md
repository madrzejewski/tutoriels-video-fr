---
title: "Installation d'un serveur de mail avec Postfix et Dovecot"
description: "Monter un serveur mail sur Debian 13 avec Postfix, Dovecot 2.4 et MariaDB pour les adresses virtuelles, plus Roundcube, TLS, SPF, DKIM et DMARC."
date: 2011-08-20T12:20:10Z
updated: 2026-11-30T08:48:56Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/boitesauxlettres.jpg","width":1140,"height":300,"alt":"configurer mail serveur dédié"}
archive: "/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier-original.html"
aiUpdate: true
wpId: 1577
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 20 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier-original.html">télécharger l’article original</a>.</p></aside>

On continue la série sur les **serveurs dédiés** (voir [le sommaire ici](/installation-et-configuration-dun-serveur-dedie-debia/)) avec un serveur de **mail**. À la fin, le serveur gère plusieurs adresses virtuelles, au moins une par nom de domaine, du type `contact@example.com`, stockées dans une base de données. Et on installe un **webmail**, **Roundcube**, pour lire et envoyer ses mails depuis le navigateur :

<a href="/wp-content/uploads/2011/08/roundcube-mail-tutoriel-postfix-courier.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/08/roundcube-mail-tutoriel-postfix-courier-560x287.png" alt="" width="560" height="287" class="aligncenter" srcset="/wp-content/uploads/2011/08/roundcube-mail-tutoriel-postfix-courier-560x287.png 560w, /wp-content/uploads/2011/08/roundcube-mail-tutoriel-postfix-courier-300x153.png 300w, /wp-content/uploads/2011/08/roundcube-mail-tutoriel-postfix-courier.png 1280w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>Je ne vais pas vous mentir, c’est l’épisode le plus compliqué de la série. Il y a beaucoup de pièces qui doivent s’emboîter, et quand ça ne marche pas, il faut savoir laquelle regarder. Lisez tout avant de commencer, et gardez un œil sur les logs à chaque étape.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=pe7x2o0Ys6s" class="video-poster" data-youtube="pe7x2o0Ys6s" data-title="Tutoriel vidéo : Installer un serveur de mail avec Postfix et courier" aria-label="Lire la vidéo « Tutoriel vidéo : Installer un serveur de mail avec Postfix et courier »"><img src="/images/youtube/pe7x2o0Ys6s.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=pe7x2o0Ys6s">Voir la vidéo sur YouTube</a> · <a href="https://www.dailymotion.com/video/xklp9l_tutoriel-video-installation-d-un-serveur-de-mail-avec-postfix-sur-un-serveur-dedie_tech">Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

La vidéo montre le duo Postfix + Courier de 2011. Postfix est toujours là, le reste a pas mal bougé :

- Courier a laissé la place à **Dovecot**, qui est devenu le serveur IMAP le plus courant. Il gère aussi l’authentification SMTP de Postfix et la livraison des mails dans les boîtes (LMTP). Attention, Debian 13 fournit Dovecot 2.4, dont la syntaxe de configuration a changé par rapport à la 2.3 : les exemples que vous trouverez sur internet ne marchent souvent plus tels quels ;
- la fonction SQL `ENCRYPT()` utilisée pour les mots de passe n’existe plus dans MySQL et n’est plus recommandée. On génère des empreintes solides avec `doveadm pw` ;
- les fichiers `mysql-virtual_*.cf` de Postfix utilisent maintenant une seule directive `query` au lieu de `table`, `select_field` et `where_field` ;
- les quotas passaient par un patch de Postfix (VDA). C’est maintenant Dovecot qui les gère, donc le fichier `mysql-virtual_quotas.cf` disparaît ;
- le chiffrement TLS est devenu obligatoire en pratique, avec un certificat Let’s Encrypt, et les clients envoient leurs mails sur le port 587 avec authentification ;
- sans SPF, DKIM, DMARC et un DNS inverse correct, Gmail, Outlook et les autres refusent ou classent en spam vos mails. C’était facultatif en 2011, ça ne l’est plus ;
- Roundcube s’installe directement depuis les paquets Debian ;
- Debian 12 et 13 n’installent plus rsyslog par défaut. Le fichier `/var/log/mail.log` n’existe donc plus, les logs sont dans le journal systemd.

Avant de vous lancer, deux points pratiques. Beaucoup d’hébergeurs bloquent le port 25 sortant sur leurs VPS, il faut parfois le faire débloquer depuis l’espace client. Et votre serveur doit avoir un DNS inverse (PTR) qui correspond à son nom, par exemple `mail.example.com`, ça se règle aussi chez l’hébergeur.

## Installation de Postfix

<img src="/wp-content/uploads/2011/08/postfix_tutoriel_serveur_dedie.gif" alt="" width="130" height="91" class="alignright" loading="lazy" decoding="async">Comme dans la vidéo, on installe Postfix avec son extension MySQL, qui lui permet de lire les domaines et les adresses dans une base de données. Choisissez « Pas de configuration » quand l’installation le demande, on écrit la conf nous-mêmes.

```bash title="Installer Postfix"
apt install postfix postfix-mysql
```

### Création des tables SQL

On garde les trois tables de la vidéo :

1. une table **domaines** avec la liste des noms de domaine gérés par le serveur ;
2. une table **comptes** avec toutes les adresses virtuelles, du type `contact@example.com` ;
3. une table **alias** pour les redirections (une adresse qui renvoie vers une autre).

Créez d’abord une base `postfix` et un utilisateur `postfix` qui a tous les droits dessus (voir [l’épisode sur MariaDB](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/)), puis les tables. Par rapport à l’original, elles passent en InnoDB, et le champ quota est en mégaoctets :

```sql title="Structure de la base postfix"
USE postfix;

CREATE TABLE domaines (
  domaine varchar(255) NOT NULL,
  etat tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (domaine)
) ENGINE=InnoDB;

CREATE TABLE comptes (
  email varchar(255) NOT NULL,
  password varchar(255) NOT NULL,
  quota int NOT NULL DEFAULT 0,
  etat tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (email)
) ENGINE=InnoDB;

CREATE TABLE alias (
  source varchar(255) NOT NULL,
  destination text NOT NULL,
  etat tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (source)
) ENGINE=InnoDB;
```

### Relier Postfix à la base

Il faut maintenant expliquer à Postfix comment interroger la base. Trois fichiers suffisent, ils se ressemblent beaucoup, alors attention aux fautes d’inattention. `%s` est remplacé par Postfix par l’adresse ou le domaine qu’il cherche.

```bash title="/etc/postfix/mysql-virtual_domaines.cf"
hosts = 127.0.0.1
user = postfix
password = mot-de-passe-sql-postfix
dbname = postfix
query = SELECT 1 FROM domaines WHERE domaine = '%s' AND etat = 1
```

```bash title="/etc/postfix/mysql-virtual_comptes.cf"
hosts = 127.0.0.1
user = postfix
password = mot-de-passe-sql-postfix
dbname = postfix
query = SELECT 1 FROM comptes WHERE email = '%s' AND etat = 1
```

```bash title="/etc/postfix/mysql-virtual_aliases.cf"
hosts = 127.0.0.1
user = postfix
password = mot-de-passe-sql-postfix
dbname = postfix
query = SELECT destination FROM alias WHERE source = '%s' AND etat = 1
```

Les deux autres fichiers de l’article d’origine ne servent plus : l’emplacement des boîtes est géré par Dovecot, et les quotas aussi. Comme ces fichiers contiennent un mot de passe, on restreint leurs droits :

```bash title="Restreindre les droits sur les fichiers"
chmod 640 /etc/postfix/mysql-virtual_*.cf
chgrp postfix /etc/postfix/mysql-virtual_*.cf
```

### Création de l’utilisateur vmail

Tous les mails sont stockés par un seul utilisateur système, `vmail`, qui n’a pas le droit de se connecter. On fixe son UID et son GID à 5000 comme dans la vidéo :

```bash title="Créer l'utilisateur et le groupe vmail"
groupadd -g 5000 vmail
useradd -g vmail -u 5000 -d /var/vmail -m -s /usr/sbin/nologin vmail
```

### Configuration de Postfix

Comme on a choisi « Pas de configuration », le fichier `/etc/postfix/main.cf` est quasiment vide. Voici un exemple commenté. Remplacez `mail.example.com` par le nom de votre serveur (celui du DNS inverse) et le chemin du certificat par le vôtre (on le crée plus bas avec certbot).

```bash title="/etc/postfix/main.cf"
# nom de la machine, idéalement celui du DNS inverse
myhostname = mail.example.com
myorigin = $myhostname
# domaines livrés localement (les comptes système), pas les domaines virtuels
mydestination = $myhostname, localhost.localdomain, localhost
mynetworks = 127.0.0.0/8 [::1]/128
inet_interfaces = all
inet_protocols = all
relayhost =

# bannière, sans donner la version
smtpd_banner = $myhostname ESMTP
biff = no
append_dot_mydomain = no
# désactive la commande VRFY, qui permet de deviner les adresses
disable_vrfy_command = yes
# le client doit se présenter avec HELO ou EHLO
smtpd_helo_required = yes
recipient_delimiter = +
mailbox_size_limit = 0
compatibility_level = 3.6

# domaines et adresses virtuels, lus dans MariaDB
virtual_mailbox_domains = mysql:/etc/postfix/mysql-virtual_domaines.cf
virtual_mailbox_maps = mysql:/etc/postfix/mysql-virtual_comptes.cf
virtual_alias_maps = mysql:/etc/postfix/mysql-virtual_aliases.cf
# la livraison dans les boîtes est confiée à Dovecot
virtual_transport = lmtp:unix:private/dovecot-lmtp

# authentification des clients SMTP par Dovecot
smtpd_sasl_type = dovecot
smtpd_sasl_path = private/auth
smtpd_sasl_auth_enable = yes

# pas de relais ouvert : on n'accepte que les mails pour nos domaines,
# sauf pour les clients authentifiés
smtpd_relay_restrictions = permit_mynetworks, permit_sasl_authenticated, reject_unauth_destination

# TLS en réception et en envoi
smtpd_tls_cert_file = /etc/letsencrypt/live/mail.example.com/fullchain.pem
smtpd_tls_key_file = /etc/letsencrypt/live/mail.example.com/privkey.pem
smtpd_tls_security_level = may
smtpd_tls_auth_only = yes
smtp_tls_security_level = may
```

Toutes les options sont décrites dans [la documentation de Postfix](https://www.postfix.org/postconf.5.html). Ensuite, il faut activer le port 587 (submission), celui que vos clients mail utiliseront pour envoyer. Dans `/etc/postfix/master.cf`, décommentez le bloc `submission` et vérifiez qu’il ressemble à ça :

```bash title="Extrait de /etc/postfix/master.cf"
submission inet n       -       y       -       -       smtpd
  -o syslog_name=postfix/submission
  -o smtpd_tls_security_level=encrypt
  -o smtpd_sasl_auth_enable=yes
  -o smtpd_client_restrictions=permit_sasl_authenticated,reject
```

## Dovecot pour l’IMAP, l’authentification et la livraison

Dovecot remplace Courier. Il sert l’IMAP pour Thunderbird ou Roundcube, il vérifie les mots de passe pour Postfix, et il range les mails reçus dans les boîtes. Le POP3 est encore disponible (`dovecot-pop3d`) si vous en avez besoin, mais l’IMAP suffit dans la plupart des cas.

```bash title="Installer Dovecot"
apt install dovecot-imapd dovecot-lmtpd dovecot-mysql
```

Debian livre une configuration par défaut découpée en plusieurs fichiers. Pour un serveur comme celui-ci, le plus lisible est de mettre la vôtre dans un seul fichier. Gardez une copie de l’original (`cp /etc/dovecot/dovecot.conf /etc/dovecot/dovecot.conf.debian`), puis remplacez `/etc/dovecot/dovecot.conf` par ceci :

```bash title="/etc/dovecot/dovecot.conf"
# obligatoire avec Dovecot 2.4, en première ligne
dovecot_config_version = 2.4.0
dovecot_storage_version = 2.4.0

protocols = imap lmtp

# les boîtes appartiennent à vmail et sont rangées par domaine
mail_uid = vmail
mail_gid = vmail
mail_privileged_group = vmail
mail_home = /var/vmail/%{user | domain}/%{user | username}
mail_driver = maildir
mail_path = ~/Maildir

# pas de mot de passe en clair hors TLS (localhost excepté)
auth_allow_cleartext = no
auth_mechanisms = plain login
auth_username_format = %{user | lower}

# connexion à MariaDB
sql_driver = mysql
mysql 127.0.0.1 {
  user = postfix
  password = mot-de-passe-sql-postfix
  dbname = postfix
}

passdb sql {
  query = SELECT email AS user, password FROM comptes WHERE email = '%{user}' AND etat = 1
  default_password_scheme = SHA512-CRYPT
}

userdb sql {
  query = SELECT email AS user FROM comptes WHERE email = '%{user}' AND etat = 1
  iterate_query = SELECT email AS user FROM comptes WHERE etat = 1
}

# certificat TLS
ssl = yes
ssl_server_cert_file = /etc/letsencrypt/live/mail.example.com/fullchain.pem
ssl_server_key_file = /etc/letsencrypt/live/mail.example.com/privkey.pem

# socket d'authentification pour Postfix
service auth {
  unix_listener /var/spool/postfix/private/auth {
    mode = 0660
    user = postfix
    group = postfix
  }
}

# socket de livraison pour Postfix
service lmtp {
  unix_listener /var/spool/postfix/private/dovecot-lmtp {
    mode = 0660
    user = postfix
    group = postfix
  }
}
```

Ce fichier contient le mot de passe SQL, donc `chmod 640 /etc/dovecot/dovecot.conf` et `chgrp dovecot /etc/dovecot/dovecot.conf`. Avant de redémarrer, `doveconf -n` affiche la configuration telle que Dovecot la comprend, ou l’erreur exacte s’il y a un souci. C’est le premier réflexe à avoir avec la 2.4.

Un bon point par rapport à Courier : Dovecot crée la boîte d’un utilisateur tout seul à la première livraison ou à la première connexion. Plus besoin d’envoyer un premier mail pour que le dossier existe, une erreur classique de la version de 2011.

## Le certificat TLS

Postfix et Dovecot ont besoin d’un certificat pour le nom du serveur. Le plus simple est Let’s Encrypt. Si Apache tourne déjà sur la machine et que `mail.example.com` pointe vers elle, le plugin Apache de certbot s’en charge :

```bash title="Certificat pour le serveur mail"
certbot certonly --apache -d mail.example.com
```

Pour que Postfix et Dovecot relisent le certificat à chaque renouvellement, ajoutez un petit script dans `/etc/letsencrypt/renewal-hooks/deploy/` qui lance `systemctl reload postfix dovecot`. Ouvrez aussi les ports 25, 587 et 993 dans [le pare-feu](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié").

On peut maintenant tout redémarrer et vérifier :

```bash title="Redémarrer et vérifier"
postfix check
systemctl restart postfix dovecot
# suivre les logs pendant les tests
journalctl -f
```

## Ajout d’un domaine et d’une adresse

On ajoute le domaine et une adresse dans la base, avec phpMyAdmin ou en ligne de commande. Pour le mot de passe, on ne stocke jamais le mot de passe lui-même, mais une empreinte générée par Dovecot :

```bash title="Générer l'empreinte d'un mot de passe"
doveadm pw -s SHA512-CRYPT
```

La commande demande le mot de passe deux fois et affiche une ligne qui commence par `{SHA512-CRYPT}$6$`. C’est elle qu’on met dans la base :

```sql title="Ajouter un domaine et une adresse"
INSERT INTO domaines (domaine, etat) VALUES ('example.com', 1);
INSERT INTO comptes (email, password, quota, etat)
VALUES ('contact@example.com', '{SHA512-CRYPT}$6$...empreinte complète...', 0, 1);
```

Pour vérifier que Postfix trouve bien l’adresse, et que Dovecot accepte le mot de passe :

```bash title="Tester la base et l'authentification"
postmap -q example.com mysql:/etc/postfix/mysql-virtual_domaines.cf
postmap -q contact@example.com mysql:/etc/postfix/mysql-virtual_comptes.cf
doveadm auth test contact@example.com
```

Les deux `postmap` doivent afficher `1`, et `doveadm` doit répondre que l’authentification a réussi.

## Un petit test

Dans la vidéo, j’envoyais un mail à la main avec telnet sur le port 25. Ça marche toujours, mais `swaks` (`apt install swaks`) fait la même chose en une ligne :

```bash title="Envoyer un mail de test"
# livraison locale, comme le test telnet de la vidéo
swaks --to contact@example.com --server 127.0.0.1
# envoi authentifié sur le port 587, comme le ferait Thunderbird
swaks --to une-adresse@exterieure.example --from contact@example.com \
  --server mail.example.com --port 587 --tls --auth LOGIN --auth-user contact@example.com
```

Si tout va bien, le mail apparaît dans `/var/vmail/example.com/contact/Maildir/new/`, et le journal montre la livraison par `dovecot-lmtp`.

## SPF, DKIM, DMARC : pour que vos mails arrivent

Recevoir des mails, c’est la partie facile. Pour que ceux que vous envoyez arrivent ailleurs qu’en spam, il faut prouver que votre serveur a le droit d’envoyer pour votre domaine. Trois enregistrements DNS s’en occupent :

- **SPF** : un enregistrement TXT sur le domaine qui liste les serveurs autorisés, par exemple `v=spf1 mx -all` (seuls les serveurs MX du domaine peuvent envoyer) ;
- **DKIM** : le serveur signe chaque mail sortant avec une clé privée, et la clé publique est publiée dans le DNS. Sur Debian, on le met en place avec `opendkim` ou avec `rspamd`, qui fait aussi antispam ;
- **DMARC** : un enregistrement TXT sur `_dmarc.example.com` qui dit quoi faire des mails qui échouent aux deux contrôles précédents, par exemple `v=DMARC1; p=none; rua=mailto:dmarc@example.com` pour commencer en simple observation.

Ajoutez aussi l’enregistrement MX du domaine vers `mail.example.com`, comme expliqué dans [l’épisode sur les DNS](/installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn/). Pour vérifier le résultat, envoyez un mail vers une boîte Gmail et regardez le message original : les lignes SPF, DKIM et DMARC doivent indiquer PASS.

## Roundcube

<img src="/wp-content/uploads/2011/08/roundcube_logo_tutoriel_serveur.png" alt="" width="178" height="47" class="alignleft" loading="lazy" decoding="async">Vous pouvez déjà lire vos mails avec un client comme **Thunderbird** : IMAP sur le port 993 en SSL/TLS, SMTP sur le port 587 en STARTTLS, avec l’adresse complète comme identifiant. Mais un **webmail** a l’avantage d’être accessible de partout.

En 2011, il fallait télécharger l’archive de Roundcube, créer la base à la main et passer par l’installateur web. Aujourd’hui le paquet Debian fait tout ça, et il reçoit les mises à jour de sécurité avec le reste du système :

```bash title="Installer Roundcube"
apt install roundcube roundcube-mysql
```

Acceptez la configuration de la base avec dbconfig-common, il crée la base et l’utilisateur tout seul. Ensuite, dans `/etc/roundcube/config.inc.php`, indiquez où trouver l’IMAP et le SMTP :

```php title="Extrait de /etc/roundcube/config.inc.php"
$config['imap_host'] = 'localhost:143';
$config['smtp_host'] = 'tls://mail.example.com:587';
$config['smtp_user'] = '%u';
$config['smtp_pass'] = '%p';
```

L’accès web est défini dans `/etc/roundcube/apache.conf` : vérifiez que la ligne `Alias /roundcube` est active (décommentez-la au besoin), puis rechargez Apache. Roundcube répond alors sur `https://votre-site/roundcube`. Vous pouvez aussi lui faire un virtual host à lui, sur `webmail.example.com`, comme dans la vidéo. Connectez-vous avec l’adresse virtuelle et son mot de passe, et envoyez un mail de test.

## Erreurs fréquentes

<img src="/wp-content/uploads/2011/08/fail_erreurs_postfix_solution_tutoriel-200x300.jpg" alt="" width="150" height="225" class="alignright" srcset="/wp-content/uploads/2011/08/fail_erreurs_postfix_solution_tutoriel-200x300.jpg 200w, /wp-content/uploads/2011/08/fail_erreurs_postfix_solution_tutoriel.jpg 500w" sizes="(max-width: 150px) 100vw, 150px" loading="lazy" decoding="async">Sur un serveur mail, on se trompe facilement. Voici les erreurs les plus courantes avec cette configuration, pour éviter de chercher pendant des jours comme je l’avais fait à l’époque.

### Dovecot ne démarre pas

Avec Dovecot 2.4, c’est presque toujours un problème de syntaxe, par exemple un réglage de la 2.3 copié depuis un vieux tuto (`mail_location`, `ssl_cert = <…`, `disable_plaintext_auth`). Lancez `doveconf -n` : il indique le fichier et la ligne en cause. La documentation officielle a une [page de migration de la 2.3 vers la 2.4](https://doc.dovecot.org/main/installation/upgrade/2.3-to-2.4.html) qui liste les réglages renommés.

### Les mails sont refusés avec « User unknown » ou « Relay access denied »

Postfix ne trouve pas l’adresse ou le domaine dans la base. Testez les fichiers un par un avec `postmap -q` comme plus haut. S’ils ne renvoient rien, vérifiez le contenu de la table (le champ `etat` doit valoir 1) et les identifiants SQL. Si `postmap` affiche une erreur de connexion, c’est l’utilisateur SQL ou le mot de passe.

### Je n’arrive pas à me connecter en IMAP ou avec Roundcube

Commencez par `doveadm auth test`. S’il échoue, le problème vient de la requête `passdb` ou de l’empreinte du mot de passe (vérifiez qu’elle commence bien par `{SHA512-CRYPT}` et qu’elle n’a pas été tronquée). S’il réussit mais que Roundcube échoue, regardez `/var/log/roundcube/errors.log`.

### L’envoi depuis Thunderbird est refusé

Vérifiez que le client utilise bien le port 587 avec STARTTLS et l’authentification par mot de passe normal, et que le bloc `submission` est actif dans `master.cf` (`ss -tlnp | grep 587` doit montrer Postfix).

### Comment trouver une solution à un problème

Premier réflexe, toujours le même : les logs.

- `journalctl -u dovecot` : tout ce qui concerne Dovecot ;
- `journalctl -t postfix/smtpd -t postfix/smtp -t postfix/submission/smtpd` : la réception et l’envoi par Postfix ;
- `/var/log/apache2/error.log` : les erreurs d’Apache, pour Roundcube.

Si vous préférez les fichiers de log à l’ancienne, `apt install rsyslog` fait revenir `/var/log/mail.log`. Avec le message d’erreur exact et une recherche, on trouve en général la solution.

Un serveur mail, ça se surveille dans la durée : certificats, mises à jour, réputation de l’adresse IP. Si vous ne voulez pas vous en occuper, c’est le genre de chose que je prends en charge en [infogérance Linux](https://madrzejewski.com/consulting/).

_(Image à la une : Mail me)_
