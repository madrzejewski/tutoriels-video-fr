---
title: "Quelques effets graphiques sur Linux (Ubuntu)"
description: "Des effets graphiques sur le bureau Linux : Compiz Fusion a disparu d'Ubuntu, place aux extensions GNOME comme Burn My Windows et aux effets de KDE Plasma."
date: 2009-07-11T12:26:16Z
updated: 2026-11-30T09:01:45Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/quelques-effets-graphiques-sur-linux-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-quelques-effets-graphiques-sur-linux-ubuntu-original.html"
aiUpdate: true
wpId: 72
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-quelques-effets-graphiques-sur-linux-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel, je montrais comment ajouter des effets graphiques sur Linux, pour démentir la rumeur qui disait que Linux, c’est pas beau. J’étais assez enthousiaste à l’époque (« Linux c’est CARRÉMENT mieux que Windows au niveau graphique »), et le tout sans ralentir le PC, à condition d’avoir une carte graphique correcte.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/x9o7rm" class="video-poster" aria-label="Regarder la vidéo « Quelques effets graphiques sur linux (compiz fusion) » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-x9o7rm.jpg" alt="Miniature de la vidéo « Quelques effets graphiques sur linux (compiz fusion) »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-x9o7rm.jpg 960w, /wp-content/uploads/2026/11/miniature-video-x9o7rm-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-x9o7rm-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-x9o7rm-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/x9o7rm">Voir la vidéo sur Dailymotion</a></figcaption></figure>

Dans la vidéo, il y a beaucoup d’effets disponibles et j’en montre quelques-uns, utiles ou pas. Le reste, c’est de la bidouille : regarder les options de plus près, les modifier, c’est comme ça que j’apprends. Tout passait par Compiz Fusion, installé par défaut sur Ubuntu depuis la 7.10, et par son interface de configuration, qu’on installait avec `sudo apt-get install compizconfig-settings-manager`.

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

Une version plus détaillée de ce tuto est dans [le guide Ubuntu pour les débutants](/des-effets-graphiques-de-folie-pour-votre-bureau-ubuntu-avec-compiz-fusion/).
