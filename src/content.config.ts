// Contenus générés par scripts/import-wordpress.mjs à partir de l'export
// WordPress. Les fichiers peuvent ensuite être modifiés à la main, mais un
// nouvel import les écrase.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const image = z.object({
  src: z.string(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  alt: z.string().default(''),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    /** Meta description (Yoast). */
    description: z.string(),
    /** Titre SEO s'il diffère du titre de l'article. */
    seoTitle: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date(),
    /** Slugs des catégories WordPress (src/data/categories.json). */
    categories: z.array(z.string()),
    image: image.optional(),
    /** Version d'origine de l'article, avant sa réécriture de 2026. */
    archive: z.string().optional(),
    /** L'article commence par la note « mis à jour avec l'aide d'une IA ». */
    aiUpdate: z.boolean().default(false),
    /** ID WordPress : sert aux redirections /?p=ID (deploy/nginx/maps.conf). */
    wpId: z.number(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date(),
    wpId: z.number(),
  }),
});

export const collections = { posts, pages };
