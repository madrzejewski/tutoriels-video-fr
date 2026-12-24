/*
 * Vérifie que le site construit (dist/) garde toutes les URL du WordPress.
 *
 *   docker compose run --rm web npm run verify
 *       Contrôles sur les fichiers : URL indexées présentes, contenus retirés
 *       absents du build et couverts par une règle Nginx, ?p=ID, liens internes,
 *       ancres, canonical, liens externes en nofollow (sauf mes sites), sitemaps,
 *       llms.txt et llms-full.txt (tous les contenus, aucune URL morte).
 *
 *   docker compose --profile nginx up -d nginx
 *   docker compose run --rm web npm run verify -- --nginx http://nginx:8080
 *       En plus : requêtes HTTP sur la vraie config Nginx (deploy/nginx/),
 *       codes de réponse et destinations des redirections.
 *
 * Sort en erreur (code 1) au premier problème trouvé dans une catégorie, avec
 * la liste complète.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import { anchors as linkTags, isExternal } from '../src/lib/external-links.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const exp = path.join(root, 'wordpress-export');
const ORIGIN = 'https://www.tutoriels-video.fr';
const nginxIdx = process.argv.indexOf('--nginx');
const nginxBase = nginxIdx > -1 ? process.argv[nginxIdx + 1] : null;

const readJson = async f => JSON.parse(await fs.readFile(path.join(exp, f), 'utf8'));
const exists = async p => fs.stat(p).then(s => s.isFile(), () => false);
const locs = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
const toPath = url => new URL(url, ORIGIN).pathname;
const pageFile = p => path.join(dist, decodeURIComponent(p), p.endsWith('/') ? 'index.html' : '');

let failures = 0;
function section(title, problems, okMsg) {
  if (problems.length) {
    failures++;
    console.log(`✗ ${title} : ${problems.length} problème(s)`);
    for (const p of problems.slice(0, 50)) console.log(`    - ${p}`);
    if (problems.length > 50) console.log(`    … et ${problems.length - 50} autres`);
  } else {
    console.log(`✓ ${title}${okMsg ? ` (${okMsg})` : ''}`);
  }
}

if (!(await exists(path.join(dist, 'index.html')))) {
  console.error('dist/ est vide : lancer d\'abord npm run build.');
  process.exit(1);
}

// ------------------------------------------------------------------ 1. URL indexées du site en ligne
const liveUrls = [];
for (const f of ['live-post-sitemap.xml', 'live-page-sitemap.xml', 'live-category-sitemap.xml']) {
  liveUrls.push(...locs(await fs.readFile(path.join(exp, f), 'utf8')).map(toPath));
}
{
  const missing = [];
  for (const p of liveUrls) if (!(await exists(pageFile(p)))) missing.push(p);
  section('URL des sitemaps WordPress présentes dans le build', missing, `${liveUrls.length} URL`);
}

// ------------------------------------------------------------------ 2. Contenus retirés
const redirects = (await readJson('redirects.json')).items.filter(r => r.enabled);
const removed = await readJson('removed_content.json');
const redirectsConf = await fs.readFile(path.join(root, 'deploy/nginx/redirects.conf'), 'utf8');
const expected = new Map();
for (const r of redirects) expected.set(r.url, { code: r.action_code, target: r.action_data?.url ?? null });
for (const r of removed) expected.set(r.path, { code: r.code, target: r.target ?? null });
{
  const problems = [];
  for (const [url, r] of expected) {
    for (const variant of [url, url.replace(/\/$/, '')]) {
      const action = r.code === 410 ? 'return 410;' : `return 301 ${r.target};`;
      if (!redirectsConf.includes(`location = ${variant} { ${action} }`)) problems.push(`${variant} : pas de règle « ${action} » dans deploy/nginx/redirects.conf`);
    }
    if (await exists(pageFile(url))) problems.push(`${url} : retiré (${r.code}) mais présent dans le build`);
    if (r.code === 301 && !(await exists(pageFile(r.target)))) problems.push(`${url} : la destination ${r.target} n'existe pas dans le build`);
  }
  section('Contenus retirés : règle Nginx 410/301 et absents du build', problems, `${expected.size} URL`);
}

// ------------------------------------------------------------------ 3. /?p=ID
const posts = await readJson('posts.json');
const maps = await fs.readFile(path.join(root, 'deploy/nginx/maps.conf'), 'utf8');
{
  const problems = [];
  for (const p of posts) {
    if (!new RegExp(`^\\s+${p.id}\\s+/${p.slug}/;`, 'm').test(maps)) problems.push(`?p=${p.id} → /${p.slug}/ absent de maps.conf`);
    if (!(await exists(pageFile(`/${p.slug}/`)))) problems.push(`/${p.slug}/ (ID ${p.id}) absent du build`);
  }
  for (const r of removed.filter(r => r.kind === 'posts')) {
    if (!new RegExp(`^\\s+${r.id}\\s+${r.code === 410 ? '410' : r.target};`, 'm').test(maps)) problems.push(`?p=${r.id} (retiré) absent de maps.conf`);
  }
  section('Anciennes URL /?p=ID couvertes', problems, `${posts.length + removed.filter(r => r.kind === 'posts').length} ID`);
}

// ------------------------------------------------------------------ 4. Pages du build : liens, ancres, canonical
const htmlFiles = [];
async function walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!['pagefind', 'wp-content', 'tutoriel', '_astro'].includes(e.name)) await walk(full); }
    else if (e.name.endsWith('.html')) htmlFiles.push(full);
  }
}
await walk(dist);

const pages = new Map();
for (const file of htmlFiles) {
  const rel = '/' + path.relative(dist, file).replace(/index\.html$/, '');
  pages.set(rel, await fs.readFile(file, 'utf8'));
}
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
{
  const broken = new Set();
  const anchors = [];
  const canon = [];
  const nofound = [];
  for (const [p, html] of pages) {
    const isError = p === '/404.html' || p.startsWith('/erreur-410/');
    const pageIds = ids(html);
    // Liens et ressources internes (href, src, srcset).
    const refs = [
      ...[...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m => m[1]),
      ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap(m => m[1].split(',').map(s => s.trim().split(/\s+/)[0])),
    ];
    for (let ref of refs) {
      ref = ref.replace(/&amp;/g, '&');
      if (ref.startsWith(ORIGIN)) ref = ref.slice(ORIGIN.length) || '/';
      if (ref.startsWith('#')) {
        if (ref.length > 1 && !pageIds.has(decodeURIComponent(ref.slice(1)))) anchors.push(`${p} → ${ref}`);
        continue;
      }
      if (!ref.startsWith('/') || ref.startsWith('//')) continue;
      const [target, hash] = ref.split('#');
      const clean = target.split('?')[0];
      if (clean === '/feed/') { if (!(await exists(path.join(dist, 'feed/index.xml')))) broken.add(`${p} → ${ref}`); continue; }
      const file = clean.endsWith('/') ? path.join(dist, decodeURIComponent(clean), 'index.html') : path.join(dist, decodeURIComponent(clean));
      if (!(await exists(file))) { broken.add(`${p} → ${ref}`); continue; }
      if (hash && clean.endsWith('/')) {
        const targetHtml = pages.get(clean);
        if (targetHtml && !ids(targetHtml).has(decodeURIComponent(hash))) anchors.push(`${p} → ${ref}`);
      }
    }
    if (!isError) {
      const c = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      if (c !== ORIGIN + p) canon.push(`${p} : canonical ${c}`);
      if (!/<title>[^<]+<\/title>/.test(html)) nofound.push(`${p} : pas de <title>`);
      const noindex = /<meta name="robots" content="noindex/.test(html);
      if (!noindex && !/<meta name="description" content="[^"]+"/.test(html)) nofound.push(`${p} : pas de meta description`);
    }
  }
  section('Liens et ressources internes', [...broken], `${pages.size} pages HTML`);
  section('Ancres internes (#…)', anchors);
  section('Canonical = URL de la page', canon);
  section('Title et meta description', nofound);
}

// Liens externes : nofollow partout (archives wp-content/ comprises), jamais
// sur mes sites (OWN_DOMAINS de src/lib/external-links.mjs).
{
  const wrong = [];
  let count = 0;
  const all = async dir => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!['pagefind', '_astro'].includes(e.name)) await all(full); continue; }
      if (!e.name.endsWith('.html')) continue;
      const p = '/' + path.relative(dist, full);
      for (const [, href, rel] of linkTags(await fs.readFile(full, 'utf8'))) {
        const ext = isExternal(href);
        const nofollow = rel.some(v => v.toLowerCase() === 'nofollow');
        if (ext) count++;
        if (ext && !nofollow) wrong.push(`${p} → ${href} : pas de nofollow`);
        if (!ext && nofollow) wrong.push(`${p} → ${href} : nofollow sur un de mes sites`);
      }
    }
  };
  await all(dist);
  section('Liens externes en nofollow, sauf mes sites', wrong, `${count} liens externes`);
}

// ------------------------------------------------------------------ 5. Sitemaps du build
{
  const problems = [];
  const index = await fs.readFile(path.join(dist, 'sitemap_index.xml'), 'utf8');
  const listed = [];
  for (const sm of locs(index)) {
    const file = path.join(dist, toPath(sm));
    if (!(await exists(file))) { problems.push(`${sm} absent`); continue; }
    listed.push(...locs(await fs.readFile(file, 'utf8')).filter(u => !/\.(png|jpe?g|gif|webp)$/i.test(u)).map(toPath));
  }
  for (const p of listed) {
    const html = pages.get(p);
    if (!html) problems.push(`${p} listé mais absent du build`);
    else if (/<meta name="robots" content="noindex/.test(html)) problems.push(`${p} listé mais en noindex`);
  }
  const listedSet = new Set(listed);
  for (const [p, html] of pages) {
    if (p.endsWith('.html')) continue;
    const noindex = /<meta name="robots" content="noindex/.test(html);
    if (!noindex && !listedSet.has(p)) problems.push(`${p} indexable mais absent des sitemaps`);
  }
  for (const p of liveUrls) if (!listedSet.has(p)) problems.push(`${p} (sitemap WordPress) absent des nouveaux sitemaps`);
  for (const f of ['robots.txt', 'llms.txt', 'llms-full.txt', 'feed/index.xml']) if (!(await exists(path.join(dist, f)))) problems.push(`${f} absent`);
  const robots = await fs.readFile(path.join(dist, 'robots.txt'), 'utf8').catch(() => '');
  for (const f of ['llms.txt', 'llms-full.txt']) if (!robots.includes(`${ORIGIN}/${f}`)) problems.push(`robots.txt ne cite pas ${f}`);
  section('Sitemaps, robots.txt, llms.txt, flux RSS', problems, `${listed.length} URL dans les sitemaps`);

  // llms.txt et llms-full.txt suivent le contenu : chaque article et page des
  // sitemaps y est, et ils ne listent que des URL vivantes, sans doublon.
  const llmsProblems = [];
  const content = new Set(locs(await fs.readFile(path.join(dist, 'post-sitemap.xml'), 'utf8').catch(() => ''))
    .concat(locs(await fs.readFile(path.join(dist, 'page-sitemap.xml'), 'utf8').catch(() => '')))
    .filter(u => !/\.(png|jpe?g|gif|webp)$/i.test(u)).map(toPath).filter(p => p !== '/'));
  const known = new Set([...listedSet, '/feed/', '/llms.txt', '/llms-full.txt']);
  let count = 0;
  for (const f of ['llms.txt', 'llms-full.txt']) {
    const txt = await fs.readFile(path.join(dist, f), 'utf8').catch(() => '');
    const own = [...txt.matchAll(/https?:\/\/[^\s)<>"]+/g)].map(m => m[0]).filter(u => u.startsWith(ORIGIN + '/')).map(toPath);
    const linked = [...txt.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(m => m[1]).filter(u => u.startsWith(ORIGIN + '/')).map(toPath);
    for (const p of content) if (!linked.includes(p)) llmsProblems.push(`${f} : ${p} manque`);
    for (const p of new Set(own)) if (!known.has(p)) llmsProblems.push(`${f} : ${p} n'est pas une URL indexable du site`);
    const seen = new Set();
    for (const p of linked.filter(p => content.has(p))) {
      if (seen.has(p)) llmsProblems.push(`${f} : ${p} listé deux fois`);
      seen.add(p);
    }
    count += own.length;
  }
  const full = await fs.readFile(path.join(dist, 'llms-full.txt'), 'utf8').catch(() => '');
  const total = Number(full.match(/^## Articles \((\d+) au total\)/m)?.[1]);
  const nPosts = locs(await fs.readFile(path.join(dist, 'post-sitemap.xml'), 'utf8').catch(() => '')).filter(u => !/\.(png|jpe?g|gif|webp)$/i.test(u)).length;
  if (total !== nPosts) llmsProblems.push(`llms-full.txt annonce ${total} articles, le post-sitemap en a ${nPosts}`);
  section('llms.txt et llms-full.txt à jour', llmsProblems, `${content.size} contenus, ${count} liens vers le site`);
}

// ------------------------------------------------------------------ 6. Nginx (HTTP)
if (nginxBase) {
  const up = await fetch(nginxBase + '/', { signal: AbortSignal.timeout(5000) }).then(() => true, () => false);
  if (!up) {
    console.log(`✗ Nginx injoignable sur ${nginxBase} (docker compose --profile nginx up -d nginx, puis docker compose logs nginx)`);
    process.exit(1);
  }
  const cases = [
    // [chemin, code attendu, destination attendue (chemin + query) si redirection]
    ['/', 200],
    ['/a-propos/', 200],
    ['/a-propos', 301, '/a-propos/'],
    ['/se-connecter-en-ssh-a-un-serveur-dedie-ov/', 200],
    ['/se-connecter-en-ssh-a-un-serveur-dedie-ov', 301, '/se-connecter-en-ssh-a-un-serveur-dedie-ov/'],
    ['/category/serveur_dedie/', 200],
    ['/category/ubuntu/ubuntu-tutoriel-video/', 200],
    ['/category/webdev', 301, '/category/webdev/'],
    ['/category/ubuntu/page/2/', 301, '/category/ubuntu/'],
    ['/category/autres/non-classe/', 301, '/'],
    ['/category/webdev/feed/', 301, '/feed/'],
    ['/page/3/', 301, '/'],
    ['/?p=1449', 301, '/se-connecter-en-ssh-a-un-serveur-dedie-ov/'],
    ['/?p=29', 410],
    ['/?p=185', 301, '/comment-faire-un-serveur-upnp-avec-mediatomb/'],
    ['/?page_id=2', 301, '/a-propos/'],
    ['/?page_id=1751', 410],
    ['/?cat=375', 301, '/category/serveur_dedie/'],
    ['/?s=apache', 301, '/recherche/?q=apache'],
    ['/?feed=rss2', 301, '/feed/'],
    ['/feed/', 200],
    ['/feed', 301, '/feed/'],
    ['/comments/feed/', 301, '/feed/'],
    ['/se-connecter-en-ssh-a-un-serveur-dedie-ov/feed/', 301, '/se-connecter-en-ssh-a-un-serveur-dedie-ov/'],
    ['/se-connecter-en-ssh-a-un-serveur-dedie-ov/comment-page-2/', 301, '/se-connecter-en-ssh-a-un-serveur-dedie-ov/'],
    ['/accueil/', 301, '/'],
    ['/index.php', 301, '/'],
    ['/author/alexis-madrzejewski/', 301, '/'],
    ['/tag/ubuntu/', 301, '/recherche/?q=ubuntu'],
    ['/tag/serveur-dedie/feed/', 301, '/recherche/?q=serveur-dedie'],
    ['/tag/', 301, '/'],
    ['/2011/08/', 301, '/'],
    ['/wp-admin/', 410],
    ['/wp-login.php', 410],
    ['/wp-json/wp/v2/posts', 410],
    ['/wp-content/themes/foo/style.css', 410],
    ['/xmlrpc.php', 410],
    ['/wp-content/uploads/2011/08/ssh-1.png', 200],
    ['/wp-content/uploads/2011/08/inexistant.png', 410],
    ['/tutoriel/ftp/', 410],
    ['/apprendre-a-utiliser-lediteur-vi/vim_logo_editeur/', 301, '/apprendre-a-utiliser-lediteur-vi/'],
    ['/a-propos/photo/', 301, '/a-propos/'],
    ['/n-existe-pas/sous-page/', 404],
    ['/forum/', 410],
    ['/forum/viewtopic.php', 410],
    ['/cgi-bin/', 410],
    ['/quels-tutoriels-vous-plairaient/', 410],
    ['/installation-et-configuration-dun-serveur-dedie-debian/', 301, '/installation-et-configuration-dun-serveur-dedie-debia/'],
    ['/tutoriel/console/console_intro.pdf', 200],
    ['/sitemap_index.xml', 200],
    ['/post-sitemap.xml', 200],
    ['/sitemap.xml', 301, '/sitemap_index.xml'],
    ['/robots.txt', 200],
    ['/favicon.ico', 200],
    ['/apple-touch-icon.png', 200],
    ['/wp-content/uploads/2011/08/ssh-1.png.webp', 200],
    ['/llms.txt', 200],
    ['/llms-full.txt', 200],
    ['/recherche/', 200],
    ['/pagefind/pagefind.js', 200],
    ['/videos/', 410],
    ['/videos', 410],
    ['/videos/Serveur-dedie/tutoriel_connexion_ssh.mp4', 410],
    ['/n-existe-pas/', 404],
    ['/n-existe-pas', 404],
  ];
  for (const [url, r] of expected) {
    cases.push([url, r.code, r.target]);
    cases.push([url.replace(/\/$/, ''), r.code, r.target]);
  }
  for (const p of liveUrls) cases.push([p, 200]);

  const problems = [];
  const headerProblems = [];
  for (const [p, code, target] of cases) {
    const res = await fetch(nginxBase + p, { redirect: 'manual', headers: { Host: 'www.tutoriels-video.fr' }, signal: AbortSignal.timeout(5000) }).catch(e => ({ status: `erreur ${e.message}`, headers: new Headers() }));
    if (res.status !== code) { problems.push(`${p} : ${res.status} au lieu de ${code}`); continue; }
    if (target !== undefined && target !== null) {
      const loc = res.headers.get('location');
      // Derrière NPM (HTTPS), une redirection absolue en http:// ferait sortir du HTTPS.
      if (loc?.startsWith('http://')) problems.push(`${p} : redirection absolue en http (${loc})`);
      const u = loc ? new URL(loc, ORIGIN) : null;
      const got = u ? u.pathname + u.search : null;
      if (got !== target) problems.push(`${p} : redirige vers ${loc} au lieu de ${target}`);
    }
    if (code === 410 && !(await res.text?.())?.includes('Ce tutoriel a été retiré')) problems.push(`${p} : la page 410 personnalisée n'est pas servie`);
  }
  // Apex → www, même chemin. fetch() ignore l'en-tête Host : node:http l'envoie.
  {
    const u = new URL('/a-propos/', nginxBase);
    const res = await new Promise(resolve => {
      const req = (u.protocol === 'https:' ? https : http).request(u, { headers: { Host: 'tutoriels-video.fr' }, servername: 'tutoriels-video.fr', timeout: 5000 }, r => {
        r.resume();
        resolve({ status: r.statusCode, location: r.headers.location ?? null });
      });
      req.on('timeout', () => req.destroy(new Error('délai dépassé')));
      req.on('error', e => resolve({ status: `erreur ${e.message}`, location: null }));
      req.end();
    });
    if (res.status !== 301 || res.location !== `${ORIGIN}/a-propos/`) problems.push(`apex /a-propos/ : ${res.status} vers ${res.location} au lieu de 301 vers ${ORIGIN}/a-propos/`);
  }
  // En-têtes de cache et types.
  const head = async p => (await fetch(nginxBase + p, { headers: { Host: 'www.tutoriels-video.fr' } })).headers;
  const css = (pages.get('/') ?? '').match(/href="(\/_astro\/[^"]+\.css)"/)?.[1];
  if (css && !(await head(css)).get('cache-control')?.includes('immutable')) headerProblems.push(`${css} : pas de cache immutable`);
  if (!(await head('/wp-content/uploads/2011/08/ssh-1.png')).get('cache-control')?.includes('max-age=2592000')) headerProblems.push('uploads : pas de cache 30 jours');
  if (!(await head('/')).get('cache-control')?.includes('must-revalidate')) headerProblems.push('HTML : pas de revalidation');
  // HSTS : ajouté par NPM, donc seulement en HTTPS (contre la production), et jamais en double.
  const hsts = (await head('/')).get('strict-transport-security');
  if (nginxBase.startsWith('https:') && !hsts) headerProblems.push('HSTS absent (hôte NPM, géré par infra-alexis)');
  if (hsts?.includes(',')) headerProblems.push(`HSTS en double : ${hsts}`);
  if (!(await head('/wp-content/uploads/2011/08/ssh-1.png.webp')).get('content-type')?.startsWith('image/webp')) headerProblems.push('WebP : mauvais Content-Type');
  if (!(await head('/feed/')).get('content-type')?.startsWith('application/rss+xml')) headerProblems.push('/feed/ : mauvais Content-Type');
  section('Nginx : codes et redirections', problems, `${cases.length} requêtes`);
  section('Nginx : en-têtes de cache et types', headerProblems);
}

if (failures) {
  console.log(`\n${failures} contrôle(s) en échec.`);
  process.exit(1);
}
console.log('\nTout est bon.');
