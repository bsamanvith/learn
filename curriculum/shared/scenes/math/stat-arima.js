// Scenes for ARIMA models (math/statistics/arima).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // ---------- ACF and PACF signatures ----------
  const pacfFrom = rho => { const K = rho.length - 1, out = [1]; let phi = []; for (let k = 1; k <= K; k++) { const num = rho[k] - phi.reduce((s, p, i) => s + p * rho[k - 1 - i], 0), den = 1 - phi.reduce((s, p, i) => s + p * rho[i + 1], 0), a = num / den; phi = phi.map((p, i) => p - a * phi[k - 2 - i]).concat([a]); out.push(a); } return out; };
  L.register("arimaacf", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "ar2", a: 1, b: -0.5, c: 0.6, n: 200, seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    const K = 20;
    function coefs() {
      if (S.kind === "ar1") return { phi: [S.a], theta: [] };
      if (S.kind === "ar2") return { phi: [S.a, S.b], theta: [] };
      if (S.kind === "ma1") return { phi: [], theta: [S.c] };
      return { phi: [S.a], theta: [S.c] };
    }
    const stationary = phi => phi.length === 0 || (phi.length === 1 ? Math.abs(phi[0]) < 1 : Math.abs(phi[1]) < 1 && phi[1] + phi[0] < 1 && phi[1] - phi[0] < 1);
    function refresh() {
      const { phi, theta } = coefs(), st = stationary(phi), R = rng(70 + S.seed), burn = st ? 300 : 0, n = S.n + burn, e = Array.from({ length: n }, () => gauss(R)), x = new Array(n).fill(0);
      for (let t = 0; t < n; t++) { let v = e[t]; phi.forEach((p, i) => { if (t - 1 - i >= 0) v += p * x[t - 1 - i]; }); theta.forEach((q, j) => { if (t - 1 - j >= 0) v += q * e[t - 1 - j]; }); x[t] = Math.max(-1e6, Math.min(1e6, v)); }
      const y = x.slice(burn), m = y.reduce((s, v) => s + v, 0) / y.length, c0 = y.reduce((s, v) => s + (v - m) ** 2, 0);
      const sacf = Array.from({ length: K + 1 }, (_, k) => { let s = 0; for (let t = k; t < y.length; t++) s += (y[t] - m) * (y[t - k] - m); return s / c0; });
      let tacf = null;
      if (st) { const J = 400, psi = [1]; for (let j = 1; j <= J; j++) { let v = j <= theta.length ? theta[j - 1] : 0; phi.forEach((p, i) => { if (j - 1 - i >= 0) v += p * psi[j - 1 - i]; }); psi.push(v); }
        const g = Array.from({ length: K + 1 }, (_, k) => { let s = 0; for (let j = 0; j + k <= J; j++) s += psi[j] * psi[j + k]; return s; }); tacf = g.map(v => v / g[0]); }
      M = { y, sacf, spacf: pacfFrom(sacf), tacf, tpacf: tacf ? pacfFrom(tacf) : null, st, phi, theta };
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function bars(k, box, vals, theo, n, title, sub) {
      const B = boxIn(box, 0, K + 0.5, -1, 1, 34, 34, 12, 28);
      axes(k, B, { xs: [1, 5, 10, 15, 20], ys: [-1, 0, 1], fx: String, fy: String, grid: true });
      const w = (B.X(1) - B.X(0)) * 0.5, bd = 2 / Math.sqrt(n);
      for (const s of [-bd, bd]) path(k, B, [[0, s], [K + 0.5, s]], C.muted, 1, [3, 3]);
      for (let j = 1; j <= K; j++) { const v = vals[j]; k.fillStyle = alpha(C.data, 0.75); k.fillRect(B.X(j) - w / 2, Math.min(B.Y(v), B.Y(0)), w, Math.abs(B.Y(v) - B.Y(0))); if (theo) dot(k, B.X(j), B.Y(theo[j]), 3, C.accent, null); }
      label(k, title, box.x + 4, box.y + 12, { size: 11 }); if (sub) label(k, sub, box.x + 4, box.y + 26, { size: 11 });
    }
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const kk = `${S.kind}|${S.a}|${S.b}|${S.c}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 2.2 });
      const lim = Math.max(3, ...M.y.map(Math.abs)) * 1.05, A = boxIn(a, 0, S.n, -lim, lim, 44, 46, 12, 36);
      axes(k, A, { xs: [0, Math.round(S.n / 2), S.n], ys: [-Math.round(lim * 0.8), 0, Math.round(lim * 0.8)], fx: String, fy: v => fmt(v, 0), xl: "time t", grid: true });
      path(k, A, M.y.map((v, t) => [t, v]), C.data, 1.3);
      const nm = { ar1: `AR(1), φ = ${fmt(S.a, 2)}`, ar2: `AR(2), φ = (${fmt(S.a, 2)}, ${fmt(S.b, 2)})`, ma1: `MA(1), θ = ${fmt(S.c, 2)}`, arma: `ARMA(1,1), φ = ${fmt(S.a, 2)}, θ = ${fmt(S.c, 2)}` }[S.kind];
      label(k, nm, a.x + 4, a.y + 13, { size: 11 });
      label(k, M.st ? "a stationary sample path" : "not stationary: the path explodes or wanders", a.x + 4, a.y + 29, { size: 11, color: M.st ? C.ink : C.bad });
      const h = b.h / 2, top = { x: b.x, y: b.y, w: b.w, h }, bot = { x: b.x, y: b.y + h, w: b.w, h };
      bars(k, top, M.sacf, M.tacf, S.n, narrow ? "ACF: sample bars, theory dots" : "autocorrelation: sample (bars), theory (dots)", null);
      bars(k, bot, M.spacf, M.tpacf, S.n, narrow ? "PACF" : "partial autocorrelation; dashed: ±2/√n", null);
      const cut = j => M.spacf.slice(j + 1).every(v => Math.abs(v) < 2.5 / Math.sqrt(S.n));
      out.innerHTML = `${nm}, n = ${S.n}. ` + (M.st
        ? (S.kind === "ma1" ? `The ACF is ${fmt(M.tacf[1], 2)} at lag 1 (θ/(1 + θ²)) and 0 after: an MA(q) ACF cuts off after lag q, while its PACF decays.`
          : S.kind === "arma" ? "Both ACF and PACF tail off: neither cuts off, the sign of a mixed ARMA model."
          : `The PACF ${cut(M.phi.length) ? "cuts off" : "should cut off"} after lag ${M.phi.length} while the ACF decays${S.kind === "ar2" && S.a * S.a + 4 * S.b < 0 ? " in a damped oscillation (complex roots)" : ""}: the signature of AR(${M.phi.length}).`)
        : "These coefficients put a root of the AR polynomial on or inside the unit circle, so there is no stationary solution and the theory curves are absent.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- the airline model ----------
  const AIR = [112, 118, 132, 129, 121, 135, 148, 148, 136, 119, 104, 118, 115, 126, 141, 135, 125, 149, 170, 170, 158, 133, 114, 140,
    145, 150, 178, 163, 172, 178, 199, 199, 184, 162, 146, 166, 171, 180, 193, 181, 183, 218, 230, 242, 209, 191, 172, 194,
    196, 196, 236, 235, 229, 243, 264, 272, 237, 211, 180, 201, 204, 188, 235, 227, 234, 264, 302, 293, 259, 229, 203, 229,
    242, 233, 267, 269, 270, 315, 364, 347, 312, 274, 237, 278, 284, 277, 317, 313, 318, 374, 413, 405, 355, 306, 271, 306,
    315, 301, 356, 348, 355, 422, 465, 467, 404, 347, 305, 336, 340, 318, 362, 348, 363, 435, 491, 505, 404, 359, 310, 337,
    360, 342, 406, 396, 420, 472, 548, 559, 463, 407, 362, 405, 417, 391, 419, 461, 472, 535, 622, 606, 508, 461, 390, 432];
  const LY = AIR.map(Math.log);
  L.register("arimafc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { th: -0.36, Th: -0.56, ntr: 120 };
    const show = knobs(root, S, 2);
    let key = "", G;
    const resid = (th, Th, w) => { const e = new Float64Array(w.length); for (let t = 0; t < w.length; t++) e[t] = w[t] - (t >= 1 ? th * e[t - 1] : 0) - (t >= 12 ? Th * e[t - 12] : 0) - (t >= 13 ? th * Th * e[t - 13] : 0); return e; };
    const wOf = ntr => { const d = []; for (let t = 1; t < ntr; t++) d.push(LY[t] - LY[t - 1]); const w = []; for (let t = 12; t < d.length; t++) w.push(d[t] - d[t - 12]); return w; };
    const ss = (th, Th, w) => { const e = resid(th, Th, w); let s = 0; for (let t = 13; t < e.length; t++) s += e[t] * e[t]; return s; };
    function grid() {
      const w = wOf(S.ntr), N = 41, vals = [];
      let best = { s: Infinity };
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const th = -0.95 + 1.9 * i / (N - 1), Th = -0.95 + 1.9 * j / (N - 1), s = ss(th, Th, w); vals.push([th, Th, s]); if (s < best.s) best = { th, Th, s }; }
      // Refine the minimum by a few rounds of local search.
      let step = 0.05; for (let r = 0; r < 40; r++) { let moved = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const th = best.th + dx * step, Th = best.Th + dy * step; if (Math.abs(th) < 0.99 && Math.abs(Th) < 0.99) { const s = ss(th, Th, w); if (s < best.s) { best = { th, Th, s }; moved = true; } } } if (!moved) step /= 2; }
      G = { w, vals, best, N };
    }
    wire(root, S, { fit: () => { S.th = +G.best.th.toFixed(2); S.Th = +G.best.Th.toFixed(2); show(); } });
    function draw() {
      const yr = 1949 + Math.floor(S.ntr / 12) - 1;
      root.querySelector('[data-out="ntr"]').textContent = `end of ${yr}`;
      if (`${S.ntr}` !== key) { key = `${S.ntr}`; grid(); }
      const ntr = S.ntr, H = Math.min(24, 144 - ntr), w = G.w, e = resid(S.th, S.Th, w), m = e.length;
      let s2 = 0; for (let t = 13; t < m; t++) s2 += e[t] * e[t]; s2 /= (m - 15);
      const ee = new Array(ntr).fill(0); for (let t = 0; t < m; t++) ee[t + 13] = e[t];
      const yy = LY.slice(0, ntr);
      for (let h = 0; h < H; h++) { const t = ntr + h, eh = q => (t - q < ntr ? ee[t - q] : 0); yy.push(yy[t - 1] + yy[t - 12] - yy[t - 13] + S.th * eh(1) + S.Th * eh(12) + S.th * S.Th * eh(13)); }
      const ma = q => q === 0 ? 1 : q === 1 ? S.th : q === 12 ? S.Th : q === 13 ? S.th * S.Th : 0, psi = [];
      for (let j = 0; j < H; j++) psi.push(ma(j) + (j >= 1 ? psi[j - 1] : 0) + (j >= 12 ? psi[j - 12] : 0) - (j >= 13 ? psi[j - 13] : 0));
      let cum = 0; const sd = psi.map(p => Math.sqrt(s2 * (cum += p * p)));
      const fc = yy.slice(ntr);
      let ape = 0, in95 = 0; for (let h = 0; h < H; h++) { ape += Math.abs(Math.exp(fc[h]) - AIR[ntr + h]) / AIR[ntr + h]; if (Math.abs(LY[ntr + h] - fc[h]) <= 1.96 * sd[h]) in95++; }
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.6 });
      const t0 = Math.max(0, ntr - 60), A = boxIn(a, t0, ntr + 24, 100, 800, 44, 46, 12, 36);
      const yrs = []; for (let t = 0; t <= 144; t += 12) if (t >= t0 && t <= ntr + 24) yrs.push(t);
      axes(k, A, { xs: yrs, ys: [200, 400, 600, 800], fx: t => String(1949 + t / 12), fy: String, xl: narrow ? "year" : "year (monthly passengers, thousands)", grid: true });
      k.fillStyle = alpha(C.accent, 0.12); k.beginPath(); fc.forEach((f, h) => { const X = A.X(ntr + h), Y = A.Y(Math.min(800, Math.exp(f + 1.96 * sd[h]))); h ? k.lineTo(X, Y) : k.moveTo(X, Y); });
      for (let h = H - 1; h >= 0; h--) k.lineTo(A.X(ntr + h), A.Y(Math.max(100, Math.exp(fc[h] - 1.96 * sd[h])))); k.closePath(); k.fill();
      k.fillStyle = alpha(C.accent, 0.2); k.beginPath(); fc.forEach((f, h) => { const X = A.X(ntr + h), Y = A.Y(Math.min(800, Math.exp(f + 1.2816 * sd[h]))); h ? k.lineTo(X, Y) : k.moveTo(X, Y); });
      for (let h = H - 1; h >= 0; h--) k.lineTo(A.X(ntr + h), A.Y(Math.max(100, Math.exp(fc[h] - 1.2816 * sd[h])))); k.closePath(); k.fill();
      path(k, A, AIR.slice(t0, ntr).map((v, i) => [t0 + i, v]), C.data, 1.6);
      AIR.slice(ntr, ntr + H).forEach((v, h) => dot(k, A.X(ntr + h), A.Y(v), 2.6, C.ink, null));
      path(k, A, fc.map((f, h) => [ntr + h, Math.exp(f)]), C.accent, 2.2);
      label(k, narrow ? "data, forecast, 80/95% bands" : "airline passengers (blue), forecast with 80% and 95% bands (orange)", a.x + 4, a.y + 13, { size: 11 });
      label(k, "dots: what actually happened", a.x + 4, a.y + 29, { size: 11 });
      // Right: the conditional sum of squares over (θ, Θ).
      const B = boxIn(b, -0.95, 0.95, -0.95, 0.95, 40, 46, 12, 36);
      const lo = Math.log(G.best.s), cell = (B.X(1.9 / (G.N - 1)) - B.X(0)) + 1, cellh = (B.Y(0) - B.Y(1.9 / (G.N - 1))) + 1;
      G.vals.forEach(([th, Th, s]) => { const z = Math.min(1, (Math.log(s) - lo) / 1.5); k.fillStyle = alpha(C.accent, 0.75 * (1 - z) ** 2); k.fillRect(Math.round(B.X(th) - cell / 2), Math.round(B.Y(Th) - cellh / 2), Math.ceil(cell), Math.ceil(cellh)); });
      axes(k, B, { xs: [-0.9, 0, 0.9], ys: [-0.9, 0, 0.9], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "θ (lag 1)", grid: true });
      dot(k, B.X(G.best.th), B.Y(G.best.Th), 4, null, C.ink, 1.6); dot(k, B.X(S.th), B.Y(S.Th), 5, C.data, C.panel, 1.5);
      label(k, narrow ? "sum of squares over (θ, Θ)" : "sum of squared residuals; strong colour = small", b.x + 4, b.y + 13, { size: 11 });
      label(k, "ring: least squares; dot: yours; up: Θ", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `Airline model (0,1,1)(0,1,1)₁₂ on log passengers, fitted to ${1949}–${yr}. Least squares gives θ = ${fmt(G.best.th, 2)}, Θ = ${fmt(G.best.Th, 2)}; yours θ = ${fmt(S.th, 2)}, Θ = ${fmt(S.Th, 2)}, residual sd ${fmt(Math.sqrt(s2), 4)}. `
        + (H > 0 ? `Over the next ${H} months the forecast is off by <b>${fmt(100 * ape / H, 1)}%</b> on average, and ${in95} of ${H} actual values fall inside the 95% band.` : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
