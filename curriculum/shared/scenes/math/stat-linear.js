// Scenes for linear models (math/statistics/linear-models).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, dot } = L;

  // ---------- t and F distribution functions via the regularised incomplete beta ----------
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
  function betacf(a, b, x) { // continued fraction (Numerical Recipes)
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  const ibeta = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
  const tTwoSided = (t, v) => ibeta(v / 2, 0.5, v / (v + t * t));          // P(|T| > |t|)
  const fUpper = (F, a, b) => ibeta(b / 2, a / 2, b / (b + a * F));          // P(F_{a,b} > F)
  const tq = (p, v) => { let lo = 0, hi = 50; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (tTwoSided(m, v) > 2 * (1 - p)) lo = m; else hi = m; } return (lo + hi) / 2; };
  L.tTwoSided = L.tTwoSided || tTwoSided; L.fUpper = L.fUpper || fUpper; L.tq = L.tq || tq;

  // ---------- drag the points: line, confidence band, prediction band, leverage ----------
  L.register("lmband", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const pts = [[1, 2.1], [2, 2.9], [3, 3.2], [4, 4.8], [5, 5.1], [6, 5.3], [7, 6.8], [8, 7.4]];
    const S = { band: "both" };
    wire(root, S);
    let A = null;
    L.drag(cv, {
      hit: (x, y) => { if (!A) return null; let best = null, bd = 18; pts.forEach((p, i) => { const d = Math.hypot(A.X(p[0]) - x, A.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i] = [Math.max(0, Math.min(12, A.ix(x))), Math.max(-2, Math.min(12, A.iy(y)))]; },
    });
    function fit() {
      const n = pts.length, xb = pts.reduce((s, p) => s + p[0], 0) / n, yb = pts.reduce((s, p) => s + p[1], 0) / n;
      let sxx = 0, sxy = 0; pts.forEach(([x, y]) => { sxx += (x - xb) ** 2; sxy += (x - xb) * (y - yb); });
      const b1 = sxy / sxx, b0 = yb - b1 * xb; let rss = 0; pts.forEach(([x, y]) => { rss += (y - b0 - b1 * x) ** 2; });
      const s = Math.sqrt(rss / (n - 2));
      return { n, xb, sxx, b0, b1, s, se1: s / Math.sqrt(sxx), lev: pts.map(([x]) => 1 / n + (x - xb) ** 2 / sxx) };
    }
    function draw() {
      const f = fit(), q = tq(0.975, f.n - 2);
      const { k, a, b } = panes(cv, { frac: 0.66, wide: 0.44, narrow: 1.75 });
      const B0 = boxIn(a, 0, 12, -2, 12, 40, 30);
      A = { ...B0, ix: px => (px - B0.left) / B0.width * 12, iy: py => 12 - (py - B0.top) / B0.height * 14 };
      axes(k, B0, { xs: [0, 4, 8, 12], ys: [0, 4, 8, 12], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "x", yl: "y", grid: true });
      const band = (extra, col) => {
        const up = x => f.b0 + f.b1 * x + q * f.s * Math.sqrt(extra + 1 / f.n + (x - f.xb) ** 2 / f.sxx);
        const dn = x => f.b0 + f.b1 * x - q * f.s * Math.sqrt(extra + 1 / f.n + (x - f.xb) ** 2 / f.sxx);
        k.save(); k.beginPath(); k.rect(B0.left, B0.top, B0.width, B0.height); k.clip();
        k.fillStyle = col; k.beginPath();
        for (let i = 0; i <= 80; i++) { const x = 12 * i / 80; i ? k.lineTo(B0.X(x), B0.Y(up(x))) : k.moveTo(B0.X(x), B0.Y(up(x))); }
        for (let i = 80; i >= 0; i--) { const x = 12 * i / 80; k.lineTo(B0.X(x), B0.Y(dn(x))); }
        k.closePath(); k.fill(); k.restore();
      };
      if (S.band !== "mean") band(1, alpha(C.accent, 0.15));
      if (S.band !== "pred") band(0, alpha(C.data, 0.28));
      curve(k, B0, x => f.b0 + f.b1 * x, 0, 12, C.data, 2.4);
      pts.forEach(([x, y], i) => dot(k, B0.X(x), B0.Y(y), 4 + 10 * f.lev[i], C.panel, C.ink, 1.8));
      label(k, "drag the points · dot size = leverage", B0.left, a.y + 12, { size: 11 });
      // Right: the numbers.
      const t = f.b1 / f.se1, pv = tTwoSided(t, f.n - 2);
      const rows = [["slope β̂₁", fmt(f.b1, 3)], ["SE(β̂₁) = s/√Sxx", fmt(f.se1, 3)], ["t = β̂₁/SE", fmt(t, 2)], ["p (t on " + (f.n - 2) + " df)", pv < 1e-4 ? pv.toExponential(1) : fmt(pv, 4)], ["95% CI", `${fmt(f.b1 - q * f.se1, 2)} to ${fmt(f.b1 + q * f.se1, 2)}`], ["s (residual SD)", fmt(f.s, 3)], ["max leverage hᵢᵢ", fmt(Math.max(...f.lev), 3)]];
      let y = b.y + 18;
      rows.forEach(([nm, v]) => { label(k, nm, b.x, y, { size: 11 }); label(k, v, b.x + b.w - 4, y, { size: 12, color: C.ink, align: "right" }); y += 22; });
      out.innerHTML = `Least-squares line y = ${fmt(f.b0, 2)} + ${fmt(f.b1, 3)}x. Blue band: 95% confidence interval for the mean of y at each x, ±t·s·√(1/n + (x − x̄)²/Sxx). Orange band: 95% prediction interval for a new y, with an extra 1 under the root. `
        + "Both widen away from x̄. Drag an end point far up: it has high leverage and pulls the line; drag a middle point and the line barely moves.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- collinearity: the joint confidence ellipse and the two marginal intervals ----------
  L.register("lmcollinear", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.95, n: 40, seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const n = Math.round(S.n), rho = S.rho, g = rng(S.seed * 31 + 7);
      const nout = root.querySelector("[data-out=n]"); if (nout) nout.textContent = n;
      // Covariance of (β̂1, β̂2) for standardised predictors with correlation ρ, σ = 1: (1/n)·[[1, ρ], [ρ, 1]]⁻¹.
      const v11 = 1 / (n * (1 - rho * rho));
      // One dataset: draw x1, x2, y and fit, to show one estimate and its t-statistics.
      const x1 = [], x2 = [], y = [];
      for (let i = 0; i < n; i++) { const a = gauss(g), b = rho * a + Math.sqrt(1 - rho * rho) * gauss(g); x1.push(a); x2.push(b); y.push(1 + 0.5 * a + 0.5 * b + gauss(g)); }
      const m = v => v.reduce((s, t) => s + t, 0) / n, m1 = m(x1), m2 = m(x2), my = m(y);
      let s11 = 0, s22 = 0, s12 = 0, s1y = 0, s2y = 0, syy = 0;
      for (let i = 0; i < n; i++) { const a = x1[i] - m1, b = x2[i] - m2, d = y[i] - my; s11 += a * a; s22 += b * b; s12 += a * b; s1y += a * d; s2y += b * d; syy += d * d; }
      const det = s11 * s22 - s12 * s12, b1 = (s22 * s1y - s12 * s2y) / det, b2 = (s11 * s2y - s12 * s1y) / det;
      const rss = syy - b1 * s1y - b2 * s2y, s2 = rss / (n - 3), se1 = Math.sqrt(s2 * s22 / det), se2 = Math.sqrt(s2 * s11 / det);
      const F = ((syy - rss) / 2) / s2, pF = fUpper(F, 2, n - 3), q = tq(0.975, n - 3);
      const { k, a, b } = panes(cv, { frac: 0.58, wide: 0.46, narrow: 1.6 });
      const span = Math.max(0.6, 3.2 * Math.sqrt(v11));
      const A = L.squareBox(a.w, a.h, 0.5, 0.5, span, 26);
      const X = u => a.x + A.X(u), Y = w => a.y + A.Y(w);
      // Axes through 0.
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(X(A.x0), Y(0)); k.lineTo(X(A.x1), Y(0)); k.moveTo(X(0), Y(A.y0)); k.lineTo(X(0), Y(A.y1)); k.stroke();
      label(k, "β₁", X(A.x1) - 14, Y(0) - 6, { size: 11 }); label(k, "β₂", X(0) + 6, Y(A.y1) + 14, { size: 11 });
      // 95% joint ellipse around the estimate (with s² plugged in): {β : (β − β̂)ᵀ V⁻¹ (β − β̂) ≤ 2·F₀.₉₅}.
      let flo = 0, fhi = 50; for (let i = 0; i < 50; i++) { const fm = (flo + fhi) / 2; if (fUpper(fm, 2, n - 3) > 0.05) flo = fm; else fhi = fm; }
      const r2 = 2 * flo, V11 = s2 * s22 / det, V12 = -s2 * s12 / det, V22 = s2 * s11 / det;
      const l11 = Math.sqrt(V11), l21 = V12 / l11, l22 = Math.sqrt(Math.max(0, V22 - l21 * l21)), rr = Math.sqrt(r2);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip();
      k.fillStyle = alpha(C.data, 0.2); k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath();
      for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120, u = rr * Math.cos(t), w = rr * Math.sin(t); const p1 = b1 + l11 * u, p2 = b2 + l21 * u + l22 * w; i ? k.lineTo(X(p1), Y(p2)) : k.moveTo(X(p1), Y(p2)); }
      k.closePath(); k.fill(); k.stroke();
      // Marginal 95% intervals as a box.
      k.strokeStyle = C.accent; k.setLineDash([5, 4]); k.lineWidth = 1.6;
      k.strokeRect(X(b1 - q * se1), Y(b2 + q * se2), X(b1 + q * se1) - X(b1 - q * se1), Y(b2 - q * se2) - Y(b2 + q * se2)); k.setLineDash([]);
      k.restore();
      dot(k, X(b1), Y(b2), 4.5, C.data, C.ink, 1.2); dot(k, X(0), Y(0), 4, C.bad);
      dot(k, X(0.5), Y(0.5), 4, null, C.ink, 1.5);
      label(k, "0", X(0) - 12, Y(0) + 14, { size: 11, color: C.bad });
      // Right: the test results.
      const t1 = b1 / se1, t2 = b2 / se2, rows = [["corr(x₁, x₂)", fmt(rho, 2)], ["VIF = 1/(1 − ρ²)", fmt(1 / (1 - rho * rho), 1)], ["t for β₁", `${fmt(t1, 2)} (p ${fmt(tTwoSided(t1, n - 3), 3)})`], ["t for β₂", `${fmt(t2, 2)} (p ${fmt(tTwoSided(t2, n - 3), 3)})`], ["F for both = 0", `${fmt(F, 1)} (p ${pF < 1e-4 ? pF.toExponential(1) : fmt(pF, 4)})`], ["β̂₁ + β̂₂", fmt(b1 + b2, 3)]];
      let yy = b.y + 18;
      rows.forEach(([nm, v]) => { label(k, nm, b.x, yy, { size: 11 }); label(k, v, b.x + b.w - 4, yy, { size: 11, color: C.ink, align: "right" }); yy += 22; });
      out.innerHTML = `True β = (0.5, 0.5) (open circle). Blue ellipse: the 95% joint confidence region; dashed box: the two separate 95% intervals. `
        + (() => {
          const box0 = Math.abs(b1) <= q * se1 && Math.abs(b2) <= q * se2, ell0 = (s11 * b1 * b1 + 2 * s12 * b1 * b2 + s22 * b2 * b2) / s2 > r2;
          const shape = rho > 0.8 ? "With strongly correlated predictors the ellipse is a thin diagonal sliver: the data pin down β₁ + β₂ well but not how to split it. " : "With weakly correlated predictors the ellipse is nearly round and the box and the ellipse tell the same story. ";
          const verdict = box0 && ell0 ? "Here the box contains 0 on both axes (neither t-test rejects) while the ellipse excludes the origin (the F-test does): the hook's situation." : ell0 ? "Here the ellipse excludes the origin and at least one t-test rejects too." : "Here even the ellipse contains the origin: try a larger n.";
          return shape + verdict;
        })();
    }
    return { el: root, tick() { draw(); } };
  });
})();
