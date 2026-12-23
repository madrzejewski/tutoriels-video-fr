// llms.txt (https://llmstxt.org/) : résumé du site et liste des tutoriels pour
// les assistants IA, comme celui que générait Yoast.
import { SITE, AUTHOR } from '../data/site';
import { getPosts, categories, categoryUrl, homeData } from '../lib/content';

export async function GET() {
  const posts = new Map((await getPosts()).map(p => [p.id, p]));
  const lines = [
    `# ${SITE.name}`,
    '',
    `> Tutoriels vidéo gratuits en français sur Linux, la ligne de commande et l'administration d'un serveur dédié Debian. Créé en ${SITE.founded} par ${AUTHOR.name} (${AUTHOR.about}) quand il était lycéen puis étudiant, revu et mis à jour en 2026. Il est aujourd'hui ingénieur Linux, DevOps et infrastructure.`,
    '',
  ];
  const listed = new Set<string>();
  for (const s of homeData.sections.filter(s => s.posts.length)) {
    lines.push(`## ${s.title}`, '');
    for (const slug of s.posts) {
      const p = posts.get(slug);
      if (!p) continue;
      listed.add(slug);
      lines.push(`- [${p.data.title}](${SITE.origin}/${slug}/): ${p.data.description}`);
    }
    lines.push('');
  }
  const others = [...posts.values()].filter(p => !listed.has(p.id));
  if (others.length) {
    lines.push('## Autres tutoriels', '');
    for (const p of others) lines.push(`- [${p.data.title}](${SITE.origin}/${p.id}/): ${p.data.description}`);
    lines.push('');
  }
  lines.push('## Rubriques', '');
  for (const c of categories.filter(c => c.indexed)) lines.push(`- [${c.name}](${SITE.origin}${categoryUrl(c)}): ${c.description}`);
  lines.push('', '## Optional', '', `- [À propos](${SITE.origin}/a-propos/): qui écrit ces tutos et l'historique du site`, `- [Flux RSS](${SITE.origin}/feed/)`, '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
