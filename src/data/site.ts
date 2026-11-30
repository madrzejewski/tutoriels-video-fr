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
  consulting: 'https://madrzejewski.com/consulting/',
  contact: 'https://madrzejewski.com/contact/',
  linkedin: 'https://www.linkedin.com/in/madrzejewskialexis/',
  description:
    "Ingénieur Linux, DevOps et infrastructure. J'ai créé Tutoriels-Video en 2009 ; mon parcours, mes articles et mes prestations sont sur madrzejewski.com.",
  /** Même @id que le schéma Yoast du site WordPress, pour la continuité. */
  id: 'https://www.tutoriels-video.fr/#/schema/person/148b40e9caa3e100441a50c6419e0c8b',
} as const;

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
