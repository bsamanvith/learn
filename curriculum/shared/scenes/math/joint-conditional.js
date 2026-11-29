// Scenes for joint, marginal and conditional distributions (math/probability/joint-and-conditional).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve, path } = L;
  const SQ2PI = Math.sqrt(2 * Math.PI);
  const npdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * SQ2PI);

  // ---------- a joint density, its marginals, and the conditional slice at a draggable x ----------
  L.register("jointslice", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { law: "gauss", rho: 0.6, x0: 1, dirty: true };
    const R = 4, G = 161; // grid on [-4, 4]^2
    const LAWS = {
      gauss: (x, y) => { const r = S.rho, q = (x * x - 2 * r * x * y + y * y) / (1 - r * r); return Math.exp(-q / 2); },
      parabola: (x, y) => npdf(x) * npdf(y, x * x - 1, 0.35),
      ring: (x, y) => Math.exp(-((Math.hypot(x, y) - 1.7) ** 2) / (2 * 0.18 ** 2)),
    };
    let grid, px, py, st;
    const at = i => -R + 2 * R * i / (G - 1), h = 2 * R / (G - 1);
    function compute() {
      const f = LAWS[S.law]; grid = []; let Z = 0;
      for (let i = 0; i < G; i++) { const row = []; for (let j = 0; j < G; j++) { const v = f(at(i), at(j)); row.push(v); Z += v; } grid.push(row); }
      for (const row of grid) for (let j = 0; j < G; j++) row[j] /= Z * h * h; // a density on the grid
      px = grid.map(row => row.reduce((s, v) => s + v, 0) * h);
      py = grid[0].map((_, j) => grid.reduce((s, row) => s + row[j], 0) * h);
      // Moments, covariance, and Eve's law on the grid.
      let EX = 0, EY = 0, EXY = 0, EX2 = 0, EY2 = 0, Evar = 0, condMeans = [];
      for (let i = 0; i < G; i++) {
        let m = 0, m2 = 0;
        for (let j = 0; j < G; j++) { const w = grid[i][j] * h * h, x = at(i), y = at(j); EX += w * x; EY += w * y; EXY += w * x * y; EX2 += w * x * x; EY2 += w * y * y; if (px[i] > 0) { m += grid[i][j] * h / px[i] * y; m2 += grid[i][j] * h / px[i] * y * y; } }
        condMeans.push(m); Evar += px[i] * h * (m2 - m * m);
      }
      const VY = EY2 - EY * EY, cov = EXY - EX * EY;
      let VarE = 0; for (let i = 0; i < G; i++) VarE += px[i] * h * (condMeans[i] - EY) ** 2;
      st = { EX, EY, cov, corr: cov / Math.sqrt((EX2 - EX * EX) * VY), VY, Evar, VarE, condMeans };
      S.dirty = false;
    }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k=rho]").forEach(el => el.addEventListener("input", () => { S.dirty = true; }));
    wire(root, S, {}, () => { S.dirty = true; root.querySelector("label[for=js-rho]")?.classList.toggle("dim", S.law !== "gauss"); });

    let B = null;
    L.drag(cv, {
      hit: (x) => (B && x > B.left - 10 && x < B.left + B.width + 10 ? "x" : null),
      move: (_, x) => { S.x0 = Math.max(-3.8, Math.min(3.8, B.x0 + (x - B.left) / B.width * (B.x1 - B.x0))); },
    });

    function draw() {
      if (S.dirty) compute();
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.35 });
      // Left: the joint density as a heat map, the marginals along two edges, the slice line, and E[Y | X = x].
      const side = Math.min(a.w - 60, a.h - 60);
      const ox = a.x + 44, oy = a.y + 8;
      B = { left: ox, top: oy, width: side, height: side, x0: -R, x1: R };
      const X = x => ox + (x + R) / (2 * R) * side, Y = y => oy + (R - y) / (2 * R) * side;
      let mx = 0; for (const row of grid) for (const v of row) mx = Math.max(mx, v);
      const cell = side / G + 0.6;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const v = grid[i][j] / mx; if (v < 0.01) continue;
        k.fillStyle = alpha(C.data, Math.min(0.9, 0.08 + 0.85 * v)); k.fillRect(X(at(i)) - cell / 2, Y(at(j)) - cell / 2, cell, cell);
      }
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(ox, oy, side, side);
      // Regression curve x ↦ E[Y | X = x], where the marginal has mass.
      const reg = []; for (let i = 0; i < G; i++) if (px[i] > 0.01) reg.push([X(at(i)), Y(st.condMeans[i])]);
      k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.8; k.beginPath(); reg.forEach(([u, v], n) => (n ? k.lineTo(u, v) : k.moveTo(u, v))); k.stroke(); k.setLineDash([]);
      // Marginal of X under the square, marginal of Y to its left.
      const mxX = Math.max(...px), mxY = Math.max(...py);
      k.strokeStyle = C.muted; k.lineWidth = 1.5;
      k.beginPath(); px.forEach((v, i) => { const u = X(at(i)), w = oy + side + 30 - v / mxX * 24; i ? k.lineTo(u, w) : k.moveTo(u, w); }); k.stroke();
      k.beginPath(); py.forEach((v, j) => { const u = ox - 6 - v / mxY * 30, w = Y(at(j)); j ? k.lineTo(u, w) : k.moveTo(u, w); }); k.stroke();
      // The slice.
      k.strokeStyle = C.accent; k.lineWidth = 2.5; k.beginPath(); k.moveTo(X(S.x0), oy); k.lineTo(X(S.x0), oy + side); k.stroke();
      label(k, "x (drag the orange line)", ox + side, oy + side + 44, { align: "right", size: 11 });
      label(k, "y", ox - 40, oy + 10, { size: 11 });
      label(k, "- - E[Y | X = x]", ox + 6, oy + 14, { size: 11, color: C.ink });

      // Right: the conditional density p(y | x0) = p(x0, y) / p(x0), with the marginal p(y) for comparison.
      const i0 = Math.round((S.x0 + R) / (2 * R) * (G - 1));
      const cond = grid[i0].map(v => (px[i0] > 1e-12 ? v / px[i0] : 0));
      const top = Math.max(0.6, ...cond) * 1.1;
      const P = boxIn(b, -R, R, 0, top, 36, 18, 10, 36);
      axes(k, P, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, +fmt(top / 2, 1)], fy: v => fmt(v, 1), xl: "y" });
      path(k, P, py.map((v, j) => [at(j), v]), C.muted, 1.5, [4, 4]);
      const poly = cond.map((v, j) => [at(j), v]);
      k.beginPath(); k.moveTo(P.X(-R), P.Y(0)); poly.forEach(([u, v]) => k.lineTo(P.X(u), P.Y(v))); k.lineTo(P.X(R), P.Y(0)); k.closePath(); k.fillStyle = alpha(C.accent, 0.25); k.fill();
      path(k, P, poly, C.accent, 2.5);
      let m = 0, m2 = 0; cond.forEach((v, j) => { m += v * h * at(j); m2 += v * h * at(j) ** 2; });
      k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(P.X(m), P.top); k.lineTo(P.X(m), P.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, `p(y | x = ${fmt(S.x0, 2)})`, P.left + 4, P.top + 2, { base: "top", color: C.accent, size: 11 });
      label(k, "p(y), dashed", P.left + 4, P.top + 16, { base: "top", size: 11 });

      const theory = S.law === "gauss" ? ` (theory: ρx = ${fmt(S.rho * S.x0, 3)}, √(1 − ρ²) = ${fmt(Math.sqrt(1 - S.rho * S.rho), 3)})` : "";
      out.innerHTML = `corr(X, Y) = <b>${fmt(st.corr, 3)}</b> · at x = ${fmt(S.x0, 2)}: E[Y | X = x] = <b>${fmt(m, 3)}</b>, sd(Y | X = x) = ${fmt(Math.sqrt(Math.max(0, m2 - m * m)), 3)}${theory}`
        + ` · Eve's law: Var Y = ${fmt(st.VY, 3)} = E[Var(Y | X)] ${fmt(st.Evar, 3)} + Var(E[Y | X]) ${fmt(st.VarE, 3)}`
        + (S.law !== "gauss" ? " · correlation is ~0, yet the slices change shape: <b>uncorrelated is not independent</b>" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- push a density through a map: equal-probability strips stay equal ----------
  L.register("pushforward", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { map: "exp", x0: 0.4 };
    const MAPS = {
      exp: { name: "Y = e^X", g: x => Math.exp(x), inv: y => Math.log(y), dinv: y => 1 / y, lo: 0, hi: 6 },
      cube: { name: "Y = X³", g: x => x ** 3, inv: y => Math.cbrt(y), dinv: y => 1 / (3 * Math.cbrt(y) ** 2), lo: -4, hi: 4 },
      logistic: { name: "Y = σ(2X)", g: x => 1 / (1 + Math.exp(-2 * x)), inv: y => 0.5 * Math.log(y / (1 - y)), dinv: y => 0.5 / (y * (1 - y)), lo: 0, hi: 1 },
    };
    // Quantiles of N(0, 1) at k/10 (bisection on the CDF), so each strip holds 10% of the mass.
    const Phi = L.Phi || (z => 0.5 * (1 + Math.tanh(0.7978845608 * (z + 0.044715 * z ** 3))));
    const q = Array.from({ length: 9 }, (_, i) => { let lo = -6, hi = 6, t = (i + 1) / 10; for (let n = 0; n < 60; n++) { const m = (lo + hi) / 2; Phi(m) < t ? (lo = m) : (hi = m); } return (lo + hi) / 2; });
    knobs(root, S, 2);
    wire(root, S);
    function draw() {
      const M = MAPS[S.map];
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.15 });
      const edges = [-4, ...q, 4];
      // Left: p_X with ten equal-probability strips.
      const A = boxIn(a, -3.5, 3.5, 0, 0.45);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 0.4], fy: v => fmt(v, 1), xl: "x", yl: "p_X(x) = φ(x)" });
      for (let s = 0; s < 10; s++) {
        k.beginPath(); k.moveTo(A.X(edges[s]), A.Y(0));
        for (let t = 0; t <= 30; t++) { const x = edges[s] + (edges[s + 1] - edges[s]) * t / 30; k.lineTo(A.X(Math.max(-3.5, Math.min(3.5, x))), A.Y(npdf(x))); }
        k.lineTo(A.X(Math.min(3.5, edges[s + 1])), A.Y(0)); k.closePath(); k.fillStyle = alpha(s % 2 ? C.data : C.accent, 0.35); k.fill();
      }
      curve(k, A, x => npdf(x), -3.5, 3.5, C.ink, 2);
      // Right: p_Y by the change-of-variables formula, with the same strips mapped through g.
      const py = y => (y > (S.map === "logistic" ? 0 : S.map === "exp" ? 0 : -Infinity) && y < (S.map === "logistic" ? 1 : Infinity) ? npdf(M.inv(y)) * Math.abs(M.dinv(y)) : 0);
      let top = 0; for (let i = 1; i < 400; i++) { const y = M.lo + (M.hi - M.lo) * i / 400; if (S.map !== "cube" || Math.abs(y) > 0.05) top = Math.max(top, py(y)); }
      top = Math.min(top * 1.15, S.map === "cube" ? 1.2 : 4);
      const Bx = boxIn(b, M.lo, M.hi, 0, top);
      axes(k, Bx, { xs: [M.lo, (M.lo + M.hi) / 2, M.hi], ys: [0, +fmt(top / 2, 2)], fx: v => fmt(v, S.map === "logistic" ? 1 : 0), fy: v => fmt(v, 2), xl: "y", yl: "p_Y(y)" });
      for (let s = 0; s < 10; s++) {
        const y0 = Math.max(M.lo, M.g(edges[s])), y1 = Math.min(M.hi, M.g(edges[s + 1])); if (y1 <= y0) continue;
        k.beginPath(); k.moveTo(Bx.X(y0), Bx.Y(0));
        for (let t = 0; t <= 40; t++) { const y = y0 + (y1 - y0) * t / 40; k.lineTo(Bx.X(y), Bx.Y(Math.min(top, py(y)))); }
        k.lineTo(Bx.X(y1), Bx.Y(0)); k.closePath(); k.fillStyle = alpha(s % 2 ? C.data : C.accent, 0.35); k.fill();
      }
      curve(k, Bx, y => Math.min(top * 1.02, py(y)), M.lo + 1e-4, M.hi - 1e-4, C.ink, 2, { n: 500 });
      const y0 = Math.max(M.lo + 1e-3, Math.min(M.hi - 1e-3, M.g(S.x0)));
      k.strokeStyle = C.bad; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(Bx.X(y0), Bx.top); k.lineTo(Bx.X(y0), Bx.Y(0)); k.stroke(); k.setLineDash([]);
      const x0 = M.inv(y0);
      k.strokeStyle = C.bad; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(x0), A.top); k.lineTo(A.X(x0), A.Y(0)); k.stroke(); k.setLineDash([]);
      out.innerHTML = `${M.name}. Each coloured strip holds 10% of the probability on both sides. At y = ${fmt(y0, 2)}: x = g⁻¹(y) = ${fmt(x0, 3)},`
        + ` p_Y(y) = p_X(${fmt(x0, 2)}) · |dx/dy| = ${fmt(npdf(x0), 3)} × ${fmt(Math.abs(M.dinv(y0)), 3)} = <b>${fmt(py(y0), 3)}</b>. Where g stretches, the density thins; where it squeezes, the density piles up.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
