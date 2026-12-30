import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import { planConditions } from './lib/plan.ts';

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
            url: text.optional(),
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

const link = z.object({ to: z.string().startsWith('/'), kn: text, en: text });

const steps = defineCollection({
  loader: listFile('src/content/guidance/steps.yaml'),
  schema: z.object({
    order: z.number(),
    numbered: z.boolean(),
    title: bilingual,
    intro: bilingual,
    callout: bilingual.optional(),
    items: z
      .array(
        z.object({
          title: bilingual,
          text: bilingual,
          tag: bilingual.optional(),
          link: link.optional(),
        }),
      )
      .min(1),
  }),
});

const marriageCode = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/guidance/marriage-code' }),
  schema: z.object({
    title: text,
    background: z.object({ title: text, paragraphs }),
    addressee: paragraphs,
    intro: text,
    pledges: paragraphs,
    closing: text,
    signatures: z.object({ groom: text, bride: text, witnessTitle: text, witnesses: paragraphs }),
  }),
});

const faq = defineCollection({
  loader: listFile('src/content/guidance/faq.yaml'),
  schema: z.object({
    order: z.number(),
    title: bilingual,
    items: z
      .array(
        z.object({
          question: bilingual,
          keywords: z.string().default(''),
          answer: bilingual,
          links: z.array(link).default([]),
        }),
      )
      .min(1),
  }),
});

const condition = z.enum(planConditions);

const plan = defineCollection({
  loader: listFile('src/content/assistant/plan.yaml'),
  schema: z.object({
    order: z.number(),
    due: z.number().int().positive().optional(),
    title: bilingual,
    steps: z.literal('during').optional(),
    items: z
      .array(
        z.object({
          id: text,
          when: condition.optional(),
          title: bilingual,
          text: bilingual.optional(),
          note: bilingual.extend({ when: condition }).optional(),
          link: link.optional(),
        }),
      )
      .default([]),
  }),
});

const videos = defineCollection({
  loader: listFile('src/content/guidance/videos.yaml'),
  schema: z.object({ order: z.number(), url: z.url(), title: bilingual }),
});

const feature = z.object({
  order: z.number(),
  title: bilingual,
  text: bilingual,
  video: z.url().optional(),
});

const celebrities = defineCollection({
  loader: listFile('src/content/home/celebrities.yaml'),
  schema: feature,
});

const mainstream = defineCollection({
  loader: listFile('src/content/home/mainstream.yaml'),
  schema: feature,
});

export const collections = {
  celebrities,
  mainstream,
  about,
  quotes,
  downloads,
  steps,
  marriageCode,
  faq,
  plan,
  videos,
};
