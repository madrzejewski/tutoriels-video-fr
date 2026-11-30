// Flux RSS des articles, servi sur /feed/ comme sous WordPress (Nginx sert
// /feed/index.xml pour /feed/ avec le type application/rss+xml).
// Deux dates par article : <pubDate> (publication) et <atom:updated>
// (dernière mise à jour). <lastBuildDate> suit la mise à jour la plus récente.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, postUrl, categoryBySlug } from '../../lib/content';
import { SITE } from '../../data/site';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  const lastUpdate = new Date(Math.max(...posts.map(p => p.data.updated.valueOf())));
  return rss({
    title: SITE.name,
    description: SITE.tagline,
    site: context.site!,
    trailingSlash: true,
    xmlns: { atom: 'http://www.w3.org/2005/Atom', dc: 'http://purl.org/dc/elements/1.1/' },
    customData: [
      '<language>fr-FR</language>',
      `<lastBuildDate>${lastUpdate.toUTCString()}</lastBuildDate>`,
      `<atom:link href="${SITE.origin}/feed/" rel="self" type="application/rss+xml"/>`,
    ].join(''),
    items: posts.map(post => ({
      title: post.data.title,
      link: postUrl(post),
      description: post.data.description,
      pubDate: post.data.date,
      categories: post.data.categories.map(s => categoryBySlug.get(s)?.name).filter((n): n is string => Boolean(n)),
      customData: [
        `<dc:creator>Alexis Madrzejewski</dc:creator>`,
        `<atom:updated>${post.data.updated.toISOString()}</atom:updated>`,
      ].join(''),
    })),
  });
}
