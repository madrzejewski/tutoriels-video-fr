---
title: "Personnaliser l'écran de démarrage d'Ubuntu (Plymouth)"
description: "Changer l'écran de démarrage Plymouth d'Ubuntu : installer des thèmes, choisir le thème par défaut, mettre à jour l'initramfs, et ce qui a changé depuis 2010."
date: 2010-07-22T16:03:45Z
updated: 2026-11-30T09:01:35Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/personnaliser-lecran-de-demarrage-dubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-personnaliser-lecran-de-demarrage-dubuntu-original.html"
aiUpdate: true
wpId: 788
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-personnaliser-lecran-de-demarrage-dubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on personnalise l’écran de démarrage d’Ubuntu, celui où le logo s’affiche avec une animation de chargement. Une image vaut mille mots, c’est cet écran-là (version de 2010) :

<img src="/wp-content/uploads/2010/07/plymouth_lucid_01.png" alt="" width="560" height="419" class="aligncenter" srcset="/wp-content/uploads/2010/07/plymouth_lucid_01.png 640w, /wp-content/uploads/2010/07/plymouth_lucid_01-300x224.png 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">Le logiciel qui affiche cet écran s’appelle Plymouth. Dans la vidéo, on installe des thèmes supplémentaires, créés par des internautes. Je préviens déjà à l’époque que les manipulations sont un peu compliquées pour un résultat moyen, et que l’écran ne reste affiché que quelques secondes. Voici le résultat obtenu dans la vidéo :

<img src="/wp-content/uploads/2010/07/theme_plymouth1.jpg" alt="" width="560" height="372" class="aligncenter" srcset="/wp-content/uploads/2010/07/theme_plymouth1.jpg 560w, /wp-content/uploads/2010/07/theme_plymouth1-300x199.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xe2ehs" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo : Personnaliser L’écran De Démarrage D’ubuntu » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xe2ehs.jpg" alt="Miniature de la vidéo « Tutoriel vidéo : Personnaliser L’écran De Démarrage D’ubuntu »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xe2ehs.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xe2ehs-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xe2ehs-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xe2ehs-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xe2ehs_tutoriel-video-personnaliser-l-ecra_tech">Regarder sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

- les étapes qui modifiaient GRUB pour augmenter la résolution (`GRUB_GFXMODE`, et l’ajout de `set gfxpayload=keep` dans `/etc/grub.d/00_header`) ne sont plus nécessaires. Les pilotes graphiques actuels affichent Plymouth directement à la résolution de l’écran. Ne modifiez plus `00_header`, une mise à jour de GRUB écraserait vos changements ;
- sur les PC récents, l’écran de démarrage d’Ubuntu affiche le logo du fabricant de l’ordinateur avec celui d’Ubuntu en dessous ;
- par contre, le principe des thèmes n’a pas changé : on les installe, on choisit celui par défaut avec `update-alternatives`, et on reconstruit l’initramfs. Ces trois commandes de la vidéo marchent toujours.

## Installer des thèmes

Les thèmes disponibles dans les dépôts ont tous un nom qui commence par `plymouth-theme`. On peut d’abord les lister, puis installer ceux qui vous intéressent :

```bash title="Lister et installer des thèmes Plymouth"
apt search plymouth-theme
sudo apt install plymouth-themes
```

D’autres thèmes se trouvent sur des sites comme [gnome-look](https://www.gnome-look.org/). Un thème Plymouth est un dossier à copier dans `/usr/share/plymouth/themes/`, qui contient un fichier `.plymouth`. Suivez les instructions données avec le thème, et méfiez-vous des scripts d’installation qui demandent de tout lancer en root sans explication.

## Choisir le thème par défaut

Comme dans la vidéo, la liste des thèmes installés s’affiche avec :

```bash title="Choisir le thème"
sudo update-alternatives --config default.plymouth
```

<img src="/wp-content/uploads/2010/07/plymouth_choix2.png" alt="" width="450" height="161" class="aligncenter" srcset="/wp-content/uploads/2010/07/plymouth_choix2.png 450w, /wp-content/uploads/2010/07/plymouth_choix2-300x107.png 300w" sizes="(max-width: 450px) 100vw, 450px" loading="lazy" decoding="async">

Tapez le numéro du thème voulu et validez. Pour qu’il soit pris en compte au prochain démarrage, il faut reconstruire l’image de démarrage (l’initramfs), qui contient Plymouth. Ça peut prendre une minute, c’est normal :

```bash title="Prendre en compte le nouveau thème"
sudo update-initramfs -u
```

## Voir le thème sans redémarrer

Pour tester un thème sans redémarrer à chaque fois, le paquet `plymouth-x11` permet de l’afficher dans une fenêtre, sur une session X11 :

```bash title="Aperçu du thème"
sudo apt install plymouth-x11
sudo plymouthd ; sudo plymouth --show-splash ; sleep 5 ; sudo plymouth quit
```

Pour revenir au thème d’origine, relancez `sudo update-alternatives --config default.plymouth`, choisissez le thème d’Ubuntu (`bgrt` sur les PC récents), puis `sudo update-initramfs -u`.

Pour plus de détails, voyez la [documentation d’ubuntu-fr sur Plymouth](https://doc.ubuntu-fr.org/plymouth).

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
