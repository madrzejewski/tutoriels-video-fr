---
title: "Lancer Ubuntu en même temps que Windows (VirtualBox)"
description: "Découvrir Ubuntu sans rien installer en dur : VirtualBox 7 sous Windows, installation automatique, instantanés, additions invité et dossiers partagés."
date: 2010-07-11T15:27:04Z
updated: 2026-11-30T08:49:15Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/07/virtualbox.jpg","width":1140,"height":260,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-lancer-ubuntu-en-meme-temps-que-windows-virtualbox-original.html"
aiUpdate: true
wpId: 621
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-lancer-ubuntu-en-meme-temps-que-windows-virtualbox-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on lance Ubuntu en même temps que Windows avec un logiciel, VirtualBox, grâce à la virtualisation. Pour faire simple, la virtualisation permet de faire fonctionner plusieurs systèmes d’exploitation en même temps sur un seul ordinateur. Ils tournent indépendamment les uns des autres, comme s’il y avait plusieurs machines, d’où le nom de « machine virtuelle ». C’est la version très simplifiée, les puristes ne seront pas d’accord, mais ça devient vite compliqué ces histoires.

Avec VirtualBox, on lance donc Ubuntu comme un simple programme, dans une fenêtre. C’est très pratique pour découvrir Ubuntu sans faire d’installation, de peur de « tout casser ». Et ça marche avec à peu près n’importe quel système, pas seulement Ubuntu.

J’aime beaucoup VirtualBox. À l’époque, j’avais par exemple une machine virtuelle avec Windows XP pour lancer des programmes Windows sous Linux (Photoshop…). Il a plusieurs options pratiques, toujours là aujourd’hui :

- **les instantanés** : on enregistre l’état d’une machine à un instant T, et on peut y revenir. Par exemple, on fait une installation propre, on prend un instantané, et si un jour le système plante ou attrape un virus, on revient à cet état ;
- **les dossiers partagés** : pour échanger des fichiers entre l’ordinateur et la machine virtuelle, qui sont indépendants par défaut ;
- **l’enregistrement de l’état** : à ne pas confondre avec les instantanés. En fermant la machine virtuelle, on enregistre son état actuel, et on la retrouve telle quelle au prochain démarrage ;
- **le mode intégré** (« seamless » en anglais) : les fenêtres des applications de la machine virtuelle s’affichent directement sur le bureau de l’ordinateur, comme si elles y étaient lancées.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=sTtgvs3gupA" class="video-poster" data-youtube="sTtgvs3gupA" data-title="Lancer Windows et Ubuntu en même temps grâce à virtualbox - Tutoriel vidéo" aria-label="Lire la vidéo « Lancer Windows et Ubuntu en même temps grâce à virtualbox - Tutoriel vidéo »"><img src="/images/youtube/sTtgvs3gupA.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=sTtgvs3gupA">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xdzdbe_tutoriel-video-lancer-ubuntu-en-mem_tech">Regarder sur Dailymotion</a></figcaption></figure>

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

Avec les additions installées, le presse-papiers partagé s’active dans le menu **Périphériques** > **Presse-papiers partagé** (choisissez « Bidirectionnel »), et le glisser-déposer juste en dessous. En 2010 je ne comprenais pas pourquoi on pouvait copier du texte mais pas des fichiers : le glisser-déposer de fichiers est arrivé depuis. Le mode intégré s’active avec la touche hôte (Ctrl droit par défaut) + L.

Le reste des tutoriels est sur [la page d’accueil du site](/). Bonne chance !

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
