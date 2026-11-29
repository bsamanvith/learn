// The published graph: /graph/index.json and /graph/chapters/<id>.json.
// The site, the planner and the MCP server read only these shapes.
import type { Depth, EdgeType, Level, Status, Strategy } from "./schema.ts";

export type AreaNode = { id: string; title: string; blurb?: string; areas: AreaNode[] };
export type SubjectNode = { id: string; title: string; tagline?: string; colour: string; areas: AreaNode[] };

export type IndexTopic = { anchor: string; title: string };
export type IndexChapter = {
  id: string;
  title: string;
  idea: string;
  level: Level;
  status: Status;
  minutes: number;
  area: string; // the home area id: the chapter id without its last segment
  also_in: string[];
  depths: Depth[];
  topics: IndexTopic[];
  hash?: string; // short content hash of /graph/chapters/<id>.json, so readers re-fetch only what changed
};

// `from` is the prerequisite (or the earlier, or the helping, or the applied idea), `to` the dependent.
// Either end may be a chapter id or a topic id.
export type Edge = { from: string; to: string; type: EdgeType; depth?: Depth; why: string };

export type IndexCourse = {
  id: string;
  title: string;
  goal: string;
  milestones: string[];
  strategy: Strategy;
  min_status?: Status;
};

export type GraphIndex = {
  version: string; // git commit sha of the build
  generated?: string; // ISO time
  subjects: SubjectNode[];
  courses: IndexCourse[];
  chapters: IndexChapter[];
  edges: Edge[];
  aliases: Record<string, string>; // old chapter id -> current chapter id
  papers: { id: string; arxiv?: string; title: string }[];
  exams: { id: string; title: string; scope: string }[];
};

export type ChapterCheck = { id: string; topic: string; q: string; a: string };
export type ChapterProblem = {
  id: string; // "<book>/<set>#<n>"
  level?: "warm-up" | "core" | "hard" | "key";
  tags: string[];
  prompt: string; // plain text
  solution?: string; // plain text
  set: string;
  n: number;
  url: string;
};

// The full record for one chapter, as /graph/chapters/<id>.json.
export type ChapterDetail = IndexChapter & {
  topics: (IndexTopic & { statement: string })[];
  was: string[];
  edges: { in: Edge[]; out: Edge[] };
  checks: ChapterCheck[];
  references: { cite: string; where?: string; why: string; depth?: Depth; ref?: Record<string, unknown> }[];
  videos: { url: string; title: string; start?: number | string; end?: number | string; topic?: string }[];
  fun_facts: { text: string; source: string }[];
  courses: string[];
  parts: { tour: boolean; text: boolean; playground: boolean; checks: boolean; practice: boolean };
  urls: { page: string; tour?: string; text?: string; practice?: string; source: string };
  extract: Record<string, string> & { intro: string };
  problems: ChapterProblem[];
};
