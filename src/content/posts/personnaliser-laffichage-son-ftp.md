---
title: "Personnaliser l'affichage de son FTP avec Apache (mod_autoindex)"
description: "Personnaliser les listings de dossiers d'Apache avec mod_autoindex : en-tête, pied de page, icônes et descriptions par type de fichier dans un .htaccess."
date: 2011-04-02T19:31:32Z
updated: 2026-11-30T08:49:25Z
categories: ["webdev"]
image: {"src":"/images/une/personnaliser-laffichage-son-ftp.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-personnaliser-laffichage-son-ftp-original.html"
aiUpdate: true
wpId: 1333
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 2 avril 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-personnaliser-laffichage-son-ftp-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, on change l’apparence de son « FTP ». J’appelais ça comme ça à l’époque, mais le bon nom, c’est le **listing de dossier** d’Apache : la page qu’il affiche quand on ouvre dans le navigateur un dossier du site qui ne contient pas de fichier `index`. C’est le module `mod_autoindex` qui la génère. Pour vous faire une idée, voici un avant/après (ou cliquez ici pour voir un exemple) :

<a href="/wp-content/uploads/2011/04/personnaliser-ftp-avant.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/04/personnaliser-ftp-avant-300x148.jpg" alt="" width="251" height="123" class="alignleft" srcset="/wp-content/uploads/2011/04/personnaliser-ftp-avant-300x148.jpg 300w, /wp-content/uploads/2011/04/personnaliser-ftp-avant-560x277.jpg 560w" sizes="(max-width: 251px) 100vw, 251px" loading="lazy" decoding="async"></a><a href="/wp-content/uploads/2011/04/personnaliser-ftp-apres.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/04/personnaliser-ftp-apres-300x147.jpg" alt="" width="251" height="123" class="alignleft" srcset="/wp-content/uploads/2011/04/personnaliser-ftp-apres-300x147.jpg 300w, /wp-content/uploads/2011/04/personnaliser-ftp-apres-560x274.jpg 560w, /wp-content/uploads/2011/04/personnaliser-ftp-apres.jpg 1023w" sizes="(max-width: 251px) 100vw, 251px" loading="lazy" decoding="async"></a>

 

Le principe tient en deux étapes :

1. on crée un fichier d’en-tête et un fichier de pied de page, qui contiennent le design ;
2. on associe à chaque type de fichier (.pdf, .mp4 et j’en passe) une icône plus jolie que celle par défaut, et une description.

La vidéo détaille surtout la deuxième étape.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=3IV2w65ya88" class="video-poster" data-youtube="3IV2w65ya88" data-title="Tutoriel vidéo : Personnaliser l’affichage de son FTP" aria-label="Lire la vidéo « Tutoriel vidéo : Personnaliser l’affichage de son FTP »"><img src="/images/youtube/3IV2w65ya88.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=3IV2w65ya88">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xhxrp9_tutoriel-video-personnaliser-l-affichage-de-son-ftp_tech">Voir sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

Les directives de `mod_autoindex` sont les mêmes avec Apache 2.4 qu’en 2011, le fichier de la vidéo fonctionne toujours. Quelques ajouts utiles depuis :

- `IndexOptions HTMLTable` génère un vrai tableau HTML, plus facile à mettre en forme ;
- `IndexStyleSheet` ajoute une feuille de style CSS sans toucher à l’en-tête ;
- `IndexOptions Charset=UTF-8` évite les problèmes d’accents dans les noms de fichiers ;
- et le listing doit être autorisé explicitement : sur Debian et Ubuntu, il faut `Options +Indexes` pour le dossier, et un `AllowOverride` qui autorise `Indexes` et `Options` pour pouvoir tout régler dans un `.htaccess`.

## Le fichier .htaccess

Comme on l’a vu dans la vidéo, rien de compliqué, c’est surtout répétitif. Voici le `.htaccess` de la vidéo, avec les nouvelles options :

```apacheconf title=".htaccess du dossier à lister"
# activer le listing pour ce dossier
Options +Indexes

# en-tête et pied de page personnalisés
HeaderName /tutoriel/ftp/header.htm
ReadmeName /tutoriel/ftp/footer.htm

# cacher certains fichiers et le dossier des images
IndexIgnore .htaccess footer.htm header.htm /tutoriel/ftp/Images

# options : tableau HTML, largeurs automatiques, taille des icônes,
# dossiers en premier, tri sans tenir compte de la casse, encodage
IndexOptions SuppressHTMLPreamble FancyIndexing HTMLTable NameWidth=* DescriptionWidth=* IconWidth=32 IconHeight=32 FoldersFirst IgnoreCase Charset=UTF-8
IndexOrderDefault Ascending Description

# icône et description pour les fichiers PDF
AddIcon (IMG,/tutoriel/ftp/Images/pdf.png) .pdf .PDF
AddDescription "Document Adobe PDF" *.pdf *.PDF

# cas particulier du dossier parent (revenir en arrière)
AddIcon (PAR,/tutoriel/ftp/Images/back.png) ..
AddDescription "Revenir en arrière" ..

# cas particulier des dossiers
AddIcon (DIR,/tutoriel/ftp/Images/folder.png) ^^DIRECTORY^^
AddDescription "Répertoire" */

# une image par défaut pour les extensions inconnues
DefaultIcon /tutoriel/ftp/Images/unknow.png
```

`SuppressHTMLPreamble` dit à Apache que votre `header.htm` contient déjà le début de la page (`<!DOCTYPE html>`, `<head>`, l’ouverture du `<body>`), et le `footer.htm` la fin. Si vous préférez garder la page d’Apache et juste ajouter du style, retirez `SuppressHTMLPreamble` et utilisez plutôt `IndexStyleSheet /tutoriel/ftp/style.css`.

Si le `.htaccess` provoque une erreur 500, c’est en général que le virtual host n’autorise pas ces directives. Il faut au minimum `AllowOverride Indexes Options` (ou `AllowOverride All`) pour le dossier, et le module activé (`sudo a2enmod autoindex`, il l’est par défaut).

Une précaution : un listing de dossier montre tout ce qu’il contient. Ne l’activez que sur les dossiers faits pour ça, et laissez `Options -Indexes` partout ailleurs, sinon un dossier sans `index` peut exposer des fichiers que vous ne vouliez pas publier.

## Et avec Nginx ?

Nginx a son équivalent, plus limité : `autoindex on;` dans un bloc `location`. Pour personnaliser l’en-tête, le pied de page et le style, il existe le module `fancyindex`, disponible sur Debian et Ubuntu dans le paquet `libnginx-mod-http-fancyindex`.

Comme promis, les fichiers utilisés dans la vidéo sont téléchargeables : [télécharger les fichiers](/tutoriel/ftp/tutoftp.zip). La liste complète des directives est dans la [documentation de mod_autoindex](https://httpd.apache.org/docs/2.4/fr/mod/mod_autoindex.html), en français.
