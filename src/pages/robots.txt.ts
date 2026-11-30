import { SITE } from '../data/site';

// Plus de PHP ni de pages WordPress à exclure : tout le site statique est
// explorable, sauf la recherche (résultats calculés dans le navigateur).
export function GET() {
  return new Response(
    ['User-agent: *', 'Disallow: /recherche/', 'Disallow: /pagefind/', '', `Sitemap: ${SITE.origin}/sitemap_index.xml`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
