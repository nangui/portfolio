import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The articles. They are written in French and served under /fr/blog
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog'
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    pubDate: z.date(),
    author: z.string().optional().default('Adonai Nangui'),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
  }),
});

// Collection Labo: personal experiments, never presented as client missions.
// `source` is the path of the README the figures come from.
const lab = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/lab'
  }),
  schema: z.object({
    slug: z.string(),
    locale: z.literal('en'),
    title: z.string(),
    status: z.enum(['live', 'private', 'in-progress']),
    // One plain-language line: what the experiment shows a client. Never a claim the README does not support
    proof: z.string().optional(),
    summary: z.string(),
    figures: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
    source: z.string(),
    order: z.number(),
  }),
});

export const collections = { blog, lab };
