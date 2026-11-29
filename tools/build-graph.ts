// pnpm graph [--out <dir>]
// Writes the published graph that the site and the MCP server read:
//   <out>/index.json             every chapter, edge, course, alias, paper and exam (compact)
//   <out>/chapters/<id>.json     one chapter in full: topics, edges both ways, checks, references, text extracts
//   <out>/papers/<id>.json       one paper card
//   <out>/exams/<id>.json        one exam with its question bank and rubrics
// The default <out> is site/public/graph, so the site serves it at /graph/.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  buildIndex, indexChapter,
  type ChapterDetail, type ChapterSource, type Curriculum, type GraphIndex, type ChapterProblem,
} from "@learn/graph";
import { ROOT, isMain, loadCurriculum } from "./lib/load.ts";
import { htmlSections, htmlToText, mdSections, mdToText } from "./lib/text.ts";
import { loadBooks, problemsFor as bookProblems } from "./lib/books.ts";

export const SITE_URL = (process.env.SITE_URL ?? "https://bsamanvith.github.io/learn").replace(/\/$/, "");
const REPO_URL = "https://github.com/bsamanvith/learn";

export function gitVersion(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try { return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); }
  catch { return "unknown"; }
}

// Problems from problem sets that cover a chapter. Filled in by the problem-book loader once it exists;
// a function so the site and this script can share it.
export type ProblemSource = (chapterId: string) => ChapterProblem[];

export function chapterDetail(c: Curriculum, ch: ChapterSource, index: GraphIndex, problemsFor: ProblemSource = () => []): ChapterDetail {
  const r = ch.record;
  const sectionsOf = (src: string | undefined, kind: "html" | "md") => !src ? new Map<string, string>() : kind === "html" ? htmlSections(src) : mdSections(src);
  const toText = (s: string, kind: "html" | "md") => (kind === "html" ? htmlToText(s) : mdToText(s));
  const textKind = ch.textKind ?? "html";
  const textSecs = sectionsOf(ch.text, textKind), tourSecs = sectionsOf(ch.tour, "html");
  const extract: ChapterDetail["extract"] = { intro: r.idea };
  for (const t of r.topics) {
    const s = textSecs.get(t.anchor) ?? tourSecs.get(t.anchor);
    const kind = textSecs.has(t.anchor) ? textKind : "html";
    extract[t.anchor] = s ? toText(s, kind) : t.statement;
  }
  const lede = ch.text ? toText(ch.text, textKind).slice(0, 600) : ch.tour ? htmlToText(ch.tour).slice(0, 600) : "";
  if (lede) extract.intro = `${r.idea}\n\n${lede}`;
  const page = `${SITE_URL}/${r.id}/`;
  const problems = problemsFor(r.id);
  const sceneCount = ch.scenes.length + [ch.tour, ch.text].filter(Boolean).reduce((n, s) => n + (s!.match(/data-scene\s*=/g) ?? []).length, 0);
  return {
    ...indexChapter(r),
    topics: r.topics.map((t) => ({ anchor: t.anchor, title: t.title, statement: t.statement })),
    was: r.was ?? [],
    edges: {
      in: index.edges.filter((e) => e.to.split("#")[0] === r.id),
      out: index.edges.filter((e) => e.from.split("#")[0] === r.id),
    },
    checks: (ch.checks ?? []).map((k, i) => ({ id: `${r.id}#${k.topic}/${i + 1}`, topic: k.topic, q: k.q, a: k.a })),
    references: (r.references ?? []).map((u) => ({ ...u, ...(c.references[u.cite] ? { ref: c.references[u.cite] } : {}) })),
    videos: r.videos ?? [],
    fun_facts: r.fun_facts ?? [],
    courses: [...new Set([...(r.courses ?? []), ...c.courses.filter((k) => k.milestones.includes(r.id)).map((k) => k.id)])],
    parts: { tour: !!ch.tour, text: !!ch.text, playground: sceneCount > 0, checks: (ch.checks ?? []).length > 0, practice: problems.length > 0 || ch.problems.length > 0 },
    urls: {
      page,
      ...(ch.tour ? { tour: `${page}#tour` } : {}),
      ...(ch.text ? { text: `${page}#text` } : {}),
      ...(problems.length || ch.problems.length ? { practice: `${page}#practice` } : {}),
      source: `${REPO_URL}/tree/main/${ch.dir}`,
    },
    extract,
    problems,
  };
}

export function writeGraph(out: string, problemsFor?: ProblemSource) {
  const { curriculum, issues } = loadCurriculum();
  const bad = issues.filter((i) => i.level === "error");
  if (bad.length) throw new Error(`The curriculum has ${bad.length} error(s); run pnpm validate.`);
  const index = buildIndex(curriculum, gitVersion());
  rmSync(out, { recursive: true, force: true });
  const write = (file: string, data: unknown) => {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data));
  };
  const rows = new Map(index.chapters.map((r) => [r.id, r]));
  for (const ch of curriculum.chapters) {
    const json = JSON.stringify(chapterDetail(curriculum, ch, index, problemsFor));
    rows.get(ch.record.id)!.hash = createHash("sha256").update(json).digest("hex").slice(0, 12);
    write(path.join(out, "chapters", `${ch.record.id}.json`), json);
  }
  write(path.join(out, "index.json"), index);
  for (const p of curriculum.papers) { const { file: _f, ...paper } = p; write(path.join(out, "papers", `${p.id}.json`), paper); }
  for (const x of curriculum.exams) { const { file: _f, ...exam } = x; write(path.join(out, "exams", `${x.id}.json`), exam); }
  return { index, chapters: curriculum.chapters.length };
}

if (isMain(import.meta.url)) {
  const i = process.argv.indexOf("--out");
  const out = path.resolve(i > 0 ? process.argv[i + 1] : path.join(ROOT, "site", "public", "graph"));
  const { index, chapters } = writeGraph(out, bookProblems(loadBooks(), SITE_URL));
  console.log(`Wrote ${path.relative(process.cwd(), out)}/: ${chapters} chapters, ${index.edges.length} edges, ${index.courses.length} courses (version ${index.version.slice(0, 7)}).`);
}
