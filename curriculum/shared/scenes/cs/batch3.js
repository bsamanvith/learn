// Tour and playground figures for CS core, batch 3: graph search, dynamic programming, divide and
// conquer, greedy algorithms and minimum spanning trees. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, C, alpha, fit, label, dot, knobs, wire } = L;
  const narrowOf = cv => cv.clientWidth < 600;
  function rrect(k, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function cell(k, x, y, w, h, fill, stroke, text, tcolor, size) {
    rrect(k, x, y, w, h, Math.min(3, w / 5)); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = 1; k.stroke(); }
    if (text !== undefined && text !== null && w >= 12) label(k, String(text), x + w / 2, y + h / 2 + 0.5, { align: "center", base: "middle", size: size || Math.min(12, Math.max(8.5, w * 0.42)), color: tcolor || C.ink });
  }
  function seg(k, x1, y1, x2, y2, color, lw = 1.5, dash = null) { k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); k.setLineDash([]); }
  function setPlay(root, on, a = "play", t = ["Play", "Pause"]) { const b = root.querySelector(`[data-act="${a}"]`); if (b) b.textContent = on ? t[1] : t[0]; }
  function onTap(cv, f) { cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(); f(e.clientX - r.left, e.clientY - r.top); }); }
  // A binary min-heap of [key, value] pairs, for the searches.
  function PQ() { const a = []; return {
    size: () => a.length,
    push(k, v) { a.push([k, v]); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } },
    pop() { const t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { const x = 2 * i + 1, y = x + 1; let m = i; if (x < a.length && a[x][0] < a[m][0]) m = x; if (y < a.length && a[y][0] < a[m][0]) m = y; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return t; },
  }; }

  // ---------- graph search: BFS, DFS, Dijkstra and A* on a grid with walls and mud ----------
  L.register("cs-graph-search", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "bfs", seed: 5, speed: 6, play: false };
    let G = null, run = null, acc = 0;
    knobs(root, S, 0);
    function makeGrid() {
      const nr = narrowOf(cv), W = nr ? 15 : 31, H = nr ? 15 : 15, r = rng(S.seed * 131 + W);
      const cells = new Array(W * H).fill(0); // 0 open, 1 wall, 2 mud (cost 5)
      for (let i = 0; i < cells.length; i++) { const u = r(); cells[i] = u < 0.22 ? 1 : u < 0.36 ? 2 : 0; }
      // a few long walls make the heuristic matter
      for (let w = 0; w < (nr ? 2 : 3); w++) { const x = 3 + Math.floor(r() * (W - 6)), y0 = Math.floor(r() * 3), len = H - 4; for (let y = y0; y < y0 + len && y < H; y++) cells[y * W + x] = 1; }
      const s = Math.floor(H / 2) * W + 1, t = Math.floor(H / 2) * W + W - 2; cells[s] = cells[t] = 0;
      G = { W, H, cells, s, t, nr };
      // knock down walls until T is reachable from S
      for (;;) { const seen = new Uint8Array(W * H), q = [s]; seen[s] = 1; for (let qi = 0; qi < q.length; qi++) for (const v of nbrs(q[qi])) if (!seen[v]) { seen[v] = 1; q.push(v); }
        if (seen[t]) break; const walls = []; for (let i = 0; i < W * H; i++) if (cells[i] === 1 && [i - 1, i + 1, i - W, i + W].some(j => j >= 0 && j < W * H && seen[j] && Math.abs((j % W) - (i % W)) <= 1)) walls.push(i);
        cells[walls[Math.floor(r() * walls.length)]] = 0; }
    }
    const cost = i => G.cells[i] === 2 ? 5 : 1;
    const nbrs = i => { const x = i % G.W, y = (i / G.W) | 0, o = []; if (x > 0) o.push(i - 1); if (y > 0) o.push(i - G.W); if (x < G.W - 1) o.push(i + 1); if (y < G.H - 1) o.push(i + G.W); return o.filter(j => G.cells[j] !== 1); };
    const h = i => Math.abs(i % G.W - G.t % G.W) + Math.abs(((i / G.W) | 0) - ((G.t / G.W) | 0));
    // Precompute the whole search as a list of expansions, then replay.
    function solve() {
      const n = G.W * G.H, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Uint8Array(n), order = [];
      const weighted = S.alg === "dijkstra" || S.alg === "astar";
      dist[G.s] = 0;
      if (S.alg === "bfs") {
        const q = [G.s]; let qi = 0; const seen = new Uint8Array(n); seen[G.s] = 1;
        while (qi < q.length) { const u = q[qi++]; order.push(u); if (u === G.t) break; for (const v of nbrs(u)) if (!seen[v]) { seen[v] = 1; dist[v] = dist[u] + 1; prev[v] = u; q.push(v); } }
      } else if (S.alg === "dfs") {
        const st = [G.s]; const seen = new Uint8Array(n);
        while (st.length) { const u = st.pop(); if (seen[u]) continue; seen[u] = 1; order.push(u); if (u === G.t) break; const ns = nbrs(u).reverse(); for (const v of ns) if (!seen[v]) { prev[v] = u; st.push(v); } }
      } else {
        const pq = PQ(); pq.push(weighted && S.alg === "astar" ? h(G.s) : 0, G.s);
        while (pq.size()) { const [, u] = pq.pop(); if (done[u]) continue; done[u] = 1; order.push(u); if (u === G.t) break;
          for (const v of nbrs(u)) { const d = dist[u] + cost(v); if (d < dist[v]) { dist[v] = d; prev[v] = u; pq.push(d + (S.alg === "astar" ? h(v) : 0), v); } } }
      }
      const path = []; if (prev[G.t] >= 0 || G.t === G.s) { for (let v = G.t; v >= 0; v = prev[v]) path.push(v); path.reverse(); }
      let pc = 0; for (let j = 1; j < path.length; j++) pc += cost(path[j]);
      run = { order, path, pc, steps: path.length - 1, shown: 0 };
    }
    function restart(full) { makeGrid(); solve(); run.shown = full ? run.order.length : 0; }
    wire(root, S, {
      play: () => { if (run.shown >= run.order.length) run.shown = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); run.shown = Math.min(run.order.length, run.shown + 1); },
      finish: () => { run.shown = run.order.length; },
      maze: () => { S.seed++; restart(false); S.play = true; setPlay(root, true); },
    }, () => { solve(); run.shown = 0; S.play = true; setPlay(root, true); });
    let lastNarrow = null;
    function draw(dt) {
      const nr = narrowOf(cv);
      if (nr !== lastNarrow) { lastNarrow = nr; restart(true); }
      if (S.play) { acc += dt || 0; const per = 1000 / (S.speed * 8); while (acc > per) { acc -= per; if (run.shown < run.order.length) run.shown++; else { S.play = false; setPlay(root, false); break; } } }
      const Wc = cv.clientWidth || 300, cs = Math.floor((Wc - 4) / G.W), { k, W } = fit(cv, (G.H * cs + 4) / Wc), ox = (W - cs * G.W) / 2, oy = 2;
      const vis = new Set(run.order.slice(0, run.shown)), fin = run.shown >= run.order.length, onPath = new Set(fin ? run.path : []);
      const rank = new Map(); run.order.slice(0, run.shown).forEach((u, j) => rank.set(u, j));
      for (let i = 0; i < G.W * G.H; i++) {
        const x = ox + (i % G.W) * cs, y = oy + ((i / G.W) | 0) * cs, c = G.cells[i];
        let fill = c === 1 ? alpha(C.ink, 0.75) : c === 2 ? alpha(C.accent, 0.12) : alpha(C.ink, 0.03);
        if (vis.has(i)) fill = alpha(C.data, 0.18 + 0.4 * (1 - rank.get(i) / Math.max(1, run.shown)));
        if (onPath.has(i)) fill = alpha(C.accent, 0.75);
        k.fillStyle = fill; k.fillRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
        if (c === 2 && !onPath.has(i) && cs >= 12) { k.fillStyle = alpha(C.accent, 0.45); for (const [a, b] of [[0.3, 0.35], [0.65, 0.6], [0.4, 0.75]]) { k.beginPath(); k.arc(x + a * cs, y + b * cs, Math.max(1, cs * 0.07), 0, 7); k.fill(); } }
      }
      for (const [i, t] of [[G.s, "S"], [G.t, "T"]]) { const x = ox + (i % G.W) * cs, y = oy + ((i / G.W) | 0) * cs; cell(k, x + 1, y + 1, cs - 2, cs - 2, C.ink, null, t, C.panel || "#fff", Math.max(9, cs * 0.5)); }
      const name = { bfs: "breadth-first search", dfs: "depth-first search", dijkstra: "Dijkstra", astar: "A* (Manhattan heuristic)" }[S.alg];
      out.innerHTML = `${name}: expanded <b>${run.shown}</b> of ${run.order.length} cells` + (fin ? (run.path.length ? ` · path: <b>${run.steps}</b> steps, cost <b>${run.pc}</b> (mud costs 5)` : " · no path") : "") +
        (S.alg === "bfs" ? " · BFS minimises steps, not cost" : S.alg === "dfs" ? " · DFS finds a path, rarely a short one" : S.alg === "astar" ? " · same cost as Dijkstra, fewer cells" : " · cheapest path, expanding in order of cost");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- dynamic programming: filling the edit-distance (or LCS) table ----------
  const PAIRS = [["kitten", "sitting"], ["sunday", "saturday"], ["intention", "execution"], ["algorithm", "altruistic"]];
  L.register("cs-dp-table", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pair: 0, mode: root.dataset.mode || "edit", play: false };
    let T = null, acc = 0;
    function build() {
      const [a, b] = PAIRS[S.pair], m = a.length, n = b.length, D = [], from = [];
      for (let i = 0; i <= m; i++) { D.push(new Array(n + 1).fill(0)); from.push(new Array(n + 1).fill(null)); }
      for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
        if (S.mode === "edit") {
          if (i === 0) { D[i][j] = j; from[i][j] = j ? "L" : null; continue; } if (j === 0) { D[i][j] = i; from[i][j] = "U"; continue; }
          const sub = D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), del = D[i - 1][j] + 1, ins = D[i][j - 1] + 1, best = Math.min(sub, del, ins);
          D[i][j] = best; from[i][j] = best === sub ? "D" : best === del ? "U" : "L";
        } else {
          if (i === 0 || j === 0) { D[i][j] = 0; continue; }
          if (a[i - 1] === b[j - 1]) { D[i][j] = D[i - 1][j - 1] + 1; from[i][j] = "D"; }
          else if (D[i - 1][j] >= D[i][j - 1]) { D[i][j] = D[i - 1][j]; from[i][j] = "U"; } else { D[i][j] = D[i][j - 1]; from[i][j] = "L"; }
        }
      }
      // traceback
      const path = new Set(); let i = m, j = n, ops = [];
      while (i > 0 || j > 0) { path.add(i + "," + j); const f = from[i][j]; if (!f) break;
        if (f === "D") { if (S.mode === "edit") ops.push(a[i - 1] === b[j - 1] ? `keep ${a[i - 1]}` : `${a[i - 1]}→${b[j - 1]}`); else if (a[i - 1] === b[j - 1]) ops.push(a[i - 1]); i--; j--; }
        else if (f === "U") { if (S.mode === "edit") ops.push(`delete ${a[i - 1]}`); i--; } else { if (S.mode === "edit") ops.push(`insert ${b[j - 1]}`); j--; } }
      path.add("0,0");
      T = { a, b, m, n, D, from, path, ops: ops.reverse(), shown: (m + 1) * (n + 1) };
    }
    wire(root, S, {
      play: () => { if (T.shown >= (T.m + 1) * (T.n + 1)) T.shown = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); T.shown = Math.min((T.m + 1) * (T.n + 1), T.shown + 1); },
      next: () => { S.pair = (S.pair + 1) % PAIRS.length; build(); T.shown = 0; S.play = true; setPlay(root, true); },
    }, () => { build(); T.shown = 0; S.play = true; setPlay(root, true); });
    build();
    function draw(dt) {
      const total = (T.m + 1) * (T.n + 1);
      if (S.play) { acc += dt || 0; if (acc > 90) { acc = 0; if (T.shown < total) T.shown++; else { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), Wc = cv.clientWidth || 300, cols = T.n + 2, rows = T.m + 2;
      const cs = Math.min(nr ? 30 : 38, Math.floor((Wc - 8) / cols)), { k, W } = fit(cv, (rows * cs + 34) / Wc), ox = (W - cs * cols) / 2, oy = 4;
      const done = T.shown >= total, cur = T.shown - 1, ci = Math.floor(cur / (T.n + 1)), cj = cur % (T.n + 1);
      // headers
      for (let j = 0; j < T.n; j++) label(k, T.b[j], ox + (j + 2.5) * cs, oy + cs / 2, { align: "center", base: "middle", size: 13, color: C.ink });
      for (let i = 0; i < T.m; i++) label(k, T.a[i], ox + cs / 2, oy + (i + 2.5) * cs, { align: "center", base: "middle", size: 13, color: C.ink });
      label(k, "ε", ox + 1.5 * cs, oy + cs / 2, { align: "center", base: "middle", size: 12 }); label(k, "ε", ox + cs / 2, oy + 1.5 * cs, { align: "center", base: "middle", size: 12 });
      for (let i = 0; i <= T.m; i++) for (let j = 0; j <= T.n; j++) {
        const idx = i * (T.n + 1) + j, x = ox + (j + 1) * cs, y = oy + (i + 1) * cs, filled = idx < T.shown;
        const onP = done && T.path.has(i + "," + j), isCur = !done && idx === cur, isDep = !done && i > 0 && j > 0 && ((i === ci - 1 && (j === cj || j === cj - 1)) || (i === ci && j === cj - 1));
        const match = i > 0 && j > 0 && T.a[i - 1] === T.b[j - 1];
        const fill = onP ? alpha(C.accent, 0.45) : isCur ? alpha(C.accent, 0.3) : isDep ? alpha(C.data, 0.3) : filled ? (match ? alpha(C.data, 0.16) : alpha(C.ink, 0.04)) : null;
        cell(k, x + 1, y + 1, cs - 2, cs - 2, fill, alpha(C.line, 1), filled ? T.D[i][j] : null, C.ink, Math.min(13, cs * 0.42));
      }
      const res = T.D[T.m][T.n];
      out.innerHTML = (S.mode === "edit" ? `edit distance from “${T.a}” to “${T.b}”` : `longest common subsequence of “${T.a}” and “${T.b}”`) +
        (done ? `: <b>${res}</b> · ${S.mode === "edit" ? "operations: " + T.ops.filter(o => !o.startsWith("keep")).join(", ") : "one LCS: <b>" + T.ops.join("") + "</b>"} · the orange path is one optimal alignment`
          : ` · filling cell (${ci}, ${cj}) from its ${S.mode === "edit" ? "three" : "two or three"} blue neighbours · ${T.shown} of ${total} cells`) +
        ` · each cell is O(1), so the table costs O(mn) = ${T.m}·${T.n}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- divide and conquer: the closest pair of points ----------
  L.register("cs-closest-pair", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 24, seed: 2, play: false };
    let P = [], ev = [], shown = 0, acc = 0, best = null, brute = 0;
    knobs(root, S, 0);
    function make() {
      const r = rng(S.seed * 71 + Math.round(S.n)); P = Array.from({ length: Math.round(S.n) }, () => [0.03 + 0.94 * r(), 0.06 + 0.88 * r()]);
      const pts = P.map((p, i) => ({ x: p[0], y: p[1], i })).sort((a, b) => a.x - b.x); ev = []; let checks = 0;
      const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      function rec(lo, hi, depth) {   // pts[lo..hi) sorted by x; returns [dist, i, j]
        if (hi - lo <= 3) { let b = [Infinity, -1, -1]; for (let i = lo; i < hi; i++) for (let j = i + 1; j < hi; j++) { checks++; const d = d2(pts[i], pts[j]); if (d < b[0]) b = [d, pts[i].i, pts[j].i]; } ev.push({ t: "base", lo, hi, best: b, depth }); return b; }
        const mid = (lo + hi) >> 1, mx = (pts[mid - 1].x + pts[mid].x) / 2;
        ev.push({ t: "split", x: mx, lo, hi, depth });
        const bl = rec(lo, mid, depth + 1), br = rec(mid, hi, depth + 1); let b = bl[0] < br[0] ? bl : br; const delta = b[0];
        const strip = pts.slice(lo, hi).filter(p => Math.abs(p.x - mx) < delta).sort((p, q) => p.y - q.y), pairs = [];
        for (let i = 0; i < strip.length; i++) for (let j = i + 1; j < strip.length && strip[j].y - strip[i].y < delta; j++) { checks++; pairs.push([strip[i].i, strip[j].i]); const d = d2(strip[i], strip[j]); if (d < b[0]) b = [d, strip[i].i, strip[j].i]; }
        ev.push({ t: "strip", x: mx, delta, lo, hi, pairs, best: b, depth, xs: [pts[lo].x, pts[hi - 1].x] });
        return b;
      }
      best = rec(0, pts.length, 0); S.checks = checks; brute = pts.length * (pts.length - 1) / 2; shown = 0;
    }
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { make(); shown = ev.length; }));
    wire(root, S, {
      play: () => { if (shown >= ev.length) shown = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); shown = Math.min(ev.length, shown + 1); },
      shuffle: () => { S.seed++; make(); S.play = true; setPlay(root, true); },
    });
    make(); shown = ev.length;
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 520) { acc = 0; if (shown < ev.length) shown++; else { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.42), bx = 8, by = 8, bw = W - 16, bh = H - 16;
      const X = x => bx + x * bw, Y = y => by + y * bh;
      k.strokeStyle = alpha(C.line, 1); k.strokeRect(bx, by, bw, bh);
      const cur = ev[shown - 1], done = shown >= ev.length;
      // split lines so far
      ev.slice(0, shown).forEach(e => { if (e.t === "split") seg(k, X(e.x), by, X(e.x), by + bh, alpha(C.ink, Math.max(0.12, 0.45 - e.depth * 0.08)), 1, [4, 3]); });
      if (cur && cur.t === "strip" && !done) {
        k.fillStyle = alpha(C.accent, 0.1); k.fillRect(X(cur.x - cur.delta), by, X(cur.x + cur.delta) - X(cur.x - cur.delta), bh);
        cur.pairs.forEach(([i, j]) => seg(k, X(P[i][0]), Y(P[i][1]), X(P[j][0]), Y(P[j][1]), alpha(C.accent, 0.6), 1));
      }
      const shownBest = done ? best : cur && cur.best ? cur.best : null;
      if (shownBest && shownBest[1] >= 0) { const [, i, j] = shownBest; seg(k, X(P[i][0]), Y(P[i][1]), X(P[j][0]), Y(P[j][1]), C.accent, 3); }
      P.forEach((p, i) => dot(k, X(p[0]), Y(p[1]), 4, shownBest && (i === shownBest[1] || i === shownBest[2]) ? C.accent : C.data, null));
      const what = done ? `recursion depth ${Math.max(...ev.map(e => e.depth))}, ${ev.filter(e => e.t === "strip").length} strips combined` : !cur ? "press Play" : cur.t === "split" ? `split ${cur.hi - cur.lo} points at the median x` : cur.t === "base" ? `${cur.hi - cur.lo} points: check every pair` :
        `combine: only points within δ = ${cur.delta.toFixed(3)} of the line can beat δ; check each against the next few by y (${cur.pairs.length} pairs)`;
      out.innerHTML = `${P.length} points · ${what}` + (done ? ` · closest pair at distance <b>${best[0].toFixed(3)}</b> · distance checks <b>${S.checks}</b> against ${brute} for all pairs` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- greedy: interval scheduling with four candidate rules ----------
  const IV_SETS = {
    random: null,
    trap: [[0, 10], [1, 3], [4, 6], [7, 9], [11, 13]],                          // earliest start loses
    short: [[0, 5], [6, 11], [4, 7], [12, 14]],                                  // shortest loses
    conflict: [[0, 2], [3, 5], [6, 8], [9, 11], [4.5, 6.5], [1.5, 3.5], [1.5, 3.5], [1.5, 3.5], [7.5, 9.5], [7.5, 9.5], [7.5, 9.5]], // fewest conflicts picks [4.5, 6.5]
  };
  L.register("cs-intervals", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rule: root.dataset.rule || "finish", set: root.dataset.set || "random", seed: 3, play: false };
    let I = [], steps = [], shown = 0, acc = 0, opt = 0;
    function make() {
      if (S.set === "random") { const r = rng(S.seed * 29 + 1); I = Array.from({ length: 14 }, () => { const s = r() * 22, l = 1 + r() * 5; return [s, s + l]; }); }
      else I = IV_SETS[S.set].map(x => x.slice());
      // greedy run
      const idx = I.map((_, i) => i), chosen = [], alive = new Set(idx);
      const conflicts = i => I.filter((b, j) => j !== i && alive.has(j) && b[0] < I[i][1] && I[i][0] < b[1]).length;
      steps = [];
      while (alive.size) {
        const c = [...alive];
        let pick;
        if (S.rule === "finish") pick = c.reduce((a, b) => I[b][1] < I[a][1] ? b : a);
        else if (S.rule === "start") pick = c.reduce((a, b) => I[b][0] < I[a][0] ? b : a);
        else if (S.rule === "short") pick = c.reduce((a, b) => I[b][1] - I[b][0] < I[a][1] - I[a][0] ? b : a);
        else pick = c.reduce((a, b) => conflicts(b) < conflicts(a) ? b : a);
        chosen.push(pick); const removed = c.filter(j => j !== pick && I[j][0] < I[pick][1] && I[pick][0] < I[j][1]);
        alive.delete(pick); removed.forEach(j => alive.delete(j)); steps.push({ pick, removed });
      }
      // the optimum, by earliest finish time
      const byF = idx.slice().sort((a, b) => I[a][1] - I[b][1]); let end = -Infinity; opt = 0; byF.forEach(i => { if (I[i][0] >= end) { opt++; end = I[i][1]; } });
      shown = 0;
    }
    wire(root, S, {
      play: () => { if (shown >= steps.length) shown = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); shown = Math.min(steps.length, shown + 1); },
      shuffle: () => { S.set = "random"; S.seed++; root.querySelectorAll('[data-opt=set] button').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === "random"))); make(); S.play = true; setPlay(root, true); },
    }, () => { make(); S.play = true; setPlay(root, true); });
    make(); shown = steps.length;
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 650) { acc = 0; if (shown < steps.length) shown++; else { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), n = I.length, rowH = nr ? 16 : 18, { k, W } = fit(cv, (n * rowH + 40) / (cv.clientWidth || 300));
      const t0 = Math.min(...I.map(x => x[0])), t1 = Math.max(...I.map(x => x[1])), X = t => 10 + (t - t0) / (t1 - t0) * (W - 20);
      const order = I.map((_, i) => i).sort((a, b) => I[a][0] - I[b][0] || I[a][1] - I[b][1]);
      const picked = new Set(), gone = new Set(); steps.slice(0, shown).forEach(s => { picked.add(s.pick); s.removed.forEach(j => gone.add(j)); });
      const last = shown ? steps[shown - 1] : null;
      order.forEach((i, row) => {
        const y = 10 + row * rowH, x1 = X(I[i][0]), x2 = X(I[i][1]);
        const fill = picked.has(i) ? alpha(C.accent, last && last.pick === i ? 0.85 : 0.6) : gone.has(i) ? alpha(C.ink, 0.1) : alpha(C.data, 0.35);
        cell(k, x1, y, Math.max(3, x2 - x1), rowH - 5, fill, gone.has(i) ? alpha(C.ink, 0.28) : null);
        if (picked.has(i)) [x1, x2].forEach(x => seg(k, x, 6, x, 10 + n * rowH, alpha(C.accent, 0.18), 1, [3, 3]));
      });
      label(k, "time →", W - 10, 10 + n * rowH + 16, { align: "right", size: 10.5 });
      const name = { finish: "earliest finish time", start: "earliest start time", short: "shortest interval", conflict: "fewest conflicts" }[S.rule];
      const got = picked.size, fin = shown >= steps.length;
      out.innerHTML = `rule: ${name} · picked <b>${got}</b>` + (fin ? ` · the optimum is <b>${opt}</b>` + (got === opt ? " · this rule found an optimal schedule here" : " · <b>this rule is not optimal</b>") : ` · step ${shown} of ${steps.length}`) +
        (last ? ` · last pick removed ${last.removed.length} overlapping interval${last.removed.length === 1 ? "" : "s"}` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- minimum spanning trees: Kruskal and Prim on the same graph ----------
  L.register("cs-mst", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "kruskal", seed: 4, play: false };
    let V = [], E = [], steps = [], shown = 0, acc = 0, total = 0;
    function make() {
      const r = rng(S.seed * 53 + 7), n = 14; V = [];
      while (V.length < n) { const p = [0.06 + 0.88 * r(), 0.08 + 0.84 * r()]; if (V.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.14)) V.push(p); }
      // edges to the 3 nearest neighbours, deduplicated, weight = rounded distance
      const key = new Set(); E = [];
      V.forEach((p, i) => { V.map((q, j) => [Math.hypot(p[0] - q[0], (p[1] - q[1]) * 0.6), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([d, j]) => { const a = Math.min(i, j), b = Math.max(i, j); if (!key.has(a + "," + b)) { key.add(a + "," + b); E.push({ a, b, w: Math.max(1, Math.round(d * 30)) }); } }); });
      // make it connected: join components with their closest pair
      const par = V.map((_, i) => i), find = x => par[x] === x ? x : (par[x] = find(par[x]));
      E.forEach(e => { par[find(e.a)] = find(e.b); });
      for (;;) { const roots = [...new Set(V.map((_, i) => find(i)))]; if (roots.length < 2) break;
        let bst = null; V.forEach((p, i) => V.forEach((q, j) => { if (find(i) !== find(j)) { const d = Math.hypot(p[0] - q[0], (p[1] - q[1]) * 0.6); if (!bst || d < bst[0]) bst = [d, i, j]; } }));
        E.push({ a: bst[1], b: bst[2], w: Math.max(1, Math.round(bst[0] * 30)) }); par[find(bst[1])] = find(bst[2]); }
      E.forEach((e, i) => { e.id = i; e.w += (i % 3) * 0; });
      solve();
    }
    function solve() {
      steps = []; total = 0;
      if (S.alg === "kruskal") {
        const par = V.map((_, i) => i), find = x => par[x] === x ? x : (par[x] = find(par[x]));
        E.slice().sort((x, y) => x.w - y.w || x.id - y.id).forEach(e => { const ra = find(e.a), rb = find(e.b); if (ra !== rb) { par[ra] = rb; steps.push({ e: e.id, take: true, comp: V.map((_, i) => find(i)) }); total += e.w; } else steps.push({ e: e.id, take: false, comp: V.map((_, i) => find(i)) }); });
      } else {
        const inT = new Set([0]), adj = V.map(() => []); E.forEach(e => { adj[e.a].push(e); adj[e.b].push(e); });
        const pq = PQ(); adj[0].forEach(e => pq.push(e.w + e.id * 1e-6, e));
        while (pq.size() && inT.size < V.length) { const [, e] = pq.pop(); const u = inT.has(e.a) ? e.b : e.a; if (inT.has(e.a) && inT.has(e.b)) { steps.push({ e: e.id, take: false, tree: [...inT] }); continue; }
          inT.add(u); total += e.w; steps.push({ e: e.id, take: true, tree: [...inT] }); adj[u].forEach(f => { if (!(inT.has(f.a) && inT.has(f.b))) pq.push(f.w + f.id * 1e-6, f); }); }
      }
      shown = 0;
    }
    wire(root, S, {
      play: () => { if (shown >= steps.length) shown = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); shown = Math.min(steps.length, shown + 1); },
      shuffle: () => { S.seed++; make(); S.play = true; setPlay(root, true); },
    }, () => { solve(); S.play = true; setPlay(root, true); });
    make(); shown = Math.min(steps.length, 9);
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 600) { acc = 0; if (shown < steps.length) shown++; else { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.42), X = x => 10 + x * (W - 20), Y = y => 10 + y * (H - 20);
      const taken = new Set(), rejected = new Set(); steps.slice(0, shown).forEach(s => (s.take ? taken : rejected).add(s.e));
      const last = shown ? steps[shown - 1] : null, done = shown >= steps.length;
      const comp = last && last.comp, tree = last && last.tree ? new Set(last.tree) : new Set(S.alg === "prim" ? [0] : []);
      // Prim: shade the cut between the tree and the rest
      E.forEach(e => {
        const t = taken.has(e.id), rj = rejected.has(e.id), cur = last && last.e === e.id;
        const crossing = S.alg === "prim" && !done && (tree.has(e.a) !== tree.has(e.b));
        const col = t ? C.accent : cur && rj ? (C.bad || C.accent) : crossing ? alpha(C.data, 0.8) : alpha(C.ink, rj ? 0.08 : 0.22);
        seg(k, X(V[e.a][0]), Y(V[e.a][1]), X(V[e.b][0]), Y(V[e.b][1]), col, t ? 3.5 : crossing ? 2 : 1.2, rj && !cur ? [3, 3] : null);
        const mx = (X(V[e.a][0]) + X(V[e.b][0])) / 2, my = (Y(V[e.a][1]) + Y(V[e.b][1])) / 2;
        k.fillStyle = C.panel || "#fff"; k.fillRect(mx - 8, my - 7, 16, 14);
        label(k, String(e.w), mx, my + 0.5, { align: "center", base: "middle", size: 10, color: t ? C.ink : C.muted });
      });
      const hues = [C.data, C.accent, C.good || C.data, C.class1 || C.ink, C.bad || C.accent];
      const compIds = comp ? [...new Set(comp)] : [];
      V.forEach((p, i) => {
        let fill = alpha(C.data, 0.35);
        if (S.alg === "prim") fill = tree.has(i) ? alpha(C.accent, 0.7) : alpha(C.ink, 0.12);
        else if (comp) { const sz = comp.filter(c => c === comp[i]).length; fill = sz > 1 ? alpha(hues[compIds.indexOf(comp[i]) % hues.length], 0.75) : alpha(C.ink, 0.12); }
        dot(k, X(p[0]), Y(p[1]), 7, fill, alpha(C.ink, 0.5), 1.2);
      });
      const tw = steps.slice(0, shown).filter(s => s.take).reduce((s, x) => s + E[x.e].w, 0);
      const desc = !last ? "press Play" : last.take ? `take edge of weight ${E[last.e].w}` + (S.alg === "kruskal" ? ": it joins two components" : ": the lightest edge leaving the tree") : `skip edge of weight ${E[last.e].w}: both ends are already ${S.alg === "kruskal" ? "in one component" : "in the tree"}`;
      out.innerHTML = `${S.alg === "kruskal" ? "Kruskal (edges in order of weight)" : "Prim (grow from one vertex; blue edges cross the cut)"} · ${desc} · tree edges <b>${taken.size}</b> of ${V.length - 1} · weight so far <b>${tw}</b>` + (done ? ` · minimum spanning tree weight <b>${total}</b>` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });
})();
