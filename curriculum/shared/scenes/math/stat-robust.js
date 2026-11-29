// Scenes for M-estimators and robust statistics (math/statistics/m-estimation-and-robustness).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const med = a => { const s = [...a].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const mad = a => { const m = med(a); return 1.4826 * med(a.map(v => Math.abs(v - m))); };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const wH = (u, k = 1.345) => Math.abs(u) <= k ? 1 : k / Math.abs(u);
  const wB = (u, c = 4.685) => Math.abs(u) < c ? (1 - (u / c) ** 2) ** 2 : 0;
  function mloc(x, w) { const s = mad(x) || 1; let m = med(x); for (let i = 0; i < 100; i++) { let a = 0, b = 0; x.forEach(v => { const ww = w((v - m) / s); a += ww * v; b += ww; }); const n = a / b; if (Math.abs(n - m) < 1e-9) break; m = n; } return m; }
  function trim(x, al) { const s = [...x].sort((p, q) => p - q), g = Math.floor(al * s.length); return mean(s.slice(g, s.length - g)); }

  // ---------- location: Newcomb's data with one movable observation ----------
  const NEW = [28, 26, 33, 24, 34, -44, 27, 16, 40, -2, 29, 22, 24, 21, 25, 30, 23, 29, 31, 19, 24, 20, 36, 32, 36, 28, 25, 21, 28, 29, 37, 25, 28, 26, 30, 32, 36, 26, 30, 22, 36, 23, 27, 27, 28, 27, 31, 27, 26, 33, 26, 32, 32, 24, 39, 28, 24, 25, 32, 25, 29, 27, 28, 29, 16, 23];
  const EST = [
    { n: "mean", f: mean, col: () => C.bad },
    { n: "median", f: med, col: () => C.data },
    { n: "10% trimmed", f: x => trim(x, 0.1), col: () => C.class1 },
    { n: "Huber", f: x => mloc(x, wH), col: () => C.accent },
    { n: "biweight", f: x => mloc(x, wB), col: () => C.good },
  ];
  L.register("rbloc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { v: -44 };
    knobs(root, S, 0);
    // Sensitivity curves: each estimate as a function of the moved value.
    const grid = []; for (let v = -150; v <= 150; v += 2) grid.push(v);
    const curves = EST.map(e => grid.map(v => { const y = NEW.slice(); y[5] = v; return [v, e.f(y)]; }));
    function draw() {
      root.querySelector('[data-out="v"]').textContent = String(S.v);
      const y = NEW.slice(); y[5] = S.v; const vals = EST.map(e => e.f(y));
      const { k, a, b, narrow } = panes(cv, { frac: 0.52, wide: 0.46, narrow: 1.7 });
      // Left: dot strip and estimator ticks.
      const A = boxIn(a, -150, 150, 0, 1, 16, 46, 16, 36);
      axes(k, A, { xs: [-150, -100, -50, 0, 50, 100, 150], fx: String, xl: "ns − 24,800", grid: false });
      const cnt = {}; y.forEach((v, i) => { const key = Math.round(v); cnt[key] = (cnt[key] || 0) + 1; const yy = A.Y(0.08) - (cnt[key] - 1) * 6; dot(k, A.X(v), yy, 2.6, i === 5 ? C.ink : alpha(C.data, 0.7), null); });
      // Zoomed inset of the estimates.
      const Z = { left: A.left, width: A.width, top: A.top + 4, height: A.height * 0.5 };
      const zx = v => Z.left + (v - 20) / 15 * Z.width;
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(Z.left, Z.top, Z.width, Z.height);
      [20, 25, 30, 35].forEach(t => label(k, String(t), zx(t), Z.top + Z.height + 13, { align: "center", size: 10 }));
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(zx(33), Z.top); k.lineTo(zx(33), Z.top + Z.height); k.stroke(); k.setLineDash([]);
      label(k, "33 today", zx(33) + 3, Z.top + 11, { size: 10 });
      EST.forEach((e, i) => {
        const v = vals[i], xx = Math.max(Z.left, Math.min(Z.left + Z.width, zx(v))), yy = Z.top + 8 + i * (Z.height - 16) / 4;
        dot(k, xx, yy, 4, e.col(), C.ink, 0.8);
        label(k, e.n, xx + (xx > Z.left + Z.width * 0.7 ? -8 : 8), yy, { base: "middle", align: xx > Z.left + Z.width * 0.7 ? "right" : "left", size: 10, color: e.col() });
      });
      label(k, "66 measurements; black = the one you move", a.x + 4, a.y + 13, { size: 11 });
      label(k, "box: estimates, zoomed to 20–35", a.x + 4, a.y + 29, { size: 11 });
      // Right: sensitivity curves.
      const B = boxIn(b, -150, 150, 22, 31, 40, 46, 12, 36);
      axes(k, B, { xs: [-150, -50, 50, 150], ys: [22, 25, 28, 31], fx: String, fy: String, xl: "value of the moved point", grid: true });
      curves.forEach((c, i) => path(k, B, c.map(([v, t]) => [v, Math.max(21.5, Math.min(31.5, t))]), EST[i].col(), i === 0 ? 2.4 : 1.8));
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(S.v), B.top); k.lineTo(B.X(S.v), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "each estimate as one point moves", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "red = mean (unbounded)" : "the mean (red) follows it for ever", b.x + 4, b.y + 29, { size: 11, color: C.bad });
      out.innerHTML = `Moved point at ${S.v}: ` + EST.map((e, i) => `${e.n} <b>${fmt(vals[i], 2)}</b>`).join(", ") + ". "
        + (Math.abs(S.v - 27) > 60 ? "The mean is dragged by a single value; the robust estimates hardly move." : "Inside the bulk of the data every estimator treats the point alike.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- robust regression ----------
  function wls(x, y, w) { let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; x.forEach((xi, i) => { const ww = w[i]; sw += ww; sx += ww * xi; sy += ww * y[i]; sxx += ww * xi * xi; sxy += ww * xi * y[i]; }); const d = sw * sxx - sx * sx; const b1 = (sw * sxy - sx * sy) / d; return [(sy - b1 * sx) / sw, b1]; }
  function irls(x, y, wf, b) {
    for (let it = 0; it < 100; it++) {
      const r = y.map((v, i) => v - b[0] - b[1] * x[i]), s = mad(r) || 1e-6, w = r.map(v => wf(v / s)), nb = wls(x, y, w);
      if (Math.abs(nb[0] - b[0]) + Math.abs(nb[1] - b[1]) < 1e-9) return nb; b = nb;
    }
    return b;
  }
  function lts(x, y, h, R) {
    let best = Infinity, bb = null; const n = x.length;
    for (let t = 0; t < 300; t++) {
      const i = Math.floor(R() * n); let j = Math.floor(R() * n); if (j === i) j = (j + 1) % n; if (x[i] === x[j]) continue;
      let b1 = (y[j] - y[i]) / (x[j] - x[i]), b = [y[i] - b1 * x[i], b1];
      for (let c = 0; c < 3; c++) { const idx = x.map((_, q) => q).sort((p, q) => (y[p] - b[0] - b[1] * x[p]) ** 2 - (y[q] - b[0] - b[1] * x[q]) ** 2).slice(0, h); b = wls(idx.map(q => x[q]), idx.map(q => y[q]), idx.map(() => 1)); }
      const o = x.map((_, q) => (y[q] - b[0] - b[1] * x[q]) ** 2).sort((p, q) => p - q).slice(0, h).reduce((s, v) => s + v, 0);
      if (o < best) { best = o; bb = b; }
    }
    return bb;
  }
  L.register("rbreg", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 6, kind: "vert", seed: 1 };
    knobs(root, S, 0);
    let key = "", F;
    function fit() {
      const R = rng(2100 + S.seed), n = 30, x = [], y = [];
      for (let i = 0; i < n; i++) { const xi = 5 * R(); x.push(xi); y.push(1 + 2 * xi + 0.5 * gauss(R)); }
      const bad = [];
      for (let i = 0; i < S.m; i++) {
        bad.push(i);
        if (S.kind === "vert") y[i] += 10 + 4 * R(); else { x[i] = 9 + R(); y[i] = R(); }
      }
      const ols = wls(x, y, x.map(() => 1)), hub = irls(x, y, wH, ols), l = lts(x, y, 16, rng(77 + S.seed)), mm = irls(x, y, wB, l);
      const r = y.map((v, i) => v - mm[0] - mm[1] * x[i]), s = mad(r) || 1e-6;
      F = { x, y, bad, ols, hub, l, mm, w: r.map(v => wB(v / s)) };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    const LINES = [["OLS", "ols", () => C.bad, null], ["Huber", "hub", () => C.class1, [6, 4]], ["LTS", "l", () => C.data, null], ["MM (LTS → biweight)", "mm", () => C.accent, null]];
    function draw() {
      root.querySelector('[data-out="m"]').textContent = String(S.m);
      const kk = `${S.m}|${S.kind}|${S.seed}`; if (kk !== key) { key = kk; fit(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.64, wide: 0.44, narrow: 1.5 });
      const A = boxIn(a, 0, 10.5, -2, 28, 40, 46, 12, 36);
      axes(k, A, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 10, 20], fx: String, fy: String, xl: "x", grid: true });
      path(k, A, [[0, 1], [10.5, 22]], alpha(C.ink, 0.5), 1.2, [2, 4]);
      F.x.forEach((xi, i) => dot(k, A.X(xi), A.Y(F.y[i]), 3.6, F.bad.includes(i) ? alpha(C.bad, 0.85) : alpha(C.data, 0.35 + 0.6 * F.w[i]), C.ink, 0.6));
      LINES.forEach(([, key2, col, dash]) => { const c = F[key2]; path(k, A, [[0, c[0]], [10.5, c[0] + 10.5 * c[1]]], col(), 2.2, dash); });
      label(k, narrow ? "red = contamination; dotted = truth" : "red points = contamination; dotted = true line", a.x + 4, a.y + 13, { size: 11 });
      label(k, "pale points = low weight in the MM fit", a.x + 4, a.y + 29, { size: 11 });
      // Right: slopes as bars against the truth.
      const B = boxIn(b, -1, 3, 0, 4, 60, 46, 12, 36);
      axes(k, B, { xs: [-1, 0, 1, 2, 3], fx: String, xl: "fitted slope", grid: false });
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(2), B.top); k.lineTo(B.X(2), B.top + B.height); k.stroke(); k.setLineDash([]);
      LINES.forEach(([nm, key2, col], i) => {
        const yy = B.Y(3.5 - i), h = Math.min(18, B.height / 7), s = Math.max(-1, Math.min(3, F[key2][1]));
        k.fillStyle = col(); k.fillRect(Math.min(B.X(0), B.X(s)), yy - h / 2, Math.abs(B.X(s) - B.X(0)), h);
        label(k, nm.replace(" (LTS → biweight)", ""), B.left - 6, yy, { align: "right", base: "middle", size: 11, color: C.ink });
      });
      label(k, "slopes; dashed = true slope 2", b.x + 4, b.y + 13, { size: 11 });
      out.innerHTML = `${S.m} of 30 points ${S.kind === "vert" ? "shifted up by 10–14" : "moved to x ≈ 9.5, y ≈ 0.5 (bad leverage)"}. Slopes: `
        + LINES.map(([nm, key2]) => `${nm} <b>${fmt(F[key2][1], 2)}</b>`).join(", ") + " (true 2). "
        + (S.m === 0 ? "Clean data: all four agree." : S.kind === "lev" ? "Huber bounds large residuals, but a far-out x pulls the line onto itself, so its residual is never large." : "Huber down-weights the large residuals; LTS and MM ignore them.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
