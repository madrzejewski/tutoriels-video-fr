import { defineConfig } from 'astro/config';
import { pagefindIndex } from './src/lib/pagefind.mjs';
import { codeTitle } from './src/lib/shiki-title.mjs';
import { webpImages } from './src/lib/webp.mjs';
import { externalLinks } from './src/lib/external-links.mjs';

// Domaine canonique : toutes les URL absolues (canonical, Open Graph, sitemap,
// flux RSS, JSON-LD) en dépendent.
export default defineConfig({
  site: 'https://www.tutoriels-video.fr',
  output: 'static',
  // Les URL WordPress finissent par « / » : /<slug>/, /category/<slug>/.
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // Coloration du code à la génération (aucun JS dans le navigateur).
    // Pastacode appelait « apacheconf » ce que Shiki appelle « apache ».
    shikiConfig: { theme: 'github-dark', transformers: [codeTitle], langAlias: { apacheconf: 'apache' } },
  },
  // Réécritures du HTML d'abord (WebP, nofollow des liens externes), l'index de
  // recherche ensuite.
  integrations: [webpImages(), externalLinks(), pagefindIndex()],
  vite: {
    server: {
      watch: {
        // Le dossier du projet est monté dans le conteneur : sondage des
        // fichiers sources seulement, une fois par seconde.
        usePolling: true,
        interval: 1000,
        ignored: ['**/dist/**', '**/wordpress-export/**', '**/public/wp-content/**', '**/public/tutoriel/**'],
      },
    },
  },
});
