---
title: "Des effets graphiques de folie pour votre bureau Ubuntu avec Compiz Fusion"
description: "Les effets graphiques de Compiz Fusion en 2026 : cube 3D, fenêtres qui brûlent ou ondulent, avec les extensions GNOME et les effets intégrés de KDE Plasma."
date: 2010-08-20T18:45:42Z
updated: 2026-11-30T08:49:05Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/des-effets-graphiques-de-folie-pour-votre-bureau-ubuntu-avec-compiz-fusion.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-des-effets-graphiques-de-folie-pour-votre-bureau-ubuntu-avec-compiz-fusion-original.html"
aiUpdate: true
wpId: 941
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 20 août 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-des-effets-graphiques-de-folie-pour-votre-bureau-ubuntu-avec-compiz-fusion-original.html">télécharger l’article original</a>.</p></aside>

Ce tuto vidéo tient plus de la démonstration : on ajoute des effets graphiques impressionnants au bureau d’Ubuntu, pour montrer que Linux, c’est pas moche.

<img src="/wp-content/uploads/2010/08/compiz-feu-300x188.jpg" alt="" width="267" height="169" class="alignleft" loading="lazy" decoding="async">

<img src="/wp-content/uploads/2010/08/compiz-cisaillement-300x187.jpg" alt="" width="267" height="169" class="alignleft" loading="lazy" decoding="async">

Au programme : des animations à l’ouverture et à la fermeture des fenêtres (effet avion, mosaïque, explosion, cisaillement…), des fenêtres aux bords qui ondulent, le bureau en cube 3D, et toute une panoplie d’effets utiles (ou pas) comme le zoom, le négatif, le curseur en feu ou l’effet d’eau.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=7qEs-gmEunk" class="video-poster" data-youtube="7qEs-gmEunk" data-title="Des effets graphiques impressionnant pour Ubuntu avec Compiz Fusion - Tutoriel vidéo" aria-label="Lire la vidéo « Des effets graphiques impressionnant pour Ubuntu avec Compiz Fusion - Tutoriel vidéo »"><img src="/images/youtube/7qEs-gmEunk.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=7qEs-gmEunk">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xe62xw_tutoriel-video-des-effets-de-folie_tech">Regarder sur Dailymotion</a></figcaption></figure>

En 2010, Compiz Fusion était installé par défaut sur Ubuntu. On ajoutait son gestionnaire de configuration et des effets supplémentaires avec `sudo apt-get install compizconfig-settings-manager compiz-fusion-plugins-extra`, on cochait « Extra » dans l’onglet « Effets visuels » de l’Apparence, puis on activait les effets un par un dans le gestionnaire, en surveillant les conflits de raccourcis :

<img src="/wp-content/uploads/2010/08/gestionnaire-config-compizfusion.jpg" alt="" width="560" height="342" class="aligncenter" srcset="/wp-content/uploads/2010/08/gestionnaire-config-compizfusion.jpg 992w, /wp-content/uploads/2010/08/gestionnaire-config-compizfusion-300x183.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">

Mes effets préférés de l’époque : le feu autour du pointeur, le négatif, le zoom de bureau amélioré (je m’en servais souvent dans mes tutos), l’opacité des fenêtres, le cube de bureau et sa rotation, l’« Exposé » des bureaux virtuels, les animations supplémentaires (avion, brûler, explosion), les fenêtres déformables, l’effet d’eau et le feu peint sur l’écran.

## Ce qui a changé depuis la vidéo

- **Compiz Fusion a disparu d’Ubuntu**. Il servait de gestionnaire de fenêtres à GNOME 2, puis à Unity. Quand Ubuntu est passé au bureau GNOME 3 en 2017, Compiz n’a plus été utilisé, et il ne fonctionne pas avec Wayland, le système d’affichage actuel. Les paquets `compizconfig-settings-manager` et `compiz-fusion-plugins-extra` ne servent plus à rien sur un Ubuntu récent ;
- le bureau GNOME a ses propres animations, plus sobres : la vue des activités, le passage d’un espace de travail à l’autre, l’ouverture des fenêtres ;
- les effets « de folie » existent toujours, sous forme d’**extensions GNOME**, ou directement intégrés au bureau KDE Plasma ;
- les effets d’accessibilité les plus utiles (le zoom en particulier, que j’utilisais dans mes tutos) sont intégrés à GNOME, sans rien installer.

## Des effets avec les extensions GNOME

On installe le gestionnaire d’extensions, puis on cherche les extensions par leur nom :

```bash title="Installer le gestionnaire d'extensions"
sudo apt install gnome-shell-extension-manager
```

Quelques extensions qui reprennent l’esprit de Compiz :

- **Burn My Windows** : des animations à l’ouverture et à la fermeture des fenêtres, dont un effet de feu qui brûle la fenêtre, comme dans la vidéo ;
- **Compiz windows effect** : les fenêtres qui ondulent quand on les déplace (les « wobbly windows ») ;
- **Compiz alike magic lamp effect** : l’effet « lampe magique » quand on réduit une fenêtre ;
- **Desktop Cube** : le fameux cube 3D pour passer d’un espace de travail à l’autre.

Ces extensions sont développées par des bénévoles, et certaines mettent du temps à être compatibles avec une nouvelle version de GNOME. Si l’une d’elles n’apparaît pas pour votre version, c’est sans doute pour ça.

## Le zoom et l’accessibilité

Dans les **Paramètres**, section **Accessibilité**, la partie consacrée à la vue permet d’activer le zoom, avec un raccourci clavier pour l’allumer et l’éteindre, et un réglage du grossissement. On y trouve aussi les options de taille du texte, de contraste et de pointeur plus visible.

## KDE Plasma, l’héritier de Compiz

Si vous voulez vraiment un bureau à effets, le plus simple est KDE Plasma (installé d’office avec Kubuntu, la variante officielle d’Ubuntu). Son gestionnaire de fenêtres, KWin, intègre beaucoup d’effets inspirés de Compiz : fenêtres ondulantes, lampe magique, fenêtres qui explosent à la fermeture, cube de bureau… Tout se règle dans Configuration du système, section « Gestion des fenêtres » puis « Effets du bureau », avec une case à cocher par effet, comme dans le gestionnaire de configuration de Compiz à l’époque.

Comme en 2009, tous ces effets passent par la carte graphique et ralentissent très peu l’ordinateur, à condition d’avoir des pilotes graphiques correctement installés.

Pour [installer un logiciel](/installer-des-logiciels-sur-ubuntu/) ou une variante d’Ubuntu, voyez les autres tutos du guide.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
