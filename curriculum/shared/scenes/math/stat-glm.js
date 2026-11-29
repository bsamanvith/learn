// Scenes for generalised linear models (math/statistics/glms-in-practice).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path, dot } = L;
  // Standard normal cdf, pdf and quantile (Acklam's rational approximation, refined once).
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const Phi = x => 0.5 * erfc(-x / Math.SQRT2), phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function qnorm(p) {
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    let x;
    if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    const e = Phi(x) - p; return x - e / phi(x);
  }
  // Links: g, g⁻¹ and g′(μ).
  const LINKS = {
    logit: { g: m => Math.log(m / (1 - m)), inv: e => 1 / (1 + Math.exp(-e)), gp: m => 1 / (m * (1 - m)) },
    probit: { g: qnorm, inv: Phi, gp: m => 1 / phi(qnorm(m)) },
    cloglog: { g: m => Math.log(-Math.log(1 - m)), inv: e => 1 - Math.exp(-Math.exp(e)), gp: m => -1 / ((1 - m) * Math.log(1 - m)) },
  };
  // Weighted least squares with an intercept and one slope.
  function wls(x, z, w) {
    let sw = 0, sx = 0, sz = 0; for (let i = 0; i < x.length; i++) { sw += w[i]; sx += w[i] * x[i]; sz += w[i] * z[i]; }
    const mx = sx / sw, mz = sz / sw; let sxx = 0, sxz = 0;
    for (let i = 0; i < x.length; i++) { sxx += w[i] * (x[i] - mx) ** 2; sxz += w[i] * (x[i] - mx) * (z[i] - mz); }
    const b1 = sxz / sxx; return { b0: mz - b1 * mx, b1, v1: 1 / sxx, v0: 1 / sw + mx * mx / sxx };
  }
  const xlogy = (a, b) => a > 0 ? a * Math.log(a / b) : 0;

  // ---------- IRLS on Bliss's beetle data ----------
  L.register("glmirls", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const dose = [1.6907, 1.7242, 1.7552, 1.7842, 1.8113, 1.8369, 1.8610, 1.8839];
    const m = [59, 60, 62, 56, 63, 59, 62, 60], k = [6, 13, 18, 28, 52, 53, 61, 60], p = k.map((v, i) => v / m[i]);
    const xc = 1.8; // centre dose for numerical stability; reported coefficients are uncentred.
    const S = { link: "logit", it: 0 };
    let st = null;
    const reset = () => {
      const Lk = LINKS[S.link]; S.it = 0;
      const mu = k.map((v, i) => (v + 0.5) / (m[i] + 1));
      st = { mu, eta: mu.map(Lk.g), b: null, z: null, w: null };
    };
    function step() {
      const Lk = LINKS[S.link], x = dose.map(d => d - xc);
      const z = st.eta.map((e, i) => e + (p[i] - st.mu[i]) * Lk.gp(st.mu[i]));
      const w = st.mu.map((u, i) => m[i] / (u * (1 - u) * Lk.gp(u) ** 2));
      const f = wls(x, z, w);
      st = { z, w, b: f, eta: x.map(v => f.b0 + f.b1 * v), mu: null }; st.mu = st.eta.map(e => Math.min(1 - 1e-9, Math.max(1e-9, Lk.inv(e)))); S.it++;
    }
    reset();
    wire(root, S, { step: () => step(), reset: () => reset(), converge: () => { for (let i = 0; i < 25; i++) step(); } }, () => reset());
    function draw() {
      const Lk = LINKS[S.link];
      const { k: ctx, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      const A = boxIn(a, 1.68, 1.9, -0.05, 1.12, 40, 32, 18, 36);
      axes(ctx, A, { xs: [1.7, 1.75, 1.8, 1.85, 1.9], ys: [0, 0.5, 1], fx: v => fmt(v, 2), fy: v => fmt(v, 1), xl: "log dose", grid: true });
      dose.forEach((d, i) => dot(ctx, A.X(d), A.Y(p[i]), 2.5 + Math.sqrt(m[i]) / 2, alpha(C.data, 0.5), C.data, 1));
      if (st.b) curve(ctx, A, d => Lk.inv(st.b.b0 + st.b.b1 * (d - xc)), 1.68, 1.9, C.accent, 2.4);
      label(ctx, "proportion killed, and the fitted curve", a.x + 4, a.y + 13, { size: 11 });
      // Right: the linearised problem on the link scale.
      const zz = st.z || st.eta, lo = Math.min(...zz, -4), hi = Math.max(...zz, 4);
      const B = boxIn(b, 1.68, 1.9, lo - 0.3, hi + 0.3, 36, 32, 18, 36);
      axes(ctx, B, { xs: [1.7, 1.8, 1.9], ys: [Math.ceil(lo), 0, Math.floor(hi)], fx: v => fmt(v, 1), fy: String, xl: "log dose", grid: true });
      if (st.z) {
        const wmax = Math.max(...st.w);
        dose.forEach((d, i) => dot(ctx, B.X(d), B.Y(st.z[i]), 2 + 9 * Math.sqrt(st.w[i] / wmax), alpha(C.class1, 0.45), C.class1, 1));
        path(ctx, B, [[1.68, st.b.b0 + st.b.b1 * (1.68 - xc)], [1.9, st.b.b0 + st.b.b1 * (1.9 - xc)]], C.accent, 2.2);
      } else dose.forEach((d, i) => dot(ctx, B.X(d), B.Y(st.eta[i]), 4, alpha(C.muted, 0.5), C.muted, 1));
      label(ctx, `working response z on the ${S.link} scale`, b.x + 4, b.y + 13, { size: 11 });
      label(ctx, "dot area ∝ weight", b.x + 4, b.y + 28, { size: 11, color: C.class1 });
      let txt;
      if (!st.b) txt = "Start: the observed proportions, mapped through the link. Press <b>One IRLS step</b>: compute the working response z and weights w, then fit a weighted least-squares line to z.";
      else {
        const b0 = st.b.b0 - st.b.b1 * xc, D = 2 * k.reduce((s, v, i) => s + xlogy(v, m[i] * st.mu[i]) + xlogy(m[i] - v, m[i] * (1 - st.mu[i])), 0);
        txt = `After <b>${S.it}</b> step${S.it > 1 ? "s" : ""}: ${S.link}(p) = ${fmt(b0, 2)} + ${fmt(st.b.b1, 2)} × dose (SE of slope ${fmt(Math.sqrt(st.b.v1), 2)}). Deviance <b>${fmt(D, 2)}</b> on 6 df. `
          + (S.it < 3 ? "The line on the right is the new linear predictor; mapping it back gives the curve on the left." : S.link === "cloglog" ? "The asymmetric link fits the low doses: deviance 3.45 against 11.23 for the logit." : "Converged. Try the complementary log-log link.");
      }
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- overdispersion: Poisson vs quasi-Poisson intervals ----------
  L.register("glmoverdisp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lk: 0.3, seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    // Gamma(shape a, scale 1) by Marsaglia–Tsang; Poisson by inversion (means here are small).
    function rgamma(R, a) {
      if (a < 1) return rgamma(R, a + 1) * Math.pow(R(), 1 / a);
      const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
      for (;;) { let x, v; do { x = gauss(R); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = R(); if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
    }
    function rpois(R, lam) { let k = 0, p = Math.exp(-lam), s = p; const u = R(); while (u > s && k < 1000) { k++; p *= lam / k; s += p; } return k; }
    function sample(R, n, size) {
      const x = [], y = [];
      for (let i = 0; i < n; i++) { const xi = -1 + 2 * R(), mu = Math.exp(1 + 0.5 * xi); const lam = size === Infinity ? mu : mu * rgamma(R, size) / size; x.push(xi); y.push(rpois(R, lam)); }
      return { x, y };
    }
    function poisfit(x, y) {
      let b0 = Math.log(y.reduce((s, v) => s + v, 0) / y.length + 0.1), b1 = 0, f;
      for (let it = 0; it < 8; it++) {
        const mu = x.map(v => Math.exp(b0 + b1 * v)), z = x.map((v, i) => b0 + b1 * v + (y[i] - mu[i]) / mu[i]);
        f = wls(x, z, mu); b0 = f.b0; b1 = f.b1;
      }
      const mu = x.map(v => Math.exp(b0 + b1 * v)), X2 = y.reduce((s, v, i) => s + (v - mu[i]) ** 2 / mu[i], 0);
      return { b0, b1, se: Math.sqrt(f.v1), phi: X2 / (x.length - 2), mu };
    }
    let key = "", D = null;
    function compute() {
      const size = S.lk <= 0.001 ? Infinity : 1 / S.lk, R = rng(900 + S.seed), d = sample(R, 100, size), F = poisfit(d.x, d.y);
      // Coverage over 300 fresh datasets.
      const R2 = rng(4242 + S.seed); let cp = 0, cq = 0; const reps = 300;
      for (let r = 0; r < reps; r++) { const s = sample(R2, 100, size), G = poisfit(s.x, s.y); if (Math.abs(G.b1 - 0.5) < 1.96 * G.se) cp++; if (Math.abs(G.b1 - 0.5) < 1.985 * G.se * Math.sqrt(G.phi)) cq++; }
      return { d, F, cp: cp / reps, cq: cq / reps, size };
    }
    function draw() {
      const kk = `${S.lk}|${S.seed}`; if (kk !== key) { key = kk; D = compute(); }
      root.querySelector('[data-out="lk"]').textContent = S.lk <= 0.001 ? "0 (Poisson)" : `${fmt(S.lk, 2)} (k = ${fmt(1 / S.lk, 1)})`;
      const { d, F } = D, { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.5 });
      const ymax = Math.max(12, ...d.y) + 1;
      const A = boxIn(a, -1, 1, 0, ymax, 36, 32, 10, 36);
      axes(k, A, { xs: [-1, 0, 1], ys: [0, Math.round(ymax / 2), Math.floor(ymax)], fx: String, fy: String, xl: "x", grid: true });
      // Poisson ±2 sd band around the fit.
      const f = v => Math.exp(F.b0 + F.b1 * v);
      k.fillStyle = alpha(C.accent, 0.13); k.beginPath();
      for (let s = 0; s <= 60; s++) { const v = -1 + s / 30; const m = f(v); s ? k.lineTo(A.X(v), A.Y(m + 2 * Math.sqrt(m))) : k.moveTo(A.X(v), A.Y(m + 2 * Math.sqrt(m))); }
      for (let s = 60; s >= 0; s--) { const v = -1 + s / 30; const m = f(v); k.lineTo(A.X(v), A.Y(Math.max(0, m - 2 * Math.sqrt(m)))); }
      k.closePath(); k.fill();
      d.x.forEach((v, i) => dot(k, A.X(v), A.Y(d.y[i]), 3, alpha(C.data, 0.5), C.data, 1));
      curve(k, A, f, -1, 1, C.accent, 2.4);
      label(k, "counts, Poisson fit ± 2√μ", a.x + 4, a.y + 13, { size: 11 });
      // Right: coverage bars.
      const B = boxIn(b, 0, 2, 0.5, 1, 40, 46, 10, 36);
      axes(k, B, { ys: [0.5, 0.75, 0.95], fy: v => fmt(100 * v, 0) + "%", grid: true });
      [[D.cp, "Poisson", C.bad], [D.cq, "quasi", C.good]].forEach(([c, t, col], i) => {
        const x0 = B.X(i + 0.2), x1 = B.X(i + 0.8);
        k.fillStyle = alpha(col, 0.55); k.fillRect(x0, B.Y(Math.max(0.5, c)), x1 - x0, B.Y(0.5) - B.Y(Math.max(0.5, c)));
        label(k, t, (x0 + x1) / 2, B.Y(0.5) + 15, { align: "center", size: 11 });
        label(k, fmt(100 * c, 0) + "%", (x0 + x1) / 2, B.Y(Math.max(0.5, c)) - 5, { align: "center", size: 11, color: col });
      });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.left, B.Y(0.95)); k.lineTo(B.left + B.width, B.Y(0.95)); k.stroke(); k.setLineDash([]);
      label(k, "coverage of 95% intervals", b.x + 4, b.y + 13, { size: 11 });
      label(k, "for the slope, 300 datasets", b.x + 4, b.y + 28, { size: 11 });
      out.innerHTML = `This dataset: slope ${fmt(F.b1, 3)} (true 0.5), Poisson SE <b>${fmt(F.se, 3)}</b>, dispersion φ̂ = X²/(n − p) = <b>${fmt(F.phi, 2)}</b>, quasi-Poisson SE ${fmt(F.se, 3)} × √φ̂ = <b>${fmt(F.se * Math.sqrt(F.phi), 3)}</b>. `
        + (S.lk <= 0.001 ? "Pure Poisson counts: φ̂ is near 1 and both intervals are honest." : "The coefficients are still right; only the Poisson standard error is too small, and its intervals miss more and more often.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
