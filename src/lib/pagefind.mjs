/*
 * Génère l'index de recherche Pagefind juste après `astro build`, à partir du
 * HTML construit, dans dist/pagefind/. Aucun service : le navigateur ne
 * télécharge que les morceaux d'index utiles à sa recherche.
 * Seuls les éléments marqués `data-pagefind-body` sont indexés (articles et
 * page À propos). L'index n'existe pas sous `astro dev` : tester sur un build.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as pagefind from 'pagefind';

export function pagefindIndex() {
  return {
    name: 'pagefind-index',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const site = fileURLToPath(dir);
        const fail = (step, errors) => { throw new Error(`Pagefind (${step}) : ${errors.join(' ; ')}`); };
        try {
          const { index, errors } = await pagefind.createIndex({ forceLanguage: 'fr' });
          if (!index) fail('création', errors);
          const added = await index.addDirectory({ path: site });
          if (added.errors.length) fail('indexation', added.errors);
          const written = await index.writeFiles({ outputPath: path.join(site, 'pagefind') });
          if (written.errors.length) fail('écriture', written.errors);
          logger.info(`Index de recherche généré (${added.page_count} pages HTML lues).`);
        } finally {
          await pagefind.close();
        }
      },
    },
  };
}
