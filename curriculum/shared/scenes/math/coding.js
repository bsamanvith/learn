// Scene for the coding-and-compression tour (math/information/coding-and-compression): build a Huffman
// tree merge by merge, then watch block coding approach the entropy.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, wire, boxIn, axes, path, curve } = L;
  const H = p => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0);
  const zipf = (() => { const w = [1, 2, 3, 4, 5, 6, 7, 8].map(i => 1 / i), z = w.reduce((s, v) => s + v, 0); return w.map(v => v / z); })();
  const PRESETS = {
    skewed: { p: [0.4, 0.2, 0.2, 0.1, 0.1], names: "ABCDE" },
    dyadic: { p: [0.5, 0.25, 0.125, 0.125], names: "ABCD" },
    zipf: { p: zipf, names: "ABCDEFGH" },
    peaked: { p: [0.9, 0.05, 0.05], names: "ABC" },
  };

  // Huffman merges with a binary heap; ties broken by node id. Returns the parent of each node and the merge order.
  function huffman(p) {
    const n = p.length, w = [...p], par = new Array(2 * n - 1).fill(-1), kids = [], heap = [];
    const less = (a, b) => w[a] < w[b] || (w[a] === w[b] && a < b);
    const push = i => { heap.push(i); let c = heap.length - 1; while (c > 0) { const q = (c - 1) >> 1; if (less(heap[c], heap[q])) { [heap[c], heap[q]] = [heap[q], heap[c]]; c = q; } else break; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === c) break; [heap[c], heap[m]] = [heap[m], heap[c]]; c = m; } } return top; };
    for (let i = 0; i < n; i++) push(i);
    for (let j = n; j < 2 * n - 1; j++) { const a = pop(), b = pop(); w[j] = w[a] + w[b]; par[a] = j; par[b] = j; kids.push([a, b]); push(j); }
    const len = p.map((_, i) => { let d = 0, x = i; while (par[x] >= 0) { x = par[x]; d++; } return d; });
    return { w, par, kids, len };
  }
  // Average Huffman length per symbol for i.i.d. blocks of length m.
  function blockRate(p, m) {
    let probs = [1];
    for (let t = 0; t < m; t++) { const nx = []; for (const a of probs) for (const b of p) nx.push(a * b); probs = nx; }
    const { len } = huffman(probs);
    return probs.reduce((s, q, i) => s + q * len[i], 0) / m;
  }
  const cache = {};
  function prep(key) {
    if (cache[key]) return cache[key];
    const { p, names } = PRESETS[key], n = p.length, hf = huffman(p);
    // Layout: in-order leaf positions, internal nodes at the mean of their children, y = depth.
    const root = 2 * n - 2, x = new Array(2 * n - 1), depth = new Array(2 * n - 1), code = new Array(n);
    let next = 0;
    (function walk(v, d, c) {
      depth[v] = d;
      if (v < n) { x[v] = next++; code[v] = c; return; }
      const [a, b] = hf.kids[v - n];
      walk(a, d + 1, c + "0"); walk(b, d + 1, c + "1"); x[v] = (x[a] + x[b]) / 2;
    })(root, 0, "");
    const mmax = Math.max(1, Math.floor(Math.log(6000) / Math.log(n)));
    const rates = []; for (let m = 1; m <= Math.min(mmax, 8); m++) rates.push([m, blockRate(p, m)]);
    return (cache[key] = { p, names, n, hf, x, depth, code, root, rates, H: H(p), Lbar: p.reduce((s, q, i) => s + q * hf.len[i], 0) });
  }

  L.register("huffbuild", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { src: "skewed", step: 0, playing: true };
    let acc = 0;
    wire(root, S, { play: () => { const T = prep(S.src); if (S.step >= T.n - 1) S.step = 0; S.playing = !S.playing; }, step: () => { const T = prep(S.src); S.playing = false; S.step = S.step >= T.n - 1 ? 0 : S.step + 1; } }, () => { S.step = 0; acc = 0; S.playing = true; });
    function draw() {
      const T = prep(S.src), { k, a, b } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.7 });
      const n = T.n, done = S.step >= n - 1, maxD = Math.max(...T.hf.len);
      // Left: the tree so far. Nodes created by the first S.step merges are visible.
      const padX = 26, top = a.y + 22, bot = a.y + a.h - 46;
      const X = v => a.x + padX + (n === 1 ? 0.5 : T.x[v] / (n - 1)) * (a.w - 2 * padX), Y = v => top + (T.depth[v] / maxD) * (bot - top);
      const visible = v => v < n || v - n < S.step;
      const roots = []; for (let v = 0; v < 2 * n - 1; v++) if (visible(v) && !(T.hf.par[v] >= 0 && visible(T.hf.par[v]))) roots.push(v);
      const nextPair = done ? [] : T.hf.kids[S.step];
      k.lineWidth = 1.6;
      for (let j = n; j < 2 * n - 1; j++) if (visible(j)) {
        T.hf.kids[j - n].forEach((c, bit) => {
          k.strokeStyle = alpha(C.ink, 0.55); k.beginPath(); k.moveTo(X(j), Y(j)); k.lineTo(X(c), Y(c)); k.stroke();
          label(k, String(bit), (X(j) + X(c)) / 2 + (bit ? 6 : -6), (Y(j) + Y(c)) / 2, { align: bit ? "left" : "right", base: "middle", size: 10, color: C.muted });
        });
      }
      const r = Math.max(9, Math.min(15, (a.w - 2 * padX) / (2.6 * n)));
      for (let v = 0; v < 2 * n - 1; v++) if (visible(v)) {
        const hot = nextPair.includes(v), isRoot = roots.includes(v);
        L.dot(k, X(v), Y(v), r, v < n ? alpha(C.data, 0.25) : alpha(C.accent, 0.22), hot ? C.accent : isRoot ? C.ink : alpha(C.ink, 0.4), hot ? 2.6 : 1.2);
        label(k, fmt(T.hf.w[v], 2).replace(/^0\./, "."), X(v), Y(v), { align: "center", base: "middle", size: 10, color: C.ink });
        if (v < n) {
          label(k, T.names[v], X(v), Y(v) + r + 12, { align: "center", size: 12, color: C.ink });
          label(k, done ? T.code[v] : "", X(v), Y(v) + r + 26, { align: "center", size: 11, color: C.accent });
        }
      }
      label(k, done ? "done: read each codeword from root to leaf" : `merge ${S.step + 1} of ${n - 1}: join the two lightest (ringed)`, a.x + 4, a.y + 6, { base: "top", size: 11, color: C.muted });
      // Right: bits per symbol with Huffman on blocks of m symbols.
      const ys = T.rates.map(r2 => r2[1]), mMax = T.rates.length;
      const y0 = Math.max(0, T.H - 0.15 * (ys[0] - T.H + 0.2)), y1 = Math.max(ys[0], T.H + 0.3) + 0.08 * (ys[0] - T.H + 0.3);
      const B = boxIn(b, 0.5, mMax + 0.5, y0, y1, 44, 22, 12, 38);
      const yt = []; const sp = (y1 - y0) > 1.2 ? 0.5 : (y1 - y0) > 0.5 ? 0.2 : 0.1; for (let t = Math.ceil(y0 / sp) * sp; t <= y1 + 1e-9; t += sp) yt.push(+t.toFixed(2));
      axes(k, B, { xs: T.rates.map(r2 => r2[0]), ys: yt, fx: v => fmt(v, 0), fy: v => fmt(v, sp < 0.5 ? 1 : 1), xl: "block length m", grid: true });
      curve(k, B, () => T.H, 0.5, mMax + 0.5, C.ink, 1.4, { dash: [5, 4] });
      curve(k, B, m => T.H + 1 / m, 0.6, mMax + 0.5, alpha(C.muted, 0.8), 1.2, { dash: [2, 3] });
      path(k, B, T.rates, C.accent, 2);
      for (const [m, v] of T.rates) L.dot(k, B.X(m), B.Y(v), 4, C.accent, C.panel, 1.5);
      label(k, "bits per symbol, Huffman on blocks", B.left + 4, B.top - 8, { size: 11, color: C.muted });
      label(k, `H = ${fmt(T.H, 3)}`, B.left + B.width - 4, B.Y(T.H) + 14, { align: "right", size: 11, color: C.ink });
      const kraft = T.hf.len.reduce((s, l) => s + 2 ** -l, 0);
      out.innerHTML = `p = (${T.p.map(v => fmt(v, 3)).join(", ")}) · entropy H = <b>${fmt(T.H, 3)}</b> bits · Huffman average length L = <b>${fmt(T.Lbar, 3)}</b> bits${done ? ` (lengths ${T.hf.len.join(", ")}, Kraft sum ${fmt(kraft, 3)})` : ""} · H ≤ L &lt; H + 1. `
        + (Math.abs(T.Lbar - T.H) < 1e-9 ? "Every probability is a power of 1/2, so the code meets the entropy exactly." : `Coding blocks of ${mMax} symbols gets to ${fmt(T.rates[mMax - 1][1], 3)} bits per symbol: the 1-bit overhead is shared across the block.`);
    }
    return { el: root, tick(dt) {
      const T = prep(S.src);
      if (S.playing && S.step < T.n - 1) { acc += (dt || 16) / 1000; if (acc > 1.1) { acc = 0; S.step++; } }
      draw();
    } };
  });
})();
