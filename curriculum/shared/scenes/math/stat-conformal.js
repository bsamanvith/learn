// Scenes for conformal prediction (math/statistics/conformal-prediction).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const lgam = z => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const v of c) s += v / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  const betaPdf = (u, a, b) => u <= 0 || u >= 1 ? 0 : Math.exp((a - 1) * Math.log(u) + (b - 1) * Math.log(1 - u) + lgam(a + b) - lgam(a) - lgam(b));

  // ---------- calibrate a threshold, and how lucky the calibration set was ----------
  L.register("cfcal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.1, n: 50, seed: 1 };
    knobs(root, S, 2);
    let key = "", sc, covs;
    function refresh() {
      const R = rng(70 + S.seed), draw = () => Array.from({ length: S.n }, () => Math.abs(gauss(R))).sort((p, q) => p - q);
      sc = draw(); const k = Math.ceil((S.n + 1) * (1 - S.a));
      covs = []; for (let r = 0; r < 400; r++) { const s = draw(); covs.push(k > S.n ? 1 : erf(s[k - 1] / Math.SQRT2)); }
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const kk = `${S.a}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const k = Math.ceil((S.n + 1) * (1 - S.a)), q = k > S.n ? Infinity : sc[k - 1], cov = k > S.n ? 1 : erf(q / Math.SQRT2);
      const { k: g, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: sorted calibration scores as a strip of dots, threshold marked.
      const A = boxIn(a, 0, 3.5, 0, S.n + 1, 40, 46, 12, 36);
      axes(g, A, { xs: [0, 1, 2, 3], ys: [1, Math.round(S.n / 2), S.n], fx: String, fy: String, xl: narrow ? "score |residual|" : "calibration score |y − f̂(x)|", yl: "rank", grid: true });
      sc.forEach((s, i) => dot(g, A.X(Math.min(3.5, s)), A.Y(i + 1), S.n > 200 ? 1.6 : 2.6, i + 1 <= k ? alpha(C.data, 0.8) : C.bad, null));
      if (isFinite(q)) { g.strokeStyle = C.accent; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(Math.min(3.5, q)), A.top); g.lineTo(A.X(Math.min(3.5, q)), A.top + A.height); g.stroke(); }
      g.strokeStyle = alpha(C.ink, 0.5); g.setLineDash([3, 3]); g.lineWidth = 1; g.beginPath(); g.moveTo(A.left, A.Y(k)); g.lineTo(A.left + A.width, A.Y(k)); g.stroke(); g.setLineDash([]);
      label(g, isFinite(q) ? `threshold q̂ = score number k = ${k} (orange)` : `k = ${k} > n: the interval is infinite`, a.x + 4, a.y + 13, { size: 11 });
      label(g, "red: scores above the threshold", a.x + 4, a.y + 29, { size: 11, color: C.bad });
      // Right: realised coverage over 400 calibration sets, with the Beta law.
      const lo = Math.max(0, 1 - S.a - 0.35), B = boxIn(b, lo, 1, 0, 1, 40, 46, 12, 36), bins = 28, h = new Array(bins).fill(0);
      covs.forEach(c => { const j = Math.min(bins - 1, Math.max(0, Math.floor((c - lo) / (1 - lo) * bins))); h[j]++; });
      const bw = (1 - lo) / bins, dens = h.map(c => c / (covs.length * bw)), bk = k > S.n ? null : [k, S.n + 1 - k];
      const curve = bk ? Array.from({ length: 121 }, (_, i) => { const u = lo + (1 - lo) * i / 120; return [u, betaPdf(u, bk[0], bk[1])]; }) : [];
      const ymx = Math.max(...dens, ...curve.map(p => p[1]), 1) * 1.08, Bt = boxIn(b, lo, 1, 0, ymx, 40, 46, 12, 36);
      axes(g, Bt, { xs: [lo, (lo + 1) / 2, 1 - S.a, 1].filter((v, i, s) => s.indexOf(v) === i).map(v => +v.toFixed(2)), ys: [], fx: v => fmt(v, 2), xl: narrow ? "coverage" : "coverage given the calibration set", grid: false });
      g.fillStyle = alpha(C.data, 0.4); dens.forEach((d, i) => { const x0 = Bt.X(lo + i * bw), x1 = Bt.X(lo + (i + 1) * bw); g.fillRect(x0 + 0.5, Bt.Y(d), x1 - x0 - 1, Bt.Y(0) - Bt.Y(d)); });
      if (curve.length) path(g, Bt, curve, C.accent, 2.2);
      g.strokeStyle = C.good; g.lineWidth = 1.4; g.beginPath(); g.moveTo(Bt.X(1 - S.a), Bt.top); g.lineTo(Bt.X(1 - S.a), Bt.top + Bt.height); g.stroke();
      g.strokeStyle = C.ink; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(Bt.X(cov), Bt.top); g.lineTo(Bt.X(cov), Bt.top + Bt.height); g.stroke(); g.setLineDash([]);
      label(g, "400 calibration sets; orange: Beta(k, n + 1 − k)", b.x + 4, b.y + 13, { size: 11 });
      label(g, narrow ? "green: 1 − α   dashed: this set" : "green: target 1 − α   dashed: the set on the left", b.x + 4, b.y + 29, { size: 11 });
      const m = covs.reduce((s, v) => s + v, 0) / covs.length, below = covs.filter(c => c < 1 - S.a - 0.05).length / covs.length;
      out.innerHTML = `n = ${S.n}, α = ${fmt(S.a, 2)}: k = ⌈(n + 1)(1 − α)⌉ = <b>${k}</b>${isFinite(q) ? `, q̂ = ${fmt(q, 3)}; this calibration set gives coverage <b>${fmt(cov, 3)}</b>` : ", so the set is everything"}. `
        + `Over 400 calibration sets the mean coverage is ${fmt(m, 3)} (guaranteed between ${fmt(1 - S.a, 3)} and ${fmt(1 - S.a + 1 / (S.n + 1), 3)}); ${fmt(100 * below, 0)}% of them fall more than 5 points short.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- scores, regions and covariate shift ----------
  L.register("cfscore", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { score: "abs", test: "same", w: "off", seed: 1 };
    const AL = 0.1, NT = 400, NC = 400;
    const rho = (u, t) => u >= 0 ? t * u : (t - 1) * u;
    const quant = (v, t) => { const s = v.slice().sort((p, q) => p - q); return s[Math.min(s.length - 1, Math.max(0, Math.ceil(s.length * t) - 1))]; };
    function qfit(x, y, t) {
      const prof = b => { const r = y.map((v, i) => v - b * x[i]), a = quant(r, t); return { a, loss: r.reduce((s, v) => s + rho(v - a, t), 0) }; };
      let lo = -20, hi = 20; const gr = (Math.sqrt(5) - 1) / 2; let c = hi - gr * (hi - lo), d = lo + gr * (hi - lo), fc = prof(c).loss, fd = prof(d).loss;
      for (let it = 0; it < 60; it++) { if (fc < fd) { hi = d; d = c; fd = fc; c = hi - gr * (hi - lo); fc = prof(c).loss; } else { lo = c; c = d; fc = fd; d = lo + gr * (hi - lo); fd = prof(d).loss; } }
      const b = (lo + hi) / 2, a = prof(b).a; return x0 => a + b * x0;
    }
    const ols = (x, y) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxy = 0, sxx = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; }); const b = sxy / sxx, a = my - b * mx; return t => a + b * t; };
    let key = "", M;
    function refresh() {
      const R = rng(300 + S.seed), gen = (n, shifted) => { const x = [], y = []; for (let i = 0; i < n; i++) { const xi = shifted ? Math.pow(R(), 0.25) : R(); x.push(xi); y.push(1 + 2 * xi + (0.25 + 1.5 * xi) * gauss(R)); } return { x, y }; };
      const T = gen(NT, false), Cc = gen(NC, false), Te = gen(3000, S.test === "shift");
      const f = ols(T.x, T.y), sp0 = ols(T.x, T.y.map((v, i) => Math.abs(v - f(T.x[i])))), sp = t => Math.max(0.05, sp0(t));
      const lo = S.score === "cqr" ? qfit(T.x, T.y, 0.05) : null, hi = S.score === "cqr" ? qfit(T.x, T.y, 0.95) : null;
      const score = (x, y) => S.score === "abs" ? Math.abs(y - f(x)) : S.score === "norm" ? Math.abs(y - f(x)) / sp(x) : Math.max(lo(x) - y, y - hi(x));
      const band = (x, q) => S.score === "abs" ? [f(x) - q, f(x) + q] : S.score === "norm" ? [f(x) - q * sp(x), f(x) + q * sp(x)] : [lo(x) - q, hi(x) + q];
      const sc = Cc.x.map((x, i) => score(x, Cc.y[i])), o = sc.map((_, i) => i).sort((p, q) => sc[p] - sc[q]);
      const k = Math.ceil((NC + 1) * (1 - AL)), q0 = sc[o[k - 1]];
      const wt = x => 4 * x ** 3, cum = []; let acc = 0; o.forEach(i => { acc += wt(Cc.x[i]); cum.push(acc); });
      const qAt = x => { if (S.w !== "on") return q0; const tot = acc + wt(x), target = (1 - AL) * tot; let lo2 = 0, hi2 = cum.length; while (lo2 < hi2) { const mid = (lo2 + hi2) >> 1; if (cum[mid] >= target) hi2 = mid; else lo2 = mid + 1; } return lo2 < cum.length ? sc[o[lo2]] : Infinity; };
      const res = { all: [0, 0], g: [[0, 0], [0, 0], [0, 0]], width: 0 };
      Te.x.forEach((x, i) => { const [l, h] = band(x, qAt(x)), inn = Te.y[i] >= l && Te.y[i] <= h, gi = x < 1 / 3 ? 0 : x < 2 / 3 ? 1 : 2; res.all[0] += inn; res.all[1]++; res.g[gi][0] += inn; res.g[gi][1]++; res.width += Math.min(20, h - l); });
      M = { T, Te, f, band, qAt, res, q0 };
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      const kk = `${S.score}|${S.test}|${S.w}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.6 });
      const A = boxIn(a, 0, 1, -3, 9, 34, 46, 12, 36);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 4, 8], fx: v => fmt(v, 2), fy: String, xl: "x", grid: true });
      M.Te.x.slice(0, 400).forEach((x, i) => dot(k, A.X(x), A.Y(Math.max(-3, Math.min(9, M.Te.y[i]))), 2, alpha(C.data, 0.5), null));
      const X = []; for (let i = 0; i <= 100; i++) X.push(i / 100);
      const bd = X.map(x => M.band(x, M.qAt(x)));
      k.fillStyle = alpha(C.accent, 0.16); k.beginPath(); X.forEach((x, i) => { const y = A.Y(Math.min(9.5, bd[i][1])); i ? k.lineTo(A.X(x), y) : k.moveTo(A.X(x), y); });
      for (let i = X.length - 1; i >= 0; i--) k.lineTo(A.X(X[i]), A.Y(Math.max(-3.5, bd[i][0]))); k.closePath(); k.fill();
      path(k, A, X.map((x, i) => [x, Math.min(9.5, bd[i][1])]), C.accent, 1.8); path(k, A, X.map((x, i) => [x, Math.max(-3.5, bd[i][0])]), C.accent, 1.8);
      label(k, narrow ? "90% conformal band (orange)" : `90% conformal band (orange); dots: ${S.test === "shift" ? "shifted " : ""}test points`, a.x + 4, a.y + 13, { size: 11 });
      label(k, S.test === "shift" ? (narrow ? "test x ~ Beta(4, 1)" : "test inputs pile up at large x, where the noise is big") : "test inputs uniform, like the calibration set", a.x + 4, a.y + 29, { size: 11 });
      const B = boxIn(b, 0, 4, 0.5, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [], ys: [0.5, 0.75, 0.9, 1], fx: String, fy: v => fmt(v, 2), grid: true });
      const bars = [["all", M.res.all], ["x < ⅓", M.res.g[0]], ["middle", M.res.g[1]], ["x > ⅔", M.res.g[2]]];
      bars.forEach(([t, [c, n]], i) => {
        label(k, t, B.X(i + 0.5), B.top + B.height + 15, { align: "center", size: 11 });
        if (!n) return; const v = c / n, w = B.width / 4 * 0.55;
        k.fillStyle = i ? C.accent : C.ink; k.fillRect(B.X(i + 0.5) - w / 2, B.Y(Math.max(0.5, v)), w, B.Y(0.5) - B.Y(Math.max(0.5, v)));
      });
      k.strokeStyle = C.good; k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.left, B.Y(0.9)); k.lineTo(B.left + B.width, B.Y(0.9)); k.stroke();
      label(k, narrow ? "coverage, overall and by region" : "coverage of new points, overall and by region", b.x + 4, b.y + 13, { size: 11 });
      label(k, "green: the 90% target", b.x + 4, b.y + 29, { size: 11, color: C.good });
      const r = M.res, cov = r.all[0] / r.all[1], g0 = r.g[0][1] ? r.g[0][0] / r.g[0][1] : NaN, g2 = r.g[2][0] / r.g[2][1];
      const name = { abs: "Absolute residual", norm: "Normalised residual", cqr: "Conformalised quantile regression" }[S.score];
      out.innerHTML = `${name}${S.w === "on" ? ", weighted for the shift" : ""}: coverage <b>${fmt(cov, 3)}</b> overall, ${isNaN(g0) ? "–" : fmt(g0, 3)} for x < ⅓ and ${fmt(g2, 3)} for x > ⅔; mean width ${fmt(r.width / r.all[1], 2)}. `
        + (S.test === "shift" && S.w !== "on" ? (S.score === "abs" ? "The test inputs are not exchangeable with the calibration inputs, so the guarantee is void, and coverage falls." : "The test inputs are not exchangeable with the calibration inputs, so the guarantee is void; this score happens to cope because its coverage is nearly the same at every x.") : S.test === "shift" ? "Weighting each calibration score by the likelihood ratio 4x³ restores the guarantee." : S.score === "abs" ? "90% on average, but too wide on the left and too narrow on the right." : "The score adapts the width to x, so coverage is close to 90% in each region too.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
