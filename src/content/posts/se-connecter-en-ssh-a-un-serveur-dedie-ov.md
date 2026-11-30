---
title: "Se connecter en SSH à un serveur dédié"
description: "Premier pas sur un serveur dédié Debian : connexion SSH, mises à jour avec apt, utilisateur sudo, noyau et configuration de sshd, version à jour de 2026."
date: 2011-08-13T08:27:54Z
updated: 2026-11-30T08:49:00Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/ssh-1.png","width":1140,"height":300,"alt":"ssh"}
archive: "/wp-content/uploads/2026/11/archive-se-connecter-en-ssh-a-un-serveur-dedie-ov-original.html"
aiUpdate: true
wpId: 1449
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-se-connecter-en-ssh-a-un-serveur-dedie-ov-original.html">télécharger l’article original</a>.</p></aside>

Premier épisode de la série sur l’[installation et la configuration d’un serveur dédié](/installation-et-configuration-dun-serveur-dedie-debia/ "Sommaire des tutoriels sur les serveurs dédiés"). On voit les bases :

- choisir et commander un serveur (l’exemple de la vidéo, c’est un Kimsufi chez OVH) ;
- se connecter en SSH ;
- mettre le système à jour ;
- créer un utilisateur et changer le mot de passe root ;
- vérifier le noyau ;
- sécuriser SSH (port, login root, liste des utilisateurs autorisés).

Dans la vidéo, les temps de chargement sont coupés. Passez en plein écran avec la HD, c’est plus lisible.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=H6rlUMQHlXg" class="video-poster" data-youtube="H6rlUMQHlXg" data-title="Tutoriel vidéo : Connexion en SSH sur un serveur dédié" aria-label="Lire la vidéo « Tutoriel vidéo : Connexion en SSH sur un serveur dédié »"><img src="/images/youtube/H6rlUMQHlXg.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=H6rlUMQHlXg">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xkck59_tutoriel-video-connexion-en-ssh-sur-un-serveur-dedie_tech">Voir sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

La vidéo date de 2011 et montre une Debian de l’époque. Les grandes étapes n’ont pas bougé, mais quelques détails ont changé :

- on tape `apt` plutôt que `apt-get` pour les opérations courantes (`apt-get` marche toujours, et reste préférable dans les scripts) ;
- Windows 10 et 11 ont un client SSH intégré, PuTTY n’est plus obligatoire ;
- la partie sur le noyau modifié d’OVH concerne surtout les installations de l’époque ;
- l’option `Protocol 2` de `sshd_config` n’existe plus : OpenSSH a abandonné le protocole 1 depuis longtemps, il n’y a plus rien à vérifier ;
- Debian lit maintenant des fichiers de conf séparés dans `/etc/ssh/sshd_config.d/`, ce qui évite de modifier le fichier principal ;
- la vraie protection contre la force brute, c’est l’authentification par clé, avec les mots de passe désactivés.

## Choix du serveur dédié et de la distribution

<a href="/wp-content/uploads/2011/08/debian_server_dedie_tuto.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/08/debian_server_dedie_tuto.png" alt="" width="100" height="132" class="alignright" loading="lazy" decoding="async"></a>Quand on choisit un serveur dédié, il y a deux questions : la machine (processeur, RAM, disques) et le système (Debian, Ubuntu Server, une distribution de la famille Red Hat comme AlmaLinux ou Rocky Linux, voire Windows Server). Pour mon premier serveur, qui devait héberger mes sites avec un trafic assez faible, j’avais pris le moins cher : un Kimsufi chez OVH. Côté distribution, je connaissais bien Ubuntu puisque je l’utilisais tous les jours sur mon PC, mais j’avais choisi Debian, pour sa stabilité et parce qu’on trouve énormément de documentation dessus. Ce choix tient toujours, et c’est Debian (version 13 « trixie » au moment de cette mise à jour) qui sert de base au reste de la série.

Pour un ou deux petits sites, un serveur privé virtuel (VPS) suffit souvent. Tout ce qui suit fonctionne de la même façon dessus.

## Première connexion en SSH

Un serveur, ça s’administre en ligne de commande. Pas d’interface graphique, on passe par SSH, un protocole chiffré qui repose sur la [cryptographie asymétrique](https://fr.wikipedia.org/wiki/Cryptographie_asym%C3%A9trique) pour ceux que ça intéresse. Avec le temps, on finit par apprécier.

Sur Linux et sur Mac, la commande `ssh` est installée d’office. Sur Windows 10 et 11, elle est aussi disponible dans PowerShell ou le Terminal Windows. [PuTTY](https://www.putty.org/) reste une alternative si vous préférez une interface graphique.

Selon l’hébergeur, le mail d’installation vous donne soit un accès root avec un mot de passe, soit un utilisateur classique (souvent nommé d’après la distribution, par exemple `debian`) qui passe par `sudo`. Beaucoup d’hébergeurs proposent aussi d’enregistrer une clé SSH publique au moment de la commande. Si vous le pouvez, faites-le, ça vous évite d’avoir un mot de passe root qui traîne dans un mail.

```bash title="Première connexion"
ssh root@adresse-ip-de-votre-serveur
# exemple (adresse de documentation, à remplacer par la vôtre)
ssh root@203.0.113.10
# si SSH écoute sur un autre port que le 22
ssh -p 2222 root@203.0.113.10
```

À la première connexion, SSH affiche l’empreinte de la clé du serveur et demande si vous lui faites confiance. Répondez `yes` : elle est ensuite enregistrée dans `~/.ssh/known_hosts`, et SSH vous préviendra si elle change un jour.

## Mise à jour du serveur

Une fois connecté, la première chose à faire, c’est mettre le système à jour. On récupère la liste des paquets disponibles, puis on installe les mises à jour :

```bash title="Mettre à jour Debian"
apt update
apt upgrade
# pour les mises à jour qui ajoutent ou retirent des paquets (nouveau noyau par exemple)
apt full-upgrade
```

À faire très régulièrement si vous voulez un système à jour, donc plus sûr. Le paquet `unattended-upgrades` peut installer les mises à jour de sécurité tout seul, on en reparle dans [l’épisode sur la sécurité](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié").

## Vérifier le noyau

En 2011, sur les Kimsufi, la Debian installée par OVH tournait sur un noyau modifié par OVH, qui limitait certaines fonctions du pare-feu. La solution était d’installer le noyau standard de Debian. Commencez par regarder ce qui tourne :

```bash title="Version du noyau"
uname -r
```

Un noyau Debian ressemble à `6.12.x-amd64` sur Debian 13. Si vous voyez autre chose (un nom qui contient celui de l’hébergeur, par exemple), vous pouvez installer le noyau de la distribution. Le paquet `linux-image-amd64` suit toujours la dernière version du noyau Debian, contrairement au `linux-image-2.6-amd64` de l’époque, qui n’existe plus :

```bash title="Installer le noyau Debian"
apt install linux-image-amd64
update-grub
reboot
# après le redémarrage
uname -r
```

Si GRUB démarre toujours sur l’ancien noyau, regardez la ligne `GRUB_DEFAULT` dans `/etc/default/grub` (`0` désigne la première entrée du menu), puis relancez `update-grub`. Sur certains serveurs, le choix du noyau se fait aussi dans le panel de l’hébergeur (démarrage sur disque ou en netboot) : jetez-y un œil avant de redémarrer.

## Ajout d’un utilisateur et changement de mot de passe

On évite de tout faire en root. Créez un utilisateur pour vous, et donnez-lui le droit d’utiliser `sudo` :

```bash title="Créer un utilisateur avec sudo"
apt install sudo
adduser nom_utilisateur
adduser nom_utilisateur sudo
```

`adduser` pose quelques questions, seul le mot de passe compte vraiment. Pour changer le mot de passe d’un utilisateur, c’est `passwd nom_utilisateur`. Si votre hébergeur vous a envoyé le mot de passe root par mail, changez-le tout de suite avec `passwd root`.

Testez la connexion avec ce nouvel utilisateur (et un `sudo -i` pour repasser root) avant de toucher à SSH, sinon vous risquez de vous retrouver dehors.

## Sécuriser SSH

<img src="/wp-content/uploads/2011/08/secure-201x300.jpg" alt="" width="135" height="201" class="alignleft" srcset="/wp-content/uploads/2011/08/secure-201x300.jpg 201w, /wp-content/uploads/2011/08/secure-560x833.jpg 560w" sizes="(max-width: 135px) 100vw, 135px" loading="lazy" decoding="async">SSH est sûr par défaut, mais l’erreur est souvent entre la chaise et le clavier. Les robots qui scannent internet essaient en boucle de se connecter en root sur le port 22, avec des listes de mots de passe. On leur complique la tâche en interdisant le login root et en limitant les utilisateurs autorisés.

Plutôt que de modifier `/etc/ssh/sshd_config`, créez un fichier à vous dans `/etc/ssh/sshd_config.d/`. Debian le lit automatiquement et il ne sera pas écrasé par une mise à jour :

```bash title="/etc/ssh/sshd_config.d/perso.conf"
# changer de port est facultatif, mais ça réduit beaucoup le bruit dans les logs
Port 2222
# pas de connexion directe en root
PermitRootLogin no
# seuls ces utilisateurs peuvent se connecter
AllowUsers nom_utilisateur
```

Avant de recharger SSH, testez la conf et gardez votre session actuelle ouverte :

```bash title="Tester et appliquer la conf SSH"
sshd -t
systemctl reload ssh
```

Ouvrez ensuite une seconde connexion avec le nouvel utilisateur (et le nouveau port, si vous l’avez changé) pour vérifier que tout passe. Si vous avez déjà mis en place un pare-feu, ouvrez le nouveau port avant de recharger. Sur Ubuntu 24.04 et les versions suivantes, SSH est démarré par un socket systemd : après un changement de port, il faut faire `systemctl daemon-reload` puis `systemctl restart ssh.socket`.

Changer le port et interdire root, ça réduit les tentatives. La vraie protection, c’est l’authentification par clé : une fois vos clés en place, ajoutez `PasswordAuthentication no` dans le même fichier, et plus aucun mot de passe ne peut être deviné. Tout est expliqué dans [le tuto sur la connexion SSH sans mot de passe](/connexion-ssh-sans-mot-passe-keygen/). Et dans [l’épisode sur la sécurité](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié"), on installe fail2ban pour bannir les IP qui insistent.

Si vous préférez confier la configuration et la maintenance de votre serveur dédié à quelqu’un d’autre, c’est ce que je fais dans mes [prestations d’administration système Linux et d’infogérance](https://madrzejewski.com/consulting/).

La suite de la série explique comment [installer un serveur Apache avec PHP, MySQL et phpMyAdmin](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/).
