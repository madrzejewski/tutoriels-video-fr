/*
 * Télécharge depuis le site WordPress en ligne (lecture seule, GET public)
 * les fichiers listés dans scripts/uploads.json (généré par l'import), vers
 * public/ en gardant leurs chemins (/wp-content/uploads/…, /tutoriel/…).
 * Chaque fichier est vérifié : signature binaire conforme à son extension.
 * Les fichiers déjà présents et valides ne sont pas retéléchargés.
 *
 *   docker compose run --rm web npm run uploads          (manquants seulement)
 *   docker compose run --rm web npm run uploads -- --check   (vérifie sans télécharger)
 *
 * Signale aussi les fichiers de public/wp-content/uploads/ qui ne sont plus utilisés.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'public');
const ORIGIN = 'https://www.tutoriels-video.fr';
const checkOnly = process.argv.includes('--check');
const list = JSON.parse(await fs.readFile(path.join(root, 'scripts/uploads.json'), 'utf8'));

const SIGNATURES = {
  png: [[0x89, 0x50, 0x4e, 0x47]],
  jpg: [[0xff, 0xd8, 0xff]],
  jpeg: [[0xff, 0xd8, 0xff]],
  gif: [[0x47, 0x49, 0x46, 0x38]],
  webp: [[0x52, 0x49, 0x46, 0x46]],
  zip: [[0x50, 0x4b, 0x03, 0x04]],
  odp: [[0x50, 0x4b, 0x03, 0x04]],
  pdf: [[0x25, 0x50, 0x44, 0x46]],
};

function valid(file, buf) {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (ext === 'html' || ext === 'htm') return /^\s*(<!doctype html|<html|<meta|<head)/i.test(buf.subarray(0, 512).toString('utf8'));
  // Une image peut avoir une extension trompeuse (un PNG nommé .gif) : on
  // accepte n'importe quelle signature d'image pour une extension d'image.
  const sigs = ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)
    ? [...SIGNATURES.png, ...SIGNATURES.jpg, ...SIGNATURES.gif, ...SIGNATURES.webp]
    : SIGNATURES[ext];
  if (!sigs) return false;
  return sigs.some(sig => sig.every((byte, i) => buf[i] === byte));
}

let downloaded = 0, ok = 0;
const errors = [];

async function handle(file) {
  const dest = path.join(publicDir, file);
  const existing = await fs.readFile(dest).catch(() => null);
  if (existing && valid(file, existing)) { ok++; return; }
  if (checkOnly) { errors.push(`${file} : ${existing ? 'invalide' : 'manquant'}`); return; }
  const url = ORIGIN + file.split('/').map(encodeURIComponent).join('/');
  const res = await fetch(url, { headers: { 'User-Agent': 'tutoriels-video-static-import/1.0' } });
  if (!res.ok) { errors.push(`${file} : HTTP ${res.status}`); return; }
  const buf = Buffer.from(await res.arrayBuffer());
  if (!valid(file, buf)) { errors.push(`${file} : contenu inattendu (${res.headers.get('content-type')})`); return; }
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  downloaded++;
}

const queue = [...list];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) await handle(queue.shift());
}));

// Vignettes des vidéos YouTube (lecteur chargé au clic) : public/images/youtube/<id>.jpg.
// sddefault (640 × 480) correspond au format 4:3 des vidéos ; hqdefault en secours.
const youtube = JSON.parse(await fs.readFile(path.join(root, 'scripts/youtube.json'), 'utf8').catch(() => '[]'));
let thumbs = 0;
for (const id of youtube) {
  const dest = path.join(publicDir, 'images/youtube', `${id}.jpg`);
  const existing = await fs.readFile(dest).catch(() => null);
  if (existing && valid(dest, existing)) continue;
  if (checkOnly) { errors.push(`vignette YouTube ${id} : manquante`); continue; }
  let saved = false;
  for (const name of ['sddefault', 'hqdefault']) {
    const res = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!valid(dest, buf)) continue;
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, buf);
    saved = true; thumbs++;
    break;
  }
  if (!saved) errors.push(`vignette YouTube ${id} : introuvable`);
}
if (thumbs) console.log(`${thumbs} vignette(s) YouTube téléchargée(s).`);

// Fichiers présents mais plus référencés.
const used = new Set(list);
const extra = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (!used.has('/' + path.relative(publicDir, full))) extra.push('/' + path.relative(publicDir, full));
  }
}
await walk(path.join(publicDir, 'wp-content'));
await walk(path.join(publicDir, 'tutoriel'));

console.log(`${list.length} fichiers attendus : ${ok} déjà présents, ${downloaded} téléchargés, ${errors.length} en erreur.`);
for (const e of errors) console.log(`  ✗ ${e}`);
if (extra.length) {
  console.log(`${extra.length} fichier(s) présents mais plus utilisés (à supprimer à la main) :`);
  for (const e of extra) console.log(`  - ${e}`);
}
if (errors.length) process.exit(1);
