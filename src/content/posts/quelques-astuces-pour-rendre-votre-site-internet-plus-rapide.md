---
title: "Quelques astuces pour rendre votre site internet plus rapide"
seoTitle: "Site web lent ? Astuces pour l'accélérer"
description: "Site web lent ? Mesurer avec PageSpeed Insights et les DevTools, puis accélérer : gzip et Brotli, cache navigateur, images WebP et AVIF, HTTP/2."
date: 2011-05-08T14:09:44Z
updated: 2026-11-30T08:51:21Z
categories: ["autres","webdev"]
image: {"src":"/wp-content/uploads/2011/05/speed.jpg","width":1140,"height":250,"alt":"améliorer vitesse site internet"}
archive: "/wp-content/uploads/2026/11/archive-quelques-astuces-pour-rendre-votre-site-internet-plus-rapide-original.html"
aiUpdate: true
wpId: 1374
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 8 mai 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-quelques-astuces-pour-rendre-votre-site-internet-plus-rapide-original.html">télécharger l’article original</a>.</p></aside>

En 2011, Google venait d’annoncer qu’il prenait en compte la vitesse de chargement dans son **algorithme de positionnement** : un site lent risquait d’être pénalisé. Et les internautes ne sont pas patients, si la page met plus de quelques secondes à s’afficher, ils vont voir ailleurs. À l’époque, on citait souvent ces chiffres, tirés de conférences d’Amazon, Google et Yahoo :

- **+100 ms** sur le temps de chargement chez Amazon : **-1 %** de chiffre d’affaires ;
- **500 ms** de plus chez Google : **20 %** de recherches en moins ;
- **400 ms** de plus chez Yahoo : **5 %** des gens vont chercher ailleurs.

Comme c’est un sujet qui me tient à cœur, voici les outils et les techniques pour **accélérer le chargement d’un site**, revus pour 2026.

## Ce qui a changé depuis 2011

L’idée de fond n’a pas bougé : moins de données à télécharger, moins d’allers-retours, et ne jamais retélécharger ce qu’on a déjà. Par contre, beaucoup d’outils et de conseils de l’article d’origine sont dépassés :

- Firebug et YSlow ont disparu. Les outils de développement intégrés aux navigateurs font la même chose, et mieux, et Google mesure la vitesse avec les **Core Web Vitals** ;
- HTTP/2 et HTTP/3 font passer plusieurs fichiers dans une seule connexion. Concaténer à tout prix ses fichiers ou ses images compte beaucoup moins, et répartir ses images sur un autre domaine pour paralléliser les téléchargements est devenu contre-productif ;
- les images ont de nouveaux formats, WebP et AVIF, bien plus légers que le JPEG et le PNG, et les navigateurs savent charger les images seulement quand elles arrivent à l’écran ;
- Brotli compresse mieux que gzip pour les fichiers texte ;
- plusieurs services et extensions cités à l’époque n’existent plus (Smush.it de Yahoo, WP-Minify, une partie des outils de mesure).

## I. Faire le point : mesurer la vitesse de chargement

Avant de modifier quoi que ce soit, on mesure : ce qui rend le site lent, et combien de temps il met à s’afficher. Sinon on optimise au hasard, et on ne sait pas si ça a servi.

### PageSpeed Insights et les Core Web Vitals

[PageSpeed Insights](https://pagespeed.web.dev/), de Google, est le successeur du Page Speed que je recommandais déjà en 2011. Il donne deux choses. D’abord, les mesures réelles de vos visiteurs (si votre site a assez de trafic), sur trois indicateurs :

- **LCP** (Largest Contentful Paint) : le temps avant que le plus gros élément de la page (une image, un titre) soit affiché ;
- **INP** (Interaction to Next Paint) : le délai entre un clic et la réaction de la page ;
- **CLS** (Cumulative Layout Shift) : à quel point la page « saute » pendant le chargement, quand une image ou une pub pousse le texte.

Ensuite, un audit avec une note et la liste de ce qui peut être amélioré, point par point, un peu comme YSlow à l’époque.

### Pingdom Tools et WebPageTest

Les deux outils en ligne de l’article d’origine existent toujours. [Pingdom Tools](https://tools.pingdom.com/) montre l’ensemble des requêtes de la page et le temps que met chaque fichier (CSS, JavaScript, image) à se télécharger. Voici ce qu’il renvoyait pour tutoriels-video.fr en 2011 :

<a href="/wp-content/uploads/2011/05/exemple-pingdomtool1.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/exemple-pingdomtool1-560x181.png" alt="" width="560" height="181" class="aligncenter" srcset="/wp-content/uploads/2011/05/exemple-pingdomtool1-560x181.png 560w, /wp-content/uploads/2011/05/exemple-pingdomtool1-300x97.png 300w, /wp-content/uploads/2011/05/exemple-pingdomtool1.png 951w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

Ce graphique en cascade se lit simplement : on regarde combien de fichiers sont téléchargés, lesquels on peut **supprimer**, et lesquels mettent du temps ou bloquent les autres (le cas typique des fichiers JavaScript).\
<a href="/wp-content/uploads/2011/05/extra-pingdomtool.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/extra-pingdomtool-150x150.png" alt="" width="100" height="100" class="alignright" loading="lazy" decoding="async"></a>\
L’outil donne aussi le temps de chargement total, le nombre et le poids des fichiers, et le nombre de redirections.

### WebPageTest

[WebPageTest](https://www.webpagetest.org/) va plus loin. Il charge la page deux fois, pour tester le **cache** (le second chargement doit être plus rapide), on peut choisir le navigateur, le pays et la vitesse de connexion simulée, et il attribue des notes de A à F sur plusieurs critères. Les captures datent de 2011, l’interface a changé depuis :

<a href="/wp-content/uploads/2011/05/webpagetest-note.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/webpagetest-note.png" alt="" width="418" height="120" class="aligncenter" srcset="/wp-content/uploads/2011/05/webpagetest-note.png 418w, /wp-content/uploads/2011/05/webpagetest-note-300x86.png 300w" sizes="(max-width: 418px) 100vw, 418px" loading="lazy" decoding="async"></a>

On retrouve le graphique en cascade (« waterfall ») avec tous les fichiers de la page, et le détail de ce qui peut être optimisé.

<a href="/wp-content/uploads/2011/05/webpagetest2.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/webpagetest2-560x225.png" alt="" width="560" height="225" class="aligncenter" srcset="/wp-content/uploads/2011/05/webpagetest2-560x225.png 560w, /wp-content/uploads/2011/05/webpagetest2-300x121.png 300w, /wp-content/uploads/2011/05/webpagetest2.png 917w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

### Les outils du navigateur (l’ancien Firebug + YSlow)

En 2011, Firebug était l’extension indispensable des développeurs web sous Firefox, et YSlow, de Yahoo, lui ajoutait un diagnostic avec une note sur 100. Les deux ont disparu, parce que les navigateurs intègrent maintenant tout ça. Appuyez sur **F12** dans Firefox ou Chrome :

- l’onglet **Réseau** affiche la même cascade que Pingdom, mais avec votre vraie connexion (ce qui reflète mieux la réalité, tout le monde n’a pas la connexion d’un serveur). On peut même y simuler une connexion lente ;
- dans Chrome, l’onglet **Lighthouse** fait le même audit que PageSpeed Insights, sur votre machine, y compris sur un site en local ou derrière un mot de passe.

Pour mémoire, voici à quoi ressemblaient Firebug et YSlow :

<a href="/wp-content/uploads/2011/05/reseau-firebug.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/reseau-firebug-560x139.png" alt="" width="560" height="139" class="aligncenter" srcset="/wp-content/uploads/2011/05/reseau-firebug-560x139.png 560w, /wp-content/uploads/2011/05/reseau-firebug-300x74.png 300w, /wp-content/uploads/2011/05/reseau-firebug.png 1436w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

<a href="/wp-content/uploads/2011/05/yslow-firebug.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/yslow-firebug-560x125.png" alt="" width="560" height="125" class="aligncenter" srcset="/wp-content/uploads/2011/05/yslow-firebug-560x125.png 560w, /wp-content/uploads/2011/05/yslow-firebug-300x67.png 300w, /wp-content/uploads/2011/05/yslow-firebug.png 1437w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

Si vous avez une mauvaise note au premier essai, c’est normal (la première fois que j’avais lancé YSlow, j’avais eu un F). Chaque point de l’audit renvoie vers une explication, et les sections suivantes couvrent les plus courants.

## II. Réduire le nombre et le poids des fichiers CSS et JavaScript

En 2011, le premier conseil de YSlow était « Make fewer HTTP requests » : chaque fichier demandait une requête, et le navigateur n’en faisait que quelques-unes en parallèle. D’où l’idée de **concaténer** les fichiers de même type : un gros fichier JavaScript plutôt que cinq petits.

<a href="/wp-content/uploads/2011/05/concatener.jpg" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/concatener.jpg" alt="" width="525" height="158" class="aligncenter" srcset="/wp-content/uploads/2011/05/concatener.jpg 525w, /wp-content/uploads/2011/05/concatener-300x90.jpg 300w" sizes="(max-width: 525px) 100vw, 525px" loading="lazy" decoding="async"></a>

Avec HTTP/2, que tous les navigateurs et la plupart des hébergeurs gèrent, les fichiers passent tous dans la même connexion, et le nombre de requêtes compte beaucoup moins. Ce qui compte encore :

- **minifier** : retirer les espaces et les commentaires des fichiers CSS et JavaScript. Les outils de build (Vite, esbuild, webpack) le font automatiquement, et sur WordPress, des extensions d’optimisation s’en chargent ;
- **ne charger que ce qui sert** : une grosse bibliothèque JavaScript chargée pour une seule fonction pèse souvent plus que tout le reste de la page ;
- **ne pas bloquer l’affichage** : ajoutez l’attribut `defer` aux balises `<script>`, le navigateur télécharge le fichier sans s’arrêter et l’exécute une fois la page analysée. C’est la version moderne du conseil « mettez vos scripts en bas de page ».

## III. Compresser vos fichiers

Les fichiers texte (HTML, CSS, JavaScript, SVG, JSON) se compressent très bien. Le serveur les envoie compressés, le navigateur les décompresse à la volée. En 2011, je donnais ce bout de `.htaccess` pour activer gzip avec le module `mod_deflate` d’Apache. Il marche encore, mais on préfère maintenant cibler les fichiers par type plutôt que par extension, et ajouter Brotli, qui compresse mieux :

```apacheconf title=".htaccess : compression gzip et Brotli"
# Brotli d'abord (Apache 2.4.26 et plus, module brotli activé)
<IfModule mod_brotli.c>
    AddOutputFilterByType BROTLI_COMPRESS text/html text/plain text/css text/javascript application/javascript application/json image/svg+xml
</IfModule>
# gzip pour les navigateurs et les cas où Brotli n'est pas disponible
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/css text/javascript application/javascript application/json image/svg+xml
</IfModule>
```

Pas d’images JPEG, PNG, WebP ou AVIF dans la liste : elles sont déjà compressées, on n’y gagnerait rien. Sur Debian et Ubuntu, `mod_deflate` est déjà activé et configuré pour les principaux types de fichiers texte, et Brotli s’active avec `sudo a2enmod brotli`. Si votre site passe par un CDN comme Cloudflare, la compression est souvent faite par le CDN. Pour vérifier, regardez l’en-tête de réponse `Content-Encoding` dans l’onglet Réseau : `br` pour Brotli, `gzip` pour gzip.

## IV. Activer le cache du navigateur

Le cache évite au navigateur de **télécharger deux fois le même fichier**. Si toutes les pages du site affichent le même logo, le visiteur ne le télécharge qu’une fois. On indique au navigateur combien de temps il peut garder chaque type de fichier, toujours avec `mod_expires` :

```apacheconf title=".htaccess : cache navigateur"
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/avif "access plus 1 year"
    ExpiresByType image/webp "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType font/woff2 "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType text/javascript "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

Le module s’active avec `sudo a2enmod expires` s’il ne l’est pas. Le problème d’un cache long, c’est qu’un visiteur peut garder une ancienne version de votre CSS après une mise à jour. La solution courante : changer le nom du fichier à chaque version (`style.3f2a1c.css`, ou `style.css?ver=2` comme le fait WordPress). Les outils de build le font tout seuls, et on peut alors mettre un cache d’un an partout. Le Flash (`swf`) de la version d’origine a disparu de la liste, il n’existe plus dans les navigateurs. Pour vérifier, WebPageTest doit montrer une « Repeat View » bien plus rapide que la première.

## V. Optimiser les images

Les images sont souvent la plus grosse partie du poids d’une page. En 2011, je conseillais de bien choisir entre PNG, JPEG et GIF, et je venais de découvrir Smush.it, de Yahoo, qui réduisait le poids des images sans perte visible en enlevant les métadonnées et en optimisant la compression. Il était même intégré à YSlow :

<a href="/wp-content/uploads/2011/05/yslow-smushit.png" aria-label="Voir l’image en taille réelle"><img src="/wp-content/uploads/2011/05/yslow-smushit-560x136.png" alt="" width="560" height="136" class="aligncenter" srcset="/wp-content/uploads/2011/05/yslow-smushit-560x136.png 560w, /wp-content/uploads/2011/05/yslow-smushit-300x73.png 300w, /wp-content/uploads/2011/05/yslow-smushit.png 1432w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

Smush.it a fermé depuis. Ce qui marche aujourd’hui :

- **les formats WebP et AVIF**, reconnus par tous les navigateurs actuels, pèsent nettement moins lourd que le JPEG et le PNG à qualité égale. [Squoosh](https://squoosh.app/) permet de comparer en ligne, et en ligne de commande, `cwebp` et `avifenc` font la conversion ;
- **des images à la bonne taille** : n’envoyez pas une photo de 4000 pixels de large pour l’afficher sur 600. Avec l’attribut `srcset`, le navigateur choisit la taille adaptée à l’écran ;
- **le chargement différé** : `loading="lazy"` sur une balise `<img>` retarde le chargement des images en dehors de l’écran. Pas sur l’image principale en haut de page, en revanche, sinon le LCP se dégrade ;
- **les dimensions dans le HTML** : avec `width` et `height` sur chaque image, le navigateur réserve la place et la page ne saute plus, ce qui améliore le CLS.

WordPress génère déjà les différentes tailles, le `srcset` et le `loading="lazy"`. Des extensions compressent les images à l’envoi et les convertissent en WebP ou AVIF.

Pour les petites images de décoration, on les regroupait en 2011 dans un seul fichier, un **sprite**, affiché morceau par morceau avec `background-position`. Avec HTTP/2, le gain est bien plus faible, et pour les icônes on utilise plutôt du SVG.

## VI. Côté serveur

Une partie de la vitesse se joue avant même que le navigateur reçoive la page :

- **HTTP/2** : sur Apache, le module `http2` (`sudo a2enmod http2`, avec `Protocols h2 http/1.1` dans le virtual host HTTPS). Il demande le MPM `event`, donc PHP-FPM plutôt que `mod_php` (voir [l’installation d’Apache et PHP](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/)) ;
- **un cache de pages** : sur WordPress, une extension comme [WP Super Cache](https://wordpress.org/plugins/wp-super-cache/), que je conseillais déjà, enregistre les pages déjà générées et évite de relancer PHP et la base de données à chaque visite ;
- **l’OPcache de PHP**, activé par défaut, garde le code PHP compilé en mémoire ;
- **un CDN** sert les fichiers statiques depuis un serveur proche du visiteur et ajoute HTTP/3.

## VII. Quelques bonnes pratiques

Les techniques au-dessus font le gros du travail, mais un site rapide demande de l’attention au quotidien :

- chargez le CSS dans le `<head>`, et le JavaScript avec `defer` ;
- évitez les scripts externes quand vous pouvez : boutons de partage, widgets, traceurs publicitaires et polices hébergées ailleurs ajoutent chacun des connexions et du JavaScript ;
- hébergez vos polices vous-même, au format WOFF2, et limitez le nombre de variantes ;
- chassez les erreurs 404 sur les fichiers appelés par vos pages, elles coûtent une requête pour rien ;
- remesurez après chaque gros changement, avec les mêmes outils.

## VIII. Quelques liens et sources

Pour aller plus loin, la section [performance de web.dev](https://web.dev/learn/performance) et la documentation des [performances web sur MDN](https://developer.mozilla.org/fr/docs/Web/Performance), en partie en français.

Côté hébergeur, mettre un cache de pages devant des milliers de sites qu’on ne contrôle pas pose d’autres problèmes. Je les ai détaillés dans [pourquoi un cache HTTP générique est difficile en hébergement mutualisé](https://madrzejewski.com/articles/cache-http-generique-mutualise/).

Si votre site tourne sur votre propre serveur et que ces réglages ne suffisent plus, je fais aussi de l’[audit et de l’optimisation de serveurs web](https://madrzejewski.com/consulting/).

(Image à la une : Speeding car)
