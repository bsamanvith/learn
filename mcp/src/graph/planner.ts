// Graph maths for the server. The planner, closure, frontier, dependency chains and cycle checks come
// from the shared package @learn/graph (packages/graph), so the site and the server always agree.
// This file adapts its API to the shapes the tools use and adds two small lookups of our own.
import * as lib from '@learn/graph';
import type { Edge, GraphIndex, IndexChapter, Course } from './types';

export type Strategy = 'just-in-time' | 'foundations-first';
type LibIndex = Parameters<typeof lib.planPath>[0];
const asLib = (index: GraphIndex) => index as unknown as LibIndex;

export const chapterOf = lib.chapterOf;

export interface PlanItem {
  id: string;
  title: string;
  minutes: number;
  area: string;
  status: string;
  reason: string;
  neededBy: string[];
  depth?: string;
  target?: boolean;
}
export interface PlanResult {
  items: PlanItem[];
  totalMinutes: number;
  warnings: string[];
}

export function planPath(index: GraphIndex, opts: { targets: string[]; done?: Set<string>; strategy?: Strategy; depth?: string; minStatus?: string }): PlanResult {
  return lib.planPath(asLib(index), opts as Parameters<typeof lib.planPath>[1]);
}

export function frontier(index: GraphIndex, done: Set<string>): IndexChapter[] {
  return lib.frontier(asLib(index), done) as unknown as IndexChapter[];
}

/** Everything the chapters require, not including themselves. */
export function requiresClosure(index: GraphIndex, ids: string[], depth?: string): string[] {
  const start = new Set(lib.expandTargets(asLib(index), ids));
  return [...lib.requiresClosure(asLib(index), [...start], depth as lib.Depth | undefined).keys()].filter((id) => !start.has(id));
}

export function expandTargets(index: GraphIndex, targets: string[]): { chapters: string[]; warnings: string[] } {
  const warnings: string[] = [];
  return { chapters: lib.expandTargets(asLib(index), targets, warnings), warnings };
}

/** Follows `was:` aliases; returns the id unchanged when it is unknown. */
export function resolveId(index: GraphIndex, id: string): string {
  return lib.resolveId(asLib(index), id.trim())?.id ?? id.trim();
}

export type IdKind = 'chapter' | 'topic' | 'course' | 'subject' | 'unknown';
export function kindOf(index: GraphIndex, id: string): IdKind {
  const r = lib.resolveId(asLib(index), id.trim());
  if (!r) return 'unknown';
  return r.kind === 'area' ? 'subject' : r.kind;
}

export function explainDependency(index: GraphIndex, from: string, to: string): { path: Edge[]; direction: 'forward' | 'reverse' } | null {
  const forward = lib.explainDependency(asLib(index), from, to);
  if (forward.length) return { path: forward as Edge[], direction: 'forward' };
  const reverse = lib.explainDependency(asLib(index), to, from);
  if (reverse.length) return { path: reverse as Edge[], direction: 'reverse' };
  return null;
}

/** A requires cycle (chapter level), optionally after adding one more requires edge. */
export function findCycle(index: GraphIndex, extra?: { from: string; to: string }): string[] | null {
  const v = view(index);
  const ids = index.chapters.map((c) => c.id);
  const prereqs = (id: string) => {
    const ps = (v.inn.get(id) ?? []).map((e) => chapterOf(e.from));
    if (extra && chapterOf(resolveId(index, extra.to)) === id) ps.push(chapterOf(resolveId(index, extra.from)));
    return ps;
  };
  return lib.findCycle(ids, prereqs) ?? null;
}

export function transitiveReduction(index: GraphIndex, edges: Edge[]): Edge[] {
  return lib.transitiveReduction(asLib(index), edges as never) as Edge[];
}

/** Lookups the tools need beyond the shared package: every edge type, both directions, by chapter. */
export interface GraphView {
  chapters: Map<string, IndexChapter>;
  courses: Map<string, Course>;
  /** requires edges: dependent -> its incoming edges. */
  inn: Map<string, Edge[]>;
  /** requires edges: prerequisite -> its outgoing edges. */
  out: Map<string, Edge[]>;
  allIn: Map<string, Edge[]>;
  allOut: Map<string, Edge[]>;
}
const views = new WeakMap<GraphIndex, GraphView>();

export function view(index: GraphIndex): GraphView {
  const cached = views.get(index);
  if (cached) return cached;
  const v: GraphView = {
    chapters: new Map(index.chapters.map((c) => [c.id, c])),
    courses: new Map(index.courses.map((c) => [c.id, c])),
    inn: new Map(),
    out: new Map(),
    allIn: new Map(),
    allOut: new Map(),
  };
  const push = (m: Map<string, Edge[]>, k: string, e: Edge) => (m.get(k) ?? m.set(k, []).get(k)!).push(e);
  for (const raw of index.edges) {
    const e = { ...raw, from: resolveId(index, raw.from), to: resolveId(index, raw.to) };
    const from = chapterOf(e.from);
    const to = chapterOf(e.to);
    if (from === to || !v.chapters.has(from) || !v.chapters.has(to)) continue;
    push(v.allOut, from, e);
    push(v.allIn, to, e);
    if (e.type === 'requires') {
      push(v.out, from, e);
      push(v.inn, to, e);
    }
  }
  views.set(index, v);
  return v;
}

/** Problems in a published index: dangling ids, cycles, unknown course milestones. */
export function validateIndex(index: GraphIndex): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const known = (id: string) => kindOf(index, id) === 'chapter' || kindOf(index, id) === 'topic';
  for (const e of index.edges) {
    if (!known(e.from)) errors.push(`Edge ${e.from} -> ${e.to}: unknown "${e.from}"`);
    if (!known(e.to)) errors.push(`Edge ${e.from} -> ${e.to}: unknown "${e.to}"`);
    if (!e.why) warnings.push(`Edge ${e.from} -> ${e.to} (${e.type}) has no "why"`);
  }
  for (const c of index.courses) for (const m of c.milestones) if (!known(m)) errors.push(`Course ${c.id}: unknown milestone ${m}`);
  const cycle = findCycle(index);
  if (cycle) errors.push(`requires cycle: ${cycle.join(' -> ')}`);
  return { errors, warnings };
}
