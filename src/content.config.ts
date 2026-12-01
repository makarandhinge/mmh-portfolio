import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https?$/ });
const common = z.object({
  title: text,
  summary: text,
  published: z.coerce.date(),
  draft: z.boolean().default(false),
  demo: z.boolean().default(true),
  seo: z
    .object({ title: text.optional(), description: text.optional() })
    .optional(),
});

export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '*.{md,mdx}', base: './src/content/projects' }),
    schema: common.extend({
      status: text,
      technologies: z.array(text).min(1),
      featured: z.boolean().default(false),
      cover: z
        .object({
          src: z
            .string()
            .regex(/^\/images\/[a-z0-9-]+\.(svg|webp|avif|png|jpg)$/),
          alt: text,
        })
        .optional(),
      repository: url.optional(),
      demoUrl: url.optional(),
    }),
  }),
  blog: defineCollection({
    loader: glob({ pattern: '*.{md,mdx}', base: './src/content/blog' }),
    schema: common
      .extend({
        tags: z.array(text).min(1),
        updated: z.coerce.date().optional(),
      })
      .refine(({ published, updated }) => !updated || updated >= published, {
        message: 'Updated date must be on or after publication.',
        path: ['updated'],
      }),
  }),
};
