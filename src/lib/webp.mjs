/*
 * Versions WebP des images WordPress, générées après `astro build` dans dist/
 * (rien dans Git) :
 *   1. chaque JPEG/PNG de dist/wp-content/uploads/ et dist/images/ reçoit un
 *      voisin « <fichier>.webp », gardé seulement s'il est au moins 10 % plus
 *      léger ;
 *   2. dans le HTML construit, chaque <img> dont toutes les sources ont leur
 *      WebP est enveloppé dans un <picture> avec une <source type="image/webp">.
 * Les fichiers d'origine gardent leur chemin (/wp-content/uploads/…) : anciens
 * liens, Google Images, balises og:image et navigateurs sans WebP.
 * Cache par contenu dans node_modules/.cache/webp/ pour les builds suivants.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const DIRS = ['wp-content/uploads', 'images'];
const cacheDir = path.resolve('node_modules/.cache/webp');

async function walk(dir, test, out = []) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, test, out);
    else if (test(entry.name)) out.push(full);
  }
  return out;
}

async function toWebp(file) {
  const input = await fs.readFile(file);
  const hash = crypto.createHash('sha1').update(input).digest('hex');
  const cached = path.join(cacheDir, `${hash}.webp`);
  let output = await fs.readFile(cached).catch(() => null);
  if (!output) {
    output = await sharp(input).webp({ quality: 80, effort: 5 }).toBuffer();
    await fs.mkdir(cacheDir, { recursive: true });
    await fs.writeFile(cached, output);
  }
  if (output.length > input.length * 0.9) return false;
  await fs.writeFile(`${file}.webp`, output);
  return true;
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

export function webpImages() {
  return {
    name: 'webp-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const site = fileURLToPath(dir);
        const images = (await Promise.all(DIRS.map(d => walk(path.join(site, d), n => /\.(jpe?g|png)$/i.test(n))))).flat();
        const withWebp = new Set();
        let before = 0, after = 0;
        for (const file of images) {
          if (await toWebp(file)) {
            withWebp.add('/' + path.relative(site, file).split(path.sep).join('/'));
            before += (await fs.stat(file)).size;
            after += (await fs.stat(`${file}.webp`)).size;
          }
        }
        const has = url => withWebp.has(decodeURI(url));
        let wrapped = 0;
        for (const page of await walk(site, n => n.endsWith('.html'))) {
          if (page.includes(`${path.sep}wp-content${path.sep}`)) continue; // archives d'articles d'origine
          const html = await fs.readFile(page, 'utf8');
          const out = html.replace(/<img\b[^>]*>/g, tag => {
            const src = attr(tag, 'src');
            if (!src || !has(src)) return tag;
            const srcset = attr(tag, 'srcset');
            const entries = (srcset ?? src).split(',').map(s => s.trim()).filter(Boolean).map(s => s.split(/\s+/));
            if (!entries.every(([url]) => has(url))) return tag;
            const webpSet = entries.map(([url, d]) => `${url}.webp${d ? ` ${d}` : ''}`).join(', ');
            const sizes = attr(tag, 'sizes');
            wrapped++;
            return `<picture><source type="image/webp" srcset="${webpSet}"${sizes ? ` sizes="${sizes}"` : ''}>${tag}</picture>`;
          });
          if (out !== html) await fs.writeFile(page, out);
        }
        const mb = n => (n / 1024 / 1024).toFixed(1);
        logger.info(`WebP : ${withWebp.size}/${images.length} images converties (${mb(before)} Mo → ${mb(after)} Mo), ${wrapped} balises <img> enveloppées.`);
      },
    },
  };
}
