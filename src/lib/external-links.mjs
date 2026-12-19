/*
 * Liens externes en rel="nofollow", après `astro build`, dans tout le HTML de
 * dist/ (articles en Markdown, composants, HTML venu du JSON, archives
 * d'origine sous wp-content/) : un seul endroit, rien à penser en écrivant.
 * Exceptions : mes propres sites (OWN_DOMAINS, sous-domaines compris), qui
 * gardent un lien suivi. Un rel déjà présent est complété, pas remplacé.
 * Sous `astro dev`, les liens restent tels quels : vérifier sur un build.
 * scripts/verify-urls.mjs contrôle le résultat avec les mêmes fonctions.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const OWN_DOMAINS = [
  'tutoriels-video.fr',
  'madrzejewski.com',
  'heyalexis.com',
  'heyalexis.dev',
  'heyalexis.fr',
  'segfault-labs.run',
  'auditmycv.com',
  'debugetmoi.fr',
];

const hrefOf = tag => tag.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(1).find(v => v !== undefined);
const relOf = tag => tag.match(/\srel\s*=\s*(?:"([^"]*)"|'([^']*)')/i);

/** Lien vers un site qui n'est pas à moi (http, https ou //). */
export function isExternal(href) {
  if (!href || !/^(https?:)?\/\//i.test(href.trim())) return false;
  let host;
  try { host = new URL(href.trim(), 'https://www.tutoriels-video.fr').hostname.toLowerCase(); } catch { return false; }
  return !OWN_DOMAINS.some(d => host === d || host.endsWith(`.${d}`));
}

/** Les balises <a> d'une page : [balise, href, valeurs de rel]. */
export function anchors(html) {
  return [...html.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => {
    const rel = relOf(tag);
    return [tag, hrefOf(tag), (rel?.[1] ?? rel?.[2] ?? '').split(/\s+/).filter(Boolean)];
  });
}

export function nofollowExternal(html) {
  let changed = 0;
  const out = html.replace(/<a\b[^>]*>/gi, tag => {
    if (!isExternal(hrefOf(tag))) return tag;
    const rel = relOf(tag);
    if (rel) {
      const values = (rel[1] ?? rel[2]).split(/\s+/).filter(Boolean);
      if (values.some(v => v.toLowerCase() === 'nofollow')) return tag;
      changed++;
      return tag.replace(rel[0], ` rel="${[...values, 'nofollow'].join(' ')}"`);
    }
    changed++;
    return tag.replace(/\s*>$/, ' rel="nofollow">');
  });
  return { html: out, changed };
}

async function walk(dir, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!['pagefind', '_astro'].includes(e.name)) await walk(full, out); }
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

export function externalLinks() {
  return {
    name: 'external-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const site = fileURLToPath(dir);
        let links = 0, pages = 0;
        for (const page of await walk(site)) {
          const html = await fs.readFile(page, 'utf8');
          const { html: out, changed } = nofollowExternal(html);
          if (changed) { await fs.writeFile(page, out); links += changed; pages++; }
        }
        logger.info(`Liens externes : ${links} passés en nofollow dans ${pages} pages (mes sites exceptés).`);
      },
    },
  };
}
