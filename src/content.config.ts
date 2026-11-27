import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const journal = defineCollection({
  // Markdown by default; MDX when an article needs an interactive exhibit between paragraphs.
  loader: glob({ base: './src/content/journal', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One or two sentences: the card summary and the article's introduction. */
        description: z.string(),
        category: z.enum(['projects', 'updates', 'engineering', 'community', 'milestones', 'research']),
        date: z.coerce.date(),
        updated: z.coerce.date().optional(),
        /** The featured article leads the Journal page and the homepage. */
        featured: z.boolean().default(false),
        /** Be honest about where the work stands. Shown as a badge when set. */
        stage: z.enum(['finished', 'experimental', 'planned']).optional(),
        /** Related projects, by slug (src/data/projects). */
        projects: z.array(z.enum(['atomplasma', 'git-visualizer'])).default([]),
        /** Further reading shown beside the article. */
        resources: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
        /** Cover image, relative to the post. Without one, a circuit is generated from the slug. */
        cover: image().optional(),
        coverAlt: z.string().optional(),
      })
      .refine((post) => !post.cover || post.coverAlt, {
        message: 'A post with a cover also needs coverAlt.',
        path: ['coverAlt'],
      }),
});

export const collections = { journal };
