// Scenes for Bayesian nonparametrics (math/statistics/bayesian-nonparametrics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  // Beta(1, a) by inversion: 1 − U^(1/a).
  const beta1 = (R, a) => 1 - Math.pow(R() || 1e-12, 1 / a);
  const EK = (a, n) => { let s = 0; for (let i = 0; i < n; i++) s += a / (a + i); return s; };

  // ---------- the Chinese restaurant ----------
  L.register("bncrp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { la: 0, n: 1000, seed: 1 };   // la = log10 alpha
    knobs(root, S, 1);
    let key = "", runs;
    const al = () => Math.pow(10, S.la);
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function seat(a, n, R) { const counts = [], K = []; for (let i = 0; i < n; i++) { let u = R() * (i + a), k = 0; while (k < counts.length && u >= counts[k]) { u -= counts[k]; k++; } if (k === counts.length) counts.push(1); else counts[k]++; K.push(counts.length); } return { counts, K }; }
    function draw() {
      const a = al(), kk = `${S.la}|${S.n}|${S.seed}`;
      if (kk !== key) { key = kk; const R = rng(31 + S.seed * 101); runs = Array.from({ length: 12 }, () => seat(a, S.n, R)); }
      const r0 = runs[0], n = S.n, tot = r0.counts.length;
      const { k, a: pa, b: pb, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 2 });
      // Left: the tables of the first run, area proportional to occupancy, in order of opening.
      const top = pa.y + 40, W = pa.w - 16, H = pa.h - 56, show = Math.min(tot, 40), cols = Math.ceil(Math.sqrt(show * W / H)), rows = Math.ceil(show / cols), cw = W / cols, ch = H / rows;
      const big = Math.max(...r0.counts), rmax = Math.min(cw, ch) / 2 - 3;
      for (let t = 0; t < show; t++) { const cx = pa.x + 8 + (t % cols + 0.5) * cw, cy = top + (Math.floor(t / cols) + 0.5) * ch, rad = Math.max(2.5, rmax * Math.sqrt(r0.counts[t] / big));
        dot(k, cx, cy, rad, alpha(t === 0 ? C.accent : C.data, 0.55), t === 0 ? C.accent : C.data, 1.2);
        if (rad > 13) label(k, `${r0.counts[t]}`, cx, cy + 4, { size: 10, align: "center", color: C.ink }); }
      label(k, `${n} customers, α = ${fmt(a, a < 1 ? 2 : 1)}: ${tot} tables`, pa.x + 4, pa.y + 13, { size: 11 });
      label(k, tot > show ? `area ∝ occupancy; first ${show} tables in order` : (narrow ? "area ∝ occupancy, in order" : "area ∝ occupancy, in order of opening"), pa.x + 4, pa.y + 29, { size: 11 });
      // Right: K_n against n for 12 runs, with the expectation.
      const lg = Math.log10, ymax = Math.max(5, Math.ceil(Math.max(...runs.map(r => r.K[n - 1])) * 1.15));
      const B = boxIn(pb, 0, lg(n), 0, ymax, 40, 46, 12, 36);
      const ticks = [0, 1, 2, 3].filter(v => v <= lg(n) + 1e-9);
      axes(k, B, { xs: ticks, ys: [0, Math.round(ymax / 2), ymax], fx: v => fmt(10 ** v, 0), fy: v => fmt(v, 0), xl: "customers n (log scale)", grid: true });
      runs.forEach((r, j) => { const pts = []; for (let m = 1; m <= n; m = Math.max(m + 1, Math.round(m * 1.06))) pts.push([lg(m), r.K[m - 1]]); pts.push([lg(n), r.K[n - 1]]); path(k, B, pts, alpha(j ? C.data : C.accent, j ? 0.45 : 1), j ? 1.2 : 2.2); });
      const ex = []; for (let m = 1; m <= n; m = Math.max(m + 1, Math.round(m * 1.06))) ex.push([lg(m), EK(a, m)]); ex.push([lg(n), EK(a, n)]);
      path(k, B, ex, C.ink, 2, [5, 4]);
      label(k, narrow ? "tables K_n, 12 runs; dashed: E K_n" : "tables K_n in 12 runs (orange: the left one); dashed: E K_n", pb.x + 4, pb.y + 13, { size: 11 });
      label(k, `E K_n ≈ α log(1 + n/α) = ${fmt(a * Math.log(1 + n / a), 1)}`, pb.x + 4, pb.y + 29, { size: 11 });
      const share = big / n, meanK = runs.reduce((s, r) => s + r.K[n - 1], 0) / runs.length;
      out.innerHTML = `α = ${fmt(a, a < 1 ? 2 : 1)}: this run has <b>${tot}</b> tables, the largest holding ${fmt(100 * share, 0)}% of the customers. Over 12 runs the mean is ${fmt(meanK, 1)}; the exact expectation is Σ α/(α + i) = <b>${fmt(EK(a, n), 2)}</b>. Customer ${n + 1} would open a new table with probability α/(α + n) = ${fmt(a / (a + n), 4)}. Tables keep opening forever, but only logarithmically often.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- stick-breaking draws of a Dirichlet process ----------
  L.register("bnstick", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { la: 0.7, seed: 1 };
    knobs(root, S, 1);
    let key = "", draws;
    const al = () => Math.pow(10, S.la);
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function stick(a, R) { const w = [], th = []; let rem = 1; while (rem > 1e-4 && w.length < 3000) { const v = beta1(R, a); w.push(rem * v); th.push(gauss(R)); rem *= 1 - v; } return { w, th, rem }; }
    function draw() {
      const a = al(), kk = `${S.la}|${S.seed}`;
      if (kk !== key) { key = kk; const R = rng(77 + S.seed * 13); draws = Array.from({ length: 8 }, () => stick(a, R)); }
      const d = draws[0];
      const { k, a: pa, b: pb, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 2 });
      // Left: one draw G as spikes, the stick on top.
      const wmax = Math.max(0.1, Math.ceil(Math.max(...d.w) * 10) / 10);
      const A = boxIn(pa, -3.2, 3.2, 0, wmax, 40, 70, 12, 36);
      axes(k, A, { xs: [-3, 0, 3], ys: [0, wmax / 2, wmax], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "θ (atoms drawn from G₀ = N(0, 1))", grid: true });
      d.w.forEach((w, i) => { if (Math.abs(d.th[i]) < 3.2) { k.strokeStyle = alpha(C.accent, 0.85); k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(d.th[i]), A.Y(0)); k.lineTo(A.X(d.th[i]), A.Y(w)); k.stroke(); } });
      // The stick: the first pieces in order.
      const sx = pa.x + 40, sw = pa.w - 52, sy = pa.y + 38; let acc = 0;
      d.w.slice(0, 40).forEach((w, i) => { k.fillStyle = alpha(i % 2 ? C.data : C.accent, 0.75); k.fillRect(sx + acc * sw, sy, Math.max(0.5, w * sw - 1), 12); acc += w; });
      k.fillStyle = alpha(C.muted, 0.3); k.fillRect(sx + acc * sw, sy, (1 - acc) * sw, 12);
      label(k, narrow ? `one draw G, α = ${fmt(a, 1)}` : `one draw G ~ DP(α = ${fmt(a, 1)}, N(0, 1)): its stick and atoms`, pa.x + 4, pa.y + 13, { size: 11 });
      // Right: CDFs of 8 draws against Φ.
      const B = boxIn(pb, -3, 3, 0, 1, 36, 46, 12, 36);
      axes(k, B, { xs: [-3, 0, 3], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "x", grid: true });
      draws.forEach((g, j) => { const idx = g.th.map((t, i) => i).sort((p, q) => g.th[p] - g.th[q]); const pts = [[-3, 0]]; let c = 0;
        idx.forEach(i => { const t = Math.max(-3, Math.min(3, g.th[i])); pts.push([t, c]); c += g.w[i]; pts.push([t, c]); }); pts.push([3, c]);
        path(k, B, pts, alpha(j ? C.data : C.accent, j ? 0.5 : 1), j ? 1.3 : 2.2); });
      const ph = []; for (let i = 0; i <= 120; i++) { const x = -3 + 6 * i / 120; ph.push([x, Phi(x)]); }
      path(k, B, ph, C.ink, 2, [5, 4]);
      label(k, narrow ? "8 draws of G (CDFs); dashed: G₀" : "the CDFs of 8 draws; dashed: the base G₀", pb.x + 4, pb.y + 13, { size: 11 });
      label(k, `sd of G(x ≤ 0) = √(0.25/(α+1)) = ${fmt(Math.sqrt(0.25 / (a + 1)), 3)}`, pb.x + 4, pb.y + 29, { size: 11 });
      let c90 = 0, m = 0; const srt = d.w.slice().sort((p, q) => q - p); while (c90 < 0.9) { c90 += srt[m]; m++; }
      const k99 = Math.log(0.01) / Math.log(a / (1 + a));
      out.innerHTML = `α = ${fmt(a, a < 1 ? 2 : 1)}. The largest atom of this draw carries <b>${fmt(100 * srt[0], 1)}%</b> of the mass, and <b>${m}</b> atoms carry 90%. Expected leftover after k breaks is (α/(1 + α))<sup>k</sup>, so about ${fmt(Math.ceil(k99), 0)} sticks hold 99%. Small α: a few big atoms, wild CDFs. Large α: many small atoms, CDFs hugging G₀. Every draw is discrete.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
