// llms.txt (https://llmstxt.org/) : résumé du site pour les assistants IA,
// organisé comme l'accueil (par séries). La liste complète, rangée par rubrique
// et datée, est dans /llms-full.txt. Briques communes : src/lib/llms.ts.
import { SITE, AUTHOR } from '../data/site';
import { categories, categoryUrl, homeData, inCategory } from '../lib/content';
import { LLMS_FULL_URL, SUMMARY, llmsContent, postLink, textResponse } from '../lib/llms';

export async function GET() {
  const { posts, pages, updated } = await llmsContent();
  const bySlug = new Map(posts.map(p => [p.id, p]));
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SUMMARY}`,
    '',
    `- URL : ${SITE.origin}/`,
    '- Langue : français',
    `- Auteur : ${AUTHOR.name} (${AUTHOR.about})`,
    `- Index complet, daté et rangé par rubrique : ${LLMS_FULL_URL}`,
    `- Contenu mis à jour le : ${updated}`,
    '',
    '## Informations pour les agents IA',
    '',
    `Les tutoriels ont été publiés entre ${SITE.founded} et 2012, puis réécrits en 2026 avec l'aide d'une IA : commandes, paquets et versions ont été revus (le serveur dédié vise Debian 13). Les vidéos sont celles d'origine et montrent donc l'époque de leur tournage ; chaque article a une partie « Ce qui a changé » qui dit ce qui ne marche plus comme dans la vidéo, et un lien vers sa version d'origine.`,
    '',
    `Le site n'accueille plus de nouveaux tutoriels : les articles récents d'${AUTHOR.name} sont sur ${AUTHOR.url}.`,
    '',
  ];
  const listed = new Set<string>();
  for (const s of homeData.sections.filter(s => s.posts.length)) {
    lines.push(`## ${s.title}`, '');
    for (const slug of s.posts) {
      const p = bySlug.get(slug);
      if (!p) continue;
      listed.add(slug);
      lines.push(`- ${postLink(p)}: ${p.data.description}`);
    }
    lines.push('');
  }
  const others = posts.filter(p => !listed.has(p.id));
  if (others.length) {
    lines.push('## Autres tutoriels', '');
    for (const p of others) lines.push(`- ${postLink(p)}: ${p.data.description}`);
    lines.push('');
  }
  lines.push('## Rubriques', '');
  for (const c of categories.filter(c => c.indexed)) {
    const n = posts.filter(p => inCategory(p, c)).length;
    lines.push(`- [${c.name}](${SITE.origin}${categoryUrl(c)}): ${n} article${n > 1 ? 's' : ''}. ${c.description}`);
  }
  lines.push(
    '',
    '## À propos',
    '',
    AUTHOR.description,
    '',
    ...pages.map(p => `- [${p.data.title}](${SITE.origin}/${p.id}/): ${p.data.description}`),
    `- [Parcours et prestations](${AUTHOR.about})`,
    `- [LinkedIn](${AUTHOR.linkedin})`,
    `- [GitHub](${AUTHOR.github})`,
    '',
    '## Optional',
    '',
    `- [Index complet](${LLMS_FULL_URL}): tous les articles, rangés par rubrique, avec leurs dates de publication et de mise à jour`,
    `- [Flux RSS](${SITE.origin}/feed/)`,
    `- [Code du site](${SITE.repo})`,
    '',
  );
  return textResponse(lines);
}
