// Scenes for MLE asymptotics (math/statistics/mle-asymptotics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path, dot } = L;
  const Z = 1.959964;
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
  // Binomial pmf as an array, computed in logs so n up to a few thousand is fine.
  function pmf(n, p) {
    const out = new Float64Array(n + 1), lp = Math.log(p), lq = Math.log(1 - p), c = lgamma(n + 1);
    for (let k = 0; k <= n; k++) out[k] = Math.exp(c - lgamma(k + 1) - lgamma(n - k + 1) + k * lp + (n - k) * lq);
    return out;
  }
  const logit = q => Math.log(q / (1 - q));
  // Does the interval from k successes in n cover p? Two constructions.
  const coversWald = (k, n, p) => { const q = k / n; return Math.abs(q - p) <= Z * Math.sqrt(q * (1 - q) / n); };
  const coversLogit = (k, n, p) => { if (k === 0 || k === n) return false; const q = k / n; return Math.abs(logit(q) - logit(p)) <= Z / Math.sqrt(n * q * (1 - q)); };
  function coverage(n, p) {
    const w = pmf(n, p); let a = 0, b = 0;
    for (let k = 0; k <= n; k++) { if (coversWald(k, n, p)) a += w[k]; if (coversLogit(k, n, p)) b += w[k]; }
    return [a, b];
  }

  // ---------- the exact distribution of the MLE, in two scales, and the coverage it implies ----------
  L.register("mlecover", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.1, n: 30, scale: "p" };
    knobs(root, S, 2);
    wire(root, S);
    let key = "", curves = null;
    function draw() {
      const n = Math.round(S.n), p = S.p, lgt = S.scale === "logit";
      const nout = root.querySelector("[data-out=n]"); if (nout) nout.textContent = n;
      if (key !== n + "") { key = n + ""; curves = []; for (let i = 1; i <= 98; i++) { const q = i / 100; curves.push([q, ...coverage(n, q)]); } }
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.5 });
      const w = pmf(n, p), cover = lgt ? coversLogit : coversWald;
      // Left: histogram of the estimator in the chosen scale, bars green if that k's interval covers p.
      const th = lgt ? logit(p) : p, sd = lgt ? 1 / Math.sqrt(n * p * (1 - p)) : Math.sqrt(p * (1 - p) / n);
      let x0 = th - 4.2 * sd, x1 = th + 4.2 * sd; if (!lgt) { x0 = Math.max(-0.02, x0); x1 = Math.min(1.02, x1); }
      const bars = []; let ymax = 1 / (sd * Math.sqrt(2 * Math.PI));
      for (let j = 0; j <= n; j++) {
        if (w[j] < 1e-7) continue;
        let lo, hi, x;
        if (lgt) { if (j === 0 || j === n) continue; x = logit(j / n); lo = logit(Math.max(0.5, j - 0.5) / n); hi = logit(Math.min(n - 0.5, j + 0.5) / n); }
        else { x = j / n; lo = (j - 0.5) / n; hi = (j + 0.5) / n; }
        const h = w[j] / (hi - lo); bars.push([lo, hi, h, cover(j, n, p)]); ymax = Math.max(ymax, h);
      }
      const A = boxIn(a, x0, x1, 0, ymax * 1.12, 40, 30);
      const ticks = []; const step = (x1 - x0) / 4; for (let i = 0; i <= 4; i++) ticks.push(x0 + step * i);
      axes(k, A, { xs: ticks, ys: [], fx: v => fmt(v, lgt ? 1 : 2), xl: lgt ? "log-odds of p̂" : "p̂" });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      bars.forEach(([lo, hi, h, ok]) => { k.fillStyle = alpha(ok ? C.good : C.bad, 0.55); k.fillRect(A.X(lo), A.Y(h), Math.max(1, A.X(hi) - A.X(lo) - 1), A.Y(0) - A.Y(h)); });
      k.restore();
      curve(k, A, x => Math.exp(-0.5 * ((x - th) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)), x0, x1, C.ink, 2, { n: 160 });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath(); k.moveTo(A.X(th), A.top); k.lineTo(A.X(th), A.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "■ interval covers p", A.left, a.y + 12, { size: 11, color: C.good });
      label(k, "■ misses", A.left + 150, a.y + 12, { size: 11, color: C.bad });
      label(k, "— normal approximation", A.left, a.y + 26, { size: 11, color: C.ink });
      // Right: exact coverage against p for both scales.
      const B = boxIn(b, 0, 1, 0.5, 1, 40, 38);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0.5, 0.75, 0.95, 1], fx: v => fmt(v, 2), fy: v => fmt(v, 2), xl: "true p", grid: true });
      k.strokeStyle = C.muted; k.setLineDash([5, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.Y(0.95)); k.lineTo(B.left + B.width, B.Y(0.95)); k.stroke(); k.setLineDash([]);
      path(k, B, curves.map(c => [c[0], Math.max(0.5, c[1])]), C.accent, lgt ? 1.4 : 2.6);
      path(k, B, curves.map(c => [c[0], Math.max(0.5, c[2])]), C.data, lgt ? 2.6 : 1.4);
      const [cw, cl] = coverage(n, p);
      dot(k, B.X(p), B.Y(Math.max(0.5, lgt ? cl : cw)), 5, lgt ? C.data : C.accent, C.ink, 1.2);
      label(k, "coverage: Wald on p", B.left, b.y + 12, { size: 11, color: C.accent });
      label(k, "on the log-odds", B.left, b.y + 26, { size: 11, color: C.data });
      out.innerHTML = `n = ${n}, p = ${fmt(p, 2)}. Exact coverage of the nominal 95% interval: Wald on p <b>${fmt(cw, 3)}</b>, log-odds scale <b>${fmt(cl, 3)}</b>. `
        + `P(no successes) = ${fmt(w[0], 3)}${lgt ? " (no log-odds interval exists then)" : ""}. `
        + "Bars are the exact distribution of the estimate; green ones give an interval that contains the truth, so coverage is the green area. On the p scale near 0 the distribution is lopsided and the normal curve misplaces it; on the log-odds it is closer to symmetric.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- a Poisson model for overdispersed counts: model-based versus sandwich ----------
  function gammaDraw(r, shape) { // Marsaglia–Tsang, shape > 0, scale 1
    if (shape < 1) return gammaDraw(r, shape + 1) * Math.pow(r(), 1 / shape);
    const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = gauss(r); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  function poisson(r, lam) { // inversion, fine for the small means used here
    let k = 0, p = Math.exp(-lam), s = p; const u = r();
    while (u > s && k < 200) { k++; p *= lam / k; s += p; }
    return k;
  }
  L.register("mlesandwich", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 2.5, n: 100, seed: 1 };
    knobs(root, S, 1);
    wire(root, S, { resample: () => { S.seed++; } });
    const MU = 4, R = 1000;
    let key = "", sim = null;
    function simulate(n, d, seed) {
      const g = rng(seed * 7919 + 13), r = d > 1.001 ? MU / (d - 1) : 0, xbar = [], sdv = [];
      for (let t = 0; t < R; t++) {
        let s = 0, s2 = 0;
        for (let i = 0; i < n; i++) { const lam = r ? gammaDraw(g, r) * MU / r : MU, x = poisson(g, lam); s += x; s2 += x * x; }
        const m = s / n; xbar.push(m); sdv.push(Math.sqrt(Math.max(0, s2 / n - m * m)));
      }
      let cm = 0, cs = 0, mm = 0, vv = 0;
      for (let t = 0; t < R; t++) { const m = xbar[t]; if (Math.abs(m - MU) <= Z * Math.sqrt(m / n)) cm++; if (Math.abs(m - MU) <= Z * sdv[t] / Math.sqrt(n)) cs++; mm += m; }
      mm /= R; for (const m of xbar) vv += (m - mm) ** 2; vv /= R - 1;
      return { xbar, sdv, cm: cm / R, cs: cs / R, sd: Math.sqrt(vv) };
    }
    function draw() {
      const n = Math.round(S.n), d = S.d;
      const nout = root.querySelector("[data-out=n]"); if (nout) nout.textContent = n;
      const kk = `${n}|${d.toFixed(2)}|${S.seed}`;
      if (kk !== key) { key = kk; sim = simulate(n, d, S.seed); }
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.5 });
      // Left: histogram of x̄ with the two normal approximations.
      const sdM = Math.sqrt(MU / n), sdS = Math.sqrt(MU * d / n), x0 = MU - 4 * Math.max(sdS, sdM), x1 = MU + 4 * Math.max(sdS, sdM);
      const nb = 40, hw = (x1 - x0) / nb, cnt = new Array(nb).fill(0);
      sim.xbar.forEach(m => { const j = Math.floor((m - x0) / hw); if (j >= 0 && j < nb) cnt[j]++; });
      const dens = cnt.map(c => c / (R * hw)), top = Math.max(...dens, 1 / (sdM * Math.sqrt(2 * Math.PI))) * 1.12;
      const A = boxIn(a, x0, x1, 0, top, 40, 44);
      axes(k, A, { xs: [x0, (x0 + MU) / 2, MU, (x1 + MU) / 2, x1].map(v => +v.toFixed(2)), ys: [], fx: v => fmt(v, 2), xl: "sample mean, 1,000 samples" });
      dens.forEach((h, j) => { k.fillStyle = alpha(C.soft || C.line, 0.9); k.fillRect(A.X(x0 + j * hw), A.Y(h), A.X(x0 + (j + 1) * hw) - A.X(x0 + j * hw) - 1, A.Y(0) - A.Y(h)); });
      const npdf = s => x => Math.exp(-0.5 * ((x - MU) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
      curve(k, A, npdf(sdM), x0, x1, C.accent, 2.2, { n: 160 });
      curve(k, A, npdf(sdS), x0, x1, C.data, 2.2, { n: 160 });
      label(k, "— Poisson model: Var = mean/n", A.left, a.y + 12, { size: 11, color: C.accent });
      label(k, "— sandwich: Var = sample variance/n", A.left, a.y + 26, { size: 11, color: C.data });
      // Right: 25 samples' intervals, model-based above, sandwich below.
      const m = 25, B = boxIn(b, MU - 4.2 * sdS, MU + 4.2 * sdS, 0, m + 0.5, 14, 30);
      axes(k, B, { xs: [MU - 3 * sdS, MU, MU + 3 * sdS].map(v => +v.toFixed(2)), ys: [], fx: v => fmt(v, 2), xl: "95% intervals, 25 samples" });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(MU), B.top); k.lineTo(B.X(MU), B.Y(0)); k.stroke(); k.setLineDash([]);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      for (let t = 0; t < m; t++) {
        const xm = sim.xbar[t], y = B.Y(t + 0.8);
        const seg = (h, off, col, lw) => { const ok = Math.abs(xm - MU) <= h; k.strokeStyle = ok ? col : C.bad; k.lineWidth = lw; k.beginPath(); k.moveTo(B.X(xm - h), y + off); k.lineTo(B.X(xm + h), y + off); k.stroke(); };
        seg(Z * Math.sqrt(xm / n), -2.5, C.accent, 2);
        seg(Z * sim.sdv[t] / Math.sqrt(n), 2.5, C.data, 2);
      }
      k.restore();
      label(k, "orange: model · blue: sandwich · red: misses", B.left, b.y + 12, { size: 11 });
      out.innerHTML = `Counts with mean 4 and variance/mean ratio ${fmt(d, 1)}, n = ${n}. True SD of the sample mean ${fmt(Math.sqrt(MU * d / n), 3)} (simulated ${fmt(sim.sd, 3)}); the Poisson model says ${fmt(sdM, 3)}. `
        + `Coverage over 1,000 samples: model-based <b>${fmt(sim.cm, 3)}</b>, sandwich <b>${fmt(sim.cs, 3)}</b> (theory for the model-based: ${fmt(2 * normCdf(Z / Math.sqrt(d)) - 1, 3)}). `
        + "The estimate is fine either way; only the claimed uncertainty is wrong. At ratio 1 the data really are Poisson and both agree.";
    }
    return { el: root, tick() { draw(); } };
  });
  function normCdf(x) { // Abramowitz–Stegun 7.1.26 via erf, accurate to ~1e-7
    const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2);
    return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }
})();
