import { SITE } from '../data/site';

// Plus de PHP ni de pages WordPress à exclure : tout le site statique est
// explorable. /recherche/ aussi, pour que les moteurs y lisent son noindex
// (bloquée ici, une ancienne URL /?s= redirigée pourrait rester dans l'index
// sans contenu). L'index Pagefind n'a rien à faire dans les résultats.
export function GET() {
  return new Response(
    ['User-agent: *', 'Disallow: /pagefind/', '', `Sitemap: ${SITE.origin}/sitemap_index.xml`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
