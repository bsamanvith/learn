// Scenes for change-point detection (math/statistics/change-point-detection).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const sf = z => 0.5 * (1 - erf(z / Math.SQRT2));
  // Inverse upper tail by bisection (accurate enough for thresholds).
  const isf = p => { let lo = -8, hi = 12; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; sf(m) > p ? lo = m : hi = m; } return (lo + hi) / 2; };
  // Siegmund's approximation to the CUSUM ARL with reference k, threshold h, true mean d.
  const siegmund = (d, k, h) => { const m = d - k, b = h + 1.166; return Math.abs(m) < 1e-9 ? b * b : (Math.exp(-2 * m * b) + 2 * m * b - 1) / (2 * m * m); };

  // ---------- CUSUM against the control chart ----------
  L.register("cpcusum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 1, k: 0.5, h: 4.4, seed: 1 };
    knobs(root, S, 2);
    const n = 300, tau = 150;
    let key = "", Z;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      if (`${S.seed}` !== key) { key = `${S.seed}`; const R = rng(77 + S.seed); Z = Array.from({ length: n }, () => gauss(R)); }
      const x = Z.map((z, t) => z + (t >= tau ? S.d : 0));
      const arl0 = siegmund(0, S.k, S.h), c = isf(1 / arl0);
      const cs = []; let s = 0, tc = null, ts = null; x.forEach((v, t) => { s = Math.max(0, s + v - S.k); cs.push(s); if (tc === null && s > S.h) tc = t; if (ts === null && v > c) ts = t; });
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.9 });
      const h1 = a.h * 0.5, top = { x: a.x, y: a.y, w: a.w, h: h1 }, bot = { x: a.x, y: a.y + h1, w: a.w, h: a.h - h1 };
      const A = boxIn(top, 0, n, -3.5, Math.max(4.5, c + 0.8), 34, 34, 10, 22);
      axes(k, A, { xs: [], ys: [-3, 0, 3], fx: String, fy: String, grid: true });
      k.fillStyle = alpha(C.accent, 0.08); k.fillRect(A.X(tau), A.top, A.X(n) - A.X(tau), A.height);
      x.forEach((v, t) => dot(k, A.X(t), A.Y(Math.max(-3.5, v)), 1.8, v > c ? C.bad : alpha(C.data, 0.75), null));
      path(k, A, [[0, c], [n, c]], C.bad, 1.2, [5, 4]);
      if (ts !== null) path(k, A, [[ts, -3.5], [ts, c]], C.bad, 1.4);
      label(k, narrow ? `data; chart limit ${fmt(c, 2)}` : `data (shaded: after the shift); dashed: the control-chart limit ${fmt(c, 2)}`, top.x + 4, top.y + 13, { size: 11 });
      const smax = Math.max(S.h * 1.6, ...cs.slice(0, Math.min(n, (tc ?? n) + 30))), B = boxIn(bot, 0, n, 0, smax, 34, 36, 10, 32);
      axes(k, B, { xs: [0, 100, 150, 200, 300], ys: [0, Math.round(S.h)], fx: String, fy: String, xl: "time t", grid: true });
      k.fillStyle = alpha(C.accent, 0.08); k.fillRect(B.X(tau), B.top, B.X(n) - B.X(tau), B.height);
      path(k, B, cs.map((v, t) => [t, Math.min(smax, v)]), C.accent, 2);
      path(k, B, [[0, S.h], [n, S.h]], C.ink, 1.2, [5, 4]);
      if (tc !== null) dot(k, B.X(tc), B.Y(Math.min(smax, cs[tc])), 4.5, C.accent, C.panel, 1.5);
      label(k, narrow ? `CUSUM S_t; dashed: h = ${fmt(S.h, 2)}` : `CUSUM S_t = max(0, S_{t−1} + x_t − k); dashed: threshold h = ${fmt(S.h, 2)}`, bot.x + 4, bot.y + 15, { size: 11 });
      // Right: ARL after a shift of size delta, both schemes at the same ARL0 (log scale).
      const B2 = boxIn(b, 0, 2.5, 0, 3, 40, 46, 12, 36), lg = v => Math.max(0, Math.min(3, Math.log10(v)));
      axes(k, B2, { xs: [0, 0.5, 1, 1.5, 2, 2.5], ys: [0, 1, 2, 3], fx: v => fmt(v, 1), fy: v => String(10 ** v), xl: "size of the shift δ", grid: true });
      const ds = Array.from({ length: 126 }, (_, i) => i / 50);
      path(k, B2, ds.map(d => [d, lg(1 / sf(c - d))]), C.bad, 2);
      path(k, B2, ds.map(d => [d, lg(siegmund(d, S.k, S.h))]), C.accent, 2.4);
      dot(k, B2.X(S.d), B2.Y(lg(siegmund(S.d, S.k, S.h))), 4.5, C.accent, C.panel, 1.5); dot(k, B2.X(S.d), B2.Y(lg(1 / sf(c - S.d))), 4.5, C.bad, C.panel, 1.5);
      label(k, narrow ? "mean delay: CUSUM orange, chart red" : "average run length (log): CUSUM orange, control chart red", b.x + 4, b.y + 13, { size: 11 });
      label(k, `both tuned to one false alarm per ${fmt(arl0, 0)} steps`, b.x + 4, b.y + 29, { size: 11 });
      const said = t => t === null ? "no alarm" : t < tau ? `a false alarm at t = ${t + 1}` : `an alarm ${t - tau + 1} steps after the shift`;
      out.innerHTML = `Shift δ = ${fmt(S.d, 2)} at t = 150; CUSUM with k = ${fmt(S.k, 2)}, h = ${fmt(S.h, 2)}. In-control ARL ≈ <b>${fmt(arl0, 0)}</b> for both schemes. Average delay after the shift: CUSUM <b>${fmt(siegmund(S.d, S.k, S.h), 1)}</b>, control chart <b>${fmt(1 / sf(c - S.d), 1)}</b>. This run: CUSUM gives ${said(tc)}; the chart gives ${said(ts)}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- penalised segmentation (PELT) ----------
  function pelt(x, beta) {
    const n = x.length, cs = [0], c2 = [0]; x.forEach(v => { cs.push(cs[cs.length - 1] + v); c2.push(c2[c2.length - 1] + v * v); });
    const cost = (i, j) => { const s = cs[j] - cs[i]; return c2[j] - c2[i] - s * s / (j - i); };
    const F = new Float64Array(n + 1).fill(Infinity), last = new Int32Array(n + 1); F[0] = -beta; let R = [0];
    for (let t = 2; t <= n; t++) {
      let best = Infinity, arg = 0; const vals = [];
      for (const s of R) { if (t - s < 2) { vals.push(null); continue; } const v = F[s] + cost(s, t) + beta; vals.push(v); if (v < best) { best = v; arg = s; } }
      F[t] = best; last[t] = arg;
      R = R.filter((s, i) => vals[i] === null || vals[i] - beta <= F[t]); R.push(t - 1);
    }
    const cps = []; let t = n; while (t > 0) { t = last[t]; if (t > 0) cps.push(t); }
    return cps.reverse();
  }
  L.register("cpseg", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: Math.log10(2 * Math.log(300)), sd: 1, lay: "steps", seed: 1 };
    const show = knobs(root, S, 2);
    const n = 300;
    const LAY = { steps: { cps: [60, 110, 160, 240], mus: [0, 1.5, 0.5, 2, -0.5] }, bump: { cps: [140, 155], mus: [0, 1.5, 0] } };
    let key = "", D;
    function refresh() {
      const R = rng(300 + S.seed), lay = LAY[S.lay], b = [0, ...lay.cps, n], mu = new Array(n);
      for (let i = 0; i < lay.mus.length; i++) for (let t = b[i]; t < b[i + 1]; t++) mu[t] = lay.mus[i];
      const x = mu.map(m => m + S.sd * gauss(R));
      const grid = Array.from({ length: 31 }, (_, i) => -0.5 + 3.5 * i / 30), counts = grid.map(g => pelt(x, 10 ** g).length);
      D = { x, mu, grid, counts };
    }
    wire(root, S, { resample: () => { S.seed++; }, bic: () => { S.lb = Math.log10(2 * Math.log(n)); show(); } }, () => {});
    function draw() {
      root.querySelector('[data-out="lb"]').textContent = fmt(10 ** S.lb, 1);
      const kk = `${S.lay}|${S.sd}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const beta = 10 ** S.lb, cps = pelt(D.x, beta), b = [0, ...cps, n];
      const { k, a, b: pb, narrow } = panes(cv, { frac: 0.62, wide: 0.44, narrow: 1.6 });
      const lim = Math.max(3, ...D.x.map(Math.abs)) * 1.02, A = boxIn(a, 0, n, -lim, lim, 34, 46, 10, 36);
      axes(k, A, { xs: [0, 100, 200, 300], ys: [-Math.floor(lim * 0.8), 0, Math.floor(lim * 0.8)], fx: String, fy: String, xl: "time t", grid: true });
      D.x.forEach((v, t) => dot(k, A.X(t), A.Y(v), 1.7, alpha(C.data, 0.6), null));
      path(k, A, D.mu.map((m, t) => [t, m]), C.ink, 1.2, [4, 3]);
      for (let i = 0; i + 1 < b.length; i++) { let s = 0; for (let t = b[i]; t < b[i + 1]; t++) s += D.x[t]; const m = s / (b[i + 1] - b[i]); path(k, A, [[b[i], m], [b[i + 1], m]], C.accent, 2.6); }
      cps.forEach(c => path(k, A, [[c, -lim], [c, lim]], alpha(C.accent, 0.5), 1, [2, 3]));
      label(k, narrow ? "fitted means orange; truth dashed" : "data; fitted segment means (orange); true means (dashed)", a.x + 4, a.y + 13, { size: 11 });
      // Right: number of change points against the penalty.
      const ymax = Math.max(6, ...D.counts.slice(4)), B = boxIn(pb, -0.5, 3, 0, Math.min(ymax, 20) + 0.5, 34, 46, 12, 36);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, LAY[S.lay].cps.length, Math.min(ymax, 20)], fx: v => String(10 ** v), fy: String, xl: "penalty β (log scale)", grid: true });
      const pts = []; D.grid.forEach((g, i) => { const c = Math.min(20, D.counts[i]); if (i) pts.push([g, Math.min(20, D.counts[i - 1])]); pts.push([g, c]); }); path(k, B, pts, C.data, 2);
      path(k, B, [[Math.log10(2 * Math.log(n)), 0], [Math.log10(2 * Math.log(n)), Math.min(ymax, 20) + 0.5]], C.muted, 1, [4, 3]);
      dot(k, B.X(S.lb), B.Y(Math.min(20, cps.length)), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "change points found vs β" : "number of change points against β; dashed: 2 log n", pb.x + 4, pb.y + 13, { size: 11 });
      const truth = LAY[S.lay].cps, hit = truth.filter(t => cps.some(c => Math.abs(c - t) <= 5)).length;
      out.innerHTML = `Penalty β = ${fmt(beta, 1)} (2 log n = ${fmt(2 * Math.log(n), 1)}). PELT finds <b>${cps.length}</b> change point${cps.length === 1 ? "" : "s"}: ${cps.length ? cps.join(", ") : "none"}. True changes at ${truth.join(", ")}; ${hit} of ${truth.length} found within 5 steps. `
        + (cps.length > truth.length + 2 ? "Too small a penalty: noise gets its own segments." : cps.length < truth.length ? "Too large a penalty, or changes too small for this noise level." : "A flat stretch in the right-hand curve is a range of penalties that agree.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
