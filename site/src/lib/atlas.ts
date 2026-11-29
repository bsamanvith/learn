// The Atlas's data, computed once at build time. The page draws three views from it:
//   Map    every area as a card in its subject's lane, placed left to right by how deep its chapters sit
//          (foundations left, frontier right). Links between areas are counted, not drawn one by one.
//   Area   one area's chapters in columns by prerequisite depth, with what it needs from other areas on
//          the left and what it leads to on the right.
//   Path   everything a goal chapter needs that you haven't read, in order.
// Only "requires" edges with the implied ones removed (A→B→C drops A→C) are drawn; reachability is unchanged.
import { chapterOf, transitiveReduction } from "@learn/graph";
import { index, L, areas, liveSubjects, rank } from "./learn";

export type AtlasChapter = { id: string; t: string; a: string; s: string; st: string; m: number; o: number };
export type AtlasArea = { id: string; t: string; s: string; col: number; n: number; written: number; chapters: string[]; uses: string[]; usesMore: number };
export type AtlasSubject = { id: string; t: string; c: string };
export type AtlasData = { subjects: AtlasSubject[]; areas: AtlasArea[]; chapters: AtlasChapter[]; edges: [string, string][]; depth: Record<string, number>; cols: number };

// Columns on the Map: chapter depth (longest prerequisite chain) bucketed into this many steps.
export const MAP_COLS = 6;

let cached: AtlasData | undefined;
export function atlasData(): AtlasData {
  if (cached) return cached;
  const seen = new Set<string>();
  const edges: [string, string][] = [];
  for (const e of transitiveReduction(index)) {
    if (e.type !== "requires") continue;
    const from = chapterOf(e.from), to = chapterOf(e.to), k = `${from}>${to}`;
    if (from === to || seen.has(k) || !L.chapters.has(from) || !L.chapters.has(to)) continue;
    seen.add(k);
    edges.push([from, to]);
  }
  // Depth = length of the longest requires chain into a chapter (the graph is acyclic; the validator checks).
  const preds = new Map<string, string[]>();
  for (const [f, t] of edges) (preds.get(t) ?? preds.set(t, []).get(t)!).push(f);
  const depth: Record<string, number> = {};
  const d = (id: string): number => (depth[id] ??= Math.max(-1, ...(preds.get(id) ?? []).map(d)) + 1);
  index.chapters.forEach((c) => d(c.id));
  
  const chapters: AtlasChapter[] = index.chapters.map((c) => ({ id: c.id, t: c.title, a: c.area, s: c.id.split("/")[0], st: c.status, m: c.minutes, o: rank.get(c.id) ?? 0 }));
  const live = liveSubjects();
  const out: AtlasArea[] = [];
  for (const s of live) for (const a of areas.values()) {
    if (a.subject.id !== s.id) continue;
    const own = a.own;
    if (!own.length) continue;
    const ds = own.map((id) => depth[id]).sort((x, y) => x - y);
    // Place an area by its lower-middle chapter, so an area that starts early sits early.
    const at = ds[Math.floor((ds.length - 1) * 0.35)];
    out.push({
      id: a.id, t: a.title, s: s.id, n: own.length, chapters: own,
      written: own.filter((id) => ["written", "reviewed"].includes(L.chapters.get(id)!.status)).length,
      col: at, // depth for now; turned into a column below
      ...(() => {
        // The areas in other subjects this area leans on most (by count of prerequisite links): two named, the rest counted.
        const n = new Map<string, number>();
        for (const [f, t] of edges) if (own.includes(t) && f.split("/")[0] !== s.id) { const fa = L.chapters.get(f)!.area; n.set(fa, (n.get(fa) ?? 0) + 1); }
        const all = [...n].sort((x, y) => y[1] - x[1]).map(([fa]) => areas.get(fa)?.title ?? fa);
        return { uses: all.slice(0, 2), usesMore: Math.max(0, all.length - 2) };
      })(),
    });
  }
  // Columns per lane: sort a subject's areas by depth and deal them into up to MAP_COLS balanced columns,
  // so a lane is wide and short and each column builds on the ones to its left.
  for (const s of live) {
    const lane = out.filter((a) => a.s === s.id).sort((x, y) => x.col - y.col || (rank.get(x.chapters[0]) ?? 0) - (rank.get(y.chapters[0]) ?? 0));
    const cols = Math.min(MAP_COLS, lane.length);
    lane.forEach((a, i) => { a.col = Math.floor((i * cols) / lane.length); });
  }
  out.sort((x, y) => x.col - y.col || (rank.get(x.chapters[0]) ?? 0) - (rank.get(y.chapters[0]) ?? 0));
  cached = { subjects: live.map((s) => ({ id: s.id, t: s.title, c: s.colour })), areas: out, chapters, edges, depth, cols: MAP_COLS };
  return cached;
}
