---
title: "Lancer Ubuntu dans Windows avec VirtualBox"
description: "Lancer Ubuntu dans Windows avec VirtualBox 7 : création de la machine, installation automatique, additions invité et dossiers partagés, mis à jour en 2026."
date: 2009-09-13T10:28:42Z
updated: 2026-11-30T09:01:41Z
categories: ["ubuntu","tutoriel-video"]
image: {"src":"/images/une/lancer-ubuntu-dans-windows-avec-virtualbox.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-lancer-ubuntu-dans-windows-avec-virtualbox-original.html"
aiUpdate: true
wpId: 160
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 septembre 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-lancer-ubuntu-dans-windows-avec-virtualbox-original.html">télécharger l’article original</a>.</p></aside>

Encore un tutoriel sur VirtualBox (décidément, je l’aime bien ce logiciel). Cette fois, on installe et on lance Linux dans Windows, grâce à la virtualisation. Une petite définition s’impose :

> En informatique, on tente de définir la virtualisation comme un ensemble de techniques matérielles et/ou logicielles qui permettent de faire fonctionner sur une seule machine plusieurs systèmes d’exploitation et/ou plusieurs applications, séparément les uns des autres, comme s’ils fonctionnaient sur des machines physiques distinctes. (merci [Wikipédia](https://fr.wikipedia.org/wiki/Virtualisation "wikipedia"))

Les avantages sont nombreux : on peut tester Linux sans faire une « vraie » installation, sans toucher à son disque, et la machine virtuelle est isolée du reste de l’ordinateur. C’est l’inverse du tuto précédent, où j’installais [Windows dans Linux](/lancer-windows-linux-virtualbo/).

Petit avertissement sur la vidéo : le son se décale progressivement vers la fin, mais on comprend quand même. J’y ai aussi laissé quelques erreurs volontairement (j’avais la flemme de faire un montage), c’est en faisant des erreurs qu’on apprend.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xagsq2" class="video-poster" aria-label="Regarder la vidéo « Lancer Ubuntu dans Windows avec VirtualBox » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xagsq2.jpg" alt="Miniature de la vidéo « Lancer Ubuntu dans Windows avec VirtualBox »" width="640" height="361" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xagsq2.jpg 1278w, /wp-content/uploads/2026/11/miniature-video-xagsq2-300x169.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xagsq2-560x315.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xagsq2-768x433.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xagsq2">Voir la vidéo sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

VirtualBox existe toujours, il est gratuit et open source, et le principe n’a pas bougé. On en est à la version 7, et plusieurs détails ont changé :

- il n’y a plus de version « OSE » à part : le paquet s’appelle simplement `virtualbox` dans les dépôts d’Ubuntu, et Oracle fournit aussi ses propres paquets sur [virtualbox.org](https://www.virtualbox.org/) pour Windows, macOS et Linux ;
- l’assistant de création propose une **installation automatique** : on donne l’image ISO, un nom d’utilisateur et un mot de passe, et VirtualBox installe le système (et les additions invité) tout seul ;
- plus besoin d’appuyer sur F12 pour démarrer sur le CD : la machine virtuelle démarre directement sur l’image ISO montée dans son lecteur ;
- les additions invité gèrent le presse-papiers partagé et, avec quelques limites selon les systèmes, le glisser-déposer de fichiers ;
- VirtualBox 7 sait émuler une puce TPM 2.0 et le Secure Boot, ce que demande Windows 11 ;
- sur les Mac récents (puces Apple), VirtualBox ne fait tourner que des systèmes pour processeurs ARM, pas un Windows ou un Ubuntu classique pour PC.

Il faut aussi que la virtualisation matérielle soit activée dans les réglages du firmware (UEFI ou BIOS) du PC : l’option s’appelle Intel VT-x ou AMD-V (parfois « SVM »). Sans elle, les systèmes 64 bits ne démarrent pas dans VirtualBox.

## Installer Ubuntu dans une machine virtuelle, version 2026

1. **téléchargez** VirtualBox sur [virtualbox.org](https://www.virtualbox.org/) et installez-le, puis récupérez l’image ISO d’Ubuntu sur [le site d’Ubuntu](https://ubuntu.com/download/desktop) (la dernière version LTS, de préférence) ;
2. cliquez sur **Nouvelle**, donnez un nom à la machine et choisissez l’image ISO. VirtualBox reconnaît Ubuntu et propose l’installation automatique : remplissez le nom d’utilisateur et le mot de passe, ou cochez l’option pour la sauter si vous préférez suivre l’installateur vous-même ;
3. donnez à la machine assez de ressources : 4 Go de mémoire et 2 processeurs au minimum pour un Ubuntu actuel, et un disque virtuel d’au moins 25 Go. Le disque à taille dynamique (il grossit au fur et à mesure) reste le bon choix ;
4. **démarrez la machine**. Avec l’installation automatique, il n’y a plus qu’à attendre. Sinon, suivez l’installateur et choisissez « Effacer le disque et installer Ubuntu » : il s’agit du disque virtuel, vos vrais fichiers ne risquent rien ;
5. une fois Ubuntu installé, retirez l’image ISO du lecteur virtuel (menu **Périphériques** > **Lecteurs optiques**) si VirtualBox ne l’a pas fait.

## Les additions invité

Les additions invité débloquent l’adaptation automatique de la taille de l’écran, le presse-papiers et le glisser-déposer partagés, et les dossiers partagés. Avec l’installation automatique, elles sont déjà là. Sinon, dans la machine virtuelle, installez d’abord de quoi compiler les modules, puis lancez le programme d’installation depuis le menu **Périphériques** > **Insérer l’image CD des Additions invité** :

```bash title="Installer les additions invité dans Ubuntu"
sudo apt install build-essential bzip2
# le CD des additions est monté dans /media/votre_utilisateur/
sudo sh /media/$USER/VBox_GAs_*/VBoxLinuxAdditions.run
sudo reboot
```

## Partager un dossier

Dans la configuration de la machine, section **Dossiers partagés**, ajoutez un dossier de votre vrai ordinateur et cochez **Montage automatique**. Il apparaît dans la machine virtuelle sous `/media/sf_nom_du_partage`. Pour y avoir accès, votre utilisateur doit faire partie du groupe `vboxsf` :

```bash title="Accès aux dossiers partagés"
sudo usermod -aG vboxsf $USER
# déconnectez-vous puis reconnectez-vous (ou redémarrez la machine virtuelle)
```

Les commandes `mount -t vboxsf` de la vidéo marchent toujours, mais le montage automatique évite d’avoir à les retaper à chaque démarrage.

## Et WSL ?

Sur Windows 10 et 11, si vous voulez surtout la ligne de commande de Linux, sans bureau graphique, il y a plus léger que VirtualBox : WSL, le sous-système Windows pour Linux. Dans un terminal PowerShell ouvert en administrateur, `wsl --install` installe Ubuntu, et on retrouve ensuite un terminal Ubuntu dans le menu Démarrer. Pour découvrir le bureau d’Ubuntu, VirtualBox reste plus adapté.

Quelques liens :

- [VirtualBox dans la documentation d’ubuntu-fr](https://doc.ubuntu-fr.org/virtualbox) (utile même sous Windows).
