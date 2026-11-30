---
title: "Introduction à MySQL : quelques requêtes SQL de base"
description: "Les requêtes SQL de base avec MySQL ou MariaDB : SELECT, INSERT, UPDATE, DELETE et COUNT, puis leur utilisation en PHP moderne avec PDO et requêtes préparées."
date: 2009-08-22T08:31:42Z
updated: 2026-11-30T09:01:43Z
categories: ["webdev","tutoriel-video"]
image: {"src":"/images/une/introduction-a-mysql-quelques-requetes-de-base.jpg","width":1200,"height":630,"alt":""}
archive: "/wp-content/uploads/2026/11/archive-introduction-a-mysql-quelques-requetes-de-base-original.html"
aiUpdate: true
wpId: 107
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 22 août 2009 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. La vidéo est celle d’origine, elle date donc de cette époque. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-introduction-a-mysql-quelques-requetes-de-base-original.html">télécharger l’article original</a>.</p></aside>

Ce tutoriel sur MySQL était une demande de Djiins. On y fait un tour rapide de phpMyAdmin (le mot « apprendre » serait un peu fort), puis on voit les requêtes de base, celles qui suffisent pour la plupart des scripts PHP qu’on croise sur le web. Passez la vidéo en plein écran et en HD si votre connexion le permet.

<figure class="video video-thumb"><a href="https://www.dailymotion.com/video/xa8gmg" class="video-poster" aria-label="Regarder la vidéo « Introduction a MySQL : quelques requètes de base » sur Dailymotion"><img src="/wp-content/uploads/2026/11/miniature-video-xa8gmg.jpg" alt="Miniature de la vidéo « Introduction a MySQL : quelques requètes de base »" width="640" height="400" class="aligncenter" srcset="/wp-content/uploads/2026/11/miniature-video-xa8gmg.jpg 1152w, /wp-content/uploads/2026/11/miniature-video-xa8gmg-300x188.jpg 300w, /wp-content/uploads/2026/11/miniature-video-xa8gmg-560x350.jpg 560w, /wp-content/uploads/2026/11/miniature-video-xa8gmg-768x480.jpg 768w" sizes="(max-width: 640px) 100vw, 640px" loading="lazy" decoding="async"><span class="video-play" aria-hidden="true"></span></a><figcaption><a href="https://www.dailymotion.com/video/xa8gmg">Voir la vidéo sur Dailymotion</a></figcaption></figure>

Je m’excuse au passage pour les petites erreurs de la vidéo, notamment une confusion entre `AND` et `OR`. La vidéo fait déjà 36 minutes, donc je ne suis pas allé très loin, mais avec ces bases on peut faire à peu près tout : il suffit de compliquer les requêtes avec des conditions, à coups de `WHERE`, `AND`, `OR` et compagnie.

## Ce qui a changé depuis la vidéo

Le SQL n’a pas bougé : les requêtes de la vidéo marchent telles quelles sur MySQL 8 comme sur MariaDB, qui remplace MySQL sur Debian et sur beaucoup d’hébergements. Ce qui a changé, c’est la façon de les utiliser en PHP :

- les fonctions `mysql_connect()`, `mysql_query()` et `mysql_fetch_array()` de mon exemple ont été supprimées en PHP 7. Le code d’origine ne fonctionne plus sur aucune version de PHP encore maintenue. On utilise **PDO** (ou `mysqli`) ;
- on ne colle plus jamais une valeur venant de l’utilisateur directement dans une requête. On passe par des **requêtes préparées**, sinon c’est la porte ouverte aux injections SQL ;
- phpMyAdmin existe toujours, avec une interface plus moderne, et des outils comme Adminer ou DBeaver font le même travail.

## Petit rappel des requêtes

Pour les exemples, on part d’une table `news` avec un identifiant auto-incrémenté, un titre, un contenu et une date :

```sql title="La table des exemples"
CREATE TABLE news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(255) NOT NULL,
  contenu TEXT NOT NULL,
  date_publication DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### Lire des données : SELECT

On sélectionne des données quand on veut afficher ou récupérer ce qui est déjà dans la base :

```sql title="SELECT"
SELECT * FROM news WHERE id = 1;
```

En français : on prend toutes les colonnes des entrées de la table `news` dont l’id vaut 1. Dans un vrai script, on liste plutôt les colonnes dont on a besoin (`SELECT titre, contenu FROM news`), et on peut trier et limiter le résultat : `ORDER BY date_publication DESC LIMIT 10` donne les dix plus récentes.

### Ajouter des données : INSERT

```sql title="INSERT"
INSERT INTO news (titre, contenu) VALUES ('Mon titre', 'Mon contenu');
```

On ajoute une entrée dans la table `news` avec ce titre et ce contenu. L’id et la date se remplissent tout seuls. Dans la vidéo, j’écrivais `INSERT INTO news VALUES(' ', 'titre', …)` sans nommer les colonnes et avec une chaîne vide pour l’id : en mode strict, que MySQL et MariaDB activent par défaut aujourd’hui, ça provoque une erreur. Nommer les colonnes est plus sûr, et la requête continue de marcher si on ajoute une colonne à la table.

### Modifier des données : UPDATE

```sql title="UPDATE"
UPDATE news SET titre = 'Nouveau titre', contenu = 'Nouveau contenu' WHERE id = 1;
```

On met à jour l’entrée dont l’id vaut 1 : le titre et le contenu prennent les nouvelles valeurs.

### Supprimer des données : DELETE

```sql title="DELETE"
DELETE FROM news WHERE id = 1;
```

On supprime l’entrée dont l’id vaut 1. Attention avec ce genre de requête : sans `WHERE`, c’est toute la table qui est vidée. Même chose pour `UPDATE`, qui modifierait toutes les lignes. Un bon réflexe avant de lancer l’une ou l’autre : écrire d’abord le `SELECT` avec le même `WHERE`, pour voir quelles lignes seront touchées.

### Compter : COUNT

J’avais oublié celle-là dans la vidéo, alors qu’elle sert tout le temps :

```sql title="COUNT"
SELECT COUNT(*) AS nbre_entrees FROM news;
```

Le résultat est une seule ligne avec une colonne `nbre_entrees`, qui contient le nombre d’entrées de la table. Le `AS` sert à donner un nom à cette colonne pour la récupérer facilement en PHP.

## Utiliser les requêtes en PHP

Voici l’équivalent à jour du petit script de la vidéo, avec PDO. Il se connecte à la base, affiche toutes les news, puis compte les entrées :

```php title="Afficher les news avec PDO"
<?php
// connexion : adresse du serveur, nom de la base, encodage, puis utilisateur et mot de passe
$pdo = new PDO(
    'mysql:host=localhost;dbname=tutoriel;charset=utf8mb4',
    'utilisateur',
    'mot_de_passe',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

// une requête sans valeur venant de l'extérieur peut être lancée directement
$reponse = $pdo->query('SELECT id, titre, contenu FROM news ORDER BY id');

foreach ($reponse as $donnees) {
    // htmlspecialchars évite qu'un titre contenant du HTML casse la page
    echo htmlspecialchars($donnees['titre']), '<br>';
    echo htmlspecialchars($donnees['contenu']), '<br>';
}

// compter les entrées
$nombre = $pdo->query('SELECT COUNT(*) AS nbre_entrees FROM news')->fetch();
echo $nombre['nbre_entrees'], ' news';
```

Et dès qu’une valeur vient de l’utilisateur (un id dans l’URL, un champ de formulaire), on passe par une requête préparée. La valeur est envoyée séparément de la requête, elle ne peut donc pas en modifier le sens :

```php title="Requête préparée"
<?php
$requete = $pdo->prepare('SELECT titre, contenu FROM news WHERE id = :id');
$requete->execute(['id' => $_GET['id'] ?? 0]);
$news = $requete->fetch();
```

La connexion se ferme toute seule à la fin du script, plus besoin de l’équivalent du `mysql_close()`. Pour aller plus loin, le cours d’OpenClassrooms (l’ancien Site du Zéro) sur PHP et MySQL explique bien les requêtes SQL, et la [documentation de PDO](https://www.php.net/manual/fr/book.pdo.php) est en français.

Un `UPDATE` ou un `DELETE` sans `WHERE`, ça arrive une fois à tout le monde. Sur une base en production, mieux vaut savoir [restaurer une base MariaDB à un instant précis grâce aux binlogs](https://madrzejewski.com/projets/mariadb-replication-pitr/restauration-pitr/) avant d’en avoir besoin.
