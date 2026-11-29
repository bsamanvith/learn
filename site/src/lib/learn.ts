// The site's view of curriculum/: every chapter, area, course and problem book, read once per build.
// The same loaders and graph code as `pnpm validate` and `pnpm graph`, so the pages can't disagree
// with /graph/index.json.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import {
  buildIndex, lookup, planPath, topoSort, chapterOf, anchorOf, statusRank,
  type ChapterDetail, type ChapterSource, type GraphIndex, type IndexChapter, type SubjectNode, type AreaNode, type Edge,
} from "@learn/graph";
import { CURRICULUM, loadCurriculum } from "../../../tools/lib/load.ts";
import { loadBooks, problemsFor, type LoadedBook, type BookSet } from "../../../tools/lib/books.ts";
import { withProblemIds } from "../../../tools/lib/problems.ts";
import { chapterDetail, gitVersion, SITE_URL } from "../../../tools/build-graph.ts";

// ---------- URLs ----------
// Served from a sub-path on GitHub Pages (/learn/). Every internal link goes through u().
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
export const u = (p: string) => BASE + (p.startsWith("/") ? p : `/${p}`);
export const REPO = "https://github.com/bsamanvith/learn";
export { SITE_URL };
// Hand-written HTML links from the site root ("/ml/nn/mlp/"); add the base path.
export const withBase = (html: string) => html.replace(/(href|src|data-src|poster)="\/(?!\/)/g, `$1="${BASE}/`);
export const chapterUrl = (id: string) => {
  const a = anchorOf(id);
  return u(`/${chapterOf(id)}/`) + (a ? `#${a}` : "");
};

// ---------- the curriculum ----------
const { curriculum, issues } = loadCurriculum();
const errors = issues.filter((i) => i.level === "error");
if (errors.length) throw new Error(`curriculum/ has ${errors.length} error(s), for example ${errors[0].file}: ${errors[0].message}. Run pnpm validate.`);

export const books: LoadedBook[] = loadBooks();
export const index: GraphIndex = buildIndex(curriculum, gitVersion());
export const L = lookup(index);
const problems = problemsFor(books, SITE_URL);

export type Chap = { src: ChapterSource; row: IndexChapter; detail: ChapterDetail };
export const chapters = new Map<string, Chap>(curriculum.chapters.map((src) => [src.record.id, {
  src,
  row: index.chapters.find((r) => r.id === src.record.id)!,
  detail: chapterDetail(curriculum, src, index, problems),
}]));
export const chapter = (id: string) => chapters.get(chapterOf(id));
export const references = curriculum.references;
export const coursesSrc = curriculum.courses;

// ---------- old addresses ----------
// curriculum/redirects.yaml maps every address the old site had to its new one.
export const redirects: Record<string, string> = parse(readFileSync(path.join(CURRICULUM, "redirects.yaml"), "utf8"))?.redirects ?? {};
// The old site's order (lesson 01, 02, …; chapter 1.1, 1.2, …) survives in the sorted old addresses.
// It breaks ties when the requires edges leave an order open, so an area reads in its familiar order.
const ORDER = new Map<string, number>();
Object.keys(redirects).sort().forEach((from, i) => {
  const to = redirects[from].split("#")[0].replace(/^\/|\/$/g, "");
  if (chapters.has(to) && !ORDER.has(to) && !redirects[from].includes("#")) ORDER.set(to, i);
});
const orderKey = (id: string) => ORDER.get(id) ?? 1e6;
// Old browser progress keys ("machine-learning/01-linear-regression") to chapter ids.
export const legacyIds: Record<string, string> = Object.fromEntries(Object.entries(redirects)
  .map(([from, to]) => [from.replace(/^\/|\/$/g, ""), to.replace(/^\/|\/$/g, "")] as const)
  .filter(([from, to]) => chapters.has(to) && from.split("/").length === 2));

// ---------- order ----------
const requiresOf = (id: string) => index.edges.filter((e) => e.type === "requires" && chapterOf(e.to) === id).map((e) => chapterOf(e.from));
// A reading order for a set of chapters: prerequisites first, ties broken by the old order, then title.
export function readingOrder(ids: string[]): string[] {
  const key = (id: string) => [orderKey(id), L.chapters.get(id)?.title ?? id] as const;
  return topoSort(ids, requiresOf, (ready) => {
    let best = 0;
    ready.forEach((r, i) => {
      const [a, t] = key(r), [b, s] = key(ready[best]);
      if (a < b || (a === b && t < s)) best = i;
    });
    return best;
  });
}
// The whole library in one order, for "next chapter" links and the metro lines.
export const globalOrder = readingOrder([...chapters.keys()]);
export const rank = new Map(globalOrder.map((id, i) => [id, i]));

// ---------- shelves ----------
export type Area = { id: string; title: string; blurb?: string; subject: SubjectNode; parent?: string; depth: number; children: string[]; own: string[]; guests: string[] };
export const subjects: SubjectNode[] = index.subjects;
export const areas = new Map<string, Area>();
for (const s of subjects) {
  const walk = (a: AreaNode, parent: string, depth: number) => {
    areas.set(a.id, { id: a.id, title: a.title, blurb: a.blurb, subject: s, parent, depth, children: a.areas.map((x) => x.id), own: [], guests: [] });
    a.areas.forEach((x) => walk(x, a.id, depth + 1));
  };
  s.areas.forEach((a) => walk(a, s.id, 1));
}
for (const c of index.chapters) {
  areas.get(c.area)?.own.push(c.id);
  for (const a of c.also_in) areas.get(a)?.guests.push(c.id);
}
for (const a of areas.values()) { a.own = readingOrder(a.own); a.guests = readingOrder(a.guests); }
export const subjectOfId = (id: string) => subjects.find((s) => s.id === id.split("/")[0])!;
// Every chapter at or below an area or subject, in reading order.
export function chaptersUnder(areaOrSubject: string): string[] {
  return globalOrder.filter((id) => L.chapters.get(id)!.area === areaOrSubject || L.chapters.get(id)!.area.startsWith(areaOrSubject + "/"));
}
export const liveSubjects = () => subjects.filter((s) => chaptersUnder(s.id).length > 0);
export const areaTitle = (id: string) => areas.get(id)?.title ?? subjects.find((s) => s.id === id)?.title ?? id;
// "Machine learning › Neural networks"
export function trail(areaId: string): { id: string; title: string }[] {
  const out: { id: string; title: string }[] = [];
  let a = areas.get(areaId);
  while (a) { out.unshift({ id: a.id, title: a.title }); a = a.parent ? areas.get(a.parent) : undefined; }
  const s = subjectOfId(areaId);
  return [{ id: s.id, title: s.title }, ...out];
}

// ---------- edges, for prerequisite strips and margin cards ----------
export const edgesInto = (id: string, type?: Edge["type"]) => index.edges.filter((e) => chapterOf(e.to) === id && (!type || e.type === type));
export const edgesOutOf = (id: string, type?: Edge["type"]) => index.edges.filter((e) => chapterOf(e.from) === id && (!type || e.type === type));
export type Card = { id: string; title: string; idea: string; area: string; status: string; minutes: number; topic?: { title: string; statement: string } };
// What a margin card shows for a chapter or topic id.
export function card(id: string): Card | undefined {
  const c = chapter(id);
  if (!c) return undefined;
  const a = anchorOf(id);
  const t = a ? c.src.record.topics.find((x) => x.anchor === a) : undefined;
  return { id, title: c.row.title, idea: c.row.idea, area: areaTitle(c.row.area), status: c.row.status, minutes: c.row.minutes, ...(t ? { topic: { title: t.title, statement: t.statement } } : {}) };
}

// ---------- chapter bodies ----------
// <!-- figure: name --> pulls in curriculum/shared/figures/<family>/<name>.svg, inline, so it takes the theme's colours.
const FIGS = path.join(CURRICULUM, "shared", "figures");
const figureFiles = new Map<string, string>();
if (existsSync(FIGS)) for (const fam of readdirSync(FIGS)) {
  const d = path.join(FIGS, fam);
  for (const f of existsSync(d) ? readdirSync(d) : []) if (f.endsWith(".svg") && !figureFiles.has(f.slice(0, -4))) figureFiles.set(f.slice(0, -4), path.join(d, f));
}
const withFigures = (html: string) => html.replace(/<!--\s*figure:\s*([\w-]+)\s*-->/g, (all, name) => {
  const f = figureFiles.get(name);
  return f ? readFileSync(f, "utf8").replace(/<\?xml[^>]*>\s*/, "") : all;
});
// <Ref to="math/linalg/svd#eckart-young">the Eckart–Young theorem</Ref> becomes a link with a margin card.
export const withRefs = (html: string) => html.replace(/<Ref\s+to="([^"]+)"\s*>([\s\S]*?)<\/Ref>/g,
  (_, to: string, text: string) => `<a class="ref" href="${chapterUrl(to).replace(BASE, "")}" data-ref="${to}">${text}</a>`);
export const prepare = (html: string) => withBase(withFigures(withRefs(html)));

// Takes <section id="..."> out of an HTML text, so Practice and Further can show it in their own tab.
export function takeSection(html: string, id: string): [rest: string, section: string] {
  const open = html.search(new RegExp(`<section\\b[^>]*\\bid="${id}"`));
  if (open < 0) return [html, ""];
  const re = /<section\b|<\/section>/g;
  re.lastIndex = open + 1;
  let depth = 1, m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    depth += m[0] === "</section>" ? -1 : 1;
    if (depth === 0) return [html.slice(0, open) + html.slice(re.lastIndex), html.slice(open, re.lastIndex)];
  }
  return [html, ""];
}
export const sectionIds = (html: string) =>
  [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(([, slug, text]) => ({ slug, text: text.replace(/<[^>]+>/g, "").trim() }));

// ---------- scenes ----------
// Each script in curriculum/shared/scenes/<family>/ registers scenes with learn.js. A page loads the engine,
// the scripts that define the scenes it uses, each family's kit (00-*.js), and deck.js for a slide tour.
const SCENES = path.join(CURRICULUM, "shared", "scenes");
const sceneFile = new Map<string, string>();
const kits = new Map<string, string[]>();
if (existsSync(SCENES)) for (const fam of readdirSync(SCENES).sort()) {
  const files = readdirSync(path.join(SCENES, fam)).filter((f) => f.endsWith(".js")).sort();
  kits.set(fam, files.filter((f) => f.startsWith("00-")).map((f) => `shared/scenes/${fam}/${f}`));
  for (const f of files) {
    for (const m of readFileSync(path.join(SCENES, fam, f), "utf8").matchAll(/register\(\s*"([\w-]+)"/g)) sceneFile.set(m[1], `shared/scenes/${fam}/${f}`);
  }
}
export function scriptsFor(html: string): string[] {
  const used = [...new Set([...html.matchAll(/data-scene="([\w-]+)"/g)].map((m) => m[1]))];
  const files = new Set<string>();
  for (const name of used) {
    const f = sceneFile.get(name);
    if (!f) continue;
    for (const k of kits.get(f.split("/")[2]) ?? []) files.add(k);
    files.add(f);
  }
  if (/<article[^>]*class="[^"]*\bdeck\b/.test(html)) files.add("shared/scenes/math/deck.js");
  return ["shared/engine/learn.js", ...[...files].sort((a, b) => Number(b.includes("/00-")) - Number(a.includes("/00-")) || a.localeCompare(b))].map((f) => u(`/curriculum/${f}`));
}

// ---------- playgrounds ----------
export type Widget = { file: string; title: string; idea: string; status: string; notes: string; chapter: string; src: string };
export function widgetsOf(id: string): Widget[] {
  const c = chapter(id)!;
  const dir = path.join(CURRICULUM, "..", c.src.dir, "scenes");
  const reg = existsSync(path.join(dir, "index.yaml")) ? (parse(readFileSync(path.join(dir, "index.yaml"), "utf8"))?.widgets ?? []) : [];
  return c.src.scenes.filter((f) => f.endsWith(".html")).map((file) => {
    const w = reg.find((x: { file: string }) => x.file === file) ?? {};
    return { file, title: w.title ?? file.replace(/\.html$/, ""), idea: w.idea ?? "", status: w.status ?? "new", notes: w.notes ?? "", chapter: id, src: u(`/curriculum/chapters/${id}/scenes/${file}`) };
  });
}
export const simsOf = (id: string) => {
  const d = path.join(CURRICULUM, "chapters", id, "sims");
  return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".py")).sort().map((f) => f.slice(0, -3)) : [];
};
export const codeOf = (id: string) => {
  const d = path.join(CURRICULUM, "chapters", id, "code");
  return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".py")).sort() : [];
};

// ---------- problem books ----------
export const book = (id: string) => books.find((b) => b.id === id);
export const setUrl = (s: BookSet, n?: number) => u(`/problems/${s.book}/${s.id}/`) + (n ? `#p-${n}` : "");
export const setBody = (s: BookSet) => prepare(withProblemIds(s.html));
// "set:<id>" or a chapter id, as a link target; a bare number names a chapter not written yet.
export function targetOf(b: LoadedBook, t: string): { href?: string; label: string } {
  if (t.startsWith("set:")) { const s = b.sets.find((x) => x.id === t.slice(4)); return s ? { href: setUrl(s), label: s.code } : { label: t }; }
  const c = L.chapters.get(t);
  return c ? { href: chapterUrl(t), label: c.title } : { label: t };
}
// The hard problems and assignments a chapter unlocks, across every book.
export function unlockedBy(id: string) {
  return books.flatMap((b) => [
    ...b.hard.filter((h) => h.unlocks === id).map((h) => ({ book: b, kind: "hard" as const, id: h.id, title: h.title, blurb: h.idea, stars: h.stars, href: b.entries.includes(h.id) ? u(`/problems/${b.id}/${h.id}/`) : h.where ? whereUrl(b, h.where) : undefined })),
    ...b.assignments.filter((a) => a.after === id).map((a) => ({ book: b, kind: "assignment" as const, id: a.id, title: a.title, blurb: a.build, time: a.time, href: b.entries.includes(a.id) ? u(`/problems/${b.id}/${a.id}/`) : a.where ? whereUrl(b, a.where) : undefined })),
  ]);
}
export function whereUrl(b: LoadedBook, where: string) {
  const [sid, n] = where.split("#");
  const s = b.sets.find((x) => x.id === sid);
  return s ? setUrl(s, n ? Number(n) : undefined) : undefined;
}
export const setsCovering = (id: string) => books.flatMap((b) => b.sets.filter((s) => s.covers.includes(id)));

// ---------- courses ----------
export const courses = index.courses;
export const coursePlan = (id: string) => planPath(index, { targets: courses.find((c) => c.id === id)!.milestones, strategy: courses.find((c) => c.id === id)!.strategy });
export const coursesOf = (id: string) => courses.filter((c) => coursePlan(c.id).items.some((i) => i.id === id));
export const statusAtLeast = (s: IndexChapter["status"], min: IndexChapter["status"]) => statusRank(s) >= statusRank(min);

// ---------- dates ----------
// "Recently added": the date in the migration comment, or the build date.
const today = new Date().toISOString().slice(0, 10);
export const addedOn = (id: string) => {
  const y = readFileSync(path.join(CURRICULUM, "chapters", id, "chapter.yaml"), "utf8");
  return y.match(/^# (?:Migrated|Added) on (\d{4}-\d\d-\d\d)/m)?.[1] ?? today;
};
