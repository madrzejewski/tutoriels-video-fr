---
title: "Comment graver une image ISO ?"
description: "Qu'est-ce qu'une image ISO, comment la vérifier avec SHA256 et la graver sur un DVD ou la copier sur une clé USB depuis Windows ou Linux. Version de 2026."
date: 2010-07-11T17:17:14Z
updated: 2026-11-30T08:49:10Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/07/dvd.jpg","width":1140,"height":269,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-comment-graver-une-image-iso-original.html"
aiUpdate: true
wpId: 610
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-comment-graver-une-image-iso-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on grave une « image ISO » avec un logiciel sous Windows, pour créer un CD d’installation d’une distribution Linux comme Ubuntu.

Avant de commencer, il faut définir ce qu’est une « image ISO », un terme qui peut sembler compliqué au début. Une image disque est un fichier qui contient la copie conforme d’un disque (CD ou DVD). Il existe plusieurs formats d’images disque, le plus connu est l’ISO, d’où le nom. Pour créer un disque d’installation d’Ubuntu, on télécharge l’image ISO sur le site officiel, puis on la grave. Mais pas n’importe comment, il faut un logiciel qui sait graver une image.

L’erreur courante, c’est d’ouvrir l’image ISO comme une archive (un .zip ou un .rar), d’en extraire les fichiers et de graver ces fichiers. Ça ne fonctionne pas : le disque obtenu ne démarre pas. C’est toujours vrai avec une clé USB.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=64oJ16I9W3o" class="video-poster" data-youtube="64oJ16I9W3o" data-title="Comment graver une image ISO - Tutoriel vidéo" aria-label="Lire la vidéo « Comment graver une image ISO - Tutoriel vidéo »"><img src="/images/youtube/64oJ16I9W3o.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=64oJ16I9W3o">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xdz2xd_tutoriel-video-comment-graver-une-i_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, la méthode était la suivante : télécharger l’image d’Ubuntu en choisissant bien entre 32 et 64 bits, vérifier son empreinte MD5 avec un petit logiciel, puis la graver avec CDBurnerXP et son option « Graver une image ISO ».

## Ce qui a changé depuis la vidéo

- **l’image d’Ubuntu ne tient plus sur un CD**, ni même sur un DVD classique : elle dépasse les 4,7 Go d’un DVD simple couche. Il faut un DVD double couche, ou plus simplement une clé USB (voir [le tuto sur les clés USB](/installer-linux-sur-une-cle-usb/)). Les variantes plus légères, comme Xubuntu ou Lubuntu, tiennent encore sur un DVD ;
- Ubuntu n’existe plus qu’en **64 bits**, plus besoin de choisir ;
- on vérifie l’image avec une empreinte **SHA256** plutôt que MD5, et plus besoin de logiciel à installer pour ça ;
- Windows sait graver une image ISO tout seul depuis Windows 7, et l’ouvrir comme un lecteur virtuel d’un double-clic depuis Windows 8.

## Vérifier l’image

Le site d’Ubuntu publie l’empreinte SHA256 de chaque image (un fichier `SHA256SUMS` à côté des images, ou la valeur affichée sur la page de téléchargement). On calcule celle du fichier téléchargé et on compare : si un seul caractère diffère, l’image est abîmée, retéléchargez-la. Ça évite de perdre du temps, et un DVD vierge, avec une image corrompue.

```bash title="Calculer l'empreinte SHA256"
# sous Windows, dans PowerShell
Get-FileHash .\ubuntu.iso
# sous Linux
sha256sum ubuntu.iso
# sous macOS
shasum -a 256 ubuntu.iso
```

## Graver l’image sur un DVD

Sous Windows, faites un clic droit sur le fichier ISO, puis « Graver l’image disque » (sous Windows 11, il faut parfois passer par « Afficher d’autres options »). Choisissez le graveur et cochez « Vérifier le disque après la gravure ». CDBurnerXP, que j’utilisais dans la vidéo, existe toujours si vous préférez un logiciel dédié. Sous Ubuntu, Brasero ou K3b gravent une image ISO avec l’option « Graver une image ».

Si vous voulez installer Ubuntu, passez plutôt par une clé USB : c’est plus rapide à créer, plus rapide à l’installation, et la plupart des ordinateurs récents n’ont de toute façon plus de lecteur de DVD.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>

_(Image à la une : DVD 1)_
