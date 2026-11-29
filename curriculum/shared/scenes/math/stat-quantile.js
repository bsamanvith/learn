// Scenes for quantile regression (math/statistics/quantile-regression).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const rho = (u, t) => u >= 0 ? t * u : (t - 1) * u;
  const quant = (v, t) => { const s = v.slice().sort((a, b) => a - b), k = Math.min(s.length - 1, Math.max(0, Math.ceil(s.length * t) - 1)); return s[k]; };
  // Exact two-parameter quantile regression: the profile over the slope is convex, so golden-section search on it.
  function qfit(x, y, t) {
    const prof = b => { const r = y.map((v, i) => v - b * x[i]), a = quant(r, t); return { a, loss: r.reduce((s, v) => s + rho(v - a, t), 0) }; };
    let lo = -30, hi = 30; const g = (Math.sqrt(5) - 1) / 2;
    let c = hi - g * (hi - lo), d = lo + g * (hi - lo), fc = prof(c).loss, fd = prof(d).loss;
    for (let it = 0; it < 70; it++) {
      if (fc < fd) { hi = d; d = c; fd = fc; c = hi - g * (hi - lo); fc = prof(c).loss; } else { lo = c; c = d; fc = fd; d = lo + g * (hi - lo); fd = prof(d).loss; }
    }
    const b = (lo + hi) / 2; return { a: prof(b).a, b };
  }
  const Zn = t => { // inverse normal cdf (Acklam)
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155211654], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const q0 = Math.min(t, 1 - t); let z;
    if (q0 < 0.02425) { const q = Math.sqrt(-2 * Math.log(q0)); z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); return t < 0.5 ? z : -z; }
    const q = t - 0.5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };

  // ---------- tilting the loss ----------
  L.register("qrloss", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { tau: 0.8, q: 3, seed: 1 };
    knobs(root, S, 2);
    let Y;
    const reset = () => { const R = rng(30 + S.seed); Y = Array.from({ length: 15 }, () => 2 + 1.6 * gauss(R) + (R() < 0.3 ? 3 * R() : 0)); };
    reset();
    wire(root, S, { resample: () => { S.seed++; reset(); } });
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.42, wide: 0.44, narrow: 1.5 });
      // Left: the loss itself.
      const A = boxIn(a, -3, 3, 0, 3, 34, 46, 12, 36);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 1, 2, 3], fx: String, fy: String, xl: "residual u = y − q", grid: true });
      const U = []; for (let i = 0; i <= 120; i++) U.push(-3 + i / 20);
      path(k, A, U.map(u => [u, Math.abs(u) / 2]), C.ink, 1.4, [5, 4]);
      path(k, A, U.map(u => [u, rho(u, S.tau)]), C.accent, 2.6);
      label(k, `pinball loss, τ = ${fmt(S.tau, 2)} (orange)`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "dashed: |u|/2 (median)" : "dashed: |u|/2, the median's loss", a.x + 4, a.y + 29, { size: 11 });
      label(k, `slope ${fmt(S.tau, 2)}`, A.X(0.25), A.Y(0) - 8, { align: "left", size: 11, color: C.accent });
      label(k, `slope −${fmt(1 - S.tau, 2)}`, A.X(-0.25), A.Y(0) - 8, { align: "right", size: 11, color: C.accent });
      // Right: total loss over q for 15 points.
      const Q = []; for (let i = 0; i <= 200; i++) Q.push(-2 + 10 * i / 200);
      const R = q => Y.reduce((s, y) => s + rho(y - q, S.tau), 0), RQ = Q.map(R), ymx = Math.ceil(Math.max(...RQ) / 10) * 10;
      const B = boxIn(b, -2, 8, 0, ymx, 40, 46, 12, 36);
      axes(k, B, { xs: [-2, 0, 2, 4, 6, 8], ys: [0, ymx / 2, ymx], fx: String, fy: v => fmt(v, 0), xl: "q", grid: true });
      path(k, B, Q.map((q, i) => [q, RQ[i]]), C.accent, 2.2);
      Y.forEach(y => dot(k, B.X(y), B.Y(0) - 5, 3.2, alpha(C.data, 0.8), null));
      const qs = quant(Y, S.tau), n = Y.length;
      k.strokeStyle = C.good; k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.X(qs), B.top); k.lineTo(B.X(qs), B.top + B.height); k.stroke();
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.q), B.top); k.lineTo(B.X(S.q), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(S.q), B.Y(R(S.q)), 4.5, C.accent, C.panel, 1.5);
      label(k, "total loss Σ ρ_τ(yᵢ − q); dots: the 15 data", b.x + 4, b.y + 13, { size: 11 });
      label(k, `green: sample ${fmt(S.tau, 2)}-quantile`, b.x + 4, b.y + 29, { size: 11, color: C.good });
      const below = Y.filter(y => y <= S.q).length, slope = below - n * S.tau;
      out.innerHTML = `At q = ${fmt(S.q, 2)}: ${below} of ${n} points at or below, so the loss rises at rate ${below} − ${n}×${fmt(S.tau, 2)} = <b>${fmt(slope, 2)}</b> as q increases. `
        + `It is lowest at the sample ${fmt(S.tau, 2)}-quantile, ${fmt(qs, 2)}, where the count below crosses nτ = ${fmt(n * S.tau, 1)}. `
        + (Math.abs(S.q - qs) < 0.15 ? "You are at the minimum." : slope > 0 ? "Move q left." : "Move q right.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- quantile lines on heteroscedastic data ----------
  L.register("qrfit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { het: 1.5, n: 300, noise: "normal", seed: 1 };
    knobs(root, S, 2);
    const TAUS = [0.05, 0.25, 0.5, 0.75, 0.95];
    const eps = (R, kind) => kind === "normal" ? gauss(R) : kind === "skewed" ? -Math.log(1 - R()) - 1 : gauss(R) / Math.sqrt((gauss(R) ** 2 + gauss(R) ** 2 + gauss(R) ** 2) / 3);
    const zq = (kind, t) => kind === "normal" ? Zn(t) : kind === "skewed" ? -Math.log(1 - t) - 1 : null;
    let key = "", D, F, ols, cov;
    function refresh() {
      const R = rng(500 + S.seed), gen = n => { const x = [], y = []; for (let i = 0; i < n; i++) { const xi = R(); x.push(xi); y.push(1 + 2 * xi + (0.25 + S.het * xi) * eps(R, S.noise)); } return { x, y }; };
      D = gen(S.n); F = TAUS.map(t => qfit(D.x, D.y, t));
      const mx = D.x.reduce((s, v) => s + v, 0) / S.n, my = D.y.reduce((s, v) => s + v, 0) / S.n;
      let sxy = 0, sxx = 0; D.x.forEach((xi, i) => { sxy += (xi - mx) * (D.y[i] - my); sxx += (xi - mx) ** 2; });
      const b = sxy / sxx, a = my - b * mx, s = Math.sqrt(D.y.reduce((t, v, i) => t + (v - a - b * D.x[i]) ** 2, 0) / (S.n - 2));
      ols = { a, b, w: 1.645 * s };
      const T = gen(3000); cov = { ols: [0, 0, 0], qr: [0, 0, 0], cnt: [0, 0, 0] };
      T.x.forEach((xi, i) => {
        const g = xi < 1 / 3 ? 0 : xi < 2 / 3 ? 1 : 2, yi = T.y[i], c = ols.a + ols.b * xi;
        cov.cnt[g]++; if (Math.abs(yi - c) <= ols.w) cov.ols[g]++;
        if (yi >= F[0].a + F[0].b * xi && yi <= F[4].a + F[4].b * xi) cov.qr[g]++;
      });
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const kk = `${S.het}|${S.n}|${S.noise}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.6 });
      const A = boxIn(a, 0, 1, -4, 9, 34, 46, 12, 36);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 4, 8], fx: v => fmt(v, 2), fy: String, xl: "x", grid: true });
      D.x.forEach((xi, i) => dot(k, A.X(xi), A.Y(Math.max(-4, Math.min(9, D.y[i]))), 2, alpha(C.data, 0.5), null));
      k.fillStyle = alpha(C.ink, 0.07); k.beginPath(); k.moveTo(A.X(0), A.Y(ols.a + ols.w)); k.lineTo(A.X(1), A.Y(ols.a + ols.b + ols.w)); k.lineTo(A.X(1), A.Y(ols.a + ols.b - ols.w)); k.lineTo(A.X(0), A.Y(ols.a - ols.w)); k.closePath(); k.fill();
      path(k, A, [[0, ols.a + ols.w], [1, ols.a + ols.b + ols.w]], C.ink, 1.2, [5, 4]);
      path(k, A, [[0, ols.a - ols.w], [1, ols.a + ols.b - ols.w]], C.ink, 1.2, [5, 4]);
      F.forEach((f, j) => path(k, A, [[0, f.a], [1, f.a + f.b]], j === 0 || j === 4 ? C.accent : alpha(C.accent, 0.55), j === 2 ? 2.4 : 1.8));
      label(k, "quantile lines τ = 0.05, 0.25, 0.5, 0.75, 0.95", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "grey band: least squares ± 1.645 s" : "grey dashed band: least-squares 90% interval", a.x + 4, a.y + 29, { size: 11 });
      // Right: coverage by region.
      const B = boxIn(b, 0, 3, 0.5, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [], ys: [0.5, 0.75, 0.9, 1], fx: String, fy: v => fmt(v, 2), grid: true });
      ["x < ⅓", "middle", "x > ⅔"].forEach((t, g) => {
        label(k, t, B.X(g + 0.5), B.top + B.height + 15, { align: "center", size: 11 });
        const co = cov.ols[g] / cov.cnt[g], cq = cov.qr[g] / cov.cnt[g], w = B.width / 3 * 0.3;
        k.fillStyle = alpha(C.ink, 0.35); k.fillRect(B.X(g + 0.5) - w - 2, B.Y(Math.max(0.5, co)), w, B.Y(0.5) - B.Y(Math.max(0.5, co)));
        k.fillStyle = C.accent; k.fillRect(B.X(g + 0.5) + 2, B.Y(Math.max(0.5, cq)), w, B.Y(0.5) - B.Y(Math.max(0.5, cq)));
      });
      k.strokeStyle = C.good; k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.left, B.Y(0.9)); k.lineTo(B.left + B.width, B.Y(0.9)); k.stroke();
      label(k, "coverage of new points by the 90% intervals", b.x + 4, b.y + 13, { size: 11 });
      label(k, "grey: least squares   orange: quantile", b.x + 4, b.y + 29, { size: 11 });
      const tq = t => { const z = zq(S.noise, t); return z === null ? null : 2 + S.het * z; };
      const tail = S.noise === "t3" ? "" : ` (true ${fmt(tq(0.05), 2)} and ${fmt(tq(0.95), 2)})`;
      out.innerHTML = `Slopes: least squares <b>${fmt(ols.b, 2)}</b>; quantile lines from τ = 0.05 to 0.95: ${F.map(f => fmt(f.b, 2)).join(", ")}${tail}. `
        + `Coverage of the 90% intervals for x < ⅓ / x > ⅔: least squares ${fmt(cov.ols[0] / cov.cnt[0], 3)} / ${fmt(cov.ols[2] / cov.cnt[2], 3)}, quantile ${fmt(cov.qr[0] / cov.cnt[0], 3)} / ${fmt(cov.qr[2] / cov.cnt[2], 3)}. `
        + (S.het < 0.2 ? "Nearly constant spread: the lines are almost parallel and both intervals work." : "The spread grows with x, so the quantile lines fan out and only they keep 90% in each region.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
