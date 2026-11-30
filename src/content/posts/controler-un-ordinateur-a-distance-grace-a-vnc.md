---
title: "Contrôler un ordinateur à distance grâce à VNC"
description: "Contrôler un ordinateur Ubuntu à distance : partage de bureau VNC ou RDP intégré à GNOME, client Remmina, et accès sécurisé depuis internet par SSH ou VPN."
date: 2009-08-13T19:49:36Z
updated: 2026-11-30T09:01:44Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/controler-un-ordinateur-a-distance-grace-a-vnc.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-controler-un-ordinateur-a-distance-grace-a-vnc-original.html"
aiUpdate: true
wpId: 95
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 août 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-controler-un-ordinateur-a-distance-grace-a-vnc-original.html">télécharger l’article original</a>.</p></aside>

Ça faisait longtemps que je n’avais pas fait de tutoriel, alors je partageais ici un truc que je venais de découvrir. VNC (Virtual Network Computing) permet de piloter une machine à distance : on voit son écran et on prend le contrôle du clavier et de la souris. Et VNC ne dépend pas du système : un client VNC sur n’importe quel système peut se connecter à un serveur VNC installé sur un autre.

Pour ce tutoriel, j’avais choisi Ubuntu, parce qu’il intègre à la fois le client et le serveur, alors que sur Windows il fallait faire des manipulations en plus.

## Première partie : le serveur (la machine à contrôler) et la box

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xa5lty" class="video-poster" aria-label="Regarder la vidéo « Controler un ordinateur a distance grâce a VNC (part 1) » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xa5lty.jpg" alt="Miniature de la vidéo « Controler un ordinateur a distance grâce a VNC (part 1) »" width="640" height="400" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xa5lty.jpg 1152w, /wp-content/uploads/2026/11/miniature-video-xa5lty-300x188.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xa5lty-560x350.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xa5lty-768x480.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xa5lty">Voir la vidéo sur Dailymotion</a></figcaption></figure>

Dans cette première partie, on configure la machine à contrôler. Rien de compliqué. Le point important, c’est la sécurité : un mot de passe solide, et l’option qui prévient quand quelqu’un essaie de se connecter. Le plus pénible, c’est le pare-feu et la box internet. Dans la vidéo, ma Livebox proposait directement d’ouvrir les ports pour VNC.

## Deuxième partie : le client

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xa5lx8" class="video-poster" aria-label="Regarder la vidéo « Controler un ordinateur a distance grâce a VNC (part 2) » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xa5lx8.jpg" alt="Miniature de la vidéo « Controler un ordinateur a distance grâce a VNC (part 2) »" width="640" height="400" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xa5lx8.jpg 1152w, /wp-content/uploads/2026/11/miniature-video-xa5lx8-300x188.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xa5lx8-560x350.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xa5lx8-768x480.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xa5lx8">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

La vidéo date de 2009 et d’Ubuntu 9.04. Le principe est le même, mais les outils ont changé :

- le partage de bureau est maintenant dans les **Paramètres** d’Ubuntu, rubrique **Système** puis **Bureau à distance**. Il utilise par défaut le protocole **RDP** (celui du Bureau à distance de Windows), plus rapide et chiffré, à la place de VNC ;
- le client `xvnc4viewer` n’existe plus. Sur Ubuntu, le client installé par défaut est **Remmina**, qui parle RDP, VNC et SSH. Sur Windows, le client Bureau à distance est intégré ;
- Ubuntu utilise Wayland par défaut. Les vieux serveurs VNC comme `x11vnc` ne fonctionnent qu’avec une session X11, alors que le partage de bureau de GNOME marche avec Wayland ;
- l’adresse IP se trouve avec `ip a` (`ifconfig` n’est plus installé par défaut) ;
- et surtout, on n’ouvre plus le partage de bureau directement sur internet. On passe par un tunnel SSH ou un VPN, voir plus bas.

## Activer le partage sur la machine à contrôler

Dans **Paramètres > Système > Bureau à distance**, deux options existent :

- **Partage de bureau** : on prend le contrôle de la session ouverte, celle que voit la personne devant l’écran. C’est l’équivalent de ce que montre la vidéo ;
- **Connexion à distance** : on ouvre une session à part, même si personne n’est connecté devant la machine.

Activez le partage de bureau, cochez « Contrôle à distance » si vous voulez pouvoir utiliser le clavier et la souris, et définissez un nom d’utilisateur et un mot de passe pour la connexion. Le panneau affiche aussi l’adresse et le port à utiliser (le port de RDP est le 3389). Des clients RDP existent pour tous les systèmes, il n’y a donc plus vraiment de raison de rester sur VNC.

Pour trouver l’adresse IP de la machine sur votre réseau local :

```bash title="Adresse IP de la machine"
ip a
# ou, plus court
hostname -I
```

## Se connecter depuis le client

Sur Ubuntu, ouvrez **Remmina**, choisissez le protocole RDP (ou VNC), tapez l’adresse IP de la machine et connectez-vous avec l’identifiant défini plus haut. S’il n’est pas installé : `sudo apt install remmina`. Sur Windows, l’application « Connexion Bureau à distance » (`mstsc`) fait la même chose en RDP. Sur macOS, l’application Windows App de Microsoft se connecte en RDP, et le Finder sait se connecter en VNC (menu Aller, Se connecter au serveur, adresse `vnc://…`).

## Et depuis internet ?

Dans la vidéo, j’ouvrais les ports de VNC sur la box (5900, et 5800 pour l’ancien client web Java, en TCP comme en UDP, alors que seul le TCP servait). Je le disais déjà à l’époque : VNC fait passer les informations en clair, et un service de bureau à distance ouvert sur internet est scanné en permanence. Aujourd’hui, ne redirigez pas ces ports depuis la box. Deux solutions plus sûres :

- **un tunnel SSH** : si la machine a un serveur SSH accessible (voir [le tuto sur les clés SSH](/connexion-ssh-sans-mot-passe-keygen/)), on fait passer la connexion dedans. Remmina sait le faire tout seul, dans l’onglet SSH de la connexion. En ligne de commande : `ssh -L 3389:localhost:3389 utilisateur@adresse-de-la-box`, puis on se connecte à `localhost` ;
- **un VPN** : WireGuard, ou un service comme Tailscale qui s’installe en quelques minutes, met les deux machines sur un même réseau privé. Plus besoin d’ouvrir de port du tout.

Pour l’adresse IP publique qui change à chaque reconnexion, les services de DNS dynamique existent toujours (beaucoup de box en intègrent un), mais avec un VPN comme Tailscale la question ne se pose plus.

Pour plus d’informations :

- la [documentation d’ubuntu-fr](https://doc.ubuntu-fr.org/vnc) sur VNC et le bureau à distance.
