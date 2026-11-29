// Scene for the probability-for-ML tour (math/probability/probability-for-ml): conditioning a
// bivariate Gaussian. The slice at x₁ = a is again Gaussian, centred on the regression line.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve } = L;
  const npdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

  L.register("gausscond", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.8, a: 1.5 };
    knobs(root, S, 2);
    let pts = [];
    const resample = () => { const g = rng(3 + Math.floor(Math.random() * 1e6)); pts = Array.from({ length: 700 }, () => [gauss(g), gauss(g)]); };
    resample();
    wire(root, S, { resample });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.6 });
      const r = S.rho, s = Math.sqrt(1 - r * r);
      // Left: samples, 1σ and 2σ ellipses, the regression line and the slice.
      const side = Math.min(a.w, a.h);
      const A = boxIn({ x: a.x + (a.w - side) / 2, y: a.y, w: side, h: side }, -3.2, 3.2, -3.2, 3.2, 30, 10, 10, 34);
      axes(k, A, { xs: [-3, 0, 3], ys: [-3, 0, 3], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "x₁" });
      label(k, "x₂", A.left + 6, A.top + 4, { base: "top", size: 11, color: C.muted });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      for (const [z1, z2] of pts) { const x1 = z1, x2 = r * z1 + s * z2; k.fillStyle = alpha(C.data, Math.abs(x1 - S.a) < 0.12 ? 0.95 : 0.28); k.fillRect(A.X(x1) - 1.5, A.Y(x2) - 1.5, 3, 3); }
      // Ellipses: (x1, x2) = L·(cos t, sin t)·c with L the Cholesky factor.
      for (const c of [1, 2]) {
        k.strokeStyle = alpha(C.ink, 0.55); k.lineWidth = 1.2; k.beginPath();
        for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120, u = c * Math.cos(t), v = c * Math.sin(t); const x1 = u, x2 = r * u + s * v; i ? k.lineTo(A.X(x1), A.Y(x2)) : k.moveTo(A.X(x1), A.Y(x2)); }
        k.stroke();
      }
      k.strokeStyle = C.accent; k.lineWidth = 2.2; k.beginPath(); k.moveTo(A.X(-3.2), A.Y(-3.2 * r)); k.lineTo(A.X(3.2), A.Y(3.2 * r)); k.stroke();
      k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.4; k.beginPath(); k.moveTo(A.X(S.a), A.top); k.lineTo(A.X(S.a), A.top + A.height); k.stroke(); k.setLineDash([]);
      L.dot(k, A.X(S.a), A.Y(r * S.a), 5.5, C.accent, C.panel, 2);
      k.restore();
      // Right: marginal of x₂ against the conditional slice.
      const peak = npdf(0, 0, 1 - r * r);
      const B = boxIn(b, -3.5, 3.5, 0, Math.max(0.45, peak * 1.1), 36, 16, 14, 36);
      axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [], fx: v => fmt(v, 0), xl: "x₂" });
      curve(k, B, x => npdf(x, 0, 1), -3.5, 3.5, C.ink, 1.8, { dash: [5, 4] });
      curve(k, B, x => npdf(x, r * S.a, 1 - r * r), -3.5, 3.5, C.accent, 2.6);
      label(k, "dashed: x₂ alone · solid: x₂ given x₁ = a", B.left + 4, B.top + 2, { base: "top", size: 11, color: C.muted });
      out.innerHTML = `Orange line: E[x₂ | x₁] = ρx₁. ρ = <b>${fmt(r, 2)}</b>, a = <b>${fmt(S.a, 2)}</b> · x₂ | x₁ = a ~ N(ρa, 1 − ρ²) = N(<b>${fmt(r * S.a, 3)}</b>, <b>${fmt(1 - r * r, 3)}</b>). `
        + `Observing x₁ removed ${fmt(100 * r * r, 0)}% of the variance of x₂, and the remaining variance doesn't depend on a. `
        + (Math.abs(r) < 0.05 ? "With ρ = 0 the slice is the marginal: for Gaussians, uncorrelated means independent." : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
