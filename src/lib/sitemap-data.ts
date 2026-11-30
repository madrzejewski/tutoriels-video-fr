import { getCollection } from 'astro:content';
import { categories, categoryUrl, getPosts, inCategory } from './content';
import home from '../data/home.json';
import type { UrlEntry } from './sitemap';

const max = (dates: Date[]) => new Date(Math.max(...dates.map(d => d.valueOf())));

export async function postEntries(): Promise<UrlEntry[]> {
  return (await getPosts()).map(p => ({ loc: `/${p.id}/`, lastmod: p.data.updated, images: p.data.image ? [p.data.image.src] : [] }));
}

export async function pageEntries(): Promise<UrlEntry[]> {
  const pages = await getCollection('pages');
  return [
    { loc: '/', lastmod: new Date(home.updated) },
    ...pages.map(p => ({ loc: `/${p.id}/`, lastmod: p.data.updated })),
  ];
}

export async function categoryEntries(): Promise<UrlEntry[]> {
  const posts = await getPosts();
  return categories.filter(c => c.indexed).map(c => ({
    loc: categoryUrl(c),
    lastmod: max(posts.filter(p => inCategory(p, c)).map(p => p.data.updated)),
  }));
}

export const lastmodOf = (entries: UrlEntry[]) => max(entries.map(e => e.lastmod!).filter(Boolean));
