---
title: "Découverte de la console sous Ubuntu"
description: "Les bases de la console sous Ubuntu et Linux : arborescence, chemins relatifs et absolus, types de fichiers, droits et manuel, avec ce qui a changé depuis 2010."
date: 2010-12-29T16:24:54Z
updated: 2026-11-30T08:49:03Z
categories: ["ubuntu-tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/12/cli-decouverte.png","width":1140,"height":300,"alt":"Découverte console linux"}
archive: "/wp-content/uploads/2026/11/archive-decouverte-de-la-console-sous-ubuntu-original.html"
aiUpdate: true
wpId: 1180
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 29 décembre 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-decouverte-de-la-console-sous-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Toujours dans la [série de tutoriels consacrée à Ubuntu](/guide-videos-dubuntu-pour-les-debutants/), on s’intéresse à la **console**. Au départ, je voulais faire une seule vidéo pour donner les bases. Je me suis vite rendu compte que ça ne suffirait pas, d’autant que j’apprenais plein de choses en DUT informatique à ce moment-là. J’ai donc découpé ça en plusieurs vidéos sur la console d’Ubuntu et des systèmes Unix en général.

Cette première vidéo ne montre pas encore de commandes. C’est une introduction aux **notions de base** qui servent à les comprendre ensuite : l’organisation des fichiers, les **chemins relatifs et absolus**, les **types de fichiers**, les **droits** et l’**utilisation du manuel**. Si tout ça vous parle déjà, passez directement aux [commandes indispensables](/quelques-commandes-indispensables-sur-unix/).

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=Fd5m9RAcZ80" class="video-poster" data-youtube="Fd5m9RAcZ80" data-title="Tutoriel vidéo : Quelques généralités sur les lignes de commande Linux" aria-label="Lire la vidéo « Tutoriel vidéo : Quelques généralités sur les lignes de commande Linux »"><img src="/images/youtube/Fd5m9RAcZ80.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=Fd5m9RAcZ80">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xgbgwq_tutoriel-video-quelques-generalites-sur-unix-ubuntu_tech">Regarder sur Dailymotion</a></figcaption></figure>

À l’époque, je n’avais pas fait de résumé écrit, puisque la présentation servait à ça (d’après OpenOffice, j’avais passé 10 heures dessus…). Elle est toujours téléchargeable. Si vous voyez des décalages dans le texte ou les images avec le format ODP, prenez le PDF, c’est un problème de versions ou de polices.

- [Télécharger le PDF](/tutoriel/console/console_intro.pdf)
- [Télécharger la source (ODP)](/tutoriel/console/console_intro.odp)

Vous pouvez la redistribuer et la modifier. Pour la mise à jour, voici quand même un résumé écrit des notions de la vidéo.

## Ce qui a changé depuis la vidéo

Les notions de base de la vidéo n’ont pas bougé, c’est ce qui fait la force d’Unix. Autour, quelques détails ont changé :

- Ubuntu utilise aujourd’hui le bureau GNOME (Unity a été abandonné). Le terminal s’ouvre toujours avec **Ctrl + Alt + T**, ou en cherchant « Terminal » dans la liste des applications. Depuis Ubuntu 25.10, l’application Terminal est Ptyxis, qui remplace GNOME Terminal ;
- les dossiers `/bin`, `/sbin` et `/lib` ne sont plus que des liens vers leurs équivalents dans `/usr`. Ça ne change rien à l’utilisation, les commandes se trouvent au même endroit qu’avant ;
- on n’utilise plus le compte root directement : `sudo` devant une commande l’exécute avec les droits d’administrateur.

## Le terminal et le shell

Le terminal, c’est la fenêtre. Ce qui interprète ce que vous tapez dedans s’appelle le **shell**, et sur Ubuntu c’est **bash**. L’invite de commande ressemble à ça :

```bash title="L'invite de commande"
alexis@portable:~$
```

On y lit le nom de l’utilisateur, le nom de la machine, le dossier courant (`~` désigne votre dossier personnel), puis `$` pour un utilisateur normal ou `#` pour root. Deux réflexes à prendre tout de suite : la touche **Tab** complète les noms de commandes et de fichiers (deux fois Tab affiche les possibilités), et les flèches haut et bas parcourent l’historique des commandes déjà tapées.

## L’arborescence

Sous Unix, il n’y a pas de lettre de lecteur comme `C:`. Tout part d’une racine unique, `/`, et les disques, clés USB et partages réseau viennent se greffer dans cette arborescence. Quelques dossiers à connaître :

- `/home` : les dossiers personnels des utilisateurs (`/home/alexis`, par exemple) ;
- `/etc` : les fichiers de configuration du système et des logiciels ;
- `/usr` : les programmes et leurs fichiers ;
- `/var` : les données qui changent, comme les logs dans `/var/log` ;
- `/tmp` : les fichiers temporaires ;
- `/media` et `/mnt` : les points de montage des clés USB, disques externes, etc.

## Chemins absolus et relatifs

Un chemin **absolu** part de la racine et commence donc par `/` : `/home/alexis/Documents/notes.txt` désigne toujours le même fichier, quel que soit le dossier courant. Un chemin **relatif** part du dossier courant : si vous êtes dans `/home/alexis`, `Documents/notes.txt` désigne le même fichier. Trois raccourcis reviennent sans arrêt :

- `.` : le dossier courant ;
- `..` : le dossier parent ;
- `~` : votre dossier personnel.

Les noms de fichiers sont sensibles à la casse : `Notes.txt` et `notes.txt` sont deux fichiers différents. Et un fichier dont le nom commence par un point (`.bashrc`, par exemple) est caché.

## Types de fichiers et droits

Sous Unix, tout est fichier : les dossiers, les périphériques, même certains canaux de communication entre programmes. La commande `ls -l` affiche le type et les droits de chaque fichier :

```bash title="Exemple de ls -l"
$ ls -l
drwxr-xr-x 2 alexis alexis 4096 nov. 30 10:12 Documents
-rw-r--r-- 1 alexis alexis  220 nov. 30 10:15 notes.txt
lrwxrwxrwx 1 alexis alexis   19 nov. 30 10:16 raccourci -> Documents/notes.txt
```

Le premier caractère donne le type : `-` pour un fichier normal, `d` pour un dossier (directory), `l` pour un lien symbolique. Les neuf suivants sont les droits, par groupes de trois : ceux du propriétaire, ceux du groupe, ceux de tous les autres. Dans chaque groupe, `r` autorise la lecture, `w` l’écriture, `x` l’exécution (ou, pour un dossier, le droit d’y entrer). Viennent ensuite le propriétaire et le groupe du fichier. Les commandes pour changer tout ça sont dans [la vidéo suivante](/quelques-commandes-indispensables-sur-unix/).

## Le manuel

Chaque commande a sa page de manuel, avec toutes ses options. On y accède avec `man`, on navigue avec les flèches, on cherche un mot avec `/` et on quitte avec `q` :

```bash title="Lire le manuel d'une commande"
man ls
# la plupart des commandes affichent aussi un résumé de leurs options
ls --help
```

Sur Ubuntu, une partie des pages existe en français si le paquet `manpages-fr` est installé. Et quand le manuel est trop touffu, chercher « nom de la commande + exemple » donne en général ce qu’il faut.

Et si la console vous plaît au point d’en faire votre métier, j’ai raconté comment j’ai [passé la certification LFCS d’administrateur système Linux](https://madrzejewski.com/articles/certification-lfcs-linux-foundation/), un examen pratique surveillé à distance.
