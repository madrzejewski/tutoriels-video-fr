---
title: "Quelques commandes Unix indispensables"
seoTitle: "Commandes Linux et Unix de base indispensables"
description: "Les commandes de base de la console Linux : se déplacer, lister, lire et manipuler des fichiers, changer les droits avec chmod et chown. Version à jour."
date: 2010-12-29T16:27:57Z
updated: 2026-11-30T08:49:03Z
categories: ["ubuntu-tutoriel-video"]
image: {"src":"/wp-content/uploads/2010/12/cli-indispensables.png","width":1140,"height":300,"alt":"Commandes linux indispensables"}
archive: "/wp-content/uploads/2026/11/archive-quelques-commandes-indispensables-sur-unix-original.html"
aiUpdate: true
wpId: 1204
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 29 décembre 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-quelques-commandes-indispensables-sur-unix-original.html">télécharger l’article original</a>.</p></aside>

Deuxième partie de la série de tutoriels sur les commandes sous Ubuntu (voyez d’abord [quelques généralités](/decouverte-de-la-console-sous-ubuntu/)). On voit les commandes de base : rien de compliqué, mais on s’en sert tout le temps, et les vidéos suivantes reposent dessus.

Au programme : **se déplacer dans les dossiers, lister, ouvrir et manipuler des fichiers**, puis **changer les droits**, le tout en console. C’est d’ailleurs avec ces commandes qu’on administre un ordinateur à distance, par SSH par exemple.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=Mzc7XS1LjrQ" class="video-poster" data-youtube="Mzc7XS1LjrQ" data-title="Tutoriel vidéo : Apprendre les lignes de commandes Unix" aria-label="Lire la vidéo « Tutoriel vidéo : Apprendre les lignes de commandes Unix »"><img src="/images/youtube/Mzc7XS1LjrQ.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=Mzc7XS1LjrQ">Regarder sur YouTube</a> · <a href="https://www.dailymotion.com/video/xgbh8j_tutoriel-video-quelques-commandes-unix-indispensables_tech">Regarder sur Dailymotion</a></figcaption></figure>

La présentation utilisée dans la vidéo est disponible en PDF et en ODP (avec l’ODP, il peut y avoir des décalages dans le texte ou les images, c’est un problème de versions ou de polices). Vous pouvez la redistribuer et la modifier.

- [Télécharger en PDF](/tutoriel/console/console_partie1_v2.pdf "Découverte de la console sous Ubuntu (pdf)")
- [Télécharger la source ODP](/tutoriel/console/console_partie1_v2.odp "Découverte de la console sous Ubuntu (odp)")

## Ce qui a changé depuis la vidéo

Presque rien, et c’est tant mieux : les commandes montrées en 2010 sont les mêmes aujourd’hui, sur Ubuntu comme sur n’importe quel Linux ou sur macOS. Les petites différences : `ls` affiche les couleurs par défaut, `rm`, `cp` et `mv` savent afficher ce qu’ils font avec `-v`, et `sudo` a remplacé la connexion en root pour les fichiers système. Voici le résumé écrit qui manquait à l’article d’origine.

## Se déplacer

- `pwd` : affiche le dossier dans lequel vous êtes ;
- `cd Documents` : entre dans le dossier Documents ;
- `cd ..` : remonte d’un niveau ;
- `cd` tout seul (ou `cd ~`) : revient dans votre dossier personnel ;
- `cd -` : revient au dossier précédent.

## Lister

- `ls` : liste le contenu du dossier courant ;
- `ls -l` : liste détaillée, avec les droits, le propriétaire, la taille et la date ;
- `ls -a` : affiche aussi les fichiers cachés (ceux qui commencent par un point) ;
- `ls -lh` : tailles lisibles (Ko, Mo, Go) ;
- `ls -lt` : trie par date de modification, le plus récent en premier.

Les options se combinent : `ls -lah` fait les trois d’un coup.

## Lire un fichier

- `cat fichier` : affiche tout le fichier d’un coup, pratique pour les petits fichiers ;
- `less fichier` : affiche le fichier page par page. Flèches ou Espace pour avancer, `/mot` pour chercher, `q` pour quitter ;
- `nano fichier` : ouvre le fichier dans un éditeur simple (Ctrl + O pour enregistrer, Ctrl + X pour quitter). Pour vi, voir [le tuto dédié](/apprendre-a-utiliser-lediteur-vi/).

## Manipuler des fichiers et des dossiers

```bash title="Créer, copier, déplacer, supprimer"
# créer un fichier vide (ou mettre à jour sa date)
touch notes.txt
# créer un dossier, et ses parents s'ils n'existent pas
mkdir -p projets/2026
# copier un fichier, puis un dossier entier
cp notes.txt projets/
cp -r projets projets-sauvegarde
# déplacer ou renommer
mv notes.txt projets/2026/notes-novembre.txt
# supprimer un fichier, puis un dossier et tout son contenu
rm projets/2026/notes-novembre.txt
rm -r projets-sauvegarde
```

Attention avec `rm` : il n’y a pas de corbeille en console, ce qui est supprimé est perdu. Ajoutez `-i` pour qu’il demande confirmation fichier par fichier tant que vous n’êtes pas à l’aise.

## Changer les droits

On a vu dans [la première partie](/decouverte-de-la-console-sous-ubuntu/) comment lire les droits avec `ls -l`. Pour les modifier, c’est `chmod`, avec des lettres ou des chiffres :

```bash title="chmod avec des lettres et des chiffres"
# ajouter le droit d'exécution au propriétaire
chmod u+x script.sh
# retirer l'écriture au groupe et aux autres
chmod go-w notes.txt
# la même chose en chiffres : r=4, w=2, x=1, additionnés pour chaque groupe
chmod 755 script.sh   # rwxr-xr-x
chmod 644 notes.txt   # rw-r--r--
chmod 600 secret.txt  # rw-------
```

Pour changer le propriétaire ou le groupe, c’est `chown`, qui demande les droits d’administrateur :

```bash title="Changer le propriétaire"
sudo chown alexis notes.txt
sudo chown alexis:www-data notes.txt
# sur un dossier et tout son contenu
sudo chown -R alexis:alexis projets/
```

`sudo` exécute la commande en administrateur, après avoir demandé votre mot de passe. À utiliser seulement quand c’est nécessaire : la plupart des commandes de cet article n’en ont pas besoin dans votre dossier personnel.

Petite astuce en plus : pour envoyer la sortie d’une commande dans le presse-papier, ou coller son contenu dans un script, j’ai écrit un guide pour [gérer le presse-papier en ligne de commande sous Linux avec xclip](https://madrzejewski.com/articles/presse-papier-ligne-commande-cli-linux-xclip/).

Pour les questions, pensez à consulter le manuel de la commande d’abord (`man nom_de_la_commande`).
