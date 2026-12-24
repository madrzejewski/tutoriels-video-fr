# Règles pour les sessions IA

Le README fait référence : lire sa section « Contenu », et « Ajouter ou modifier un contenu ».

## Quand on ajoute ou modifie du contenu

- `/llms.txt` et `/llms-full.txt` doivent suivre chaque ajout, retrait ou modification d'article
  ou de page. Ils sont générés au build (`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`,
  `src/lib/llms.ts`) : ne jamais les écrire à la main, vérifier que le contenu y figure.
- Un article doit avoir une `description` utilisable telle quelle comme résumé, des dates
  `date`/`updated` justes et une catégorie indexée. S'il appartient à une série, l'ajouter à
  `src/data/home.json`.
- Un nouveau type de contenu (autre collection, page hors `src/content/pages/`) s'ajoute à
  `llmsContent()` dans `src/lib/llms.ts`.
- Toujours finir par `npm run check`, `npm run build` puis `npm run verify` : verify échoue si
  une URL des sitemaps manque dans l'un des deux fichiers llms, ou s'ils listent une URL morte.
