---
title: "Installer Ubuntu tout en conservant Windows (dual boot)"
seoTitle: "Installer Ubuntu en dual boot avec Windows 11 ou 10"
description: "Installer Ubuntu tout en gardant Windows 10 ou 11 : préparation, BitLocker, clé USB, option « à côté de Windows » et menu de démarrage, version 2026."
date: 2010-07-11T17:18:44Z
updated: 2026-11-30T08:49:09Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/installer-ubuntu-tout-en-conservant-windows-dual-boot.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installer-ubuntu-tout-en-conservant-windows-dual-boot-original.html"
aiUpdate: true
wpId: 613
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installer-ubuntu-tout-en-conservant-windows-dual-boot-original.html">télécharger l’article original</a>.</p></aside>

Dans ce **tutoriel vidéo**, on **installe Ubuntu** tout en **conservant Windows**. Au démarrage de l’ordinateur, vous aurez le **choix** entre Windows et Ubuntu.

C’est ce qu’on appelle un **dual boot** : deux systèmes d’exploitation qui cohabitent sur le même ordinateur. C’est une bonne méthode pour découvrir Ubuntu tout en gardant Windows sous la main, pour ne pas être trop désemparé. Et vous allez voir que c’est **facile** :

<figure class="video"><div class="video-frame" style="aspect-ratio: 800 / 600"><a href="https://www.youtube.com/watch?v=4b4pN7Cj9HY" class="video-poster" data-youtube="4b4pN7Cj9HY" data-title="Comment faire cohabiter Windows et Ubuntu sur un ordinateur - Tutoriel vidéo" aria-label="Lire la vidéo « Comment faire cohabiter Windows et Ubuntu sur un ordinateur - Tutoriel vidéo »"><img src="/images/youtube/4b4pN7Cj9HY.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=4b4pN7Cj9HY">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xdz41x_tutoriel-video-faire-cohabiter-wind_tech">Regarder sur Dailymotion</a></figcaption></figure>

En 2010, il fallait un CD d’Ubuntu (gravé soi-même, voir [comment graver une image ISO](/comment-graver-une-image-iso/), ou commandé gratuitement sur internet, avec trois semaines de livraison), défragmenter le disque, réduire la partition de Windows à la main dans la gestion des disques, passer par le BIOS pour démarrer sur le CD, puis créer soi-même trois partitions (`/`, `/home` et `swap`). Ça s’est beaucoup simplifié.

## Ce qui a changé depuis la vidéo

Le principe du dual boot n’a pas changé : on réduit la partition de Windows, on installe Linux dans l’espace libéré, et un menu (GRUB) propose les deux systèmes au démarrage. Mais à peu près tout le reste a bougé :

- on n’installe plus depuis un CD, mais depuis une **clé USB** d’au moins 8 Go, l’image d’Ubuntu ne tient plus sur un CD ni même sur un DVD simple couche (voir [le tuto sur les clés USB](/installer-linux-sur-une-cle-usb/)) ;
- le BIOS a laissé la place à l’**UEFI**, avec le Secure Boot. Ubuntu démarre sans problème avec le Secure Boot activé, pas besoin de le désactiver ;
- l’installateur d’Ubuntu propose directement l’option **« Installer Ubuntu à côté de Windows »**, qui réduit la partition de Windows tout seul. Le partitionnement manuel n’est plus nécessaire ;
- la défragmentation avant l’installation n’est plus utile : sur un SSD elle ne sert à rien, et les outils de redimensionnement déplacent les données si besoin. La sauvegarde du MBR et l’histoire des PC « tatoués » concernaient Windows XP, on peut les oublier ;
- Windows 11 active souvent le chiffrement **BitLocker** (ou « chiffrement de l’appareil »). C’est le nouveau piège du dual boot, voir plus bas ;
- Windows 10 n’est plus maintenu par Microsoft depuis octobre 2025. Si votre PC ne peut pas passer à Windows 11, c’est peut-être l’occasion de passer entièrement sous Linux.

## Avant de commencer

- **sauvegardez vos données importantes** sur un disque externe ou dans le cloud. Une fausse manipulation pendant le partitionnement peut coûter cher, c’était vrai en 2009 et ça l’est toujours ;
- **BitLocker** : sous Windows, cherchez « BitLocker » ou « Chiffrement de l’appareil » dans les paramètres. S’il est actif, notez votre clé de récupération (elle est souvent dans votre compte Microsoft), puis suspendez ou désactivez le chiffrement le temps de l’installation. Sinon, Windows peut réclamer cette clé au démarrage suivant ;
- **le démarrage rapide de Windows** : désactivez-le dans les options d’alimentation (« Choisir l’action des boutons d’alimentation »). Il laisse la partition Windows dans un état « en veille » qui peut poser problème à Linux ;
- **de la place** : prévoyez au moins 25 Go pour Ubuntu, et plutôt 50 Go ou plus si vous comptez vraiment l’utiliser.

## L’installation, version 2026

1. **préparez la clé USB** : téléchargez l’image ISO sur [le site d’Ubuntu](https://ubuntu.com/download/desktop) (de préférence la dernière version LTS, maintenue cinq ans) et copiez-la sur la clé avec un outil comme balenaEtcher ou Rufus ;
2. **démarrez sur la clé** : branchez-la, redémarrez, et appuyez sur la touche du menu de démarrage dès l’allumage. C’est souvent F12, F11, F8 ou Échap, selon la marque. Le nom de la touche s’affiche parfois un court instant à l’écran. Depuis Windows, on peut aussi passer par Paramètres, Récupération, Démarrage avancé, puis « Utiliser un périphérique » ;
3. **lancez l’installation** : choisissez la langue, essayez Ubuntu si vous voulez vérifier que tout fonctionne (wifi, son, écran), puis lancez l’installateur ;
4. **choisissez « Installer Ubuntu à côté de Windows »** et réglez avec le curseur la place donnée à chaque système. L’installateur réduit la partition de Windows, crée celle d’Ubuntu et installe le menu de démarrage ;
5. **terminez l’installation**, redémarrez et retirez la clé. Le menu GRUB vous propose Ubuntu ou Windows à chaque démarrage.

Si l’option « à côté de Windows » n’apparaît pas, c’est en général que BitLocker est encore actif ou que Windows n’a pas été arrêté proprement (démarrage rapide). Si le PC redémarre directement sur Windows sans afficher le menu, regardez dans les réglages du firmware (UEFI) l’ordre de démarrage, et mettez « ubuntu » en premier.

Le partitionnement manuel reste possible avec l’option « Installation manuelle », si vous voulez par exemple une partition séparée pour `/home` (vos documents) comme je le conseillais à l’époque. Ce n’est plus obligatoire pour autant, et la partition `swap` est remplacée par un fichier d’échange créé automatiquement.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
