// Scenes for extreme value theory (math/statistics/extreme-value-theory).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Inverse of the standard normal upper tail, accurate for tiny q (Acklam's rational approximation).
  function zUpper(q) {
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239],
      b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1],
      c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    const p = Math.min(q, 1 - q);
    let x;
    if (p < 0.02425) { const t = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * t + c[1]) * t + c[2]) * t + c[3]) * t + c[4]) * t + c[5]) / ((((d[0] * t + d[1]) * t + d[2]) * t + d[3]) * t + 1); }
    else { const t = p - 0.5, r = t * t; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * t / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    // x is the lower-tail quantile of p; the upper-tail quantile of q is -x when q is small.
    return q < 0.5 ? -x : x;
  }
  const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Ncdf = z => 0.5 * (1 + erf(z / Math.SQRT2));

  // ---------- maxima converge to one of three laws ----------
  const DIST = {
    exp: { nm: "exponential", lim: "Gumbel", lo: -3, hi: 7, q2x: q => -Math.log(q), norm: (x, n) => x - Math.log(n), G: x => Math.exp(-Math.exp(-x)), g: x => Math.exp(-x - Math.exp(-x)) },
    normal: { nm: "normal", lim: "Gumbel", lo: -3, hi: 7, q2x: q => zUpper(q),
      norm: (x, n) => { const s = Math.sqrt(2 * Math.log(n)), b = s - (Math.log(Math.log(n)) + Math.log(4 * Math.PI)) / (2 * s); return (x - b) * s; }, G: x => Math.exp(-Math.exp(-x)), g: x => Math.exp(-x - Math.exp(-x)) },
    unif: { nm: "uniform", lim: "Weibull (ξ = −1)", lo: -5, hi: 0.5, q2x: q => 1 - q, norm: (x, n) => n * (x - 1), G: x => x < 0 ? Math.exp(x) : 1, g: x => x < 0 ? Math.exp(x) : 0 },
    pareto: { nm: "Pareto, α = 2", lim: "Fréchet (ξ = ½)", lo: 0, hi: 5, q2x: q => q ** -0.5, norm: (x, n) => x / Math.sqrt(n), G: x => x > 0 ? Math.exp(-(x ** -2)) : 0, g: x => x > 0 ? 2 * x ** -3 * Math.exp(-(x ** -2)) : 0 }
  };
  // Exact CDF of the normalised maximum: F^n at the un-normalised point.
  const Fn = (id, x, n) => {
    if (id === "exp") { const u = x + Math.log(n); return u <= 0 ? 0 : (1 - Math.exp(-u)) ** n; }
    if (id === "unif") { const u = 1 + x / n; return u <= 0 ? 0 : u >= 1 ? 1 : u ** n; }
    if (id === "pareto") { const u = x * Math.sqrt(n); return u <= 1 ? 0 : (1 - u ** -2) ** n; }
    const s = Math.sqrt(2 * Math.log(n)), b = s - (Math.log(Math.log(n)) + Math.log(4 * Math.PI)) / (2 * s); return Math.exp(n * Math.log(Math.max(1e-300, Ncdf(b + x / s))));
  };
  const supErr = (id, n) => { const D = DIST[id]; let m = 0; for (let i = 0; i <= 600; i++) { const x = D.lo + (D.hi - D.lo) * i / 600; m = Math.max(m, Math.abs(Fn(id, x, n) - D.G(x))); } return m; };
  L.register("evmax", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { dist: "exp", lg: 1, seed: 1 };
    knobs(root, S, 2);
    let key = "", Mx, ERR = null;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      const n = Math.round(10 ** S.lg); root.querySelector('[data-out="lg"]').textContent = n.toLocaleString("en");
      const D = DIST[S.dist];
      const kk = `${S.dist}|${S.lg}|${S.seed}`; if (kk !== key) { key = kk; const R = rng(500 + S.seed);
        // Max of n uniforms is U^(1/n); its upper tail 1 - U^(1/n) = -expm1(log U / n) stays accurate for huge n.
        Mx = Array.from({ length: 3000 }, () => { const q = -Math.expm1(Math.log(R()) / n); return D.norm(D.q2x(q), n); }); }
      if (!ERR) { ERR = {}; for (const id in DIST) ERR[id] = Array.from({ length: 17 }, (_, i) => [1 + i / 4, supErr(id, 10 ** (1 + i / 4))]); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.6 });
      const nb = 40, w = (D.hi - D.lo) / nb, cnt = new Array(nb).fill(0); Mx.forEach(v => { const i = Math.floor((v - D.lo) / w); if (i >= 0 && i < nb) cnt[i]++; });
      let gmax = 0; for (let i = 0; i <= 200; i++) gmax = Math.max(gmax, D.g(D.lo + (D.hi - D.lo) * i / 200));
      const ymax = Math.max(gmax, ...cnt.map(c => c / (3000 * w))) * 1.1, A = boxIn(a, D.lo, D.hi, 0, ymax, 34, 46, 12, 36);
      const xt = S.dist === "unif" ? [-4, -2, 0] : S.dist === "pareto" ? [0, 1, 2, 3, 4, 5] : [-2, 0, 2, 4, 6];
      axes(k, A, { xs: xt, ys: [], fx: String, xl: "normalised maximum", grid: false });
      cnt.forEach((c, i) => { const h = c / (3000 * w); k.fillStyle = alpha(C.data, 0.6); k.fillRect(A.X(D.lo + i * w) + 1, A.Y(h), A.X(w) - A.X(0) - 2, A.Y(0) - A.Y(h)); });
      const pts = []; for (let i = 0; i <= 300; i++) { const x = D.lo + (D.hi - D.lo) * i / 300; pts.push([x, D.g(x)]); } path(k, A, pts, C.accent, 2.4);
      label(k, `maxima of ${n.toLocaleString("en")} ${D.nm} draws, 3,000 times`, a.x + 4, a.y + 13, { size: 11 });
      label(k, `orange: the ${D.lim} limit`, a.x + 4, a.y + 29, { size: 11 });
      // Right: worst CDF error against n, log-log, for all four.
      const B = boxIn(b, 1, 5, -5, -0.5, 40, 46, 12, 36);
      axes(k, B, { xs: [1, 2, 3, 4, 5], ys: [-5, -4, -3, -2, -1], fx: v => `10${["¹", "²", "³", "⁴", "⁵"][v - 1]}`, fy: v => `1e${v}`, xl: "block size n", grid: true });
      for (const id of ["exp", "unif", "pareto", "normal"]) { const sel = id === S.dist || (S.dist !== "normal" && id !== "normal"); path(k, B, ERR[id].map(([l, e]) => [l, Math.max(-5, Math.log10(Math.max(e, 1e-6)))]), id === "normal" ? C.bad : C.data, sel ? 2.4 : 1.4, id === "normal" ? null : (id === "exp" ? null : [5, 4])); }
      dot(k, B.X(S.lg), B.Y(Math.max(-5, Math.log10(Math.max(1e-6, supErr(S.dist, n))))), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "largest CDF error vs n" : "largest CDF error against the limit, by n", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "blue: exp/unif/Pareto; red: normal" : "blue: exponential, uniform, Pareto (identical); red: normal", b.x + 4, b.y + 29, { size: 11 });
      const e = supErr(S.dist, n);
      out.innerHTML = `${D.nm[0].toUpperCase() + D.nm.slice(1)} data, blocks of ${n.toLocaleString("en")}: the normalised maximum is within <b>${fmt(e, 4)}</b> of the ${D.lim} CDF everywhere. `
        + (S.dist === "normal" ? "Normal maxima converge only at a logarithmic rate: even at n = 100,000 the error is a few percent, which is why one fits a GEV with a free shape rather than a Gumbel." : "For this distribution the error falls like 1/n: the limit law is excellent already for modest blocks.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- fitting a GEV and the return-level plot ----------
  function nelder(f, x0, step, it = 400) {
    const n = x0.length; let P = [x0.slice()]; for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += step[i]; P.push(p); }
    let V = P.map(f);
    for (let k = 0; k < it; k++) {
      const o = V.map((v, i) => i).sort((i, j) => V[i] - V[j]); P = o.map(i => P[i]); V = o.map(i => V[i]);
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
      const at = t => c.map((v, j) => v + t * (P[n][j] - v)), xr = at(-1), fr = f(xr);
      if (fr < V[0]) { const xe = at(-2), fe = f(xe); if (fe < fr) { P[n] = xe; V[n] = fe; } else { P[n] = xr; V[n] = fr; } }
      else if (fr < V[n - 1]) { P[n] = xr; V[n] = fr; }
      else { const xc = at(0.5), fc = f(xc); if (fc < V[n]) { P[n] = xc; V[n] = fc; } else { for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j])); V[i] = f(P[i]); } } }
    }
    const i = V.indexOf(Math.min(...V)); return { x: P[i], f: V[i] };
  }
  const gevNll = (z, [mu, ls, xi]) => { const s = Math.exp(ls); let t = z.length * ls;
    if (Math.abs(xi) < 1e-6) { for (const v of z) { const y = (v - mu) / s; t += y + Math.exp(-y); } return t; }
    for (const v of z) { const y = 1 + xi * (v - mu) / s; if (y <= 0) return 1e10; t += (1 + 1 / xi) * Math.log(y) + y ** (-1 / xi); } return t; };
  const zT = (mu, s, xi, T) => { const y = -Math.log(1 - 1 / T); return Math.abs(xi) < 1e-6 ? mu - s * Math.log(y) : mu + s / xi * (y ** -xi - 1); };
  L.register("evreturn", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { xi: 0.2, m: 50, seed: 1 };
    knobs(root, S, 2);
    let key = "", F;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function refit() {
      const R = rng(600 + S.seed), z = Array.from({ length: S.m }, () => { const u = R() || 1e-12, y = -Math.log(u); return Math.abs(S.xi) < 1e-6 ? -Math.log(y) : (y ** -S.xi - 1) / S.xi; });
      const mean = z.reduce((s, v) => s + v, 0) / z.length, sd = Math.sqrt(z.reduce((s, v) => s + (v - mean) ** 2, 0) / (z.length - 1));
      const gs = sd * Math.sqrt(6) / Math.PI, gm = mean - 0.5772 * gs;
      let best = { f: Infinity }; for (const x0 of [0.1, -0.1, 0.3]) { const r = nelder(p => gevNll(z, p), [gm, Math.log(gs), x0], [0.2, 0.2, 0.1]); if (r.f < best.f) best = r; }
      const gum = nelder(p => gevNll(z, [p[0], p[1], 0]), [gm, Math.log(gs)], [0.2, 0.2]);
      F = { z, mean, sd, gev: [best.x[0], Math.exp(best.x[1]), best.x[2]], gum: [gum.x[0], Math.exp(gum.x[1])] };
    }
    function draw() {
      root.querySelector('[data-out="m"]').textContent = String(S.m);
      const kk = `${S.xi}|${S.m}|${S.seed}`; if (kk !== key) { key = kk; refit(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.36, wide: 0.44, narrow: 1.6 });
      const zs = F.z, zmax = Math.max(...zs), zmin = Math.min(...zs);
      const A = boxIn(a, 0, S.m, Math.min(-2, zmin), Math.max(zmax, 4) * 1.05, 34, 46, 10, 36);
      axes(k, A, { xs: [0, S.m], ys: [0, Math.round(Math.max(zmax, 4) / 2), Math.round(Math.max(zmax, 4))], fx: String, fy: String, xl: "year", grid: true });
      const bw = Math.max(1, (A.X(1) - A.X(0)) * 0.7); zs.forEach((v, i) => { k.fillStyle = alpha(C.data, 0.75); const y0 = A.Y(Math.max(Math.min(-2, zmin), 0)); k.fillRect(A.X(i + 0.5) - bw / 2, Math.min(A.Y(v), y0), bw, Math.abs(A.Y(v) - y0)); });
      label(k, `${S.m} annual maxima`, a.x + 4, a.y + 13, { size: 11 });
      // Return-level plot: T on a log axis from 1.1 to 1000.
      const Ts = Array.from({ length: 121 }, (_, i) => 10 ** (Math.log10(1.1) + (3 - Math.log10(1.1)) * i / 120));
      const tru = T => zT(0, 1, S.xi, T), gv = T => zT(...F.gev, T), gu = T => zT(F.gum[0], F.gum[1], 0, T), nr = T => F.mean + F.sd * zUpper(1 / T);
      const top = Math.max(tru(1000), gv(1000), zmax) * 1.1, lo = Math.min(-1, zmin - 0.5), B = boxIn(b, Math.log10(1.1), 3, lo, Math.min(top, 40), 40, 46, 12, 36);
      axes(k, B, { xs: [Math.log10(2), 1, 2, 3], ys: [0, Math.round(Math.min(top, 40) / 2), Math.round(Math.min(top, 40))], fx: v => String(Math.round(10 ** v)), fy: String, xl: "return period T (years, log scale)", grid: true });
      const cl = v => Math.min(Math.min(top, 40), v);
      path(k, B, Ts.map(T => [Math.log10(T), cl(nr(T))]), C.bad, 1.6, [5, 3]);
      path(k, B, Ts.map(T => [Math.log10(T), cl(gu(T))]), C.muted, 1.6);
      path(k, B, Ts.map(T => [Math.log10(T), cl(tru(T))]), C.ink, 1.4, [3, 3]);
      path(k, B, Ts.map(T => [Math.log10(T), cl(gv(T))]), C.accent, 2.4);
      const sorted = zs.slice().sort((x, y) => y - x); sorted.forEach((v, i) => { const T = (S.m + 1) / (i + 1); if (T >= 1.1) dot(k, B.X(Math.log10(T)), B.Y(cl(v)), 2.6, C.data, null); });
      path(k, B, [[2, lo], [2, Math.min(top, 40)]], alpha(C.muted, 0.6), 1, [2, 4]);
      label(k, narrow ? "GEV orange, Gumbel grey, normal red" : "fits: GEV (orange), Gumbel (grey), normal (red dashed)", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "truth dotted; dots: data" : "black dotted: the true curve; dots: data at plotting positions", b.x + 4, b.y + 29, { size: 11 });
      const g = F.gev;
      out.innerHTML = `True shape ξ = ${fmt(S.xi, 2)}; the GEV fit gives ξ̂ = <b>${fmt(g[2], 2)}</b> from ${S.m} years. 100-year level: truth <b>${fmt(tru(100), 2)}</b>, GEV <b>${fmt(gv(100), 2)}</b>, Gumbel ${fmt(gu(100), 2)}, normal ${fmt(nr(100), 2)}. `
        + (S.xi > 0.1 ? "With a heavy tail, the Gumbel and normal fits bend over too early and understate rare levels." : S.xi < -0.1 ? "With a bounded tail, the Gumbel and normal fits overstate rare levels." : "Near ξ = 0 all three agree in the range of the data; they part company beyond it.") + " Resample to see how much the fitted curve moves.";
    }
    return { el: root, tick() { draw(); } };
  });
})();
