import { SITE } from '../data/site';
import { LLMS_FULL_URL, LLMS_URL } from '../lib/llms';

// Plus de PHP ni de pages WordPress à exclure : tout le site statique est
// explorable. /recherche/ aussi, pour que les moteurs y lisent son noindex
// (bloquée ici, une ancienne URL /?s= redirigée pourrait rester dans l'index
// sans contenu). L'index Pagefind n'a rien à faire dans les résultats.
//
// Robots d'IA : tous bienvenus, entraînement compris. Ils sont nommés pour que
// ce soit explicite. Un robot qui trouve son nom ignore le groupe « * » : leur
// groupe reprend donc le même Disallow.
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  'Google-Extended', 'GoogleOther', 'Applebot-Extended',
  'PerplexityBot', 'Perplexity-User',
  'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'FacebookBot',
  'Amazonbot', 'Bytespider', 'CCBot', 'cohere-ai', 'MistralAI-User',
  'DuckAssistBot', 'YouBot', 'Diffbot', 'AI2Bot', 'Timpibot',
];

export function GET() {
  const lines = [
    'User-agent: *',
    'Disallow: /pagefind/',
    '',
    '# Robots d\'IA : accès complet',
    ...AI_BOTS.map(b => `User-agent: ${b}`),
    'Allow: /',
    'Disallow: /pagefind/',
    '',
    '# LLMs - AI-readable site descriptions',
    '# https://llmstxt.org/',
    `# llms.txt: ${LLMS_URL}`,
    `# llms-full.txt: ${LLMS_FULL_URL}`,
    '',
    `Sitemap: ${SITE.origin}/sitemap_index.xml`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
