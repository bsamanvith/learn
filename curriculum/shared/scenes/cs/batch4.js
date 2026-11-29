// Tour and playground figures for CS core, batch 4: network flow, randomised algorithms, string
// algorithms, approximation algorithms and computational geometry. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, C, alpha, fit, label, dot, knobs, wire } = L;
  const narrowOf = cv => cv.clientWidth < 600;
  function rrect(k, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function cell(k, x, y, w, h, fill, stroke, text, tcolor, size) {
    rrect(k, x, y, w, h, Math.min(3, w / 5)); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = 1; k.stroke(); }
    if (text !== undefined && text !== null && w >= 10) label(k, String(text), x + w / 2, y + h / 2 + 0.5, { align: "center", base: "middle", size: size || Math.min(12, Math.max(8.5, w * 0.5)), color: tcolor || C.ink });
  }
  function seg(k, x1, y1, x2, y2, color, lw = 1.5, dash = null) { k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); k.setLineDash([]); }
  function arrow(k, x1, y1, x2, y2, color, lw = 1.6, dash = null) {
    seg(k, x1, y1, x2, y2, color, lw, dash);
    const a = Math.atan2(y2 - y1, x2 - x1), s = 6 + lw;
    k.fillStyle = color; k.beginPath(); k.moveTo(x2, y2); k.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)); k.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  function node(k, x, y, r, text, fill, stroke, tcolor) {
    dot(k, x, y, r, C.panel || "#fff", null); dot(k, x, y, r, fill, stroke, 1.5);
    if (text !== null && text !== undefined && r >= 7) label(k, String(text), x, y + 0.5, { align: "center", base: "middle", size: Math.min(12, Math.max(8, r * 0.8)), color: tcolor || C.ink });
  }
  function setPlay(root, on, a = "play", t = ["Play", "Pause"]) { const b = root.querySelector(`[data-act="${a}"]`); if (b) b.textContent = on ? t[1] : t[0]; }
  // Frame clock shared by the step-through scenes: S.i in [0, n], S.play, a per-frame delay.
  function clock(root, S, n, ms) {
    let acc = 0;
    return dt => { if (!S.play) return; acc += dt || 0; const per = typeof ms === "function" ? ms() : ms; while (acc > per) { acc -= per; if (S.i < n()) S.i++; else { S.play = false; setPlay(root, false); acc = 0; break; } } };
  }
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- network flow: augmenting paths, residual graphs and the minimum cut ----------
  const NETS = {
    classic: { names: ["s", "v₁", "v₂", "v₃", "v₄", "t"], pos: [[0.05, 0.5], [0.35, 0.12], [0.35, 0.88], [0.68, 0.12], [0.68, 0.88], [0.95, 0.5]],
      E: [[0, 1, 16], [0, 2, 13], [2, 1, 4], [1, 3, 12], [3, 2, 9], [2, 4, 14], [4, 3, 7], [3, 5, 20], [4, 5, 4]] },
    trap: { names: ["s", "a", "b", "t"], pos: [[0.08, 0.5], [0.5, 0.1], [0.5, 0.9], [0.92, 0.5]],
      E: [[0, 1, 100], [0, 2, 100], [1, 2, 1], [1, 3, 100], [2, 3, 100]] },
  };
  L.register("cs-maxflow", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { net: root.dataset.net || "classic", rule: root.dataset.rule || "bfs", i: 0, play: false };
    let N = null, frames = [];
    // Each frame: the flow on every edge after k augmentations, and the path used to get there.
    function solve() {
      N = NETS[S.net]; const n = N.names.length, E = N.E, f = E.map(() => 0); frames = [{ f: f.slice(), path: null, b: 0 }];
      const res = () => { const out = []; E.forEach(([u, v, c], id) => { if (f[id] < c) out.push({ u, v, id, fw: true, r: c - f[id] }); if (f[id] > 0) out.push({ u: v, v: u, id, fw: false, r: f[id] }); }); return out; };
      for (let guard = 0; guard < 1000; guard++) {
        const R = res(); let path = null;
        if (S.rule === "bfs") {
          const prev = new Array(n).fill(null), seen = new Array(n).fill(false), q = [0]; seen[0] = true;
          for (let qi = 0; qi < q.length; qi++) { const u = q[qi]; for (const e of R) if (e.u === u && !seen[e.v]) { seen[e.v] = true; prev[e.v] = e; q.push(e.v); } }
          if (seen[n - 1]) { path = []; for (let v = n - 1; v !== 0; v = prev[v].u) path.unshift(prev[v]); }
        } else {
          // the worst choice: among all simple residual paths, the one with the smallest bottleneck
          let best = null;
          (function dfs(u, vis, acc) {
            if (u === n - 1) { const b = Math.min(...acc.map(e => e.r)); if (!best || b < best.b || (b === best.b && acc.length > best.p.length)) best = { b, p: acc.slice() }; return; }
            for (const e of R) if (e.u === u && !vis.has(e.v)) { vis.add(e.v); acc.push(e); dfs(e.v, vis, acc); acc.pop(); vis.delete(e.v); }
          })(0, new Set([0]), []);
          if (best) path = best.p;
        }
        if (!path) break;
        const b = Math.min(...path.map(e => e.r));
        path.forEach(e => { f[e.id] += e.fw ? b : -b; });
        frames.push({ f: f.slice(), path, b });
      }
      // minimum cut: vertices reachable from s in the final residual graph
      const R = res(), side = new Set([0]), q = [0];
      for (let qi = 0; qi < q.length; qi++) for (const e of R) if (e.u === q[qi] && !side.has(e.v)) { side.add(e.v); q.push(e.v); }
      frames.cut = side;
    }
    const tick = clock(root, S, () => frames.length - 1, () => frames.length > 20 ? 40 : 900);
    wire(root, S, {
      play: () => { if (S.i >= frames.length - 1) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); if (S.i < frames.length - 1) S.i++; },
      reset: () => { S.play = false; setPlay(root, false); S.i = 0; },
    }, () => { solve(); S.i = 0; S.play = true; setPlay(root, true); });
    solve(); S.i = Math.min(2, frames.length - 1);
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.4), rr = nr ? 13 : 16;
      const P = N.pos.map(([x, y]) => [26 + x * (W - 52), 26 + y * (H - 52)]);
      const fr = frames[S.i], done = S.i === frames.length - 1, val = N.E.reduce((s, [u, v], id) => s + (u === 0 ? fr.f[id] : 0) - (v === 0 ? fr.f[id] : 0), 0);
      if (done) P.forEach(([x, y], i) => { if (frames.cut.has(i)) dot(k, x, y, rr + 9, alpha(C.accent, 0.13), null); });
      const onPath = new Map(); (fr.path || []).forEach(e => onPath.set(e.id, e.fw));
      N.E.forEach(([u, v, c], id) => {
        const [x1, y1] = P[u], [x2, y2] = P[v], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        const cut = done && frames.cut.has(u) && !frames.cut.has(v), full = fr.f[id] === c, used = fr.f[id] > 0;
        const col = onPath.has(id) ? C.accent : cut ? (C.bad || C.accent) : used ? C.data : alpha(C.ink, 0.35);
        arrow(k, x1 + ux * rr, y1 + uy * rr, x2 - ux * (rr + 2), y2 - uy * (rr + 2), col, onPath.has(id) ? 3 : used ? 1 + 2.5 * fr.f[id] / c : 1.2, cut ? [5, 3] : null);
        const mx = (x1 + x2) / 2 - uy * 11, my = (y1 + y2) / 2 + ux * 11, t = `${fr.f[id]}/${c}`;
        k.font = "11px ui-monospace, monospace"; const tw = k.measureText(t).width + 6;
        k.fillStyle = C.panel || "#fff"; k.fillRect(mx - tw / 2, my - 8, tw, 16);
        label(k, t, mx, my + 0.5, { align: "center", base: "middle", size: 10.5, color: full ? C.ink : C.muted });
        if (onPath.has(id) && !onPath.get(id)) label(k, "← undo", mx, my + 14, { align: "center", base: "middle", size: 9.5, color: C.accent });
      });
      P.forEach(([x, y], i) => node(k, x, y, rr, N.names[i], i === 0 || i === P.length - 1 ? alpha(C.accent, 0.3) : alpha(C.data, 0.22), alpha(C.ink, 0.55)));
      const cutCap = done ? N.E.reduce((s, [u, v, c]) => s + (frames.cut.has(u) && !frames.cut.has(v) ? c : 0), 0) : 0;
      out.innerHTML = `${S.rule === "bfs" ? "shortest augmenting path (Edmonds–Karp)" : "worst augmenting path (smallest bottleneck)"} · augmentation <b>${S.i}</b> of ${frames.length - 1}` +
        (fr.path ? ` · pushed <b>${fr.b}</b> along ${fr.path.map(e => N.names[e.u]).join("→")}→${N.names[N.names.length - 1]}` + (fr.path.some(e => !e.fw) ? " (cancelling flow on a reverse edge)" : "") : "") +
        ` · flow value <b>${val}</b>` + (done ? ` · no augmenting path left: the shaded side is a cut of capacity <b>${cutCap}</b> = the maximum flow` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- randomised: Karger's contraction algorithm ----------
  L.register("cs-karger", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { seed: 1, run: 1, i: 0, play: false };
    let G = null, frames = [], hist = null;
    function makeGraph() {
      const r = rng(S.seed * 97 + 5), n = 12, E = [], pos = [];
      for (let i = 0; i < n; i++) { const side = i < 6 ? 0 : 1, a = (i % 6) / 6 * Math.PI * 2 + 0.3; pos.push([0.25 + side * 0.5 + 0.17 * Math.cos(a), 0.5 + 0.36 * Math.sin(a)]); }
      for (let s = 0; s < 2; s++) for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (r() < 0.62 || j === i + 1 || (i === 0 && j === 5)) E.push([s * 6 + i, s * 6 + j]);
      const a = Math.floor(r() * 6), b = Math.floor(r() * 6); E.push([a, 6 + b]); E.push([(a + 2) % 6, 6 + (b + 3) % 6]);
      // true minimum cut by brute force over the 2^11 cuts containing vertex 0
      let best = Infinity;
      for (let m = 1; m < (1 << (n - 1)); m++) { const side = v => v === 0 ? 0 : (m >> (v - 1)) & 1; let c = 0; for (const [u, v] of E) if (side(u) !== side(v)) c++; if (c < best) best = c; }
      G = { n, E, pos, min: best }; hist = null;
    }
    function contract(rr) {   // one run of Karger: random edge order, union-find, stop at 2 super-vertices
      const p = [...Array(G.n).keys()], find = x => p[x] === x ? x : (p[x] = find(p[x])); let groups = G.n; const fr = [p.map((_, i) => i)], picked = [null];
      for (const id of shuffle([...G.E.keys()], rr)) { if (groups === 2) break; const [u, v] = G.E[id], a = find(u), b = find(v); if (a === b) continue; p[a] = b; groups--; fr.push([...Array(G.n).keys()].map(find)); picked.push(id); }
      const g = fr[fr.length - 1]; return { fr, picked, cut: G.E.filter(([u, v]) => g[u] !== g[v]).length };
    }
    function again() { frames = contract(rng(S.seed * 1000 + S.run)); S.i = 0; }
    const tick = clock(root, S, () => frames.fr.length - 1, 650);
    wire(root, S, {
      play: () => { if (S.i >= frames.fr.length - 1) { S.run++; again(); } S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); if (S.i < frames.fr.length - 1) S.i++; },
      again: () => { S.run++; again(); S.play = true; setPlay(root, true); },
      trials: () => { const h = {}; let ok = 0; for (let t = 0; t < 1000; t++) { const c = contract(rng(S.seed * 7919 + t * 31 + 3)).cut; h[c] = (h[c] || 0) + 1; ok += c === G.min; } hist = { h, ok }; },
      graph: () => { S.seed++; makeGraph(); S.run = 1; again(); S.play = true; setPlay(root, true); },
    });
    makeGraph(); again(); S.i = 5;
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? (hist ? 1.15 : 0.8) : 0.42), gw = nr ? W : W * 0.62, gh = nr ? (hist ? H * 0.68 : H) : H;
      const P = G.pos.map(([x, y]) => [12 + x * (gw - 24), 12 + y * (gh - 24)]), g = frames.fr[S.i], done = S.i === frames.fr.length - 1;
      const ids = [...new Set(g)], hues = [C.data, C.accent, C.good || C.data, C.bad || C.accent, C.class1 || C.ink, C.muted];
      const colOf = v => { const sz = g.filter(x => x === g[v]).length; return sz > 1 ? hues[ids.indexOf(g[v]) % hues.length] : null; };
      G.E.forEach(([u, v], id) => {
        const inside = g[u] === g[v], cur = frames.picked[S.i] === id;
        seg(k, P[u][0], P[u][1], P[v][0], P[v][1], cur ? C.accent : inside ? alpha(C.ink, 0.07) : done ? (C.bad || C.accent) : alpha(C.ink, 0.4), cur ? 3 : done && !inside ? 2.6 : 1.2);
      });
      P.forEach(([x, y], v) => { const c = colOf(v); node(k, x, y, nr ? 8 : 10, null, c ? alpha(c, 0.75) : alpha(C.ink, 0.1), alpha(C.ink, 0.5)); });
      if (hist) {
        const x0 = nr ? 14 : gw + 20, y0 = nr ? gh + 18 : 26, w = nr ? W - 28 : W - gw - 34, h = nr ? H - gh - 40 : H - 70, keys = Object.keys(hist.h).map(Number).sort((a, b) => a - b), mx = Math.max(...Object.values(hist.h));
        label(k, "cut sizes found in 1000 runs", x0, y0 - 8, { size: 10.5, color: C.muted });
        const bw = Math.min(34, w / keys.length - 6);
        keys.forEach((c, j) => { const bh = (h - 18) * hist.h[c] / mx, x = x0 + j * (bw + 6), y = y0 + (h - 18) - bh; cell(k, x, y, bw, Math.max(1, bh), c === G.min ? alpha(C.accent, 0.75) : alpha(C.data, 0.45), null); label(k, String(c), x + bw / 2, y0 + h - 6, { align: "center", size: 10 }); });
      }
      const groups = ids.length;
      out.innerHTML = `${G.n} vertices, ${G.E.length} edges, minimum cut <b>${G.min}</b> · run ${S.run}: ${S.i} contractions, ${groups} super-vertices` +
        (done ? ` · this run found a cut of <b>${frames.cut}</b>${frames.cut === G.min ? " (a minimum cut)" : " (not minimum: an edge of the minimum cut got contracted)"}` : " · contracting a uniformly random edge merges its two ends") +
        (hist ? ` · 1000 runs found the minimum <b>${hist.ok}</b> times (${(hist.ok / 10).toFixed(1)}%), against the guaranteed 2/(n(n−1)) = ${(200 / (G.n * (G.n - 1))).toFixed(1)}%` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- string matching: naive against Knuth–Morris–Pratt ----------
  const KMP_SETS = { example: ["ABABDABACDABABCABAB", "ABABCABAB"], worst: ["AAAAAAAAAAAAAAAAAAAAAB", "AAAAAB"], dna: ["GATTACAGATTAGATTACATAGATTACA", "GATTACA"] };
  L.register("cs-kmp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: root.dataset.mode || "kmp", set: root.dataset.set || "example", i: 0, play: false };
    let T = "", Pt = "", F = [], frames = [], found = [];
    function solve() {
      [T, Pt] = KMP_SETS[S.set]; const n = T.length, m = Pt.length; frames = []; found = [];
      F = new Array(m).fill(0); for (let q = 1, kk = 0; q < m; q++) { while (kk > 0 && Pt[kk] !== Pt[q]) kk = F[kk - 1]; if (Pt[kk] === Pt[q]) kk++; F[q] = kk; }
      if (S.mode === "naive") {
        for (let s = 0; s + m <= n; s++) for (let j = 0; j < m; j++) { const ok = T[s + j] === Pt[j]; frames.push({ s, j, ok, hit: ok && j === m - 1 }); if (ok && j === m - 1) found.push(s); if (!ok) break; }
      } else {
        let q = 0;
        for (let i = 0; i < n; i++) {
          for (;;) { const ok = T[i] === Pt[q]; frames.push({ s: i - q, j: q, ok, hit: ok && q === m - 1, fail: !ok && q > 0 ? F[q - 1] : null }); if (ok || q === 0) break; q = F[q - 1]; }
          if (T[i] === Pt[q]) q++;
          if (q === m) { found.push(i - m + 1); frames[frames.length - 1].hit = true; q = F[q - 1]; }
        }
      }
    }
    const tick = clock(root, S, () => frames.length, () => frames.length > 60 ? 160 : 380);
    wire(root, S, {
      play: () => { if (S.i >= frames.length) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); if (S.i < frames.length) S.i++; },
      finish: () => { S.play = false; setPlay(root, false); S.i = frames.length; },
    }, () => { solve(); S.i = 0; S.play = true; setPlay(root, true); });
    solve(); S.i = Math.min(12, frames.length);
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), Wc = cv.clientWidth || 300, n = T.length, cs = Math.min(nr ? 26 : 34, Math.floor((Wc - 16) / n));
      const rows = S.mode === "kmp" ? 4 : 3, { k, W } = fit(cv, (rows * (cs + 14) + 30) / Wc), ox = (W - cs * n) / 2;
      const fr = frames[Math.max(0, S.i - 1)], done = S.i >= frames.length, hitsSoFar = found.filter(s => frames.findIndex(f => f.hit && f.s === s) < S.i);
      const y1 = 18, y2 = y1 + cs + 14;
      label(k, "text", ox - 4, y1 - 6, { size: 10, color: C.muted });
      for (let i = 0; i < n; i++) { const inHit = hitsSoFar.some(s => i >= s && i < s + Pt.length); cell(k, ox + i * cs + 1, y1, cs - 2, cs - 2, inHit ? alpha(C.accent, 0.3) : alpha(C.ink, 0.05), alpha(C.line, 1), T[i], C.ink, Math.min(13, cs * 0.5)); label(k, String(i), ox + i * cs + cs / 2, y1 + cs + 4, { align: "center", base: "top", size: 8, color: C.muted }); }
      if (fr && S.i > 0) {
        for (let j = 0; j < Pt.length; j++) {
          const x = ox + (fr.s + j) * cs + 1, cmp = j === fr.j, known = j < fr.j;
          const fill = cmp ? (fr.ok ? alpha(C.good || C.data, 0.6) : alpha(C.bad || C.accent, 0.55)) : known ? alpha(C.data, 0.25) : alpha(C.ink, 0.04);
          if (fr.s + j < n) cell(k, x, y2, cs - 2, cs - 2, fill, alpha(C.line, 1), Pt[j], C.ink, Math.min(13, cs * 0.5));
        }
        const cx = ox + (fr.s + fr.j) * cs + cs / 2; seg(k, cx, y1 + cs - 1, cx, y2 + 1, fr.ok ? (C.good || C.data) : (C.bad || C.accent), 2);
      }
      if (S.mode === "kmp") {
        const y3 = y2 + cs + 22; label(k, "failure", ox - 4, y3 - 6, { size: 10, color: C.muted });
        for (let j = 0; j < Pt.length; j++) { const hl = fr && fr.fail !== null && fr.fail !== undefined && j === fr.j - 1; cell(k, ox + j * cs + 1, y3, cs - 2, cs - 2, hl ? alpha(C.accent, 0.4) : alpha(C.ink, 0.04), alpha(C.line, 1), F[j], C.ink, Math.min(12, cs * 0.45)); label(k, Pt[j], ox + j * cs + cs / 2, y3 + cs + 4, { align: "center", base: "top", size: 8, color: C.muted }); }
      }
      const naiveCount = (() => { let c = 0; const m = Pt.length; for (let s = 0; s + m <= n; s++) for (let j = 0; j < m; j++) { c++; if (T[s + j] !== Pt[j]) break; } return c; })();
      out.innerHTML = `${S.mode === "kmp" ? "Knuth–Morris–Pratt" : "naive matching"} · comparisons <b>${Math.min(S.i, frames.length)}</b>${done ? ` (naive ${naiveCount}, KMP at most 2n = ${2 * n})` : ""}` +
        (fr && S.i > 0 ? ` · shift ${fr.s}: ${fr.ok ? (fr.hit ? "<b>match found</b>" : "characters agree") : fr.fail !== null && fr.fail !== undefined ? `mismatch; the failure table says ${fr.fail} characters still match, so slide the pattern without moving back in the text` : "mismatch: slide the pattern one place"}` : "") +
        ` · occurrences at ${found.join(", ") || "none"}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- approximation: vertex cover by a maximal matching, by degree, and the optimum ----------
  L.register("cs-vertex-cover", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "matching", seed: 2, i: 0, play: false };
    let G = null, steps = [], opt = null;
    function makeGraph() {
      const r = rng(S.seed * 61 + 9), n = 14, pos = [];
      while (pos.length < n) { const p = [0.06 + 0.88 * r(), 0.08 + 0.84 * r()]; if (pos.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.17)) pos.push(p); }
      const E = [], key = new Set();
      pos.forEach((p, i) => pos.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 2 + Math.floor(r() * 2)).forEach(([, j]) => { const a = Math.min(i, j), b = Math.max(i, j); if (!key.has(a + "," + b)) { key.add(a + "," + b); E.push([a, b]); } }));
      // optimum by brute force over all 2^14 subsets
      let best = null; for (let m = 0; m < (1 << n); m++) { let c = 0; for (let x = m; x; x &= x - 1) c++; if (best && c >= best.c) continue; if (E.every(([a, b]) => (m >> a & 1) || (m >> b & 1))) best = { c, m }; }
      G = { n, pos, E }; opt = best;
    }
    function solve() {
      steps = []; const inC = new Set();
      if (S.alg === "matching") {
        for (const [a, b] of G.E) if (!inC.has(a) && !inC.has(b)) { inC.add(a); inC.add(b); steps.push({ add: [a, b], edge: [a, b] }); }
      } else if (S.alg === "degree") {
        const left = G.E.map(e => e.slice());
        while (left.some(([a, b]) => !inC.has(a) && !inC.has(b))) {
          const deg = new Array(G.n).fill(0); left.forEach(([a, b]) => { if (!inC.has(a) && !inC.has(b)) { deg[a]++; deg[b]++; } });
          const v = deg.indexOf(Math.max(...deg)); inC.add(v); steps.push({ add: [v], deg: deg[v] });
        }
      } else { const vs = []; for (let v = 0; v < G.n; v++) if (opt.m >> v & 1) vs.push(v); vs.forEach(v => steps.push({ add: [v] })); }
    }
    const tick = clock(root, S, () => steps.length, 600);
    wire(root, S, {
      play: () => { if (S.i >= steps.length) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); if (S.i < steps.length) S.i++; },
      shuffle: () => { S.seed++; makeGraph(); solve(); S.i = 0; S.play = true; setPlay(root, true); },
    }, () => { solve(); S.i = 0; S.play = true; setPlay(root, true); });
    makeGraph(); solve(); S.i = steps.length;
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.42), P = G.pos.map(([x, y]) => [14 + x * (W - 28), 14 + y * (H - 28)]);
      const inC = new Set(), matched = []; steps.slice(0, S.i).forEach(s => { s.add.forEach(v => inC.add(v)); if (s.edge) matched.push(s.edge); });
      const last = S.i ? steps[S.i - 1] : null;
      G.E.forEach(([a, b]) => { const cov = inC.has(a) || inC.has(b), m = matched.some(([x, y]) => x === a && y === b); seg(k, P[a][0], P[a][1], P[b][0], P[b][1], m ? C.accent : cov ? alpha(C.ink, 0.18) : alpha(C.data, 0.9), m ? 3.5 : cov ? 1 : 2, cov && !m ? [3, 3] : null); });
      P.forEach(([x, y], v) => { const isLast = last && last.add.includes(v); node(k, x, y, nr ? 8 : 10, null, inC.has(v) ? alpha(C.accent, isLast ? 0.95 : 0.65) : alpha(C.ink, 0.1), alpha(C.ink, 0.5)); });
      const uncovered = G.E.filter(([a, b]) => !inC.has(a) && !inC.has(b)).length, done = S.i >= steps.length;
      const name = { matching: "maximal matching (take both ends of an uncovered edge)", degree: "greedy by degree (take the vertex covering most uncovered edges)", opt: "optimum (brute force over 2¹⁴ subsets)" }[S.alg];
      out.innerHTML = `${name} · cover size <b>${inC.size}</b> · uncovered edges (blue) ${uncovered}` + (done ? ` · optimum <b>${opt.c}</b>, ratio <b>${(inC.size / opt.c).toFixed(2)}</b>` + (S.alg === "matching" ? ` · the ${matched.length} orange edges share no vertex, so any cover needs ≥ ${matched.length}: the ratio is at most 2` : "") : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- geometry: convex hull by monotone chain and by gift wrapping ----------
  L.register("cs-hull", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "chain", n: 30, seed: 3, i: 0, play: false };
    let Pts = [], frames = [], tests = 0, hull = [];
    knobs(root, S, 0);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    function solve() {
      const r = rng(S.seed * 37 + Math.round(S.n)); Pts = Array.from({ length: Math.round(S.n) }, () => { const a = r() * 2 * Math.PI, d = Math.sqrt(r()); return [0.5 + 0.45 * d * Math.cos(a), 0.5 + 0.42 * d * Math.sin(a)]; });
      frames = []; tests = 0;
      if (S.alg === "chain") {
        const idx = Pts.map((_, i) => i).sort((a, b) => Pts[a][0] - Pts[b][0] || Pts[a][1] - Pts[b][1]);
        const half = (order, base) => { const st = []; for (const i of order) { while (st.length >= 2) { tests++; const pop = cross(Pts[st[st.length - 2]], Pts[st[st.length - 1]], Pts[i]) <= 0; frames.push({ st: base.concat(st), cand: i, pop, tests }); if (!pop) break; st.pop(); } st.push(i); frames.push({ st: base.concat(st), cand: i, tests }); } return st; };
        const lower = half(idx, []); const upper = half(idx.slice().reverse(), lower.slice(0, -1)); hull = lower.slice(0, -1).concat(upper.slice(0, -1));
      } else {
        let start = 0; Pts.forEach((p, i) => { if (p[0] < Pts[start][0]) start = i; }); hull = []; let p = start;
        do { hull.push(p); let q = (p + 1) % Pts.length;
          for (let i = 0; i < Pts.length; i++) { if (i === p) continue; tests++; if (cross(Pts[p], Pts[q], Pts[i]) < 0) q = i; frames.push({ st: hull.slice(), cand: i, best: q, tests }); }
          p = q; } while (p !== start && hull.length <= Pts.length);
        frames.push({ st: hull.concat([start]), tests });
      }
    }
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { solve(); S.i = frames.length; }));
    const tick = clock(root, S, () => frames.length, () => Math.max(8, 2600 / frames.length));
    wire(root, S, {
      play: () => { if (S.i >= frames.length) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); if (S.i < frames.length) S.i++; },
      shuffle: () => { S.seed++; solve(); S.i = 0; S.play = true; setPlay(root, true); },
    }, () => { solve(); S.i = 0; S.play = true; setPlay(root, true); });
    solve(); S.i = Math.floor(frames.length * 0.45);
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.42), X = x => 10 + x * (W - 20), Y = y => 10 + y * (H - 20);
      const done = S.i >= frames.length, fr = done ? { st: S.alg === "chain" ? hull.concat([hull[0]]) : frames[frames.length - 1].st, tests } : frames[Math.max(0, S.i - 1)];
      const st = fr.st;
      if (done) { k.beginPath(); st.forEach((i, j) => j ? k.lineTo(X(Pts[i][0]), Y(Pts[i][1])) : k.moveTo(X(Pts[i][0]), Y(Pts[i][1]))); k.closePath(); k.fillStyle = alpha(C.accent, 0.08); k.fill(); }
      for (let j = 1; j < st.length; j++) seg(k, X(Pts[st[j - 1]][0]), Y(Pts[st[j - 1]][1]), X(Pts[st[j]][0]), Y(Pts[st[j]][1]), C.accent, 2.5);
      if (!done && fr.cand !== undefined && st.length) {
        const top = st[st.length - 1];
        if (S.alg === "chain") seg(k, X(Pts[top][0]), Y(Pts[top][1]), X(Pts[fr.cand][0]), Y(Pts[fr.cand][1]), fr.pop ? (C.bad || C.accent) : C.data, 1.5, [4, 3]);
        else { seg(k, X(Pts[top][0]), Y(Pts[top][1]), X(Pts[fr.best][0]), Y(Pts[fr.best][1]), C.data, 2); seg(k, X(Pts[top][0]), Y(Pts[top][1]), X(Pts[fr.cand][0]), Y(Pts[fr.cand][1]), alpha(C.ink, 0.35), 1, [3, 3]); }
      }
      const onHull = new Set(st);
      Pts.forEach((p, i) => dot(k, X(p[0]), Y(p[1]), onHull.has(i) ? 5 : 3.5, onHull.has(i) ? C.accent : !done && i === fr.cand ? C.ink : alpha(C.data, 0.8), null));
      const n = Pts.length, h = hull.length;
      out.innerHTML = `${S.alg === "chain" ? "monotone chain (sort by x, then keep only left turns)" : "gift wrapping (from each hull point, scan all points for the most clockwise)"} · ${n} points · orientation tests <b>${fr.tests}</b>` +
        (done ? ` · hull has <b>${h}</b> points · ${S.alg === "chain" ? `O(n log n): sorting dominates; the scan does under 2·2n = ${4 * n} tests` : `O(nh): ${h} rounds of ${n - 1} tests`}` : (S.alg === "chain" && fr.pop ? " · a right turn: pop the middle point, it is inside" : ""));
    }
    return { el: root, tick(dt) { draw(dt); } };
  });
})();
