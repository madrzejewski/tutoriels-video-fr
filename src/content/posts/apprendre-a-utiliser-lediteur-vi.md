---
title: "Apprendre à utiliser l'éditeur vi (et Vim)"
seoTitle: "Éditeur vi et Vim : commandes de base et quitter vi"
description: "Les commandes de base de vi et Vim pour éditer un fichier sur un serveur : modes, déplacements, copier-coller, recherche, enregistrer et quitter vi."
date: 2011-08-13T08:28:13Z
updated: 2026-11-30T08:48:59Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/08/vim.jpg","width":1140,"height":300,"alt":"VI linux apprendre"}
archive: "/wp-content/uploads/2026/11/archive-apprendre-a-utiliser-lediteur-vi-original.html"
aiUpdate: true
wpId: 1477
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 13 août 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-apprendre-a-utiliser-lediteur-vi-original.html">télécharger l’article original</a>.</p></aside>

<img src="/wp-content/uploads/2011/08/vim_logo_editeur-150x150.png" alt="" width="150" height="150" class="alignleft" srcset="/wp-content/uploads/2011/08/vim_logo_editeur-150x150.png 150w, /wp-content/uploads/2011/08/vim_logo_editeur-300x300.png 300w, /wp-content/uploads/2011/08/vim_logo_editeur.png 400w" sizes="(max-width: 150px) 100vw, 150px" loading="lazy" decoding="async">\
Quand on administre un serveur ou qu’on fait de la maintenance sur un système Unix, il n’y a en général pas d’interface graphique. On se débrouille en ligne de commande, et c’est très bien comme ça une fois qu’on sait s’en servir un minimum (voir mes [tutoriels sur les lignes de commandes](/decouverte-de-la-console-sous-ubuntu/) pour démarrer).

Pour **créer ou modifier des fichiers** en console, il faut donc un éditeur qui tourne dans le terminal. vi en fait partie, et il vaut le coup d’être appris pour une raison simple : on le trouve à peu près partout, y compris sur une machine de secours où rien d’autre n’est installé. Sa logique est déroutante au début, parce qu’on ne tape pas directement du texte : on passe d’un mode à l’autre. Une fois ce principe compris, le reste suit.

La vidéo montre les **principes de base**. Elle va assez vite et ne couvre pas tout, vi est tellement riche que ce serait impossible.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=UIUg2Ktwccw" class="video-poster" data-youtube="UIUg2Ktwccw" data-title="Tutoriel vidéo : Apprendre à utiliser l’éditeur de texte VI sous Unix" aria-label="Lire la vidéo « Tutoriel vidéo : Apprendre à utiliser l’éditeur de texte VI sous Unix »"><img src="/images/youtube/UIUg2Ktwccw.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=UIUg2Ktwccw">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xkcnbj_tutoriel-video-l-editeur-de-texte-vi-sous-linux_tech">Voir sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Les commandes de vi n’ont pas bougé depuis 2011, tout ce que montre la vidéo marche encore. Quelques précisions quand même :

- sur Debian et Ubuntu, la commande `vi` lance en fait Vim. Sur une installation minimale c’est `vim-tiny`, une version réduite sans coloration syntaxique. Pour avoir le Vim complet : `apt install vim` ;
- copier `/etc/vim/vimrc` dans son dossier perso, comme je le faisais à l’époque, n’est plus une bonne idée. Depuis Vim 8, un fichier de réglages par défaut (`defaults.vim`) active déjà pas mal de choses, et il est désactivé dès qu’on crée un `~/.vimrc`. On verra plus bas comment le garder ;
- l’éditeur par défaut de Debian est nano, plus simple pour débuter. Rien ne vous empêche de l’utiliser, mais vi reste celui qu’on est sûr de trouver.

Pour s’entraîner, Vim est livré avec un tutoriel interactif d’une demi-heure. Tapez simplement `vimtutor` dans un terminal (il existe en français si votre système est en français).

## Le résumé des commandes

Voici les commandes de base vues dans la vidéo, plus quelques-unes qui servent tout le temps. Ça vaut le coup de les recopier sur une feuille pour les avoir sous la main. Toutes se tapent en mode commande (appuyez sur Échap si vous avez un doute).

### Déplacement

<a href="/wp-content/uploads/2011/08/tutoriel_editeur_vi_deplacement.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/08/tutoriel_editeur_vi_deplacement-150x150.png" alt="" width="150" height="150" class="alignright" srcset="/wp-content/uploads/2011/08/tutoriel_editeur_vi_deplacement-150x150.png 150w, /wp-content/uploads/2011/08/tutoriel_editeur_vi_deplacement.png 200w" sizes="(max-width: 150px) 100vw, 150px" loading="lazy" decoding="async"></a>

- **h** : à gauche (comme la flèche gauche)
- **j** : en bas (flèche bas)
- **k** : en haut (flèche haut)
- **l** : à droite (flèche droite)
- **0** : début de la ligne
- **$** : fin de la ligne
- **w** : mot suivant (w comme word), **b** pour revenir au mot précédent
- **G** : dernière ligne du fichier
- **gg** : première ligne du fichier
- **42G** : aller à la ligne 42

Avec Vim, les flèches du clavier fonctionnent aussi. Les touches h, j, k, l deviennent pratiques quand on a pris l’habitude, parce qu’on ne lâche plus le clavier.

### Modes

- **i** : mode insertion, avant le caractère sous le curseur
- **a** : mode insertion, après le caractère sous le curseur
- **o** : ouvre une nouvelle ligne sous la ligne courante et passe en insertion
- **r** : remplace une seule lettre
- **v** : mode visuel, pour sélectionner du texte avant de le copier ou de le couper
- **Échap** : retour au mode commande

### Couper, copier, coller, effacer

- **x** ou **Suppr** : efface une lettre (**4x** en efface 4)
- **dd** : coupe la ligne (**2dd** pour couper 2 lignes)
- **dw** : coupe un mot
- **d0** : coupe du curseur jusqu’au début de la ligne
- **d$** : coupe du curseur jusqu’à la fin de la ligne
- **yy** : copie la ligne
- **p** : colle ce qu’on a coupé ou copié (avec dd, dw, d0, d$, yy, etc.)
- **u** : annule la dernière modification, **Ctrl + r** pour la refaire

### Recherche et remplacement

- **/mot** : cherche « mot » dans le fichier
- **n** : occurrence suivante, **N** pour la précédente
- **:s/ancien/nouveau** : remplace la première occurrence de « ancien » sur la ligne courante
- **:s/ancien/nouveau/g** : pareil, mais pour toutes les occurrences de la ligne
- **:%s/ancien/nouveau/g** : remplace dans tout le fichier
- **:%s/ancien/nouveau/gc** : pareil, en demandant confirmation à chaque fois

### Enregistrer et quitter

- **:w** : enregistre sans quitter
- **:wq** (ou **😡**) : enregistre et quitte
- **:q** : quitte, si le fichier est déjà enregistré
- **:q!** : quitte sans enregistrer les modifications

Si vous modifiez un fichier système sans être root, Vim refusera d’enregistrer. Plutôt que de tout perdre avec `:q!`, ouvrez directement le fichier avec `sudoedit /etc/fichier` (ou `sudo vi /etc/fichier`) la fois suivante.

## Paramétrer Vim

Les réglages perso vont dans `~/.vimrc`. Comme ce fichier désactive les réglages par défaut de Vim, on commence par les recharger, puis on ajoute ce qu’on veut par-dessus :

```bash title="~/.vimrc"
" garder les réglages par défaut de Vim
unlet! skip_defaults_vim
source $VIMRUNTIME/defaults.vim

" coloration syntaxique
syntax on
" couleurs lisibles sur un terminal à fond sombre
set background=dark
" numéros de ligne
set number
```

Les lignes qui commencent par un guillemet sont des commentaires. La coloration syntaxique demande le paquet `vim` complet, `vim-tiny` l’ignore.

Dans la vidéo, j’activais aussi la souris avec `set mouse=a`. Les réglages par défaut de Vim l’activent maintenant tout seuls quand le terminal le permet. C’est pratique pour placer le curseur ou faire défiler, mais ça empêche de sélectionner du texte à la souris pour le copier dans un autre programme. Si ça vous gêne, ajoutez `set mouse=` à la fin du fichier, ou maintenez la touche Maj pendant la sélection.

Voilà pour les bases. Si vous voulez aller plus loin, `vimtutor` puis l’aide intégrée (`:help`) couvrent à peu près tout.

_(Image à la une : écran d’accueil de Vim édité par mes soins)_
