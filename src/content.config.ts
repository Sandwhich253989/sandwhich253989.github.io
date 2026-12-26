import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const nonblank = z.string().trim().min(1);

const articleSchema = ({ image }: SchemaContext) =>
  z
    .object({
      title: nonblank,
      description: nonblank,
      displayHeadline: nonblank.optional(),
      deck: nonblank.optional(),
      artwork: z.enum(['hero', 'unclaimed', 'takeoff', 'dutybound']).optional(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      tags: z.array(nonblank).default([]),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: nonblank.optional(),
    })
    .refine((data) => !data.cover || !!data.coverAlt, {
      message: 'coverAlt is required when cover is set',
      path: ['coverAlt'],
    });

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: articleSchema,
});

const writeups = defineCollection({
  loader: glob({ base: './src/content/writeups', pattern: '**/*.{md,mdx}' }),
  schema: (context) =>
    articleSchema(context).safeExtend({
      os: z.enum(['Windows', 'Linux']).optional(),
      machine: nonblank,
      platform: nonblank.optional(),
      difficulty: nonblank.optional(),
    }),
});

export const collections = { blog, writeups };
