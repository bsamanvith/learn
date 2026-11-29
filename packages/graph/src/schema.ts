// The shape of every file in curriculum/. One definition, used by the validator, the graph build,
// the site and the MCP server. If you change a field here, change the contract in
// /mnt/project-files/platform/foundation-brief.md (through the design thread) first.
import { z } from "zod";

// ---------- ids ----------
// A slug is lowercase kebab-case: "svd", "eckart-young", "road-to-llms".
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
export const slugRe = new RegExp(`^${SLUG}$`);
// An area id is a subject plus any number of nested areas: "math", "math/linalg", "biology/physiology/cardiology".
export const areaIdRe = new RegExp(`^${SLUG}(?:/${SLUG})*$`);
// A chapter id is subject/area[/subarea...]/slug, so it has at least three segments: "math/linalg/svd".
export const chapterIdRe = new RegExp(`^${SLUG}(?:/${SLUG}){2,}$`);
// A topic id is a chapter id plus an anchor: "math/linalg/svd#eckart-young".
export const topicIdRe = new RegExp(`^${SLUG}(?:/${SLUG}){2,}#${SLUG}$`);
// Anything an edge, a paper or an exam may point at.
export const refIdRe = new RegExp(`^${SLUG}(?:/${SLUG}){2,}(?:#${SLUG})?$`);

export const Slug = z.string().regex(slugRe, "lowercase kebab-case, like eckart-young");
export const AreaId = z.string().regex(areaIdRe, "an area id, like math/linalg");
export const ChapterId = z.string().regex(chapterIdRe, "a chapter id, like math/linalg/svd");
export const TopicId = z.string().regex(topicIdRe, "a topic id, like math/linalg/svd#eckart-young");
export const RefId = z.string().regex(refIdRe, "a chapter or topic id, like math/linalg/svd or math/linalg/svd#eckart-young");

export const Level = z.enum(["core", "deeper", "frontier"]);
export const Depth = z.enum(["D1", "D2", "D3"]);
export const STATUSES = ["planned", "stub", "draft", "written", "reviewed"] as const;
export const Status = z.enum(STATUSES);
export const statusRank = (s: z.infer<typeof Status>) => STATUSES.indexOf(s);

// ---------- chapter.yaml ----------
const Text = z.string().trim().min(1);

export const Topic = z.object({
  anchor: Slug,
  title: Text,
  statement: Text, // one sentence: the idea of the topic, stated
}).strict();

// An edge entry inside chapter.yaml. `to` names the OTHER end. For every key except applies_in, the other end
// comes first (it is the prerequisite, the earlier idea, or the thing that helps); for applies_in this chapter
// comes first and `to` is where it is applied. In the published graph, edges always run prerequisite -> dependent.
export const EdgeEntry = z.object({
  to: RefId,
  why: Text,
  depth: Depth.optional(), // the depth of `to` that this chapter needs (requires), or uses
}).strict();

export const ReferenceUse = z.object({
  cite: z.string().min(1), // a key in curriculum/references.yaml
  where: z.string().optional(), // "ch. 3", "§2.4, pp. 51-60", "Lecture 7"
  why: Text,
  depth: Depth.optional(),
}).strict();

// "1:05", "1:02:03" or seconds.
const Timestamp = z.union([z.number().nonnegative(), z.string().regex(/^(\d+:)?\d{1,2}:\d{2}$/)]);
export const Video = z.object({
  url: z.url(),
  title: Text,
  start: Timestamp.optional(),
  end: Timestamp.optional(),
  topic: Slug.optional(), // an anchor in this chapter
}).strict();

export const FunFact = z.object({
  text: Text,
  source: Text, // a URL or a full citation. A fact without a source is not allowed in.
}).strict();

export const Chapter = z.object({
  id: ChapterId,
  title: Text,
  idea: Text, // the one-idea sentence
  level: Level,
  depths: z.array(Depth).min(1),
  minutes: z.number().int().positive(),
  status: Status,
  topics: z.array(Topic).min(1),
  also_in: z.array(AreaId).optional(),
  was: z.array(ChapterId).optional(),
  requires: z.array(EdgeEntry).optional(),
  helps: z.array(EdgeEntry).optional(),
  applies_in: z.array(EdgeEntry).optional(),
  generalises: z.array(EdgeEntry).optional(),
  contrasts: z.array(EdgeEntry).optional(),
  history: z.array(EdgeEntry).optional(),
  references: z.array(ReferenceUse).optional(),
  videos: z.array(Video).optional(),
  fun_facts: z.array(FunFact).optional(),
  courses: z.array(Slug).optional(),
}).strict();

export const EDGE_KEYS = ["requires", "helps", "applies_in", "generalises", "contrasts", "history"] as const;
export type EdgeKey = (typeof EDGE_KEYS)[number];
export const EDGE_TYPES = ["requires", "helps", "applies", "generalises", "contrasts", "history"] as const;
export const EdgeType = z.enum(EDGE_TYPES);
export const edgeTypeOf = (key: EdgeKey) => (key === "applies_in" ? "applies" : key) as z.infer<typeof EdgeType>;

// ---------- checks.yaml (beside chapter.yaml) ----------
export const Check = z.object({
  topic: Slug, // an anchor in this chapter
  q: Text,
  a: Text,
}).strict();
export const Checks = z.object({ checks: z.array(Check) }).strict();

// ---------- curriculum/subjects.yaml ----------
// Areas nest to any depth. `id` is the local slug; the full id is the path from the subject down.
export type AreaInput = { id: string; title: string; blurb?: string; areas?: AreaInput[] };
export const Area: z.ZodType<AreaInput> = z.lazy(() =>
  z.object({
    id: Slug,
    title: Text,
    blurb: z.string().optional(),
    areas: z.array(Area).optional(),
  }).strict());

export const Subject = z.object({
  id: Slug,
  title: Text,
  tagline: z.string().optional(),
  colour: z.string().regex(/^#[0-9a-fA-F]{6}$/, "a hex colour like #c2410c"),
  areas: z.array(Area).default([]),
}).strict();
export const Subjects = z.object({ subjects: z.array(Subject).min(1) }).strict();

// ---------- curriculum/courses/<id>.yaml ----------
export const Strategy = z.enum(["just-in-time", "foundations-first"]);
export const Course = z.object({
  id: Slug,
  title: Text,
  goal: Text,
  milestones: z.array(ChapterId).min(1),
  strategy: Strategy.default("just-in-time"),
  min_status: Status.optional(),
  summary: z.string().optional(),
}).strict();

// ---------- curriculum/references.yaml ----------
export const Reference = z.object({
  kind: z.enum(["book", "paper", "course", "video", "post", "notes", "software"]),
  title: Text,
  authors: z.array(z.string()).optional(),
  year: z.number().int().optional(),
  url: z.url().optional(),
  publisher: z.string().optional(),
  free: z.boolean().optional(),
  note: z.string().optional(),
}).strict();
export const References = z.object({ references: z.record(z.string().regex(/^[a-z0-9][a-z0-9-]*$/), Reference) }).strict();

// ---------- curriculum/papers/<id>.yaml ----------
export const Paper = z.object({
  id: Slug,
  arxiv: z.string().regex(/^\d{4}\.\d{4,5}(v\d+)?$/).optional(),
  title: Text,
  authors: z.array(z.string()).min(1),
  year: z.number().int(),
  summary: Text,
  requires: z.array(RefId).default([]),
  url: z.url(),
}).strict();

// ---------- curriculum/exams/<id>.yaml ----------
export const Difficulty = z.enum(["easy", "medium", "hard"]);
export const Exam = z.object({
  id: Slug,
  title: Text,
  scope: z.string().min(1), // a course id or an area id
  minutes: z.number().int().positive(),
  blueprint: z.array(z.object({ topic: TopicId, difficulty: Difficulty, count: z.number().int().positive() }).strict()).min(1),
  questions: z.array(z.object({
    id: Slug,
    topic: TopicId,
    difficulty: Difficulty,
    prompt: Text,
    points: z.number().positive(),
    rubric: Text,
  }).strict()).min(1),
}).strict();

export type Chapter = z.infer<typeof Chapter>;
export type Topic = z.infer<typeof Topic>;
export type EdgeEntry = z.infer<typeof EdgeEntry>;
export type Check = z.infer<typeof Check>;
export type Subject = z.infer<typeof Subject>;
export type Course = z.infer<typeof Course>;
export type Reference = z.infer<typeof Reference>;
export type Paper = z.infer<typeof Paper>;
export type Exam = z.infer<typeof Exam>;
export type Status = z.infer<typeof Status>;
export type Depth = z.infer<typeof Depth>;
export type Level = z.infer<typeof Level>;
export type Strategy = z.infer<typeof Strategy>;
export type EdgeType = z.infer<typeof EdgeType>;
