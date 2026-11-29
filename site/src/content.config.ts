import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Markdown read straight from curriculum/; the site never copies or rewrites it.
// text: a chapter's full text (chapters/<id>/text.md), id = chapter id.
// exercises: a chapter's exercises (chapters/<id>/problems/exercises.md), id = chapter id.
// entries: written problem-book entries (problems/<book>/entries/<id>.md), id = "<book>/<id>".
const text = defineCollection({
  loader: glob({ pattern: "**/text.md", base: "../curriculum/chapters", generateId: ({ entry }) => entry.replace(/\/text\.md$/, "") }),
  schema: z.object({}).passthrough(),
});

const exercises = defineCollection({
  loader: glob({ pattern: "**/problems/exercises.md", base: "../curriculum/chapters", generateId: ({ entry }) => entry.replace(/\/problems\/exercises\.md$/, "") }),
  schema: z.object({}).passthrough(),
});

const entries = defineCollection({
  loader: glob({ pattern: "*/entries/*.md", base: "../curriculum/problems", generateId: ({ entry }) => entry.replace("/entries/", "/").replace(/\.md$/, "") }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(["hard", "assignment"]),
    stars: z.number().min(1).max(4).optional(),
    unlocks: z.string().optional(),
    uses: z.array(z.string()).default([]),
    time: z.string().optional(),
    after: z.string().optional(),
  }),
});

export const collections = { text, exercises, entries };
