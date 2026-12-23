---
title: "Personnaliser l'écran de connexion d'Ubuntu (GDM)"
seoTitle: "GDM : personnaliser l'écran de connexion d'Ubuntu"
description: "Personnaliser l'écran de connexion d'Ubuntu (GDM) en 2026 : connexion automatique, options du greeter, fond d'écran et ce qu'est devenu GDM2Setup."
date: 2010-07-22T16:03:40Z
updated: 2026-11-30T09:01:35Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/personnaliser-lecran-de-connexion-dubuntu-gdm.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-personnaliser-lecran-de-connexion-dubuntu-gdm-original.html"
aiUpdate: true
wpId: 814
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-personnaliser-lecran-de-connexion-dubuntu-gdm-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on personnalise l’écran de connexion d’Ubuntu, celui qui demande l’utilisateur et le mot de passe au démarrage. On y change le fond d’écran et l’apparence de la fenêtre de connexion. Voici à quoi il ressemblait sur Ubuntu 10.04 « Lucid Lynx » :

<img src="/wp-content/uploads/2010/07/connex21.jpg" alt="" width="500" height="350" class="aligncenter" srcset="/wp-content/uploads/2010/07/connex21.jpg 500w, /wp-content/uploads/2010/07/connex21-300x210.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async">

À l’époque, un logiciel le faisait très bien, GDM2Setup, même s’il avait un bug qu’il fallait contourner (je l’explique dans la vidéo).

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xe2eci" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo : Personnaliser L’écran De Connexion D’ubuntu » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xe2eci.jpg" alt="Miniature de la vidéo « Tutoriel vidéo : Personnaliser L’écran De Connexion D’ubuntu »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xe2eci.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xe2eci-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xe2eci-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xe2eci-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xe2eci_tutoriel-video-personnaliser-l-ecra_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, on ajoutait le dépôt PPA `ppa:gdm2setup/gdm2setup`, on installait `python-gdm2setup`, puis on créait un faux fichier `/usr/share/images/xsplash/bg.jpg` pour débloquer le choix du fond d’écran.

<img src="/wp-content/uploads/2010/07/gdm2setup.jpg" alt="" width="513" height="323" class="aligncenter" srcset="/wp-content/uploads/2010/07/gdm2setup.jpg 513w, /wp-content/uploads/2010/07/gdm2setup-300x188.jpg 300w" sizes="(max-width: 513px) 100vw, 513px" loading="lazy" decoding="async">

## Ce qui a changé depuis la vidéo

- **GDM2Setup n’existe plus**, et son PPA ne fonctionne avec aucune version actuelle d’Ubuntu. N’essayez pas de l’ajouter ;
- l’écran de connexion est toujours GDM, mais dans une version qui n’a plus rien à voir. Son apparence suit celle du bureau GNOME, et elle est bien moins facile à modifier qu’en 2010 : il n’y a pas de réglage officiel pour changer son fond d’écran ;
- les réglages utiles (connexion automatique, liste des utilisateurs, logo) passent par les Paramètres ou par un fichier de configuration.

## La connexion automatique

C’était dans l’onglet « General » de GDM2Setup. C’est maintenant dans les **Paramètres**, rubrique **Système** puis **Utilisateurs** : déverrouillez avec votre mot de passe et activez « Connexion automatique ». Pratique sur un PC familial, à éviter sur un portable qu’on emporte, puisque n’importe qui peut alors l’allumer et accéder à vos fichiers.

## Les options de l’écran de connexion

Quelques réglages de l’écran de connexion se trouvent dans le fichier `/etc/gdm3/greeter.dconf-defaults`. On l’ouvre avec `sudo nano /etc/gdm3/greeter.dconf-defaults` (voir [modifier un fichier en administrateur](/editer-un-fichier-en-mode-administrateur-sur-ubuntu/)), et on décommente les lignes voulues. Par exemple, pour ne plus afficher la liste des utilisateurs et demander le nom à la place :

```bash title="Extrait de /etc/gdm3/greeter.dconf-defaults"
[org/gnome/login-screen]
disable-user-list=true
```

On peut aussi y définir un petit logo (`logo='/chemin/vers/image.png'`) ou un message affiché sous le champ de connexion (`banner-message-enable=true` et `banner-message-text='…'`). Les changements sont pris en compte au redémarrage suivant.

## Et le fond d’écran ?

C’était le but de la vidéo, et c’est justement ce qui est devenu compliqué. Le fond de l’écran de connexion fait partie du thème de GNOME Shell, compilé dans un fichier binaire. Des outils tiers, comme « GDM Settings » sur Flathub, savent le modifier, mais ils dépendent beaucoup de la version de GNOME et peuvent cesser de fonctionner après une mise à jour d’Ubuntu, avec dans le pire des cas un écran de connexion qui ne s’affiche plus. Si vous tentez le coup, vérifiez que l’outil annonce la compatibilité avec votre version d’Ubuntu, et notez comment revenir en arrière avant de commencer.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
