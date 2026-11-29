// Graph maths over the published index: id resolution, requires closure, cycles, topological order,
// transitive reduction, frontier, and the chain of reasons between two chapters.
// Pure functions: no DOM and no Node APIs, so they run in the site, in Node and in a Cloudflare Worker.
import type { Edge, GraphIndex, IndexChapter } from "./types.ts";
import type { Depth } from "./schema.ts";

export const chapterOf = (id: string) => id.split("#")[0];
export const anchorOf = (id: string) => id.split("#")[1] as string | undefined;
export const areaOf = (chapterId: string) => chapterId.split("/").slice(0, -1).join("/");
export const subjectOf = (id: string) => id.split("/")[0];

const DEPTH_RANK: Record<Depth, number> = { D1: 1, D2: 2, D3: 3 };
export const maxDepth = (a?: Depth, b?: Depth): Depth | undefined =>
  !a ? b : !b ? a : DEPTH_RANK[a] >= DEPTH_RANK[b] ? a : b;
export const depthAtMost = (d: Depth | undefined, cap: Depth | undefined) =>
  !d || !cap || DEPTH_RANK[d] <= DEPTH_RANK[cap];

// Lookups are built once per index and cached on it (indexes are immutable once published).
type Lookup = {
  chapters: Map<string, IndexChapter>;
  // chapter-level requires edges, both ways, with the strongest depth asked for
  prereqs: Map<string, Map<string, Edge>>; // dependent -> prerequisite -> edge
  dependents: Map<string, Map<string, Edge>>; // prerequisite -> dependent -> edge
  courses: Map<string, GraphIndex["courses"][number]>;
};
const cache = new WeakMap<GraphIndex, Lookup>();

export function lookup(index: GraphIndex): Lookup {
  let l = cache.get(index);
  if (l) return l;
  const chapters = new Map(index.chapters.map((c) => [c.id, c]));
  const prereqs = new Map<string, Map<string, Edge>>();
  const dependents = new Map<string, Map<string, Edge>>();
  for (const c of index.chapters) { prereqs.set(c.id, new Map()); dependents.set(c.id, new Map()); }
  for (const e of index.edges) {
    if (e.type !== "requires") continue;
    const from = resolveChapter(index, chapterOf(e.from), chapters);
    const to = resolveChapter(index, chapterOf(e.to), chapters);
    if (!from || !to || from === to) continue;
    const prev = prereqs.get(to)!.get(from);
    const merged: Edge = prev ? { ...prev, depth: maxDepth(prev.depth, e.depth) } : e;
    prereqs.get(to)!.set(from, merged);
    dependents.get(from)!.set(to, merged);
  }
  l = { chapters, prereqs, dependents, courses: new Map(index.courses.map((c) => [c.id, c])) };
  cache.set(index, l);
  return l;
}

function resolveChapter(index: GraphIndex, id: string, chapters = lookup(index).chapters): string | undefined {
  if (chapters.has(id)) return id;
  let cur = id;
  for (let hops = 0; hops < 16 && index.aliases[cur]; hops++) {
    cur = index.aliases[cur];
    if (chapters.has(cur)) return cur;
  }
  return undefined;
}

export type Resolved =
  | { kind: "chapter"; id: string; chapter: IndexChapter }
  | { kind: "topic"; id: string; chapter: IndexChapter; anchor: string }
  | { kind: "course"; id: string; course: GraphIndex["courses"][number] }
  | { kind: "area"; id: string };

// Resolve any id a learner or a tool might pass: a chapter or topic id (following `was:` aliases),
// a course id, or a subject or area id. Returns undefined when nothing matches.
export function resolveId(index: GraphIndex, id: string): Resolved | undefined {
  const l = lookup(index);
  const [base, anchor] = id.split("#");
  const ch = resolveChapter(index, base);
  if (ch) {
    const chapter = l.chapters.get(ch)!;
    if (anchor === undefined) return { kind: "chapter", id: ch, chapter };
    if (chapter.topics.some((t) => t.anchor === anchor)) return { kind: "topic", id: `${ch}#${anchor}`, chapter, anchor };
    return undefined;
  }
  if (anchor !== undefined) return undefined;
  const course = l.courses.get(id);
  if (course) return { kind: "course", id, course };
  if (allAreaIds(index).has(id)) return { kind: "area", id };
  return undefined;
}

export function allAreaIds(index: GraphIndex): Set<string> {
  const out = new Set<string>();
  const walk = (a: { id: string; areas: any[] }) => { out.add(a.id); a.areas.forEach(walk); };
  index.subjects.forEach((s) => walk(s));
  return out;
}

// Expand targets (chapters, topics, courses, areas) into chapter ids, in order, without duplicates.
export function expandTargets(index: GraphIndex, targets: string[], warnings: string[] = []): string[] {
  const out: string[] = [];
  const add = (id: string) => { if (!out.includes(id)) out.push(id); };
  for (const t of targets) {
    const r = resolveId(index, t);
    if (!r) { warnings.push(`Unknown target "${t}".`); continue; }
    if (r.kind === "chapter" || r.kind === "topic") add(r.chapter.id);
    else if (r.kind === "course") r.course.milestones.forEach((m) => { const c = resolveId(index, m); if (c && c.kind === "chapter") add(c.id); });
    else index.chapters.filter((c) => c.area === r.id || c.area.startsWith(r.id + "/")).forEach((c) => add(c.id));
  }
  return out;
}

// Everything the given chapters need, following requires edges backwards, plus the chapters themselves.
// `depth` caps which edges are followed: with depth D1, an edge that asks for D2 or D3 of its prerequisite
// is still followed (you need the prerequisite), but the needed depth is recorded so callers can show it.
// Returns chapter id -> the deepest depth any dependent in the closure asks for (undefined = not stated).
// Chapters in `stopAt` (already done) are not expanded further.
export function requiresClosure(index: GraphIndex, ids: string[], depth?: Depth, stopAt?: Set<string>): Map<string, Depth | undefined> {
  const l = lookup(index);
  const need = new Map<string, Depth | undefined>();
  const stack: string[] = [];
  for (const id of ids) {
    const r = resolveId(index, id);
    const ch = r && (r.kind === "chapter" || r.kind === "topic") ? r.chapter.id : undefined;
    if (ch && !need.has(ch)) { need.set(ch, depth); stack.push(ch); }
  }
  while (stack.length) {
    const cur = stack.pop()!;
    if (stopAt?.has(cur)) continue;
    for (const [p, e] of l.prereqs.get(cur) ?? []) {
      const d = e.depth ?? depth;
      if (!need.has(p)) { need.set(p, d); stack.push(p); }
      else if (maxDepth(need.get(p), d) !== need.get(p)) { need.set(p, maxDepth(need.get(p), d)); stack.push(p); }
    }
  }
  return need;
}

// A cycle among requires edges, as a list of chapter ids [a, b, ..., a], or undefined.
export function findCycle(nodes: string[], prereqsOf: (id: string) => Iterable<string>): string[] | undefined {
  const WHITE = 0, GREY = 1, BLACK = 2;
  const colour = new Map(nodes.map((n) => [n, WHITE]));
  const parent = new Map<string, string>();
  for (const root of nodes) {
    if (colour.get(root) !== WHITE) continue;
    // Iterative DFS so a long chain of thousands of chapters can't overflow the stack.
    const stack: { id: string; it: Iterator<string> }[] = [{ id: root, it: prereqsOf(root)[Symbol.iterator]() }];
    colour.set(root, GREY);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const next = top.it.next();
      if (next.done) { colour.set(top.id, BLACK); stack.pop(); continue; }
      const n = next.value;
      if (!colour.has(n)) continue;
      if (colour.get(n) === GREY) {
        const cyc = [n, top.id];
        for (let c = top.id; c !== n; ) { c = parent.get(c)!; cyc.push(c); }
        return cyc.reverse();
      }
      if (colour.get(n) === WHITE) {
        colour.set(n, GREY); parent.set(n, top.id);
        stack.push({ id: n, it: prereqsOf(n)[Symbol.iterator]() });
      }
    }
  }
  return undefined;
}

export const findRequiresCycle = (index: GraphIndex) => {
  const l = lookup(index);
  return findCycle(index.chapters.map((c) => c.id), (id) => l.prereqs.get(id)!.keys());
};

// Kahn's algorithm with a caller-chosen tie-break: among the chapters whose prerequisites are all placed,
// `pick` chooses which goes next. Prerequisites outside `nodes` are ignored. Throws on a cycle.
export function topoSort(
  nodes: string[],
  prereqsOf: (id: string) => Iterable<string>,
  pick: (ready: string[], placed: string[]) => number = () => 0,
): string[] {
  const inSet = new Set(nodes);
  const remaining = new Map<string, number>();
  const deps = new Map<string, string[]>();
  for (const n of nodes) {
    let k = 0;
    for (const p of prereqsOf(n)) {
      if (!inSet.has(p) || p === n) continue;
      k++;
      deps.set(p, [...(deps.get(p) ?? []), n]);
    }
    remaining.set(n, k);
  }
  const ready = nodes.filter((n) => remaining.get(n) === 0);
  const out: string[] = [];
  while (ready.length) {
    const i = Math.max(0, Math.min(ready.length - 1, pick(ready, out)));
    const n = ready.splice(i, 1)[0];
    out.push(n);
    for (const d of deps.get(n) ?? []) {
      const k = remaining.get(d)! - 1;
      remaining.set(d, k);
      if (k === 0) ready.push(d);
    }
  }
  if (out.length !== nodes.length) throw new Error("requires edges form a cycle");
  return out;
}

// Requires edges with the implied ones removed: if A -> B -> C, a direct A -> C is dropped.
// For drawing only; the full edge list stays the source of truth.
export function transitiveReduction(index: GraphIndex, edges: Edge[] = index.edges): Edge[] {
  const l = lookup(index);
  const reach = (from: string, to: string, skipDirect: boolean) => {
    const seen = new Set<string>([from]);
    const stack = [...l.dependents.get(from)?.keys() ?? []].filter((d) => !(skipDirect && d === to));
    while (stack.length) {
      const n = stack.pop()!;
      if (n === to) return true;
      if (seen.has(n)) continue;
      seen.add(n);
      for (const d of l.dependents.get(n)?.keys() ?? []) stack.push(d);
    }
    return false;
  };
  return edges.filter((e) => {
    if (e.type !== "requires") return true;
    const from = chapterOf(e.from), to = chapterOf(e.to);
    if (!l.chapters.has(from) || !l.chapters.has(to)) return true;
    return !reach(from, to, true);
  });
}

// Chapters you can start now: not done, and every requires prerequisite done.
export function frontier(index: GraphIndex, done: Set<string>, opts: { minStatus?: IndexChapter["status"] } = {}): IndexChapter[] {
  const l = lookup(index);
  const isDone = (id: string) => done.has(id);
  const ranks = ["planned", "stub", "draft", "written", "reviewed"];
  const min = opts.minStatus ? ranks.indexOf(opts.minStatus) : 0;
  return index.chapters.filter((c) =>
    !isDone(c.id) && ranks.indexOf(c.status) >= min && [...l.prereqs.get(c.id)!.keys()].every(isDone));
}

// The chain of edges from `from` (earlier) to `to` (later), shortest first along requires edges, then along
// any edge type. Returns [] when they're not connected in that direction.
export function explainDependency(index: GraphIndex, from: string, to: string): Edge[] {
  const a = resolveId(index, from), b = resolveId(index, to);
  if (!a || !b || !("chapter" in a) || !("chapter" in b)) return [];
  const src = a.chapter.id, dst = b.chapter.id;
  for (const onlyRequires of [true, false]) {
    const out = new Map<string, Edge[]>();
    for (const e of index.edges) {
      if (onlyRequires && e.type !== "requires") continue;
      const f = resolveId(index, chapterOf(e.from)), t = resolveId(index, chapterOf(e.to));
      if (!f || !t || !("chapter" in f) || !("chapter" in t)) continue;
      out.set(f.chapter.id, [...(out.get(f.chapter.id) ?? []), { ...e }]);
    }
    const prev = new Map<string, Edge>();
    const queue = [src];
    const seen = new Set([src]);
    while (queue.length) {
      const n = queue.shift()!;
      if (n === dst) break;
      for (const e of out.get(n) ?? []) {
        const t = resolveId(index, chapterOf(e.to)) as { chapter: IndexChapter };
        const id = t.chapter.id;
        if (seen.has(id)) continue;
        seen.add(id); prev.set(id, e); queue.push(id);
      }
    }
    if (src !== dst && prev.has(dst)) {
      const chain: Edge[] = [];
      for (let c = dst; c !== src; ) {
        const e = prev.get(c)!;
        chain.push(e);
        c = (resolveId(index, chapterOf(e.from)) as { chapter: IndexChapter }).chapter.id;
      }
      return chain.reverse();
    }
  }
  return [];
}
