/*
 * Met la date de mise à jour (frontmatter `updated:`) d'un ou plusieurs
 * articles à maintenant. C'est elle qui s'affiche (« Mis à jour le »), qui
 * part dans le JSON-LD, le flux RSS (<atom:updated>) et le sitemap (<lastmod>).
 *
 *   docker compose run --rm web npm run touch -- connexion-ssh-sans-mot-passe-keygen
 *   docker compose run --rm web npm run touch -- src/content/posts/a.md src/content/pages/a-propos.md
 *
 * À lancer après une vraie modification du contenu, pas pour une coquille.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
if (!args.length) {
  console.error('Usage : npm run touch -- <slug ou fichier .md> [...]');
  process.exit(1);
}
const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
let failed = false;
for (const arg of args) {
  const candidates = arg.endsWith('.md')
    ? [path.resolve(root, arg)]
    : [path.join(root, 'src/content/posts', `${arg}.md`), path.join(root, 'src/content/pages', `${arg}.md`)];
  const file = (await Promise.all(candidates.map(async f => ((await fs.stat(f).catch(() => null)) ? f : null)))).find(Boolean);
  if (!file) { console.error(`✗ ${arg} : introuvable`); failed = true; continue; }
  const text = await fs.readFile(file, 'utf8');
  if (!/^updated: .*$/m.test(text)) { console.error(`✗ ${arg} : pas de champ updated`); failed = true; continue; }
  await fs.writeFile(file, text.replace(/^updated: .*$/m, `updated: ${now}`));
  console.log(`✓ ${path.relative(root, file)} : updated: ${now}`);
}
if (failed) process.exit(1);
