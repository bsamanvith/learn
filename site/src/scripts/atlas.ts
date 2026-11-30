// The Atlas in the browser: progress on the Map, links between areas on hover, the "up next" strip, and
// the chapter sheets (one area, a goal's path, or everything) laid out in prerequisite columns.
// Layout is a plain layered grid: a chapter's column is its longest prerequisite chain within the sheet,
// and each column is ordered to sit near its neighbours (barycentre sweeps). Tiles are HTML, so text is
// always crisp and readable; links are an SVG layer underneath, drawn from where the tiles landed.
import renderMathInElement from "katex/contrib/auto-render";
import { load } from "./progress.ts";

type Ch = { id: string; t: string; a: string; s: string; st: string; m: number; o: number };
type Area = { id: string; t: string; s: string; col: number; n: number; written: number; chapters: string[] };
type Data = { subjects: { id: string; t: string; c: string }[]; areas: Area[]; chapters: Ch[]; edges: [string, string][]; depth: Record<string, number>; cols: number };

const GOAL_KEY = "learn-atlas-goal";
const svgNS = "http://www.w3.org/2000/svg";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const statusLabel: Record<string, string> = { stub: "outline", planned: "planned", draft: "draft", written: "written", reviewed: "reviewed" };
const hours = (m: number) => (m < 90 ? `${m} min` : `about ${Math.round(m / 60)} h`);

export function start() {
  const D: Data = JSON.parse(document.getElementById("atlas-data")!.textContent!);
  const base = document.querySelector<HTMLAnchorElement>(".brand")!.getAttribute("href")!.replace(/\/$/, "");
  const root = document.querySelector<HTMLElement>("[data-atlas]")!;
  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = root) => r.querySelector<T>(s)!;

  const ch = new Map(D.chapters.map((c) => [c.id, c]));
  const area = new Map(D.areas.map((a) => [a.id, a]));
  const subj = new Map(D.subjects.map((s) => [s.id, s]));
  const preds = new Map<string, string[]>(), succs = new Map<string, string[]>();
  for (const [f, t] of D.edges) {
    (preds.get(t) ?? preds.set(t, []).get(t)!).push(f);
    (succs.get(f) ?? succs.set(f, []).get(f)!).push(t);
  }
  const closure = (id: string, dir: "up" | "down") => {
    const out = new Set<string>(), stack = [id], next = dir === "up" ? preds : succs;
    while (stack.length) for (const n of next.get(stack.pop()!) ?? []) if (!out.has(n)) { out.add(n); stack.push(n); }
    return out;
  };
  const colour = (id: string) => subj.get(id.split("/")[0])?.c ?? "#888";

  // ---------- progress ----------
  let read: Record<string, string> = {};
  const done = () => new Set(Object.keys(read).filter((k) => read[k] === "read"));
  const goal = () => { try { const g = localStorage.getItem(GOAL_KEY); return g && ch.has(g) ? g : undefined; } catch { return undefined; } };
  const setGoal = (g?: string) => { try { g ? localStorage.setItem(GOAL_KEY, g) : localStorage.removeItem(GOAL_KEY); } catch {} };

  function paintMap() {
    const d = done();
    // Every bar: read, then written-but-unread, then outline (the track). Same mark for 4 chapters or 400.
    for (const bar of root.querySelectorAll<HTMLElement>("[data-bar]")) {
      const ids = bar.dataset.chapters?.split(" ") ?? area.get(bar.closest<HTMLElement>("[data-area]")!.dataset.area!)!.chapters;
      const n = ids.length, w = +bar.dataset.written!;
      const k = ids.filter((c) => d.has(c)).length;
      (bar.children[0] as HTMLElement).style.width = `${(100 * k) / n}%`;
      (bar.children[1] as HTMLElement).style.width = `${Math.max(0, (100 * (w - k)) / n)}%`;
    }
    for (const card of root.querySelectorAll<HTMLElement>("[data-area]")) {
      const a = area.get(card.dataset.area!)!;
      const k = a.chapters.filter((c) => d.has(c)).length;
      card.querySelector<HTMLElement>("[data-area-meta]")!.textContent = k
        ? `${k} of ${a.n} read${a.written ? ` · ${a.written} written` : ""}`
        : `${a.n} ${a.n === 1 ? "chapter" : "chapters"}${a.written ? ` · ${a.written} written` : ""}`;
      card.title = `${a.t}: ${a.n} chapters, ${a.written} written, ${k} read`;
    }
  }

  // ---------- what to study next ----------
  // Chapters you can start now (every prerequisite read), best first: ones you've started, then written
  // ones, then the ones that unlock the most. With a goal, only chapters on the way to it.
  function upNext() {
    const d = done(), g = goal();
    const scope = g ? new Set([...closure(g, "up"), g]) : undefined;
    const ready = D.chapters.filter((c) => !d.has(c.id) && (!scope || scope.has(c.id)) && (preds.get(c.id) ?? []).every((p) => d.has(p)));
    const unlocks = (id: string) => [...closure(id, "down")].filter((x) => !d.has(x)).length;
    const written = (c: Ch) => (["written", "reviewed"].includes(c.st) ? 1 : 0);
    return ready.map((c) => ({ c, u: unlocks(c.id) }))
      .sort((x, y) => (read[y.c.id] === "started" ? 1 : 0) - (read[x.c.id] === "started" ? 1 : 0) || written(y.c) - written(x.c) || y.u - x.u || x.c.o - y.c.o)
      .slice(0, 4);
  }
  function paintNext() {
    const box = $("[data-next]");
    const d = done(), g = goal(), list = upNext();
    if (!list.length) { box.hidden = true; return; }
    box.hidden = false;
    if (g) {
      const left = [...closure(g, "up"), g].filter((x) => !d.has(x));
      $("[data-next-title]").innerHTML = `Next on your way to <a href="${base}/atlas/?goal=${g}">${esc(ch.get(g)!.t)}</a>`;
      $("[data-next-sub]").innerHTML = `${left.length} chapters to go, ${hours(left.reduce((m, x) => m + ch.get(x)!.m, 0))}. <button type="button" class="linkish" data-clear-goal>Clear goal</button>`;
    } else if (d.size) {
      $("[data-next-title]").textContent = "Up next";
      $("[data-next-sub]").textContent = `You've read ${d.size} of ${D.chapters.length} chapters. These are ready: everything they need is done. Pick a chapter and press "Make it my goal" to aim somewhere.`;
    } else {
      $("[data-next-title]").textContent = "Start here";
      $("[data-next-sub]").textContent = "These need nothing first, and open up the most of the library. Pick any chapter and press \"Make it my goal\" to get a path to it.";
    }
    $("[data-next-list]").innerHTML = list.map(({ c, u }) => {
      const why = read[c.id] === "started" ? "you started this" : u ? `unlocks ${u} chapter${u === 1 ? "" : "s"}` : g === c.id ? "your goal" : "a dead end for now";
      return `<li><a class="next-card" data-n="${list.findIndex((x) => x.c.id === c.id) + 1}" href="${base}/${c.id}/" data-chapter="${c.id}" style="--c:${colour(c.id)}">
        <span class="next-area mono">${esc(area.get(c.a)?.t ?? c.a)}</span><b>${esc(c.t)}</b>
        <span class="next-why">${why} · ${c.m} min${c.st === "stub" ? " · outline only" : ""}</span></a></li>`;
    }).join("");
    $("[data-clear-goal]", box)?.addEventListener("click", () => { setGoal(); paintNext(); paintBadges(); });
    paintBadges();
  }
  function paintBadges() {
    const next = upNext();
    for (const card of root.querySelectorAll<HTMLElement>("[data-area]")) {
      const b = card.querySelector<HTMLElement>("[data-area-next]")!;
      const here = next.filter((x) => x.c.a === card.dataset.area);
      b.hidden = !here.length;
      b.textContent = here.length ? `▸ next: ${here.map((x) => x.c.t).join("; ")}` : "";
    }
    // Each lane's header names where its next chapters are, so a folded lane still says what's next.
    for (const lane of root.querySelectorAll<HTMLElement>("[data-lane]")) {
      const b = lane.querySelector<HTMLElement>("[data-lane-next]")!;
      const here = [...new Set(next.filter((x) => x.c.s === lane.dataset.lane).map((x) => area.get(x.c.a)?.t ?? x.c.a))];
      b.hidden = !here.length;
      b.textContent = here.length ? `▸ next up in ${here.join(", ")}` : "";
    }
  }

  // ---------- Map: links between areas, on hover ----------
  const areaOf = (id: string) => ch.get(id)!.a;
  const areaLinks = new Map<string, Map<string, number>>(); // from area -> to area -> count
  for (const [f, t] of D.edges) {
    const a = areaOf(f), b = areaOf(t);
    if (a === b) continue;
    const m = areaLinks.get(a) ?? areaLinks.set(a, new Map()).get(a)!;
    m.set(b, (m.get(b) ?? 0) + 1);
  }
  const map = $("[data-view=map]");
  const linkSvg = $<SVGSVGElement>("[data-map-links]");
  function showLinks(id?: string) {
    linkSvg.replaceChildren();
    map.classList.toggle("has-focus", !!id);
    for (const c of map.querySelectorAll<HTMLElement>("[data-area]")) c.classList.remove("on", "from", "to");
    if (map.hidden || matchMedia("(max-width: 720px)").matches) return;
    const box = map.getBoundingClientRect();
    // Cards in a folded lane have no box; their links are left out.
    const rects = new Map<string, DOMRect>();
    for (const card of map.querySelectorAll<HTMLElement>("details[open] [data-area]:not([hidden])")) {
      rects.set(card.dataset.area!, card.getBoundingClientRect());
    }
    const rect = (a: string) => rects.get(a);
    // Fan each card's links out along its edge so they don't merge into one trunk.
    const slots = new Map<string, number>();
    const slot = (card: string, side: string, total: number) => {
      const k = `${card}|${side}`, i = slots.get(k) ?? 0;
      slots.set(k, i + 1);
      return (i + 1) / (total + 1);
    };
    const count = new Map<string, number>();
    const plan: [string, string, number, "from" | "to" | "base"][] = [];
    const draw = (from: string, to: string, n: number, kind: "from" | "to" | "base") => { plan.push([from, to, n, kind]); };
    const flush = () => {
      for (const [f, t] of plan) {
        if (!rect(f) || !rect(t)) continue;
        const right = (rect(t)!.left + rect(t)!.right) / 2 >= (rect(f)!.left + rect(f)!.right) / 2;
        count.set(`${f}|${right ? "r" : "l"}`, (count.get(`${f}|${right ? "r" : "l"}`) ?? 0) + 1);
        count.set(`${t}|${right ? "l" : "r"}`, (count.get(`${t}|${right ? "l" : "r"}`) ?? 0) + 1);
      }
      for (const [from, to, n, kind] of plan) {
        const r1 = rect(from), r2 = rect(to);
        if (!r1 || !r2) continue;
        const right = r2.left + r2.width / 2 >= r1.left + r1.width / 2;
        const s1 = right ? "r" : "l", s2 = right ? "l" : "r";
        const x1 = (right ? r1.right : r1.left) - box.left, y1 = r1.top + r1.height * slot(from, s1, count.get(`${from}|${s1}`)!) - box.top;
        const x2 = (right ? r2.left : r2.right) - box.left, y2 = r2.top + r2.height * slot(to, s2, count.get(`${to}|${s2}`)!) - box.top;
        const dx = Math.max(16, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
        const p = document.createElementNS(svgNS, "path");
        p.setAttribute("d", `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`);
        p.setAttribute("class", `mlink ${kind}`);
        p.style.strokeWidth = String(kind === "base" ? 0.8 + Math.sqrt(n) * 0.6 : 1.5 + Math.sqrt(n) * 1.2);
        linkSvg.append(p);
        if (kind === "base") continue;
        const t = document.createElementNS(svgNS, "g");
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        t.innerHTML = `<circle cx="${mx}" cy="${my}" r="10" class="mlink-badge ${kind}"/><text x="${mx}" y="${my + 4}" text-anchor="middle" class="mlink-n">${n}</text>`;
        linkSvg.append(t);
        map.querySelector(`[data-area="${CSS.escape(kind === "from" ? from : to)}"]`)?.classList.add(kind);
      }
    };
    if (!id) {
      // The quiet backbone: links between areas of the same subject. Links across subjects would cross
      // every lane, so they show only when you point at an area.
      for (const [a, m] of areaLinks) for (const [b, n] of m) if (a.split("/")[0] === b.split("/")[0] && area.get(b)!.col - area.get(a)!.col === 1) draw(a, b, n, "base");
      return flush();
    }
    for (const [a, m] of areaLinks) if (m.has(id)) draw(a, id, m.get(id)!, "from");
    for (const [b, n] of areaLinks.get(id) ?? []) draw(id, b, n, "to");
    flush();
    map.querySelector(`[data-area="${CSS.escape(id)}"]`)?.classList.add("on");
  }
  linkSvg.setAttribute("width", "100%");
  for (const lane of root.querySelectorAll<HTMLDetailsElement>("details[data-lane]")) lane.addEventListener("toggle", () => showLinks());
  requestAnimationFrame(() => showLinks());
  document.fonts?.ready.then(() => showLinks());
  for (const c of map.querySelectorAll<HTMLElement>("[data-area]")) {
    c.addEventListener("mouseenter", () => showLinks(c.dataset.area));
    c.addEventListener("focus", () => showLinks(c.dataset.area));
    c.addEventListener("mouseleave", () => showLinks());
    c.addEventListener("blur", () => showLinks());
    c.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go({ area: c.dataset.area! }); });
  }

  // ---------- sheets ----------
  type Sheet = { ids: string[]; ports: boolean; edges: "all" | "focus"; select?: string; goal?: string; kind: "area" | "path" | "all" };
  // Steps (rows) by the longest chain inside the sheet: a chapter's step is one more than its latest
  // prerequisite's. Within a step, chapters sit under the ones they need (barycentre sweeps), grouped by subject.
  function layout(ids: string[]) {
    const S = new Set(ids);
    const p = (id: string) => (preds.get(id) ?? []).filter((x) => S.has(x));
    const s = (id: string) => (succs.get(id) ?? []).filter((x) => S.has(x));
    const step = new Map<string, number>();
    const c = (id: string): number => step.get(id) ?? (step.set(id, Math.max(-1, ...p(id).map(c)) + 1), step.get(id)!);
    ids.forEach(c);
    const n = Math.max(0, ...step.values()) + 1;
    const rows: string[][] = Array.from({ length: n }, () => []);
    for (const id of [...ids].sort((a, b) => ch.get(a)!.o - ch.get(b)!.o)) rows[step.get(id)!].push(id);
    const subjOrder = new Map(D.subjects.map((x, i) => [x.id, i]));
    const pos = new Map<string, number>();
    const index = (r: string[]) => r.forEach((id, i) => pos.set(id, (i + 0.5) / r.length));
    rows.forEach(index);
    const sweep = (r: string[], nb: (id: string) => string[]) => {
      const key = new Map(r.map((id) => { const k = nb(id); return [id, k.length ? k.reduce((t, x) => t + pos.get(x)!, 0) / k.length : pos.get(id)!]; }));
      r.sort((a, b) => key.get(a)! - key.get(b)!);
      index(r);
    };
    for (let i = 0; i < 2; i++) {
      for (let k = 1; k < n; k++) sweep(rows[k], p);
      for (let k = n - 2; k >= 0; k--) sweep(rows[k], s);
    }
    return { rows, step };
  }

  const sheetEl = $("[data-sheet]");
  const portsIn = $("[data-ports-in]"), portsOut = $("[data-ports-out]");
  for (const p of [portsIn, portsOut]) p.addEventListener("click", (e) => {
    const g = (e.target as Element).closest<HTMLAnchorElement>("[data-go-area]");
    if (!g || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    goTo({ area: g.dataset.goArea!, focus: g.dataset.goFocus });
  });
  let current: Sheet | undefined;
  const legendHtml = $("[data-legend]").innerHTML;
  function tile(id: string, inView: Set<string>, step: Map<string, number>, sh: Sheet) {
    const c = ch.get(id)!, st = read[id] ?? "new", goalId = sh.goal;
    const needs = (preds.get(id) ?? []).filter((x) => inView.has(x)).map((x) => ch.get(x)!.t);
    const ready = (sh.kind !== "all" || done().size > 0) && st !== "read" && (preds.get(id) ?? []).every((x) => read[x] === "read");
    return `<a class="tile${id === goalId ? " goal" : ""}" href="${base}/${id}/" data-id="${id}" data-state="${st}" data-status="${c.st}"${ready ? " data-ready" : ""} style="--c:${colour(id)}">
      <span class="tile-dot" aria-hidden="true"></span><b>${esc(c.t)}</b>
      ${id === goalId ? `<span class="tile-goal">★ Your goal</span>` : ""}
      <span class="tile-meta mono">${c.m} min · ${statusLabel[c.st] ?? c.st}${ready ? ` · <span class="tile-ready">ready</span>` : ""}</span>
      ${needs.length ? `<span class="tile-needs">after ${needs.map(esc).join(", ")}</span>` : ""}
</a>`;
  }
  function renderSheet(sh: Sheet) {
    current = sh;
    const inView = new Set(sh.ids);
    const { rows, step } = layout(sh.ids);
    stepOf = step;
    sheetEl.classList.toggle("is-index", sh.kind === "all");
    $("[data-legend]").innerHTML = sh.kind === "all"
      ? `<span class="lgi"><span class="lg lg-read"></span> read</span> <span class="lgi"><span class="lg lg-started"></span> started</span> <span class="lgi"><span class="lg lg-new"></span> not yet</span> <span class="lgi"><span class="lg-stub">grey text:</span> outline only</span> <span class="lgi">Pick a chapter to light up what it needs (orange) and what it unlocks.</span>`
      : legendHtml;
    if (sh.kind === "all") { renderIndex(rows, sh); return; }
    const sorted = rows;
    sheetEl.innerHTML = sorted.map((r, i) => {
      const mins = r.reduce((m, x) => m + ch.get(x)!.m, 0);
      const name = i === 0 ? (sh.kind === "path" ? "Start" : "Step 1") : `Step ${i + 1}`;
      const note = i === 0 ? (sh.kind === "all" ? "needs no other chapter" : sh.kind === "area" ? "needs nothing in this area" : "ready now, or once their outside needs are done") : "";
      return `<section class="step${r.length > 3 ? " wide" : ""}"><h3 class="step-head"><b>${name}</b> <span class="mono muted">${r.length} · ${hours(mins)}${note ? ` · ${note}` : ""}</span></h3>
        <div class="step-row">${r.map((id) => tile(id, inView, step, sh)).join("")}</div></section>`;
    }).join("") + `<svg class="sheet-links" data-sheet-links aria-hidden="true"></svg>`;
    if (sh.ports) {
      // What this area needs from elsewhere (above) and what elsewhere builds on it (below), grouped by area.
      const group = (ids: string[]) => {
        const by = new Map<string, string[]>();
        for (const id of ids) (by.get(areaOf(id)) ?? by.set(areaOf(id), []).get(areaOf(id))!).push(id);
        return [...by].sort((a, b) => b[1].length - a[1].length).map(([a, xs]) =>
          `<div class="port-group" style="--c:${colour(a)}"><h4><a href="${base}/atlas/?area=${a}" data-go-area="${a}">${esc(area.get(a)?.t ?? a)}</a></h4>${xs.map((x) =>
            `<a class="port-chip" href="${base}/atlas/?area=${areaOf(x)}&amp;focus=${x}" data-go-area="${areaOf(x)}" data-go-focus="${x}" data-state="${read[x] ?? "new"}"><span class="tile-dot"></span>${esc(ch.get(x)!.t)}</a>`).join("")}</div>`).join("");
      };
      const ins = [...new Set(sh.ids.flatMap((id) => preds.get(id) ?? []))].filter((x) => !inView.has(x));
      const outs = [...new Set(sh.ids.flatMap((id) => succs.get(id) ?? []))].filter((x) => !inView.has(x));
      const outAreas = new Set(outs.map(areaOf));
      const inAreas = [...new Set(ins.map(areaOf))];
      const inSummary = `Needs ${ins.length} chapter${ins.length === 1 ? "" : "s"} from ${inAreas.length} other area${inAreas.length === 1 ? "" : "s"}`;
      // A short list stays open; a long one folds to one line so step 1 stays near the top.
      portsIn.innerHTML = !ins.length
        ? `<h3 class="ports-title">Needs from other areas</h3><p class="muted">Nothing: this area is a starting point.</p>`
        : `<details${ins.length <= 8 ? " open" : ""}><summary class="ports-title">${inSummary}<span class="ports-names">: ${inAreas.slice(0, 4).map((a) => esc(area.get(a)?.t ?? a)).join(", ")}${inAreas.length > 4 ? ` +${inAreas.length - 4}` : ""}</span></summary><div class="ports-groups">${group(ins)}</div></details>`;
      portsOut.innerHTML = outs.length
        ? `<details><summary class="ports-title">Leads to ${outs.length} chapter${outs.length === 1 ? "" : "s"} in ${outAreas.size} other area${outAreas.size === 1 ? "" : "s"}</summary><div class="ports-groups">${group(outs)}</div></details>`
        : `<h3 class="ports-title">Leads to</h3><p class="muted">Nothing outside this area yet.</p>`;
    }
    portsIn.hidden = portsOut.hidden = !sh.ports;
    requestAnimationFrame(() => { drawSheetLinks(); if (sh.select) select(sh.select, true); });
  }
  // Every chapter as a compact index, one subject at a time: steps down the side, and inside each step the
  // chapters grouped by area, flowing into as many columns as fit. A wall of tiles stops working past a few
  // hundred chapters; this stays scannable at thousands because a cell is one area's chapters at one step.
  let onlySubject: string | undefined;
  let onlyArea = "";
  let updateStep: (() => void) | undefined;
  let frame = 0;
  function scheduleStep() {
    if (!updateStep || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; updateStep?.(); });
  }
  addEventListener("scroll", scheduleStep, { passive: true });
  addEventListener("resize", scheduleStep);
  function renderIndex(rows: string[][], sh: Sheet) {
    const sid = onlySubject && subj.has(onlySubject) ? onlySubject : D.subjects[0].id;
    const x = subj.get(sid)!;
    const count = (s: string) => D.chapters.filter((c) => c.s === s).length;
    const chips = `<div class="ix-filter" role="group" aria-label="Subject">${D.subjects.map((y) =>
      `<button type="button" data-only="${y.id}" aria-pressed="${sid === y.id}" style="--c:${y.c}"><i></i>${esc(y.t)} <span class="mono">${count(y.id)}</span></button>`).join("")}</div>`;
    const ownAreas = D.areas.filter((a) => a.s === sid).sort((a, b) => a.t.localeCompare(b.t));
    const filter = `<label class="ix-area-filter">Area <select data-area-filter><option value="">All areas</option>${ownAreas.map((a) => `<option value="${a.id}"${a.id === onlyArea ? " selected" : ""}>${esc(a.t)}</option>`).join("")}</select></label>`;
    const steps = rows.map((r, i) => ({ i, ids: r.filter((id) => ch.get(id)!.s === sid && (!onlyArea || areaOf(id) === onlyArea)) })).filter((r) => r.ids.length);
    const jump = `<nav class="ix-jump" aria-label="Jump to step"><span class="muted">Step</span>${steps.map((r) => `<a href="#ix-step-${r.i + 1}">${r.i + 1}</a>`).join("")}</nav>`;
    // Phones fold each step to one line ("Step 3 · 22 chapters · Geometry, Linear algebra +6") and open only
    // the first step that still has unread chapters, so a subject of hundreds of chapters is a short list.
    const phone = matchMedia("(max-width: 720px)").matches;
    const firstOpen = sh.select ? steps.find((r) => r.ids.includes(sh.select!))?.i : steps.find((r) => r.ids.some((id) => read[id] !== "read"))?.i;
    let html = `<div class="index${onlyArea ? " filtered-area" : ""}" style="--c:${x.c}">`;
    for (const r of steps) {
      const by = new Map<string, string[]>();
      for (const id of r.ids) { const a = ch.get(id)!.a; (by.get(a) ?? by.set(a, []).get(a)!).push(id); }
      const groups = [...by].sort((p, q) => (area.get(p[0])?.col ?? 0) - (area.get(q[0])?.col ?? 0) || p[0].localeCompare(q[0]));
      const body = `<div class="ix-cell">${groups.map(([a, ids]) =>
        `<div class="ix-group"><a class="ix-area" href="${base}/atlas/?area=${a}" data-go-area="${a}">${esc(area.get(a)?.t ?? a)}</a>${ids.map((id) => {
          const c = ch.get(id)!;
          return `<a class="tile ix-ch" href="${base}/${id}/" data-id="${id}" data-state="${read[id] ?? "new"}" data-status="${c.st}" style="--c:${x.c}" title="${c.m} min · ${statusLabel[c.st] ?? c.st}"><span class="tile-dot" aria-hidden="true"></span>${esc(c.t)}</a>`;
        }).join("")}</div>`).join("")}</div>`;
      if (phone) {
        const names = groups.map(([a]) => esc(area.get(a)?.t ?? a));
        html += `<details class="ix-fold" id="ix-step-${r.i + 1}"${r.i === firstOpen ? " open" : ""}><summary><b>Step ${r.i + 1}</b> <span class="mono muted">${r.ids.length} chapter${r.ids.length === 1 ? "" : "s"}${(() => { const k = r.ids.filter((id) => read[id] === "read").length; return k ? ` · ${k} read` : ""; })()}</span><span class="ix-fold-areas">${names.slice(0, 2).join(", ")}${names.length > 2 ? ` +${names.length - 2}` : ""}</span></summary>${body}</details>`;
      } else html += `<section class="ix-row" id="ix-step-${r.i + 1}"><h3 class="ix-step"><b>${r.i + 1}</b><span class="mono muted">${r.ids.length}</span></h3>${body}</section>`;
    }
    sheetEl.innerHTML = chips + filter + `<div class="ix-sub"><h3 class="ix-title" style="--c:${x.c}">${esc(onlyArea ? area.get(onlyArea)!.t : x.t)} <span class="mono muted">${steps.reduce((n, r) => n + r.ids.length, 0)} chapters in ${steps.length} steps</span></h3>${jump}</div>` + html + `</div>`;
    sheetEl.querySelectorAll<HTMLButtonElement>("[data-only]").forEach((b) => b.addEventListener("click", () => {
      onlySubject = b.dataset.only;
      onlyArea = "";
      panel.hidden = true;
      unselect();
      renderIndex(rows, { ...sh, select: undefined });
      sheetEl.querySelector<HTMLButtonElement>('[data-only][aria-pressed="true"]')?.focus({ preventScroll: true });
    }));
    const filterEl = $<HTMLSelectElement>("[data-area-filter]", sheetEl);
    filterEl.addEventListener("change", () => {
      onlyArea = filterEl.value;
      panel.hidden = true;
      unselect();
      renderIndex(rows, { ...sh, select: undefined });
      $<HTMLSelectElement>("[data-area-filter]", sheetEl).focus({ preventScroll: true });
    });
    const bar = $(".ix-sub", sheetEl);
    const links = [...sheetEl.querySelectorAll<HTMLAnchorElement>(".ix-jump a")];
    const sections = [...sheetEl.querySelectorAll<HTMLElement>(".index > [id]")];
    let active: HTMLAnchorElement | undefined;
    updateStep = () => {
      const edge = bar.getBoundingClientRect().bottom + 17;
      let i = 0;
      while (i + 1 < sections.length && sections[i + 1].getBoundingClientRect().top <= edge) i++;
      const link = links[i];
      if (link !== active) {
        active?.removeAttribute("aria-current");
        link?.setAttribute("aria-current", "step");
        active = link;
      }
      sheetEl.style.setProperty("--jump-height", `${bar.offsetHeight}px`);
    };
    scheduleStep();
    // Jumping to a folded step opens it.
    sheetEl.querySelectorAll<HTMLAnchorElement>(".ix-jump a").forEach((j) => j.addEventListener("click", () => {
      const t = sheetEl.querySelector<HTMLDetailsElement>(j.getAttribute("href")!);
      if (t instanceof HTMLDetailsElement) t.open = true;
    }));
    sheetEl.querySelectorAll<HTMLAnchorElement>("[data-go-area]").forEach((g) => g.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      goTo({ area: g.dataset.goArea! });
    }));
    portsIn.hidden = portsOut.hidden = true;
    if (sh.select) requestAnimationFrame(() => select(sh.select!, true));
  }

  let focusId: string | undefined;
  let stepOf = new Map<string, number>();
  function drawSheetLinks() {
    const svg = sheetEl.querySelector<SVGSVGElement>("[data-sheet-links]");
    if (!svg || !current) return;
    svg.replaceChildren();
    if (current.kind === "all") return;
    if (matchMedia("(max-width: 720px)").matches) return;
    const tileOf = (id: string) => sheetEl.querySelector<HTMLElement>(`.tile[data-id="${CSS.escape(id)}"]`);
    const up = focusId ? closure(focusId, "up") : undefined, down = focusId ? closure(focusId, "down") : undefined;
    // Decide which links to draw: only short ones, between neighbouring rows or neighbouring tiles in a row.
    // The rest are written on the tile ("also needs …") so no line ever crosses the page.
    const draw: [string, string, string][] = [];
    const notes = new Map<string, string[]>();
    for (const [f, t] of D.edges) {
      const A = tileOf(f), B = tileOf(t);
      if (!A || !B) continue;
      let kind = "";
      if (focusId) {
        if ((up!.has(f) || f === focusId) && (up!.has(t) || t === focusId)) kind = "before";
        else if ((down!.has(t) || t === focusId) && (down!.has(f) || f === focusId)) kind = "after";
      }
      if (current.edges === "focus" && !kind) continue;
      const a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
      const stepTop = B.closest(".step")!.getBoundingClientRect().top;
      // Short means: the next row down and roughly above/below each other, or the neighbouring tile in a row.
      const near = b.top >= a.bottom - 2
        ? stepTop - a.bottom < 60 && Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) < a.width * 1.6
        : b.left - a.right >= 0 && b.left - a.right < 80;
      if (near || kind) draw.push([f, t, kind]);
      else (notes.get(t) ?? notes.set(t, []).get(t)!).push(f);
    }
    for (const el of sheetEl.querySelectorAll<HTMLElement>(".tile-far")) el.remove();
    const drawnInto = new Set(draw.map(([, t]) => t));
    for (const [t, fs] of notes) {
      const span = document.createElement("span");
      span.className = "tile-far";
      // One line at most: the first need by name, the rest as a count (all of them in the tooltip).
      const named = (x: string) => `${ch.get(x)!.t} (step ${(stepOf.get(x) ?? 0) + 1})`;
      span.textContent = `${drawnInto.has(t) ? "also needs" : "needs"} ${named(fs[0])}${fs.length > 1 ? ` + ${fs.length - 1} more` : ""}`;
      span.title = fs.map(named).join("\n");
      tileOf(t)!.append(span);
    }
    const box = sheetEl.getBoundingClientRect();
    svg.setAttribute("width", String(sheetEl.clientWidth));
    svg.setAttribute("height", String(sheetEl.scrollHeight));
    for (const [f, t, kind] of draw) {
      const a = tileOf(f)!.getBoundingClientRect(), b = tileOf(t)!.getBoundingClientRect();
      const p = document.createElementNS(svgNS, "path");
      if (b.top >= a.bottom - 2) {
        const x1 = a.left + a.width / 2 - box.left, y1 = a.bottom - box.top, x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top;
        const dy = Math.max(18, (y2 - y1) / 2);
        p.setAttribute("d", `M${x1} ${y1} C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}`);
      } else {
        // Neighbouring tiles in a row: right edge to left edge.
        const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
        const dx = Math.max(14, (x2 - x1) / 2);
        p.setAttribute("d", `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`);
      }
      p.setAttribute("class", `slink ${kind}`);
      svg.append(p);
    }
  }
  function select(id: string, scroll = false) {
    focusId = id;
    const up = closure(id, "up"), down = closure(id, "down");
    sheetEl.classList.add("has-focus");
    for (const t of sheetEl.querySelectorAll<HTMLElement>(".tile")) {
      const k = t.dataset.id!;
      t.classList.toggle("on", k === id);
      t.classList.toggle("before", up.has(k));
      t.classList.toggle("after", down.has(k));
    }
    drawSheetLinks();
    const t = sheetEl.querySelector<HTMLElement>(`.tile[data-id="${CSS.escape(id)}"]`);
    if (scroll && t) t.scrollIntoView({ block: "center", behavior: "smooth" });
    openPanel(id);
  }
  function unselect() {
    focusId = undefined;
    sheetEl.classList.remove("has-focus");
    sheetEl.querySelectorAll(".on, .before, .after").forEach((x) => x.classList.remove("on", "before", "after"));
    drawSheetLinks();
  }
  sheetEl.addEventListener("click", (e) => {
    const go = (e.target as Element).closest<HTMLAnchorElement>("[data-go-area]");
    if (go && !(e.metaKey || e.ctrlKey)) { e.preventDefault(); return void goTo({ area: go.dataset.goArea!, focus: go.dataset.goFocus }); }
    const t = (e.target as Element).closest<HTMLAnchorElement>(".tile");
    if (!t || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (focusId === t.dataset.id) { panel.hidden = true; unselect(); } else select(t.dataset.id!);
  });
  addEventListener("resize", () => { drawSheetLinks(); showLinks(); });

  // ---------- side panel ----------
  const panel = $("[data-panel]");
  const q = <T extends Element = HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  async function openPanel(id: string) {
    const c = ch.get(id)!;
    panel.hidden = false;
    q("[data-p-title]").textContent = c.t;
    q("[data-p-area]").textContent = `${subj.get(c.s)?.t} · ${area.get(c.a)?.t ?? c.a}`;
    q<HTMLAnchorElement>("[data-p-open]").href = `${base}/${id}/`;
    q<HTMLAnchorElement>("[data-p-path]").href = `${base}/atlas/?goal=${id}`;
    q<HTMLButtonElement>("[data-p-goal]").textContent = goal() === id ? "✓ Your goal" : "Make it my goal";
    q("[data-p-idea]").textContent = "";
    q("[data-p-topics]").innerHTML = "";
    q("[data-p-needs]").innerHTML = "";
    q("[data-p-meta]").textContent = `${c.m} min · ${statusLabel[c.st] ?? c.st}${read[id] ? ` · ${read[id] === "read" ? "✓ read" : "started"}` : ""}`;
    try {
      const d = await (await fetch(`${base}/graph/chapters/${id}.json`)).json();
      if (focusId !== id && current) return;
      q("[data-p-idea]").textContent = d.idea;
      q("[data-p-topics]").innerHTML = d.topics.map((t: { anchor: string; title: string }) => `<li><a href="${base}/${id}/#topic-${t.anchor}">${esc(t.title)}</a></li>`).join("");
      const needs = d.edges.in.filter((e: { type: string }) => e.type === "requires");
      q("[data-p-needs-h]").hidden = !needs.length;
      q("[data-p-needs]").innerHTML = needs.map((e: { from: string; why: string }) => {
        const f = e.from.split("#")[0];
        return `<li><a href="${base}/atlas/?area=${ch.get(f)?.a}&amp;focus=${f}" data-pfocus="${f}">${esc(ch.get(f)?.t ?? f)}</a>: ${esc(e.why)}</li>`;
      }).join("");
      renderMathInElement(panel, { delimiters: [{ left: "$", right: "$", display: false }], throwOnError: false, strict: "ignore" });
    } catch { q("[data-p-idea]").textContent = "Couldn't load this chapter's details."; }
  }
  q("[data-close]").addEventListener("click", () => { panel.hidden = true; unselect(); });
  q("[data-p-goal]").addEventListener("click", () => {
    const id = focusId; if (!id) return;
    setGoal(goal() === id ? undefined : id);
    q<HTMLButtonElement>("[data-p-goal]").textContent = goal() === id ? "✓ Your goal" : "Make it my goal";
    paintNext();
  });
  q("[data-p-path]").addEventListener("click", (e) => { if (!focusId) return; e.preventDefault(); goTo({ goal: focusId }); });
  panel.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("[data-pfocus]");
    if (!a) return;
    e.preventDefault();
    const f = a.dataset.pfocus!;
    if (current && sheetEl.querySelector(`.tile[data-id="${CSS.escape(f)}"]`)) select(f, true); else goTo({ area: ch.get(f)!.a, focus: f });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; unselect(); } });

  // ---------- routing: ?area=, ?goal=, ?view=all, ?focus= ----------
  type Route = { area?: string; goal?: string; view?: string; focus?: string };
  const intro = { title: $("[data-title]").textContent!, sub: $("[data-sub]").innerHTML };
  let displayedSearch: string;
  function show(r: Route) {
    displayedSearch = location.search;
    updateStep = undefined;
    // Old links: ?focus=<area> or ?focus=<chapter> with nothing else.
    if (r.focus && !r.area && !r.goal && r.view !== "all") {
      if (area.has(r.focus)) r = { area: r.focus };
      else if (ch.has(r.focus)) r = { area: ch.get(r.focus)!.a, focus: r.focus };
      else if (subj.has(r.focus)) r = {};
    }
    panel.hidden = true; focusId = undefined;
    const isMap = !r.area && !r.goal && r.view !== "all";
    $("[data-view=map]").hidden = !isMap;
    $("[data-view=sheet]").hidden = isMap;
    $("[data-next]").classList.toggle("off", !isMap);
    root.classList.toggle("view-all", r.view === "all" && !r.area && !r.goal);
    const nav = (k: string) => root.querySelectorAll<HTMLAnchorElement>("[data-nav]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.nav === k));
    const pathNav = $<HTMLAnchorElement>("[data-nav=path]");
    pathNav.hidden = !r.goal;
    if (isMap) {
      $("[data-title]").textContent = intro.title; $("[data-sub]").innerHTML = intro.sub; nav("map");
      document.title = "Atlas · learn";
      return;
    }
    const sub = $("[data-sub]"), crumb = $("[data-sheet-crumb]");
    if (r.area && area.has(r.area)) {
      const a = area.get(r.area)!;
      $("[data-title]").textContent = a.t;
      const mins = a.chapters.reduce((m, x) => m + ch.get(x)!.m, 0);
      sub.innerHTML = `${a.n} chapters, ${hours(mins)}. Read top to bottom: each step needs only the steps above it, plus what's listed under <i>Needs from other areas</i>. <a href="${base}/${a.id}/">The shelf as a list →</a>`;
      crumb.textContent = `· ${subj.get(a.s)?.t}`;
      nav("");
      document.title = `${a.t} · Atlas · learn`;
      renderSheet({ kind: "area", ids: a.chapters, ports: true, edges: "all", select: r.focus && a.chapters.includes(r.focus) ? r.focus : undefined });
    } else if (r.goal && ch.has(r.goal)) {
      const g = ch.get(r.goal)!, d = done();
      const all = [...closure(r.goal, "up")];
      const ids = [...all.filter((x) => !d.has(x)), r.goal];
      const mins = ids.reduce((m, x) => m + ch.get(x)!.m, 0);
      $("[data-title]").textContent = `The path to ${g.t}`;
      sub.innerHTML = `${ids.length} chapter${ids.length === 1 ? "" : "s"} to go, ${hours(mins)}${all.length - ids.length + 1 > 0 && d.size ? `, ${all.length - (ids.length - 1)} already read and left out` : ""}. Work top to bottom: each step needs only the steps above it. ${goal() === r.goal ? `<span class="goal-flag">★ Your goal</span>` : `<button type="button" class="linkish" data-make-goal>Make it my goal</button>`}`;
      $("[data-make-goal]")?.addEventListener("click", (e) => { setGoal(r.goal); (e.target as HTMLElement).outerHTML = `<span class="goal-flag">★ Your goal</span>`; paintNext(); });
      crumb.textContent = "";
      pathNav.href = `${base}/atlas/?goal=${r.goal}`;
      nav("path");
      document.title = `Path to ${g.t} · Atlas · learn`;
      renderSheet({ kind: "path", ids, ports: false, edges: "all", select: r.focus, goal: r.goal });
    } else {
      $("[data-title]").textContent = "All chapters";
      const readyN = D.chapters.filter((c) => read[c.id] !== "read" && (preds.get(c.id) ?? []).every((x) => read[x] === "read")).length;
      sub.textContent = `Every chapter, one subject at a time, by step: a chapter sits one step below the latest chapter it needs, so step 1 needs nothing. ${readyN} chapters are ready to start now. Pick one to light up what it needs and unlocks.`;
      crumb.textContent = "";
      nav("all");
      document.title = "All chapters · Atlas · learn";
      if (r.focus && ch.has(r.focus)) { onlySubject = ch.get(r.focus)!.s; onlyArea = ""; }
      else onlySubject ??= upNext()[0]?.c.s ?? D.subjects[0].id;
      renderSheet({ kind: "all", ids: D.chapters.map((c) => c.id), ports: false, edges: "focus", select: r.focus });
    }
  }
  const routeOf = (): Route => Object.fromEntries(new URLSearchParams(location.search)) as Route;
  function goTo(r: Route) {
    const p = new URLSearchParams(Object.entries(r).filter(([, v]) => v) as [string, string][]);
    history.pushState(null, "", `${base}/atlas/${p.size ? `?${p}` : ""}`);
    show(r);
    root.scrollIntoView({ block: "start" });
  }
  const go = goTo;
  addEventListener("popstate", () => {
    if (location.search !== displayedSearch) show(routeOf());
    const target = document.getElementById(location.hash.slice(1));
    if (target instanceof HTMLDetailsElement && target.classList.contains("ix-fold")) target.open = true;
  });
  root.querySelectorAll<HTMLAnchorElement>("[data-nav]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    goTo(a.dataset.nav === "all" ? { view: "all" } : a.dataset.nav === "path" ? { goal: new URLSearchParams(new URL(a.href, location.href).search).get("goal") ?? undefined } : {});
  }));
  $("[data-back]").addEventListener("click", (e) => { e.preventDefault(); goTo({}); });

  const find = $<HTMLInputElement>("[data-find]");
  find.addEventListener("change", () => {
    const opt = [...root.querySelectorAll<HTMLOptionElement>("#atlas-chapters option")].find((o) => o.value === find.value);
    if (!opt) return;
    find.value = "";
    if (opt.dataset.kind === "area") goTo({ area: opt.dataset.id });
    else goTo({ area: ch.get(opt.dataset.id!)!.a, focus: opt.dataset.id });
  });

  // ---------- start ----------
  read = load().read;
  paintMap();
  paintNext();
  for (const lane of map.querySelectorAll<HTMLDetailsElement>("details[data-lane]")) {
    const pager = lane.querySelector<HTMLElement>("[data-lane-pages]");
    if (!pager) continue;
    const cards = [...lane.querySelectorAll<HTMLElement>("[data-area]")];
    const last = Number(cards.at(-1)!.dataset.page);
    const prev = $<HTMLButtonElement>("[data-prev]", pager);
    const next = $<HTMLButtonElement>("[data-next-page]", pager);
    let page = 0;
    const display = (n: number) => {
      page = n;
      for (const c of cards) c.hidden = Number(c.dataset.page) !== page;
      const first = cards.findIndex((c) => !c.hidden) + 1;
      const end = first + cards.filter((c) => !c.hidden).length - 1;
      $("[data-range]", pager).textContent = `Areas ${first}–${end} of ${cards.length}`;
      prev.disabled = page === 0;
      next.disabled = page === last;
      showLinks();
    };
    prev.addEventListener("click", () => display(page - 1));
    next.addEventListener("click", () => display(page + 1));
    pager.hidden = false;
    display(0);
  }
  show(routeOf());
  document.addEventListener("learn:progress", () => { read = load().read; paintMap(); paintNext(); });
}
