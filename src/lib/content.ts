import { getCollection, type CollectionEntry } from 'astro:content';
import categoriesData from '../data/categories.json';
import home from '../data/home.json';

export type Post = CollectionEntry<'posts'>;
export interface Category {
  id: number;
  slug: string;
  path: string;
  name: string;
  parent: string | null;
  indexed: boolean;
  title: string;
  description: string;
}

export const categories = categoriesData as Category[];
export const categoryBySlug = new Map(categories.map(c => [c.slug, c]));
export const categoryUrl = (c: Category) => `/category/${c.path}/`;
export const postUrl = (post: Post) => `/${post.id}/`;

/** Articles du plus récent (date de publication) au plus ancien. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts');
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Comme WordPress : une catégorie liste aussi les articles de ses sous-catégories. */
export function inCategory(post: Post, category: Category): boolean {
  return post.data.categories.some(slug => {
    for (let c = categoryBySlug.get(slug); c; c = c.parent ? categoryBySlug.get(c.parent) : undefined) {
      if (c.slug === category.slug) return true;
    }
    return false;
  });
}

/** Catégorie principale d'un article : la plus précise parmi les indexées. */
export function mainCategory(post: Post): Category | undefined {
  const cats = post.data.categories.map(slug => categoryBySlug.get(slug)).filter((c): c is Category => Boolean(c?.indexed));
  return cats.find(c => c.parent) ?? cats[0];
}

export interface Series { title: string; intro: string; posts: string[]; html: string }
export const homeData = home as { title: string; intro: string; updated: string; sections: Series[] };

/** Série (section de l'accueil) qui contient l'article. */
export const seriesOf = (slug: string) => homeData.sections.find(s => s.posts.includes(slug));

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(date);

/**
 * Temps de lecture en minutes : mots du texte (code compris, balises HTML et
 * syntaxe Markdown retirées) à 200 mots par minute. Ne compte pas la vidéo.
 */
export function countWords(body: string | undefined): number {
  const text = (body ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[#>*_`[\]|-]/g, ' ');
  return text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
}

export const readingTime = (body: string | undefined) => Math.max(1, Math.round(countWords(body) / 200));

export const formatMonth = (date: Date) =>
  new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(date);
