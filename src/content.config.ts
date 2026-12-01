import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string().optional(),
    date: z.string().or(z.date()).optional(),
    lastModified: z.string().or(z.date()).optional(),
    categories: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    thumbnail: z.string().optional(),
    locale: z.string().optional(),
    filters: z.array(z.string()).optional(),
  }),
});

const portfolios = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/portfolios' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string().optional(),
    date: z.string().or(z.date()).optional(),
    lastModified: z.string().or(z.date()).optional(),
    tags: z.array(z.string()).optional(),
    thumbnail: z.string().optional(),
    demo: z.string().optional(), // Demo URL
    github: z.string().optional(), // GitHub repository URL
    tech: z.array(z.string()).optional(), // Technologies used
    featured: z.boolean().optional(), // Featured project
    pin: z.boolean().optional(), // Pinned project (higher priority in sorting)
    locale: z.string().optional(),
  }),
});

export const collections = {
  posts,
  portfolios,
};
