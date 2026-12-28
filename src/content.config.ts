import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const text = z.string().min(1);
const paragraphs = z.array(text).min(1);
const bilingual = z.object({ kn: text, en: text });

/** Astro sorts entries by id, so the position in the file is kept as `order`. */
const listFile = (path: string) =>
  file(path, {
    parser: (source) =>
      (parse(source) as Record<string, unknown>[]).map((entry, order) => ({ ...entry, order })),
  });

/** A missing or misspelt field stops the build with a clear message instead of breaking the page. */
const about = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/about' }),
  schema: z.object({
    intro: z.object({ title: text, paragraphs }),
    ideals: z.object({
      title: text,
      imageAlt: text,
      items: z.array(z.object({ name: text, text })).min(1),
    }),
    quote: z.object({ title: text, imageAlt: text, intro: text, text }),
    origin: z.object({ title: text, paragraphs }),
    firstWedding: z.object({
      title: text,
      photoCaption: text,
      invitationCaption: text,
      paragraphs,
    }),
    quotes: z.object({ title: text }),
  }),
});

const quotes = defineCollection({
  loader: listFile('src/content/quotes/quotes.yaml'),
  schema: z.object({ order: z.number(), author: bilingual, text: bilingual }),
});

const downloads = defineCollection({
  loader: listFile('src/content/downloads/downloads.yaml'),
  schema: z.object({
    order: z.number(),
    layout: z.enum(['list', 'grid']),
    title: bilingual,
    note: bilingual.optional(),
    contactLink: z.boolean().default(false),
    items: z
      .array(
        z
          .object({
            file: text.optional(),
            url: z.url().optional(),
            size: text.optional(),
            preview: text.optional(),
            title: bilingual,
            detail: bilingual.optional(),
          })
          .refine((item) => Boolean(item.file) !== Boolean(item.url), 'Give either file or url'),
      )
      .min(1),
  }),
});

export const collections = { about, quotes, downloads };
