import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Case study blocks rendered as structured sections on the project page.
// Each locale file carries its own language (the .fr file uses *_fr, the .en file *_en).
const titledTextSchema = z.object({ title: z.string(), text: z.string() });

const contributionSchema = z.object({
  title: z.string(),
  role: z.string().optional(),
  share: z.string().optional(),
  stack: z.array(z.string()).optional(),
  summary: z.string(),
  // Rendered as "<strong>title</strong>text": keep any leading space or punctuation in text
  details: z.array(titledTextSchema).optional(),
});

const deliveriesSchema = z.object({
  intro: z.string().optional(),
  items: z.array(titledTextSchema),
  outro: z.string().optional(),
});

const proofSchema = z.object({
  intro: z.string().optional(),
  lead: z.string(),
  text: z.string().optional(),
  note: z.string().optional(),
});

// Poster figure of a client mission: one big number and its caption, ordered on the home page
const posterSchema = z.object({
  figure: z.string(),
  caption: z.string(),
  order: z.number(),
});

// Collection Projets
const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects'
  }),
  schema: z.object({
    slug: z.string(),
    // Support for both single title/description and translated versions
    // At least one title must be provided (title or title_fr/title_en)
    title: z.string().optional(),
    title_fr: z.string().optional(),
    title_en: z.string().optional(),
    // At least one description must be provided
    description: z.string().optional(),
    description_fr: z.string().optional(),
    description_en: z.string().optional(),
    stack: z.array(z.string()),
    featured: z.boolean().optional().default(true),
    demoUrl: z.url().optional(),
    // Label of the demoUrl button: 'site' reads « Voir le site » instead of « Voir la démo »
    demoKind: z.enum(['demo', 'site']).default('demo'),
    githubUrl: z.url().optional(),
    image: z.string().optional(),
    images: z.array(z.string()).optional(), // Support for multiple images
    // What each screenshot shows, in the order of image/images (the .fr file carries _fr, the .en file _en)
    imageAlts_fr: z.array(z.string()).optional(),
    imageAlts_en: z.array(z.string()).optional(),
    // Share image (Open Graph), used instead of image/images and never shown on the page
    ogImage: z.string().optional(),
    role: z.string().optional(),
    role_fr: z.string().optional(),
    role_en: z.string().optional(),
    period: z.string().optional(),
    period_fr: z.string().optional(),
    period_en: z.string().optional(),
    // Key figures shown on the spotlight card of the projects section
    highlights_fr: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    highlights_en: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    // Mission poster of the home page (client missions only, never experiments)
    poster_fr: posterSchema.optional(),
    poster_en: posterSchema.optional(),
    contributions_fr: z.array(contributionSchema).optional(),
    contributions_en: z.array(contributionSchema).optional(),
    decisions_fr: z.array(titledTextSchema).optional(),
    decisions_en: z.array(titledTextSchema).optional(),
    deliveries_fr: deliveriesSchema.optional(),
    deliveries_en: deliveriesSchema.optional(),
    proof_fr: proofSchema.optional(),
    proof_en: proofSchema.optional(),
  }).refine(
    (data) => data.title || data.title_fr || data.title_en,
    { message: "At least one title (title, title_fr, or title_en) must be provided" }
  ).refine(
    (data) => data.description || data.description_fr || data.description_en,
    { message: "At least one description (description, description_fr, or description_en) must be provided" }
  ),
});

// Collection Blog
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    // The two versions of an article share a slug: the id adds the language when the file names one
    generateId: ({ entry, data }) => (data.locale ? `${data.slug}.${data.locale}` : String(data.slug ?? entry.replace(/\.md$/, ''))),
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    // Language of this version; both versions of an article share the slug (<slug>.fr.md, <slug>.en.md)
    locale: z.enum(['fr', 'en']).default('fr'),
    description: z.string(),
    pubDate: z.date(),
    author: z.string().optional().default('Adonai Nangui'),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
  }),
});

// Collection Labo: personal experiments, never presented as client missions.
// One file per locale; `source` is the path of the README the figures come from.
const lab = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/lab'
  }),
  schema: z.object({
    slug: z.string(),
    locale: z.enum(['fr', 'en']),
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

export const collections = { projects, blog, lab };
