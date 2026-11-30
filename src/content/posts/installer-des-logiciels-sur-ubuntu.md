---
title: "Installer des logiciels sur Ubuntu"
description: "Installer des logiciels sur Ubuntu : dépôts, Centre d'applications, apt en ligne de commande, Synaptic, snap et Flatpak, ce qui a changé depuis 2010."
date: 2010-07-10T17:51:02Z
updated: 2026-11-30T08:49:11Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/installer-des-logiciels-sur-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installer-des-logiciels-sur-ubuntu-original.html"
aiUpdate: true
wpId: 652
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 10 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installer-des-logiciels-sur-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on installe des logiciels sur Ubuntu. Il y a plusieurs méthodes, j’en présentais trois, de la plus simple à la plus compliquée.

Avant la pratique, un peu de théorie. La gestion des logiciels sur Ubuntu n’a rien à voir avec Windows. Sous Windows, on cherche le logiciel sur internet, on télécharge un fichier `.exe` sur un site, on le lance et on clique comme un bourrin sur Suivant. Sous Ubuntu, la plupart des logiciels sont centralisés dans des **dépôts** officiels.

Un dépôt, c’est un serveur qui contient les logiciels prêts à installer (des « paquets »). On installe donc depuis ces dépôts, avec une des applications prévues pour. Ça simplifie beaucoup les choses (on met à jour tous les logiciels d’un coup) et c’est mieux pour la sécurité : les paquets des dépôts officiels sont vérifiés et signés.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=ZNMf0JIK2Uk" class="video-poster" data-youtube="ZNMf0JIK2Uk" data-title="Comment installer un logiciel sur Ubuntu - Tutoriel vidéo" aria-label="Lire la vidéo « Comment installer un logiciel sur Ubuntu - Tutoriel vidéo »"><img src="/images/youtube/ZNMf0JIK2Uk.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=ZNMf0JIK2Uk">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xdz4fa_tutoriel-video-installer-des-logici_tech">Regarder sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Le principe des dépôts n’a pas bougé, mais les outils, si :

- la Logithèque Ubuntu a été remplacée par le **Centre d’applications** (App Center), qu’on trouve dans le dock ;
- Synaptic n’est plus installé par défaut, mais il existe toujours ;
- on tape `apt` plutôt que `apt-get` dans le terminal ;
- en plus des paquets classiques (`.deb`), Ubuntu utilise les **snaps**, des paquets qui embarquent tout ce dont le logiciel a besoin et se mettent à jour tout seuls. Firefox, par exemple, est installé en snap ;
- les liens « apturl » de la documentation, qui lançaient une installation depuis le navigateur, ne marchent plus de façon fiable. Le plus simple est de copier la commande `apt` indiquée à côté.

## Méthode 1 : le Centre d’applications

C’est la méthode la plus simple, idéale pour débuter. On ouvre le Centre d’applications depuis le dock, on cherche un logiciel par son nom ou on parcourt les catégories (si vous cherchez un logiciel de 3D sans connaître de nom, la catégorie graphisme est là pour ça), puis on clique sur Installer. Le Centre d’applications propose des snaps et des paquets `.deb` : quand les deux existent, un menu permet de choisir la source.

## Méthode 2 : le terminal avec apt

C’était la méthode « la plus compliquée » de la vidéo, c’est souvent la plus rapide une fois qu’on connaît le nom du paquet. On ouvre un terminal (Ctrl + Alt + T) :

```bash title="Installer et désinstaller avec apt"
# mettre à jour la liste des logiciels disponibles
sudo apt update
# installer un logiciel
sudo apt install vlc
# chercher un paquet par mot-clé
apt search "lecteur video"
# désinstaller
sudo apt remove vlc
```

Le nom du paquet est en général donné dans la documentation, comme celle d’[ubuntu-fr](https://doc.ubuntu-fr.org/). Pour les snaps, la commande équivalente est `sudo snap install nom_du_logiciel`.

## Méthode 3 : Synaptic

Le gestionnaire de paquets Synaptic permet d’installer tout ce qu’il y a dans les dépôts, avec une interface moins jolie mais plus complète que le Centre d’applications : les logiciels sont classés par catégorie et par dépôt, on coche, on applique. Il ne gère pas les snaps. Pour l’installer :

```bash title="Installer Synaptic"
sudo apt install synaptic
```

On peut aussi s’en servir pour [mettre à jour son système](/mettre-a-jour-ces-logiciels-sur-ubuntu/), c’est l’objet d’une autre vidéo.

## Et les logiciels qui ne sont pas dans les dépôts ?

Certains éditeurs fournissent un paquet `.deb` à télécharger sur leur site (Google Chrome, par exemple). Un double-clic l’ouvre dans le Centre d’applications, ou bien `sudo apt install ./fichier.deb` dans le terminal. Comme sous Windows, ne le faites qu’avec des sites de confiance. Il existe aussi Flatpak et son catalogue Flathub, très utilisé par les autres distributions, qu’on peut ajouter à Ubuntu si un logiciel n’existe que là.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
