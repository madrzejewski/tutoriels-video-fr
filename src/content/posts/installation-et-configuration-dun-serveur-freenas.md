---
title: "Installation et configuration d'un serveur FreeNAS (TrueNAS)"
seoTitle: "FreeNAS (TrueNAS) : installer un serveur NAS"
description: "FreeNAS est devenu TrueNAS : transformer un PC en serveur de fichiers en 2026, avec XigmaNAS ou OpenMediaVault pour les machines plus modestes."
date: 2009-11-02T19:32:58Z
updated: 2026-11-30T09:01:40Z
categories: ["autrestuto","tutoriel-video"]
image: {"src":"/images/une/installation-et-configuration-dun-serveur-freenas.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-freenas-original.zip"
aiUpdate: true
wpId: 218
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 2 novembre 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-freenas-original.zip">télécharger l’article original</a>.</p></aside>

Ce tutoriel répondait à une demande d’un lecteur dans les commentaires, et il m’avait fait découvrir un système bien pratique : FreeNAS. Voici comment Framasoft le présentait à l’époque :

> FreeNAS est un LiveCD (installable sur clé USB ou sur disque dur) transformant un simple ordinateur personnel (PC) en serveur de fichiers réseaux (équivalent d’un disque dur Ethernet).\
> FreeNAS, basé sur FreeBSD 6.2, est une solution logicielle permettant de partager vos disques durs (PATA, SATA, SCSI, Firewire, USB externe, RAID matériel) sur le réseau en utilisant les protocoles les plus courants (Microsoft CIFS, FTP, AFP, NFS, SSH, RSYNC, UNISON, UPnP )\
> Les besoins matériels de FreeNAS sont assez limités : il ne nécessite que 96 Mo de mémoire vive pour fonctionner, vous pouvez donc facilement reconvertir des vieux PC en serveur de fichiers. FreeNAS utilise le système de fichiers très stable de FreeBSD (Unix File System (UFS)) mais permet aussi d’utiliser des disques FAT32, ext2 et NTFS. L’interface est multilingue, et un manuel utilisateur ainsi qu’un forum d’aide existent en français.\
> Source :Merci framasoft pour cette petite présentation

Dans la vidéo, on s’intéresse surtout à la gestion des disques, avec la mise en place d’un RAID 1 (deux disques qui contiennent la même chose, pour ne rien perdre si l’un lâche). Je montre aussi les services que j’avais identifiés : un serveur FTP, un serveur web, un serveur UPnP (déjà le troisième tuto sur le sujet…), le partage Windows (CIFS/SMB) et un client BitTorrent.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xb0hbt" class="video-poster" aria-label="Regarder la vidéo « Installation et connfiguration d&#x27;un serveur FreeNas (Raid1) » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xb0hbt.jpg" alt="Miniature de la vidéo « Installation et connfiguration d&#x27;un serveur FreeNas (Raid1) »" width="640" height="400" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xb0hbt.jpg 1152w, /wp-content/uploads/2026/11/miniature-video-xb0hbt-300x188.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xb0hbt-560x350.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xb0hbt-768x480.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xb0hbt">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Pas mal de choses, à commencer par le nom :

- la version de la vidéo, FreeNAS 0.7, a continué sa route sous le nom de NAS4Free, devenu **XigmaNAS** en 2018. Il est toujours basé sur FreeBSD et reste le plus proche de ce que montre la vidéo ;
- à partir de la version 8, FreeNAS a été entièrement réécrit, avec le système de fichiers ZFS. Ce FreeNAS-là a été renommé **TrueNAS** en 2020. La version basée sur FreeBSD (TrueNAS CORE) n’évolue plus, et TrueNAS repose maintenant sur Linux (Debian) ;
- les 96 Mo de RAM, c’est fini : la documentation de TrueNAS demande au minimum 8 Go de mémoire, un processeur 64 bits à deux cœurs et un SSD de 16 Go pour le système. Un très vieux PC ne fera pas l’affaire ;
- le RAID 1 se fait avec un « miroir » ZFS, qui vérifie en plus l’intégrité des données (il repère et corrige les fichiers abîmés, ce qu’un RAID classique ne fait pas) ;
- les services ont changé de forme : on installe des « applications » (Plex, Jellyfin, Nextcloud, un client BitTorrent…) dans des conteneurs, depuis l’interface web.

## Quel système choisir aujourd’hui ?

- **TrueNAS** (édition Community, gratuite) : le choix le plus complet si la machine a assez de mémoire. ZFS, instantanés, réplication, applications, le tout depuis l’interface web ;
- **XigmaNAS** : l’héritier direct du FreeNAS de la vidéo, plus léger que TrueNAS, avec une interface proche de celle d’origine. Il gère aussi ZFS ;
- **OpenMediaVault** : basé sur Debian, léger, il tourne bien sur une petite machine ou un Raspberry Pi. On ajoute les fonctions par des extensions.

Les trois s’installent sur une clé USB ou un petit SSD, puis tout se passe dans le navigateur, comme dans la vidéo : on crée le volume de disques, on crée les partages, puis on active les services voulus (SMB pour Windows et macOS, NFS pour Linux, etc.).

## Les étapes, version 2026

Avec TrueNAS, le déroulé ressemble à celui de la vidéo :

1. téléchargez l’image ISO sur le site de TrueNAS, copiez-la sur une clé USB (voir [le tuto sur les clés USB](/installer-linux-sur-une-cle-usb/)) et démarrez la machine dessus ;
2. installez le système sur un disque dédié, différent des disques de données ;
3. connectez-vous à l’adresse affichée à l’écran depuis un navigateur ;
4. dans **Stockage**, créez un « pool » avec deux disques en miroir (l’équivalent du RAID 1) ;
5. créez un « dataset » (un dossier du pool, avec ses propres réglages), puis un partage SMB dessus ;
6. créez un utilisateur, donnez-lui les droits sur le partage, et connectez-vous depuis votre ordinateur.

Mon conseil de l’époque tient toujours : activez les services, bidouillez, regardez ce que ça fait. Avec une réserve : un RAID ou un miroir protège contre la panne d’un disque, pas contre une suppression accidentelle ou un rançongiciel. Activez les instantanés (snapshots) et gardez une sauvegarde ailleurs.

Un peu de documentation, parce qu’on est curieux :

- la [documentation de TrueNAS](https://www.truenas.com/docs/) ;
- le site de [XigmaNAS](https://xigmanas.com/) et celui d’[OpenMediaVault](https://www.openmediavault.org/).
