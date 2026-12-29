import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { FORM_NAMES } from './lib/forms';

const files = (name: string) => glob({ pattern: '**/*.md', base: `./src/content/${name}` });
const pairs = z.array(z.tuple([z.string(), z.string()])).default([]);
const form = z.enum(FORM_NAMES);
const todo = z.array(z.string()).default([]);
const links = z.array(z.object({ label: z.string(), href: z.string().url() })).default([]);

// A part left out of a file shows on the site as a dashed "to come" label.
export const collections = {
  work: defineCollection({
    loader: files('work'),
    schema: z.object({
      order: z.number(), name: z.string(), form, role: z.string(), dates: z.string(), summary: z.string(),
      featured: z.boolean().default(false), skills: z.array(z.string()).default([]), figures: pairs, links,
      // works: what the whole team made. did: only my own part.
      problem: z.string().optional(), source: z.object({ label: z.string(), href: z.string().url() }).optional(),
      works: pairs, flow: pairs, demo: z.boolean().default(false), did: pairs,
      team: z.string().optional(),
      against: z.string().optional(),
      result: z.string().optional(), stopped: z.string().optional(),
      different: z.string().optional(), led: z.object({ label: z.string(), href: z.string().startsWith('/') }).optional(), todo,
    }),
  }),
  labs: defineCollection({
    loader: files('labs'),
    schema: z.object({
      order: z.number(), name: z.string(), form, summary: z.string(), tools: z.string(), figures: pairs, href: z.string().url(), todo,
    }),
  }),
  poems: defineCollection({
    loader: files('poems'),
    // art: a file in src/art. ground and ink: the two colours the whole page takes on.
    schema: z.object({
      order: z.number(), title: z.string(), untitled: z.boolean().default(false), year: z.number().optional(),
      art: z.string().optional(), alt: z.string().optional(), ground: z.string().optional(), ink: z.string().optional(),
    }),
  }),
  brews: defineCollection({
    loader: files('brews'),
    schema: z.object({
      order: z.number(), name: z.string(), bean: z.string().optional(), method: z.string().optional(), dose: z.string().optional(),
      grind: z.string().optional(), temperature: z.string().optional(), time: z.string().optional(), taste: z.string().optional(),
      again: z.string().optional(), placeholder: z.boolean().default(false),
    }),
  }),
};
