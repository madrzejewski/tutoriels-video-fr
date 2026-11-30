---
title: "Faire un serveur UPnP/DLNA avec MediaTomb et Gerbera"
description: "Partager musique et vidéos sur le réseau local en UPnP/DLNA : MediaTomb a laissé place à Gerbera et MiniDLNA sur Ubuntu et Debian, avec la conf et les ports."
date: 2009-09-27T19:43:58Z
updated: 2026-11-30T09:01:41Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/comment-faire-un-serveur-upnp-avec-mediatomb.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-comment-faire-un-serveur-upnp-avec-mediatomb-original.html"
aiUpdate: true
wpId: 171
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 27 septembre 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-comment-faire-un-serveur-upnp-avec-mediatomb-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel, on monte un serveur UPnP pour partager des fichiers sur le réseau de la maison (en wifi par exemple). Une définition plus précise s’impose :

> Le but de l’UPnP est de permettre à des périphériques de se connecter aisément et de simplifier la mise en oeuvre de réseaux à la maison (partages de fichiers, communications, divertissements) ou dans les entreprises. (merci [wikipedia](https://fr.wikipedia.org/wiki/UPNP))

En gros, des appareils comme un baladeur (il y a une petite démonstration avec un Archos 5 dans la vidéo), une console de jeux ou une télé connectée vont chercher les fichiers directement sur votre ordinateur. Dans la vidéo, je lis avec l’Archos de la musique partagée sur l’ordinateur, un peu comme du streaming.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xamkn0" class="video-poster" aria-label="Regarder la vidéo « Faire un serveur UpNP avec mediatomb » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xamkn0.jpg" alt="Miniature de la vidéo « Faire un serveur UpNP avec mediatomb »" width="640" height="361" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xamkn0.jpg 1278w, /wp-content/uploads/2026/11/miniature-video-xamkn0-300x169.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xamkn0-560x315.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xamkn0-768x433.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xamkn0">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

- MediaTomb n’est plus développé depuis sa version 0.12.1, sortie en 2010. Son successeur s’appelle **Gerbera**, un fork qui reprend la même logique (une interface web pour choisir les dossiers à partager) et qui est dans les paquets d’Ubuntu et de Debian ;
- pour un partage simple, sans interface web, **MiniDLNA** (aussi appelé ReadyMedia) fait le travail avec un fichier de configuration de quelques lignes ;
- les appareils parlent aujourd’hui plutôt de « DLNA », une norme construite sur l’UPnP. Télés, consoles et applications de lecture sur téléphone (VLC, par exemple) savent lire un serveur DLNA ;
- les problèmes de navigateur dont je parlais (Konqueror, Safari, Internet Explorer 7 et 8, Adblock sous Firefox) ne concernent plus l’interface web de Gerbera ;
- Firestarter, le pare-feu graphique que je conseillais, n’existe plus. Sur Ubuntu, c’est `ufw` (ou son interface graphique `gufw`).

## Gerbera, le successeur de MediaTomb

```bash title="Installer Gerbera"
sudo apt install gerbera
sudo systemctl enable --now gerbera
```

La configuration se trouve dans `/etc/gerbera/config.xml`. Les deux réglages à regarder en premier : le nom du serveur, tel qu’il apparaîtra sur vos appareils, et le port de l’interface web. Sans port fixé, Gerbera en choisit un à partir de 49152, qui peut changer au redémarrage : fixez-le pour pouvoir ouvrir le pare-feu.

```html title="Extrait de /etc/gerbera/config.xml"
<server>
  <!-- nom affiché sur la télé, la console ou le téléphone -->
  <name>Médiathèque du salon</name>
  <!-- port fixe pour l'interface web et le streaming -->
  <port>49152</port>
  ...
</server>
```

Après un `sudo systemctl restart gerbera`, l’interface web est sur `http://adresse-du-pc:49152`. Comme dans la vidéo avec MediaTomb, on y parcourt le disque et on ajoute les dossiers à partager (musique, vidéos, photos). Gerbera les analyse et les classe par artiste, album, genre…

Le service tourne sous un utilisateur système dédié : il doit avoir le droit de lire les dossiers que vous partagez. Si un dossier de votre répertoire personnel n’apparaît pas, c’est presque toujours une histoire de droits.

## Plus simple : MiniDLNA

Si vous voulez juste partager quelques dossiers, sans interface web, MiniDLNA suffit :

```bash title="Installer MiniDLNA"
sudo apt install minidlna
```

On indique les dossiers dans `/etc/minidlna.conf`, avec une lettre pour le type de contenu (`A` pour l’audio, `V` pour la vidéo, `P` pour les photos) :

```bash title="Extrait de /etc/minidlna.conf"
media_dir=A,/srv/media/musique
media_dir=V,/srv/media/videos
media_dir=P,/srv/media/photos
friendly_name=Médiathèque du salon
inotify=yes
```

Puis `sudo systemctl restart minidlna`. Avec `inotify=yes`, les nouveaux fichiers sont ajoutés tout seuls. Pour forcer une nouvelle analyse complète : `sudo systemctl stop minidlna`, puis `sudo minidlnad -R`, et on relance le service.

## Le pare-feu

Si vos appareils ne voient pas le serveur, c’est souvent le pare-feu qui bloque. L’UPnP utilise le port 1900 en UDP pour que les appareils se découvrent, plus un port TCP pour le streaming : celui que vous avez fixé pour Gerbera (49152 ici), ou 8200 pour MiniDLNA. Avec `ufw`, en limitant l’accès au réseau local :

```bash title="Ouvrir les ports pour le réseau local"
sudo ufw allow from 192.168.1.0/24 to any port 1900 proto udp
sudo ufw allow from 192.168.1.0/24 to any port 49152 proto tcp
```

Adaptez `192.168.1.0/24` à votre réseau (votre adresse est donnée par `ip a`). N’ouvrez pas ces ports sur internet dans la box : un serveur DLNA est fait pour le réseau local.

Quelques liens :

- le site de [Gerbera](https://gerbera.io/) et sa documentation ;
- un peu d’aide avec nano, l’éditeur de texte en ligne de commande que j’utilise dans la vidéo : `nano fichier`, Ctrl + O pour enregistrer, Ctrl + X pour quitter.
