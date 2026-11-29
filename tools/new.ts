// pnpm new chapter <id> [--title "Title"] [--level core|deeper|frontier]
// pnpm new course <id> [--title "Title"]
//
// Creates the folder and a filled-in template that already passes the validator (status: planned),
// with TODO placeholders the validator lists as warnings until you replace them.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ChapterId, Slug, areaTitles } from "@learn/graph";
import { CURRICULUM, isMain, loadCurriculum, rel } from "./lib/load.ts";

const titleFromSlug = (s: string) => s.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function chapterTemplate(id: string, title: string, level = "core") {
  return `# ${title}
# The record for this chapter: the site, the graph and the MCP server all read this file.
# Field guide: curriculum/README.md. Run \`pnpm validate\` after editing.
id: ${id}
title: ${title}
idea: TODO one sentence that states the chapter's idea.
level: ${level}            # core | deeper | frontier
depths: [D1, D2]       # which depths this chapter offers: D1 intuition (tour), D2 working math (text), D3 rigour
minutes: 120           # time to study it at the depths above
status: planned        # planned | stub | draft | written | reviewed

# 3–7 topics: one idea each, stated in a sentence. Anchors become topic ids: ${id}#<anchor>.
topics:
  - anchor: first-idea
    title: TODO topic title
    statement: TODO the topic's idea in one sentence.

# Edges. \`to\` is the other chapter or topic; \`why\` is one sentence. Only requires decides order.
# requires:     [{to: math/linalg/svd#eckart-young, why: "...", depth: D2}]
# helps:        []   easier or richer after the other one
# applies_in:   []   this chapter's tool is used there
# generalises:  []   this is a more general form of the other one
# contrasts:    []   read together; they answer the same question differently
# history:      []   the other one came first and inspired this
# references:   [{cite: key-in-references-yaml, where: "ch. 3", why: "..."}]
# videos:       [{url: https://..., title: "...", start: "4:10", end: "7:30", topic: first-idea}]
# fun_facts:    [{text: "...", source: https://...}]
`;
}

export function newChapter(id: string, opts: { title?: string; level?: string } = {}) {
  const parsed = ChapterId.safeParse(id);
  if (!parsed.success) throw new Error(`"${id}" is not a chapter id. Use subject/area/slug in lowercase kebab-case, e.g. math/linalg/svd.`);
  const dir = path.join(CURRICULUM, "chapters", id);
  if (existsSync(path.join(dir, "chapter.yaml"))) throw new Error(`${rel(dir)}/chapter.yaml already exists.`);
  const { curriculum } = loadCurriculum();
  const area = id.split("/").slice(0, -1).join("/");
  const areas = areaTitles(curriculum.subjects);
  const title = opts.title ?? titleFromSlug(id.split("/").at(-1)!);
  mkdirSync(path.join(dir, "scenes"), { recursive: true });
  mkdirSync(path.join(dir, "problems"), { recursive: true });
  writeFileSync(path.join(dir, "chapter.yaml"), chapterTemplate(id, title, opts.level));
  writeFileSync(path.join(dir, "scenes", ".gitkeep"), "");
  writeFileSync(path.join(dir, "problems", ".gitkeep"), "");
  const notes = [`Created ${rel(dir)}/chapter.yaml (plus empty scenes/ and problems/).`];
  if (!areas.has(area)) notes.push(`Area "${area}" isn't in curriculum/subjects.yaml yet: add it there, or the validator will fail.`);
  notes.push("Next: fill in idea and topics, add edges, then write tour.html and text.html (or text.md).");
  return notes;
}

export function newCourse(id: string, opts: { title?: string } = {}) {
  if (!Slug.safeParse(id).success) throw new Error(`"${id}" is not a course id. Use lowercase kebab-case, e.g. road-to-llms.`);
  const file = path.join(CURRICULUM, "courses", `${id}.yaml`);
  if (existsSync(file)) throw new Error(`${rel(file)} already exists.`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `# A course is a named path: a goal and its milestone chapters. Everything in between is filled in
# from the graph by the planner, so the course never goes stale when an edge changes.
id: ${id}
title: ${opts.title ?? titleFromSlug(id)}
goal: TODO what you can do at the end, in one sentence.
strategy: just-in-time   # or foundations-first
milestones:
  - TODO/replace/with-a-chapter-id
`);
  return [`Created ${rel(file)}. Replace the milestones with chapter ids, in the order you want to reach them.`];
}

if (isMain(import.meta.url)) {
  const [kind, id, ...rest] = process.argv.slice(2);
  const flag = (name: string) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };
  try {
    if (kind === "chapter" && id) console.log(newChapter(id, { title: flag("title"), level: flag("level") }).join("\n"));
    else if (kind === "course" && id) console.log(newCourse(id, { title: flag("title") }).join("\n"));
    else { console.log("Usage:\n  pnpm new chapter <subject/area/slug> [--title \"Title\"] [--level core|deeper|frontier]\n  pnpm new course <slug> [--title \"Title\"]"); process.exit(1); }
  } catch (e) { console.error((e as Error).message); process.exit(1); }
}
