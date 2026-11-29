// Scenes for regression diagnostics (math/statistics/regression-diagnostics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Simple regression with everything the diagnostics need.
  function fit(xs, ys) {
    const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
    let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) ** 2; sxy += (xs[i] - mx) * (ys[i] - my); }
    const b1 = sxy / sxx, b0 = my - b1 * mx, e = ys.map((y, i) => y - b0 - b1 * xs[i]);
    const s2 = e.reduce((s, v) => s + v * v, 0) / (n - 2), h = xs.map(x => 1 / n + (x - mx) ** 2 / sxx);
    const r = e.map((v, i) => v / Math.sqrt(s2 * (1 - h[i]))), D = r.map((v, i) => v * v * h[i] / (2 * (1 - h[i])));
    const se = Math.sqrt(s2 / sxx);
    // HC3: sum of (x - mx)^2 e^2/(1 - h)^2 over sxx^2.
    let v3 = 0; for (let i = 0; i < n; i++) v3 += (xs[i] - mx) ** 2 * (e[i] / (1 - h[i])) ** 2; const se3 = Math.sqrt(v3) / sxx;
    const tss = ys.reduce((s, y) => s + (y - my) ** 2, 0), r2 = 1 - e.reduce((s, v) => s + v * v, 0) / tss;
    return { b0, b1, e, s2, h, r, D, se, se3, r2, mx };
  }

  // ---------- one extra point: leverage, residual and influence ----------
  L.register("rdinfluence", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { px: 25, py: 5 };
    knobs(root, S, 1);
    const R = rng(31), bx = [], by = [];
    for (let i = 0; i < 20; i++) { const x = 0.5 + 9.5 * i / 19 + 0.3 * gauss(R); bx.push(x); by.push(2 + 0.5 * x + gauss(R)); }
    const F0 = fit(bx, by);
    function draw() {
      const xs = bx.concat([S.px]), ys = by.concat([S.py]), F = fit(xs, ys), n = 21, j = 20;
      const { k, a, b, narrow } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.6 });
      const A = boxIn(a, 0, 30, -6, 20, 36, 46, 10, 36);
      axes(k, A, { xs: [0, 10, 20, 30], ys: [-5, 0, 5, 10, 15, 20], fx: String, fy: String, xl: "x", grid: true });
      path(k, A, [[0, F0.b0], [30, F0.b0 + 30 * F0.b1]], C.muted, 2, [6, 4]);
      path(k, A, [[0, F.b0], [30, F.b0 + 30 * F.b1]], C.accent, 2.4);
      bx.forEach((x, i) => dot(k, A.X(x), A.Y(by[i]), 3.5, alpha(C.data, 0.55), C.data, 1));
      const big = F.D[j] > 1;
      dot(k, A.X(S.px), A.Y(S.py), 6, big ? C.bad : C.accent, C.ink, 1.5);
      label(k, "- - fit without the point", a.x + 4, a.y + 13, { size: 11, color: C.muted });
      label(k, "— fit with it", a.x + 4, a.y + 28, { size: 11, color: C.accent });
      // Right: influence plot, leverage against studentised residual, with Cook's distance contours.
      const B = boxIn(b, 0, 1, -4.5, 4.5, 34, 46, 12, 36);
      axes(k, B, { xs: [0, 0.5, 1], ys: [-4, -2, 0, 2, 4], fx: v => fmt(v, 1), fy: String, xl: "leverage h", grid: true });
      for (const [Dc, dash] of [[0.5, [2, 3]], [1, [6, 4]]]) for (const sg of [1, -1]) {
        const pts = []; for (let h = 0.02; h < 0.995; h += 0.01) pts.push([h, sg * Math.sqrt(2 * Dc * (1 - h) / h)]);
        path(k, B, pts, alpha(C.bad, 0.7), 1.2, dash);
      }
      label(k, "D = 1", B.X(0.36) + 4, B.Y(Math.sqrt(2 * 0.64 / 0.36)) - 4, { size: 10, color: C.bad });
      label(k, "D = 0.5", B.X(0.36) + 4, B.Y(-Math.sqrt(0.64 / 0.36)) + 12, { size: 10, color: C.bad });
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      F.h.forEach((h, i) => {
        const rad = 3 + 14 * Math.sqrt(Math.min(F.D[i], 12) / 12) * 2;
        dot(k, B.X(h), B.Y(Math.max(-4.4, Math.min(4.4, F.r[i]))), Math.min(rad, 22), alpha(i === j ? (big ? C.bad : C.accent) : C.data, i === j ? 0.5 : 0.35), i === j ? C.ink : C.data, 1);
      });
      k.restore();
      k.strokeStyle = C.line; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(4 / n), B.top); k.lineTo(B.X(4 / n), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "2p/n", B.X(4 / n) + 4, B.top + 10, { size: 10 });
      label(k, "bubble area ∝ Cook's D", b.x + 4, b.y + 13, { size: 11 });
      out.innerHTML = `The new point: leverage <b>${fmt(F.h[j], 3)}</b> (average p/n = ${fmt(2 / n, 3)}), raw residual ${fmt(F.e[j], 2)}, studentised <b>${fmt(F.r[j], 2)}</b>, Cook's distance <b>${fmt(F.D[j], 2)}</b>. `
        + `Slope ${fmt(F0.b1, 3)} without it, <b>${fmt(F.b1, 3)}</b> with it. `
        + (F.h[j] > 0.3 && F.D[j] < 0.2 ? "High leverage but on the line: it steadies the slope instead of moving it."
          : F.D[j] > 1 ? "High leverage meets a large residual: one point in 21 is steering the line." :
            F.h[j] < 0.15 && Math.abs(F.r[j]) > 2.5 ? "An outlier in y near the middle: big residual, little leverage, little influence." : "Drag the point far to the right and off the line to make it influential.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- residual plots for four kinds of data ----------
  L.register("rdresid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "good", seed: 1 };
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", D = null;
    function data() {
      const R = rng(500 + S.seed), xs = [], ys = [], n = 60;
      for (let i = 0; i < n; i++) {
        let x, y;
        if (S.kind === "fan") { x = -Math.log(1 - 0.97 * R()); y = 1 + 2 * x + x * gauss(R); }
        else { x = 3 * i / (n - 1); y = S.kind === "curve" ? x * x + 0.5 * gauss(R) : 1 + 2 * x + 0.7 * gauss(R); }
        xs.push(x); ys.push(y);
      }
      if (S.kind === "outlier") { ys[40] += 6; }
      return { xs, ys };
    }
    // Running mean of residuals against fitted values, to make a trend visible.
    function smooth(f, e) {
      const idx = f.map((v, i) => i).sort((p, q) => f[p] - f[q]), w = 15, pts = [];
      for (let s = 0; s + w <= idx.length; s++) { const g = idx.slice(s, s + w); pts.push([g.reduce((t, i) => t + f[i], 0) / w, g.reduce((t, i) => t + e[i], 0) / w]); }
      return pts;
    }
    function draw() {
      const kk = `${S.kind}|${S.seed}`; if (kk !== key) { key = kk; D = data(); }
      const { xs, ys } = D, F = fit(xs, ys), fv = xs.map(x => F.b0 + F.b1 * x);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      const x1 = Math.max(...xs) * 1.04, ylo = Math.min(...ys, 0) - 0.5, yhi = Math.max(...ys) + 0.5;
      const A = boxIn(a, 0, x1, ylo, yhi, 36, 30, 10, 36);
      axes(k, A, { xs: [0, Math.round(x1 / 2), Math.floor(x1)], ys: [Math.ceil(ylo), Math.round((ylo + yhi) / 2), Math.floor(yhi)], fx: String, fy: String, xl: "x", grid: true });
      xs.forEach((x, i) => dot(k, A.X(x), A.Y(ys[i]), 3, alpha(C.data, 0.5), C.data, 1));
      path(k, A, [[0, F.b0], [x1, F.b0 + F.b1 * x1]], C.accent, 2.2);
      label(k, "data and least-squares line", a.x + 4, a.y + 13, { size: 11 });
      const rmax = Math.max(...F.r.map(Math.abs), 3) * 1.08, f0 = Math.min(...fv), f1 = Math.max(...fv);
      const B = boxIn(b, f0 - 0.3, f1 + 0.3, -rmax, rmax, 36, 30, 10, 36);
      axes(k, B, { xs: [Math.ceil(f0), Math.floor(f1)], ys: [-2, 0, 2], fx: String, fy: String, xl: "fitted value", grid: true });
      fv.forEach((f, i) => dot(k, B.X(f), B.Y(F.r[i]), 3, alpha(Math.abs(F.r[i]) > 3 ? C.bad : C.data, 0.55), Math.abs(F.r[i]) > 3 ? C.bad : C.data, 1));
      path(k, B, smooth(fv, F.r), C.accent, 2.2);
      label(k, "studentised residuals, running mean", b.x + 4, b.y + 13, { size: 11 });
      const msg = {
        good: "A structureless band around 0: nothing to fix. This is what a correct model looks like.",
        curve: "A U shape: the mean isn't linear. A quadratic term would remove it, even though R² already looks high.",
        fan: "A fan: the spread grows with the mean. The slope is still unbiased, but its classical standard error is too small; compare it with HC3.",
        outlier: "One residual far beyond ±3. Check the observation before doing anything else."
      }[S.kind];
      out.innerHTML = `R² = <b>${fmt(F.r2, 3)}</b>. Slope ${fmt(F.b1, 2)}: classical SE <b>${fmt(F.se, 3)}</b>, HC3 SE <b>${fmt(F.se3, 3)}</b>. Largest |studentised residual| ${fmt(Math.max(...F.r.map(Math.abs)), 2)}. ${msg}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
