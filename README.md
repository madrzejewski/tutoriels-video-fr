# Tutoriels-Video

Le code de https://www.tutoriels-video.fr/, un site de tutoriels Linux, Ubuntu et serveurs que
j'ai lancé en 2009, quand j'étais encore étudiant. Pendant longtemps c'était un WordPress.
Aujourd'hui c'est un site statique : Astro génère les pages HTML, un Nginx en conteneur Podman
rootless les sert derrière Nginx Proxy Manager, et GitHub Actions déploie avec Ansible. Pas de
PHP, pas de base de données, pas de service à côté.

Le site est en lecture seule : les 44 articles ont été remis à jour en 2026 pour rester utiles,
mais les nouveaux contenus se passent sur [madrzejewski.com](https://madrzejewski.com/).

Voir l'article qui parle de cette migration vers Astro avec l'aide de Claude Code : 
[Migrer un vieux WordPress vers Astro avec Claude Code](https://madrzejewski.com/articles/migrer-wordpress-vers-astro-avec-claude-code/)

## Une migration faite avec l'IA

Je le dis franchement, la migration de WordPress vers Astro a été faite avec l'IA, en
l'occurrence [Claude Code](https://claude.com/claude-code). Moi j'ai donné la direction, relu le
rendu et demandé les corrections. Le code de ce dépôt a été écrit par Claude, et chaque commit
le signale avec sa ligne `Co-Authored-By`.

Ça s'est fait en deux temps.

**Le ménage dans le WordPress.** Les 44 articles ont d'abord été mis à jour avec l'aide d'une IA,
directement dans WordPress. Chacun commence par une note qui le dit (« Article mis à jour le
30 novembre 2026 avec l'aide d'une IA ») avec un lien vers la version d'origine, archivée telle
quelle dans `public/wp-content/uploads/2026/11/archive-*`. Une session Claude Code a ensuite fait
le tri : contenus retirés (en 410 ou redirigés), vidéos Dailymotion remplacées par des miniatures
parce que leur lecteur ne s'intègre plus, puis export de tout le contenu par l'API REST de
WordPress (le dossier `wordpress-export/`) avec une note de passation.

**La version Astro.** Une deuxième session (Claude Opus 5.5) est partie de cette note et d'un
cahier des charges assez court : un design simple et moderne, Docker pour le dev comme sur mon
site pro, les mêmes URL pour ne rien perdre côté SEO, une recherche locale, Nginx avec toutes les redirections
et un déploiement GitHub Actions vers un compte Linux. Elle a écrit le script d'import, le thème,
la config Nginx, la CI et les scripts de vérification. Ensuite on a fait des allers-retours : un
sommaire qui suit la lecture, les dates de mise à jour, la note « lecture seule », des images à
la une pour les articles qui n'en avaient pas, la mesure d'audience, moins de liens répétés vers
mon site, les vidéos chargées au clic, le WebP, l'accessibilité, un bouton thème clair/sombre,
et pour finir un déploiement avec Ansible dans un conteneur Podman, sur le même principe que
mon site pro.

Ce qui m'importait, c'est que l'IA ne travaille pas à l'aveugle. Elle avait de quoi vérifier ce
qu'elle faisait, et ces outils sont dans le dépôt :

- `npm run verify` compare le build aux sitemaps du WordPress en ligne et aux redirections, puis
  interroge un vrai Nginx lancé avec la config du dépôt (environ 150 requêtes : codes, cibles des
  301, en-têtes) ;
- `scripts/visual-check.mjs` prend des captures en mobile et en bureau, en clair et en sombre,
  et signale tout débordement horizontal ;
- `scripts/a11y-check.mjs` passe axe-core (WCAG 2.1 AA) sur les pages types.

Et ça a servi, parce que le HTML d'un WordPress de 2009 réserve des surprises. Des `<em>` jamais
fermés dans les blocs vidéo mettaient tout le reste de l'article en italique. Le pare-feu de
l'hébergement refusait toute URL contenant « suphp ». Un PNG s'appelait `.gif`. L'export des
étiquettes s'arrêtait à 100. Tout ça est réparé ou contourné dans l'import, qui liste à la fin
ce qu'il a corrigé.

Les images à la une refaites ne sont pas générées par une IA d'image : c'est un gabarit HTML
(rubrique, titre court, une commande tirée de l'article) rendu en JPEG par Chromium,
`scripts/make-covers.mjs`.

## Dev

Tout tourne dans Docker, rien à installer à part Docker Compose.

```bash
docker compose up web                               # http://localhost:4321/
docker compose run --rm web npm run build           # site dans dist/
docker compose run --rm web npm run check           # TypeScript et Astro
```

La recherche n'existe qu'après un build (l'index Pagefind est généré à la fin).
Pour voir le site comme en production, avec la vraie config Nginx :

```bash
docker compose --profile nginx up -d nginx          # http://localhost:8088/ (NGINX_PORT pour changer)
docker compose run --rm web npm run verify -- --nginx http://nginx:8080
docker compose --profile tools run --rm browser     # captures mobile et bureau dans .artifacts/screens/
docker compose --profile tools run --rm browser node scripts/a11y-check.mjs   # audit WCAG 2.1 AA et poids des pages
```

## Contenu

| Dossier | Contenu |
|---|---|
| `src/content/posts/` | les 44 articles en Markdown (frontmatter : titre, description, dates, catégories, image à la une, archive) |
| `src/content/pages/a-propos.md` | la page À propos |
| `src/data/home.json` | l'accueil, organisé par séries |
| `src/data/categories.json` | les catégories, leurs titres et descriptions SEO |
| `public/wp-content/uploads/` | les images et archives réellement utilisées, aux chemins WordPress |
| `public/tutoriel/` | les supports de cours (PDF, ODP, ZIP) liés dans les articles |
| `public/images/une/` | les images à la une refaites et l'image de partage du site (`site.jpg`), générées |
| `public/images/youtube/` | les vignettes des vidéos YouTube (lecteur chargé au clic) |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | icônes (les deux dernières générées à partir du SVG) |
| `scripts/covers/covers.json` | le contenu des images à la une : rubrique, titre court, commande ou schéma |
| `wordpress-export/` | l'export WordPress, réduit aux champs dont l'import a besoin |

Ces fichiers viennent d'un import rejouable. Depuis la migration, **les fichiers Markdown sont
la source** : un nouvel import les écraserait, il refuse donc de tourner sans `--force`.

```bash
docker compose run --rm web npm run import -- --force   # wordpress-export/ → Markdown + données (écrase)
docker compose run --rm web npm run uploads         # télécharge les fichiers manquants depuis le site en ligne
docker compose run --rm web npm run nginx:gen       # wordpress-export/ → deploy/nginx/{maps,redirects}.conf
docker compose --profile tools run --rm --no-deps browser node scripts/make-covers.mjs   # images à la une
```

L'import (`scripts/import-wordpress.mjs`) part du HTML rendu par WordPress : il retire l'ancien
sommaire (Astro génère le sien), convertit les blocs Pastacode en blocs de code colorés au build,
remplace les vidéos YouTube par une vignette locale et Dailymotion par sa miniature cliquable,
garde la note de mise à jour et le lien vers l'archive d'origine, et normalise les liens internes
en chemins relatifs. Les liens « Télécharger la vidéo » vers `/videos/` sont retirés : les
fichiers ne sont plus hébergés.

### Ajouter ou modifier un contenu

`/llms.txt` et `/llms-full.txt` se mettent à jour tout seuls : ils sont générés au build à
partir des collections (`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`, briques communes
dans `src/lib/llms.ts`). Ils ne s'éditent jamais à la main. Pour qu'un contenu y apparaisse
correctement :

- un article a un `title`, une `description` (elle sert aussi de résumé pour les IA), des dates
  `date`/`updated` justes et au moins une catégorie indexée dans `categories` ;
- s'il fait partie d'une série, son slug va dans la bonne section de `src/data/home.json` (sinon
  il tombe dans « Autres tutoriels » de `llms.txt`) ;
- un nouveau type de contenu (une autre collection, une nouvelle page hors `src/content/pages/`)
  doit être ajouté à `llmsContent()` dans `src/lib/llms.ts`.

`npm run verify` échoue si une URL des sitemaps manque dans l'un des deux fichiers, si un fichier
liste une URL qui n'existe pas, est en noindex ou en double, ou si le total annoncé est faux.

Pour ajouter une image à la une : une entrée dans `scripts/covers/covers.json`, puis générer les
images et relancer l'import.

Points connus :

- `/wp-content/uploads/2011/08/logo_tutoriel_suphp_securite.png` n'a pas pu être téléchargé
  (le pare-feu de l'hébergement actuel répond 403 sur « suphp »). L'image est retirée de
  l'article sur suEXEC. Pour la remettre : copier le fichier par FTP au même chemin dans
  `public/`, l'enlever de `UNAVAILABLE_UPLOADS` dans le script d'import, relancer l'import.
- Deux liens déjà morts sur le WordPress sont retirés (`/tutoriel/ftp/`, `/quels-tutoriels-vous-plairaient/`).
- Une vidéo YouTube refuse l'intégration : elle s'affiche en lien vers YouTube.

## Articles

Après une vraie modification d'un article (pas une coquille), mettre sa date à jour :

```bash
docker compose run --rm web npm run touch -- <slug>
```

C'est le champ `updated:` du frontmatter : il s'affiche (« Mis à jour le ») et part dans le
JSON-LD, le flux RSS et le sitemap. La CI affiche un avertissement si un article a changé sans
que cette date bouge.

- **Vidéos YouTube** : l'article n'affiche qu'une vignette locale avec un bouton lecture, le
  lecteur (`youtube-nocookie.com`) n'est chargé qu'au clic (`src/components/VideoFacade.astro`).
  Aucune requête vers YouTube avant, et sans JavaScript le lien ouvre la vidéo sur YouTube.
- **Images** : au build, chaque JPEG/PNG reçoit une version WebP (gardée si elle est au moins
  10 % plus légère) et les `<img>` passent dans un `<picture>` (`src/lib/webp.mjs`). Les
  originaux restent aux chemins WordPress. Environ 10 Mo → 4,3 Mo.
- **Sommaire** : généré à partir des titres h2/h3, en colonne collante sur grand écran, en barre
  dépliable sur mobile, avec la section en cours surlignée (`src/components/Toc.astro`).
  Temps de lecture à 200 mots par minute.

Le JavaScript côté navigateur se limite à la recherche, au sommaire, au lecteur vidéo, au bouton
de thème et à la mesure d'audience. Pas de framework.

- **Recherche** : la barre de l'en-tête mène à `/recherche/`, qui reste hors des index (`noindex`,
  hors sitemap, aucun lien vers elle).

- **Thème** : clair ou sombre selon le système, ou celui choisi avec le bouton de l'en-tête
  (gardé dans `localStorage`, appliqué dans le `<head>` avant l'affichage pour éviter un flash).
  Sans JavaScript, le bouton est caché et le système décide.

## SEO

- title, meta description, canonical, Open Graph, `robots` par page (`src/layouts/Base.astro`) ;
- JSON-LD : Article, WebPage, BreadcrumbList, WebSite et Person (même `@id` que sur madrzejewski.com, `url` vers sa page À propos) ;
- sitemaps aux noms de Yoast (`/sitemap_index.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`,
  `/category-sitemap.xml`), pour que les déclarations de la Search Console restent valides ;
- `/robots.txt` (robots d'IA explicitement autorisés), `/llms.txt` et `/llms-full.txt`, flux RSS sur `/feed/` ;
- seules les 4 catégories indexées sur WordPress sont indexables, les autres sont en `noindex` ;
- dates de publication et de mise à jour dans la page, le JSON-LD, les balises `article:*`, le
  flux RSS et les sitemaps (`<lastmod>` = mise à jour).

## Mesure d'audience

[Umami](https://umami.is/), côté navigateur seulement, sur une instance que j'héberge déjà. Le
script n'est ajouté au build que si ces deux **variables** GitHub sont définies (des variables,
pas des secrets : elles finissent dans le HTML) :

| Variable | Contenu |
|---|---|
| `PUBLIC_ANALYTICS_URL` | URL de l'instance Umami, sans « / » final |
| `PUBLIC_ANALYTICS_WEBSITE_ID` | ID du site dans Umami |

Réglé pour rester dans l'exemption de consentement de la CNIL : pas de cookie, Do Not Track et
Global Privacy Control respectés, paramètres d'URL et ancres jamais envoyés, seul le domaine de
production est compté. Le pied de page le mentionne avec un bouton « Ne plus être compté ».

## Serveur et déploiement

Le détail (préparation du serveur, variables et secrets GitHub, retour arrière) est dans
[`deploy/README.md`](deploy/README.md). En bref :

```text
Internet ──► Nginx Proxy Manager (TLS) ──► 127.0.0.1:18500 ──► conteneur Nginx (Podman rootless)
                                                              sous l'utilisateur tutoriels-video
```

- **Ce qui n'est pas ici** : l'utilisateur Linux `tutoriels-video`, le port 18500 ouvert à NPM,
  l'hôte NPM (`www` + apex), son certificat (TLS, HSTS, Cloudflare) et la surveillance
  appartiennent au dépôt `infra-alexis` (son registre des sites, `docs/sites.md`). Ce dépôt ne
  parle jamais à NPM : il ne déploie que le contenu, sous son utilisateur.
- **Le serveur** : sous `tutoriels-video`, `deploy/bootstrap-root.sh` autorise la clé de la CI
  (une fois, en root). Le site vit dans `/home/tutoriels-video/site/` : une release par
  déploiement, et un lien `current` vers celle en ligne.
- **Le conteneur** : Nginx officiel, décrit par un quadlet (systemd `--user`), qui n'écoute que
  sur le loopback. Il fait toutes les redirections SEO ; NPM fait le TLS et le http → https.
- **Le déploiement** : à chaque push sur `main`, `.github/workflows/deploy.yml` construit le
  site, lance `astro check` et la vérification des URL contre un Nginx de test (même image,
  mêmes montages que la production), puis `ansible-playbook deploy/site.yml`. La release part
  en rsync, `current` bascule d'un seul renommage : pas de coupure, et pas de redémarrage du
  conteneur sauf si son unité change. Le playbook vérifie ensuite, sur le port local du
  conteneur, que le site répond et que les redirections marchent. Les pull requests font tout
  sauf le déploiement.

Variables et secrets GitHub :

| Nom | Type | Contenu |
|---|---|---|
| `DEPLOY_HOST` | variable | nom ou IP du serveur |
| `DEPLOY_PORT` | variable | port SSH (facultatif, 22 par défaut) |
| `DEPLOY_KNOWN_HOSTS` | variable | ligne(s) `known_hosts` du serveur |
| `PUBLIC_ANALYTICS_URL`, `PUBLIC_ANALYTICS_WEBSITE_ID` | variables | Umami (voir plus haut) |
| `DEPLOY_SSH_KEY` | secret (environnement `production`) | clé privée de déploiement |

Config Nginx (`deploy/nginx/`) :

| Fichier | Rôle |
|---|---|
| `conf.d/default.conf` | blocs server : apex → www, `root`, redirections relatives, IP du visiteur |
| `site.conf` | règles du site : `/?p=`, `/?s=`, pagination, `/tag/`, `/author/`, `/wp-*`, `/xmlrpc.php`, `/videos/` (410), barre finale, flux, cache |
| `redirects.conf` | 410 et 301 des contenus retirés (généré) |
| `maps.conf` | `/?p=ID`, `/?page_id=ID`, `/?cat=ID` (généré) |
| `headers.conf` | en-têtes de sécurité communs |

Le passage du WordPress à ce serveur : [`docs/bascule-dns.md`](docs/bascule-dns.md).
