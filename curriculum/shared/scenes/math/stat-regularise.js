// Scenes for ridge and the lasso (math/statistics/regularised-regression).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;
  const soft = (z, t) => Math.sign(z) * Math.max(Math.abs(z) - t, 0);
  function solve(A, b) { // Gaussian elimination with partial pivoting, small systems
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
    return x;
  }
  // Quadratic-form solvers: minimise ½(β − b)ᵀA(β − b) + penalty.
  function lassoQ(A, Ab, lam, start) {
    const p = Ab.length, x = start ? start.slice() : new Array(p).fill(0);
    for (let it = 0; it < 500; it++) {
      let mx = 0;
      for (let j = 0; j < p; j++) { let z = Ab[j]; for (let k = 0; k < p; k++) if (k !== j) z -= A[j][k] * x[k]; const v = soft(z, lam) / A[j][j]; mx = Math.max(mx, Math.abs(v - x[j])); x[j] = v; }
      if (mx < 1e-10) break;
    }
    return x;
  }
  const ridgeQ = (A, Ab, lam) => solve(A.map((r, i) => r.map((v, j) => v + (i === j ? lam : 0))), Ab);

  // ---------- the geometry: RSS ellipses meeting a disc or a diamond ----------
  L.register("rrgeom", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 0.6, rho: 0.5, pen: "lasso" };
    knobs(root, S, 2);
    wire(root, S);
    let bh = [2.0, 0.6], G = null;
    L.drag(cv, {
      hit: (x, y) => (G && Math.hypot(G.X(bh[0]) - x, G.Y(bh[1]) - y) < 22) ? 0 : null,
      move: (i, x, y) => { bh = [Math.max(-1.4, Math.min(2.9, G.ix(x))), Math.max(-1.4, Math.min(2.9, G.iy(y)))]; },
    });
    function draw() {
      const rho = S.rho, A = [[1, rho], [rho, 1]], Ab = [bh[0] + rho * bh[1], rho * bh[0] + bh[1]], las = S.pen === "lasso";
      const fitAt = lam => las ? lassoQ(A, Ab, lam) : ridgeQ(A, Ab, lam);
      const sol = fitAt(S.lam);
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.5, narrow: 2.0 });
      const side = Math.min(a.w - 50, a.h - 46), B0 = { x: a.x + (a.w - side) / 2 + 10, y: a.y + 14, w: side, h: side };
      const Bx = boxIn(B0, -1.5, 3, -1.5, 3, 30, 4, 4, 30);
      G = { ...Bx, ix: px => -1.5 + (px - Bx.left) / Bx.width * 4.5, iy: py => 3 - (py - Bx.top) / Bx.height * 4.5 };
      axes(k, Bx, { xs: [-1, 0, 1, 2, 3], ys: [-1, 0, 1, 2, 3], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "β₁", yl: "β₂", grid: true });
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(Bx.X(0), Bx.top); k.lineTo(Bx.X(0), Bx.Y(-1.5)); k.moveTo(Bx.left, Bx.Y(0)); k.lineTo(Bx.left + Bx.width, Bx.Y(0)); k.stroke();
      // Ellipse contours of the quadratic through the solution (and two others).
      const ev1 = 1 + rho, ev2 = 1 - rho, u = [Math.SQRT1_2, Math.SQRT1_2], w = [-Math.SQRT1_2, Math.SQRT1_2];
      const d0 = [sol[0] - bh[0], sol[1] - bh[1]], c0 = 0.5 * (d0[0] * (d0[0] + rho * d0[1]) + d0[1] * (rho * d0[0] + d0[1]));
      k.save(); k.beginPath(); k.rect(Bx.left, Bx.top, Bx.width, Bx.height); k.clip();
      [c0 * 0.25, c0, c0 * 2.2].forEach((c, ci) => {
        if (c <= 1e-9) return; const r1 = Math.sqrt(2 * c / ev1), r2 = Math.sqrt(2 * c / ev2);
        k.strokeStyle = ci === 1 ? C.accent : alpha(C.accent, 0.35); k.lineWidth = ci === 1 ? 2 : 1.2; k.beginPath();
        for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120, x = bh[0] + r1 * Math.cos(t) * u[0] + r2 * Math.sin(t) * w[0], y = bh[1] + r1 * Math.cos(t) * u[1] + r2 * Math.sin(t) * w[1]; i ? k.lineTo(Bx.X(x), Bx.Y(y)) : k.moveTo(Bx.X(x), Bx.Y(y)); }
        k.stroke();
      });
      // Constraint region with the same size as the solution.
      const rad = las ? Math.abs(sol[0]) + Math.abs(sol[1]) : Math.hypot(sol[0], sol[1]);
      k.fillStyle = alpha(C.data, 0.18); k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath();
      if (las) { k.moveTo(Bx.X(rad), Bx.Y(0)); k.lineTo(Bx.X(0), Bx.Y(rad)); k.lineTo(Bx.X(-rad), Bx.Y(0)); k.lineTo(Bx.X(0), Bx.Y(-rad)); k.closePath(); }
      else k.ellipse(Bx.X(0), Bx.Y(0), Bx.X(rad) - Bx.X(0), Bx.Y(0) - Bx.Y(rad), 0, 0, 2 * Math.PI);
      k.fill(); k.stroke();
      // The whole path as λ grows.
      const pts = []; for (let i = 0; i <= 80; i++) { const lam = 4 * Math.pow(i / 80, 2); pts.push(fitAt(lam)); }
      k.restore();
      path(k, Bx, pts, alpha(C.ink, 0.5), 1.4, [3, 3]);
      dot(k, Bx.X(bh[0]), Bx.Y(bh[1]), 6, C.accent, C.ink, 1.4);
      dot(k, Bx.X(sol[0]), Bx.Y(sol[1]), 5.5, C.data, C.ink, 1.4);
      label(k, "least squares", Bx.X(bh[0]) + (bh[0] > 1.2 ? -9 : 9), Bx.Y(bh[1]) - 10, { size: 11, color: C.accent, align: bh[0] > 1.2 ? "right" : "left" });
      // Right: the numbers.
      const zero = sol.map(v => Math.abs(v) < 1e-9);
      let y = b.y + 18;
      [["penalty", las ? "lasso  λ‖β‖₁" : "ridge  (λ/2)‖β‖²"], ["λ", fmt(S.lam, 2)], ["corr(x₁, x₂)", fmt(rho, 2)], ["least squares β̂", `(${fmt(bh[0], 2)}, ${fmt(bh[1], 2)})`], ["penalised β", `(${fmt(sol[0], 2)}, ${fmt(sol[1], 2)})`], ["exact zeros", zero.some(z => z) ? zero.map((z, i) => z ? "β" + (i ? "₂" : "₁") : "").filter(Boolean).join(", ") : "none"]].forEach(([nm, v]) => {
        label(k, nm, b.x, y, { size: 11 }); label(k, v, b.x + b.w - 4, y, { size: 12, color: C.ink, align: "right" }); y += 22;
      });
      label(k, "— ellipse: equal RSS through the fit", b.x, y + 8, { size: 11, color: C.accent });
      label(k, las ? "◆ ℓ₁ ball of the same size" : "● ℓ₂ ball of the same size", b.x, y + 24, { size: 11, color: C.data });
      label(k, "- - path as λ grows from 0", b.x, y + 40, { size: 11 });
      out.innerHTML = (las
        ? "The lasso solution is where the smallest RSS ellipse touches a diamond. Diamonds have corners on the axes, and an ellipse usually meets them there first: a coefficient is then exactly 0. "
        : "The ridge solution is where an RSS ellipse touches a disc. A disc has no corners, so both coefficients shrink but neither reaches 0 at any finite λ. ")
        + "Drag the least-squares point, raise the correlation, and follow the dashed path.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- regularisation paths and cross-validation (Tibshirani's example) ----------
  L.register("rrpath", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pos: 0.55, pen: "lasso", seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    const P = 8, N = 40, BETA = [3, 1.5, 0, 0, 2, 0, 0, 0], NL = 50;
    let key = "", D = null;
    function standardise(X, y) {
      const n = X.length, mx = [], sx = [], my = y.reduce((s, v) => s + v, 0) / n;
      for (let j = 0; j < P; j++) { const m = X.reduce((s, r) => s + r[j], 0) / n; mx.push(m); sx.push(Math.sqrt(X.reduce((s, r) => s + (r[j] - m) ** 2, 0) / n)); }
      return { Xs: X.map(r => r.map((v, j) => (v - mx[j]) / sx[j])), ys: y.map(v => v - my), mx, sx, my };
    }
    function gram(Xs, ys) { const n = Xs.length, A = [], Ab = []; for (let i = 0; i < P; i++) { A.push([]); let s = 0; for (let r = 0; r < n; r++) s += Xs[r][i] * ys[r]; Ab.push(s / n); for (let j = 0; j < P; j++) { let t = 0; for (let r = 0; r < n; r++) t += Xs[r][i] * Xs[r][j]; A[i].push(t / n); } } return { A, Ab }; }
    function pathFor(Xs, ys, lams, las) { const { A, Ab } = gram(Xs, ys); let prev = null; return lams.map(l => { const b = las ? lassoQ(A, Ab, l, prev) : ridgeQ(A, Ab, l); prev = b; return b; }); }
    function compute(seed, las) {
      const g = rng(seed * 7717 + 5), X = [], y = [];
      for (let i = 0; i < N; i++) { const r = []; let prev = gauss(g); r.push(prev); for (let j = 1; j < P; j++) { prev = 0.5 * prev + Math.sqrt(0.75) * gauss(g); r.push(prev); } X.push(r); y.push(r.reduce((s, v, j) => s + v * BETA[j], 0) + 3 * gauss(g)); }
      const St = standardise(X, y), { Ab } = gram(St.Xs, St.ys), lmax = Math.max(...Ab.map(Math.abs));
      const lams = las ? Array.from({ length: NL }, (_, i) => lmax * Math.pow(0.002, i / (NL - 1))) : Array.from({ length: NL }, (_, i) => 200 * Math.pow(1e-5, i / (NL - 1)));
      const paths = pathFor(St.Xs, St.ys, lams, las);
      // 5-fold CV.
      const idx = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const errs = Array.from({ length: 5 }, () => new Array(NL).fill(0));
      for (let f = 0; f < 5; f++) {
        const te = idx.filter((_, i) => i % 5 === f), tr = idx.filter((_, i) => i % 5 !== f);
        const T = standardise(tr.map(i => X[i]), tr.map(i => y[i])), pth = pathFor(T.Xs, T.ys, lams, las);
        pth.forEach((bb, li) => { let s = 0; te.forEach(i => { const pr = T.my + X[i].reduce((t, v, j) => t + (v - T.mx[j]) / T.sx[j] * bb[j], 0); s += (y[i] - pr) ** 2; }); errs[f][li] = s / te.length; });
      }
      const m = lams.map((_, li) => errs.reduce((s, e) => s + e[li], 0) / 5), se = lams.map((_, li) => Math.sqrt(errs.reduce((s, e) => s + (e[li] - m[li]) ** 2, 0) / 4 / 5));
      let imin = 0; m.forEach((v, i) => { if (v < m[imin]) imin = i; });
      let i1 = 0; while (m[i1] > m[imin] + se[imin]) i1++;
      return { lams, paths, m, se, imin, i1, sx: St.sx };
    }
    function draw() {
      const las = S.pen === "lasso", kk = `${S.seed}|${S.pen}`; if (kk !== key) { key = kk; D = compute(S.seed, las); }
      const li = Math.round(S.pos * (NL - 1)), ll = D.lams.map(Math.log10), lo = Math.min(...ll), hi = Math.max(...ll);
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.5 });
      // Left: coefficient paths (standardised scale) against log λ, decreasing to the right.
      const all = D.paths.flat(), ymax = Math.max(...all.map(Math.abs)) * 1.1;
      const A = boxIn(a, hi, lo, -ymax * 0.5, ymax, 40, 30);
      const xt = []; for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) xt.push(e);
      axes(k, A, { xs: xt, ys: [0], fx: v => "1e" + v, fy: v => fmt(v, 0), xl: "λ (log scale, shrinking →)", grid: true });
      for (let j = 0; j < P; j++) path(k, A, D.paths.map((bb, i) => [ll[i], bb[j]]), BETA[j] ? C.data : alpha(C.muted, 0.9), BETA[j] ? 2.2 : 1.3);
      k.strokeStyle = C.ink; k.lineWidth = 1.2; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(A.X(ll[li]), A.top); k.lineTo(A.X(ll[li]), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, "blue: truly non-zero · grey: truly zero", A.left, a.y + 14, { size: 11 });
      // Right: CV error with ±1 SE.
      const top = Math.max(...D.m.map((v, i) => v + D.se[i])), bot = Math.min(...D.m.map((v, i) => v - D.se[i]));
      const B = boxIn(b, hi, lo, Math.max(0, bot * 0.9), top * 1.05, 44, 30);
      axes(k, B, { xs: xt, ys: [Math.round(bot), Math.round((bot + top) / 2), Math.round(top)], fx: v => "1e" + v, fy: v => fmt(v, 0), xl: "λ", grid: true });
      k.strokeStyle = alpha(C.accent, 0.5); k.lineWidth = 1;
      D.m.forEach((v, i) => { k.beginPath(); k.moveTo(B.X(ll[i]), B.Y(v - D.se[i])); k.lineTo(B.X(ll[i]), B.Y(v + D.se[i])); k.stroke(); });
      path(k, B, D.m.map((v, i) => [ll[i], v]), C.accent, 2.2);
      [[D.imin, "min"], [D.i1, "1-SE"]].forEach(([i, t], q) => { k.strokeStyle = C.muted; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(ll[i]), B.top); k.lineTo(B.X(ll[i]), B.top + B.height); k.stroke(); k.setLineDash([]); label(k, t, B.X(ll[i]) + 3, B.top + 12 + 13 * q, { size: 11 }); });
      dot(k, B.X(ll[li]), B.Y(D.m[li]), 5, C.data, C.ink, 1.2);
      label(k, "5-fold CV error ± 1 SE", B.left, b.y + 14, { size: 11, color: C.accent });
      const bb = D.paths[li], nz = bb.filter(v => Math.abs(v) > 1e-9).length, orig = bb.map((v, j) => v / D.sx[j]);
      out.innerHTML = `${las ? "Lasso" : "Ridge"} at λ = ${fmt(D.lams[li], 3)}: coefficients (original scale) ${orig.map(v => fmt(v, 2)).join(", ")}; ${nz} non-zero; CV error <b>${fmt(D.m[li], 2)}</b>. `
        + `True β = (3, 1.5, 0, 0, 2, 0, 0, 0), noise variance 9. `
        + (las ? "Coefficients enter one at a time as λ falls; the 1-SE rule picks a sparser model than the CV minimum at almost the same error." : "Ridge coefficients shrink smoothly towards 0 but never reach it; nothing is selected.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
