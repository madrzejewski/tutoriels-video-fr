---
title: "Faire un montage vidéo simplement avec Pitivi sur Linux"
description: "Faire un montage vidéo simple avec Pitivi sous Linux : titres, fondus, logo, coupes et musique, mis à jour pour la version actuelle disponible sur Flathub."
date: 2010-11-17T16:59:29Z
updated: 2026-11-30T09:01:33Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/11/pitivi.png","width":1140,"height":280,"alt":"montage vidéo linux pitivi"}
archive: "/wp-content/uploads/2026/11/archive-faire-un-montage-video-simplement-avec-pitivi-sur-linux-original.html"
aiUpdate: true
wpId: 1087
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 17 novembre 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-faire-un-montage-video-simplement-avec-pitivi-sur-linux-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on fait des vidéos simples avec Pitivi, un logiciel de montage gratuit et facile à prendre en main sous Linux. Pour ceux qui connaissent, c’est un peu l’équivalent libre de Windows Movie Maker.

<a href="/wp-content/uploads/2010/10/pitivi-ubuntu-2.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2010/10/pitivi-ubuntu-2-560x359.jpg" alt="" width="560" height="359" class="aligncenter" srcset="/wp-content/uploads/2010/10/pitivi-ubuntu-2-560x359.jpg 560w, /wp-content/uploads/2010/10/pitivi-ubuntu-2-300x192.jpg 300w, /wp-content/uploads/2010/10/pitivi-ubuntu-2.jpg 1176w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

Au programme :

- créer des titres avec des fondus ;
- ajouter un logo sur toute une vidéo ;
- couper des parties de vidéo, pour enlever les passages sans intérêt ;
- régler le volume du son et ajouter une musique de fond.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xf6628" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo: Montage vidéo sur Linux (Ubuntu) avec Pitivi » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xf6628.jpg" alt="Miniature de la vidéo « Tutoriel vidéo: Montage vidéo sur Linux (Ubuntu) avec Pitivi »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xf6628.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xf6628-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xf6628-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xf6628-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xf6628_tutoriel-video-montage-video-sur-li_tech">Voir sur Dailymotion</a></figcaption></figure>

En 2010, Pitivi était très basique et ne savait pas faire grand-chose : il fallait des astuces, par exemple pour ajouter des titres. C’est aussi ce qui le rendait très adapté aux débutants.

## Ce qui a changé depuis la vidéo

- Pitivi existe toujours. C’est un projet de la communauté GNOME, et la façon la plus simple de l’installer est maintenant **Flathub**, avec Flatpak, qui fournit la dernière version ;
- les **titres** sont intégrés : plus besoin de passer par une image créée à part, comme dans la vidéo ;
- il propose des effets, des transitions automatiques quand deux plans se chevauchent, et la création de versions allégées des vidéos (les « proxys ») pour que le montage ne saccade pas sur un ordinateur modeste ;
- son développement avance lentement. Pour des montages plus ambitieux, Kdenlive et Shotcut sont plus complets (voir [le tuto sur Avidemux](/les-bases-du-montage-video-avec-avidemux/), qui en parle).

## Installer Pitivi

Si Flatpak et Flathub ne sont pas encore installés sur votre Ubuntu :

```bash title="Installer Pitivi depuis Flathub"
sudo apt install flatpak
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install flathub org.pitivi.Pitivi
```

Déconnectez-vous puis reconnectez-vous après avoir ajouté Flathub, pour que Pitivi apparaisse dans la liste des applications.

## Les éléments essentiels

Voici la capture de 2010 avec les éléments importants du logiciel mis en valeur. L’interface a été modernisée depuis, mais les zones sont restées les mêmes :

<a href="/wp-content/uploads/2010/11/pitivi-ubuntu-2.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2010/11/pitivi-ubuntu-2-560x359.jpg" alt="" width="560" height="359" class="aligncenter" srcset="/wp-content/uploads/2010/11/pitivi-ubuntu-2-560x359.jpg 560w, /wp-content/uploads/2010/11/pitivi-ubuntu-2-300x192.jpg 300w, /wp-content/uploads/2010/11/pitivi-ubuntu-2.jpg 1176w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

En bleu, les zones importantes : la **timeline** (la zone de travail), la **bibliothèque** (tous les fichiers utilisés pour la vidéo) et l’**aperçu**.

En rouge, les options importantes : importer des fichiers dans la bibliothèque, faire le rendu du projet (exporter la vidéo finie), zoomer sur la timeline pour être plus précis, les « points clés » (les keyframes, qui permettent par exemple de faire des fondus), et les outils pour couper et recoller des morceaux de vidéo.

## Le montage de la vidéo, version actuelle

- **les titres** : dans la partie de gauche, l’onglet des titres permet d’ajouter un titre sur la timeline, puis de choisir le texte, la police, la couleur et la position. Pour un fondu, réglez l’opacité avec des points clés, comme dans la vidéo ;
- **le logo** : importez l’image, placez-la sur une piste au-dessus de la vidéo, étirez-la sur toute la durée, puis réduisez sa taille et placez-la dans un coin avec les réglages de transformation ;
- **les coupes** : placez la tête de lecture et coupez le plan (touche S), puis supprimez le morceau inutile ;
- **le son** : ajoutez la musique sur une piste audio, et baissez son volume avec des points clés quand quelqu’un parle ;
- **l’export** : le bouton de rendu propose des profils tout prêts, choisissez un MP4 pour une vidéo lisible partout.

La [documentation officielle de Pitivi](https://www.pitivi.org/manual/) n’est pas très longue et reste accessible.
