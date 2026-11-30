/*
 * Génère les images à la une refaites (scripts/covers/covers.json) en JPEG
 * 1200 × 630 (format Open Graph) dans public/images/une/<slug>.jpg.
 * Un gabarit HTML rendu par Chromium : pas d'image générée par IA, juste du
 * code, donc rejouable et cohérent d'une image à l'autre.
 *
 *   docker compose --profile tools run --rm --no-deps browser node scripts/make-covers.mjs
 *
 * Les cartes de l'accueil recadrent l'image au centre (bandeau 19:6) : le
 * contenu utile tient dans la bande centrale, entre y = 125 et y = 505.
 * Relancer ensuite l'import (npm run import -- --force) pour mettre à jour les articles.
 * L'entrée « site » est l'image de partage par défaut (accueil, catégories…).
 * Génère aussi les icônes à partir de public/favicon.svg : apple-touch-icon.png
 * (180 × 180) et favicon.ico (32 × 32).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '/opt/browser/node_modules/playwright/index.mjs';

const root = path.resolve(import.meta.dirname, '..');
const covers = JSON.parse(await fs.readFile(path.join(root, 'scripts/covers/covers.json'), 'utf8'));
const outDir = path.join(root, 'public/images/une');
const only = process.argv[2];

const THEMES = {
  ubuntu: { bg1: '#2c0a24', bg2: '#5a1e48', glow: '#e95420', accent: '#ff8a5c' },
  autres: { bg1: '#0b1b2b', bg2: '#123a52', glow: '#1fa3c9', accent: '#6fd3f0' },
  web: { bg1: '#17133a', bg2: '#2b2470', glow: '#7c6cf0', accent: '#b3a8ff' },
  site: { bg1: '#08241b', bg2: '#0b4a39', glow: '#18a57c', accent: '#7ee2b8' },
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function codeLines(lines) {
  return lines.map(l => {
    if (l.startsWith('# ')) return `<div class="c">${esc(l)}</div>`;
    if (l.startsWith('$ ')) return `<div><span class="p">$</span> ${esc(l.slice(2))}</div>`;
    if (l.startsWith('> ')) return `<div><span class="p">&gt;</span> ${esc(l.slice(2))}</div>`;
    return `<div>${esc(l)}</div>`;
  }).join('');
}

function visual(v) {
  switch (v.type) {
    case 'terminal':
    case 'file':
    {
      // Taille de police adaptée à la plus longue ligne (≈ 0,6 em par caractère
      // en monospace, 500 px utiles dans la fenêtre).
      const longest = Math.max(...v.lines.map(l => l.length));
      const size = Math.min(21, Math.floor(500 / (0.61 * longest)));
      return `<div class="win"><div class="bar"><i></i><i></i><i></i><span>${esc(v.title ?? (v.type === 'file' ? '' : 'Terminal'))}</span></div><div class="code ${v.type}" style="font-size:${size}px">${codeLines(v.lines)}</div></div>`;
    }
    case 'partitions':
      return `<div class="disk"><div class="disk-label">/dev/sda</div><div class="parts">${v.parts.map(([label, size, kind]) => `<div class="part ${kind}" style="flex:${size}"><span>${esc(label)}</span></div>`).join('')}</div></div>`;
    case 'disks':
      return `<div class="nas"><div class="drives">${v.disks.map(d => `<div class="drive"><b></b><span>${esc(d)}</span></div>`).join('')}</div><div class="mirror">${esc(v.caption)}</div><div class="shares">${v.shares.map(s => `<span>${esc(s)}</span>`).join('')}</div></div>`;
    case 'list':
      return `<div class="win"><div class="bar"><i></i><i></i><i></i><span>${esc(v.title ?? 'Sommaire')}</span></div><ol class="eps">${v.items.map(i => `<li>${esc(i)}</li>`).join('')}</ol></div>`;
    case 'desktop':
      return `<div class="desk ${v.variant}"><div class="top"><span>Activités</span><span>09:41</span></div><div class="dock">${'<i></i>'.repeat(5)}</div><div class="w w1"><div class="bar"><i></i><i></i><i></i></div></div><div class="w w2"><div class="bar"><i></i><i></i><i></i></div></div></div>`;
    default:
      throw new Error(`visuel inconnu : ${v.type}`);
  }
}

function page(c) {
  const t = THEMES[c.theme];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1200px;height:630px;overflow:hidden;font-family:Ubuntu,'DejaVu Sans','Liberation Sans',sans-serif;color:#fff;
    background:radial-gradient(900px 500px at 85% 50%, ${t.glow}55, transparent 60%),linear-gradient(135deg, ${t.bg1}, ${t.bg2});}
  body::before{content:'';position:absolute;inset:0;background-image:linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px);background-size:40px 40px}
  .wrap>div{min-width:0}.wrap{position:absolute;inset:0;display:grid;grid-template-columns:470px minmax(0,1fr);align-items:center;gap:40px;padding:0 70px}
  .kicker{color:${t.accent};font-weight:700;font-size:22px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:18px}
  h1{font-size:58px;line-height:1.08;font-weight:800;letter-spacing:-.01em}
  .brand{position:absolute;left:70px;bottom:44px;display:flex;align-items:center;gap:12px;font-size:22px;font-weight:700;color:#ffffffcc}
  .brand b{display:grid;place-items:center;width:38px;height:38px;border-radius:9px;background:#0b6b54;font:700 16px 'DejaVu Sans Mono',monospace;color:#fff}
  .win{background:#0d1117ee;border:1px solid #ffffff22;border-radius:14px;box-shadow:0 30px 60px -20px #000c;overflow:hidden}
  .bar{display:flex;align-items:center;gap:8px;padding:12px 16px;background:#161b22;border-bottom:1px solid #ffffff14}
  .bar i{width:13px;height:13px;border-radius:50%;background:#ff5f57}.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
  .bar span{margin-left:10px;color:#9aa4ad;font:15px 'DejaVu Sans Mono',monospace}
  .code{padding:22px 24px;font:21px/1.6 'DejaVu Sans Mono',monospace;color:#e6edf3;white-space:pre}
  .code .p{color:${t.accent};font-weight:700}.code .c{color:#7d8590}
  .code.file div{color:#e6edf3}
  .disk{background:#0d1117dd;border:1px solid #ffffff22;border-radius:14px;padding:26px;box-shadow:0 30px 60px -20px #000c}
  .disk-label{font:18px 'DejaVu Sans Mono',monospace;color:#9aa4ad;margin-bottom:14px}
  .parts{display:flex;gap:6px;height:120px}
  .part{border-radius:8px;display:grid;place-items:center;font:700 20px 'DejaVu Sans Mono',monospace;min-width:0}
  .part.win{background:#2563eb}.part.root{background:${t.glow}}.part.swap{background:#6b7280}.part.home{background:#16a34a}
  .nas{display:grid;gap:18px;justify-items:center}
  .drives{display:flex;gap:26px}
  .drive{width:190px;height:150px;border-radius:14px;background:linear-gradient(160deg,#3b4652,#1c232b);border:1px solid #ffffff2a;display:flex;flex-direction:column;justify-content:flex-end;padding:16px;box-shadow:0 20px 40px -15px #000c}
  .drive b{width:14px;height:14px;border-radius:50%;background:#3ddc97;box-shadow:0 0 12px #3ddc97;margin-bottom:auto}
  .drive span{font:18px 'DejaVu Sans Mono',monospace;color:#cbd5e1}
  .mirror{font:700 22px 'DejaVu Sans Mono',monospace;color:${t.accent};border:2px dashed ${t.accent}88;border-radius:999px;padding:6px 22px}
  .shares{display:flex;gap:12px}.shares span{background:#ffffff1a;border:1px solid #ffffff30;border-radius:8px;padding:6px 16px;font:700 19px 'DejaVu Sans Mono',monospace}
  .eps{list-style:none;padding:18px 26px;counter-reset:e;font-size:22px;line-height:1.75}
  .eps li{counter-increment:e}.eps li::before{content:counter(e,decimal-leading-zero);color:${t.accent};font:700 18px 'DejaVu Sans Mono',monospace;margin-right:14px}
  .desk{position:relative;height:330px;border-radius:14px;overflow:hidden;border:1px solid #ffffff2a;background:radial-gradient(400px 260px at 70% 70%, ${t.glow}aa, transparent 70%),linear-gradient(135deg,#3b0d2f,#7a2858);box-shadow:0 30px 60px -20px #000c}
  .desk .top{position:absolute;inset:0 0 auto 0;height:30px;background:#000c;display:flex;justify-content:space-between;align-items:center;padding:0 14px;font-size:14px;color:#ddd}
  .desk .dock{position:absolute;left:10px;top:44px;bottom:14px;width:48px;background:#0009;border-radius:12px;display:flex;flex-direction:column;gap:10px;padding:10px 8px}
  .desk .dock i{height:32px;border-radius:8px;background:#ffffff40}.desk .dock i:first-child{background:${t.glow}}
  .desk .w{position:absolute;border-radius:10px;background:#f4f4f2;box-shadow:0 18px 40px -10px #000b;overflow:hidden}
  .desk .w .bar{background:#e2e2df;padding:9px 12px;border:0}
  .desk .w1{left:90px;top:60px;width:270px;height:190px}.desk .w2{left:250px;top:120px;width:300px;height:180px;background:#1d2127}
  .desk .w2 .bar{background:#2b3036}
  .desk.effects .w1{transform:perspective(600px) rotateY(24deg) skewY(-3deg);opacity:.9}
  .desk.effects .w2{transform:perspective(600px) rotateY(-14deg) rotateZ(-3deg);opacity:.85}
  </style></head><body>
  <div class="wrap"><div><div class="kicker">${esc(c.kicker)}</div><h1>${esc(c.label)}</h1></div><div>${visual(c.visual)}</div></div>
  <div class="brand"><b>&gt;_</b>tutoriels-video.fr</div>
  </body></html>`;
}

await fs.mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let n = 0;
for (const c of covers) {
  if (only && c.slug !== only) continue;
  await tab.setContent(page(c), { waitUntil: 'load' });
  await tab.screenshot({ path: path.join(outDir, `${c.slug}.jpg`), type: 'jpeg', quality: 84 });
  n++;
}
// Icônes : le SVG rendu en PNG, et un .ico qui contient simplement ce PNG
// (format accepté par tous les navigateurs depuis Windows Vista).
const svg = await fs.readFile(path.join(root, 'public/favicon.svg'), 'utf8');
async function renderIcon(size) {
  const icon = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await icon.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  const png = await icon.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  await icon.close();
  return png;
}
if (!only) {
  // iOS arrondit lui-même les coins : fond plein, sans transparence.
  const touch = await browser.newPage({ viewport: { width: 180, height: 180 } });
  await touch.setContent(`<html><body style="margin:0;background:#0b6b54">${svg.replace('<svg ', '<svg width="180" height="180" ').replace('rx="7"', 'rx="0"')}</body></html>`);
  await fs.writeFile(path.join(root, 'public/apple-touch-icon.png'), await touch.screenshot());
  const png32 = await renderIcon(32);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4); // ICO, 1 image
  header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png32.length, 14); header.writeUInt32LE(22, 18);
  await fs.writeFile(path.join(root, 'public/favicon.ico'), Buffer.concat([header, png32]));
}
await browser.close();
console.log(`${n} image(s) à la une générée(s) dans public/images/une/${only ? '' : ', icônes dans public/'}.`);
