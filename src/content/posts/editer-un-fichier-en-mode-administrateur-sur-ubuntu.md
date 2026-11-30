---
title: "Éditer un fichier en mode Administrateur sur Ubuntu"
description: "Modifier un fichier système en administrateur sur Ubuntu : nano et sudoedit, admin:// dans Fichiers, et pourquoi gksudo et sudo gedit ont disparu."
date: 2010-07-24T08:13:12Z
updated: 2026-11-30T08:49:06Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/editer-un-fichier-en-mode-administrateur-sur-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-editer-un-fichier-en-mode-administrateur-sur-ubuntu-original.html"
aiUpdate: true
wpId: 898
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 24 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-editer-un-fichier-en-mode-administrateur-sur-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on modifie un fichier en mode administrateur sur Ubuntu. Ça sert souvent : la documentation demande régulièrement de modifier des fichiers système, qui sont protégés, et il faut les droits d’administrateur pour y toucher.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=RferofIY9bQ" class="video-poster" data-youtube="RferofIY9bQ" data-title="Comment éditer un fichier en mode administrateur sur Ubuntu - Tutoriel vidéo" aria-label="Lire la vidéo « Comment éditer un fichier en mode administrateur sur Ubuntu - Tutoriel vidéo »"><img src="/images/youtube/RferofIY9bQ.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=RferofIY9bQ">Regarder sur YouTube</a></figcaption></figure>

Dans la vidéo, je montrais trois méthodes : lancer l’éditeur de texte gedit en administrateur avec `gksudo gedit` (Alt + F2), le lancer depuis le terminal avec `sudo gedit /chemin/fichier`, ou utiliser nano directement dans le terminal.

<img src="/wp-content/uploads/2010/07/gksudo-gedit-altf2.jpg" alt="" width="512" height="156" class="aligncenter" srcset="/wp-content/uploads/2010/07/gksudo-gedit-altf2.jpg 512w, /wp-content/uploads/2010/07/gksudo-gedit-altf2-300x91.jpg 300w" sizes="(max-width: 512px) 100vw, 512px" loading="lazy" decoding="async">

## Ce qui a changé depuis la vidéo

- `gksudo` a été retiré d’Ubuntu en 2018, la première méthode ne fonctionne plus ;
- `sudo gedit` ne marche plus non plus : Ubuntu utilise Wayland pour l’affichage, qui refuse par sécurité les applications graphiques lancées en root. Et lancer une application graphique entière en administrateur était déjà déconseillé à l’époque ;
- l’éditeur de texte par défaut n’est plus gedit, mais l’« Éditeur de texte » de GNOME ;
- la méthode avec nano dans le terminal, elle, marche toujours, et il existe maintenant deux autres façons propres de faire.

## Méthode 1 : nano dans le terminal

C’était la méthode « la plus compliquée » de la vidéo, c’est maintenant la plus fiable. On ouvre un terminal (Ctrl + Alt + T) et on tape :

```bash title="Modifier un fichier avec nano"
sudo nano /etc/default/grub
```

Quelques explications :

1. `sudo` exécute la commande en administrateur ;
2. `nano` est un éditeur de texte qui fonctionne directement dans le terminal ;
3. `/etc/default/grub` est le chemin du fichier à modifier. Il est en général donné dans la documentation, il suffit de le copier-coller ;
4. le terminal demande votre mot de passe. Quand vous le tapez, rien ne s’affiche, c’est normal (c’est une sécurité).

<img src="/wp-content/uploads/2010/07/gedit-nano.jpg" alt="" width="560" height="424" class="aligncenter" srcset="/wp-content/uploads/2010/07/gedit-nano.jpg 565w, /wp-content/uploads/2010/07/gedit-nano-300x227.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">_(nano qui modifie le fichier /etc/default/grub)_

Ça fait peur au début, mais on comprend vite. On se déplace avec les flèches du clavier, et les raccourcis sont rappelés en bas de l’écran : le `^` veut dire la touche Ctrl. Les deux à retenir : **Ctrl + O** puis Entrée pour enregistrer, **Ctrl + X** pour quitter. Si vous préférez vi, il y a [un tuto pour ça](/apprendre-a-utiliser-lediteur-vi/).

## Méthode 2 : sudoedit

`sudoedit` (ou `sudo -e`) est la méthode recommandée par les administrateurs. Il copie le fichier, vous le fait modifier avec votre éditeur en tant qu’utilisateur normal, puis remet la copie à sa place avec les droits d’administrateur. L’éditeur ne tourne donc jamais en root :

```bash title="Modifier un fichier avec sudoedit"
sudoedit /etc/default/grub
# choisir l'éditeur, par exemple nano
EDITOR=nano sudoedit /etc/default/grub
```

## Méthode 3 : graphiquement, avec admin://

Si vous préférez une interface graphique, le gestionnaire de fichiers d’Ubuntu sait ouvrir des fichiers en administrateur sans lancer toute l’application en root. Dans Fichiers, appuyez sur **Ctrl + L** et tapez l’adresse précédée de `admin://` :

```bash title="Adresse à taper dans Fichiers"
admin:///etc/default/
```

Votre mot de passe est demandé, puis vous pouvez ouvrir le fichier avec l’éditeur de texte et l’enregistrer normalement. C’est l’équivalent moderne de la première méthode de la vidéo, avec la même mise en garde qu’à l’époque : en administrateur, on peut casser son système en deux clics. Ne modifiez que les fichiers indiqués par une documentation sérieuse, et faites une copie avant (`sudo cp /etc/default/grub /etc/default/grub.bak`).

<img src="/wp-content/uploads/2010/07/gedit-grub.jpg" alt="" width="560" height="331" class="aligncenter" srcset="/wp-content/uploads/2010/07/gedit-grub.jpg 566w, /wp-content/uploads/2010/07/gedit-grub-300x177.jpg 300w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async">_(gedit qui modifie le fichier /etc/default/grub, en 2010)_

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
