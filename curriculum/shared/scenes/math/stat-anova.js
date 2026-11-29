// Scenes for analysis of variance (math/statistics/anova).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // F distribution: log-gamma (Lanczos), density, and upper tail by Simpson's rule.
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    z -= 1; let x = 0.99999999999980993; LG.forEach((c, i) => { x += c / (z + i + 1); });
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  const fpdf = (x, a, b) => x <= 0 ? (a === 2 ? 1 : 0) : Math.exp(0.5 * a * Math.log(a / b) + (0.5 * a - 1) * Math.log(x) - 0.5 * (a + b) * Math.log(1 + a * x / b) - (lgamma(a / 2) + lgamma(b / 2) - lgamma((a + b) / 2)));
  // Regularised incomplete beta by Lentz's continued fraction; F cdf = I_{ax/(ax+b)}(a/2, b/2).
  function betacf(x, p, q) {
    let c = 1, d = 1 - (p + q) * x / (p + 1); d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m; let aa = m * (q - m) * x / ((p + m2 - 1) * (p + m2));
      d = 1 + aa * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; h *= d * c;
      aa = -(p + m) * (p + q + m) * x / ((p + m2) * (p + m2 + 1));
      d = 1 + aa * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-12) break;
    }
    return h;
  }
  function ibeta(x, p, q) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(p + q) - lgamma(p) - lgamma(q) + p * Math.log(x) + q * Math.log(1 - x));
    return x < (p + 1) / (p + q + 2) ? bt * betacf(x, p, q) / p : 1 - bt * betacf(1 - x, q, p) / q;
  }
  const fcdf = (x, a, b) => x <= 0 ? 0 : ibeta(a * x / (a * x + b), a / 2, b / 2);
  const fsf = (x, a, b) => Math.max(0, 1 - fcdf(x, a, b));
  function fq(p, a, b) { let lo = 0, hi = 50; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (fcdf(m, a, b) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const pfmt = p => p < 0.0001 ? "< 0.0001" : fmt(p, p < 0.01 ? 4 : 3);

  // ---------- one-way ANOVA ----------
  const PLANT = [[4.17, 5.58, 5.18, 6.11, 4.50, 4.61, 5.17, 4.53, 5.33, 5.14], [4.81, 4.17, 4.41, 3.59, 5.87, 3.83, 6.03, 4.89, 4.32, 4.69], [6.31, 5.12, 5.54, 5.50, 5.37, 5.29, 4.92, 6.15, 5.80, 5.26]];
  L.register("anova1", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bx: 1, wx: 1, data: "plant", seed: 1 };
    knobs(root, S, 2);
    let base;
    function gen() {
      if (S.data === "plant") { base = { g: PLANT, names: ["ctrl", "trt 1", "trt 2"] }; return; }
      const R = rng(500 + S.seed), mu = [5, 5, 5.4, 4.7];
      base = { g: mu.map(m => Array.from({ length: 10 }, () => m + 0.6 * gauss(R))), names: ["A", "B", "C", "D"] };
    }
    gen();
    wire(root, S, { resample: () => { S.seed++; gen(); } }, () => gen());
    let cacheKey = "", cache;
    function draw() {
      // Rescale between- and within-group parts of the data.
      const g0 = base.g, k = g0.length, gm0 = g0.flat().reduce((s, v) => s + v, 0) / g0.flat().length;
      const g = g0.map(v => { const m = v.reduce((s, x) => s + x, 0) / v.length; return v.map(x => gm0 + S.bx * (m - gm0) + S.wx * (x - m)); });
      const N = g.flat().length, gm = gm0, means = g.map(v => v.reduce((s, x) => s + x, 0) / v.length);
      const SSB = g.reduce((s, v, i) => s + v.length * (means[i] - gm) ** 2, 0), SSW = g.reduce((s, v, i) => s + v.reduce((t, x) => t + (x - means[i]) ** 2, 0), 0);
      const d1 = k - 1, d2 = N - k, F = (SSB / d1) / (SSW / d2);
      const ck = `${d1}|${d2}|${F.toFixed(4)}`; if (ck !== cacheKey) { cacheKey = ck; cache = { p: fsf(F, d1, d2), crit: fq(0.95, d1, d2) }; }
      const { k: c, a, b } = panes(cv, { frac: 0.52, wide: 0.44, narrow: 1.6 });
      // Left: dot columns.
      const all = g.flat(), lo = Math.min(...all, gm - 1.5), hi = Math.max(...all, gm + 1.5);
      const A = boxIn(a, -0.5, k - 0.5, lo - 0.2, hi + 0.2, 40, 46, 12, 60);
      const ys = []; for (let v = Math.ceil(lo); v <= hi + 0.2; v++) ys.push(v);
      axes(c, A, { xs: [], ys, fx: String, fy: String, grid: true });
      base.names.forEach((nm, i) => label(c, nm, A.X(i), A.top + A.height + 15, { align: "center", size: 11 }));
      c.strokeStyle = C.ink; c.setLineDash([4, 4]); c.lineWidth = 1; c.beginPath(); c.moveTo(A.left, A.Y(gm)); c.lineTo(A.left + A.width, A.Y(gm)); c.stroke(); c.setLineDash([]);
      g.forEach((v, i) => {
        const x0 = A.X(i);
        c.strokeStyle = alpha(C.accent, 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - 22, A.Y(means[i])); c.lineTo(x0 + 22, A.Y(means[i])); c.stroke();
        c.strokeStyle = C.accent; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + 26, A.Y(gm)); c.lineTo(x0 + 26, A.Y(means[i])); c.stroke();
        v.forEach((x, j) => dot(c, x0 - 14 + 28 * ((j * 0.618) % 1), A.Y(x), 3, alpha(C.data, 0.85), null));
      });
      label(c, "points, group means (bars), grand mean (dashed)", a.x + 4, a.y + 13, { size: 11 });
      // SS bar under the left pane.
      const by = A.top + A.height + 30, bw = A.width, tot = SSB + SSW;
      c.fillStyle = C.accent; c.fillRect(A.left, by, bw * SSB / tot, 12);
      c.fillStyle = alpha(C.data, 0.55); c.fillRect(A.left + bw * SSB / tot, by, bw * SSW / tot, 12);
      label(c, `SSB ${fmt(SSB, 2)}  |  SSW ${fmt(SSW, 2)}`, A.left, by + 26, { size: 11, color: C.ink });
      // Right: F density.
      const xmax = Math.max(6, Math.min(30, F * 1.15)), ymax = Math.max(...Array.from({ length: 60 }, (_, i) => fpdf(0.05 + i * xmax / 60, d1, d2))) * 1.15;
      const B = boxIn(b, 0, xmax, 0, ymax, 30, 46, 12, 36);
      axes(c, B, { xs: [0, 2, 4, 6].concat(xmax > 12 ? [10, 20, 30].filter(v => v <= xmax) : xmax > 8 ? [8] : []), fx: String, xl: `F(${d1}, ${d2})`, grid: false });
      const pts = []; for (let x = 0; x <= xmax; x += xmax / 300) pts.push([x, fpdf(x, d1, d2)]);
      c.fillStyle = alpha(C.bad, 0.35); c.beginPath(); c.moveTo(B.X(Math.min(F, xmax)), B.Y(0));
      pts.filter(p => p[0] >= F).forEach(p => c.lineTo(B.X(p[0]), B.Y(p[1]))); c.lineTo(B.X(xmax), B.Y(0)); c.closePath(); c.fill();
      path(c, B, pts, C.data, 2);
      c.strokeStyle = alpha(C.ink, 0.6); c.setLineDash([2, 4]); c.beginPath(); c.moveTo(B.X(cache.crit), B.top); c.lineTo(B.X(cache.crit), B.top + B.height); c.stroke(); c.setLineDash([]);
      c.strokeStyle = C.accent; c.lineWidth = 2.2; c.beginPath(); c.moveTo(B.X(Math.min(F, xmax)), B.top); c.lineTo(B.X(Math.min(F, xmax)), B.top + B.height); c.stroke();
      label(c, "null distribution of F; red area = p", b.x + 4, b.y + 13, { size: 11 });
      label(c, `F = ${fmt(F, 2)}   ┆ 5% point ${fmt(cache.crit, 2)}`, b.x + 4, b.y + 29, { size: 11, color: C.accent });
      out.innerHTML = `${S.data === "plant" ? "Plant data" : "Simulated, 4 groups of 10"}, between-group spread ×${fmt(S.bx, 2)}, within ×${fmt(S.wx, 2)}. `
        + `MSB = ${fmt(SSB / d1, 3)}, MSW = ${fmt(SSW / d2, 3)}, <b>F = ${fmt(F, 2)}</b> on ${d1} and ${d2} df, <b>p = ${pfmt(cache.p)}</b>, η² = ${fmt(SSB / tot, 2)}. `
        + (cache.p < 0.05 ? "The group means are more spread out than noise allows." : "The group means vary about as much as noise would make them.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- two-way ANOVA and interaction ----------
  L.register("anova2", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ea: 1.5, eb: 3, ab: 4, seed: 1 };
    knobs(root, S, 1);
    const R0 = 10, SD = 2.5, AL = [0.5, -0.5], BL = [-1, 0, 1];
    let key = "", T;
    function fit() {
      const R = rng(700 + S.seed), mu = AL.map(a => BL.map(b => 12 + S.ea * a + S.eb * b + S.ab * a * b));
      const Y = mu.map(r => r.map(m => Array.from({ length: R0 }, () => m + SD * gauss(R))));
      const cm = Y.map(r => r.map(c => c.reduce((s, v) => s + v, 0) / R0));
      const gm = cm.flat().reduce((s, v) => s + v, 0) / 6, am = cm.map(r => r.reduce((s, v) => s + v, 0) / 3), bm = [0, 1, 2].map(j => (cm[0][j] + cm[1][j]) / 2);
      const SSA = 3 * R0 * am.reduce((s, v) => s + (v - gm) ** 2, 0), SSB = 2 * R0 * bm.reduce((s, v) => s + (v - gm) ** 2, 0);
      let SSAB = 0, SSE = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { SSAB += R0 * (cm[i][j] - am[i] - bm[j] + gm) ** 2; Y[i][j].forEach(v => { SSE += (v - cm[i][j]) ** 2; }); }
      const MSE = SSE / 54, rows = [["A", SSA, 1], ["B", SSB, 2], ["A×B", SSAB, 2]].map(([n, ss, df]) => { const F = ss / df / MSE; return { n, ss, df, F, p: fsf(F, df, 54), crit: fq(0.95, df, 54) }; });
      T = { mu, cm, MSE, rows, se: Math.sqrt(MSE / R0) };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.ea}|${S.eb}|${S.ab}|${S.seed}`; if (kk !== key) { key = kk; fit(); }
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      const vals = T.cm.flat().concat(T.mu.flat()), lo = Math.floor(Math.min(...vals) - 2), hi = Math.ceil(Math.max(...vals) + 2);
      const A = boxIn(a, -0.4, 2.4, lo, hi, 40, 46, 30, 36);
      const ys = []; const step = hi - lo > 12 ? 4 : 2; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ys.push(v);
      axes(k, A, { xs: [], ys, fx: String, fy: String, grid: true });
      ["B₁", "B₂", "B₃"].forEach((nm, j) => label(k, nm, A.X(j), A.top + A.height + 15, { align: "center", size: 11 }));
      const cols = [C.accent, C.data];
      [0, 1].forEach(i => {
        path(k, A, T.mu[i].map((m, j) => [j, m]), alpha(cols[i], 0.5), 1.2, [3, 4]);
        path(k, A, T.cm[i].map((m, j) => [j + (i ? 0.04 : -0.04), m]), cols[i], 2.4);
        T.cm[i].forEach((m, j) => {
          const x = A.X(j + (i ? 0.04 : -0.04)); k.strokeStyle = cols[i]; k.lineWidth = 1.2;
          k.beginPath(); k.moveTo(x, A.Y(m - 1.96 * T.se)); k.lineTo(x, A.Y(m + 1.96 * T.se)); k.stroke();
          dot(k, x, A.Y(m), 4, cols[i], C.ink, 1);
        });
        label(k, i ? "A₂" : "A₁", A.X(2) + 10, A.Y(T.cm[i][2]), { base: "middle", size: 11, color: cols[i] });
      });
      label(k, "cell means ± 1.96 SE (10 per cell)", a.x + 4, a.y + 13, { size: 11 });
      label(k, "dashed: true means", a.x + 4, a.y + 29, { size: 11 });
      // Right: F statistics against their 5% points.
      const fmax = Math.max(8, ...T.rows.map(r => Math.min(r.F, 60))) * 1.1;
      const B = boxIn(b, 0, fmax, 0, 3, 46, 46, 12, 36);
      axes(k, B, { xs: [0, Math.round(fmax / 2), Math.round(fmax)], fx: String, xl: "F statistic", grid: false });
      T.rows.forEach((r, i) => {
        const y0 = B.Y(2.5 - i), h = Math.min(26, B.height / 5);
        k.fillStyle = r.p < 0.05 ? C.accent : alpha(C.muted, 0.6); k.fillRect(B.X(0), y0 - h / 2, B.X(Math.min(r.F, fmax)) - B.X(0), h);
        k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(r.crit), y0 - h / 2 - 3); k.lineTo(B.X(r.crit), y0 + h / 2 + 3); k.stroke(); k.setLineDash([]);
        label(k, r.n, B.left - 6, y0, { align: "right", base: "middle", size: 11, color: C.ink });
      });
      label(k, "F for each term; dashed = 5% point", b.x + 4, b.y + 13, { size: 11 });
      label(k, "orange: p < 0.05", b.x + 4, b.y + 29, { size: 11, color: C.accent });
      out.innerHTML = T.rows.map(r => `${r.n}: SS ${fmt(r.ss, 1)}, df ${r.df}, <b>F ${fmt(r.F, 2)}</b>, p ${pfmt(r.p)}`).join("; ") + `; error MS ${fmt(T.MSE, 2)} on 54 df. `
        + (Math.abs(S.ab) < 0.1 ? "No true interaction: the true lines are parallel." : "With an interaction, the effect of B depends on A, so report it at each level of A.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
