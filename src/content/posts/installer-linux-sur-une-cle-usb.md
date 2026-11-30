---
title: "Installer Linux sur une clé USB"
description: "Créer une clé USB Linux bootable en 2026 : Etcher, Rufus, Ventoy pour plusieurs systèmes, la commande dd, et ce qu'est devenu UNetbootin depuis 2009."
date: 2009-08-30T07:33:58Z
updated: 2026-11-30T09:01:43Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/installer-linux-sur-une-cle-usb.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installer-linux-sur-une-cle-usb-original.html"
aiUpdate: true
wpId: 135
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 30 août 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installer-linux-sur-une-cle-usb-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel, on installe Linux (Ubuntu) sur une clé USB, ou sur un disque dur externe, pour le démarrer sur à peu près n’importe quel ordinateur. Par rapport à un CD, on économise un disque, et on peut écrire sur la clé : installer des paquets supplémentaires et les retrouver au démarrage suivant, par exemple. Attention, dans la vidéo la HD passe mal.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xa8skb" class="video-poster" aria-label="Regarder la vidéo « Installer linux (ubuntu) sur une clef USB ! » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xa8skb.jpg" alt="Miniature de la vidéo « Installer linux (ubuntu) sur une clef USB ! »" width="640" height="361" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xa8skb.jpg 1278w, /wp-content/uploads/2026/11/miniature-video-xa8skb-300x169.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xa8skb-560x315.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xa8skb-768x433.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xa8skb">Voir la vidéo sur Dailymotion</a></figcaption></figure>

Dans la vidéo, j’utilisais UNetbootin, qui faisait tout le travail, installé avec `sudo apt-get install unetbootin`. Je parlais aussi du « Créateur de disque de démarrage » d’Ubuntu, qui ne marchait pas chez moi, et d’une émission de Hak5 qui montrait comment mettre plusieurs systèmes sur une même clé avec GRUB.

## Ce qui a changé depuis la vidéo

- la clé USB a remplacé le CD pour installer Linux, c’est devenu la méthode normale. Tous les ordinateurs récents savent démarrer dessus, et l’image d’Ubuntu ne tient de toute façon plus sur un CD ;
- UNetbootin existe encore, mais il a moins de succès : les images ISO actuelles sont « hybrides », il suffit de les copier telles quelles sur la clé. Des outils plus simples font ça très bien ;
- la clé doit faire au moins 8 Go pour Ubuntu ;
- pour mettre plusieurs systèmes sur une même clé, l’idée de la vidéo Hak5, il existe maintenant un outil fait pour ça : Ventoy ;
- BackTrack, que je citais pour les audits de sécurité, s’appelle maintenant Kali Linux.

## Créer la clé, version 2026

Commencez par télécharger l’image ISO sur [le site d’Ubuntu](https://ubuntu.com/download/desktop), et vérifiez-la si vous voulez (voir [le tuto sur les images ISO](/comment-graver-une-image-iso/)). Attention, la clé est entièrement effacée.

- **balenaEtcher** (Windows, macOS, Linux) : on choisit l’image, on choisit la clé, on clique sur Flash. Difficile de faire plus simple ;
- **Rufus** (Windows) : très complet, il propose aussi une partition « persistante » pour garder vos fichiers et vos réglages sur une clé Ubuntu en mode live ;
- **sous Ubuntu**, l’application Disques (`gnome-disks`) le fait sans rien installer : sélectionnez la clé, menu en haut à droite, « Restaurer l’image disque ».

En ligne de commande sous Linux, `dd` fait la même chose. Repérez bien le nom de la clé avec `lsblk` avant : si vous vous trompez de disque, c’est lui qui sera effacé.

```bash title="Copier l'image ISO sur une clé USB avec dd"
# repérer la clé (par exemple /dev/sdb), d'après sa taille
lsblk
# copier l'image, en remplaçant /dev/sdX par la clé
sudo dd if=ubuntu.iso of=/dev/sdX bs=4M status=progress oflag=sync
```

## Plusieurs systèmes sur une même clé avec Ventoy

Ventoy s’installe une fois sur la clé, puis on y copie simplement les fichiers ISO, comme sur une clé normale : Ubuntu, Debian, Kali, un outil de réparation… Au démarrage, un menu propose de lancer l’un ou l’autre. Pour ajouter un système, on copie un nouveau fichier ISO, rien à reformater. C’est le plus pratique si vous testez souvent des distributions.

## Démarrer sur la clé

Branchez la clé, allumez l’ordinateur et appuyez tout de suite sur la touche du menu de démarrage, souvent F12, F11, F8 ou Échap selon les marques, puis choisissez la clé. Les ordinateurs récents démarrent aussi avec le Secure Boot activé, Ubuntu est compatible. Sur un Mac à processeur Intel, maintenez la touche Option au démarrage. Les Mac à puce Apple ne démarrent pas sur une clé Ubuntu classique.

Une fois Ubuntu lancé depuis la clé, vous pouvez l’essayer sans rien toucher à votre disque, puis l’installer si ça vous plaît. On peut aussi installer Ubuntu complètement sur une clé ou un disque externe, en le choisissant comme disque d’installation, pour avoir son système dans la poche. Prenez alors un disque externe rapide (un SSD), une clé USB classique s’use vite et reste lente pour ça.

Quelques liens :

- [l’installation depuis une clé USB](https://doc.ubuntu-fr.org/installation/depuis_une_cle_usb "clé usb") sur ubuntu-fr ;
- un peu de doc sur [GParted](https://doc.ubuntu-fr.org/gparted "gparted"), pour partitionner une clé ou un disque.
