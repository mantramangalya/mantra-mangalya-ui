import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().min(1);
const paragraphs = z.array(text).min(1);
const bilingual = z.object({ kn: text, en: text });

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
  loader: file('src/content/quotes/quotes.yaml'),
  schema: z.object({ author: bilingual, text: bilingual }),
});

export const collections = { about, quotes };
