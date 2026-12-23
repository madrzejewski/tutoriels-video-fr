---
title: "Le multimédia et les codecs propriétaires sur Ubuntu"
seoTitle: "Codecs sur Ubuntu : lire MP3, vidéos et DVD"
description: "Lire MP3, vidéos et DVD sur Ubuntu : la fin de Medibuntu, ubuntu-restricted-extras, libdvd-pkg et VLC, ce qui a changé pour les codecs depuis 2010."
date: 2010-08-19T08:04:04Z
updated: 2026-11-30T09:01:34Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/multimedia-et-les-codecs-proprietaires-sur-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-multimedia-et-les-codecs-proprietaires-sur-ubuntu-original.html"
aiUpdate: true
wpId: 918
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 19 août 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-multimedia-et-les-codecs-proprietaires-sur-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on lit des vidéos et de la musique dans des formats propriétaires, comme le MP3, sur Ubuntu. En 2010, Ubuntu ne savait pas lire ces fichiers après l’installation, ce qui surprenait vu à quel point le MP3 était répandu. Le problème n’était pas technique mais légal : à cause des brevets et des licences, Ubuntu ne pouvait pas mettre ces codecs directement sur son CD d’installation.

J’en profitais pour présenter quelques logiciels multimédias d’Ubuntu : le lecteur vidéo Totem, VLC, et Rhythmbox pour la musique.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xe3awp" class="video-poster" aria-label="Regarder la vidéo « Tuto vidéo : Multimédia et codecs propriètaires sur Ubuntu » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xe3awp.jpg" alt="Miniature de la vidéo « Tuto vidéo : Multimédia et codecs propriètaires sur Ubuntu »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xe3awp.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xe3awp-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xe3awp-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xe3awp-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xe3awp_tuto-video-multimedia-et-codecs-pro_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, la solution passait par Medibuntu, un dépôt externe qu’on ajoutait dans les sources de logiciels avec la ligne `deb http://packages.medibuntu.org lucid free non-free`, puis sa clé avec `apt-key`, avant d’installer les paquets `non-free-codecs` et `libdvdcss2`.

<img src="/wp-content/uploads/2010/08/sources-logiciels.jpg" alt="" width="560" height="360" class="aligncenter" srcset="/wp-content/uploads/2010/08/sources-logiciels.jpg 783w, /wp-content/uploads/2010/08/sources-logiciels-300x193.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">_(les sources de logiciels avec le dépôt Medibuntu, en 2010)_

<img src="/wp-content/uploads/2010/08/depot-medibuntu.jpg" alt="" width="556" height="268" class="aligncenter" srcset="/wp-content/uploads/2010/08/depot-medibuntu.jpg 556w, /wp-content/uploads/2010/08/depot-medibuntu-300x144.jpg 300w" sizes="(max-width: 556px) 100vw, 556px" loading="lazy" decoding="async">_(l’ajout du dépôt Medibuntu)_

## Ce qui a changé depuis la vidéo

- **Medibuntu n’existe plus** depuis 2013 : n’ajoutez surtout pas ce dépôt, il ne répond plus. Les codecs sont maintenant dans les dépôts d’Ubuntu ;
- le **MP3** n’est plus un problème : ses brevets ont expiré en 2017, et Ubuntu le lit sans rien installer. Certains formats vidéo courants (H.264, H.265…) demandent toujours un paquet à part ;
- l’installateur d’Ubuntu propose d’installer ces codecs directement, avec l’option « Installer les logiciels tiers pour le matériel graphique et Wi-Fi et les formats multimédias supplémentaires ». Si vous l’avez cochée, vous n’avez sans doute rien à faire ;
- Flash, que le paquet de l’époque installait, a disparu des navigateurs depuis 2021, et `apt-key` n’existe plus sur les versions récentes d’Ubuntu.

## Installer les codecs

Si une vidéo refuse de se lire, ou si vous n’avez pas coché l’option pendant l’installation, un seul paquet remplace le `non-free-codecs` de Medibuntu :

```bash title="Installer les codecs supplémentaires"
sudo apt install ubuntu-restricted-extras
```

Pendant l’installation, un écran vous demande d’accepter la licence des polices Microsoft (Arial, Times New Roman…) incluses dans le paquet. Utilisez Tab pour aller sur « Ok » puis « Oui », et Entrée pour valider. Le paquet est dans le dépôt « multiverse », activé par défaut sur Ubuntu. S’il a été désactivé chez vous, `sudo add-apt-repository multiverse` le réactive.

## Lire des DVD

Les DVD du commerce sont chiffrés, et il faut la bibliothèque `libdvdcss` pour les lire, l’équivalent du `libdvdcss2` de la vidéo. Pour des raisons légales, Ubuntu ne la fournit pas directement, mais un paquet la télécharge et la compile pour vous :

```bash title="Lecture des DVD"
sudo apt install libdvd-pkg
sudo dpkg-reconfigure libdvd-pkg
```

## VLC

Comme en 2010, je vous recommande VLC, qui lit à peu près tout, avec ses propres codecs, sur Windows, Linux et macOS :

```bash title="Installer VLC"
sudo apt install vlc
```

Il est aussi dans le Centre d’applications. Pour la musique, Rhythmbox existe toujours, et d’autres lecteurs comme Lollypop sont dans les dépôts. Plus besoin de redémarrer le PC après l’installation des codecs comme je le faisais dans la vidéo : il suffit de relancer le lecteur.

Pour aller plus loin, voir aussi [installer un logiciel](/installer-des-logiciels-sur-ubuntu/) et [mettre à jour ses logiciels](/mettre-a-jour-ces-logiciels-sur-ubuntu/).

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
