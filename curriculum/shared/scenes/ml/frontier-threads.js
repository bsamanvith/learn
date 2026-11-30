// Figures for the frontier reading-line chapters. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, panes, boxIn, label, knobs, wire, axes, path, stepTween } = L;

  // ---------- State-space and hybrids · associative recall with a fixed-size state ----------
  // As in the chapter's code: n pairs of random unit keys and values in R^d. Softmax attention
  // (temperature 0.05) keeps every pair; linear attention sums them into S = Σ v kᵀ; the delta rule
  // writes S ← S + (v − S k) kᵀ pair by pair. A query counts as recalled when the output is closest
  // (by dot product) to the right value. Left: accuracy against n. Right: accuracy by position in the
  // sequence (oldest pair first) at the chosen n.
  L.register("recall-capacity", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 32, n: 64, tween: null };
    const show = knobs(root, S, 0);
    const NS = [4, 8, 16, 32, 64, 128, 256, 512], TR = 3, cols = { softmax: C.muted, linear: C.data, delta: C.accent };
    let seed = 1, key = "", curve, pos;
    const unit = (r, m, d) => Array.from({ length: m }, () => { const x = Array.from({ length: d }, () => gauss(r)); const z = Math.hypot(...x); return x.map(v => v / z); });
    const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
    function run(n, d, r) {
      const K = unit(r, n, d), V = unit(r, n, d), hit = { softmax: new Array(n).fill(0), linear: new Array(n).fill(0), delta: new Array(n).fill(0) };
      const decode = (o, j) => { let best = -1, bv = -Infinity; for (let i = 0; i < n; i++) { const v = dot(o, V[i]); if (v > bv) { bv = v; best = i; } } return best === j ? 1 : 0; };
      const Sl = Array.from({ length: d }, () => new Array(d).fill(0)), Sd = Array.from({ length: d }, () => new Array(d).fill(0));
      for (let i = 0; i < n; i++) {
        const k = K[i], v = V[i], Sk = Sd.map(row => dot(row, k));
        for (let a = 0; a < d; a++) { const e = v[a] - Sk[a]; for (let b = 0; b < d; b++) { Sl[a][b] += v[a] * k[b]; Sd[a][b] += e * k[b]; } }
      }
      for (let j = 0; j < n; j++) {
        const q = K[j], w = K.map(k => dot(k, q) / 0.05), m = Math.max(...w), e = w.map(x => Math.exp(x - m)), z = e.reduce((s, x) => s + x, 0);
        const os = new Array(d).fill(0); for (let i = 0; i < n; i++) if (e[i] / z > 1e-6) for (let a = 0; a < d; a++) os[a] += e[i] / z * V[i][a];
        hit.softmax[j] = decode(os, j); hit.linear[j] = decode(Sl.map(row => dot(row, q)), j); hit.delta[j] = decode(Sd.map(row => dot(row, q)), j);
      }
      return hit;
    }
    wire(root, S, { resample: () => { seed++; key = ""; } }, () => {});
    function compute() {
      const d = Math.round(S.d), n = Math.round(S.n), r = rng(seed * 131 + d);
      curve = { softmax: [], linear: [], delta: [] };
      for (const m of NS) { const acc = { softmax: 0, linear: 0, delta: 0 }; for (let t = 0; t < TR; t++) { const h = run(m, d, r); for (const k in acc) acc[k] += h[k].reduce((s, x) => s + x, 0) / m / TR; } for (const k in acc) curve[k].push([Math.log2(m), acc[k]]); }
      const B = 8, acc = { softmax: new Array(B).fill(0), linear: new Array(B).fill(0), delta: new Array(B).fill(0) };
      for (let t = 0; t < 4; t++) { const h = run(n, d, r); for (const k in acc) for (let j = 0; j < n; j++) acc[k][Math.min(B - 1, Math.floor(j * B / n))] += h[k][j] / (4 * n / B); }
      pos = acc;
    }
    function draw() {
      const k2 = `${Math.round(S.d)}|${Math.round(S.n)}|${seed}`; if (k2 !== key) { key = k2; compute(); }
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.2 }), k = P.k, d = Math.round(S.d), n = Math.round(S.n);
      const A = boxIn(P.a, 2, 9, 0, 1, 40, 26, 22, 34);
      axes(k, A, { xs: [2, 3, 4, 5, 6, 7, 8, 9], ys: [0, 0.5, 1], fx: v => String(2 ** v), fy: v => fmt(v, 1), xl: "pairs stored n (log scale) →", grid: true });
      label(k, `recall accuracy, state size d = ${d}`, A.left, P.a.y + 8, { size: 12, color: C.ink, base: "middle" });
      k.strokeStyle = alpha(C.muted, 0.6); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(Math.log2(d)), A.top); k.lineTo(A.X(Math.log2(d)), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, "n = d", A.X(Math.log2(d)) + 4, A.top + 10, { size: 10.5 });
      const names = { softmax: "softmax attention", linear: "linear attention", delta: "delta rule" };
      const ends = Object.keys(curve).map(m => { path(k, A, curve[m], cols[m], m === "softmax" ? 1.8 : 2.4); return [A.Y(curve[m][curve[m].length - 1][1]), m]; }).sort((a, b) => a[0] - b[0]);
      for (let j = 1; j < ends.length; j++) ends[j][0] = Math.max(ends[j][0], ends[j - 1][0] + 13);
      ends.forEach(([y, m]) => label(k, names[m].split(" ")[0], A.X(9) - 4, y - 6, { align: "right", size: 11, color: cols[m] }));
      const Bx = boxIn(P.b, 0, 8, 0, 1, 40, 26, 22, 34);
      axes(k, Bx, { xs: [0, 8], ys: [0, 0.5, 1], fx: v => v ? "newest" : "oldest", fy: v => fmt(v, 1), xl: "position of the pair in the sequence →", grid: true });
      label(k, `accuracy by position, n = ${n}`, Bx.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      ["linear", "delta"].forEach((m, j) => pos[m].forEach((v, i) => { k.fillStyle = alpha(cols[m], 0.8); const w = (Bx.X(1) - Bx.X(0)) / 2 - 2; k.fillRect(Bx.X(i) + 1 + j * (w + 1), Bx.Y(v), w, Bx.Y(0) - Bx.Y(v)); }));
      label(k, "linear", Bx.left + 4, Bx.top + 12, { size: 11, color: cols.linear }); label(k, "delta rule", Bx.left + 52, Bx.top + 12, { size: 11, color: cols.delta });
      const avg = m => pos[m].reduce((s, x) => s + x, 0) / pos[m].length;
      out.innerHTML = `d = ${d}, n = ${n} · softmax attention <b>${fmt(avg("softmax"), 2)}</b> (it keeps all n pairs) · linear attention <b>${fmt(avg("linear"), 2)}</b>, crosstalk about √(n/d) = ${fmt(Math.sqrt(n / d), 2)} · delta rule <b>${fmt(avg("delta"), 2)}</b>: newest pairs ${fmt(pos.delta[7], 2)}, oldest ${fmt(pos.delta[0], 2)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
