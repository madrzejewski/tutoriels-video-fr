// Sitemaps au format et aux noms de Yoast (sitemap_index.xml, post-sitemap.xml,
// page-sitemap.xml, category-sitemap.xml) : les URL déjà déclarées dans la
// Search Console restent valides.
import { SITE, absolute } from '../data/site';

export interface UrlEntry { loc: string; lastmod?: Date; images?: string[] }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function urlset(entries: UrlEntry[]): Response {
  const body = entries.map(e => [
    '\t<url>',
    `\t\t<loc>${esc(absolute(e.loc))}</loc>`,
    ...(e.lastmod ? [`\t\t<lastmod>${e.lastmod.toISOString().replace('.000Z', '+00:00')}</lastmod>`] : []),
    ...(e.images ?? []).map(src => `\t\t<image:image>\n\t\t\t<image:loc>${esc(absolute(src))}</image:loc>\n\t\t</image:image>`),
    '\t</url>',
  ].join('\n')).join('\n');
  return xml(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`);
}

export function sitemapIndex(entries: { loc: string; lastmod: Date }[]): Response {
  const body = entries.map(e => `\t<sitemap>\n\t\t<loc>${esc(absolute(e.loc))}</loc>\n\t\t<lastmod>${e.lastmod.toISOString().replace('.000Z', '+00:00')}</lastmod>\n\t</sitemap>`).join('\n');
  return xml(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`);
}

const xml = (body: string) => new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });

export const SITE_ORIGIN = SITE.origin;
