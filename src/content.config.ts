import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_SLUGS } from './data/categories';
import { CTF_KIND_SLUGS, DIFFICULTIES } from './data/ctf';

// A post is either src/content/posts/<slug>.mdx or src/content/posts/<slug>/index.mdx
// (the folder form keeps the poster and screenshots next to the text).
const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: '**/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\/index\.mdx?$/, '').replace(/\.mdx?$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      category: z.enum(CATEGORY_SLUGS),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverCredit: z.string().optional(),
      series: z.string().optional(),
      seriesPart: z.number().int().positive().optional(),
      level: z.enum(['intro', 'intermediate', 'advanced']).optional(),
      tlp: z.enum(['clear', 'green', 'amber', 'amber+strict', 'red']).optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      toc: z.boolean().default(true),
      // Set this to turn a post into a CTF writeup: it gets a challenge card and shows on /ctf/.
      ctf: z
        .object({
          event: z.string(),
          challenge: z.string(),
          kind: z.enum(CTF_KIND_SLUGS),
          points: z.number().int().nonnegative().optional(),
          solves: z.number().int().nonnegative().optional(),
          difficulty: z.enum(DIFFICULTIES).optional(),
          author: z.string().optional(),
          flag: z.string().optional(),
          url: z.url().optional(),
        })
        .optional(),
    }),
});

// Cheatsheets: src/content/cheatsheets/<slug>.mdx
const cheatsheets = defineCollection({
  loader: glob({ base: './src/content/cheatsheets', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tool: z.string(),
    category: z.enum(CATEGORY_SLUGS),
    tags: z.array(z.string()).default([]),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

// Standalone pages such as /uses/ and /now/: src/content/pages/<slug>.mdx
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

// Learning paths: an ordered list of posts, cheatsheets and outside reading.
// src/content/paths/<slug>.md, the body is the intro shown on the path page.
const step = z
  .object({
    post: z.string().optional(),
    cheatsheet: z.string().optional(),
    url: z.url().optional(),
    title: z.string().optional(),
    note: z.string().optional(),
  })
  .refine((s) => [s.post, s.cheatsheet, s.url].filter(Boolean).length === 1, {
    message: 'Each step needs exactly one of: post, cheatsheet, url',
  })
  .refine((s) => !s.url || s.title, { message: 'A url step needs a title' });

const paths = defineCollection({
  loader: glob({ base: './src/content/paths', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    level: z.enum(['intro', 'intermediate', 'advanced']).optional(),
    category: z.enum(CATEGORY_SLUGS).optional(),
    order: z.number().int().default(0),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    steps: z.array(step).min(1),
  }),
});

export const collections = { posts, cheatsheets, pages, paths };
