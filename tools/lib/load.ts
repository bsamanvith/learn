// Reads curriculum/ from disk into the in-memory Curriculum that @learn/graph validates and indexes.
// Problems with a file's shape (a missing field, a misspelt key) are returned as issues, with the file and
// the field, so one bad chapter doesn't stop the rest from loading.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { z } from "zod";
import {
  Chapter, Checks, Course, Exam, Paper, References, Subjects,
  type Curriculum, type ChapterSource, type Issue,
} from "@learn/graph";

// LEARN_ROOT lets a bundler (the Astro build) say where the repo is when this file no longer sits in tools/lib.
export const ROOT = process.env.LEARN_ROOT ? path.resolve(process.env.LEARN_ROOT) : path.resolve(import.meta.dirname, "..", "..");
// LEARN_CURRICULUM points the tools at another folder (the tests use a temporary one).
export const CURRICULUM = process.env.LEARN_CURRICULUM ? path.resolve(process.env.LEARN_CURRICULUM) : path.join(ROOT, "curriculum");
export const rel = (p: string) => path.relative(ROOT, p).split(path.sep).join("/");

const readIf = (p: string) => (existsSync(p) ? readFileSync(p, "utf8") : undefined);
const listFiles = (dir: string) => existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith(".") && statSync(path.join(dir, f)).isFile()).sort() : [];

function parseFile<S extends z.ZodType>(file: string, schema: S, issues: Issue[]): z.infer<S> | undefined {
  let raw: unknown;
  try {
    raw = parse(readFileSync(file, "utf8"));
  } catch (e) {
    issues.push({ level: "error", file: rel(file), message: `Not valid YAML: ${(e as Error).message.split("\n")[0]}` });
    return undefined;
  }
  const r = schema.safeParse(raw);
  if (r.success) return r.data;
  for (const i of r.error.issues) {
    const where = i.path.length ? i.path.join(".") + ": " : "";
    issues.push({ level: "error", file: rel(file), message: `${where}${i.message}` });
  }
  return undefined;
}

// Every folder under curriculum/chapters/ that holds a chapter.yaml.
export function chapterDirs(root = path.join(CURRICULUM, "chapters")): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    if (existsSync(path.join(dir, "chapter.yaml"))) out.push(dir);
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory() && !["scenes", "problems", "code", "figures", "sims", "assets"].includes(e.name)) walk(path.join(dir, e.name));
    }
  };
  walk(root);
  return out.sort();
}

export function loadChapter(dir: string, issues: Issue[]): ChapterSource | undefined {
  const record = parseFile(path.join(dir, "chapter.yaml"), Chapter, issues);
  if (!record) return undefined;
  const textHtml = readIf(path.join(dir, "text.html"));
  const textMd = readIf(path.join(dir, "text.md"));
  if (textHtml && textMd) issues.push({ level: "error", file: rel(dir), message: "Has both text.html and text.md; keep one." });
  const checksFile = path.join(dir, "checks.yaml");
  const checks = existsSync(checksFile) ? parseFile(checksFile, Checks, issues)?.checks : undefined;
  return {
    record,
    dir: rel(dir),
    tour: readIf(path.join(dir, "tour.html")),
    text: textHtml ?? textMd,
    textKind: textHtml ? "html" : textMd ? "md" : undefined,
    checks,
    scenes: listFiles(path.join(dir, "scenes")),
    problems: listFiles(path.join(dir, "problems")),
  };
}

export function loadCurriculum(root = CURRICULUM): { curriculum: Curriculum; issues: Issue[] } {
  const issues: Issue[] = [];
  const subjectsFile = path.join(root, "subjects.yaml");
  const subjects = existsSync(subjectsFile) ? parseFile(subjectsFile, Subjects, issues)?.subjects ?? [] : [];
  if (!existsSync(subjectsFile)) issues.push({ level: "error", file: rel(subjectsFile), message: "Missing: every curriculum needs a subjects.yaml." });
  const refsFile = path.join(root, "references.yaml");
  const references = existsSync(refsFile) ? parseFile(refsFile, References, issues)?.references ?? {} : {};
  const each = <S extends z.ZodType>(sub: string, schema: S) =>
    listFiles(path.join(root, sub)).filter((f) => f.endsWith(".yaml"))
      .map((f) => { const file = path.join(root, sub, f); const v = parseFile(file, schema, issues); return v ? { ...v, file: rel(file) } : undefined; })
      .filter((x): x is z.infer<S> & { file: string } => !!x);
  const chapters = chapterDirs(path.join(root, "chapters")).map((d) => loadChapter(d, issues)).filter((x): x is ChapterSource => !!x);
  return {
    curriculum: { subjects, references, chapters, courses: each("courses", Course), papers: each("papers", Paper), exams: each("exams", Exam) },
    issues,
  };
}

// True when this module is the script being run (`tsx tools/validate.ts`), not an import.
import { fileURLToPath } from "node:url";
export const isMain = (url: string) => !!process.argv[1] && path.resolve(process.argv[1]).replace(/\.ts$/, "") === fileURLToPath(url).replace(/\.ts$/, "");
