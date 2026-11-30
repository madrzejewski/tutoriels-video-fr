/*
 * Audit d'accessibilité (axe-core, règles WCAG 2.1 A et AA) des pages types,
 * en clair et en sombre, sur le site servi par le Nginx de test. Donne aussi
 * le poids transféré de chaque page au chargement.
 *
 *   docker compose --profile nginx up -d nginx
 *   docker compose --profile tools run --rm browser node scripts/a11y-check.mjs
 */
import fs from 'node:fs/promises';
import { chromium } from '/opt/browser/node_modules/playwright/index.mjs';

const base = process.env.SITE_URL ?? 'http://nginx:8080';
const axeSource = await fs.readFile('/opt/browser/node_modules/axe-core/axe.min.js', 'utf8');
const pages = [
  '/', '/se-connecter-en-ssh-a-un-serveur-dedie-ov/', '/controler-un-ordinateur-a-distance-grace-a-vnc/',
  '/personnaliser-son-environnement-de-travail-ubuntu/', '/installation-basique-dubuntu-2/',
  '/category/serveur_dedie/', '/recherche/?q=ssh', '/a-propos/', '/n-existe-pas/',
];

const browser = await chromium.launch();
const problems = [];
for (const scheme of ['light', 'dark']) {
  for (const [vname, viewport] of [['mobile', { width: 390, height: 844 }], ['bureau', { width: 1280, height: 900 }]]) {
    const page = await browser.newPage({ viewport, colorScheme: scheme });
    for (const url of pages) {
      await page.goto(base + url, { waitUntil: 'networkidle' });
      if (url.startsWith('/recherche/')) await page.waitForSelector('.search-result', { timeout: 15000 }).catch(() => {});
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
      for (const v of result.violations) {
        for (const node of v.nodes.slice(0, 4)) {
          problems.push(`${scheme} ${vname} ${url} [${v.impact}] ${v.id} : ${node.target.join(' ')} — ${node.failureSummary.split('\n').slice(1, 2).join('').trim()}`);
        }
      }
      if (scheme === 'light' && vname === 'mobile') {
        const kb = await page.evaluate(() => Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), performance.getEntriesByType('navigation')[0].transferSize || 0) / 1024));
        console.log(`  poids ${url} : ${kb} Ko`);
      }
    }
    await page.close();
  }
}
await browser.close();
const unique = [...new Set(problems)];
if (unique.length) {
  console.log(`${unique.length} problème(s) d'accessibilité :`);
  for (const p of unique) console.log(`  - ${p}`);
  process.exit(1);
}
console.log('Aucun problème WCAG 2.1 AA détecté par axe-core.');
