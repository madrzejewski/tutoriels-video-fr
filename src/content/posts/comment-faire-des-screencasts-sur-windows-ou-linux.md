---
title: "Comment faire des screencasts sur Windows ou Linux ?"
description: "Faire un screencast sous Windows ou Linux en 2026 : l'enregistreur intégré à Ubuntu, OBS Studio, l'outil Capture de Windows, et les réglages qui comptent."
date: 2009-09-06T10:39:49Z
updated: 2026-11-30T09:01:42Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/comment-faire-des-screencasts-sur-windows-ou-linux.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-comment-faire-des-screencasts-sur-windows-ou-linux-original.html"
aiUpdate: true
wpId: 153
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 6 septembre 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-comment-faire-des-screencasts-sur-windows-ou-linux-original.html">télécharger l’article original</a>.</p></aside>

J’avais fait deux petites vidéos pour expliquer comment faire des screencasts. Un screencast (ou capture vidéo de l’écran), c’est un enregistrement vidéo de l’écran d’un ordinateur, en général accompagné d’une narration audio (merci [Wikipédia](https://fr.wikipedia.org/wiki/Screencast)). C’est comme ça que sont faits tous les tutos du site.

## Sous Windows (la vidéo de 2009)

La première vidéo montre la démarche sous Windows XP, avec le logiciel gratuit CamStudio. Si les formats de compression manquaient, j’installais le K-Lite Mega Codec Pack, et je conseillais de réduire la résolution de l’écran pour que la vidéo passe mieux sur Dailymotion.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xae9lv" class="video-poster" aria-label="Regarder la vidéo « Comment faire un screencast avec camstudio sur windows » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xae9lv.jpg" alt="Miniature de la vidéo « Comment faire un screencast avec camstudio sur windows »" width="640" height="521" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xae9lv.jpg 885w, /wp-content/uploads/2026/11/miniature-video-xae9lv-300x244.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xae9lv-560x456.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xae9lv-768x625.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xae9lv">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Sous Ubuntu (la vidéo de 2009)

La seconde vidéo utilise RecordMyDesktop et son interface graphique, installés avec `sudo apt-get install recordmydesktop gtk-recordmydesktop`. Je conseillais de garder les réglages par défaut, sauf le nombre d’images par seconde. Et si le logiciel plantait avec une erreur sur le son, c’est qu’un autre programme utilisait déjà le périphérique audio (chez moi, c’était VirtualBox, j’ai mis du temps à comprendre).

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xae8wt" class="video-poster" aria-label="Regarder la vidéo « Comment faire un screencast avec RecordMyDesktop sur Linux » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xae8wt.jpg" alt="Miniature de la vidéo « Comment faire un screencast avec RecordMyDesktop sur Linux »" width="640" height="524" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xae8wt.jpg 879w, /wp-content/uploads/2026/11/miniature-video-xae8wt-300x246.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xae8wt-560x459.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xae8wt-768x629.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xae8wt">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis les vidéos

- CamStudio et RecordMyDesktop ne sont plus vraiment utilisés. RecordMyDesktop ne fonctionne pas sous Wayland, le système d’affichage par défaut d’Ubuntu ;
- les packs de codecs comme K-Lite ne sont plus nécessaires : les logiciels actuels enregistrent directement en MP4 ou en WebM, des formats que tout le monde sait lire ;
- Ubuntu et Windows ont un enregistreur d’écran intégré ;
- **OBS Studio** est devenu la référence gratuite et libre, sous Windows, macOS et Linux ;
- plus besoin de réduire la résolution de l’écran : on enregistre en Full HD, et les plateformes vidéo s’occupent du reste ;
- et un ordinateur puissant n’est plus vraiment indispensable : les cartes graphiques encodent la vidéo elles-mêmes, ce qui soulage beaucoup le processeur.

## L’enregistreur intégré d’Ubuntu

Appuyez sur la touche **Impr. écran** : le menu de capture s’ouvre. Basculez sur l’icône de caméra pour passer en mode vidéo, choisissez l’écran entier, une fenêtre ou une zone, et cliquez sur le bouton d’enregistrement. Pour arrêter, cliquez sur le bouton rouge dans la barre du haut. La vidéo est enregistrée dans votre dossier Vidéos. Le raccourci **Ctrl + Maj + Alt + R** lance directement un enregistrement de tout l’écran.

Sa limite : il n’enregistre pas le son. Pour un screencast avec une narration, il faut un vrai logiciel.

## OBS Studio, pour Windows et Linux

OBS Studio enregistre l’écran, le micro et le son de l’ordinateur en même temps, et sait aussi diffuser en direct. Sous Ubuntu :

```bash title="Installer OBS Studio"
sudo apt install obs-studio
```

Sous Windows et macOS, il se télécharge sur [obsproject.com](https://obsproject.com/). Au premier lancement, l’assistant de configuration propose des réglages adaptés à votre machine, choisissez « Optimiser pour l’enregistrement ». Ensuite :

1. dans le cadre **Sources**, cliquez sur **+** et ajoutez une « Capture d’écran » (sous Ubuntu, la fenêtre de partage d’écran du système vous demande quoi partager) ;
2. vérifiez que votre micro apparaît dans le mélangeur audio et que la barre bouge quand vous parlez ;
3. dans les paramètres, section Sortie, choisissez le format **MP4** (ou MKV, plus sûr si l’enregistrement plante, et qu’OBS sait convertir en MP4 ensuite) et un encodeur matériel s’il est proposé ;
4. cliquez sur « Démarrer l’enregistrement ».

Mon conseil de 2009 tient toujours pour le son : si l’audio ne fonctionne pas, regardez si un autre programme ne monopolise pas le micro.

## Et sous Windows sans rien installer ?

Sous Windows 11, l’**Outil Capture d’écran** sait enregistrer une vidéo de l’écran : lancez-le, choisissez le mode vidéo, sélectionnez la zone et démarrez l’enregistrement. Pratique pour une démonstration rapide. Pour un vrai tuto avec narration, OBS reste plus adapté.

Et maintenant, vous pouvez faire vos propres tutoriels !
