// llms-full.txt : l'index complet des articles pour les assistants IA, rangé
// par rubrique (catégorie principale de chaque article, donc chacun une seule
// fois) avec ses dates et sa description. Le résumé est dans /llms.txt.
// Briques communes : src/lib/llms.ts.
import { SITE, AUTHOR } from '../data/site';
import { categories, mainCategory, type Category, type Post } from '../lib/content';
import { LLMS_URL, SUMMARY, llmsContent, postDates, postLink, textResponse } from '../lib/llms';

export async function GET() {
  const { posts, pages, updated } = await llmsContent();
  const groups = new Map<Category | undefined, Post[]>();
  for (const p of posts) {
    const c = mainCategory(p);
    groups.set(c, [...(groups.get(c) ?? []), p]);
  }
  // Les rubriques les plus fournies d'abord, les articles sans rubrique indexée à la fin.
  const order = [...categories.filter(c => groups.has(c)).sort((a, b) => groups.get(b)!.length - groups.get(a)!.length), undefined]
    .filter(c => groups.has(c));

  const lines = [
    `# ${SITE.name} - Index complet des articles`,
    '',
    SUMMARY,
    '',
    `> URL du site : ${SITE.origin}/`,
    `> Contenu mis à jour le : ${updated}`,
    `> Version résumée : ${LLMS_URL}`,
    '',
    `## Articles (${posts.length} au total)`,
    '',
  ];
  for (const c of order) {
    lines.push(`### ${c?.name ?? 'Autres tutoriels'}`, '');
    if (c) lines.push(c.description, '');
    for (const p of groups.get(c)!) lines.push(`- ${postLink(p)} - ${postDates(p)}`, `  ${p.data.description}`);
    lines.push('');
  }
  lines.push('## Pages', '');
  for (const p of pages) lines.push(`- [${p.data.title}](${SITE.origin}/${p.id}/)`, `  ${p.data.description}`);
  lines.push('', `## Auteur : ${AUTHOR.name}`, '', AUTHOR.description, '', `- ${AUTHOR.about}`, `- ${AUTHOR.linkedin}`, '');
  return textResponse(lines);
}
