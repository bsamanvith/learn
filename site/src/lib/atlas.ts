// The Atlas layout, computed once at build time with ELK (a layered graph layout: prerequisites to the
// left, what builds on them to the right, nested boxes for subjects and areas). The page only draws it.
//
// Modes: "all" lays out the whole library. A subject mode ("math") makes that subject the trunk: its
// chapters in their area boxes, plus the chapters from other subjects that feed into it or build on it,
// grouped by their subject at the side.
import ELK from "elkjs/lib/elk.bundled.js";
import { chapterOf, transitiveReduction } from "@learn/graph";
import { index, L, areas, subjects, liveSubjects, rank } from "./learn";

export type AtlasNode = { id: string; title: string; x: number; y: number; w: number; h: number; subject: string; colour: string; status: string; area: string };
export type AtlasBox = { id: string; title: string; x: number; y: number; w: number; h: number; depth: number; colour: string; kind: "subject" | "area" };
export type AtlasEdge = { from: string; to: string; type: string; points: [number, number][] };
export type AtlasLayout = { mode: string; title: string; width: number; height: number; nodes: AtlasNode[]; boxes: AtlasBox[]; edges: AtlasEdge[] };

const elk = new ELK();
const NODE_W = 176, NODE_H = 40;
const charW = 6.6;
const sizeOf = (title: string) => ({ width: Math.max(110, Math.min(NODE_W, 24 + title.length * charW)), height: NODE_H });

// Requires edges without the implied ones (A→B→C makes A→C redundant), plus "applies" edges. Chapter level.
function drawnEdges() {
  const seen = new Set<string>();
  const out: { from: string; to: string; type: string }[] = [];
  for (const e of [...transitiveReduction(index), ...index.edges.filter((x) => x.type === "applies")]) {
    const from = chapterOf(e.from), to = chapterOf(e.to);
    const k = `${from}>${to}`;
    if (from === to || seen.has(k) || !L.chapters.has(from) || !L.chapters.has(to)) continue;
    seen.add(k);
    out.push({ from, to, type: e.type });
  }
  return out;
}

type ElkNode = { id: string; width?: number; height?: number; x?: number; y?: number; children?: ElkNode[]; edges?: unknown[]; layoutOptions?: Record<string, string>; labels?: { text: string }[] };

const OPTIONS = {
  "elk.algorithm": "layered",
  "elk.direction": "RIGHT",
  "elk.hierarchyHandling": "INCLUDE_CHILDREN",
  "elk.layered.spacing.nodeNodeBetweenLayers": "56",
  "elk.spacing.nodeNode": "14",
  "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
  "elk.layered.crossingMinimization.forceNodeModelOrder": "false",
  "elk.edgeRouting": "SPLINES",
  "elk.padding": "[top=34,left=14,bottom=14,right=14]",
};

async function layout(mode: string, chapterIds: string[], trunk?: string): Promise<AtlasLayout> {
  const ids = new Set(chapterIds);
  const edges = drawnEdges().filter((e) => ids.has(e.from) && ids.has(e.to));
  // Box tree: subject → its areas (only those holding a chapter here) → chapters. In a trunk mode, other
  // subjects get one flat box each.
  const boxOf = new Map<string, ElkNode>();
  const root: ElkNode = { id: "root", children: [], layoutOptions: { ...OPTIONS, "elk.padding": "[top=10,left=10,bottom=10,right=10]" } };
  const ensure = (boxId: string, parent: ElkNode): ElkNode => {
    let b = boxOf.get(boxId);
    if (!b) { b = { id: `box:${boxId}`, children: [], layoutOptions: { "elk.padding": "[top=34,left=14,bottom=14,right=14]" } }; boxOf.set(boxId, b); parent.children!.push(b); }
    return b;
  };
  // Children keep reading order so ELK's tie-breaks follow the library's order.
  for (const id of [...ids].sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0))) {
    const c = L.chapters.get(id)!;
    const sid = id.split("/")[0];
    let parent = ensure(sid, root);
    if (!trunk || sid === trunk) {
      const chain: string[] = [];
      for (let a = areas.get(c.area); a; a = a.parent ? areas.get(a.parent) : undefined) chain.unshift(a.id);
      for (const a of chain) parent = ensure(a, parent);
    }
    parent.children!.push({ id, ...sizeOf(c.title) });
  }
  root.edges = edges.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] }));
  const out = await elk.layout(root as never) as unknown as ElkNode & { edges: { id: string; sources: string[]; targets: string[]; sections?: { startPoint: { x: number; y: number }; endPoint: { x: number; y: number }; bendPoints?: { x: number; y: number }[] }[]; container?: string }[] };

  // ELK gives each child's position relative to its parent box; make everything absolute.
  const nodes: AtlasNode[] = [], boxes: AtlasBox[] = [];
  const abs = new Map<string, { x: number; y: number }>();
  const walk = (n: ElkNode, ox: number, oy: number, depth: number) => {
    for (const ch of n.children ?? []) {
      const x = ox + (ch.x ?? 0), y = oy + (ch.y ?? 0);
      abs.set(ch.id, { x, y });
      if (ch.id.startsWith("box:")) {
        const bid = ch.id.slice(4);
        const s = subjects.find((x) => x.id === bid);
        const colour = (s ?? subjects.find((x) => x.id === bid.split("/")[0])!).colour;
        boxes.push({ id: bid, title: s?.title ?? areas.get(bid)?.title ?? bid, x, y, w: ch.width!, h: ch.height!, depth, colour, kind: s ? "subject" : "area" });
        walk(ch, x, y, depth + 1);
      } else {
        const c = L.chapters.get(ch.id)!;
        const s = subjects.find((x) => x.id === ch.id.split("/")[0])!;
        nodes.push({ id: ch.id, title: c.title, x, y, w: ch.width!, h: ch.height!, subject: s.id, colour: s.colour, status: c.status, area: c.area });
      }
    }
  };
  walk(out, 0, 0, 0);
  const drawn: AtlasEdge[] = [];
  for (const e of out.edges ?? []) {
    const sec = e.sections?.[0];
    if (!sec) continue;
    const off = e.container && e.container !== "root" ? abs.get(e.container) ?? { x: 0, y: 0 } : { x: 0, y: 0 };
    const pts: [number, number][] = [sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint].map((p) => [Math.round(p.x + off.x), Math.round(p.y + off.y)]);
    const src = edges[Number(e.id.slice(1))];
    drawn.push({ from: src.from, to: src.to, type: src.type, points: pts });
  }
  const title = trunk ? subjects.find((s) => s.id === trunk)!.title : "The whole library";
  return { mode, title, width: Math.ceil(out.width ?? 0), height: Math.ceil(out.height ?? 0), nodes, boxes, edges: drawn };
}

let cache: Promise<AtlasLayout[]> | undefined;
export function atlasLayouts(): Promise<AtlasLayout[]> {
  cache ??= (async () => {
    const all = await layout("all", index.chapters.map((c) => c.id));
    const modes = [all];
    for (const s of liveSubjects()) {
      const own = index.chapters.filter((c) => c.id.startsWith(s.id + "/")).map((c) => c.id);
      const near = new Set(own);
      for (const e of drawnEdges()) {
        if (own.includes(e.to)) near.add(e.from);
        if (own.includes(e.from)) near.add(e.to);
      }
      modes.push(await layout(s.id, [...near], s.id));
    }
    return modes;
  })();
  return cache;
}
