---
title: "Personnaliser Ubuntu : l'écran de boot (GRUB)"
description: "Personnaliser le menu GRUB d'Ubuntu en 2026 : l'afficher au démarrage, changer la résolution, l'image de fond, les couleurs ou installer un thème complet."
date: 2010-07-22T16:03:27Z
updated: 2026-11-30T09:01:37Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/personnaliser-ubuntu-lecran-de-boot.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-personnaliser-ubuntu-lecran-de-boot-original.html"
aiUpdate: true
wpId: 756
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-personnaliser-ubuntu-lecran-de-boot-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on personnalise l’écran de boot d’Ubuntu, c’est-à-dire le menu GRUB. Il apparaît quand on a installé Ubuntu en [dual boot](/installer-ubuntu-tout-en-conservant-windows-dual-boot/) : c’est lui qui permet de choisir entre Windows et Ubuntu au démarrage. Si vous avez fait une [installation simple d’Ubuntu](/installation-basique-dubuntu-2/), sans autre système, ce menu est caché, mais on peut le faire apparaître.

À la fin de la vidéo, on passe d’un écran noir avec du texte blanc à un écran avec une image de fond et des couleurs de texte personnalisées. Voici le résultat (c’est laid, mais c’est pour l’exemple) :

<img src="/wp-content/uploads/2010/07/personnalisation-grub.jpg" alt="" width="560" height="417" class="aligncenter" srcset="/wp-content/uploads/2010/07/personnalisation-grub.jpg 749w, /wp-content/uploads/2010/07/personnalisation-grub-300x223.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">

Ça se fait en 5 à 10 minutes une fois le principe compris. Faites quand même attention : on touche à des fichiers système, une erreur peut empêcher l’ordinateur de démarrer.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xe2e3o" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo : Personnaliser Ubuntu : L’écran De Boot » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xe2e3o.jpg" alt="Miniature de la vidéo « Tutoriel vidéo : Personnaliser Ubuntu : L’écran De Boot »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xe2e3o.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xe2e3o-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xe2e3o-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xe2e3o-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xe2e3o_tutoriel-video-personnaliser-ubuntu_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, on récupérait les résolutions possibles avec `vbeinfo` dans la console de GRUB, on modifiait `GRUB_GFXMODE` dans `/etc/default/grub`, puis les variables `WALLPAPER`, `COLOR_NORMAL` et `COLOR_HIGHLIGHT` du fichier `/etc/grub.d/05_debian_theme`, avant de convertir l’image avec ImageMagick et de lancer `update-grub`.

## Ce qui a changé depuis la vidéo

- la commande `vbeinfo` a été remplacée par `videoinfo` dans la console de GRUB, et elle marche aussi sur les PC récents en UEFI ;
- on ne modifie plus `/etc/grub.d/05_debian_theme`, qui serait écrasé à la prochaine mise à jour. L’image de fond se règle avec une ligne de `/etc/default/grub` ;
- GRUB sait afficher des thèmes complets (fond, polices, icônes, position du menu), ce qui donne de bien meilleurs résultats que l’image et les deux couleurs de la vidéo ;
- gedit en administrateur ne fonctionne plus, on modifie les fichiers avec `sudo nano` (voir [modifier un fichier en administrateur](/editer-un-fichier-en-mode-administrateur-sur-ubuntu/)).

Avant tout, faites une copie du fichier qu’on va modifier :

```bash title="Sauvegarder la configuration de GRUB"
sudo cp /etc/default/grub /etc/default/grub.sauv
```

## Afficher le menu

Sur une installation avec Ubuntu seul, le menu est caché. On peut l’afficher ponctuellement en appuyant sur Échap (ou en maintenant Maj) au démarrage. Pour qu’il s’affiche à chaque fois, ouvrez le fichier avec `sudo nano /etc/default/grub` et modifiez ces deux lignes :

```bash title="Extrait de /etc/default/grub"
GRUB_TIMEOUT_STYLE=menu
GRUB_TIMEOUT=5
```

## La résolution

Pour connaître les résolutions possibles, appuyez sur **c** dans le menu GRUB pour ouvrir sa console, puis tapez `videoinfo` (`reboot` pour quitter). Ensuite, dans `/etc/default/grub`, décommentez la ligne `GRUB_GFXMODE` et donnez une ou plusieurs résolutions, séparées par des virgules, sans espace, avec un `x` et pas une étoile. GRUB essaie la première, puis la suivante si elle ne marche pas, et `auto` le laisse choisir :

```bash title="Extrait de /etc/default/grub"
GRUB_GFXMODE=1920x1080,1280x1024,auto
```

## L’image de fond

GRUB accepte les images PNG, JPEG ou TGA. Copiez votre image dans `/boot/grub/`, en la redimensionnant à la résolution choisie avec ImageMagick (`sudo apt install imagemagick` si besoin), puis indiquez-la dans `/etc/default/grub` :

```bash title="Préparer l'image de fond"
convert ~/mon_image.jpg -resize 1920x1080! ~/fond-grub.png
sudo cp ~/fond-grub.png /boot/grub/fond-grub.png
```

```bash title="Extrait de /etc/default/grub"
GRUB_BACKGROUND="/boot/grub/fond-grub.png"
```

## Les couleurs

Les couleurs du texte se règlent avec les variables `color_normal` (le texte non sélectionné) et `color_highlight` (la ligne sélectionnée), au format `texte/fond`. Comme dans la vidéo, un fond `black` veut dire transparent, ce qui laisse voir l’image. Le plus simple, sans toucher aux scripts d’Ubuntu, est de les mettre dans le fichier `/boot/grub/custom.cfg`, que GRUB lit à chaque démarrage :

```bash title="/boot/grub/custom.cfg"
set color_normal=white/black
set color_highlight=light-green/black
```

## Appliquer, ou passer à un thème

Après chaque modification de `/etc/default/grub`, régénérez la configuration, puis redémarrez :

```bash title="Appliquer les changements"
sudo update-grub
```

Pour un résultat plus joli que l’image et les deux couleurs, cherchez un thème GRUB (des sites comme gnome-look.org en proposent beaucoup). Un thème est un dossier qu’on copie dans `/boot/grub/themes/`, avec un fichier `theme.txt`. On l’active avec une ligne de plus dans `/etc/default/grub`, par exemple `GRUB_THEME="/boot/grub/themes/mon-theme/theme.txt"`, puis `sudo update-grub`. Si quelque chose ne va pas, remettez la copie de sauvegarde (`sudo cp /etc/default/grub.sauv /etc/default/grub`) et relancez `sudo update-grub`.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
