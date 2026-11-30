// Scenes for copulas and dependence (math/statistics/copulas).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  const t3cdf = t => 0.5 + (t / (Math.sqrt(3) * (1 + t * t / 3)) + Math.atan(t / Math.sqrt(3))) / Math.PI;
  const pearson = (a, b) => { const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb); };
  const ranks = a => { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); idx.forEach((i, k) => { r[i] = (k + 1) / (a.length + 1); }); return r; };
  const kendall = (a, b) => { let s = 0; const n = a.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s += Math.sign((a[i] - a[j]) * (b[i] - b[j])); return 2 * s / (n * (n - 1)); };

  // ---------- Sklar: change the marginals, keep the copula ----------
  const MARG = { normal: { nm: "normal", f: z => z }, lognormal: { nm: "lognormal, σ = 1", f: z => Math.exp(z) }, heavy: { nm: "lognormal, σ = 2", f: z => Math.exp(2 * z) }, cube: { nm: "cubed normal", f: z => z * z * z } };
  L.register("cpsklar", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.7, mx: "normal", my: "heavy", seed: 1 };
    knobs(root, S, 2);
    let key = "", Z;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      if (`${S.seed}` !== key) { key = `${S.seed}`; const R = rng(40 + S.seed); Z = Array.from({ length: 600 }, () => [gauss(R), gauss(R)]); }
      const r = S.rho, z1 = Z.map(p => p[0]), z2 = Z.map(p => r * p[0] + Math.sqrt(1 - r * r) * p[1]);
      const x = z1.map(MARG[S.mx].f), y = z2.map(MARG[S.my].f), u = ranks(x), v = ranks(y);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 2 });
      // Left: the data on their own scales (clipped at the 1st and 99th percentiles to keep the cloud visible).
      const q = (arr, p) => arr.slice().sort((s, t) => s - t)[Math.floor(p * (arr.length - 1))];
      const x0 = q(x, 0.005), x1 = q(x, 0.995), y0 = q(y, 0.005), y1 = q(y, 0.995);
      const A = boxIn(a, x0, x1, y0, y1, 44, 46, 12, 36);
      axes(k, A, { xs: [x0, (x0 + x1) / 2, x1], ys: [y0, (y0 + y1) / 2, y1], fx: v2 => fmt(v2, 1), fy: v2 => fmt(v2, 1), xl: `X: ${MARG[S.mx].nm}`, grid: true });
      x.forEach((xv, i) => { if (xv >= x0 && xv <= x1 && y[i] >= y0 && y[i] <= y1) dot(k, A.X(xv), A.Y(y[i]), 1.9, alpha(C.data, 0.55), null); });
      label(k, narrow ? `the data; Y: ${MARG[S.my].nm}` : `the data (X, Y); Y: ${MARG[S.my].nm}`, a.x + 4, a.y + 13, { size: 11 });
      const B = boxIn(b, 0, 1, 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v2 => fmt(v2, 1), fy: v2 => fmt(v2, 1), xl: "U = rank of X / (n + 1)", grid: true });
      u.forEach((uv, i) => dot(k, B.X(uv), B.Y(v[i]), 1.9, alpha(C.accent, 0.6), null));
      label(k, narrow ? "ranks (U, V): the copula" : "the same pairs as ranks (U, V): the copula", b.x + 4, b.y + 13, { size: 11 });
      const pr = pearson(x, y), sp = pearson(u, v), kt = kendall(u, v);
      out.innerHTML = `Gaussian copula, ρ = ${fmt(r, 2)}; 600 pairs. Pearson correlation of (X, Y): <b>${fmt(pr, 3)}</b> (it was ${fmt(pearson(z1, z2), 3)} with normal marginals). Spearman: <b>${fmt(sp, 3)}</b> (theory ${fmt(6 / Math.PI * Math.asin(r / 2), 3)}); Kendall: <b>${fmt(kt, 3)}</b> (theory ${fmt(2 / Math.PI * Math.asin(r), 3)}). Change the marginals: the right-hand picture and the rank correlations don't move; Pearson does.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- four families at the same Kendall tau ----------
  function sample(fam, tau, R, n) {
    const out = new Array(n);
    if (fam === "gauss" || fam === "t3") {
      const r = Math.sin(Math.PI * tau / 2), s = Math.sqrt(1 - r * r);
      for (let i = 0; i < n; i++) { const a = gauss(R), b = r * a + s * gauss(R);
        if (fam === "gauss") out[i] = [Phi(a), Phi(b)];
        else { const w = (gauss(R) ** 2 + gauss(R) ** 2 + gauss(R) ** 2) / 3, sc = 1 / Math.sqrt(w); out[i] = [t3cdf(a * sc), t3cdf(b * sc)]; } }
    } else if (fam === "clayton") {
      const th = 2 * tau / (1 - tau);
      for (let i = 0; i < n; i++) { const u = R() || 1e-12, w = R() || 1e-12; out[i] = [u, ((w ** (-th / (1 + th)) - 1) * u ** -th + 1) ** (-1 / th)]; }
    } else {
      const th = frankTheta(tau);
      for (let i = 0; i < n; i++) { const u = R(), w = R(); out[i] = [u, -Math.log(1 + w * (Math.exp(-th) - 1) / (w + (1 - w) * Math.exp(-th * u))) / th]; }
    }
    return out;
  }
  // Frank's tau = 1 - 4/θ (1 - D1(θ)), inverted by bisection.
  const debye = th => { let s = 0; const m = 400; for (let i = 1; i <= m; i++) { const t = th * (i - 0.5) / m; s += t / Math.expm1(t); } return s / m; };
  const frankTheta = tau => { let lo = 0.01, hi = 80; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (1 - 4 / m * (1 - debye(m))) < tau ? lo = m : hi = m; } return (lo + hi) / 2; };
  const FAM = { gauss: { nm: "Gaussian", col: () => C.data }, t3: { nm: "t, ν = 3", col: () => C.accent }, clayton: { nm: "Clayton", col: () => C.bad }, frank: { nm: "Frank", col: () => C.muted } };
  L.register("cptail", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fam: "t3", tau: 0.5, seed: 1 };
    knobs(root, S, 2);
    let key = "", D;
    const qs = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function refresh() {
      D = {};
      for (const f in FAM) { const R = rng(900 + S.seed + f.length * 13), big = sample(f, S.tau, R, 120000);
        const lo = qs.map(q => { let a = 0, c = 0; for (const [u, v] of big) if (u < q) { a++; if (v < q) c++; } return c / a; });
        const hi = qs.map(q => { let a = 0, c = 0; for (const [u, v] of big) if (u > 1 - q) { a++; if (v > 1 - q) c++; } return c / a; });
        D[f] = { pts: big.slice(0, 1500), lo, hi }; }
    }
    function draw() {
      const kk = `${S.tau}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const F = FAM[S.fam], d = D[S.fam];
      const { k, a, b, narrow } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 2 });
      const A = boxIn(a, 0, 1, 0, 1, 34, 46, 12, 36);
      axes(k, A, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "U", grid: true });
      k.fillStyle = alpha(C.bad, 0.1); k.fillRect(A.X(0), A.Y(0.1), A.X(0.1) - A.X(0), A.Y(0) - A.Y(0.1)); k.fillRect(A.X(0.9), A.Y(1), A.X(1) - A.X(0.9), A.Y(0.9) - A.Y(1));
      d.pts.forEach(([u, v]) => dot(k, A.X(u), A.Y(v), 1.7, alpha(F.col(), 0.6), null));
      label(k, `${F.nm} copula, Kendall τ = ${fmt(S.tau, 2)}`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "shaded: the 10% corners" : "1,500 draws; shaded: the 10% corners", a.x + 4, a.y + 29, { size: 11 });
      // Right: P(V < q | U < q) against q (log scale) for every family.
      const B = boxIn(b, Math.log10(0.002), Math.log10(0.5), 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [-2.5, -2, -1, Math.log10(0.5)].map(v => v), ys: [0, 0.5, 1], fx: v => v < -2.4 ? "0.003" : fmt(10 ** v, v < -1.5 ? 2 : 1), fy: v => fmt(v, 1), xl: "q (log scale)", grid: true });
      for (const f in FAM) { const sel = f === S.fam; path(k, B, qs.map((q, i) => [Math.log10(q), D[f].lo[i]]), FAM[f].col(), sel ? 2.8 : 1.4, sel ? null : [4, 3]); }
      label(k, narrow ? "P(V < q | U < q): joint crashes" : "P(V < q | U < q): how often a crash in one brings a crash in the other", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "blue Gauss, orange t, red Clayton, grey Frank" : "blue Gaussian, orange t₃, red Clayton, grey Frank; solid: selected", b.x + 4, b.y + 29, { size: 11 });
      const i1 = qs.indexOf(0.01), lam = fmt(2 ** (-(1 - S.tau) / (2 * S.tau)), 2);
      out.innerHTML = `${F.nm} copula with τ = ${fmt(S.tau, 2)}. Given U below its 1% quantile, V is too with probability <b>${fmt(d.lo[i1], 3)}</b> (independence: 0.01); for the upper 1% corner, <b>${fmt(d.hi[i1], 3)}</b>. `
        + (S.fam === "gauss" ? "The Gaussian curve keeps falling as q → 0: no tail dependence, however strong the correlation." : S.fam === "t3" ? "The t copula levels off: symmetric tail dependence." : S.fam === "clayton" ? `Clayton levels off at λ_L = 2^(−1/θ) = ${lam} in the lower corner but has none in the upper.` : "Frank has no tail dependence in either corner, less even than the Gaussian at practical levels.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
