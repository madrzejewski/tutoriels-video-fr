// Briques communes de /llms.txt et /llms-full.txt (https://llmstxt.org/).
// Les deux fichiers sont générés au build à partir des collections : un
// article ajouté, retiré ou modifié y apparaît sans rien toucher ici.
// scripts/verify-urls.mjs vérifie que chaque article et chaque page y figure.
import { getCollection } from 'astro:content';
import { SITE, AUTHOR } from '../data/site';
import { getPosts, homeData, formatDate, type Post } from './content';

export const LLMS_URL = `${SITE.origin}/llms.txt`;
export const LLMS_FULL_URL = `${SITE.origin}/llms-full.txt`;

export const SUMMARY = `Tutoriels vidéo gratuits en français sur Linux, la ligne de commande et l'administration d'un serveur dédié Debian. Créé en ${SITE.founded} par ${AUTHOR.name} (${AUTHOR.about}) quand il était lycéen puis étudiant, revu et mis à jour en 2026. Il est aujourd'hui ingénieur Linux, DevOps et infrastructure.`;

const shortDate = (d: Date) =>
  new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Paris' }).format(d);

export const postLink = (p: Post) => `[${p.data.title}](${SITE.origin}/${p.id}/)`;

/** « publié le 13/08/2011, mis à jour le 30/11/2026 » (une seule date si elles tombent le même jour). */
export function postDates(p: Post): string {
  const pub = shortDate(p.data.date);
  const upd = shortDate(p.data.updated);
  return upd === pub ? `publié le ${pub}` : `publié le ${pub}, mis à jour le ${upd}`;
}

/** Tout ce que les deux fichiers listent, et la date du contenu le plus récent. */
export async function llmsContent() {
  const posts = await getPosts();
  const pages = (await getCollection('pages')).sort((a, b) => a.data.title.localeCompare(b.data.title, 'fr'));
  const dates = [...posts, ...pages].map(e => e.data.updated.valueOf());
  dates.push(new Date(homeData.updated).valueOf());
  return { posts, pages, updated: formatDate(new Date(Math.max(...dates))) };
}

export const textResponse = (lines: string[]) =>
  new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
