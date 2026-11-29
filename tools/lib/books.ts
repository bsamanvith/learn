// Problem books: curriculum/problems/<book>/book.yaml, its problem sets (sets/<id>.html), its written
// entries (entries/<id>.md), assignment code (assignments/) and sims (sims/).
// A site-side format (not part of the graph contract); the graph build uses it to list each chapter's problems.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { ChapterId, Slug, type ChapterProblem, type Issue } from "@learn/graph";
import { CURRICULUM, rel } from "./load.ts";
import { scanProblems, type ScannedProblem } from "./problems.ts";

const Target = z.string(); // a chapter id, "set:<id>", or (for chapters not written yet) the old chapter number
const Book = z.object({
  id: Slug,
  title: z.string(),
  legacy: z.string().optional(),
  intro: z.string().optional(),
  lede: z.string().optional(),
  search: z.string().optional(),
  volumes: z.record(z.string(), z.object({ title: z.string().optional(), blurb: z.string().optional() })).optional(),
  part_label: z.string().default("Part"),
  parts: z.record(z.string(), z.object({ title: z.string(), blurb: z.string().optional(), label: z.string().optional() })).default({}),
  sets: z.array(z.object({
    id: Slug, code: z.string(), title: z.string(), part: z.number(), added: z.string().optional(), blurb: z.string().optional(),
    covers: z.array(ChapterId).default([]), after: z.array(Slug).default([]),
  })).default([]),
  hard: z.array(z.object({
    id: z.string(), title: z.string(), stars: z.number().min(1).max(4), unlocks: Target, idea: z.string(), visual: z.string(),
    source: z.string(), status: z.string(), notes: z.string().default(""), where: z.string().optional(),
  })).default([]),
  assignments: z.array(z.object({
    id: z.string(), title: z.string(), time: z.string(), after: Target, build: z.string(), check: z.string(), visual: z.string(),
    status: z.string(), notes: z.string().default(""), where: z.string().optional(),
  })).default([]),
  books: z.array(z.object({ title: z.string(), author: z.string(), level: z.string(), free: z.boolean().default(false), when: z.string() })).default([]),
});
export type Book = z.infer<typeof Book>;
export type BookSet = Book["sets"][number] & { book: string; html: string; problems: ScannedProblem[]; legacyKey: string };
export type LoadedBook = Book & { dir: string; sets: BookSet[]; entries: string[]; sims: string[] };

export function loadBooks(issues: Issue[] = []): LoadedBook[] {
  const root = path.join(CURRICULUM, "problems");
  if (!existsSync(root)) return [];
  const out: LoadedBook[] = [];
  for (const id of readdirSync(root).sort()) {
    const file = path.join(root, id, "book.yaml");
    if (!existsSync(file)) continue;
    const r = Book.safeParse(parse(readFileSync(file, "utf8")));
    if (!r.success) {
      for (const i of r.error.issues) issues.push({ level: "error", file: rel(file), message: `${i.path.join(".")}: ${i.message}` });
      continue;
    }
    const b = r.data;
    const list = (sub: string, ext: string) => existsSync(path.join(root, id, sub)) ? readdirSync(path.join(root, id, sub)).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)).sort() : [];
    const sets: BookSet[] = b.sets.map((s) => {
      const p = path.join(root, id, "sets", `${s.id}.html`);
      const html = existsSync(p) ? readFileSync(p, "utf8") : "";
      if (!html) issues.push({ level: "error", file: rel(file), message: `Set "${s.id}" has no sets/${s.id}.html.` });
      // The old site keyed this browser's marks by "<subject>/<FILE>"; keep that key so marks survive the move.
      const legacyKey = b.legacy ? `${b.legacy}/${s.code}-${s.id.split("-").slice(1).join("-")}` : `${id}/${s.id}`;
      return { ...s, book: id, html, problems: scanProblems(html), legacyKey };
    });
    out.push({ ...b, dir: rel(path.join(root, id)), sets, entries: list("entries", ".md"), sims: list("sims", ".py") });
  }
  return out;
}

// Cross-checks between the books and the chapters.
export function validateBooks(books: LoadedBook[], chapterIds: Set<string>): Issue[] {
  const issues: Issue[] = [];
  for (const b of books) {
    const file = `${b.dir}/book.yaml`;
    const setIds = new Set(b.sets.map((s) => s.id));
    const ok = (t: string) => chapterIds.has(t) || (t.startsWith("set:") && setIds.has(t.slice(4)));
    for (const s of b.sets) {
      for (const c of s.covers) if (!chapterIds.has(c)) issues.push({ level: "error", file, message: `Set ${s.id} covers "${c}", which is not a chapter.` });
      for (const a of s.after) if (!setIds.has(a)) issues.push({ level: "error", file, message: `Set ${s.id} comes after "${a}", which is not a set in this book.` });
    }
    for (const h of [...b.hard.map((x) => ({ id: x.id, t: x.unlocks, where: x.where })), ...b.assignments.map((x) => ({ id: x.id, t: x.after, where: x.where }))]) {
      // A bare chapter number ("2.4") names a chapter that isn't written yet: allowed, shown locked.
      if (!ok(h.t) && !/^[\d.]+$/.test(h.t)) issues.push({ level: "error", file, message: `${h.id}: "${h.t}" is neither a chapter nor set:<id>.` });
      if (h.where && !setIds.has(h.where.split("#")[0])) issues.push({ level: "error", file, message: `${h.id}: where "${h.where}" is not a set in this book.` });
    }
  }
  return issues;
}

// The problems that practise a chapter, for /graph/chapters/<id>.json.
export function problemsFor(books: LoadedBook[], siteUrl: string) {
  const byChapter = new Map<string, ChapterProblem[]>();
  const LEVELS = ["key", "warm-up", "core", "hard"] as const;
  for (const b of books) for (const s of b.sets) for (const c of s.covers) {
    const list = byChapter.get(c) ?? [];
    for (const p of s.problems) {
      const level = [...LEVELS].reverse().find((l) => l !== "key" && p.tags.includes(l)) ?? (p.tags.includes("key") ? "key" : undefined);
      list.push({
        id: `${b.id}/${s.id}#${p.n}`, ...(level ? { level } : {}), tags: p.tags, prompt: p.text,
        ...(p.solution ? { solution: p.solution } : {}), set: `${b.id}/${s.id}`, n: p.n, url: `${siteUrl}/problems/${b.id}/${s.id}/#p-${p.n}`,
      });
    }
    byChapter.set(c, list);
  }
  return (id: string) => byChapter.get(id) ?? [];
}
