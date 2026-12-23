---
title: "Quelques commandes Unix avancées"
seoTitle: "Commandes Linux avancées : ps, find, grep, sed"
description: "Commandes Unix avancées : processus avec ps, top et kill, recherche avec find et locate, filtres grep, sed, cut, sort et wc, et les pipes, version 2026."
date: 2011-01-20T20:24:19Z
updated: 2026-11-30T08:49:02Z
categories: ["ubuntu","ubuntu-tutoriel-video"]
image: {"src":"/wp-content/uploads/2011/01/cli-avance.png","width":1140,"height":300,"alt":"Tutoriel cli pseudo avancé linux"}
archive: "/wp-content/uploads/2026/11/archive-quelques-commandes-unix-avancees-original.html"
aiUpdate: true
wpId: 1229
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 20 janvier 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-quelques-commandes-unix-avancees-original.html">télécharger l’article original</a>.</p></aside>

Troisième partie de la série sur les commandes Ubuntu et Unix. Avant de continuer, regardez les articles sur [quelques généralités Unix](/decouverte-de-la-console-sous-ubuntu/) et [quelques commandes indispensables](/quelques-commandes-indispensables-sur-unix/).

On passe à des commandes plus avancées, sans que ce soit plus compliqué pour autant. C’est à partir de là qu’on voit vraiment l’intérêt de la console, et à quel point elle peut aller plus vite qu’une interface graphique. Au sommaire :

1. **Les processus**

   - lister les processus : `ps` et `top`
   - arrêter un processus : `kill`

2. **La recherche**
   - rechercher des fichiers : `locate` et `find`

3. **Filtrer les données**

   - afficher le début ou la fin d’un fichier : `head` et `tail`
   - rechercher et remplacer dans un fichier : `grep` et `sed`
   - découper en colonnes : `cut`
   - trier : `sort`
   - compter : `wc`

La vidéo est longue, environ 1 h 30, et j’estime pourtant être allé vite sur certaines commandes très riches (grep et sed, pour ne pas les citer). Regardez-la en plusieurs fois si besoin, elle avance commande par commande.

<figure class="video"><div class="video-frame" style="aspect-ratio: 500 / 375"><a href="https://www.youtube.com/watch?v=UQCiz_P-O00" class="video-poster" data-youtube="UQCiz_P-O00" data-title="Tutoriel vidéo : Les commandes Unix avancées" aria-label="Lire la vidéo « Tutoriel vidéo : Les commandes Unix avancées »"><img src="/images/youtube/UQCiz_P-O00.jpg" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a></div><figcaption><a href="https://www.youtube.com/watch?v=UQCiz_P-O00">Voir sur YouTube</a> · <a href="https://www.dailymotion.com/video/xgnm11_tutoriel-video-quelques-commandes-unix-avancees_tech">Voir sur Dailymotion</a></figcaption></figure>

Les documents de la vidéo sont téléchargeables et vous pouvez les redistribuer. Préférez le PDF : la source OpenOffice utilise des polices qui risquent de ne pas s’afficher correctement chez vous.

- [Télécharger le PDF](/tutoriel/console/des_commandes_plus_avancees_Unix.pdf "Quelques commandes Unix avancées (pdf)")
- [Télécharger la source ODP](/tutoriel/console/des_commandes_plus_avancees_Unix.odp)

## Ce qui a changé depuis la vidéo

Ces commandes sont toujours les mêmes, à deux détails près. `locate` s’appuie maintenant sur `plocate`, plus rapide, qui n’est pas toujours installé par défaut (`sudo apt install plocate`). Et `htop`, une version plus lisible de `top`, est devenu un classique. Voici le résumé écrit qui manquait à l’article d’origine.

## Les processus

```bash title="Lister et arrêter des processus"
# tous les processus du système, avec leur utilisateur et leur consommation
ps aux
# chercher un processus par son nom
ps aux | grep firefox
pgrep -a firefox
# vue en temps réel (q pour quitter) ; htop est plus agréable si installé
top
# demander à un processus de s'arrêter proprement, avec son numéro (PID)
kill 12345
# s'il ne répond pas, le forcer
kill -9 12345
# arrêter par le nom plutôt que par le numéro
pkill firefox
```

`kill` envoie par défaut le signal `TERM`, qui laisse au programme le temps de se fermer proprement. `kill -9` (le signal `KILL`) l’arrête net, sans lui laisser enregistrer quoi que ce soit : à garder pour les programmes vraiment bloqués.

## La recherche de fichiers

```bash title="locate et find"
# locate cherche dans une base mise à jour régulièrement : instantané
locate notes.txt
# mettre la base à jour tout de suite
sudo updatedb
# find parcourt vraiment le disque : plus lent, mais toujours à jour et très riche
find ~ -name "*.pdf"
find /var/log -name "*.log" -mtime -1
find . -type f -size +100M
```

Le premier `find` cherche les PDF dans votre dossier personnel, le deuxième les logs modifiés depuis moins d’un jour, le troisième les fichiers de plus de 100 Mo dans le dossier courant.

## Filtrer les données

La vraie force de la console, c’est le **pipe**, le caractère `|` : il envoie le résultat d’une commande dans la suivante. Chaque commande fait une seule chose, et on les enchaîne.

```bash title="head, tail, grep, sed, cut, sort, wc"
# les 10 premières lignes, puis les 20 dernières
head notes.txt
tail -n 20 notes.txt
# suivre un fichier de log en direct (Ctrl + C pour arrêter)
tail -f /var/log/syslog
# les lignes qui contiennent "erreur", sans tenir compte de la casse
grep -i erreur notes.txt
# chercher dans tous les fichiers d'un dossier
grep -r "mot de passe" ~/Documents
# remplacer "ancien" par "nouveau" et afficher le résultat
sed 's/ancien/nouveau/g' notes.txt
# même chose, mais en modifiant le fichier
sed -i 's/ancien/nouveau/g' notes.txt
# la première colonne d'un fichier séparé par des deux-points : les utilisateurs
cut -d: -f1 /etc/passwd
# trier, puis compter les lignes, les mots et les caractères
sort noms.txt
wc -l notes.txt
```

Et en les combinant :

```bash title="Exemple de pipe"
# les 5 commandes que vous tapez le plus souvent
history | awk '{print $2}' | sort | uniq -c | sort -rn | head -5
```

Puisqu’on parle de `history` : quelques réglages dans le `~/.bashrc` le rendent bien plus utile (sans doublons, horodaté, partagé entre les terminaux). Je les ai regroupés dans [configurer et bien utiliser l’historique bash](https://madrzejewski.com/articles/astuce-historique-bash-linux/).

Sur les systèmes récents, une partie des logs n’est plus dans `/var/log` mais dans le journal systemd. `journalctl` se combine de la même façon : `journalctl -b | grep -i error` affiche les erreurs depuis le dernier démarrage.

Et quand la sortie d’une commande est du JSON (une API, un fichier de conf), grep et sed atteignent vite leurs limites. Pour ça, j’ai écrit un guide pratique pour [manipuler du JSON en ligne de commande avec jq](https://madrzejewski.com/articles/jq-traiter-parser-json-shell-cli/).

Si vous bloquez sur une commande, lisez d’abord son manuel (`man nom_commande`) : il répond aux trois quarts des questions.
