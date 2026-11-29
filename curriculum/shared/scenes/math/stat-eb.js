// Scenes for empirical Bayes (math/statistics/empirical-bayes).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path, dot } = L;
  const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

  // ---------- shrinkage: batters or simulated means ----------
  L.register("ebshrink", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const hits = [18, 17, 16, 15, 14, 14, 13, 12, 11, 11, 10, 10, 10, 10, 10, 9, 8, 7];
    const truthB = [.346, .298, .276, .222, .273, .270, .263, .210, .269, .230, .264, .256, .303, .264, .226, .286, .316, .200];
    const S = { c: 1, data: "batters", tau: 0.02, seed: 1 };
    const show = knobs(root, S, 2);
    let D = null, key = "";
    function make() {
      if (S.data === "batters") { const x = hits.map(h => h / 45); return { x, t: truthB, s2: 0.2654 * 0.7346 / 45 }; }
      const R = rng(70 + S.seed), s2 = 0.2654 * 0.7346 / 45, t = [], x = [];
      for (let i = 0; i < 18; i++) { const th = 0.265 + S.tau * gauss(R); t.push(th); x.push(th + Math.sqrt(s2) * gauss(R)); }
      return { x, t, s2 };
    }
    const err = (D, c) => { const m = D.x.reduce((s, v) => s + v, 0) / D.x.length; return D.x.reduce((s, v, i) => s + (m + c * (v - m) - D.t[i]) ** 2, 0); };
    function jsc(D) { const k = D.x.length, m = D.x.reduce((s, v) => s + v, 0) / k, Ss = D.x.reduce((s, v) => s + (v - m) ** 2, 0); return Math.max(0, 1 - (k - 3) * D.s2 / Ss); }
    wire(root, S, { js: () => { S.c = +jsc(D).toFixed(2); show(); }, mle: () => { S.c = 1; show(); }, resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.data}|${S.tau}|${S.seed}`; if (kk !== key) { key = kk; D = make(); }
      const tauEl = root.querySelector('[data-k="tau"]'); if (tauEl) tauEl.closest("label").style.opacity = S.data === "batters" ? 0.45 : 1;
      const k = D.x.length, m = D.x.reduce((s, v) => s + v, 0) / k, est = D.x.map(v => m + S.c * (v - m)), cJS = jsc(D);
      const { k: ctx, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.55 });
      // Left: three number lines, observed, shrunk, truth.
      const lo = Math.min(...D.x, ...D.t) - 0.01, hi = Math.max(...D.x, ...D.t) + 0.01;
      const A = boxIn(a, lo, hi, 0, 3, 74, 34, 14, 30);
      const rows = [[2.6, "observed"], [1.5, "estimate"], [0.4, "truth"]];
      rows.forEach(([y, t]) => { ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.left, A.Y(y)); ctx.lineTo(A.left + A.width, A.Y(y)); ctx.stroke(); label(ctx, t, A.left - 8, A.Y(y), { align: "right", base: "middle", size: 11 }); });
      for (let i = 0; i < k; i++) {
        ctx.strokeStyle = alpha(C.data, 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.X(D.x[i]), A.Y(2.6)); ctx.lineTo(A.X(est[i]), A.Y(1.5)); ctx.stroke();
        ctx.strokeStyle = alpha(C.accent, 0.35); ctx.beginPath(); ctx.moveTo(A.X(est[i]), A.Y(1.5)); ctx.lineTo(A.X(D.t[i]), A.Y(0.4)); ctx.stroke();
      }
      D.x.forEach(v => dot(ctx, A.X(v), A.Y(2.6), 3.5, alpha(C.data, 0.6), C.data, 1));
      est.forEach(v => dot(ctx, A.X(v), A.Y(1.5), 3.5, alpha(C.accent, 0.7), C.accent, 1));
      D.t.forEach(v => dot(ctx, A.X(v), A.Y(0.4), 3.5, alpha(C.ink, 0.5), C.ink, 1));
      [lo + 0.01, m, hi - 0.01].forEach(v => label(ctx, fmt(v, 3), A.X(v), A.top + A.height + 16, { align: "center", size: 11 }));
      label(ctx, S.data === "batters" ? "18 batting averages, 1970" : "18 simulated means", a.x + 4, a.y + 13, { size: 11 });
      // Right: total squared error as a function of the shrinkage factor.
      const errs = []; for (let c = 0; c <= 1.0001; c += 0.01) errs.push([c, err(D, c)]);
      const emax = Math.max(...errs.map(e => e[1])) * 1.1;
      const B = boxIn(b, 0, 1, 0, emax, 44, 34, 12, 36);
      axes(ctx, B, { xs: [0, 0.5, 1], ys: [0, emax / 2.2], fx: v => fmt(v, 1), fy: v => fmt(v, 3), xl: "fraction kept, c", grid: true });
      path(ctx, B, errs, C.ink, 2.2);
      [[1, C.data, "MLE"], [cJS, C.good, "J–S"]].forEach(([c, col, t]) => { const e = err(D, c); dot(ctx, B.X(c), B.Y(e), 4.5, col, C.ink, 1); label(ctx, t, B.X(c) + (c > 0.8 ? -6 : 6), B.Y(e) - 8, { size: 11, color: col, align: c > 0.8 ? "right" : "left" }); });
      dot(ctx, B.X(S.c), B.Y(err(D, S.c)), 6, alpha(C.accent, 0.7), C.accent, 1.5);
      label(ctx, "total squared error", b.x + 4, b.y + 13, { size: 11 });
      out.innerHTML = `Each estimate keeps a fraction c = <b>${fmt(S.c, 2)}</b> of its distance from the mean ${fmt(m, 3)}. Total squared error <b>${fmt(err(D, S.c), 4)}</b>; MLE (c = 1) ${fmt(err(D, 1), 4)}; James–Stein (c = ${fmt(cJS, 2)}) ${fmt(err(D, cJS), 4)}. `
        + (S.data === "batters" ? "James–Stein picks its c from the data alone, without seeing the rest of the season." : S.tau > 0.06 ? "With true values this spread out, the data say shrink little, and James–Stein nearly matches the MLE." : "The truth is tightly clustered relative to the noise: strong shrinkage wins.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Tweedie's formula on a two-groups model ----------
  L.register("ebtweedie", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p1: 0.1, mu1: 3, seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    const N = 5000, s2 = Math.SQRT2;
    let D = null, key = "";
    const f = x => (1 - S.p1) * npdf(x, 0, 1) + S.p1 * npdf(x, S.mu1, s2);
    const fp = x => (1 - S.p1) * -x * npdf(x, 0, 1) + S.p1 * -(x - S.mu1) / 2 * npdf(x, S.mu1, s2);
    const tw = x => x + fp(x) / f(x), fdr = x => (1 - S.p1) * npdf(x, 0, 1) / f(x);
    function make() {
      const R = rng(300 + S.seed), x = [], t = [];
      for (let i = 0; i < N; i++) { const th = R() < S.p1 ? S.mu1 + gauss(R) : 0; t.push(th); x.push(th + gauss(R)); }
      return { x, t };
    }
    function draw() {
      const kk = `${S.p1}|${S.mu1}|${S.seed}`; if (kk !== key) { key = kk; D = make(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      const x0 = -4, x1 = Math.max(7, S.mu1 + 4);
      // Left: histogram of x with the marginal density and its null part.
      const bw = 0.25, nb = Math.ceil((x1 - x0) / bw), h = new Array(nb).fill(0);
      D.x.forEach(v => { const j = Math.floor((v - x0) / bw); if (j >= 0 && j < nb) h[j]++; });
      const ymax = 0.45;
      const A = boxIn(a, x0, x1, 0, ymax, 36, 46, 10, 36);
      axes(k, A, { xs: [-4, -2, 0, 2, 4, 6].filter(v => v <= x1), ys: [0, 0.2, 0.4], fx: String, fy: v => fmt(v, 1), xl: "observed x", grid: true });
      h.forEach((c, j) => { const d = c / (N * bw); k.fillStyle = alpha(C.data, 0.35); k.fillRect(A.X(x0 + j * bw) + 0.5, A.Y(Math.min(d, ymax)), A.X(x0 + bw) - A.X(x0) - 1, A.Y(0) - A.Y(Math.min(d, ymax))); });
      curve(k, A, f, x0, x1, C.ink, 2);
      curve(k, A, x => (1 - S.p1) * npdf(x, 0, 1), x0, x1, C.muted, 1.6, { dash: [5, 4] });
      label(k, "— marginal f(x)", a.x + 4, a.y + 13, { size: 11, color: C.ink });
      label(k, "- - null part π₀φ(x)", a.x + 4, a.y + 28, { size: 11, color: C.muted });
      // Right: E[θ | x] by Tweedie, the identity, and the top 20 cases.
      const B = boxIn(b, x0, x1, -1.5, x1, 36, 46, 10, 36);
      axes(k, B, { xs: [-4, -2, 0, 2, 4, 6].filter(v => v <= x1), ys: [0, 2, 4, 6].filter(v => v <= x1), fx: String, fy: String, xl: "observed x", grid: true });
      path(k, B, [[x0, x0], [x1, x1]], C.muted, 1.2, [4, 4]);
      const idx = D.x.map((v, i) => i).sort((p, q) => D.x[q] - D.x[p]).slice(0, 20);
      idx.forEach(i => dot(k, B.X(Math.min(D.x[i], x1)), B.Y(Math.max(-1.5, D.t[i])), 3.5, alpha(C.bad, 0.55), C.bad, 1));
      curve(k, B, tw, x0, x1, C.accent, 2.6);
      label(k, "— Tweedie E[θ | x]", b.x + 4, b.y + 13, { size: 11, color: C.accent });
      label(k, "● true θ of the top 20", b.x + 4, b.y + 28, { size: 11, color: C.bad });
      const mx = idx.reduce((s, i) => s + D.x[i], 0) / 20, mt = idx.reduce((s, i) => s + D.t[i], 0) / 20, mw = idx.reduce((s, i) => s + tw(D.x[i]), 0) / 20;
      out.innerHTML = `Top 20 of ${N} by x: average x <b>${fmt(mx, 2)}</b>, average true θ <b>${fmt(mt, 2)}</b>, Tweedie's estimate <b>${fmt(mw, 2)}</b>. `
        + `E[θ | x = 2] = ${fmt(tw(2), 2)}; local fdr(2) = ${fmt(fdr(2), 2)}, fdr(3) = ${fmt(fdr(3), 2)}. The dashed line is "believe x"; Tweedie bends it down where nulls dominate and back towards it where only real effects reach.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
