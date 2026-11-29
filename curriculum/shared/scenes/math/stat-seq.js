// Scenes for sequential testing (math/statistics/sequential-testing).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Normal-mixture boundary on the z scale (tau = 1): reject when |z_t| >= zb(t).
  const zb = (t, a) => Math.sqrt((1 + t) / t * (Math.log(1 + t) + 2 * Math.log(1 / a)));

  // ---------- peeking at a z-test versus an anytime-valid boundary ----------
  L.register("sqpeek", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 0, lt: 3, seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    function refresh() {
      const R = rng(60 + S.seed), T = Math.round(10 ** S.lt), P = 300, show = 24, pts = 160;
      const grid = []; for (let i = 0; i <= pts; i++) grid.push(Math.max(1, Math.round(10 ** (S.lt * i / pts))));
      let naive = 0, safe = 0, tn = [], ts = []; const paths = [];
      for (let p = 0; p < P; p++) {
        let s = 0, hitN = 0, hitS = 0, gi = 0; const pp = [];
        for (let t = 1; t <= T; t++) {
          s += S.mu + gauss(R); const z = s / Math.sqrt(t);
          if (!hitN && Math.abs(z) > 1.96) hitN = t;
          if (!hitS && Math.abs(z) >= zb(t, 0.05)) hitS = t;
          if (p < show) { while (gi < grid.length && grid[gi] === t) { pp.push([t, z]); gi++; } }
        }
        if (hitN) { naive++; tn.push(hitN); } if (hitS) { safe++; ts.push(hitS); }
        if (p < show) paths.push({ pp, hitN, hitS });
      }
      const med = a => a.length ? a.sort((u, v) => u - v)[Math.floor(a.length / 2)] : NaN;
      M = { T, paths, naive: naive / P, safe: safe / P, mN: med(tn), mS: med(ts) };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="lt"]').textContent = Math.round(10 ** S.lt).toLocaleString("en");
      const kk = `${S.mu}|${S.lt}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.62, wide: 0.44, narrow: 1.6 });
      // Left: z-statistic paths on a log time axis.
      const lx = t => Math.log10(t), zmax = Math.max(5, ...M.paths.flatMap(p => p.pp.map(q => Math.abs(q[1])))) * 1.02, zlim = Math.min(zmax, 12);
      const A = boxIn(a, 0, S.lt, -zlim, zlim, 34, 46, 22, 36);
      const xt = [0, 1, 2, 3, 4].filter(v => v <= S.lt + 1e-9);
      axes(k, A, { xs: xt, ys: [-4, -2, 0, 2, 4].filter(v => Math.abs(v) < zlim), fx: v => (10 ** v).toLocaleString("en"), fy: String, xl: narrow ? "observations t (log)" : "observations t (log scale)", grid: true });
      M.paths.forEach(p => path(k, A, p.pp.map(q => [lx(q[0]), Math.max(-zlim, Math.min(zlim, q[1]))]), alpha(p.hitS ? C.good : p.hitN ? C.bad : C.muted, 0.75), 1.1));
      [-1, 1].forEach(sg => {
        path(k, A, [[0, sg * 1.96], [S.lt, sg * 1.96]], C.bad, 1.8, [5, 3]);
        const bp = []; for (let i = 0; i <= 120; i++) { const t = 10 ** (S.lt * i / 120); bp.push([lx(t), sg * Math.min(zlim, zb(t, 0.05))]); }
        path(k, A, bp, C.accent, 2.4);
      });
      label(k, narrow ? "z-statistic paths" : `24 of 300 paths of the z-statistic, true μ = ${fmt(S.mu, 2)}`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "red: ±1.96; orange: anytime-valid" : "red dashed: ±1.96   orange: anytime-valid boundary (α = 0.05)", a.x + 4, a.y + 29, { size: 11 });
      // Right: rejection rates.
      const B = boxIn(b, 0, 2, 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [], ys: [0, 0.05, 0.5, 1], fx: String, fy: v => fmt(v, 2), grid: true });
      const w = (B.X(1) - B.X(0)) * 0.55;
      [[M.naive, C.bad, narrow ? "peeking" : "peek at 1.96"], [M.safe, C.accent, narrow ? "anytime" : "anytime-valid"]].forEach(([v, col, txt], i) => {
        const x0 = B.X(i + 0.5); k.fillStyle = col; k.fillRect(x0 - w / 2, B.Y(v), w, B.Y(0) - B.Y(v));
        label(k, fmt(v, 3), x0, B.Y(Math.max(v, 0.09)) - 6, { size: 11, align: "center" }); label(k, txt, x0, B.top + B.height + 15, { size: 11, align: "center" });
      });
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(0), B.Y(0.05)); k.lineTo(B.X(2), B.Y(0.05)); k.stroke(); k.setLineDash([]);
      label(k, S.mu === 0 ? "false-positive rate" : "rejection rate (power)", b.x + 4, b.y + 13, { size: 11 });
      label(k, "dashed: 0.05", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `Watching every observation up to ${M.T.toLocaleString("en")}, μ = ${fmt(S.mu, 2)}. Stopping at the first |z| > 1.96 rejects in <b>${fmt(100 * M.naive, 1)}%</b> of 300 runs; `
        + `the anytime-valid test (reject when the normal-mixture likelihood ratio reaches 20) in <b>${fmt(100 * M.safe, 1)}%</b>`
        + (M.safe > 0 && S.mu !== 0 ? `, with median stopping time ${M.mS}. ` : ". ")
        + (S.mu === 0 ? "There is no effect, so every rejection is a false positive: peeking's rate keeps growing with the horizon, the anytime-valid rate stays below 5%." : "With a real effect both reject eventually; the anytime-valid boundary waits for stronger evidence, but it can stop whenever that arrives.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Wald's SPRT ----------
  L.register("sqsprt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 0.5, al: 0.05, be: 0.05, seed: 1 };
    knobs(root, S, 2);
    const mu1 = 0.5;
    let key = "", M;
    function refresh() {
      const R = rng(30 + S.seed), lA = Math.log((1 - S.be) / S.al), lB = Math.log(S.be / (1 - S.al)), reps = 2000, show = 30, Ns = [];
      let rej = 0; const paths = [];
      for (let r = 0; r < reps; r++) {
        let l = 0, t = 0; const pp = [[0, 0]];
        while (t < 2000) { t++; l += mu1 * (S.mu + gauss(R)) - mu1 * mu1 / 2; if (r < show) pp.push([t, l]); if (l >= lA || l <= lB) break; }
        if (l >= lA) rej++; Ns.push(t); if (r < show) paths.push({ pp, up: l >= lA });
      }
      // Upper-tail normal quantile by bisection on a tail approximation.
      const za = x => {
        let lo = 0, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, t = 1 / (1 + 0.2316419 * m), d = 0.3989423 * Math.exp(-m * m / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); p > x ? lo = m : hi = m; } return (lo + hi) / 2; };
      const nfix = Math.ceil(((za(S.al) + za(S.be)) / mu1) ** 2);
      Ns.sort((u, v) => u - v);
      M = { lA, lB, paths, rej: rej / reps, mean: Ns.reduce((s, v) => s + v, 0) / reps, med: Ns[Math.floor(reps / 2)], q90: Ns[Math.floor(reps * 0.9)], Ns, nfix };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.mu}|${S.al}|${S.be}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      const tmax = Math.max(20, Math.min(200, M.q90 * 1.3)), lim = Math.max(M.lA, -M.lB) * 1.25;
      const A = boxIn(a, 0, tmax, -lim, lim, 34, 46, 12, 36);
      axes(k, A, { xs: [0, Math.round(tmax / 2), Math.round(tmax)], ys: [Math.round(M.lB), 0, Math.round(M.lA)], fx: String, fy: String, xl: "observations t", grid: true });
      M.paths.forEach(p => path(k, A, p.pp.filter(q => q[0] <= tmax).map(q => [q[0], Math.max(-lim, Math.min(lim, q[1]))]), alpha(p.up ? C.accent : C.data, 0.7), 1.2));
      path(k, A, [[0, M.lA], [tmax, M.lA]], C.accent, 2.2); path(k, A, [[0, M.lB], [tmax, M.lB]], C.data, 2.2);
      label(k, narrow ? "log-likelihood ratio paths" : `log-likelihood ratio for μ = 0.5 vs 0, true μ = ${fmt(S.mu, 2)}`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "top: reject H₀; bottom: accept" : `top line log A = ${fmt(M.lA, 2)}: reject H₀; bottom log B = ${fmt(M.lB, 2)}: accept`, a.x + 4, a.y + 29, { size: 11 });
      // Right: distribution of the sample size.
      const nb = 30, top = Math.max(M.nfix * 2.2, M.q90 * 1.2), bw = top / nb, h = new Array(nb).fill(0);
      M.Ns.forEach(n => { h[Math.min(nb - 1, Math.floor(n / bw))]++; });
      const hm = Math.max(...h) * 1.15, B = boxIn(b, 0, top, 0, hm, 34, 46, 12, 36);
      axes(k, B, { xs: [0, M.nfix, Math.round(top)], ys: [], fx: String, fy: String, xl: "sample size", grid: true });
      h.forEach((c, i) => { if (c) { k.fillStyle = alpha(C.muted, 0.6); k.fillRect(B.X(i * bw) + 0.5, B.Y(c), B.X(bw) - B.X(0) - 1, B.Y(0) - B.Y(c)); } });
      k.strokeStyle = C.bad; k.lineWidth = 2.4; k.beginPath(); k.moveTo(B.X(M.nfix), B.top); k.lineTo(B.X(M.nfix), B.top + B.height); k.stroke();
      k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath(); k.moveTo(B.X(M.mean), B.top); k.lineTo(B.X(M.mean), B.top + B.height); k.stroke();
      label(k, narrow ? "SPRT sample sizes (2,000 runs)" : "SPRT sample sizes over 2,000 runs", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "orange: mean; red: fixed n" : "orange: SPRT mean; red: fixed-sample n", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `α = ${fmt(S.al, 2)}, β = ${fmt(S.be, 2)}, true μ = ${fmt(S.mu, 2)}. The SPRT rejects H₀ in <b>${fmt(100 * M.rej, 1)}%</b> of runs, with mean sample size <b>${fmt(M.mean, 1)}</b> (median ${M.med}, 90th percentile ${M.q90}); `
        + `the fixed-sample test with the same α and β needs ${M.nfix}. `
        + (Math.abs(S.mu) < 1e-9 ? "This is the type I error rate, below α." : Math.abs(S.mu - 0.5) < 1e-9 ? "This is the power, about 1 − β." : S.mu > 0.1 && S.mu < 0.4 ? "Between the two hypotheses the walk drifts slowly, and the SPRT takes longest." : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
