// Scenes for missing data and imputation (math/statistics/missing-data).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const RHO = 0.6, N = 200;
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sdv = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  function rgamma(R, a) { const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = gauss(R); v = 1 + c * x; } while (v <= 0); v = v * v * v; if (Math.log(R()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; } }
  function ols(x, y) {
    const n = x.length, mx = mean(x), my = mean(y); let sxx = 0, sxy = 0; x.forEach((v, i) => { sxx += (v - mx) ** 2; sxy += (v - mx) * (y[i] - my); });
    const b1 = sxy / sxx, b0 = my - b1 * mx; let rss = 0; x.forEach((v, i) => { rss += (y[i] - b0 - b1 * v) ** 2; });
    // (X'X)^-1 for [1, x].
    const sx = x.reduce((s, v) => s + v, 0), sx2 = x.reduce((s, v) => s + v * v, 0), det = n * sx2 - sx * sx;
    return { b0, b1, s2: rss / (n - 2), V: [[sx2 / det, -sx / det], [-sx / det, n / det]], n };
  }
  function makeData(seed, mech, frac) {
    const R = rng(seed), x = [], y = [], miss = [], lo = Math.log(frac / (1 - frac));
    for (let i = 0; i < N; i++) {
      const xi = gauss(R), yi = RHO * xi + Math.sqrt(1 - RHO * RHO) * gauss(R);
      const z = mech === "MCAR" ? lo : mech === "MAR" ? lo + 1.5 * xi : lo + 1.5 * yi;
      x.push(xi); y.push(yi); miss.push(R() < 1 / (1 + Math.exp(-z)));
    }
    return { x, y, miss };
  }

  // ---------- mechanisms and methods ----------
  const METH = [["cc", "complete cases"], ["mean", "mean imputation"], ["reg", "regression"], ["stoch", "stochastic, once"], ["mi", "multiple (m = 20)"]];
  L.register("mdmech", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { frac: 0.4, mech: "MAR", meth: "cc", seed: 1 };
    knobs(root, S, 2);
    let key = "", D;
    function fit() {
      const d = makeData(300 + S.seed, S.mech, S.frac), R = rng(900 + S.seed);
      const oi = d.x.map((_, i) => i).filter(i => !d.miss[i]), mi = d.x.map((_, i) => i).filter(i => d.miss[i]);
      const yo = oi.map(i => d.y[i]), f = ols(oi.map(i => d.x[i]), yo), res = {};
      res.cc = { est: mean(yo), se: sdv(yo) / Math.sqrt(yo.length), imp: [] };
      const fill = vals => { const yy = d.y.slice(); mi.forEach((i, k) => { yy[i] = vals[k]; }); return yy; };
      let yy = fill(mi.map(() => mean(yo))); res.mean = { est: mean(yy), se: sdv(yy) / Math.sqrt(N), imp: [mi.map(() => mean(yo))] };
      const pred = mi.map(i => f.b0 + f.b1 * d.x[i]);
      yy = fill(pred); res.reg = { est: mean(yy), se: sdv(yy) / Math.sqrt(N), imp: [pred] };
      const st = pred.map(p => p + Math.sqrt(f.s2) * gauss(R));
      yy = fill(st); res.stoch = { est: mean(yy), se: sdv(yy) / Math.sqrt(N), imp: [st] };
      const q = [], u = [], draws = [];
      for (let l = 0; l < 20; l++) {
        const s2 = f.s2 * (f.n - 2) / (2 * rgamma(R, (f.n - 2) / 2));
        const a = Math.sqrt(s2 * f.V[0][0]), c = s2 * f.V[0][1] / a, e = Math.sqrt(Math.max(1e-12, s2 * f.V[1][1] - c * c));
        const z1 = gauss(R), z2 = gauss(R), b0 = f.b0 + a * z1, b1 = f.b1 + c * z1 + e * z2;
        const im = mi.map(i => b0 + b1 * d.x[i] + Math.sqrt(s2) * gauss(R)); if (l < 5) draws.push(im);
        const y2 = fill(im); q.push(mean(y2)); u.push(sdv(y2) ** 2 / N);
      }
      const W = mean(u), B = sdv(q) ** 2, T = W + 1.05 * B;
      res.mi = { est: mean(q), se: Math.sqrt(T), imp: draws, lam: 1.05 * B / T };
      D = { ...d, mi, res, f, truth: mean(d.y) };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.frac}|${S.mech}|${S.seed}`; if (kk !== key) { key = kk; fit(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.46, narrow: 1.7 });
      const A = boxIn(a, -3, 3, -3, 3, 36, 46, 12, 36);
      axes(k, A, { xs: [-2, 0, 2], ys: [-2, 0, 2], fx: String, fy: String, xl: "first exam x", grid: true });
      label(k, "y", A.left - 22, A.top + 4, { size: 11 });
      D.x.forEach((xi, i) => { if (!D.miss[i]) dot(k, A.X(xi), A.Y(D.y[i]), 2.6, alpha(C.data, 0.7), null); else dot(k, A.X(xi), A.Y(D.y[i]), 2.6, null, alpha(C.muted, 0.6), 1); });
      const r = D.res[S.meth];
      r.imp.forEach((im, l) => D.mi.forEach((i, j) => dot(k, A.X(D.x[i]), A.Y(Math.max(-3, Math.min(3, im[j]))), S.meth === "mi" ? 1.8 : 2.6, alpha(C.accent, S.meth === "mi" ? 0.55 : 0.9), null)));
      if (S.meth !== "cc" && S.meth !== "mean") path(k, A, [[-3, D.f.b0 - 3 * D.f.b1], [3, D.f.b0 + 3 * D.f.b1]], alpha(C.accent, 0.6), 1.2, [4, 4]);
      label(k, narrow ? "● observed  ○ missing (true)" : "● observed   ○ missing (true value, unseen)", a.x + 4, a.y + 13, { size: 11 });
      label(k, S.meth === "cc" ? "complete cases: missing rows dropped" : S.meth === "mi" ? "● 5 of the 20 imputations" : "● imputed values", a.x + 4, a.y + 29, { size: 11, color: C.accent });
      // Right: estimates of the mean of y with intervals.
      const B = boxIn(b, -0.8, 0.5, 0, 5, narrow ? 116 : 124, 46, 12, 36);
      axes(k, B, { xs: [-0.8, -0.4, 0, 0.4], fx: v => fmt(v, 1), xl: "mean of y, ±1.96 SE", grid: false });
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(D.truth), B.top); k.lineTo(B.X(D.truth), B.top + B.height); k.stroke(); k.setLineDash([]);
      METH.forEach(([id, nm], i) => {
        const e = D.res[id], yy = B.Y(4.5 - i), sel = id === S.meth, hit = Math.abs(e.est - D.truth) < 1.96 * e.se;
        const col = sel ? C.accent : alpha(C.ink, 0.55);
        k.strokeStyle = col; k.lineWidth = sel ? 3 : 1.6; k.beginPath(); k.moveTo(B.X(Math.max(-0.8, e.est - 1.96 * e.se)), yy); k.lineTo(B.X(Math.min(0.5, e.est + 1.96 * e.se)), yy); k.stroke();
        dot(k, B.X(Math.max(-0.8, Math.min(0.5, e.est))), yy, sel ? 4.5 : 3.5, hit ? col : C.bad, C.ink, 0.8);
        label(k, nm, B.left - 6, yy, { align: "right", base: "middle", size: 10, color: sel ? C.accent : C.ink });
      });
      label(k, "dashed: mean of all 200 true y", b.x + 4, b.y + 13, { size: 11 });
      label(k, "red dot: interval misses it", b.x + 4, b.y + 29, { size: 11, color: C.bad });
      const nm = D.mi.length, sel = D.res[S.meth];
      out.innerHTML = `${S.mech}, ${nm} of 200 values of y missing. ${METH.find(m => m[0] === S.meth)[1]}: mean of y <b>${fmt(sel.est, 3)}</b> ± ${fmt(1.96 * sel.se, 3)} against the full-data mean ${fmt(D.truth, 3)}. `
        + (S.meth === "mi" ? `Fraction of missing information ${fmt(D.res.mi.lam, 2)}. ` : "")
        + (S.mech === "MNAR" ? "Missingness depends on y itself: every method that uses only x is biased." : S.mech === "MCAR" ? "Under MCAR every method is unbiased; mean and single imputations still claim too much precision." : ({ cc: "The rows left are mostly low-x students, so their mean is too low.", mean: "Same bias as complete cases, and a narrower interval: worse.", reg: "Unbiased, but the guesses sit on the line and are treated as data.", stoch: "Unbiased with the right spread, but the interval still ignores that the values were guessed.", mi: "Unbiased, and the spread between imputations widens the interval to the right size." })[S.meth]);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- EM for a bivariate normal ----------
  L.register("mdem", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { start: "cc", run: false, seed: 1 };
    let D, th, hist, mle, frames = 0;
    function reset() {
      D = makeData(500 + S.seed, "MAR", 0.45);
      const oi = D.x.map((_, i) => i).filter(i => !D.miss[i]), xo = oi.map(i => D.x[i]), yo = oi.map(i => D.y[i]);
      const f = ols(xo, yo); mle = mean(D.x.map(v => f.b0 + f.b1 * v));
      const mx = mean(D.x), sxx = mean(D.x.map(v => (v - mx) ** 2));
      th = S.start === "cc" ? { my: mean(yo), syy: sdv(yo) ** 2, sxy: 0, mx, sxx } : { my: 0, syy: 1, sxy: 0, mx, sxx };
      hist = [th.my]; S.run = false;
    }
    function step() {
      const b1 = th.sxy / th.sxx, b0 = th.my - b1 * th.mx, s2 = Math.max(1e-6, th.syy - b1 * th.sxy);
      let sy = 0, syy = 0, sxy = 0;
      D.x.forEach((xi, i) => { const ey = D.miss[i] ? b0 + b1 * xi : D.y[i], ey2 = D.miss[i] ? ey * ey + s2 : ey * ey; sy += ey; syy += ey2; sxy += xi * ey; });
      const my = sy / N; th = { ...th, my, syy: syy / N - my * my, sxy: sxy / N - th.mx * my }; hist.push(my);
    }
    reset();
    wire(root, S, { step: () => { S.run = false; step(); }, run: () => { S.run = true; }, reset: () => { S.seed++; reset(); } }, () => reset());
    function draw() {
      if (S.run && hist.length < 40 && ++frames % 12 === 0) step();
      if (hist.length >= 40) S.run = false;
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      const A = boxIn(a, -3, 3, -3, 3, 36, 46, 12, 36);
      axes(k, A, { xs: [-2, 0, 2], ys: [-2, 0, 2], fx: String, fy: String, xl: "x", grid: true });
      const b1 = th.sxy / th.sxx, b0 = th.my - b1 * th.mx;
      D.x.forEach((xi, i) => { if (!D.miss[i]) dot(k, A.X(xi), A.Y(D.y[i]), 2.4, alpha(C.data, 0.6), null); else dot(k, A.X(xi), A.Y(b0 + b1 * xi), 2.4, alpha(C.accent, 0.85), null); });
      path(k, A, [[-3, b0 - 3 * b1], [3, b0 + 3 * b1]], C.accent, 1.8);
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.left, A.Y(th.my)); k.lineTo(A.left + A.width, A.Y(th.my)); k.stroke(); k.setLineDash([]);
      label(k, "● observed   ● E-step: E[y | x] for missing y", a.x + 4, a.y + 13, { size: 11 });
      label(k, "dashed: current estimate of the mean of y", a.x + 4, a.y + 29, { size: 11 });
      // Right: trace of the estimate.
      const lo = Math.min(mle, ...hist) - 0.05, hi = Math.max(mle, ...hist) + 0.05;
      const B = boxIn(b, 0, 40, lo, hi, 46, 46, 12, 36);
      axes(k, B, { xs: [0, 10, 20, 30, 40], ys: [lo + 0.05, mle, hi - 0.05].map(v => +v.toFixed(2)), fx: String, fy: v => fmt(v, 2), xl: "iteration", grid: true });
      k.strokeStyle = C.good; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.left, B.Y(mle)); k.lineTo(B.left + B.width, B.Y(mle)); k.stroke(); k.setLineDash([]);
      path(k, B, hist.map((v, i) => [i, v]), C.accent, 2);
      hist.forEach((v, i) => dot(k, B.X(i), B.Y(v), 2.5, C.accent, null));
      label(k, "estimate of the mean of y", b.x + 4, b.y + 13, { size: 11 });
      label(k, "green: observed-data MLE", b.x + 4, b.y + 29, { size: 11, color: C.good });
      const n = hist.length, rate = n > 4 ? Math.abs(hist[n - 1] - hist[n - 2]) / Math.max(1e-12, Math.abs(hist[n - 2] - hist[n - 3])) : NaN;
      out.innerHTML = `Iteration <b>${n - 1}</b>: mean of y <b>${fmt(th.my, 4)}</b>; MLE ${fmt(mle, 4)}; ${D.miss.filter(Boolean).length} of 200 y missing (MAR on x). `
        + (n > 4 && Math.abs(hist[n - 1] - mle) > 1e-6 ? `Each step shrinks the error by about ${fmt(rate, 2)}, the fraction of missing information. ` : n > 4 ? "Converged. " : "")
        + "The E-step fills in conditional expectations; the M-step re-estimates the means and covariances from them.";
    }
    return { el: root, tick() { draw(); } };
  });
})();
