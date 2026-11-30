/*
 * Génère les parties de la config Nginx qui viennent des données WordPress :
 *   deploy/nginx/maps.conf       (contexte http) /?p=ID, /?page_id=ID, /?cat=ID
 *   deploy/nginx/redirects.conf  (contexte server) contenus retirés : 410 et 301
 * Sources : wordpress-export/{redirects,removed_content,posts,pages,categories}.json
 *
 *   docker compose run --rm web npm run nginx:gen
 *
 * Les fichiers générés sont versionnés : relancer après un nouvel export.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = async f => JSON.parse(await fs.readFile(path.join(root, 'wordpress-export', f), 'utf8'));

const redirects = (await read('redirects.json')).items.filter(r => r.enabled);
const removed = await read('removed_content.json');
const posts = await read('posts.json');
const pages = await read('pages.json');
const categories = await read('categories.json');

const header = what => `# ${what}\n# Fichier généré par scripts/gen-nginx.mjs à partir de wordpress-export/ : ne pas modifier à la main.\n\n`;

// ---------------------------------------------------------------- règles 410 / 301
// Union de redirects.json (extension Redirection) et removed_content.json.
const rules = new Map();
for (const r of redirects) {
  const target = r.action_code === 301 ? r.action_data?.url : null;
  rules.set(r.url, { code: r.action_code, target, why: r.title });
}
for (const r of removed) {
  const existing = rules.get(r.path);
  if (existing && (existing.code !== r.code || (existing.target ?? null) !== (r.target ?? null))) {
    throw new Error(`Règles contradictoires pour ${r.path} : ${existing.code} ${existing.target} / ${r.code} ${r.target}`);
  }
  rules.set(r.path, { code: r.code, target: r.target, why: `${r.kind === 'pages' ? 'page' : 'article'} ${r.id} : ${r.title}` });
}

const catById = new Map(categories.map(c => [c.id, c]));
const catPath = c => (c.parent ? `${catPath(catById.get(c.parent))}/${c.slug}` : c.slug);

let redirectsConf = header('Contenus retirés du site WordPress (2026) : 410 Gone, ou 301 vers le tutoriel qui les remplace.');
redirectsConf += '# Les deux formes (avec et sans barre finale) répondent directement, sans 301 intermédiaire.\n\n';
for (const [url, r] of [...rules].sort(([a], [b]) => a.localeCompare(b))) {
  const action = r.code === 410 ? 'return 410;' : `return 301 ${r.target};`;
  const bare = url.replace(/\/$/, '');
  redirectsConf += `# ${r.why.replace(/\s+/g, ' ')}\n`;
  redirectsConf += `location = ${url} { ${action} }\n`;
  redirectsConf += `location = ${bare} { ${action} }\n`;
}
// Catégories vides (non générées) : vers l'accueil.
for (const c of categories.filter(c => c.count === 0)) {
  redirectsConf += `# catégorie vide « ${c.name} »\n`;
  redirectsConf += `location ~ ^/category/${catPath(c)}(/.*)?$ { return 301 /; }\n`;
}

// ---------------------------------------------------------------- maps (?p=, ?page_id=, ?cat=, /tag/)
const line = (key, value, comment) => `    ${key.padEnd(12)} ${value};${comment ? `  # ${comment}` : ''}\n`;

let maps = header('Anciennes URL WordPress à paramètres. Contexte http (inclus avant les blocs server).');
maps += '# Valeur « 410 » : contenu retiré. Sinon : chemin de destination (301).\n\n';

maps += 'map $arg_p $tv_redirect_p {\n    default      "";\n';
for (const p of posts) maps += line(String(p.id), `/${p.slug}/`);
for (const r of removed.filter(r => r.kind === 'posts')) maps += line(String(r.id), r.code === 410 ? '410' : r.target, 'retiré');
maps += '}\n\n';

maps += 'map $arg_page_id $tv_redirect_page {\n    default      "";\n';
for (const p of pages) maps += line(String(p.id), p.slug === 'accueil' ? '/' : `/${p.slug}/`);
for (const r of removed.filter(r => r.kind === 'pages')) maps += line(String(r.id), r.code === 410 ? '410' : r.target, 'retiré');
maps += '}\n\n';

maps += 'map $arg_cat $tv_redirect_cat {\n    default      "";\n';
for (const c of categories) maps += line(String(c.id), c.count > 0 ? `/category/${catPath(c)}/` : '/');
maps += '}\n\n';

await fs.mkdir(path.join(root, 'deploy/nginx'), { recursive: true });
await fs.writeFile(path.join(root, 'deploy/nginx/redirects.conf'), redirectsConf);
await fs.writeFile(path.join(root, 'deploy/nginx/maps.conf'), maps);
console.log(`redirects.conf : ${rules.size} contenus retirés (${[...rules.values()].filter(r => r.code === 410).length} en 410, ${[...rules.values()].filter(r => r.code === 301).length} en 301).`);
console.log(`maps.conf : ${posts.length + removed.filter(r => r.kind === 'posts').length} ?p=, ${pages.length} ?page_id=, ${categories.length} ?cat=.`);
