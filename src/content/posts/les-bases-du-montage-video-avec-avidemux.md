---
title: "Les bases du montage vidéo avec Avidemux"
description: "Couper et réencoder une vidéo avec Avidemux, toujours développé en 2026, et les logiciels libres de vrai montage comme Kdenlive, Shotcut ou Pitivi."
date: 2010-04-22T16:21:03Z
updated: 2026-11-30T09:01:39Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/04/avidemux.jpg","width":1140,"height":237,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-les-bases-du-montage-video-avec-avidemux-original.html"
aiUpdate: true
wpId: 505
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 avril 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-les-bases-du-montage-video-avec-avidemux-original.html">télécharger l’article original</a>.</p></aside>

Dans cette vidéo, je présentais un des rares logiciels de montage vidéo libres disponibles à l’époque sur Ubuntu (et sur Windows), à la fois efficace et simple : Avidemux.

Avidemux s’adresse aux débutants, mais il ne remplace pas un vrai logiciel de montage comme Sony Vegas sous Windows : on ne monte pas ses vidéos de vacances avec. Il reste très pratique, et c’était l’un des rares que j’utilisais sur Ubuntu. Il est simple, il ouvre beaucoup de formats de vidéo sans problème. Son gros défaut, à mon goût : sa timeline, trop limitée.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xd1j70" class="video-poster" aria-label="Regarder la vidéo « Tutoriel Vidéo : Les bases du montage vidéo avec avidemux » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xd1j70.jpg" alt="Miniature de la vidéo « Tutoriel Vidéo : Les bases du montage vidéo avec avidemux »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xd1j70.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xd1j70-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xd1j70-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xd1j70-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xd1j70_tutoriel-video-les-bases-du-montage_tech">Regarder sur Dailymotion</a></figcaption></figure>

Ce tuto n’est pas mon meilleur, le montage vidéo n’est pas mon truc. Mais la vidéo présente le logiciel dans les grandes lignes.

## Ce qui a changé depuis la vidéo

- Avidemux est **toujours développé**, et il reste l’outil qui dépanne quand on veut couper une vidéo ou la réencoder rapidement. Il existe pour Linux, Windows et macOS, et sous Linux on le trouve sur Flathub ;
- sa timeline n’a pas fondamentalement changé, il ne cherche toujours pas à faire du montage complet ;
- le montage vidéo libre a beaucoup progressé : Kdenlive et Shotcut font maintenant ce que je reprochais à Avidemux de ne pas faire, avec plusieurs pistes vidéo et audio et des miniatures sur la timeline ;
- les formats ont changé : on travaille surtout en MP4 avec les codecs H.264 ou H.265, et les filtres « pour DVD » ont beaucoup moins d’intérêt.

## Ce qu’Avidemux fait bien

Le cas typique : vous avez une longue vidéo et vous voulez en garder un morceau. Avec Avidemux, on place le marqueur A au début du passage, le marqueur B à la fin, et on supprime ou on garde la sélection. Si on laisse la vidéo et le son en mode **Copy** (copie), Avidemux enregistre le résultat sans réencoder : c’est quasi instantané, et il n’y a aucune perte de qualité.

La seule contrainte, c’est que la coupe doit tomber sur une « image clé ». C’est là qu’intervient la théorie des images clés dont je parlais dans la vidéo : une vidéo compressée ne stocke une image complète que de temps en temps, et les images entre deux ne contiennent que les différences. Pour couper sans réencoder, Avidemux doit donc partir d’une image complète. Le tutoriel du Site du Zéro sur la compression vidéo l’expliquait bien, même pour un néophyte. Si vous avez besoin de couper à l’image près, choisissez un codec dans la liste au lieu de Copy : la vidéo sera réencodée, ce qui prend plus de temps.

Ses filtres restent utiles pour redimensionner une vidéo, la recadrer ou corriger un peu l’image, et on peut réencoder une vidéo trop lourde en H.264 ou H.265 pour gagner de la place.

## Pour du vrai montage

Si vous voulez monter vos vidéos de vacances, avec des titres, des transitions et de la musique, prenez un logiciel prévu pour :

- **Kdenlive** : le plus complet des logiciels libres de montage sous Linux, aussi disponible sous Windows et macOS (`sudo apt install kdenlive` sur Ubuntu) ;
- **Shotcut** : libre et multiplateforme, assez simple à prendre en main ;
- **Pitivi** : très simple, pour des montages basiques (voir [le tuto sur Pitivi](/faire-un-montage-video-simplement-avec-pitivi-sur-linux/)).

Pour en apprendre plus sur Avidemux :

- le [wiki du site officiel](https://www.avidemux.org/admWiki/doku.php) ;
- la [documentation d’ubuntu-fr](https://doc.ubuntu-fr.org/avidemux).

(Image à la une : Mix pult)
