---
title: "Installation et configuration d'un serveur dédié Debian"
description: "Le sommaire de la série serveur dédié sous Debian : SSH, Apache, PHP, MariaDB, DNS, mail, sécurité, sauvegardes et monitoring, mis à jour pour 2026."
date: 2011-09-25T13:03:12Z
updated: 2026-11-30T08:48:54Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2011/09/server-tutoriel-configuration.jpg","width":1140,"height":300,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-dedie-debia-original.html"
aiUpdate: true
wpId: 1450
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 25 septembre 2011 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-installation-et-configuration-dun-serveur-dedie-debia-original.html">télécharger l’article original</a>.</p></aside>

En 2011, je venais de prendre un **serveur dédié** et j’avais envie de partager ce que j’apprenais en le configurant. Ça a donné cette série de vidéos, qui explique comment configurer de A à Z un serveur dédié pour héberger un ou plusieurs sites internet.

J’avais choisi **Debian**, réputée stable et bien documentée, chez **OVH**, avec une offre Kimsufi 2G qui me suffisait largement. J’avais ajouté plus tard online.net parmi les hébergeurs que je recommandais pour des serveurs pas chers (leurs serveurs dédiés s’appellent maintenant Dedibox, chez Scaleway). Les tutoriels marchent avec n’importe quel hébergeur, et aussi sur un serveur privé virtuel (VPS), qui suffit souvent pour quelques petits sites.

Cette page sert de sommaire. Chaque article contient la vidéo d’origine et un résumé écrit complet.

## Ce qui a changé depuis

Fin 2026, tous les articles de la série ont été mis à jour pour Debian 13 « trixie ». Les vidéos sont restées celles de 2011, mais le texte de chaque article explique ce qui a changé depuis et donne les commandes actuelles. Les gros changements : iptables a laissé la place à nftables, MySQL à MariaDB, Courier à Dovecot, suPHP à PHP-FPM, et le HTTPS gratuit avec Let’s Encrypt est devenu la norme. Chaque article garde un lien vers sa version d’origine pour ceux qui veulent comparer.

### Installation et configuration du serveur

1. [Première connexion en SSH et mise à jour du système](/se-connecter-en-ssh-a-un-serveur-dedie-ov/)
2. [Installation d’Apache, PHP, MariaDB (MySQL dans la vidéo) et phpMyAdmin](/installation-de-apache-php-mysql-et-phpmyadmin-sur-un-serveur-dedie/), avec le HTTPS
3. [Envoi des fichiers (SFTP ou FTP) et configuration d’un nom de domaine sur le serveur](/installation-dun-serveur-ftp-et-configuration-dun-nom-de-domaine-dn/) (autrement dit, découvrez la joie de configurer un serveur DNS et Apache)
4. [Installation d’un serveur de mail](/installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier/ "Installation et configuration d'un serveur de mail") (Postfix et Dovecot)
5. [Sécurisation du serveur (pare-feu, fail2ban, rkhunter)](/securiser-son-serveur-dedie-avec-iptables-fail2ban-et-rkhunter/ "Sécuriser son serveur dédié")
6. [Sécurisation, suite : un utilisateur par site avec PHP-FPM](/securiser-votre-serveur-web-avec-2-modules-apache-suexec-et-suphp/ "Sécuriser son serveur avec suEXEC et suPHP") (suEXEC et suPHP dans la vidéo)
7. [Ajout d’un système de sauvegarde](/ajouter-un-systeme-de-sauvegarde-automatique-sur-son-serveur/ "Configurer un système de sauvegarde sur son serveur")
8. [Surveiller l’état de son serveur avec Monit, Munin, Logwatch et Webmin](/surveiller-letat-de-votre-serveur-avec-monit-webmin-munin-logwatc/ "Installer des outils de monitoring pour son serveur") (Webmin devait avoir son propre épisode, il est finalement présenté dans celui-ci)

Le plan d’origine annonçait aussi deux épisodes sur l’amélioration des performances et la migration d’un site vers un serveur dédié. Ils ne font pas partie de la série publiée.

### Bonus

1. [Apprendre à utiliser l’éditeur vi](/apprendre-a-utiliser-lediteur-vi/)
2. [Se connecter en SSH sans mot de passe, avec une clé](/connexion-ssh-sans-mot-passe-keygen/)

Si un puriste passe par ici et remarque une boulette dans une vidéo ou un article, dites-le-moi via [le formulaire de contact de mon site](https://madrzejewski.com/contact/). Les critiques constructives sur mes choix sont les bienvenues, les trolls du genre « une Red Hat c’est mieux qu’une Debian » beaucoup moins.

**Remerciements et sources de l’époque :**

- un **énorme** merci à Koreth (fondateur de Drastic sécurité), qui m’a bien aidé et a répondu à toutes mes questions ;
- le tutoriel d’Alsacréations sur les dédiés ;
- les articles de Matt sur SkyMinds ;
- le tutoriel de Grafikart sur les serveurs dédiés (pour ceux qui veulent une version rapide) ;
- une petite recommandation pour Debug & Moi qui fait du [dépannage informatique sur Clermont-Ferrand / Puy-de-dôme](https://debugetmoi.fr/) ;
- et plein d’autres sites, trop nombreux pour être cités.

Pour la mise à jour de 2026, les références principales ont été la [documentation de Debian 13](https://www.debian.org/releases/stable/releasenotes) et la documentation officielle de chaque logiciel, citée dans les articles.

Depuis cette série, l’administration système est devenue mon métier. Je raconte sur mon site [mon parcours d’ingénieur Linux et DevOps](https://madrzejewski.com/a-propos/), du support technique à l’exploitation de plateformes d’hébergement web.

Et si vous préférez confier l’administration de votre serveur à quelqu’un plutôt que de tout faire vous-même, je propose aujourd’hui de l’[infogérance de serveurs Linux](https://madrzejewski.com/consulting/).
