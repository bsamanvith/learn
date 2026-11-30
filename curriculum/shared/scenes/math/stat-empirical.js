// Scenes for empirical processes (math/statistics/empirical-processes).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Kolmogorov distribution: P(sup|B| > x) and its density.
  const ksSf = x => { if (x < 0.2) return 1; let s = 0; for (let k = 1; k < 60; k++) s += (k % 2 ? 2 : -2) * Math.exp(-2 * k * k * x * x); return Math.min(1, s); };
  const ksPdf = x => { if (x < 0.25) return 0; let s = 0; for (let k = 1; k < 60; k++) s += (k % 2 ? 8 : -8) * k * k * x * Math.exp(-2 * k * k * x * x); return Math.max(0, s); };
  // The three source distributions: a sampler and the true CDF.
  const DIST = {
    unif: { nm: "uniform", lo: 0, hi: 1, draw: R => R(), F: x => Math.min(1, Math.max(0, x)) },
    expo: { nm: "exponential", lo: 0, hi: 4, draw: R => -Math.log(1 - R()), F: x => x <= 0 ? 0 : 1 - Math.exp(-x) },
    norm: { nm: "normal", lo: -3, hi: 3, draw: R => gauss(R), F: x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; } },
  };
  // sup |F_n - F| from sorted F(X_i).
  const ksStat = u => { const n = u.length; let d = 0; for (let i = 0; i < n; i++) d = Math.max(d, (i + 1) / n - u[i], u[i] - i / n); return d; };

  // ---------- the empirical CDF, the DKW band and the Kolmogorov limit ----------
  L.register("epdonsker", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 100, dist: "expo", seed: 1 };
    knobs(root, S, 0);
    let key = "", xs, D, hist;
    const REPS = 2000, lo = 0, hi = 2.4, bins = 32, bw = (hi - lo) / bins;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function refresh() {
      const d = DIST[S.dist], R = rng(70 + S.seed * 31 + S.n);
      xs = Array.from({ length: S.n }, () => d.draw(R)).sort((a, b) => a - b);
      D = []; for (let r = 0; r < REPS; r++) { const u = Array.from({ length: S.n }, () => d.F(d.draw(R))).sort((a, b) => a - b); D.push(Math.sqrt(S.n) * ksStat(u)); }
      hist = new Array(bins).fill(0); D.forEach(v => { const i = Math.floor((v - lo) / bw); if (i >= 0 && i < bins) hist[i]++; });
    }
    function draw() {
      const kk = `${S.n}|${S.dist}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const d = DIST[S.dist], n = S.n, eps = Math.sqrt(Math.log(40) / (2 * n));
      const { k, a, b, narrow } = panes(cv, { frac: 0.52, wide: 0.46, narrow: 2 });
      // Left: F_n (steps), F (line) and the 95% DKW band around F_n.
      const A = boxIn(a, d.lo, d.hi, 0, 1, 36, 46, 12, 36);
      axes(k, A, { xs: [d.lo, (d.lo + d.hi) / 2, d.hi], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "x", grid: true });
      const step = [], up = [], dn = []; let prev = 0;
      step.push([d.lo, 0]);
      xs.forEach((x, i) => { const c = Math.min(d.hi, Math.max(d.lo, x)); step.push([c, prev]); prev = (i + 1) / n; step.push([c, prev]); });
      step.push([d.hi, prev]);
      step.forEach(([x, y]) => { up.push([x, Math.min(1, y + eps)]); dn.push([x, Math.max(0, y - eps)]); });
      k.fillStyle = alpha(C.accent, 0.13); k.beginPath();
      up.forEach(([x, y], i) => i ? k.lineTo(A.X(x), A.Y(y)) : k.moveTo(A.X(x), A.Y(y)));
      for (let i = dn.length - 1; i >= 0; i--) k.lineTo(A.X(dn[i][0]), A.Y(dn[i][1]));
      k.closePath(); k.fill();
      const tr = []; for (let i = 0; i <= 200; i++) { const x = d.lo + (d.hi - d.lo) * i / 200; tr.push([x, d.F(x)]); }
      path(k, A, tr, C.ink, 1.6, [5, 4]);
      path(k, A, step, C.accent, 2);
      // Mark the largest gap.
      let g = 0, gx = 0, gy0 = 0, gy1 = 0;
      xs.forEach((x, i) => { const f = d.F(x); if ((i + 1) / n - f > g) { g = (i + 1) / n - f; gx = x; gy0 = f; gy1 = (i + 1) / n; } if (f - i / n > g) { g = f - i / n; gx = x; gy0 = i / n; gy1 = f; } });
      if (gx >= d.lo && gx <= d.hi) { k.strokeStyle = C.bad; k.lineWidth = 2.5; k.beginPath(); k.moveTo(A.X(gx), A.Y(gy0)); k.lineTo(A.X(gx), A.Y(gy1)); k.stroke(); }
      label(k, `F_n, n = ${n} (${d.nm}); dashed: F`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "band: 95% DKW; red: largest gap" : `shaded: F_n ± ${fmt(eps, 3)} (95% DKW); red: largest gap`, a.x + 4, a.y + 29, { size: 11 });
      // Right: histogram of sqrt(n) D_n against the Kolmogorov density.
      const B = boxIn(b, lo, hi, 0, 2.0, 36, 46, 12, 36);
      axes(k, B, { xs: [0, 0.5, 1, 1.5, 2], ys: [0, 1, 2], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "√n · sup |F_n − F|", grid: true });
      hist.forEach((c, i) => { const h = c / (REPS * bw); k.fillStyle = alpha(C.data, 0.55); k.fillRect(B.X(lo + i * bw) + 1, B.Y(h), B.X(bw) - B.X(0) - 2, B.Y(0) - B.Y(h)); });
      const den = []; for (let i = 0; i <= 160; i++) { const x = lo + (hi - lo) * i / 160; den.push([x, ksPdf(x)]); }
      path(k, B, den, C.ink, 2);
      k.strokeStyle = C.bad; k.lineWidth = 1.5; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(B.X(1.358), B.Y(0)); k.lineTo(B.X(1.358), B.Y(2)); k.stroke(); k.setLineDash([]);
      label(k, `${fmt(REPS, 0)} samples; line: Kolmogorov`, b.x + 4, b.y + 13, { size: 11 });
      label(k, "red: 95% point 1.358", b.x + 4, b.y + 29, { size: 11 });
      const ex = D.filter(v => v > 1.358).length / REPS, srt = D.slice().sort((p, q) => p - q);
      out.innerHTML = `This sample: largest gap <b>${fmt(g, 3)}</b>, so √n·D = ${fmt(Math.sqrt(n) * g, 3)}. The 95% DKW band has half-width √(log 40 / 2n) = <b>${fmt(eps, 3)}</b>. Over ${fmt(REPS, 0)} samples: median of √n·D ${fmt(srt[REPS >> 1], 3)} (limit 0.828), and ${fmt(100 * ex, 1)}% exceed 1.358 (limit 5%). Switch the distribution: the histogram does not change, because the statistic depends only on F(X<sub>i</sub>), which are uniform.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- worst misses over three classes, and their Rademacher averages ----------
  const NS = [10, 30, 100, 300, 1000, 3000, 10000];
  const CLS = { half: { nm: "half-lines", col: () => C.data }, int: { nm: "intervals", col: () => C.accent }, fin: { nm: "finite sets", col: () => C.bad } };
  // For uniform data, G(t) = F_n(t) − t; half-lines: max |G|, intervals: max G − min G (both over the jump points).
  function devs(u) {
    const n = u.length; let mx = -1, mn = 1, ix = 0, im = 0;
    for (let i = 0; i < n; i++) { const g1 = (i + 1) / n - u[i], g0 = i / n - u[i];
      if (g1 > mx) { mx = g1; ix = i; } if (g0 < mn) { mn = g0; im = i; } }
    return { half: Math.max(mx, -mn), int: Math.max(mx, 0) - Math.min(mn, 0), ix, im, mx, mn };
  }
  function radem(R, n) { let s = 0, mx = 0, mn = 0; for (let i = 0; i < n; i++) { s += R() < 0.5 ? 1 : -1; if (s > mx) mx = s; if (s < mn) mn = s; } return { half: Math.max(mx, -mn) / n, int: (mx - mn) / n }; }
  L.register("epclass", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cls: "int", n: 300, seed: 1 };
    knobs(root, S, 0);
    let key = "", curve = null, u;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function sim() {
      const R = rng(4242);
      curve = NS.map(n => { const reps = n > 1000 ? 60 : 200; let h = 0, it = 0, rh = 0, ri = 0;
        for (let r = 0; r < reps; r++) { const v = Array.from({ length: n }, () => R()).sort((p, q) => p - q), d = devs(v), z = radem(R, n); h += d.half; it += d.int; rh += z.half; ri += z.int; }
        return { n, half: h / reps, int: it / reps, rhalf: rh / reps, rint: ri / reps }; });
    }
    function draw() {
      if (!curve) sim();
      const kk = `${S.n}|${S.seed}`; if (kk !== key) { key = kk; const R = rng(11 + S.seed * 17 + S.n); u = Array.from({ length: S.n }, () => R()).sort((p, q) => p - q); }
      const n = S.n, d = devs(u);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 2 });
      // Left: the path G(t) = F_n(t) − t and the worst set of the chosen class.
      const ym = S.cls === "fin" ? 1 : Math.max(0.05, Math.ceil(Math.max(d.mx, -d.mn) * 1.25 * 20) / 20);
      const A = boxIn(a, 0, 1, -ym, ym, 44, 46, 12, 36);
      axes(k, A, { xs: [0, 0.5, 1], ys: [-ym, 0, ym], fx: v => fmt(v, 1), fy: v => fmt(v, 2), xl: "t", grid: true });
      if (S.cls === "int") { const t0 = Math.min(u[d.ix], u[d.im]), t1 = Math.max(u[d.ix], u[d.im]); k.fillStyle = alpha(C.accent, 0.15); k.fillRect(A.X(t0), A.top, A.X(t1) - A.X(t0), A.height); }
      const pts = [[0, 0]]; u.forEach((t, i) => { pts.push([t, i / n - t]); pts.push([t, (i + 1) / n - t]); }); pts.push([1, 0]);
      if (S.cls === "fin") { u.forEach(t => { k.strokeStyle = alpha(C.bad, 0.5); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(t), A.Y(0)); k.lineTo(A.X(t), A.Y(1)); k.stroke(); }); }
      path(k, A, pts, C.ink, 1.4);
      if (S.cls === "half") { const top = d.mx >= -d.mn, t = top ? u[d.ix] : u[d.im], y = top ? d.mx : d.mn; k.strokeStyle = C.data; k.lineWidth = 3; k.beginPath(); k.moveTo(A.X(t), A.Y(0)); k.lineTo(A.X(t), A.Y(y)); k.stroke(); dot(k, A.X(t), A.Y(y), 4, C.data, null); }
      if (S.cls === "int") { dot(k, A.X(u[d.ix]), A.Y(d.mx), 4, C.accent, null); dot(k, A.X(u[d.im]), A.Y(d.mn), 4, C.accent, null); }
      label(k, `F_n(t) − t, n = ${n} uniforms`, a.x + 4, a.y + 13, { size: 11 });
      const what = { half: narrow ? "bar: worst half-line" : "bar: the worst half-line (−∞, t]", int: narrow ? "shaded: worst interval" : "shaded: the worst interval (from min to max)", fin: narrow ? "red: the sample, a finite set" : "red: the sample itself, a finite set of mass 0" }[S.cls];
      label(k, what, a.x + 4, a.y + 29, { size: 11 });
      // Right: mean worst miss against n (log-log), solid; 2 x Rademacher, dashed.
      const B = boxIn(b, 1, 4, -2.5, 0.2, 40, 46, 12, 36);
      axes(k, B, { xs: [1, 2, 3, 4], ys: [-2, -1, 0], fx: v => ["10", "100", "1k", "10k"][Math.round(v) - 1], fy: v => fmt(10 ** v, v < -1.5 ? 2 : 1), xl: "n (log scale)", grid: true });
      const lg = Math.log10;
      for (const c of ["half", "int"]) { const sel = c === S.cls;
        path(k, B, curve.map(p => [lg(p.n), lg(p[c])]), CLS[c].col(), sel ? 2.8 : 1.5);
        path(k, B, curve.map(p => [lg(p.n), lg(2 * p[c === "half" ? "rhalf" : "rint"])]), CLS[c].col(), sel ? 2 : 1.2, [5, 4]);
        curve.forEach(p => dot(k, B.X(lg(p.n)), B.Y(lg(p[c])), sel ? 3.5 : 2.5, CLS[c].col(), null)); }
      path(k, B, [[1, 0], [4, 0]], C.bad, S.cls === "fin" ? 2.8 : 1.5);
      label(k, narrow ? "mean worst miss; dashed: 2 × Rademacher" : "mean worst miss (solid) and 2 × Rademacher (dashed)", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "blue half, orange interval, red finite" : "blue: half-lines, orange: intervals, red: finite sets", b.x + 4, b.y + 29, { size: 11 });
      const c = curve.find(p => p.n === n) || curve[2];
      out.innerHTML = S.cls === "fin"
        ? `Finite sets: the sample has empirical frequency 1 and probability 0, so the worst miss is <b>1</b> at every n. A class that can fit any labelling of the data (infinite VC dimension) learns nothing uniformly.`
        : `${CLS[S.cls].nm}: this sample's worst miss is <b>${fmt(S.cls === "half" ? d.half : d.int, 4)}</b>. Averaged over samples at n = ${n}: ${fmt(c[S.cls], 4)}, so √n × miss = ${fmt(Math.sqrt(n) * c[S.cls], 2)} (limit ${S.cls === "half" ? "0.87" : "1.25"}); the Rademacher bound 2R<sub>n</sub> = ${fmt(2 * c[S.cls === "half" ? "rhalf" : "rint"], 4)} holds. Both slopes are −1/2 on the log scale: VC dimension ${S.cls === "half" ? 1 : 2}, rate 1/√n.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
