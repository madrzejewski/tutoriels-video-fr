---
title: "Personnaliser son environnement de travail Ubuntu"
description: "Personnaliser le bureau d'Ubuntu en 2026 : thème clair ou sombre, couleur d'accentuation, dock, fond d'écran, Ajustements et extensions GNOME."
date: 2010-07-22T16:03:33Z
updated: 2026-11-30T09:01:36Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/personnaliser-son-environnement-de-travail-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-personnaliser-son-environnement-de-travail-ubuntu-original.html"
aiUpdate: true
wpId: 832
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-personnaliser-son-environnement-de-travail-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on personnalise son environnement de travail sous Ubuntu : changer de thème, en télécharger de nouveaux, modifier un thème existant pour le rendre encore plus personnel, et quelques astuces en vrac. Pour commencer, voici une image de la documentation officielle de l’époque, qui donnait le vocabulaire du bureau GNOME 2 :

<img src="/wp-content/uploads/2010/07/gnomedesktopcompo.jpg" alt="" width="560" height="418" class="aligncenter" srcset="/wp-content/uploads/2010/07/gnomedesktopcompo.jpg 640w, /wp-content/uploads/2010/07/gnomedesktopcompo-300x224.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">

Un thème, c’est une sorte de pack graphique qui définit l’apparence de tout le bureau : le style des fenêtres, les couleurs, le tableau de bord… En 2010, on pouvait partir d’un thème qui nous plaisait et le modifier à sa sauce, en prenant des éléments d’autres thèmes.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xe2f05" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo : Personnaliser Son Environnement De Travail » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xe2f05.jpg" alt="Miniature de la vidéo « Tutoriel vidéo : Personnaliser Son Environnement De Travail »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xe2f05.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xe2f05-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xe2f05-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xe2f05-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xe2f05_tutoriel-video-personnaliser-son-en_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, tout se passait dans Système, Préférences, Apparence, avec les thèmes supplémentaires des paquets `gnome-themes-extras` et `community-themes`, puis le bouton « Personnaliser ». Voici les captures de l’époque :

<div class="gallery"><a href="/wp-content/uploads/2010/07/apparence.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2010/07/apparence-150x150.jpg" alt="" width="150" height="150" loading="lazy" decoding="async"></a><a href="/wp-content/uploads/2010/07/gnomedesktopcompo.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2010/07/gnomedesktopcompo-150x150.jpg" alt="" width="150" height="150" loading="lazy" decoding="async"></a><a href="/wp-content/uploads/2010/07/apparence-personnaliser.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2010/07/apparence-personnaliser-150x150.jpg" alt="" width="150" height="150" loading="lazy" decoding="async"></a></div>

## Ce qui a changé depuis la vidéo

- le bureau GNOME 2 de la vidéo a disparu. Ubuntu utilise aujourd’hui GNOME 3 et ses successeurs, avec une organisation différente (voir [la découverte de l’interface](/decouverte-generale-de-linterface-dubuntu/)) ;
- les paquets `gnome-themes-extras` et `community-themes` n’existent plus, et l’application Apparence a été remplacée par une section des Paramètres ;
- les applications GNOME récentes utilisent un style commun (libadwaita) qui ignore volontairement les thèmes de fenêtres installés à côté. Changer complètement de thème, comme dans la vidéo, ne donne donc plus un résultat homogène ;
- en échange, on peut changer beaucoup de choses sans thème : le style clair ou sombre, la couleur d’accentuation, le dock, et le reste passe par des extensions.

## Les Paramètres

Dans les **Paramètres**, section **Apparence** :

- **le style** : clair ou sombre, pour tout le bureau et les applications compatibles ;
- **la couleur d’accentuation**, utilisée pour les boutons, les sélections et les dossiers ;
- **le fond d’écran**, avec un clic sur « Ajouter une image » pour prendre la vôtre ;
- **le dock** d’Ubuntu : sa position (à gauche, en bas ou à droite), la taille des icônes, et le masquage automatique.

## Ajustements et extensions

Pour aller plus loin, deux applications se complètent (voir [installer des logiciels](/installer-des-logiciels-sur-ubuntu/) si besoin) :

```bash title="Installer Ajustements et le gestionnaire d'extensions"
sudo apt install gnome-tweaks gnome-shell-extension-manager
```

**Ajustements** (GNOME Tweaks) donne accès à des réglages cachés : les polices, les boutons de la barre de titre des fenêtres (réduire, agrandir), et les thèmes d’icônes et de curseur, qu’on peut toujours changer. Les thèmes d’icônes se trouvent sur des sites comme gnome-look.org, et s’installent dans le dossier `~/.local/share/icons/`.

Le **gestionnaire d’extensions** permet de chercher et d’installer des extensions pour le bureau, sans passer par le navigateur. Elles ajoutent des fonctions (une météo dans la barre du haut, un historique du presse-papiers, un menu d’applications à l’ancienne…) ou changent l’apparence. C’est l’équivalent moderne de la personnalisation de la vidéo. Une précaution : les extensions viennent de développeurs indépendants et peuvent cesser de fonctionner au passage à une nouvelle version d’Ubuntu. Si le bureau se comporte bizarrement après une mise à jour, commencez par les désactiver.

Si vous voulez un bureau qu’on peut modifier autant qu’en 2010, les variantes officielles d’Ubuntu comme Kubuntu (avec KDE Plasma) ou Xubuntu (avec Xfce) se personnalisent beaucoup plus librement.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
