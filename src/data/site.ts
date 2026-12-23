// Identité du site et de l'auteur : SEO, JSON-LD, encart auteur, pied de page.
export const SITE = {
  name: 'Tutoriels-Video',
  tagline: 'Linux et serveurs en vidéo',
  origin: 'https://www.tutoriels-video.fr',
  lang: 'fr',
  locale: 'fr_FR',
  /** Titre et description de l'accueil (Yoast, repris du site WordPress). */
  homeTitle: 'Tutoriels-Video - Linux et serveurs en vidéo',
  homeDescription:
    "Tutoriels vidéo gratuits pour apprendre Linux, la ligne de commande et l'administration d'un serveur dédié Debian, revus et mis à jour en 2026.",
  founded: 2009,
  /** Code du site. */
  repo: 'https://github.com/madrzejewski/tutoriels-video-fr',
  /** Image de partage par défaut (accueil, catégories, pages) : scripts/make-covers.mjs, entrée « site ». */
  defaultImage: { src: '/images/une/site.jpg', width: 1200, height: 630, alt: '' },
} as const;

export const AUTHOR = {
  name: 'Alexis Madrzejewski',
  url: 'https://madrzejewski.com/',
  /** Page de référence de l'auteur : url du Person, rel="author", article:author. */
  about: 'https://madrzejewski.com/a-propos/',
  consulting: 'https://madrzejewski.com/consulting/',
  contact: 'https://madrzejewski.com/contact/',
  linkedin: 'https://www.linkedin.com/in/madrzejewskialexis/',
  github: 'https://github.com/madrzejewski',
  gitlab: 'https://gitlab.com/madrzejewski',
  description:
    "Ingénieur Linux, DevOps et infrastructure. J'ai créé Tutoriels-Video en 2009, quand j'étais lycéen puis étudiant ; l'administration Linux est devenue mon métier depuis. Mon parcours, mes articles et mes prestations sont sur madrzejewski.com.",
  /**
   * Le même @id que le Person de madrzejewski.com (src/lib/schema.ts du dépôt
   * pro-website) : les moteurs relient les deux sites à une seule personne.
   */
  id: 'https://madrzejewski.com/a-propos/#person',
} as const;

/** L'auteur pour le JSON-LD, le même sur toutes les pages. */
export const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': AUTHOR.id,
  name: AUTHOR.name,
  url: AUTHOR.about,
  description: AUTHOR.description,
  sameAs: [AUTHOR.about, AUTHOR.url, AUTHOR.linkedin, AUTHOR.github, AUTHOR.gitlab],
};

/** Le site pour le JSON-LD : créé, écrit et publié par l'auteur. */
export const WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': `${SITE.origin}/#website`,
  url: `${SITE.origin}/`,
  name: SITE.name,
  description: SITE.tagline,
  inLanguage: 'fr-FR',
  dateCreated: '2009-06',
  author: { '@id': AUTHOR.id },
  creator: { '@id': AUTHOR.id },
  publisher: { '@id': AUTHOR.id },
};

/** Catégories affichées dans le menu (les 4 indexées). */
export const NAV = [
  { href: '/category/serveur_dedie/', label: 'Serveur dédié' },
  { href: '/category/ubuntu/', label: 'Linux & Ubuntu' },
  { href: '/category/webdev/', label: 'Développement web' },
  { href: '/a-propos/', label: 'À propos' },
] as const;

/**
 * Umami (instance auto-hébergée). Valeurs fournies au build par les variables
 * PUBLIC_ANALYTICS_URL (ex. l'URL de l'instance, sans « / » final) et
 * PUBLIC_ANALYTICS_WEBSITE_ID (Umami : Settings > Websites > Edit). Vides :
 * aucun script de mesure dans le site.
 */
export const analytics = {
  host: (import.meta.env.PUBLIC_ANALYTICS_URL || '').replace(/\/$/, ''),
  websiteId: import.meta.env.PUBLIC_ANALYTICS_WEBSITE_ID || '',
  /** TRACKER_SCRIPT_NAME du serveur Umami (le même que pour madrzejewski.com). */
  script: 's.js',
};

export const absolute = (path: string) => new URL(path, SITE.origin).href;
