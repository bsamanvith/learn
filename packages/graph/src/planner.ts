// From goals to a flat syllabus.
//   1. expand the targets (chapters, topics, courses, areas) into chapters;
//   2. collect everything they require, following requires edges backwards (stopping at chapters you've done);
//   3. drop what you've done, and keep chapters below the minimum status out of the list (with a warning);
//   4. order the rest so nothing comes before its prerequisites, breaking ties by the strategy:
//        just-in-time       each prerequisite as late as possible: right before the first chapter that needs it
//        foundations-first  each chapter as early as possible: the deepest foundations first, the targets last
//      and, within that, keeping chapters of the same area next to each other.
import { requiresClosure, expandTargets, lookup, findCycle, topoSort } from "./graph.ts";
import type { GraphIndex, IndexChapter } from "./types.ts";
import type { Depth, Status, Strategy } from "./schema.ts";
import { STATUSES } from "./schema.ts";

export type PlanOptions = {
  targets: string[];
  done?: Set<string> | string[];
  strategy?: Strategy;
  depth?: Depth;
  minStatus?: Status;
};

export type PlanItem = {
  id: string;
  title: string;
  minutes: number;
  area: string;
  status: Status;
  depth?: Depth; // the deepest depth a later chapter in the plan asks of this one
  target: boolean;
  reason: string;
  neededBy: string[]; // chapters in this plan that directly require this one
};

export type Plan = { items: PlanItem[]; totalMinutes: number; warnings: string[]; strategy: Strategy; version: string };

export function planPath(index: GraphIndex, opts: PlanOptions): Plan {
  const strategy = opts.strategy ?? "just-in-time";
  const done = opts.done instanceof Set ? opts.done : new Set(opts.done ?? []);
  const warnings: string[] = [];
  const l = lookup(index);
  const targets = expandTargets(index, opts.targets, warnings);
  const need = requiresClosure(index, targets, opts.depth, done);
  const minRank = opts.minStatus ? STATUSES.indexOf(opts.minStatus) : 0;

  const inPlan = [...need.keys()].filter((id) => !done.has(id));
  const prereqsIn = (id: string) => [...l.prereqs.get(id)!.keys()].filter((p) => need.has(p) && !done.has(p));

  const cycle = findCycle(inPlan, prereqsIn);
  if (cycle) {
    warnings.push(`The requires edges form a cycle (${cycle.join(" → ")}); the order below ignores one of them.`);
  }

  let order: string[];
  if (strategy === "just-in-time") order = justInTime(index, targets.filter((t) => !done.has(t)), prereqsIn);
  else order = foundationsFirst(index, inPlan, prereqsIn, targets);

  const items: PlanItem[] = [];
  for (const id of order) {
    const c = l.chapters.get(id)!;
    if (STATUSES.indexOf(c.status) < minRank) {
      warnings.push(`${c.title} (${id}) is needed but is only ${c.status}; it is left out until it reaches ${opts.minStatus}.`);
      continue;
    }
    const neededBy = order.filter((d) => l.prereqs.get(d)!.has(id));
    const isTarget = targets.includes(id);
    items.push({
      id, title: c.title, minutes: c.minutes, area: c.area, status: c.status,
      depth: need.get(id), target: isTarget, neededBy,
      reason: isTarget ? "A target you chose." : reasonFor(index, id, neededBy),
    });
  }
  return { items, totalMinutes: items.reduce((s, i) => s + i.minutes, 0), warnings, strategy, version: index.version };
}

function reasonFor(index: GraphIndex, id: string, neededBy: string[]): string {
  const l = lookup(index);
  if (!neededBy.length) return "Needed on the way to your targets.";
  const first = neededBy[0];
  const e = l.prereqs.get(first)!.get(id)!;
  const others = neededBy.length > 1 ? ` (and ${neededBy.length - 1} more)` : "";
  return `Needed by ${l.chapters.get(first)!.title}${others}: ${e.why}`;
}

// Depth-first from each target in turn, emitting a chapter after its prerequisites: the post-order puts every
// prerequisite immediately before the first chapter that needs it. Prerequisites from other areas are visited
// first and the one from the same area last, so it lands right next to the chapter that uses it.
function justInTime(index: GraphIndex, targets: string[], prereqsIn: (id: string) => string[]): string[] {
  const l = lookup(index);
  const out: string[] = [];
  const state = new Map<string, 1 | 2>(); // 1 = on the stack, 2 = emitted
  const sortPrereqs = (c: IndexChapter, ps: string[]) =>
    [...ps].sort((a, b) => {
      const ca = l.chapters.get(a)!, cb = l.chapters.get(b)!;
      const sa = ca.area === c.area ? 1 : 0, sb = cb.area === c.area ? 1 : 0;
      return sa - sb || ca.area.localeCompare(cb.area) || ca.title.localeCompare(cb.title);
    });
  for (const t of targets) {
    if (state.has(t)) continue;
    const stack: { id: string; ps: string[]; i: number }[] = [];
    const enter = (id: string) => { state.set(id, 1); stack.push({ id, ps: sortPrereqs(l.chapters.get(id)!, prereqsIn(id)), i: 0 }); };
    enter(t);
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.i < top.ps.length) {
        const p = top.ps[top.i++];
        if (!state.has(p)) enter(p); // state 1 here would be a cycle: skip that edge
        continue;
      }
      stack.pop();
      state.set(top.id, 2);
      out.push(top.id);
    }
  }
  return out;
}

// Kahn's algorithm, choosing among ready chapters by layer (longest chain of prerequisites below it), then
// staying in the area of the last placed chapter, then by area and title.
function foundationsFirst(index: GraphIndex, nodes: string[], prereqsIn: (id: string) => string[], targets: string[]): string[] {
  const l = lookup(index);
  const layer = new Map<string, number>();
  const layerOf = (id: string, seen = new Set<string>()): number => {
    if (layer.has(id)) return layer.get(id)!;
    if (seen.has(id)) return 0; // cycle guard
    seen.add(id);
    const v = Math.max(-1, ...prereqsIn(id).map((p) => layerOf(p, seen))) + 1;
    layer.set(id, v);
    return v;
  };
  nodes.forEach((n) => layerOf(n));
  const key = (id: string, last?: string) => {
    const c = l.chapters.get(id)!;
    const lastArea = last ? l.chapters.get(last)!.area : undefined;
    return [layer.get(id)!, c.area === lastArea ? 0 : 1, c.area, targets.indexOf(id), c.title] as const;
  };
  const cmp = (a: readonly (string | number)[], b: readonly (string | number)[]) => {
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) continue;
      return typeof a[i] === "number" ? (a[i] as number) - (b[i] as number) : String(a[i]).localeCompare(String(b[i]));
    }
    return 0;
  };
  const pick = (ready: string[], placed: string[]) => {
    const last = placed[placed.length - 1];
    let best = 0;
    for (let i = 1; i < ready.length; i++) if (cmp(key(ready[i], last), key(ready[best], last)) < 0) best = i;
    return best;
  };
  try {
    return topoSort(nodes, prereqsIn, pick);
  } catch {
    // A cycle: fall back to layer order so the learner still gets a list.
    return [...nodes].sort((a, b) => cmp(key(a), key(b)));
  }
}
