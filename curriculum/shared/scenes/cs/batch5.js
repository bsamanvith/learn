// Tour and playground figures for CS core, batch 5: Bloom filters, streaming sketches (Misra–Gries and
// count–min), suffix arrays, and parallel prefix sums. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, C, alpha, fit, label, dot, knobs, wire, panes } = L;
  const narrowOf = cv => cv.clientWidth < 600;
  function rrect(k, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function cell(k, x, y, w, h, fill, stroke, text, tcolor, size) {
    rrect(k, x, y, w, h, Math.min(3, w / 5)); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = 1; k.stroke(); }
    if (text !== undefined && text !== null && w >= 9) label(k, String(text), x + w / 2, y + h / 2 + 0.5, { align: "center", base: "middle", size: size || Math.min(12, Math.max(8, w * 0.45)), color: tcolor || C.ink });
  }
  function seg(k, x1, y1, x2, y2, color, lw = 1.5, dash = null) { k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); k.setLineDash([]); }
  function setPlay(root, on, a = "play", t = ["Play", "Pause"]) { const b = root.querySelector(`[data-act="${a}"]`); if (b) b.textContent = on ? t[1] : t[0]; }
  function clock(root, S, n, ms) {
    let acc = 0;
    return dt => { if (!S.play) return; acc += dt || 0; const per = typeof ms === "function" ? ms() : ms; while (acc > per) { acc -= per; if (S.i < n()) S.i++; else { S.play = false; setPlay(root, false); acc = 0; break; } } };
  }
  // A seeded 32-bit string hash (FNV-1a with a seed mixed in).
  function hash(str, seed) { let h = (2166136261 ^ Math.imul(seed + 1, 0x9e3779b1)) >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; return h >>> 0; }

  // ---------- Bloom filter ----------
  const WORDS = ["apple", "brick", "cloud", "delta", "ember", "flint", "grape", "harbor", "iris", "jungle", "kettle", "lemon", "maple", "nectar", "orbit", "pepper", "quartz", "raven", "sable", "tulip", "umber", "velvet", "willow", "xenon", "yarrow", "zephyr",
    "amber", "basil", "cedar", "dune", "eagle", "fern", "garnet", "hazel", "indigo", "jade", "kiwi", "lotus", "mango", "nutmeg", "olive", "pine", "quill", "river", "sage", "thyme", "ultra", "vine", "wren", "yew"];
  L.register("cs-bloom", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 96, k: 3, n: 0, last: null, q: 0 };
    knobs(root, S, 0);
    let bits = [];
    function rebuild() { bits = new Array(Math.round(S.m)).fill(0); for (let i = 0; i < S.n; i++) for (const b of idx(WORDS[i])) bits[b] = 1; }
    const idx = w => Array.from({ length: Math.round(S.k) }, (_, j) => hash(w, j) % Math.round(S.m));
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.last = null; rebuild(); }));
    function query() {
      // query a word never inserted
      const w = "probe-" + S.q++, b = idx(w), hit = b.every(x => bits[x]);
      S.last = { w, b, kind: "query", hit };
    }
    wire(root, S, {
      add: () => { if (S.n < WORDS.length) { const w = WORDS[S.n++]; const b = idx(w); b.forEach(x => bits[x] = 1); S.last = { w, b, kind: "add" }; } },
      add10: () => { for (let t = 0; t < 10 && S.n < WORDS.length; t++) { const w = WORDS[S.n++]; idx(w).forEach(x => bits[x] = 1); } S.last = null; },
      query,
      reset: () => { S.n = 0; S.last = null; rebuild(); },
    });
    rebuild(); for (let t = 0; t < 12; t++) { const w = WORDS[S.n++]; idx(w).forEach(x => bits[x] = 1); } query();
    function draw() {
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.15 }), k = P.k, a = P.a, b = P.b;
      const m = Math.round(S.m), kk = Math.round(S.k), per = nr ? 16 : Math.min(24, Math.ceil(Math.sqrt(m * 2.2))), rows = Math.ceil(m / per);
      const cw = Math.min(26, (a.w - 4) / per), ch = Math.min(26, (a.h - 30) / rows), s = Math.min(cw, ch);
      const ox = a.x + (a.w - s * per) / 2, oy = a.y + 22;
      label(k, `bit array, m = ${m}`, a.x + 2, a.y + 12, { size: 11 });
      const mark = new Set(S.last ? S.last.b : []);
      for (let i = 0; i < m; i++) {
        const x = ox + (i % per) * s, y = oy + Math.floor(i / per) * s, on = bits[i], hl = mark.has(i);
        cell(k, x + 1, y + 1, s - 2, s - 2, on ? alpha(C.accent, hl ? 0.95 : 0.55) : alpha(C.ink, 0.05), hl ? (S.last.kind === "query" && !on ? C.bad || C.ink : C.ink) : alpha(C.ink, 0.15), s >= 16 ? on : null, on ? "#fff" : C.muted, 9);
      }
      // right: false-positive probability against the number of insertions
      const n = S.n, N = WORDS.length, X = x => b.x + 40 + x / N * (b.w - 54), Y = y => b.y + b.h - 28 - y * (b.h - 50);
      seg(k, X(0), Y(0), X(N), Y(0), alpha(C.ink, 0.4), 1); seg(k, X(0), Y(0), X(0), Y(1), alpha(C.ink, 0.4), 1);
      [0, 0.5, 1].forEach(t => label(k, t.toFixed(1), X(0) - 6, Y(t) + 4, { align: "right", size: 10 }));
      [0, 25, 50].forEach(t => label(k, String(t), X(t), Y(0) + 14, { align: "center", size: 10 }));
      label(k, "items inserted", X(N / 2), Y(0) + 26, { align: "center", size: 10 });
      label(k, "false-positive rate", b.x + 2, b.y + 12, { size: 11 });
      k.beginPath(); for (let t = 0; t <= N; t++) { const p = Math.pow(1 - Math.exp(-kk * t / m), kk); t ? k.lineTo(X(t), Y(p)) : k.moveTo(X(t), Y(p)); } k.strokeStyle = C.data; k.lineWidth = 2; k.stroke();
      const ones = bits.reduce((s, x) => s + x, 0), fp = Math.pow(ones / m, kk);
      dot(k, X(n), Y(fp), 5, C.accent, null);
      const kopt = Math.max(1, Math.round(m / Math.max(1, n) * Math.LN2));
      out.innerHTML = `n = <b>${n}</b> words in m = ${m} bits with k = ${kk} hashes · ${ones} bits set · estimated false-positive probability now <b>${(100 * fp).toFixed(1)}%</b> (formula (1 − e<sup>−kn/m</sup>)<sup>k</sup> = ${(100 * Math.pow(1 - Math.exp(-kk * n / m), kk)).toFixed(1)}%)` +
        (S.last ? ` · ${S.last.kind === "add" ? `added “${S.last.w}”: set bits ${S.last.b.join(", ")}` : `asked for “${S.last.w}”, never added: bits ${S.last.b.join(", ")} → ${S.last.hit ? "<b>all set: a false positive</b>" : "some bit is 0: correctly “no”"}`}` : "") +
        ` · best k for this n ≈ ${kopt}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- streaming: Misra–Gries and count–min on a skewed stream ----------
  L.register("cs-sketch", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "mg", i: 0, play: false, seed: 1 };
    const U = 40, N = 800, KMG = 7, D = 3, W = 12;
    let stream = [], cached = null;
    function makeStream() {
      cached = null;
      const r = rng(S.seed * 131 + 7), w = Array.from({ length: U }, (_, j) => 1 / Math.pow(j + 1, 1.15)), tot = w.reduce((s, x) => s + x, 0);
      const perm = Array.from({ length: U }, (_, j) => j); for (let j = U - 1; j > 0; j--) { const t = Math.floor(r() * (j + 1)); [perm[j], perm[t]] = [perm[t], perm[j]]; }
      stream = Array.from({ length: N }, () => { let u = r() * tot, j = 0; while (u > w[j]) { u -= w[j]; j++; } return perm[Math.min(j, U - 1)]; });
    }
    function state(t) {
      if (cached && cached.t === t) return cached;
      const tr = new Array(U).fill(0), mg = new Map(), cm = Array.from({ length: D }, () => new Array(W).fill(0));
      for (let s = 0; s < t; s++) {
        const x = stream[s]; tr[x]++;
        if (mg.has(x)) mg.set(x, mg.get(x) + 1); else if (mg.size < KMG) mg.set(x, 1); else { for (const [y, c] of [...mg]) { if (c === 1) mg.delete(y); else mg.set(y, c - 1); } }
        for (let d = 0; d < D; d++) cm[d][hash("i" + x, d) % W]++;
      }
      const est = x => S.alg === "mg" ? (mg.get(x) || 0) : Math.min(...Array.from({ length: D }, (_, d) => cm[d][hash("i" + x, d) % W]));
      cached = { t, tr, mg, cm, est };
      return cached;
    }
    const tick = clock(root, S, () => N, 12);
    wire(root, S, {
      play: () => { if (S.i >= N) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); S.i = Math.min(N, (S.i >= N ? 0 : S.i) + 50); },
      shuffle: () => { S.seed++; makeStream(); S.i = 0; S.play = true; setPlay(root, true); },
    }, () => {});
    makeStream(); S.i = N;
    function draw(dt) {
      tick(dt);
      const P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.2 }), k = P.k, a = P.a, b = P.b, st = state(S.i), n = S.i;
      const top = Array.from({ length: U }, (_, j) => j).sort((x, y) => st.tr[y] - st.tr[x]).slice(0, 14);
      const mx = Math.max(10, ...st.tr, ...top.map(st.est)), bw = (a.w - 40) / top.length, Y = v => a.y + a.h - 24 - v / mx * (a.h - 48);
      label(k, "Top counts: bars · estimates: marks", a.x + 2, a.y + 12, { size: 11 });
      seg(k, a.x + 30, Y(0), a.x + a.w, Y(0), alpha(C.ink, 0.4), 1);
      top.forEach((x, j) => {
        const cx = a.x + 34 + j * bw; k.fillStyle = alpha(C.data, 0.55); k.fillRect(cx + 2, Y(st.tr[x]), bw - 4, Y(0) - Y(st.tr[x]));
        const e = st.est(x); seg(k, cx, Y(e), cx + bw, Y(e), C.accent, 3);
        label(k, String(x), cx + bw / 2, Y(0) + 13, { align: "center", size: 9 });
      });
      label(k, String(mx), a.x + 26, Y(mx) + 4, { align: "right", size: 9 });
      if (S.alg === "mg") {
        label(k, `Misra–Gries: ${KMG} counters`, b.x + 2, b.y + 12, { size: 11 });
        const items = [...st.mg].sort((p, q) => q[1] - p[1]), rh = Math.min(26, (b.h - 30) / KMG);
        for (let j = 0; j < KMG; j++) { const it = items[j]; cell(k, b.x + 4, b.y + 22 + j * rh, 46, rh - 4, alpha(C.ink, 0.06), alpha(C.ink, 0.2), it ? "item " + it[0] : "—", C.ink, 10); if (it) { const w = (b.w - 84) * it[1] / Math.max(1, items[0][1]); k.fillStyle = alpha(C.accent, 0.7); k.fillRect(b.x + 56, b.y + 22 + j * rh + 2, w, rh - 8); label(k, String(it[1]), b.x + 58 + w, b.y + 22 + j * rh + rh / 2, { base: "middle", size: 10 }); } }
      } else {
        label(k, `count–min: ${D} rows × ${W} counters`, b.x + 2, b.y + 12, { size: 11 });
        const cw = (b.w - 8) / W, ch = Math.min(34, (b.h - 30) / D), mxc = Math.max(1, ...st.cm.flat());
        for (let d = 0; d < D; d++) for (let w = 0; w < W; w++) { const v = st.cm[d][w]; cell(k, b.x + 4 + w * cw, b.y + 22 + d * ch, cw - 2, ch - 3, alpha(C.accent, 0.08 + 0.75 * v / mxc), alpha(C.ink, 0.15), cw > 22 ? v : null, v / mxc > 0.6 ? "#fff" : C.ink, 9); }
      }
      let maxErr = 0; for (let x = 0; x < U; x++) maxErr = Math.max(maxErr, Math.abs(st.est(x) - st.tr[x]));
      out.innerHTML = `${n} of ${N} items read · ` + (S.alg === "mg"
        ? `Misra–Gries never overestimates, and undercounts by at most n/(k+1) = ${(n / (KMG + 1)).toFixed(0)}; largest error now <b>${maxErr}</b>. Any item with more than n/(k+1) occurrences must hold a counter.`
        : `count–min never underestimates; for a fixed key with independent uniform row hashes, error ≤ e·n/w = ${(Math.E * n / W).toFixed(0)} with probability at least 1 − e<sup>−d</sup>; largest error now <b>${maxErr}</b>`) + ` · memory: ${S.alg === "mg" ? KMG + " counters" : D * W + " counters"} for ${U} distinct items`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- suffix array: sorted suffixes, LCP, and binary search ----------
  const SA_SETS = { banana: ["banana$", ["ana", "na", "nab"]], mississippi: ["mississippi$", ["ssi", "issi", "pi"]], abracadabra: ["abracadabra$", ["abra", "a", "cad"]] };
  L.register("cs-suffix", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { text: root.dataset.text || "banana", pat: 0, i: 0, play: false };
    let T = "", P = "", sa = [], lcp = [], frames = [];
    function solve() {
      T = SA_SETS[S.text][0]; P = SA_SETS[S.text][1][S.pat % 3];
      sa = Array.from({ length: T.length }, (_, i) => i).sort((x, y) => T.slice(x) < T.slice(y) ? -1 : 1);
      lcp = sa.map((s, i) => { if (!i) return 0; const a = T.slice(sa[i - 1]), b = T.slice(s); let l = 0; while (l < a.length && a[l] === b[l]) l++; return l; });
      frames = [];
      const pre = i => T.slice(sa[i], sa[i] + P.length);
      let lo = 0, hi = sa.length; while (lo < hi) { const mid = (lo + hi) >> 1; frames.push({ lo, hi, mid, which: "first" }); if (pre(mid) < P) lo = mid + 1; else hi = mid; }
      const first = lo; hi = sa.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; frames.push({ lo, hi, mid, which: "last" }); if (pre(mid) <= P) lo = mid + 1; else hi = mid; }
      frames.push({ done: true, first, last: lo });
    }
    const tick = clock(root, S, () => frames.length, 700);
    wire(root, S, {
      play: () => { if (S.i >= frames.length) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); S.i = S.i >= frames.length ? 1 : S.i + 1; },
      pattern: () => { S.pat++; solve(); S.i = 0; S.play = true; setPlay(root, true); },
    }, () => { S.pat = 0; solve(); S.i = 0; S.play = true; setPlay(root, true); });
    solve(); S.i = frames.length;
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), n = T.length, { k, W, H } = fit(cv, nr ? 1.15 : 0.5);
      const fr = S.i ? frames[S.i - 1] : null, rh = Math.min(26, (H - 30) / n), cw = Math.min(nr ? 20 : 24, (W - 150) / n);
      const x0 = nr ? 86 : 104, y0 = 22;
      label(k, "i", 12, 14, { size: 10, align: "center" }); label(k, "SA[i]", 39, 14, { size: 10, align: "center" }); label(k, "LCP", x0 - 18, 14, { size: 10, align: "center" }); label(k, "suffix", x0, 14, { size: 10 });
      for (let i = 0; i < n; i++) {
        const y = y0 + i * rh, inRange = fr && !fr.done && i >= fr.lo && i < fr.hi, isMid = fr && !fr.done && i === fr.mid, hit = fr && fr.done && i >= fr.first && i < fr.last;
        if (hit || inRange) { k.fillStyle = hit ? alpha(C.accent, 0.18) : alpha(C.data, 0.08); k.fillRect(0, y, W, rh - 1); }
        label(k, String(i), 12, y + rh / 2 + 1, { base: "middle", size: 10, align: "center" });
        label(k, String(sa[i]), 39, y + rh / 2 + 1, { base: "middle", size: 10, align: "center" });
        label(k, String(lcp[i]), x0 - 18, y + rh / 2 + 1, { base: "middle", size: 10, align: "center", color: C.muted });
        const suf = T.slice(sa[i]);
        for (let j = 0; j < suf.length; j++) {
          const match = (hit || isMid) && j < P.length && suf[j] === P[j];
          cell(k, x0 + j * cw, y + 1, cw - 2, rh - 3, match ? alpha(C.accent, hit ? 0.8 : 0.45) : j < lcp[i] ? alpha(C.ink, 0.1) : alpha(C.ink, 0.03), isMid ? C.ink : null, suf[j], match && hit ? "#fff" : C.ink, Math.min(12, cw * 0.55));
        }
        if (isMid) label(k, "◀ mid", x0 + suf.length * cw + 6, y + rh / 2 + 1, { base: "middle", size: 10, color: C.ink });
      }
      const occ = fr && fr.done ? sa.slice(fr.first, fr.last).sort((a, b) => a - b) : [];
      out.innerHTML = `text “${T}” (n = ${n}), pattern “<b>${P}</b>” · ` + (!fr ? "press Play to search" : fr.done ? `row interval [${fr.first}, ${fr.last}): <b>${fr.last - fr.first}</b> occurrence${fr.last - fr.first === 1 ? "" : "s"}, at positions ${occ.join(", ") || "none"} · ${frames.length - 1} comparisons, each O(m): O(m log n)` : `binary search for the ${fr.which} suffix starting with “${P}”: range [${fr.lo}, ${fr.hi}), comparing row ${fr.mid}`) + " · grey: shared prefix with the row above (the LCP)";
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- parallel prefix sums: Hillis–Steele and Blelloch ----------
  L.register("cs-scan", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alg: root.dataset.alg || "hs", i: 0, play: false };
    const N = 16, A = [3, 1, 7, 0, 4, 1, 6, 3, 2, 5, 0, 8, 1, 2, 6, 4];
    let levels = [];
    function solve() {
      levels = [{ v: A.slice(), ops: [], title: "input" }];
      if (S.alg === "hs") {
        let v = A.slice();
        for (let d = 1; d < N; d *= 2) { const ops = [], w = v.slice(); for (let i = d; i < N; i++) { w[i] = v[i] + v[i - d]; ops.push([i - d, i]); } v = w; levels.push({ v: v.slice(), ops, title: `add from ${d} left` }); }
      } else {
        const v = A.slice();
        for (let d = 1; d < N; d *= 2) { const ops = []; for (let i = 2 * d - 1; i < N; i += 2 * d) { v[i] += v[i - d]; ops.push([i - d, i]); } levels.push({ v: v.slice(), ops, title: `up-sweep, stride ${2 * d}` }); }
        v[N - 1] = 0; levels.push({ v: v.slice(), ops: [], title: "clear the root" });
        for (let d = N / 2; d >= 1; d /= 2) { const ops = []; for (let i = 2 * d - 1; i < N; i += 2 * d) { const t = v[i - d]; v[i - d] = v[i]; v[i] += t; ops.push([i - d, i], [i, i - d]); } levels.push({ v: v.slice(), ops, title: `down-sweep, stride ${2 * d}` }); }
      }
    }
    const tick = clock(root, S, () => levels.length - 1, 900);
    wire(root, S, {
      play: () => { if (S.i >= levels.length - 1) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); S.i = S.i >= levels.length - 1 ? 0 : S.i + 1; },
      reset: () => { S.play = false; setPlay(root, false); S.i = 0; },
    }, () => { solve(); S.i = 0; S.play = true; setPlay(root, true); });
    solve(); S.i = levels.length - 1;
    function draw(dt) {
      tick(dt);
      const nr = narrowOf(cv), rowsN = levels.length, { k, W, H } = fit(cv, nr ? 1.2 : 0.5);
      const lw = nr ? 0 : 130, cw = (W - lw - 8) / N, rh = Math.min(40, (H - 10) / rowsN), cs = Math.min(cw - 3, rh * 0.62);
      const cx = i => lw + 4 + i * cw + cw / 2, cy = r => 6 + r * rh + rh / 2;
      let work = 0;
      for (let r = 0; r <= S.i; r++) {
        const lv = levels[r];
        if (r) { work += S.alg === "hs" ? lv.ops.length : lv.ops.length / (lv.title.startsWith("down") ? 2 : 1); lv.ops.forEach(([f, t]) => seg(k, cx(f), cy(r - 1) + cs / 2, cx(t), cy(r) - cs / 2, r === S.i ? C.accent : alpha(C.ink, 0.25), r === S.i ? 1.6 : 1)); }
        const changed = new Set(lv.ops.map(o => o[1]));
        lv.v.forEach((x, i) => cell(k, cx(i) - cs / 2, cy(r) - cs / 2, cs, cs, r === S.i && changed.has(i) ? alpha(C.accent, 0.85) : alpha(C.data, r === 0 ? 0.12 : 0.2), alpha(C.ink, 0.2), x, r === S.i && changed.has(i) ? "#fff" : C.ink, Math.min(12, cs * 0.5)));
        if (!nr) label(k, lv.title, 4, cy(r) + 4, { size: 10 });
      }
      const span = S.alg === "hs" ? Math.log2(N) : 2 * Math.log2(N), totalWork = S.alg === "hs" ? N * Math.log2(N) - (N - 1) : 2 * (N - 1);
      out.innerHTML = `${S.alg === "hs" ? "Hillis–Steele (inclusive scan)" : "Blelloch (exclusive scan: up-sweep, then down-sweep)"} on n = ${N} · step ${S.i} of ${levels.length - 1}${nr && S.i ? " (" + levels[S.i].title + ")" : ""} · additions so far <b>${work}</b> · in total: work ${totalWork}, span ${span} steps` +
        (S.alg === "hs" ? " · simple and shallow, but Θ(n log n) work, more than the n − 1 of a sequential loop" : " · work-efficient: about 2n additions, like the sequential loop, in 2 log n steps");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });
})();
