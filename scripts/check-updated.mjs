/*
 * CI : signale (avertissement GitHub, sans faire échouer le build) les
 * articles dont le texte a changé dans le dernier commit sans que leur date
 * `updated:` ait bougé. Il suffit alors de lancer npm run touch -- <slug>.
 * Nécessite git et l'historique du commit précédent (fetch-depth: 2).
 */
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
let files;
try {
  files = git('diff', '--name-only', 'HEAD~1', 'HEAD', '--', 'src/content/posts', 'src/content/pages').split('\n').filter(f => f.endsWith('.md'));
} catch {
  console.log('Pas de commit précédent disponible : vérification des dates ignorée.');
  process.exit(0);
}
let warned = 0;
for (const file of files) {
  let diff;
  try { diff = git('diff', '-U0', 'HEAD~1', 'HEAD', '--', file); } catch { continue; }
  const changed = diff.split('\n').filter(l => /^[+-](?![+-])/.test(l));
  if (!changed.length) continue;
  const datesTouched = changed.some(l => /^[+-]updated: /.test(l));
  const isNew = diff.includes('new file mode');
  if (!datesTouched && !isNew) {
    console.log(`::warning file=${file}::Contenu modifié sans changer « updated: » (npm run touch -- ${file})`);
    warned++;
  }
}
console.log(`${files.length} fichier(s) de contenu modifié(s), ${warned} sans date de mise à jour.`);
