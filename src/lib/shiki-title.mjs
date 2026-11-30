// Transformer Shiki pour les blocs de code Markdown : lit le titre dans la
// méta du bloc (```bash title="Mettre à jour Debian") et enveloppe le <pre>
// dans une <figure> avec une légende. Sans titre, la légende affiche le langage.
const LABELS = { bash: 'Terminal', sh: 'Terminal', sql: 'SQL', apache: 'Apache', apacheconf: 'Apache', php: 'PHP', html: 'HTML', text: 'Texte' };

export const codeTitle = {
  name: 'tutoriels-video:code-title',
  root(root) {
    const raw = this.options.meta?.__raw ?? '';
    const title = raw.match(/title="([^"]+)"/)?.[1];
    const lang = this.options.lang;
    const pre = root.children.find(node => node.type === 'element' && node.tagName === 'pre');
    if (!pre) return;
    pre.properties.tabindex = '0';
    const caption = {
      type: 'element',
      tagName: 'figcaption',
      properties: { className: ['code-title'] },
      children: [
        { type: 'element', tagName: 'span', properties: { className: ['code-lang'] }, children: [{ type: 'text', value: LABELS[lang] ?? lang }] },
        ...(title ? [{ type: 'element', tagName: 'span', properties: { className: ['code-name'] }, children: [{ type: 'text', value: title }] }] : []),
      ],
    };
    root.children = [{ type: 'element', tagName: 'figure', properties: { className: ['code-block'] }, children: [caption, pre] }];
  },
};
