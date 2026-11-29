// Scenes for nonparametric regression (math/statistics/nonparametric-regression).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const SIG = 0.5, m = x => Math.sin(12 * (x + 0.2)) / (x + 0.2);
  const G = []; for (let i = 0; i <= 200; i++) G.push(i / 200);
  const MG = G.map(m);
  function data(R, n) { const x = []; for (let i = 0; i < n; i++) x.push(R()); x.sort((a, b) => a - b); return { x, y: x.map(v => m(v) + SIG * gauss(R)) }; }

  // ---------- small dense linear algebra ----------
  function inv(A) {
    const n = A.length, M = A.map((r, i) => r.concat(Array.from({ length: n }, (_, j) => +(i === j))));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-300;
      for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c && M[r][c]) { const f = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
    }
    return M.map(r => r.slice(n));
  }
  // Cubic B-splines with equally spaced knots on [0, 1], K basis functions.
  const beta = u => u < 0 || u >= 4 ? 0 : u < 1 ? u ** 3 / 6 : u < 2 ? (-3 * u ** 3 + 12 * u * u - 12 * u + 4) / 6 : u < 3 ? (3 * u ** 3 - 24 * u * u + 60 * u - 44) / 6 : (4 - u) ** 3 / 6;
  const bsp = K => { const dk = 1 / (K - 3); return x => Array.from({ length: K }, (_, j) => beta((Math.min(x, 1 - 1e-9) - (j - 3) * dk) / dk)); };
  const leg = d => x => { const u = 2 * x - 1, P = [1, u]; for (let k = 1; k < d; k++) P.push(((2 * k + 1) * u * P[k] - k * P[k - 1]) / (k + 1)); return P.slice(0, d + 1); };
  const pen2 = K => { const P = Array.from({ length: K }, () => new Array(K).fill(0)); for (let i = 0; i + 2 < K; i++) { const d = [1, -2, 1]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) P[i + a][i + b] += d[a] * d[b]; } return P; };

  // A linear smoother: weight row over the data at any x0, plus fitted values and S_ii.
  function smoother(D, kind, s) {
    const n = D.x.length;
    if (kind === "nw" || kind === "ll") {
      const h = Math.pow(10, -2.3 + 1.8 * s);
      const row = x0 => {
        const k = D.x.map(xi => Math.exp(-0.5 * ((xi - x0) / h) ** 2));
        if (kind === "ll") { let s1 = 0, s2 = 0; D.x.forEach((xi, i) => { const d = xi - x0; s1 += k[i] * d; s2 += k[i] * d * d; }); D.x.forEach((xi, i) => { k[i] *= s2 - (xi - x0) * s1; }); }
        const t = k.reduce((a, b) => a + b, 0) || 1e-300; return k.map(v => v / t);
      };
      return { row, h, fitAt: x0 => row(x0).reduce((a, v, j) => a + v * D.y[j], 0), sii: i => row(D.x[i])[i] };
    }
    let basis, P, lam = 0;
    if (kind === "spline") { basis = bsp(40); P = pen2(40); lam = Math.pow(10, -3 + 7 * s) * n / 150; }
    else { const d = Math.round(20 - 19 * s); basis = leg(d); P = null; }
    const B = D.x.map(basis), p = B[0].length, A = Array.from({ length: p }, () => new Array(p).fill(0));
    B.forEach(b => { for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) A[i][j] += b[i] * b[j]; });
    for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) A[i][j] += (P ? lam * P[i][j] : 0) + (i === j ? 1e-9 : 0);
    const Ai = inv(A);
    const row = x0 => { const b = basis(x0), c = Ai.map(r => r.reduce((s2, v, j) => s2 + v * b[j], 0)); return B.map(bi => bi.reduce((s2, v, j) => s2 + v * c[j], 0)); };
    const bty = new Array(p).fill(0); B.forEach((b, i) => b.forEach((v, j) => { bty[j] += v * D.y[i]; }));
    const coef = Ai.map(r => r.reduce((s2, v, j) => s2 + v * bty[j], 0));
    const fitAt = x0 => basis(x0).reduce((s2, v, j) => s2 + v * coef[j], 0);
    const sii = i => { const b = B[i]; let t = 0; for (let u = 0; u < p; u++) { if (!b[u]) continue; let r = 0; for (let v = 0; v < p; v++) r += Ai[u][v] * b[v]; t += b[u] * r; } return t; };
    return { row, lam, deg: p - 1, fitAt, sii };
  }
  function evaluate(D, kind, s, withCurve) {
    const sm = smoother(D, kind, s), n = D.x.length;
    let rss = 0, cv = 0, tr = 0;
    D.x.forEach((xi, i) => { const yh = sm.fitAt(xi), sii = sm.sii(i), r = D.y[i] - yh; rss += r * r; tr += sii; cv += (r / (1 - Math.min(0.999, sii))) ** 2; });
    const fit = withCurve ? G.map(g => sm.fitAt(g)) : null;
    const mse = fit ? fit.reduce((a, v, i) => a + (v - MG[i]) ** 2, 0) / G.length : null;
    return { sm, df: tr, cv: cv / n, gcv: rss / n / (1 - tr / n) ** 2, fit, mse };
  }

  // ---------- one sample, four smoothers ----------
  L.register("npfit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: 0.45, x0: 0.02, n: 150, kind: "ll", seed: 3 };
    knobs(root, S, 2);
    let key = "", D, curve = [], ekey = "", E;
    function refresh() {
      D = data(rng(400 + S.seed), S.n);
      const ss = S.kind === "poly" ? Array.from({ length: 20 }, (_, i) => i / 19) : Array.from({ length: 26 }, (_, i) => i / 25);
      curve = ss.map(s => { const e = evaluate(D, S.kind, s, true); return { s, df: e.df, cv: e.cv, err: e.mse + SIG * SIG }; });
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="x0"]').textContent = fmt(S.x0, 2);
      const kk = `${S.kind}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const ek = `${kk}|${S.s}`; if (ek !== ekey) { ekey = ek; E = evaluate(D, S.kind, S.s, true); }
      const sm = E.sm;
      root.querySelector('[data-out="s"]').textContent = S.kind === "poly" ? `degree ${sm.deg}` : S.kind === "spline" ? `λ = ${sm.lam.toExponential(1)}` : `h = ${fmt(sm.h, 3)}`;
      const { k, a, b, narrow } = panes(cv, { frac: 0.58, wide: 0.46, narrow: 1.9 });
      const A = boxIn(a, 0, 1, -4, 5, 36, 40, 12, 108);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-2, 0, 2, 4], fx: v => fmt(v, 2), fy: String, grid: true });
      D.x.forEach((xi, i) => dot(k, A.X(xi), A.Y(Math.max(-4, Math.min(5, D.y[i]))), 2.2, alpha(C.data, 0.55), null));
      path(k, A, G.map((g, i) => [g, MG[i]]), C.ink, 1.4, [5, 4]);
      path(k, A, G.map((g, i) => [g, Math.max(-4.2, Math.min(5.2, E.fit[i]))]), C.accent, 2.4);
      const w = sm.row(S.x0), f0 = w.reduce((s2, v, j) => s2 + v * D.y[j], 0);
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(S.x0), A.top); k.lineTo(A.X(S.x0), A.top + A.height + 92); k.stroke(); k.setLineDash([]);
      if (f0 > -4 && f0 < 5) dot(k, A.X(S.x0), A.Y(f0), 4.5, C.accent, C.panel, 1.5);
      label(k, "fit (orange), truth (dashed)", a.x + 4, a.y + 13, { size: 11 });
      // Weight strip: the row of S that produces the fitted value at x0.
      const wy = A.top + A.height + 62, wmax = Math.max(1e-6, ...w.map(Math.abs));
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(A.left, wy); k.lineTo(A.left + A.width, wy); k.stroke();
      D.x.forEach((xi, j) => { const v = w[j] / wmax * 26; if (Math.abs(v) < 0.3) return; k.strokeStyle = v > 0 ? C.accent : C.bad; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(xi), wy); k.lineTo(A.X(xi), wy - v); k.stroke(); });
      label(k, narrow ? "weights in the fit at x₀ (red < 0)" : "weights each data point gets in the fitted value at x₀ (red: negative)", a.x + 4, wy + 26, { size: 11 });
      // Right: CV and true error against degrees of freedom.
      const dmax = 42, ymx = 1.2, B = boxIn(b, 0, dmax, 0, ymx, 42, 40, 12, 36);
      axes(k, B, { xs: [0, 10, 20, 30, 40], ys: [0, 0.25, 0.5, 0.75, 1], fx: String, fy: v => fmt(v, 2), xl: narrow ? "df = tr S" : "effective degrees of freedom, tr S", grid: true });
      const pts = curve.filter(c => c.df <= dmax).sort((p, q) => p.df - q.df);
      k.strokeStyle = C.good; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.left, B.Y(SIG * SIG)); k.lineTo(B.left + B.width, B.Y(SIG * SIG)); k.stroke(); k.setLineDash([]);
      path(k, B, pts.map(c => [c.df, Math.min(ymx, c.err)]), C.ink, 1.6, [5, 3]);
      path(k, B, pts.map(c => [c.df, Math.min(ymx, c.cv)]), C.accent, 2.2);
      if (E.df <= dmax) dot(k, B.X(E.df), B.Y(Math.min(ymx, E.cv)), 4.5, C.accent, C.panel, 1.5);
      label(k, "CV estimate (orange) vs true error (dashed)", b.x + 4, b.y + 13, { size: 11 });
      label(k, "green: noise floor σ² = 0.25", b.x + 4, b.y + 29, { size: 11, color: C.good });
      const best = curve.reduce((p, q) => q.cv < p.cv ? q : p);
      const name = { nw: "Nadaraya–Watson", ll: "Local linear", spline: "Smoothing spline (P-spline)", poly: "Polynomial" }[S.kind];
      out.innerHTML = `${name}: <b>${fmt(E.df, 1)}</b> effective degrees of freedom, CV ${fmt(E.cv, 3)}, true MSE against m <b>${fmt(E.mse, 3)}</b>. `
        + `Fitted value at x₀ = ${fmt(S.x0, 2)}: ${fmt(f0, 2)} (truth ${fmt(m(S.x0), 2)}). CV is lowest at about ${fmt(best.df, 1)} df. `
        + (E.df > best.df * 1.8 ? "Too rough: the fit chases noise." : E.df < best.df / 1.8 ? "Too smooth: the fast swings on the left are flattened." : "Near the CV choice.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- backfitting an additive model ----------
  L.register("npgam", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.6, run: false, seed: 1 };
    knobs(root, S, 2);
    const g1 = x => Math.sin(2 * Math.PI * x), g2 = x => 4 * (x - 0.5) ** 2 - 1 / 3, N = 300;
    const Phi = z => 0.5 * (1 + Math.tanh(0.7978845608 * (z + 0.044715 * z ** 3)));
    let D, f1, f2, sweeps, hist, frames = 0, sm1, sm2;
    function makeSm(x) {
      const basis = bsp(16), P = pen2(16), B = x.map(basis), p = 16, A = Array.from({ length: p }, () => new Array(p).fill(0));
      B.forEach(b => { for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) A[i][j] += b[i] * b[j]; });
      for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) A[i][j] += 2 * P[i][j];
      const Ai = inv(A);
      const coef = r => { const bt = new Array(p).fill(0); B.forEach((b, i) => b.forEach((v, j) => { bt[j] += v * r[i]; })); return Ai.map(row => row.reduce((s2, v, j) => s2 + v * bt[j], 0)); };
      return { fit: r => { const c = coef(r); return { at: x.map(xi => basis(xi).reduce((s2, v, j) => s2 + v * c[j], 0)), fn: t => basis(t).reduce((s2, v, j) => s2 + v * c[j], 0) }; } };
    }
    function reset() {
      const R = rng(900 + S.seed), x1 = [], x2 = [], y = [];
      for (let i = 0; i < N; i++) { const z = gauss(R), a = Math.sqrt(1 - S.rho) * gauss(R) + Math.sqrt(S.rho) * z, b = Math.sqrt(1 - S.rho) * gauss(R) + Math.sqrt(S.rho) * z; x1.push(Phi(a)); x2.push(Phi(b)); }
      x1.forEach((_, i) => y.push(g1(x1[i]) + g2(x2[i]) + SIG * gauss(R)));
      const ybar = y.reduce((s2, v) => s2 + v, 0) / N; D = { x1, x2, y, ybar };
      sm1 = makeSm(x1); sm2 = makeSm(x2);
      f1 = { at: new Array(N).fill(0), fn: () => 0 }; f2 = { at: new Array(N).fill(0), fn: () => 0 }; sweeps = 0; hist = []; S.run = false;
    }
    const centre = F => { const c = F.at.reduce((s2, v) => s2 + v, 0) / N; return { at: F.at.map(v => v - c), fn: t => F.fn(t) - c }; };
    const err = F => { let e = 0; for (let i = 0; i <= 50; i++) { const t = i / 50; e += (F[0].fn(t) - g1(t)) ** 2 + (F[1].fn(t) - g2(t)) ** 2; } return e / 51; };
    function step() {
      const old = f1.at.slice();
      f1 = centre(sm1.fit(D.y.map((v, i) => v - D.ybar - f2.at[i])));
      f2 = centre(sm2.fit(D.y.map((v, i) => v - D.ybar - f1.at[i])));
      sweeps++; hist.push({ e: err([f1, f2]), ch: Math.max(...f1.at.map((v, i) => Math.abs(v - old[i]))) });
    }
    reset();
    wire(root, S, { step: () => { S.run = false; step(); }, run: () => { S.run = true; }, reset: () => { S.seed++; reset(); } });
    let lastRho = S.rho;
    function draw() {
      if (S.rho !== lastRho) { lastRho = S.rho; reset(); }
      if (S.run && sweeps < 30 && ++frames % 14 === 0) step();
      if (sweeps >= 30 || (hist.length && hist[hist.length - 1].ch < 1e-4)) S.run = false;
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      [[a, D.x1, f1, f2, g1, "x₁"], [b, D.x2, f2, f1, g2, "x₂"]].forEach(([p, x, F, Other, g, nm]) => {
        const A = boxIn(p, 0, 1, -2.5, 2.5, 36, 46, 12, 36);
        axes(k, A, { xs: [0, 0.5, 1], ys: [-2, -1, 0, 1, 2], fx: v => fmt(v, 1), fy: String, xl: nm, grid: true });
        x.forEach((xi, i) => { const r = D.y[i] - D.ybar - Other.at[i]; dot(k, A.X(xi), A.Y(Math.max(-2.5, Math.min(2.5, r))), 2, alpha(C.data, 0.45), null); });
        const T = []; for (let i = 0; i <= 100; i++) T.push(i / 100);
        path(k, A, T.map(t => [t, g(t)]), C.ink, 1.4, [5, 4]);
        if (sweeps) path(k, A, T.map(t => [t, F.fn(t)]), C.accent, 2.4);
        label(k, `partial residual for ${nm}, fit ĝ (orange)`, p.x + 4, p.y + 13, { size: 11 });
        label(k, narrow ? "dashed: true component" : "dashed: the true component", p.x + 4, p.y + 29, { size: 11 });
      });
      const h = hist[hist.length - 1];
      out.innerHTML = sweeps === 0
        ? `Features correlated at ρ = ${fmt(S.rho, 2)}. Press Step: each sweep smooths y minus the other component against one feature, then the other.`
        : `Sweep <b>${sweeps}</b>: error of the two components against the truth <b>${fmt(h.e, 4)}</b>, largest change this sweep ${fmt(h.ch, 4)}. `
          + (sweeps === 1 ? "After one sweep ĝ₁ is roughly the plain smooth of y on x₁, which absorbs part of g₂ when the features are correlated. " : "")
          + (h.ch < 1e-4 ? "Converged." : S.rho > 0.8 ? "High correlation: each sweep corrects only a little." : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
