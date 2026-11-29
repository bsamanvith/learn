// Scenes for Bayesian model comparison (math/statistics/bayesian-model-comparison).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Legendre polynomials P_0..P_k at t.
  const leg = (t, k) => { const P = [1, t]; for (let j = 1; j < k; j++) P.push(((2 * j + 1) * t * P[j] - j * P[j - 1]) / (j + 1)); return P.slice(0, k + 1); };
  // Cholesky factor of a symmetric positive-definite matrix (lower triangular, rows).
  function chol(A) {
    const n = A.length, Lm = A.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let q = 0; q < j; q++) s -= Lm[i][q] * Lm[j][q];
      Lm[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-300)) : s / Lm[j][j];
    }
    return Lm;
  }
  // Inverse from a Cholesky factor.
  function cholInv(Lm) {
    const n = Lm.length, Inv = Array.from({ length: n }, () => new Float64Array(n));
    for (let c = 0; c < n; c++) {
      const z = new Float64Array(n); for (let i = 0; i < n; i++) { let s = i === c ? 1 : 0; for (let q = 0; q < i; q++) s -= Lm[i][q] * z[q]; z[i] = s / Lm[i][i]; }
      for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let q = i + 1; q < n; q++) s -= Lm[q][i] * Inv[q][c]; Inv[i][c] = s / Lm[i][i]; }
    }
    return Inv;
  }
  const truth = t => 1 - 1.5 * t - 0.5 * t * t + 2 * t * t * t;

  // ---------- the evidence as a function of model size ----------
  L.register("bmocc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 30, sig: 0.25, la: 0, k: 3, seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    function refresh() {
      const R = rng(40 + S.seed), n = S.n, al = 10 ** S.la, s2 = S.sig * S.sig;
      const x = Array.from({ length: n }, () => 2 * R() - 1).sort((u, v) => u - v), y = x.map(t => truth(t) + S.sig * gauss(R));
      const rows = [];
      for (let k = 0; k <= 9; k++) {
        const Phi = x.map(t => leg(t, k));
        const Cm = x.map((_, i) => Float64Array.from(x, (_, j) => Phi[i].reduce((s, v, q) => s + v * Phi[j][q], 0) / al + (i === j ? s2 : 0)));
        const Lc = chol(Cm), Ci = cholInv(Lc);
        let ld = 0; for (let i = 0; i < n; i++) ld += 2 * Math.log(Lc[i][i]);
        const g = Ci.map(r => r.reduce((s, v, j) => s + v * y[j], 0)), quad = g.reduce((s, v, i) => s + v * y[i], 0);
        const ev = -0.5 * (n * Math.log(2 * Math.PI) + ld + quad);
        let loo = 0; for (let i = 0; i < n; i++) { const d = Ci[i][i]; loo += -0.5 * Math.log(2 * Math.PI / d) - 0.5 * g[i] * g[i] / d; }
        // Posterior mean and covariance of the weights (k + 1 small): A = al I + ΦᵀΦ/s2.
        const m = k + 1, A = Array.from({ length: m }, (_, a) => Float64Array.from({ length: m }, (_, b) => (a === b ? al : 0) + Phi.reduce((s, r) => s + r[a] * r[b], 0) / s2));
        const V = cholInv(chol(A)), bty = Array.from({ length: m }, (_, a) => Phi.reduce((s, r, i) => s + r[a] * y[i], 0) / s2), w = V.map(r => r.reduce((s, v, b) => s + v * bty[b], 0));
        // Maximum likelihood fit (tiny ridge for stability).
        const A0 = Array.from({ length: m }, (_, a) => Float64Array.from({ length: m }, (_, b) => (a === b ? 1e-9 : 0) + Phi.reduce((s, r) => s + r[a] * r[b], 0)));
        const V0 = cholInv(chol(A0)), w0 = V0.map(r => r.reduce((s, v, b) => s + v * bty[b] * s2, 0));
        const rss = Phi.reduce((s, r, i) => s + (y[i] - r.reduce((t, v, q) => t + v * w0[q], 0)) ** 2, 0), ll = -0.5 * n * Math.log(2 * Math.PI * s2) - rss / (2 * s2);
        rows.push({ k, ev, loo, ll, w, V });
      }
      M = { x, y, rows };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="k"]').textContent = String(S.k);
      root.querySelector('[data-out="la"]').textContent = (10 ** S.la).toPrecision(2);
      const kk = `${S.n}|${S.sig}|${S.la}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: data and the posterior fit of the chosen degree.
      const A = boxIn(a, -1, 1, -2, 4.5, 34, 46, 12, 36);
      axes(k, A, { xs: [-1, 0, 1], ys: [-2, 0, 2, 4], fx: String, fy: String, xl: "x", grid: true });
      const row = M.rows[S.k], G = []; for (let i = 0; i <= 120; i++) G.push(-1 + 2 * i / 120);
      const pred = G.map(t => { const p = leg(t, S.k), mu = p.reduce((s, v, q) => s + v * row.w[q], 0), vv = p.reduce((s, v, a1) => s + v * p.reduce((u, z, b1) => u + z * row.V[a1][b1], 0), 0); return [t, mu, Math.sqrt(Math.max(0, vv))]; });
      k.fillStyle = alpha(C.accent, 0.18); k.beginPath();
      pred.forEach(([t, mu, sd], i) => { const X = A.X(t), Y = A.Y(Math.min(4.5, mu + 2 * sd)); i ? k.lineTo(X, Y) : k.moveTo(X, Y); });
      [...pred].reverse().forEach(([t, mu, sd]) => k.lineTo(A.X(t), A.Y(Math.max(-2, mu - 2 * sd)))); k.closePath(); k.fill();
      path(k, A, G.map(t => [t, truth(t)]), C.ink, 1.4, [5, 3]);
      path(k, A, pred.map(p => [p[0], Math.max(-2, Math.min(4.5, p[1]))]), C.accent, 2.4);
      M.x.forEach((t, i) => dot(k, A.X(t), A.Y(M.y[i]), 2.8, C.data, null));
      label(k, narrow ? `degree ${S.k}: fit ± 2 sd (orange)` : `degree ${S.k}: posterior mean and ±2 sd (orange)`, a.x + 4, a.y + 13, { size: 11 });
      label(k, "dashed: the true cubic", a.x + 4, a.y + 29, { size: 11 });
      // Right: three scores against degree.
      const vals = M.rows.flatMap(r => [r.ev, r.loo, r.ll]), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * 0.08;
      const B = boxIn(b, 0, 9, lo - pad, hi + pad, 44, 46, 12, 36);
      const st = [5, 10, 20, 50, 100].find(q => (hi - lo) / q <= 5) || 200, yt = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) yt.push(v);
      axes(k, B, { xs: [0, 3, 6, 9], ys: yt, fx: String, fy: v => fmt(v, 0), xl: "polynomial degree", grid: true });
      path(k, B, M.rows.map(r => [r.k, r.ll]), C.data, 1.8, [5, 3]);
      path(k, B, M.rows.map(r => [r.k, r.loo]), C.good, 2);
      path(k, B, M.rows.map(r => [r.k, r.ev]), C.accent, 2.4);
      const be = M.rows.reduce((p, r) => r.ev > p.ev ? r : p), bl = M.rows.reduce((p, r) => r.loo > p.loo ? r : p);
      dot(k, B.X(be.k), B.Y(be.ev), 5, C.accent, C.panel, 1.5); dot(k, B.X(bl.k), B.Y(bl.loo), 4.5, C.good, C.panel, 1.5);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.k), B.top); k.lineTo(B.X(S.k), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, narrow ? "orange: log evidence; green: LOO" : "orange: log evidence   green: elpd (leave-one-out)", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "blue dashed: best-fit log likelihood" : "blue dashed: maximised log likelihood", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `n = ${S.n}, σ = ${fmt(S.sig, 2)}, prior precision α = ${(10 ** S.la).toPrecision(2)}. The evidence peaks at degree <b>${be.k}</b>, leave-one-out at degree <b>${bl.k}</b>; the best-fit likelihood always rises. `
        + `Degree ${S.k}: log evidence ${fmt(row.ev, 2)}, elpd ${fmt(row.loo, 2)}. `
        + (S.la < -2.5 ? "A very vague prior: the evidence now punishes every extra coefficient heavily, while leave-one-out hardly changes." : S.la > 1.2 ? "A tight prior shrinks every coefficient towards 0, so even the cubic can't fit and the scores flatten." : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // Gamma(a, 1) by Marsaglia–Tsang; Poisson by inversion (small means).
  function rgamma(R, a) {
    if (a < 1) return rgamma(R, a + 1) * Math.pow(R(), 1 / a);
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = gauss(R); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = R(); if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
  }
  function rpois(R, lam) { if (lam > 60) return Math.max(0, Math.round(lam + Math.sqrt(lam) * gauss(R))); let k = 0, p = Math.exp(-lam), s = p; const u = R(); while (u > s && k < 400) { k++; p *= lam / k; s += p; } return k; }
  function lgam(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); }

  // ---------- posterior predictive check for a Poisson model ----------
  L.register("bmppc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lsz: 0.2, n: 60, stat: "disp", seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    const Tf = { disp: d => { const m = d.reduce((s, v) => s + v, 0) / d.length; return d.reduce((s, v) => s + (v - m) ** 2, 0) / (d.length - 1) / Math.max(m, 1e-9); }, zeros: d => d.filter(v => v === 0).length / d.length, max: d => Math.max(...d) };
    const Tname = { disp: "variance / mean", zeros: "fraction of zeros", max: "largest count" };
    function refresh() {
      const R = rng(80 + S.seed), size = 10 ** S.lsz, mean = 4, n = S.n;
      const y = Array.from({ length: n }, () => rpois(R, rgamma(R, size) * mean / size));
      const a = 1 + y.reduce((s, v) => s + v, 0), b = 0.1 + n, reps = [];
      for (let r = 0; r < 1000; r++) { const lam = rgamma(R, a) / b; reps.push(Array.from({ length: n }, () => rpois(R, lam))); }
      M = { y, a, b, reps, size };
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="lsz"]').textContent = fmt(10 ** S.lsz, 1);
      const kk = `${S.lsz}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: observed counts against the posterior predictive distribution.
      const kmax = Math.max(12, Math.min(30, Math.max(...M.y) + 1)), h = new Array(kmax + 1).fill(0);
      M.y.forEach(v => { h[Math.min(kmax, v)] += 1 / M.y.length; });
      const pp = Array.from({ length: kmax + 1 }, (_, j) => Math.exp(lgam(j + M.a) - lgam(M.a) - lgam(j + 1) + M.a * Math.log(M.b / (M.b + 1)) - j * Math.log(M.b + 1)));
      const ymax = Math.max(...h, ...pp) * 1.15, A = boxIn(a, -0.5, kmax + 0.5, 0, ymax, 40, 46, 12, 36);
      axes(k, A, { xs: [0, 5, 10, 15, 20, 25, 30].filter(v => v <= kmax), ys: [0, +(ymax / 2).toFixed(2)], fx: String, fy: v => fmt(v, 2), xl: "count", grid: true });
      const w = (A.X(1) - A.X(0)) * 0.7;
      h.forEach((v, j) => { if (v > 0) { k.fillStyle = alpha(C.data, 0.6); k.fillRect(A.X(j) - w / 2, A.Y(v), w, A.Y(0) - A.Y(v)); } });
      path(k, A, pp.map((v, j) => [j, v]), C.accent, 2); pp.forEach((v, j) => dot(k, A.X(j), A.Y(v), 3, C.accent, null));
      label(k, narrow ? "data (bars), Poisson fit (orange)" : "observed counts (bars), Poisson model (orange)", a.x + 4, a.y + 13, { size: 11 });
      label(k, `true dispersion size ${fmt(M.size, 1)}${M.size > 30 ? " (nearly Poisson)" : ""}`, a.x + 4, a.y + 29, { size: 11 });
      // Right: the replicated test statistic.
      const T = Tf[S.stat], tobs = T(M.y), tr = M.reps.map(T), lo0 = Math.min(...tr, tobs), hi0 = Math.max(...tr, tobs), span = Math.max(hi0 - lo0, S.stat === "max" ? 4 : 0.05);
      const lo = lo0 - span * 0.05, hi = lo0 + span * 1.08, nb = S.stat === "max" ? Math.round(hi - lo) + 1 : 30, bw = (hi - lo) / nb, hh = new Array(nb).fill(0);
      tr.forEach(v => { hh[Math.min(nb - 1, Math.max(0, Math.floor((v - lo) / bw)))]++; });
      const hm = Math.max(...hh) * 1.15, B = boxIn(b, lo, hi, 0, hm, 40, 46, 12, 36);
      const tick = [lo0, (lo0 + hi0) / 2, hi0].map(v => +v.toPrecision(2));
      axes(k, B, { xs: tick, ys: [], fx: v => fmt(v, S.stat === "max" ? 0 : 2), fy: String, xl: Tname[S.stat], grid: true });
      hh.forEach((c, i) => { if (c > 0) { k.fillStyle = alpha(C.muted, 0.55); k.fillRect(B.X(lo + i * bw) + 0.5, B.Y(c), B.X(lo + bw) - B.X(lo) - 1, B.Y(0) - B.Y(c)); } });
      k.strokeStyle = C.bad; k.lineWidth = 2.6; k.beginPath(); k.moveTo(B.X(tobs), B.top); k.lineTo(B.X(tobs), B.top + B.height); k.stroke();
      const ppp = tr.filter(v => v >= tobs).length / tr.length;
      label(k, narrow ? "1,000 replicated data sets" : "the statistic in 1,000 replicated data sets", b.x + 4, b.y + 13, { size: 11 });
      label(k, `red: the observed value; p = ${fmt(ppp, 3)}`, b.x + 4, b.y + 29, { size: 11, color: C.bad });
      out.innerHTML = `${S.n} counts with mean ${fmt(M.y.reduce((s, v) => s + v, 0) / S.n, 2)}. Observed ${Tname[S.stat]} <b>${fmt(tobs, 2)}</b>; posterior predictive p-value <b>${fmt(ppp, 3)}</b>. `
        + (ppp < 0.02 || ppp > 0.98 ? "The replications almost never look like the data: the Poisson model misses this feature." : "The data look like typical replications in this respect; that is not proof the model is right, only that this check can't fault it.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
