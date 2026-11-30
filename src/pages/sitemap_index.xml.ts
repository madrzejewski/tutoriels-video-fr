import { sitemapIndex } from '../lib/sitemap';
import { postEntries, pageEntries, categoryEntries, lastmodOf } from '../lib/sitemap-data';

export async function GET() {
  return sitemapIndex([
    { loc: '/post-sitemap.xml', lastmod: lastmodOf(await postEntries()) },
    { loc: '/page-sitemap.xml', lastmod: lastmodOf(await pageEntries()) },
    { loc: '/category-sitemap.xml', lastmod: lastmodOf(await categoryEntries()) },
  ]);
}
