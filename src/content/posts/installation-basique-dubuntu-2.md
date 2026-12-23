---
title: "Installation basique d'Ubuntu"
seoTitle: "Installer Ubuntu sur un PC : installation pas à pas"
description: "Installer Ubuntu sur un ordinateur vierge ou en remplaçant Windows : clé USB, démarrage, installateur, chiffrement du disque et partitions. Version 2026."
date: 2010-07-11T17:19:06Z
updated: 2026-11-30T08:49:14Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/installation-basique-dubuntu-2.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installation-basique-dubuntu-2-original.html"
aiUpdate: true
wpId: 626
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installation-basique-dubuntu-2-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on installe Ubuntu sur un ordinateur sans système d’exploitation, ou en remplaçant celui qui s’y trouve. C’est l’installation la plus simple. Si vous voulez plutôt [faire cohabiter Windows et Linux](/installer-ubuntu-tout-en-conservant-windows-dual-boot/), il y a une vidéo pour ça.

<figure class="video video-external"><a href="https://www.youtube.com/watch?v=ESk6oW9Thsc" class="video-poster video-poster-empty"><span class="video-play" aria-hidden="true"></span><span class="video-poster-label">Regarder la vidéo sur YouTube</span></a><figcaption><a href="https://www.youtube.com/watch?v=ESk6oW9Thsc">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xdz3u1_tutoriel-video-installation-basique_tech">Regarder sur Dailymotion</a></figcaption></figure>

Dans la vidéo, il fallait un CD d’installation (voir [graver une image ISO](/comment-graver-une-image-iso/)), changer l’ordre de démarrage dans le BIOS, puis partitionner le disque à la main : une racine `/` d’une dizaine de Go en ext4, une partition `swap` de 2 à 4 Go et une partition `/home` pour les documents.

## Ce qui a changé depuis la vidéo

- on installe depuis une **clé USB** d’au moins 8 Go, plus depuis un CD (voir [le tuto sur les clés USB](/installer-linux-sur-une-cle-usb/)) ;
- le BIOS a été remplacé par l’**UEFI**, qui a un menu de démarrage accessible par une touche, sans avoir à changer l’ordre de démarrage ;
- l’installateur d’Ubuntu a été refait : il crée tout seul les partitions nécessaires, y compris la petite partition EFI qu’exige l’UEFI ;
- la partition `swap` est remplacée par un fichier d’échange, créé automatiquement ;
- l’installateur propose de **chiffrer le disque**, ce qui protège vos données si l’ordinateur est perdu ou volé ;
- prévoyez au moins 25 Go de disque pour Ubuntu, la « dizaine de Go » de la vidéo ne suffit plus.

## L’installation, version 2026

1. **démarrez sur la clé** : branchez-la, allumez l’ordinateur et appuyez sur la touche du menu de démarrage (souvent F12, F11, F8 ou Échap, selon la marque), puis choisissez la clé. Comme je le disais déjà, sur un ordinateur vierge c’est souvent inutile : ne trouvant rien sur le disque, il démarre tout seul sur la clé ;
2. **choisissez la langue**, puis « Essayer Ubuntu » ou « Installer Ubuntu ». La différence est la même qu’à l’époque : en mode essai, vous découvrez Ubuntu sans rien modifier, et l’installateur reste disponible sur le bureau ;
3. l’installateur demande ensuite le clavier, le réseau (pour télécharger les mises à jour pendant l’installation), puis le type d’installation. L’installation par défaut contient l’essentiel, l’installation « étendue » ajoute la bureautique et d’autres logiciels. Cochez l’option pour installer les **pilotes et codecs tiers** : elle installe d’un coup les pilotes de carte graphique ou de wifi et la lecture de certains formats multimédias ;
4. pour le disque, choisissez **« Effacer le disque et installer Ubuntu »**. Dans les options avancées, vous pouvez activer le chiffrement : il faudra taper une phrase de passe à chaque démarrage, ne la perdez pas, sans elle vos données sont irrécupérables ;
5. créez votre compte, choisissez le fuseau horaire, et laissez l’installation se terminer. Redémarrez, retirez la clé quand on vous le demande, et c’est fini.

## Et la partition /home ?

Dans la vidéo, je déconseillais l’installation sur le disque entier, pour mettre les documents sur une partition `/home` séparée : si le système plante, on réinstalle sans toucher aux documents. L’idée reste valable, et l’« Installation manuelle » de l’installateur permet toujours de le faire. Mais elle protège surtout contre une réinstallation, pas contre une panne de disque ou une fausse manipulation. Une vraie sauvegarde de vos documents, sur un disque externe ou dans le cloud, vous protégera bien mieux. Ubuntu fournit pour ça l’outil « Sauvegardes » (Déjà Dup).

Bonne chance !

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
