// Shapes of the published graph files (see platform/foundation-brief.md, "Build outputs").
// Parsed loosely: unknown fields pass through, so the site can add fields without breaking us.
import { z } from 'zod';

export const Level = z.enum(['core', 'deeper', 'frontier']);
export const Status = z.enum(['planned', 'stub', 'draft', 'written', 'reviewed']);
export const Depth = z.enum(['D1', 'D2', 'D3']);
export type Depth = z.infer<typeof Depth>;
export type ChapterStatus = z.infer<typeof Status>;

export const EdgeType = z.enum(['requires', 'helps', 'applies', 'generalises', 'contrasts', 'history']);
export type EdgeType = z.infer<typeof EdgeType>;

export const IndexTopic = z.looseObject({ anchor: z.string(), title: z.string() });

export const IndexChapter = z.looseObject({
  id: z.string(),
  title: z.string(),
  idea: z.string().default(''),
  level: z.string().default('core'),
  status: z.string().default('planned'),
  minutes: z.number().default(0),
  area: z.string().default(''),
  also_in: z.array(z.string()).default([]),
  topics: z.array(IndexTopic).default([]),
});
export type IndexChapter = z.infer<typeof IndexChapter>;

export const Edge = z.looseObject({
  from: z.string(),
  to: z.string(),
  type: z.string(),
  depth: z.string().optional(),
  why: z.string().default(''),
});
export type Edge = z.infer<typeof Edge>;

export const Course = z.looseObject({
  id: z.string(),
  title: z.string(),
  goal: z.string().default(''),
  milestones: z.array(z.string()).default([]),
  strategy: z.string().optional(),
});
export type Course = z.infer<typeof Course>;

export const GraphIndex = z.looseObject({
  version: z.string().default('unknown'),
  subjects: z.any().optional(),
  courses: z.array(Course).default([]),
  chapters: z.array(IndexChapter),
  edges: z.array(Edge).default([]),
  aliases: z.record(z.string(), z.string()).default({}),
  papers: z.array(z.looseObject({ id: z.string(), arxiv: z.string().optional(), title: z.string() })).default([]),
  exams: z.array(z.looseObject({ id: z.string(), title: z.string(), scope: z.string().optional() })).default([]),
});
export type GraphIndex = z.infer<typeof GraphIndex>;

export const Check = z.looseObject({ id: z.string(), topic: z.string().optional(), q: z.string(), a: z.string().optional() });
export type Check = z.infer<typeof Check>;

export const Problem = z.looseObject({
  id: z.string(),
  level: z.string().default('core'),
  prompt: z.string(),
  solution: z.string().optional(),
  set: z.string().optional(),
  n: z.union([z.number(), z.string()]).optional(),
  url: z.string().optional(),
});
export type Problem = z.infer<typeof Problem>;

export const ChapterRecord = z.looseObject({
  id: z.string(),
  title: z.string(),
  idea: z.string().default(''),
  level: z.string().default('core'),
  status: z.string().default('planned'),
  minutes: z.number().default(0),
  depths: z.array(z.string()).default([]),
  topics: z.array(z.looseObject({ anchor: z.string(), title: z.string(), statement: z.string().default('') })).default([]),
  checks: z.array(Check).default([]),
  references: z.array(z.any()).default([]),
  videos: z.array(z.any()).default([]),
  fun_facts: z.array(z.any()).default([]),
  problems: z.array(Problem).default([]),
  urls: z.looseObject({ page: z.string().optional(), tour: z.string().optional(), text: z.string().optional() }).default({}),
  extract: z.record(z.string(), z.string()).default({}),
  edges: z.any().optional(),
});
export type ChapterRecord = z.infer<typeof ChapterRecord>;

export const Paper = z.looseObject({
  id: z.string(),
  arxiv: z.string().optional(),
  title: z.string(),
  authors: z.array(z.string()).default([]),
  year: z.number().optional(),
  summary: z.string().default(''),
  requires: z.array(z.string()).default([]),
  url: z.string().optional(),
});
export type Paper = z.infer<typeof Paper>;

export const ExamQuestion = z.looseObject({
  id: z.string(),
  topic: z.string(),
  difficulty: z.string().default('core'),
  prompt: z.string(),
  points: z.number().default(1),
  rubric: z.string().default(''),
});
export type ExamQuestion = z.infer<typeof ExamQuestion>;

export const Exam = z.looseObject({
  id: z.string(),
  title: z.string(),
  scope: z.string().optional(),
  minutes: z.number().default(60),
  blueprint: z.array(z.looseObject({ topic: z.string(), difficulty: z.string().optional(), count: z.number().default(1) })).default([]),
  questions: z.array(ExamQuestion).default([]),
});
export type Exam = z.infer<typeof Exam>;
