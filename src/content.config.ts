import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One entry per project. `featured` (1–5) puts it on the home page with a full case study;
// entries without it are Lab studies, listed on /lab/ and linked straight to the demo.
// Facts only (reference/facts/*.md). Anything unverified carries a double-bracket "confirm"
// marker, and the deploy workflow refuses to ship while any is left (scripts/check-confirm.mjs).
const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      kind: z.enum(['product', 'process', 'internship', 'systems', 'study']),
      featured: z.number().int().min(1).max(5).optional(),
      /** A Lab entry that still gets its own case study page. */
      page: z.boolean().default(false),
      /** For `page` entries: the short Lab-card text (the full story lives on its page). */
      excerpt: z.string().optional(),
      role: z.string(),
      period: z.string(),
      stack: z.array(z.string()).min(1),
      /** Honest status line, e.g. "Live on the App Store", "Study: sample data". */
      status: z.string(),
      /** The live demo: a full URL, or a path on this site such as /lab/brownout/. */
      live: z.union([z.url(), z.string().regex(/^\/[a-z0-9/-]*$/)]).optional(),
      repo: z.url().optional(),
      /** Store and product links shown as buttons on the case study. */
      links: z.array(z.object({ label: z.string(), href: z.url(), primary: z.boolean().default(false) })).optional(),
      credit: z.string().optional(),
      /** The company the work was done at, shown with its logo. */
      org: z.object({ name: z.string(), href: z.url().optional(), logo: image().optional() }).optional(),
      cover: z.object({ src: image(), alt: z.string() }).optional(),
      /** Small paper-card image on the home page's work list. */
      thumb: image().optional(),
      /** Phone screens, shown as a strip. */
      screens: z.array(z.object({ src: image(), alt: z.string() })).optional(),
      /** Desktop screenshots, each shown in a browser frame. */
      shots: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            caption: z.string(),
            /** Browser chrome around it (screenshots), or plain (slides, posters, boards). */
            frame: z.boolean().default(true),
            /** Put it in the story after this section (1 is the first). */
            after: z.number().int().min(1).optional(),
            /** Span the full width instead of half. */
            wide: z.boolean().default(false),
          }),
        )
        .optional(),
      /** A real page shown in a browser frame. */
      preview: z.object({ src: image(), alt: z.string(), url: z.string() }).optional(),
      /** Needs an outside sign-off before launch (co-founder, former employer). */
      sensitive: z.boolean().default(false),
    }),
});

export const collections = { work };
