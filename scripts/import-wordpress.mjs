/*
 * Import rejouable de l'export WordPress (wordpress-export/) vers le contenu
 * Astro. Lancer dans le conteneur : docker compose run --rm web npm run import
 *
 * Écrit (en écrasant) :
 *   src/content/posts/<slug>.md      les 44 articles
 *   src/content/pages/a-propos.md    la page À propos
 *   src/data/home.json               l'accueil (séries et listes d'articles)
 *   src/data/categories.json         les catégories (titres et descriptions SEO)
 *   scripts/uploads.json             les fichiers /wp-content/uploads/ et /tutoriel/ réellement utilisés
 *
 * Part de content.rendered (wpautop et shortcodes déjà appliqués) :
 *   - sommaire Easy TOC retiré (la table des matières est générée par Astro) ;
 *   - blocs Pastacode → blocs de code Markdown avec langue et titre ;
 *   - YouTube → iframe youtube-nocookie ; Dailymotion → miniature cliquable ;
 *   - note de mise à jour IA → encart <aside>, lien d'archive dans le frontmatter ;
 *   - liens internes normalisés en chemins relatifs avec barre finale.
 * Les anomalies (liens internes inconnus, vers du contenu retiré) sont listées
 * à la fin : à relire.
 *
 * Depuis la mise en ligne, les fichiers Markdown sont la source : l'import
 * refuse d'écraser des articles existants sans --force
 * (docker compose run --rm web npm run import -- --force).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { visit, SKIP } from 'unist-util-visit';
import { toHtml } from 'hast-util-to-html';
import { toText } from 'hast-util-to-text';

const root = path.resolve(import.meta.dirname, '..');

{
  const existing = await fs.readdir(path.join(root, 'src/content/posts')).catch(() => []);
  if (existing.some(f => f.endsWith('.md')) && !process.argv.includes('--force')) {
    console.error(
      `src/content/posts/ contient déjà ${existing.filter(f => f.endsWith('.md')).length} articles.\n` +
      "L'import les écraserait (et avec eux toute modification faite à la main depuis).\n" +
      'Pour le faire quand même : npm run import -- --force',
    );
    process.exit(1);
  }
}

const exportDir = path.join(root, 'wordpress-export');
const read = async file => JSON.parse(await fs.readFile(path.join(exportDir, file), 'utf8'));

const posts = await read('posts.json');
const pages = await read('pages.json');
const categories = await read('categories.json');
const media = await read('media.json');
const archiveMap = await read('archive_map.json');
const dailymotion = await read('dailymotion_thumbnails.json');
// Images à la une refaites (manquantes, ou bandeau « ubuntu » générique) :
// générées par scripts/make-covers.mjs dans public/images/une/<slug>.jpg.
const covers = JSON.parse(await fs.readFile(path.join(import.meta.dirname, 'covers/covers.json'), 'utf8'));
const removed = await read('removed_content.json');

const SITE_HOST = /^https?:\/\/(?:www\.)?tutoriels-video\.fr(?=\/|$|\?|#)/i;

// Titres et descriptions SEO des catégories (Yoast, relevés sur le site en
// ligne le 30/11/2026 : ils ne sont pas dans l'export REST).
const CATEGORY_SEO = {
  serveur_dedie: {
    title: "Serveur dédié Linux : tutoriels d'administration",
    description: 'Installer et administrer un serveur dédié Debian 13 pas à pas : SSH, Apache et PHP-FPM, MariaDB, mail, pare-feu, sauvegardes et supervision.',
  },
  ubuntu: {
    title: 'Linux et Ubuntu : tutoriels vidéo',
    description: 'Tutoriels vidéo pour utiliser Linux au quotidien : installer Ubuntu, la console et les commandes Unix, VirtualBox, le multimédia et la personnalisation du bureau.',
  },
  'ubuntu-tutoriel-video': {
    title: 'Ubuntu pour les débutants : le guide en vidéo',
    description: 'Le guide vidéo pour débuter sous Ubuntu : installation, dual boot, logiciels, mises à jour, codecs, console et personnalisation du bureau, revu en 2026.',
  },
  webdev: {
    title: 'Développement web : tutoriels vidéo',
    description: 'Quelques tutoriels côté web : requêtes MySQL de base, listings de dossiers Apache, sprites CSS et astuces pour rendre un site internet plus rapide.',
  },
};
// Description de la page À propos (Yoast, relevée sur le site en ligne).
const ABOUT_DESCRIPTION = "Tutoriels-video.fr, créé en 2009 par Alexis Madrzejewski : pourquoi le site existe, qui l'écrit et l'historique de ses grandes étapes.";

// Langages Pastacode → langages Shiki.
const LANG = { bash: 'bash', sql: 'sql', apacheconf: 'apacheconf', php: 'php', markup: 'html' };

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
  .replace(/&hellip;/g, '…').replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// ---------------------------------------------------------------- catégories
const catById = new Map(categories.map(c => [c.id, c]));
const catPath = c => (c.parent ? `${catPath(catById.get(c.parent))}/${c.slug}` : c.slug);
const categoryData = categories
  .filter(c => c.count > 0)
  .map(c => ({
    id: c.id,
    slug: c.slug,
    path: catPath(c),
    name: decode(c.name),
    parent: c.parent ? catById.get(c.parent).slug : null,
    indexed: Boolean(CATEGORY_SEO[c.slug]),
    title: CATEGORY_SEO[c.slug]?.title ?? decode(c.name),
    description: CATEGORY_SEO[c.slug]?.description ?? '',
  }));

// ---------------------------------------------------------------- routes connues
const known = new Set(['/', '/a-propos/', '/feed/', '/recherche/']);
for (const p of posts) known.add(`/${p.slug}/`);
for (const c of categoryData) known.add(`/category/${c.path}/`);
const removedByPath = new Map(removed.map(r => [r.path, r]));
// Liens déjà morts sur le site WordPress (404, ou dossier sans index) : retirés.
const DEAD_LINKS = new Set(['/quels-tutoriels-vous-plairaient/', '/tutoriel/ftp/']);
// Fichiers que le WAF o2switch refuse de servir (403, nom contenant « suphp ») :
// impossibles à télécharger par HTTP, l'image est retirée du contenu. Pour la
// remettre : copier le fichier (FTP/SSH chez o2switch) dans public/ au même
// chemin, l'enlever de cette liste et relancer l'import.
const UNAVAILABLE_UPLOADS = new Set(['/wp-content/uploads/2011/08/logo_tutoriel_suphp_securite.png']);

const uploads = new Set();
let removedVideoLinks = 0;
// Vignettes YouTube à télécharger (public/images/youtube/<id>.jpg).
const youtubeIds = new Set();
const warnings = [];
let current = '';
const warn = msg => warnings.push(`${current}: ${msg}`);

const mediaById = new Map(media.map(m => [m.id, m]));

/** Normalise une URL de lien ou d'image. Renvoie null pour un lien à retirer. */
function normalizeUrl(raw, { kind = 'link' } = {}) {
  let url = raw.trim();
  if (!url) return url;
  if (url.startsWith('#') || url.startsWith('mailto:')) return url;
  if (SITE_HOST.test(url)) url = url.replace(SITE_HOST, '') || '/';
  if (!url.startsWith('/')) {
    // Liens externes : https pour les hôtes qui le supportent.
    return url.replace(/^http:\/\/(www\.)?(dailymotion\.com|youtube\.com|fr\.wikipedia\.org|en\.wikipedia\.org)/i, 'https://$1$2');
  }
  const [, pathname, rest = ''] = url.match(/^([^?#]*)(.*)$/);
  let p = pathname;
  if (p.startsWith('/wp-content/uploads/')) {
    uploads.add(decodeURI(p));
    return p + rest;
  }
  // Les fichiers vidéo à télécharger (/videos/) ne sont plus hébergés : les
  // liens « Télécharger la vidéo » sont retirés (Nginx répond 410 sur /videos/).
  if (p.startsWith('/videos/') || p === '/videos') { removedVideoLinks++; return null; }
  if (DEAD_LINKS.has(p) || DEAD_LINKS.has(`${p}/`)) {
    warn(`lien mort sur le site actuel retiré : ${raw}`);
    return null;
  }
  // Supports de cours (PDF, ODP, ZIP) hors WordPress, repris tels quels.
  if (p.startsWith('/tutoriel/') && /\.[a-z0-9]+$/i.test(p)) {
    uploads.add(decodeURI(p));
    return p + rest;
  }
  if (!/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/')) p += '/';
  const gone = removedByPath.get(p);
  if (gone) {
    if (gone.code === 301) {
      warn(`lien vers ${p} (redirigé) remplacé par ${gone.target}`);
      return gone.target + rest;
    }
    warn(`lien vers ${p} (410) retiré`);
    return null;
  }
  if (!known.has(p)) warn(`lien interne inconnu : ${raw}`);
  if (kind === 'link' && rest.startsWith('#') && known.has(p) && p === currentPath) return rest;
  return p + rest;
}
let currentPath = '';

// ---------------------------------------------------------------- hast helpers
const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const txt = value => ({ type: 'text', value });
const raw = value => ({ type: 'raw', value });
const classes = node => {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.map(String) : c ? String(c).split(/\s+/) : [];
};
const hasClass = (node, name) => classes(node).includes(name);
const findAll = (node, test, out = []) => {
  if (node.type === 'element' && test(node)) out.push(node);
  for (const child of node.children ?? []) findAll(child, test, out);
  return out;
};
const find = (node, test) => findAll(node, test)[0];

/** Image nettoyée (chemins normalisés, classes d'alignement conservées). */
function cleanImg(img) {
  const p = img.properties;
  const src = normalizeUrl(String(p.src ?? ''), { kind: 'image' });
  const props = { src, alt: p.alt ?? '' };
  if (p.width) props.width = p.width;
  if (p.height) props.height = p.height;
  const align = classes(img).filter(c => /^align(left|right|center|none)$/.test(c));
  if (align.length) props.className = align;
  if (p.srcSet) {
    const list = (Array.isArray(p.srcSet) ? p.srcSet.join(', ') : String(p.srcSet)).split(',').map(s => s.trim()).filter(Boolean);
    props.srcSet = list.map(entry => { const [u, d] = entry.split(/\s+/); return `${normalizeUrl(u, { kind: 'image' })} ${d ?? ''}`.trim(); }).join(', ');
    if (p.sizes) props.sizes = String(p.sizes).replace(/^auto,\s*/, '');
  }
  props.loading = 'lazy';
  props.decoding = 'async';
  return el('img', props);
}

function cleanLink(a, children) {
  const href = normalizeUrl(String(a.properties.href ?? ''));
  // Lien autour d'une image décorative (alt vide), vers l'image en grand :
  // sans texte, un lecteur d'écran annoncerait un lien vide.
  const onlyImg = children.length === 1 && children[0].tagName === 'img';
  if (onlyImg && !children[0].properties.alt && /\.(jpe?g|png|gif|webp)$/i.test(href ?? '')) {
    return el('a', { href, ariaLabel: 'Voir l’image en taille réelle' }, children);
  }
  // Bannière qui renvoie vers un autre article : le titre de l'article comme nom du lien.
  const target = onlyImg && !children[0].properties.alt && posts.find(p => `/${p.slug}/` === href);
  if (target) return el('a', { href, ariaLabel: decode(target.title.raw) }, children);
  return el('a', { href }, children);
}

/** Bloc vidéo : liens « Voir sur YouTube / Dailymotion / Télécharger ». */
function videoLinks(container) {
  const links = findAll(container, n => n.tagName === 'a' && !find(n, m => m.tagName === 'img'))
    .filter(a => toText(a).trim() && !/^https?:\/\//.test(toText(a).trim()));
  const items = [];
  for (const a of links) {
    const href = normalizeUrl(String(a.properties.href));
    if (!href) continue;
    const label = toText(a).trim().replace('Dailymoton', 'Dailymotion').replace(/Youtube/g, 'YouTube');
    items.push(el('a', { href }, [txt(label)]));
  }
  const children = [];
  items.forEach((item, i) => { if (i) children.push(txt(' · ')); children.push(item); });
  return children.length ? el('figcaption', {}, children) : null;
}

function videoBlock(container) {
  const iframe = find(container, n => n.tagName === 'iframe');
  const dmImg = find(container, n => n.tagName === 'img' && /miniature-video-/.test(String(n.properties.src)));
  const caption = videoLinks(container);
  if (iframe) {
    const id = String(iframe.properties.src).match(/embed\/([\w-]{11})/)?.[1];
    if (!id) { warn(`iframe inconnue ${iframe.properties.src}`); return null; }
    // Certains titres oEmbed sont encodés deux fois (« l&amp;apos; »).
    const title = decode(String(iframe.properties.title ?? 'Vidéo du tutoriel')).replace(/&apos;/g, '’').replace(/'/g, '’');
    // Lecteur chargé au clic seulement (src/components/VideoFacade.astro) : une
    // vignette locale et un lien vers YouTube, qui marche aussi sans JS.
    // Les vidéos d'origine sont en 4:3 (iframes WordPress en 500 × 375).
    youtubeIds.add(id);
    const w = Number(iframe.properties.width) || 4;
    const h = Number(iframe.properties.height) || 3;
    return el('figure', { className: ['video'] }, [
      el('div', { className: ['video-frame'], style: `aspect-ratio: ${w} / ${h}` }, [
        el('a', {
          href: `https://www.youtube.com/watch?v=${id}`,
          className: ['video-poster'],
          dataYoutube: id,
          dataTitle: title,
          ariaLabel: `Lire la vidéo « ${title} »`,
        }, [
          el('img', { src: `/images/youtube/${id}.jpg`, alt: '', width: 640, height: 480, loading: 'lazy', decoding: 'async' }),
          el('span', { className: ['video-play'], ariaHidden: 'true' }, []),
        ]),
      ]),
      ...(caption ? [caption] : []),
    ]);
  }
  if (dmImg) {
    const a = find(container, n => n.tagName === 'a' && find(n, m => m === dmImg));
    const id = String(dmImg.properties.src).match(/miniature-video-(\w+)\./)[1];
    const href = a ? normalizeUrl(String(a.properties.href)) : `https://www.dailymotion.com/video/${id}`;
    const title = dailymotion[id]?.title ?? '';
    return el('figure', { className: ['video', 'video-thumb'] }, [
      el('a', { href, className: ['video-poster'], ariaLabel: `Regarder la vidéo « ${title} » sur Dailymotion` }, [
        cleanImg(dmImg),
        el('span', { className: ['video-play'], ariaHidden: 'true' }, []),
      ]),
      ...(caption ? [caption] : []),
    ]);
  }
  // Vidéo YouTube non intégrable (lien nu) : encart cliquable sans iframe.
  const yt = find(container, n => n.tagName === 'a' && /youtube\.com\/watch\?v=/.test(String(n.properties.href)) && /^https?:/.test(toText(n).trim()));
  if (yt) {
    const href = normalizeUrl(String(yt.properties.href));
    return el('figure', { className: ['video', 'video-external'] }, [
      el('a', { href, className: ['video-poster', 'video-poster-empty'] }, [
        el('span', { className: ['video-play'], ariaHidden: 'true' }, []),
        el('span', { className: ['video-poster-label'] }, [txt('Regarder la vidéo sur YouTube')]),
      ]),
      ...(caption ? [caption] : []),
    ]);
  }
  return null;
}

const isVideoContainer = node =>
  node.type === 'element' && ['div', 'p'].includes(node.tagName) &&
  Boolean(find(node, n =>
    n.tagName === 'iframe' ||
    (n.tagName === 'img' && /miniature-video-/.test(String(n.properties.src))) ||
    (n.tagName === 'a' && /youtube\.com\/watch\?v=/.test(String(n.properties.href)) && /^https?:/.test(toText(n).trim()))));

/** Transforme l'arbre HTML d'un contenu WordPress. Renvoie { archive, note }. */
function transform(tree) {
  const info = { archive: null, note: null };

  // 1. Nettoyage : sommaire Easy TOC, ancres TOC, <style> de galerie, <en> fautif.
  visit(tree, 'element', (node, index, parent) => {
    if (node.properties?.id === 'ez-toc-container' || node.tagName === 'style' || node.tagName === 'script') {
      parent.children.splice(index, 1);
      return [SKIP, index];
    }
    if (node.tagName === 'span' && (hasClass(node, 'ez-toc-section') || hasClass(node, 'ez-toc-section-end'))) {
      parent.children.splice(index, 1);
      return [SKIP, index];
    }
    if (node.tagName === 'en') node.tagName = 'em';
  });

  // 2. Blocs Pastacode.
  visit(tree, 'element', (node, index, parent) => {
    if (!hasClass(node, 'code-embed-wrapper')) return;
    const code = find(node, n => n.tagName === 'code');
    const lang = classes(code).find(c => c.startsWith('language-'))?.slice(9) ?? 'text';
    const name = find(node, n => hasClass(n, 'code-embed-name'));
    visit(code, 'element', (n, i, par) => { if (n.tagName === 'br') { par.children[i] = txt('\n'); } });
    const value = toText(code, { whitespace: 'pre' }).replace(/ /g, ' ').replace(/\s+$/, '');
    parent.children[index] = el('pre', { dataLang: LANG[lang] ?? lang, dataTitle: name ? toText(name).trim() : '' }, [txt(value)]);
    return SKIP;
  });

  // 3. Vidéos.
  visit(tree, 'element', (node, index, parent) => {
    if (!isVideoContainer(node)) return;
    const block = videoBlock(node);
    if (!block) return;
    // Un <p> qui contient aussi du texte hors vidéo : on garde le texte avant.
    parent.children[index] = raw(toHtml(block));
    return SKIP;
  });

  // 4. Note de mise à jour IA (premier paragraphe en italique).
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'p' || info.note) return;
    const em = node.children.find(c => c.type === 'element' && c.tagName === 'em');
    if (!em || !/^Article mis à jour le/.test(toText(em).trim())) return;
    const archive = find(em, n => n.tagName === 'a' && /\/wp-content\/uploads\/.*archive-/.test(String(n.properties.href)));
    if (archive) info.archive = normalizeUrl(String(archive.properties.href));
    const inner = em.children.map(c => (c.type === 'element' && c.tagName === 'a' ? cleanLink(c, c.children) : c));
    info.note = true;
    parent.children[index] = raw(toHtml(el('aside', { className: ['update-note'], dataPagefindIgnore: '' }, [el('p', {}, inner)])));
    return SKIP;
  });

  // 5. Galeries WordPress, légendes, images et liens.
  visit(tree, 'element', (node, index, parent) => {
    if (hasClass(node, 'gallery')) {
      const items = findAll(node, n => n.tagName === 'a' && find(n, m => m.tagName === 'img'))
        .map(a => cleanLink(a, [cleanImg(find(a, m => m.tagName === 'img'))]));
      parent.children[index] = raw(toHtml(el('div', { className: ['gallery'] }, items)));
      return SKIP;
    }
    if (hasClass(node, 'wp-caption')) {
      const img = find(node, n => n.tagName === 'img');
      const a = find(node, n => n.tagName === 'a' && find(n, m => m === img));
      const cap = find(node, n => hasClass(n, 'wp-caption-text'));
      const media = a ? cleanLink(a, [cleanImg(img)]) : cleanImg(img);
      const align = classes(node).filter(c => /^align/.test(c));
      parent.children[index] = raw(toHtml(el('figure', { className: ['wp-figure', ...align] }, [media, el('figcaption', {}, cap?.children ?? [])])));
      return SKIP;
    }
    if (node.tagName === 'a' && node.children.some(c => c.type === 'element' && c.tagName === 'img')) {
      const img = find(node, n => n.tagName === 'img');
      const link = cleanLink(node, [cleanImg(img)]);
      parent.children[index] = raw(toHtml(link));
      return SKIP;
    }
    if (node.tagName === 'img' && UNAVAILABLE_UPLOADS.has(normalizeUrl(String(node.properties.src ?? ''), { kind: 'image' }))) {
      uploads.delete(normalizeUrl(String(node.properties.src), { kind: 'image' }));
      warn(`image indisponible retirée : ${node.properties.src}`);
      parent.children.splice(index, 1);
      return [SKIP, index];
    }
    if (node.tagName === 'img') {
      parent.children[index] = raw(toHtml(cleanImg(node)));
      return SKIP;
    }
    if (node.tagName === 'a' && node.properties.href !== undefined) {
      const href = normalizeUrl(String(node.properties.href));
      if (href === null) {
        parent.children.splice(index, 1, ...node.children);
        return [SKIP, index];
      }
      node.properties = { href, ...(node.properties.title ? { title: node.properties.title } : {}) };
      // Espace en fin de texte de lien (« Puy-de-dôme </a> ») : sorti du lien.
      const last = node.children.at(-1);
      if (last?.type === 'text' && /\s$/.test(last.value)) {
        last.value = last.value.trimEnd();
        parent.children.splice(index + 1, 0, txt(' '));
      }
    }
  });

  return info;
}

// Gestionnaires hast → mdast : les nœuds « raw » deviennent du HTML brut,
// les <pre> des blocs de code clôturés avec langue et titre.
const nodeHandlers = {
  raw: (_state, node) => ({ type: 'html', value: node.value }),
};
const handlers = {
  pre: (_state, node) => {
    const title = node.properties.dataTitle ? ` title="${String(node.properties.dataTitle).replace(/"/g, '“')}"` : '';
    return { type: 'code', lang: node.properties.dataLang || null, meta: title.trim() || null, value: toText(node, { whitespace: 'pre' }) };
  },
};

/**
 * Répare le HTML bancal des anciens blocs vidéo avant de le parser : un <em>
 * (ou <en>, faute de frappe) ouvert et jamais fermé avant </div>. Sans ça, le
 * parseur HTML5 propage l'italique à tout le reste de l'article.
 */
function repairHtml(html) {
  return html.replace(/<div style="text-align: center;">[\s\S]*?<\/div>/g, block => {
    const fixed = block.replace(/<en>/g, '<em>').replace(/<\/en>/g, '</em>');
    const open = (fixed.match(/<em>/g) ?? []).length;
    const close = (fixed.match(/<\/em>/g) ?? []).length;
    if (open > close) warn(`bloc vidéo : ${open - close} <em> non fermé(s), réparé`);
    return open > close ? fixed.replace(/<\/div>$/, `${'</em>'.repeat(open - close)}</div>`) : fixed;
  });
}

function parseHtml(html) {
  return unified().use(rehypeParse, { fragment: true }).parse(repairHtml(html));
}

async function toMarkdown(html) {
  const tree = parseHtml(html);
  const info = transform(tree);
  const mdast = await unified().use(rehypeRemark, { handlers, nodeHandlers, newlines: false }).run(tree);
  const md = unified().use(remarkGfm).use(remarkStringify, {
    bullet: '-', emphasis: '_', strong: '*', fences: true, rule: '-', listItemIndent: 'one',
  }).stringify(mdast);
  return { md: md.replace(/\n{3,}/g, '\n\n').trim() + '\n', ...info };
}

const yaml = value => JSON.stringify(value);
const iso = gmt => new Date(`${gmt}Z`).toISOString().replace('.000Z', 'Z');

function featured(id) {
  const m = mediaById.get(id);
  if (!m) return null;
  const src = normalizeUrl(m.source_url, { kind: 'image' });
  return { src, width: m.media_details?.width ?? null, height: m.media_details?.height ?? null, alt: m.alt_text ?? '' };
}

// ---------------------------------------------------------------- articles
const postsDir = path.join(root, 'src/content/posts');
await fs.rm(postsDir, { recursive: true, force: true });
await fs.mkdir(postsDir, { recursive: true });

for (const post of posts) {
  current = `${post.id} ${post.slug}`;
  currentPath = `/${post.slug}/`;
  const { md, archive, note } = await toMarkdown(post.content.rendered);
  const expectedArchive = archiveMap[String(post.id)]?.url?.replace(SITE_HOST, '');
  if (expectedArchive && archive !== expectedArchive) warn(`archive ${archive} ≠ archive_map ${expectedArchive}`);
  if (expectedArchive && !archive) uploads.add(expectedArchive);
  const cats = post.categories.map(id => catById.get(id)).filter(Boolean).map(c => c.slug);
  const cover = covers.find(c => c.slug === post.slug && c.slug !== 'site');
  const image = cover ? { src: `/images/une/${post.slug}.jpg`, width: 1200, height: 630, alt: '' } : featured(post.featured_media);
  const fm = [
    '---',
    `title: ${yaml(decode(post.title.raw))}`,
    `description: ${yaml(decode(post.meta._yoast_wpseo_metadesc || post.excerpt.raw || ''))}`,
    ...(post.meta._yoast_wpseo_title ? [`seoTitle: ${yaml(post.meta._yoast_wpseo_title)}`] : []),
    `date: ${iso(post.date_gmt)}`,
    `updated: ${iso(post.modified_gmt)}`,
    `categories: ${yaml(cats)}`,
    ...(image ? [`image: ${yaml(image)}`] : []),
    ...(archive || expectedArchive ? [`archive: ${yaml(archive ?? expectedArchive)}`] : []),
    `aiUpdate: ${Boolean(note)}`,
    `wpId: ${post.id}`,
    '---',
    '',
  ].join('\n');
  await fs.writeFile(path.join(postsDir, `${post.slug}.md`), fm + md);
}

// ---------------------------------------------------------------- page À propos
const pagesDir = path.join(root, 'src/content/pages');
await fs.mkdir(pagesDir, { recursive: true });
const about = pages.find(p => p.slug === 'a-propos');
current = 'page a-propos';
currentPath = '/a-propos/';
{
  const { md } = await toMarkdown(about.content.rendered);
  await fs.writeFile(path.join(pagesDir, 'a-propos.md'), [
    '---',
    `title: ${yaml(decode(about.title.raw))}`,
    `description: ${yaml(ABOUT_DESCRIPTION)}`,
    `date: ${iso(about.date_gmt)}`,
    `updated: ${iso(about.modified_gmt)}`,
    `wpId: ${about.id}`,
    '---',
    '',
  ].join('\n') + md);
}

// ---------------------------------------------------------------- accueil
// La page d'accueil est organisée en séries : un <h2>, un paragraphe, une
// liste de liens vers les articles. Le dernier <h2> (« Qui écrit ces tutos ? »)
// est un texte libre.
const home = pages.find(p => p.id === 2359);
current = 'accueil';
currentPath = '/';
{
  const tree = parseHtml(home.content.rendered);
  transform(tree);
  const blocks = tree.children.filter(n => n.type === 'element');
  const out = { title: decode(home.title.raw), intro: '', sections: [], updated: iso(home.modified_gmt) };
  let section = null;
  for (const node of blocks) {
    if (node.tagName === 'h2') {
      section = { title: toText(node).trim(), intro: '', posts: [], html: '' };
      out.sections.push(section);
    } else if (!section && node.tagName === 'p') {
      out.intro += toHtml(node);
    } else if (section && node.tagName === 'ul') {
      section.posts.push(...findAll(node, n => n.tagName === 'a').map(a => String(a.properties.href).replace(/^\/|\/$/g, '')));
    } else if (section && node.tagName === 'p') {
      if (section.posts.length || section.intro) section.html += toHtml(node);
      else { section.intro = toText(node).trim(); section.introHtml = toHtml(node); }
    }
  }
  for (const s of out.sections) {
    for (const slug of s.posts) if (!posts.some(p => p.slug === slug)) warn(`accueil : article inconnu ${slug}`);
    // Section sans liste d'articles (« Qui écrit ces tutos ? ») : texte libre, liens compris.
    if (!s.posts.length) { s.html = (s.introHtml ?? '') + s.html; s.intro = ''; }
    delete s.introHtml;
  }
  await fs.mkdir(path.join(root, 'src/data'), { recursive: true });
  await fs.writeFile(path.join(root, 'src/data/home.json'), JSON.stringify(out, null, 2) + '\n');
}

await fs.writeFile(path.join(root, 'src/data/categories.json'), JSON.stringify(categoryData, null, 2) + '\n');

// Fichiers utilisés : contenus, images à la une, archives.
for (const p of posts) {
  if (covers.some(c => c.slug === p.slug)) continue;
  const f = featured(p.featured_media);
  if (f) uploads.add(f.src);
}
for (const a of Object.values(archiveMap)) uploads.add(decodeURI(a.url.replace(SITE_HOST, '')));
await fs.writeFile(path.join(root, 'scripts/uploads.json'), JSON.stringify([...uploads].sort(), null, 2) + '\n');
await fs.writeFile(path.join(root, 'scripts/youtube.json'), JSON.stringify([...youtubeIds].sort(), null, 2) + '\n');

console.log(`${posts.length} articles, 1 page, ${categoryData.length} catégories, ${uploads.size} fichiers d'uploads utilisés, ${covers.length} images à la une refaites, ${removedVideoLinks} liens vers /videos/ retirés.`);
if (warnings.length) {
  console.log(`\n${warnings.length} point(s) à relire :`);
  for (const w of warnings) console.log(`  - ${w}`);
}
