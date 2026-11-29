// The rules every curriculum must pass. Shapes are checked when files are parsed (schema.ts); these are the
// rules that need more than one file: ids that exist, edges without cycles, chapters complete for their status.
import { STATUSES, statusRank } from "./schema.ts";
import type { Curriculum } from "./curriculum.ts";
import { aliasesOf, areaTitles, areaOfChapter, edgesOf, linkedChapters, normaliseRef, refsIn } from "./curriculum.ts";
import { findCycle } from "./graph.ts";

export type Issue = { level: "error" | "warning"; file: string; message: string };

const WRITTEN = STATUSES.indexOf("written");
export const MIN_CHECKS = 5;

export function validateCurriculum(c: Curriculum): Issue[] {
  const issues: Issue[] = [];
  const err = (file: string, message: string) => issues.push({ level: "error", file, message });
  const warn = (file: string, message: string) => issues.push({ level: "warning", file, message });

  // ---------- subjects and areas ----------
  const areas = areaTitles(c.subjects);
  const seenSubjects = new Set<string>();
  for (const s of c.subjects) {
    if (seenSubjects.has(s.id)) err("curriculum/subjects.yaml", `Subject "${s.id}" is listed twice.`);
    seenSubjects.add(s.id);
  }

  // ---------- chapter ids ----------
  const chapters = new Map(c.chapters.map((ch) => [ch.record.id, ch]));
  const fileOf = (id: string) => `${chapters.get(id)?.dir ?? "curriculum/chapters/" + id}/chapter.yaml`;
  const seen = new Set<string>();
  for (const ch of c.chapters) {
    const id = ch.record.id, file = `${ch.dir}/chapter.yaml`;
    if (seen.has(id)) err(file, `Chapter id "${id}" is used by two chapters.`);
    seen.add(id);
    if (!ch.dir.endsWith(`chapters/${id}`)) err(file, `The folder should be curriculum/chapters/${id}/ to match the id.`);
    if (areas.has(id)) err(file, `"${id}" is both an area and a chapter; pick a different slug.`);
    const area = areaOfChapter(id);
    if (!areas.has(area)) err(file, `Area "${area}" is not in curriculum/subjects.yaml. Add it there first.`);
    for (const a of ch.record.also_in ?? []) if (!areas.has(a)) err(file, `also_in: area "${a}" is not in curriculum/subjects.yaml.`);
    const anchors = new Set<string>();
    for (const t of ch.record.topics) {
      if (anchors.has(t.anchor)) err(file, `Topic anchor "${t.anchor}" appears twice.`);
      anchors.add(t.anchor);
    }
  }

  // ---------- aliases ----------
  const aliasOwner = new Map<string, string>();
  for (const ch of c.chapters) for (const old of ch.record.was ?? []) {
    const file = `${ch.dir}/chapter.yaml`;
    if (chapters.has(old)) err(file, `was: "${old}" is still a live chapter id.`);
    if (aliasOwner.has(old) && aliasOwner.get(old) !== ch.record.id) err(file, `was: "${old}" is also claimed by ${aliasOwner.get(old)}.`);
    aliasOwner.set(old, ch.record.id);
  }
  const aliases = aliasesOf(c);

  // Does an id (chapter or topic) exist? Returns a message when it doesn't.
  const check = (raw: string): string | undefined => {
    const id = normaliseRef(raw, aliases);
    const [base, anchor] = id.split("#");
    const ch = chapters.get(base);
    if (!ch) return `"${raw}" is not a chapter.`;
    if (anchor !== undefined && !ch.record.topics.some((t) => t.anchor === anchor)) return `"${raw}": chapter ${base} has no topic "${anchor}".`;
    return undefined;
  };
  const usesAlias = (raw: string) => normaliseRef(raw, aliases) !== raw;

  // ---------- edges ----------
  const requiresOf = new Map<string, Set<string>>();
  for (const ch of c.chapters) requiresOf.set(ch.record.id, new Set());
  for (const ch of c.chapters) {
    const file = `${ch.dir}/chapter.yaml`;
    for (const e of edgesOf(ch.record)) {
      const other = e.key === "applies_in" ? e.to : e.from;
      const problem = check(other);
      if (problem) { err(file, `${e.key}: ${problem}`); continue; }
      if (usesAlias(other)) warn(file, `${e.key}: "${other}" is an old id; use ${normaliseRef(other, aliases)}.`);
      const otherChapter = normaliseRef(other, aliases).split("#")[0];
      if (otherChapter === ch.record.id) err(file, `${e.key}: a chapter can't point at itself.`);
      if (e.key === "requires") requiresOf.get(ch.record.id)!.add(otherChapter);
    }
  }
  const cycle = findCycle([...chapters.keys()], (id) => requiresOf.get(id) ?? []);
  if (cycle) err(fileOf(cycle[0]), `requires edges form a cycle: ${cycle.join(" → ")}. Remove one, or make it "helps".`);

  // ---------- completeness, checks, refs ----------
  for (const ch of c.chapters) {
    const r = ch.record, file = `${ch.dir}/chapter.yaml`;
    const rank = statusRank(r.status);
    const anchors = new Set(r.topics.map((t) => t.anchor));
    const checks = ch.checks ?? [];
    for (const k of checks) if (!anchors.has(k.topic)) err(`${ch.dir}/checks.yaml`, `Check "${k.q.slice(0, 40)}…" names topic "${k.topic}", which this chapter doesn't have.`);
    for (const v of r.videos ?? []) if (v.topic && !anchors.has(v.topic)) err(file, `Video "${v.title}" names topic "${v.topic}", which this chapter doesn't have.`);
    for (const ref of r.references ?? []) if (!c.references[ref.cite]) err(file, `Reference "${ref.cite}" is not in curriculum/references.yaml.`);

    const sceneCount = ch.scenes.length + [ch.tour, ch.text].filter(Boolean).reduce((n, s) => n + ((s!.match(/data-scene\s*=/g) ?? []).length), 0);
    if (rank >= WRITTEN) {
      const missing: string[] = [];
      if (!ch.tour) missing.push("tour.html");
      if (!ch.text) missing.push("text.html or text.md");
      if (sceneCount === 0) missing.push("a scene (scenes/ or a data-scene figure)");
      if (checks.length < MIN_CHECKS) missing.push(`${MIN_CHECKS} checks in checks.yaml (has ${checks.length})`);
      if (missing.length) err(file, `Status is ${r.status} but the chapter is missing: ${missing.join(", ")}.`);
    }

    // Margin references against declared edges, both ways.
    const level = rank >= WRITTEN ? err : warn;
    const body = [ch.tour ?? "", ch.text ?? ""].join("\n");
    const declared = new Set(edgesOf(r, aliases).map((e) => (e.from === r.id ? e.to : e.from).split("#")[0]));
    for (const raw of refsIn(body)) {
      const problem = check(raw);
      if (problem) { err(file.replace("chapter.yaml", ch.tour?.includes(raw) ? "tour.html" : `text.${ch.textKind ?? "html"}`), `<Ref to>: ${problem}`); continue; }
      const target = normaliseRef(raw, aliases).split("#")[0];
      if (target !== r.id && !declared.has(target)) level(file, `<Ref to="${raw}"> has no matching edge. Declare it (requires, helps, applies_in, ...) in chapter.yaml.`);
    }
    const used = new Set([...refsIn(body), ...linkedChapters(body)].map((x) => normaliseRef(x, aliases).split("#")[0]));
    for (const e of edgesOf(r, aliases)) {
      if (e.key !== "requires" && e.key !== "applies_in") continue;
      const other = (e.key === "applies_in" ? e.to : e.from).split("#")[0];
      if (!chapters.has(other) || used.has(other)) continue;
      if (!body.trim()) continue; // nothing written yet: nothing to audit
      level(file, `${e.key} ${other} is never referenced in the tour or text. Add a <Ref to="${other}"> where it's used.`);
    }
  }

  // ---------- courses ----------
  const courseIds = new Set<string>();
  for (const k of c.courses) {
    const file = k.file ?? `curriculum/courses/${k.id}.yaml`;
    if (courseIds.has(k.id)) err(file, `Course id "${k.id}" is used twice.`);
    courseIds.add(k.id);
    if (seenSubjects.has(k.id)) err(file, `Course id "${k.id}" is also a subject id.`);
    if (file && !file.endsWith(`/${k.id}.yaml`)) err(file, `The file should be named ${k.id}.yaml to match the id.`);
    for (const m of k.milestones) { const p = check(m); if (p) err(file, `milestones: ${p}`); }
  }
  for (const ch of c.chapters) for (const k of ch.record.courses ?? []) if (!courseIds.has(k)) err(`${ch.dir}/chapter.yaml`, `courses: "${k}" is not in curriculum/courses/.`);

  // ---------- papers and exams ----------
  for (const p of c.papers) {
    const file = p.file ?? `curriculum/papers/${p.id}.yaml`;
    for (const r of p.requires) { const m = check(r); if (m) err(file, `requires: ${m}`); }
  }
  for (const x of c.exams) {
    const file = x.file ?? `curriculum/exams/${x.id}.yaml`;
    if (!courseIds.has(x.scope) && !areas.has(x.scope)) err(file, `scope "${x.scope}" is neither a course nor an area.`);
    const qids = new Set<string>();
    for (const q of x.questions) {
      if (qids.has(q.id)) err(file, `Question id "${q.id}" is used twice.`);
      qids.add(q.id);
      const m = check(q.topic); if (m) err(file, `question ${q.id}: ${m}`);
    }
    for (const b of x.blueprint) {
      const m = check(b.topic); if (m) { err(file, `blueprint: ${m}`); continue; }
      const have = x.questions.filter((q) => q.topic === b.topic && q.difficulty === b.difficulty).length;
      if (have < b.count) err(file, `blueprint asks for ${b.count} ${b.difficulty} question(s) on ${b.topic}, but the bank has ${have}.`);
    }
  }
  return issues;
}
