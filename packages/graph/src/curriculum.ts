// The curriculum as loaded into memory (from disk by tools/, or from a proposed change by the MCP server),
// and the pure step that turns it into the published index.
import type { Chapter, Check, Course, Exam, Paper, Reference, Subject, AreaInput, EdgeKey } from "./schema.ts";
import { EDGE_KEYS, edgeTypeOf } from "./schema.ts";
import type { AreaNode, Edge, GraphIndex, IndexChapter, SubjectNode } from "./types.ts";

export type ChapterSource = {
  record: Chapter;
  dir: string; // repo-relative folder, e.g. "curriculum/chapters/math/linalg/svd"
  tour?: string; // file contents, when the file exists
  text?: string;
  textKind?: "html" | "md";
  checks?: Check[];
  scenes: string[]; // file names in scenes/
  problems: string[]; // file names in problems/
};

export type Curriculum = {
  subjects: Subject[];
  chapters: ChapterSource[];
  courses: (Course & { file?: string })[];
  references: Record<string, Reference>;
  papers: (Paper & { file?: string })[];
  exams: (Exam & { file?: string })[];
};

export const areaOfChapter = (id: string) => id.split("/").slice(0, -1).join("/");

function areaNodes(prefix: string, areas: AreaInput[] = []): AreaNode[] {
  return areas.map((a) => {
    const id = `${prefix}/${a.id}`;
    return { id, title: a.title, ...(a.blurb ? { blurb: a.blurb } : {}), areas: areaNodes(id, a.areas) };
  });
}

export function subjectNodes(subjects: Subject[]): SubjectNode[] {
  return subjects.map((s) => ({
    id: s.id, title: s.title, ...(s.tagline ? { tagline: s.tagline } : {}), colour: s.colour,
    areas: areaNodes(s.id, s.areas),
  }));
}

// Every area id (including subject ids) -> its title path, e.g. "math/linalg" -> ["Mathematics", "Linear algebra"].
export function areaTitles(subjects: Subject[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const walk = (n: AreaNode | SubjectNode, trail: string[]) => {
    const t = [...trail, n.title];
    out.set(n.id, t);
    n.areas.forEach((a) => walk(a, t));
  };
  subjectNodes(subjects).forEach((s) => walk(s, []));
  return out;
}

export function aliasesOf(c: Curriculum): Record<string, string> {
  const out: Record<string, string> = {};
  for (const ch of c.chapters) for (const old of ch.record.was ?? []) out[old] = ch.record.id;
  return out;
}

// Rewrite an id written against an old chapter id onto the current one.
export function normaliseRef(id: string, aliases: Record<string, string>): string {
  const [base, anchor] = id.split("#");
  let cur = base;
  for (let i = 0; i < 16 && aliases[cur]; i++) cur = aliases[cur];
  return anchor === undefined ? cur : `${cur}#${anchor}`;
}

// The edges a chapter declares, in published direction (prerequisite -> dependent).
export function edgesOf(ch: Chapter, aliases: Record<string, string> = {}): (Edge & { key: EdgeKey })[] {
  const out: (Edge & { key: EdgeKey })[] = [];
  for (const key of EDGE_KEYS) {
    for (const e of ch[key] ?? []) {
      const other = normaliseRef(e.to, aliases);
      const [from, to] = key === "applies_in" ? [ch.id, other] : [other, ch.id];
      out.push({ key, from, to, type: edgeTypeOf(key), ...(e.depth ? { depth: e.depth } : {}), why: e.why });
    }
  }
  return out;
}

export function indexChapter(ch: Chapter): IndexChapter {
  return {
    id: ch.id, title: ch.title, idea: ch.idea, level: ch.level, status: ch.status, minutes: ch.minutes,
    area: areaOfChapter(ch.id), also_in: ch.also_in ?? [], depths: ch.depths,
    topics: ch.topics.map((t) => ({ anchor: t.anchor, title: t.title })),
  };
}

export function buildIndex(c: Curriculum, version: string, generated = new Date().toISOString()): GraphIndex {
  const aliases = aliasesOf(c);
  const chapters = [...c.chapters].sort((a, b) => a.record.id.localeCompare(b.record.id));
  return {
    version,
    generated,
    subjects: subjectNodes(c.subjects),
    courses: c.courses.map((k) => ({
      id: k.id, title: k.title, goal: k.goal, milestones: k.milestones.map((m) => normaliseRef(m, aliases)),
      strategy: k.strategy, ...(k.min_status ? { min_status: k.min_status } : {}),
    })),
    chapters: chapters.map((ch) => indexChapter(ch.record)),
    edges: chapters.flatMap((ch) => edgesOf(ch.record, aliases).map(({ key: _key, ...e }) => e)),
    aliases,
    papers: c.papers.map((p) => ({ id: p.id, ...(p.arxiv ? { arxiv: p.arxiv } : {}), title: p.title })),
    exams: c.exams.map((e) => ({ id: e.id, title: e.title, scope: e.scope })),
  };
}

// <Ref to="math/linalg/svd#eckart-young">…</Ref> in a tour or text, and plain links to chapter pages
// (href="/math/linalg/svd/" or "/math/linalg/svd/#section"), which count as using an edge.
export function refsIn(src: string): string[] {
  return [...src.matchAll(/<Ref\s+to\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
}
export function linkedChapters(src: string): string[] {
  return [...src.matchAll(/href\s*=\s*["']\/((?:[a-z0-9-]+\/){3,})(?:#[^"']*)?["']/g)].map((m) => m[1].replace(/\/$/, ""));
}
