/*
 * Contrôle visuel : captures en mobile (390 px) et bureau (1280 px) des pages
 * types, servies par le Nginx de test, et détection de tout débordement
 * horizontal. Images dans .artifacts/screens/.
 *
 *   docker compose --profile nginx up -d nginx
 *   docker compose --profile tools run --rm browser
 */
import fs from 'node:fs/promises';
import { chromium } from '/opt/browser/node_modules/playwright/index.mjs';

const base = process.env.SITE_URL ?? 'http://nginx:8080';
const out = '.artifacts/screens';
const pages = [
  ['accueil', '/'],
  ['article-code-video', '/se-connecter-en-ssh-a-un-serveur-dedie-ov/'],
  ['article-dailymotion', '/controler-un-ordinateur-a-distance-grace-a-vnc/'],
  ['article-galerie', '/personnaliser-son-environnement-de-travail-ubuntu/'],
  ['article-mail', '/installation-et-configuration-dun-serveur-de-mail-avec-postfix-et-courier/'],
  ['categorie', '/category/serveur_dedie/'],
  ['recherche', '/recherche/?q=ssh'],
  ['erreur-404', '/n-existe-pas/'],
  ['a-propos', '/a-propos/'],
  ['erreur-410', '/integration-de-tinymce/'],
];
const viewports = [
  ['mobile', { width: 390, height: 844 }, true],
  ['bureau', { width: 1280, height: 900 }, false],
];
const schemes = (process.env.SCHEMES ?? 'light').split(',');

await fs.mkdir(out, { recursive: true });

// Une capture peut rester bloquée sur une page longue (iframes, rendu) : un
// second essai suffit en général.
async function shot(page, options) {
  try { await page.screenshot({ timeout: 30000, ...options }); }
  catch { await page.waitForTimeout(500); await page.screenshot({ timeout: 60000, ...options }); }
}
const browser = await chromium.launch();
const problems = [];
for (const scheme of schemes) {
  for (const [vname, viewport, isMobile] of viewports) {
    const context = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: 1, colorScheme: scheme });
    const page = await context.newPage();
    // Pas de YouTube dans le conteneur : les iframes restent vides.
    await page.route(/youtube-nocookie\.com/, route => route.abort());
    // Bouton de thème : il impose l'autre thème, et le choix survit au rechargement.
    {
      await page.goto(base + '/', { waitUntil: 'networkidle' });
      const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const before = await bg();
      const other = scheme === 'dark' ? 'light' : 'dark';
      await page.click('[data-theme-toggle]');
      const forced = await page.evaluate(() => document.documentElement.dataset.theme);
      const after = await bg();
      await page.reload({ waitUntil: 'networkidle' });
      const kept = await page.evaluate(() => document.documentElement.dataset.theme);
      if (forced !== other || after === before || kept !== other) problems.push(`${scheme} ${vname} : bouton de thème (${forced}, ${before} → ${after}, après rechargement ${kept})`);
      await shot(page, { path: `${out}/${scheme}-${vname}-theme-force-${other}.png` });
      await page.evaluate(() => localStorage.removeItem('theme'));
    }
    for (const [name, path] of pages) {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      if (name === 'recherche') await page.waitForSelector('.search-result', { timeout: 15000 }).catch(() => problems.push(`${vname} ${name} : aucun résultat affiché`));
      const overflow = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')].filter(el => {
          const r = el.getBoundingClientRect();
          if (r.right <= w + 1) return false;
          // Les blocs de code défilent dans leur propre boîte : on ne regarde que les éléments qui dépassent du viewport sans ancêtre qui les rogne.
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const o = getComputedStyle(p).overflowX;
            if (o === 'auto' || o === 'hidden' || o === 'scroll') return false;
          }
          return true;
        });
        return { scroll: document.documentElement.scrollWidth - w, wide: wide.slice(0, 5).map(el => `${el.tagName.toLowerCase()}.${el.className}`) };
      });
      if (overflow.scroll > 0 || overflow.wide.length) problems.push(`${scheme} ${vname} ${name} : débordement de ${overflow.scroll}px (${overflow.wide.join(', ')})`);
      await shot(page, { path: `${out}/${scheme}-${vname}-${name}.png`, fullPage: true });
      await shot(page, { path: `${out}/${scheme}-${vname}-${name}-haut.png` });
      // Au milieu de l'article : sommaire collant et section en cours.
      if (await page.locator('[data-toc]').count()) {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.4));
        await page.waitForTimeout(400);
        await shot(page, { path: `${out}/${scheme}-${vname}-${name}-sommaire.png` });
      }
      // Détails des articles : première vidéo, premier bloc de code, bas d'article.
      for (const [part, selector] of [['video', 'figure.video'], ['code', '.code-block'], ['galerie', '.gallery'], ['fin', '.series, .author-box']]) {
        const el = page.locator(selector).first();
        if (await el.count()) {
          await el.scrollIntoViewIfNeeded();
          await page.waitForTimeout(150);
          await shot(page, { path: `${out}/${scheme}-${vname}-${name}-${part}.png` });
        }
      }
    }
    await context.close();
  }
}
await browser.close();
console.log(`Captures dans ${out}/`);
if (problems.length) {
  console.log(`${problems.length} problème(s) :`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log('Aucun débordement horizontal.');
