---
title: "Un générateur de données pour remplir vos bases de données"
description: "Remplir une base de données de test avec de fausses données réalistes : generatedata.com, toujours en ligne, et les bibliothèques Faker pour PHP et Python."
date: 2010-09-03T05:59:52Z
updated: 2026-11-30T08:49:26Z
categories: ["autres"]
image: {"src":"/wp-content/uploads/2010/09/random.jpg","width":1140,"height":300,"alt":"générateur aléatoire données bdd"}
archive: "/wp-content/uploads/2026/11/archive-un-generateur-de-donnees-pour-remplir-vos-bd-original.html"
aiUpdate: true
wpId: 1034
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 3 septembre 2010 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-un-generateur-de-donnees-pour-remplir-vos-bd-original.html">télécharger l’article original</a>.</p></aside>

Quand on développe un site, on a forcément besoin de remplir sa base de données (BDD) avec de fausses données pour faire des tests en local.

Pour du faux texte, on pense tout de suite à Lorem Ipsum. Mais pour remplir une table avec des champs classiques (nom, prénom, numéro de téléphone, adresse mail…), on est vite bloqué, et on finit par tout taper à la main. On perd du temps, et on ne crée jamais assez d’entrées : en général 5 ou 6 si on est courageux, puis on arrête.

## GenerateData, le « lorem ipsum pour BDD »

En 2010, grâce à un article de Korben, j’étais tombé sur GenerateData. C’est un outil qui génère des données pour vos tables, en choisissant le type de chaque champ. Une capture sera plus parlante (elle montre l’interface de l’époque) :

<a href="/wp-content/uploads/2010/09/exemple-donnees1.jpg"><img src="/wp-content/uploads/2010/09/exemple-donnees1-560x172.jpg" alt="exemple-donnees" width="560" height="172" class="aligncenter" srcset="/wp-content/uploads/2010/09/exemple-donnees1-560x172.jpg 560w, /wp-content/uploads/2010/09/exemple-donnees1-300x92.jpg 300w, /wp-content/uploads/2010/09/exemple-donnees1.jpg 882w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>

Sur cette capture, je génère 100 entrées cohérentes : des noms dans le champ nom, des adresses mail dans le champ email, et ainsi de suite. Les villes et les numéros de téléphone suivaient le modèle américain, mais restaient « valides ».

Voilà ce que j’obtenais en sortie, en choisissant le format SQL (d’autres formats sont proposés) :

_<a href="/wp-content/uploads/2010/09/donnees1.jpg"><img src="/wp-content/uploads/2010/09/donnees1-560x263.jpg" alt="donnees" width="560" height="263" class="aligncenter" srcset="/wp-content/uploads/2010/09/donnees1-560x263.jpg 560w, /wp-content/uploads/2010/09/donnees1-300x141.jpg 300w, /wp-content/uploads/2010/09/donnees1.jpg 804w" sizes="(max-width: 560px) 100vw, 560px" loading="lazy" decoding="async"></a>(j’ai coupé la capture, sinon j’avais 100 lignes…)_

Il ne restait plus qu’à coller ce code dans phpMyAdmin pour avoir une table `myTable` avec 100 entrées différentes.

## Ce qui a changé depuis 2010

GenerateData existe toujours, sur [generatedata.com](https://generatedata.com/). L’interface a été refaite, et l’export propose maintenant SQL, CSV, JSON ou XML, entre autres. Le projet est toujours open source, son [code est sur GitHub](https://github.com/benkeen/generatedata) si vous voulez l’installer sur votre propre serveur.

Depuis, une autre approche est devenue courante : générer les données directement depuis le code, avec une bibliothèque « Faker ». Elle existe pour la plupart des langages, et elle sait produire des données à la française (noms, adresses, numéros de téléphone, voire numéros SIRET), ce que GenerateData ne faisait pas à l’époque. En PHP, c’est `fakerphp/faker` :

```bash title="Installer Faker pour PHP"
composer require --dev fakerphp/faker
```

```php title="Générer des personnes avec Faker"
<?php
require 'vendor/autoload.php';

$faker = Faker\Factory::create('fr_FR');

for ($i = 0; $i < 100; $i++) {
    echo $faker->firstName(), ' ', $faker->lastName(), ' - ',
         $faker->email(), ' - ', $faker->phoneNumber(), ' - ', $faker->city(), "\n";
}
```

En Python, le paquet s’appelle simplement `Faker` (`pip install Faker`), avec la même idée : `Faker('fr_FR').name()`. L’avantage par rapport à un fichier SQL généré une fois pour toutes, c’est qu’on peut recréer une base de test à la demande, par exemple dans les jeux de données (fixtures) d’un framework comme Symfony ou Laravel.

_(Image à la une : Shooting dice)_
