---
title: "Mettre à jour ses logiciels sur Ubuntu"
description: "Mettre à jour Ubuntu : gestionnaire de mises à jour, apt update et apt upgrade, snaps, mises à jour de sécurité automatiques et changement de version."
date: 2010-07-11T17:20:48Z
updated: 2026-11-30T09:01:38Z
categories: ["ubuntu","tutoriel-video","ubuntu-tutoriel-video"]
image: {"src":"/images/une/mettre-a-jour-ces-logiciels-sur-ubuntu.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-mettre-a-jour-ces-logiciels-sur-ubuntu-original.html"
aiUpdate: true
wpId: 650
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 11 juillet 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-mettre-a-jour-ces-logiciels-sur-ubuntu-original.html">télécharger l’article original</a>.</p></aside>

Dans ce tutoriel vidéo, je montrais trois méthodes pour mettre à jour ses logiciels sur Ubuntu. Ce qui est pratique, c’est que tous les logiciels installés se mettent à jour en même temps. Pour comprendre pourquoi, il faut voir comment Ubuntu installe les logiciels, et c’est très différent de Windows.

Les **dépôts** sont des serveurs officiels qui contiennent la plupart des paquets, donc des logiciels. Pour installer un programme, pas besoin d’aller chercher le fichier d’installation sur internet (voir [installer des logiciels](/installer-des-logiciels-sur-ubuntu/)). Et pour les mises à jour, c’est encore plus simple : le système demande aux dépôts s’il existe de nouvelles versions, et si oui, il télécharge tout ce qu’il faut. C’est pour ça que tout se met à jour d’un coup. Côté sécurité, les paquets des dépôts officiels sont vérifiés et signés, et un système à jour est un système mieux protégé.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xdz7om" class="video-poster" aria-label="Regarder la vidéo « Tutoriel vidéo : Mettre à jour ces logiciels sur Ubuntu » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xdz7om.jpg" alt="Miniature de la vidéo « Tutoriel vidéo : Mettre à jour ces logiciels sur Ubuntu »" width="640" height="480" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xdz7om.jpg 960w, /wp-content/uploads/2026/11/miniature-video-xdz7om-300x225.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xdz7om-560x420.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xdz7om-768x576.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xdz7om_tutoriel-video-mettre-a-jour-ces-lo_tech">Regarder sur Dailymotion</a></figcaption></figure>

## Ce qui a changé depuis la vidéo

- Ubuntu installe maintenant **tout seul les mises à jour de sécurité**, en arrière-plan (c’est le rôle du paquet `unattended-upgrades`) ;
- les applications installées en **snap** (Firefox, par exemple) se mettent à jour automatiquement, à part des paquets classiques ;
- Synaptic n’est plus installé par défaut, et on tape `apt` plutôt que `apt-get` ;
- le message d’erreur sur le verrou a changé de forme, et il apparaît surtout quand les mises à jour automatiques tournent déjà.

## Méthode 1 : le gestionnaire de mises à jour

L’application **Mise à jour des logiciels** se lance toute seule quand des mises à jour sont disponibles. Cliquez sur « Installer maintenant » et tapez votre mot de passe. Pour la lancer à la main, cherchez « Mise à jour » après avoir appuyé sur la touche Super. Le Centre d’applications a aussi un onglet pour les mises à jour, en particulier celles des snaps, et l’application « Mise à jour du micrologiciel » s’occupe du firmware de certains composants.

## Méthode 2 : le terminal

Les deux commandes de la vidéo n’ont presque pas changé. On ouvre un terminal (Ctrl + Alt + T) :

```bash title="Mettre à jour Ubuntu en ligne de commande"
# demander aux dépôts la liste des nouvelles versions
sudo apt update
# installer les mises à jour
sudo apt upgrade
# les applications en snap, si vous ne voulez pas attendre la mise à jour automatique
sudo snap refresh
```

`apt upgrade` affiche ce qu’il va installer et demande confirmation avant de continuer, surtout quand ça prend de la place. Les mises à jour qui ajoutent ou retirent des paquets (un nouveau noyau, par exemple) passent avec `sudo apt full-upgrade`.

## Méthode 3 : Synaptic

Si vous avez installé Synaptic (`sudo apt install synaptic`), la méthode de la vidéo fonctionne toujours : « Recharger », puis « Tout mettre à jour », puis « Appliquer ».

## Le problème du verrou

On ne peut pas lancer deux installations ou mises à jour en même temps. Si vous essayez, vous aurez un message de ce genre (en français ou en anglais) :

```bash title="Le message d'erreur"
E: Impossible d'obtenir le verrou /var/lib/dpkg/lock-frontend. Il est actuellement utilisé par le processus 1234 (unattended-upgr)
```

Aujourd’hui, c’est presque toujours la mise à jour automatique qui tourne en arrière-plan, juste après le démarrage. Il suffit d’attendre quelques minutes qu’elle finisse. Ne supprimez pas les fichiers de verrou à la main, comme on le lit parfois sur les forums : si une installation est vraiment en cours, vous risquez de casser des paquets.

## Passer à une nouvelle version d’Ubuntu

Les mises à jour corrigent les logiciels, mais ne changent pas de version d’Ubuntu. Quand une nouvelle version sort, le gestionnaire de mises à jour propose de passer dessus. Les versions LTS (comme 24.04 et 26.04) sont maintenues cinq ans, les autres seulement neuf mois. Sur une LTS, la mise à niveau vers la LTS suivante est proposée quelques mois après sa sortie, une fois les premiers correctifs passés. On peut aussi la lancer à la main avec `sudo do-release-upgrade`. Faites une sauvegarde de vos documents avant.

_(cliquez sur l’image pour revenir sur le sommaire)_\
<a href="/guide-videos-dubuntu-pour-les-debutants/" aria-label="Guide vidéo d&#x27;Ubuntu pour les débutants"><img src="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg" alt="" width="500" height="150" class="aligncenter" srcset="/wp-content/uploads/2010/07/sommaine-tuto-ubuntu.jpg 500w, /wp-content/uploads/2010/07/sommaine-tuto-ubuntu-300x90.jpg 300w" sizes="(max-width: 500px) 100vw, 500px" loading="lazy" decoding="async"></a>
