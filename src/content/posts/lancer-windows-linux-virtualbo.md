---
title: "Lancer Windows en même temps que Linux avec VirtualBox"
description: "Faire tourner Windows 10 ou 11 dans une fenêtre sous Linux avec VirtualBox 7 : installation sur Ubuntu, TPM et Secure Boot, additions invité et partage."
date: 2009-06-12T16:14:29Z
updated: 2026-11-30T09:01:46Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/lancer-windows-linux-virtualbo.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-lancer-windows-linux-virtualbo-original.html"
aiUpdate: true
wpId: 10
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 12 juin 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-lancer-windows-linux-virtualbo-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel, on lance deux systèmes d’exploitation en même temps grâce à la virtualisation. Plus précisément, on lance Windows « dans » Linux, dans une fenêtre, avec un logiciel : VirtualBox.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/x9hbot" class="video-poster" aria-label="Regarder la vidéo « Lancer windows en même temps que linux avec virtualbox » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-x9hbot.jpg" alt="Miniature de la vidéo « Lancer windows en même temps que linux avec virtualbox »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-x9hbot.jpg 960w, /wp-content/uploads/2026/11/miniature-video-x9hbot-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-x9hbot-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-x9hbot-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/x9hbot">Voir la vidéo sur Dailymotion</a></figcaption></figure>

À l’époque, la vidéo installait Windows XP (voir l’installation détaillée de Windows XP) dans la version « OSE » de VirtualBox, qu’on installait avec ces commandes :

```bash title="Commandes de la vidéo (2009, obsolètes)"
sudo apt-get install linux-headers-generic
sudo apt-get install build-essential
sudo apt-get install virtualbox-ose
```

## Ce qui a changé depuis la vidéo

VirtualBox existe toujours, il est gratuit et open source, et le principe n’a pas bougé. On en est à la version 7, et plusieurs détails ont changé :

- il n’y a plus de version « OSE » à part : le paquet s’appelle simplement `virtualbox` dans les dépôts d’Ubuntu, et Oracle fournit aussi ses propres paquets sur [virtualbox.org](https://www.virtualbox.org/) pour Windows, macOS et Linux ;
- l’assistant de création propose une **installation automatique** : on donne l’image ISO, un nom d’utilisateur et un mot de passe, et VirtualBox installe le système (et les additions invité) tout seul ;
- plus besoin d’appuyer sur F12 pour démarrer sur le CD : la machine virtuelle démarre directement sur l’image ISO montée dans son lecteur ;
- les additions invité gèrent le presse-papiers partagé et, avec quelques limites selon les systèmes, le glisser-déposer de fichiers ;
- VirtualBox 7 sait émuler une puce TPM 2.0 et le Secure Boot, ce que demande Windows 11 ;
- sur les Mac récents (puces Apple), VirtualBox ne fait tourner que des systèmes pour processeurs ARM, pas un Windows ou un Ubuntu classique pour PC.

Il faut aussi que la virtualisation matérielle soit activée dans les réglages du firmware (UEFI ou BIOS) du PC : l’option s’appelle Intel VT-x ou AMD-V (parfois « SVM »). Sans elle, les systèmes 64 bits ne démarrent pas dans VirtualBox.

## Installer VirtualBox sur Ubuntu

Le plus simple, c’est le paquet des dépôts d’Ubuntu :

```bash title="Installer VirtualBox"
sudo apt install virtualbox
# pour pouvoir utiliser les périphériques USB dans les machines virtuelles
sudo usermod -aG vboxusers $USER
```

Si le Secure Boot est activé sur votre PC, l’installation vous demande de choisir un mot de passe : au redémarrage suivant, un écran bleu (MOK Manager) vous demande de valider la clé qui signe les modules de VirtualBox. Choisissez « Enroll MOK » et tapez ce mot de passe, sinon VirtualBox ne pourra pas démarrer de machine virtuelle. Pour avoir la toute dernière version, Oracle propose ses propres paquets sur [virtualbox.org](https://www.virtualbox.org/).

## Installer Windows dans la machine virtuelle

1. téléchargez l’image ISO de Windows sur le site de Microsoft. Il vous faudra une licence pour l’activer ;
2. dans VirtualBox, cliquez sur **Nouvelle**, donnez un nom, choisissez l’image ISO. VirtualBox reconnaît Windows 11 et active tout seul l’EFI, le Secure Boot et la puce TPM 2.0 qu’il réclame ;
3. donnez au moins 4 Go de mémoire (8 Go si vous pouvez), 2 processeurs et 64 Go de disque, ce que demande Windows 11 ;
4. l’installation automatique de VirtualBox peut faire le reste, ou vous suivez l’installateur de Windows à la main ;
5. dans Windows, installez les additions invité depuis le menu **Périphériques** > **Insérer l’image CD des Additions invité**, puis lancez `VBoxWindowsAdditions.exe` depuis le lecteur CD et redémarrez.

N’oubliez pas de redémarrer la machine virtuelle après certaines modifications (dossier partagé, carte son), comme je le disais déjà dans la vidéo. Pour partager un dossier, la section **Dossiers partagés** de la configuration de la machine fonctionne comme avant, le dossier apparaît dans l’Explorateur de Windows sous **Réseau**.

Un mot sur Windows XP, qu’on voit dans la vidéo : il n’a plus de mises à jour de sécurité depuis 2014. Si vous en avez encore besoin pour un vieux logiciel, gardez la machine virtuelle sans accès à internet.

## D’autres outils

Sous Linux, VirtualBox n’est plus le seul choix. **GNOME Boxes** (`sudo apt install gnome-boxes`) est très simple à prendre en main, et **virt-manager** (`sudo apt install virt-manager`) donne accès à KVM, la virtualisation intégrée au noyau Linux, plus performante. Pour un usage occasionnel, VirtualBox reste le plus facile à suivre avec ce tuto.

Quelques liens :

- la [documentation d’ubuntu-fr sur VirtualBox](https://doc.ubuntu-fr.org/virtualbox "doc ubuntu").
