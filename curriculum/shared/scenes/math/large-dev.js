// Scene for the large-deviations tour (math/probability/large-deviations): the exact exponential rate of coin
// tails against Cramér's I(a), tilting a die (with the Legendre picture), and importance sampling by tilting.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const LG = (() => { const t = [0]; for (let i = 1; i <= 1001; i++) t.push(t[i - 1] + Math.log(i)); return t; })();
  const lch = (n, k) => LG[n] - LG[k] - LG[n - k];
  const lse = a => { const m = Math.max(...a); return m + Math.log(a.reduce((s, v) => s + Math.exp(v - m), 0)); };
  const kl = (a, p) => (a <= 0 ? Math.log(1 / (1 - p)) : a >= 1 ? Math.log(1 / p) : a * Math.log(a / p) + (1 - a) * Math.log((1 - a) / (1 - p)));
  // log of the upper normal tail, accurate in the far tail (continued fraction) and near the centre.
  const logQ = z => {
    if (z < 3) { const x = z / Math.SQRT2, t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); const e = x >= 0 ? y : 2 - y; return Math.log(e / 2); }
    let f = z; for (let k = 40; k >= 1; k--) f = z + k / f;
    return -z * z / 2 - 0.5 * Math.log(2 * Math.PI) - Math.log(f);
  };
  const NS = (() => { const a = []; for (let i = 0; i <= 50; i++) { const n = Math.round(10 ** (1 + 2 * i / 50)); if (!a.includes(n)) a.push(n); } return a; })();
  const FACES = [1, 2, 3, 4, 5, 6];
  const tiltDie = l => { const w = FACES.map(k => Math.exp(l * k)), s = w.reduce((p, q) => p + q, 0); return w.map(v => v / s); };
  const dieLam = l => Math.log(FACES.reduce((s, k) => s + Math.exp(l * k), 0) / 6);
  const solveDie = a => { let lo = -8, hi = 8; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, q = tiltDie(m); if (q.reduce((s, v, i) => s + v * (i + 1), 0) < a) lo = m; else hi = m; } return (lo + hi) / 2; };
  const NIS = 100, KIS = 60, PTRUE = Math.exp(lse(Array.from({ length: NIS - KIS + 1 }, (_, i) => lch(NIS, KIS + i) - NIS * Math.LN2)));
  const relVar = q => Math.exp(lse(Array.from({ length: NIS - KIS + 1 }, (_, i) => { const j = KIS + i; return lch(NIS, j) + j * Math.log(0.25 / q) + (NIS - j) * Math.log(0.25 / (1 - q)); })) - 2 * Math.log(PTRUE)) - 1;

  L.register("ldplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "cramer", u: 0.35 };
    let seed = 3, isKey = "", isRuns = null;
    const R = 20000;
    function runs(q) {
      const key = `${q.toFixed(3)},${seed}`; if (key === isKey) return isRuns;
      const g = rng(seed * 977 + 1), h = rng(seed * 131 + Math.round(q * 1000)), nv = [], tv = [];
      let sn = 0, st = 0;
      for (let r = 1; r <= R; r++) {
        let a = 0, b = 0; for (let i = 0; i < NIS; i++) { if (g() < 0.5) a++; if (h() < q) b++; }
        sn += a >= KIS ? 1 : 0;
        st += b >= KIS ? Math.exp(b * Math.log(0.5 / q) + (NIS - b) * Math.log(0.5 / (1 - q))) : 0;
        if (r % 20 === 0 || r < 20) { nv.push([Math.log10(r), sn / r]); tv.push([Math.log10(r), st / r]); }
      }
      isKey = key; return (isRuns = { nv, tv });
    }
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; isKey = ""; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.6 });
      if (S.mode === "cramer") {
        const av = 0.52 + 0.43 * S.u, I = kl(av, 0.5); if (ou) ou.textContent = `a = ${fmt(av, 2)}`;
        const ex = [], cl = [];
        for (const n of NS) {
          const kk = Math.ceil(n * av - 1e-9); if (kk > n) continue;
          const lt = lse(Array.from({ length: n - kk + 1 }, (_, i) => lch(n, kk + i))) - n * Math.LN2;
          ex.push([Math.log10(n), -lt / n]);
          cl.push([Math.log10(n), -logQ((kk - n / 2) / Math.sqrt(n / 4)) / n]);
        }
        const ymax = Math.max(I * 1.6, ...ex.map(p => p[1]).slice(0, 6), 0.02);
        const A = boxIn(a, 1, 3, 0, ymax, 44, 18, 12, 38);
        axes(k, A, { xs: [1, 2, 3], ys: [0, +(ymax / 2).toPrecision(2), +(ymax).toPrecision(2)], fx: v => String(10 ** v), fy: v => fmt(v, ymax < 0.1 ? 3 : 2), xl: "number of flips n (log scale)", grid: true });
        curve(k, A, () => I, 1, 3, C.ink, 2, { dash: [5, 4] });
        path(k, A, cl, C.data, 2); path(k, A, ex, C.accent, 2.6);
        label(k, `−(1/n) log P(at least ${fmt(100 * av, 0)}% heads): exact (orange), CLT (blue)`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        label(k, `I(a) = ${fmt(I, 4)}`, A.left + A.width - 4, A.Y(I) - 6, { align: "right", size: 11, color: C.ink });
        // Right: the rate function against the Gaussian approximation.
        const B = boxIn(b, 0, 1, 0, 0.75, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.35, 0.7], fx: v => fmt(v, 1), fy: v => fmt(v, 2), xl: "fraction of heads a", grid: true });
        curve(k, B, x => 2 * (x - 0.5) ** 2, 0, 1, C.data, 2, { dash: [5, 4] });
        curve(k, B, x => kl(Math.min(Math.max(x, 1e-9), 1 - 1e-9), 0.5), 0.0005, 0.9995, C.accent, 2.6);
        L.dot(k, B.X(av), B.Y(I), 6, C.accent, C.panel, 2);
        label(k, "I(a) = KL(a ‖ ½) (orange) · CLT's (a − ½)²/2σ² (dashed)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const e1 = ex[ex.length - 1][1], c1 = cl[cl.length - 1][1];
        out.innerHTML = `I(${fmt(av, 2)}) = KL(${fmt(av, 2)} ‖ 0.5) = <b>${fmt(I, 4)}</b>. The exact −(1/n) log P falls towards it, reaching ${fmt(e1, 4)} at n = 1000; the polynomial prefactor fades like (log n)/2n. `
          + `The CLT's version tends to the quadratic ${fmt(2 * (av - 0.5) ** 2, 4)} instead, so at n = 1000 it is off by a factor of about <b>${(Math.exp(1000 * Math.abs(e1 - c1))).toPrecision(2)}</b>${av > 0.7 ? ", and that factor grows exponentially with n" : ""}.`;
      } else if (S.mode === "tilt") {
        const av = 1.3 + 4.4 * S.u, lam = solveDie(av), q = tiltDie(lam), I = lam * av - dieLam(lam); if (ou) ou.textContent = `mean ${fmt(av, 2)}`;
        const A = boxIn(a, 0.4, 6.6, 0, 0.62, 34, 18, 12, 38), w = 0.36 * (A.X(1) - A.X(0));
        axes(k, A, { xs: FACES, ys: [0, 0.2, 0.4, 0.6], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "face", grid: true });
        FACES.forEach((f, i) => {
          k.fillStyle = alpha(C.muted, 0.45); k.fillRect(A.X(f) - w - 1, A.Y(1 / 6), w, A.Y(0) - A.Y(1 / 6));
          k.fillStyle = alpha(C.accent, 0.75); k.fillRect(A.X(f) + 1, A.Y(q[i]), w, A.Y(0) - A.Y(q[i]));
          label(k, fmt(q[i], 3), A.X(f) + 1 + w / 2, A.Y(q[i]) - 5, { align: "center", size: 9, color: C.accent });
        });
        label(k, `fair die (grey) and the tilted die q_k ∝ e^(${fmt(lam, 3)}k) (orange)`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: Λ(λ) with the tangent of slope a; its intercept is −I(a).
        const B = boxIn(b, -1.6, 1.6, -2.5, 4.5, 34, 18, 12, 38);
        axes(k, B, { xs: [-1.5, 0, 1.5], ys: [-2, 0, 2, 4], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "λ", grid: true });
        curve(k, B, dieLam, -1.6, 1.6, C.data, 2.6);
        curve(k, B, x => dieLam(lam) + av * (x - lam), -1.6, 1.6, C.accent, 1.8);
        L.dot(k, B.X(lam), B.Y(dieLam(lam)), 5, C.accent, C.panel, 2);
        L.dot(k, B.X(0), B.Y(-I), 5, C.ink, C.panel, 2);
        label(k, `−I(a) = ${fmt(-I, 3)}`, B.X(0) + 8, B.Y(-I) + 4, { base: "middle", size: 11, color: C.ink });
        label(k, "Λ(λ) = log E e^(λX) (blue) · tangent of slope a (orange)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `To make an average of ${fmt(av, 2)} typical, tilt the die by e<sup>λk</sup> with λ* = <b>${fmt(lam, 3)}</b>. Conditioned on a long run averaging ${fmt(av, 2)}, the faces appear with these tilted frequencies. `
          + `The cost is I(a) = KL(q ‖ uniform) = <b>${fmt(I, 4)}</b> per roll: the tangent to Λ with slope a meets the axis at −I(a), which is the Legendre transform.`;
      } else {
        const q = 0.5 + 0.3 * S.u, W = runs(q), rv = relVar(q); if (ou) ou.textContent = `q = ${fmt(q, 2)}`;
        const ally = [...W.nv, ...W.tv].filter(p => p[0] > 2).map(p => p[1]);
        const ymax = Math.min(0.12, Math.max(0.06, ...ally) * 1.1);
        const A = boxIn(a, 1, Math.log10(R), 0, ymax, 44, 18, 12, 38);
        axes(k, A, { xs: [1, 2, 3, 4], ys: [0, +PTRUE.toFixed(4), +(ymax).toFixed(2)], fx: v => String(10 ** v), fy: v => fmt(v, v && v < 0.05 ? 4 : 2), xl: "samples (log scale)", grid: true });
        curve(k, A, () => PTRUE, 1, Math.log10(R), C.ink, 1.8, { dash: [5, 4] });
        path(k, A, W.nv.map(([x, y]) => [x, Math.min(y, ymax)]), alpha(C.muted, 0.95), 1.8);
        path(k, A, W.tv.map(([x, y]) => [x, Math.min(y, ymax)]), C.accent, 2.4);
        label(k, "running estimates of P(S₁₀₀ ≥ 60): fair coin (grey), tilted (orange)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0.5, 0.8, 0, 5, 34, 18, 12, 38);
        axes(k, B, { xs: [0.5, 0.6, 0.7, 0.8], ys: [0, 1, 2, 3, 4, 5], fx: v => fmt(v, 1), fy: v => (v === 0 ? "1" : `10^${v}`), xl: "tilt q (bias of the sampling coin)", grid: true });
        curve(k, B, x => Math.log10(relVar(x)), 0.5, 0.8, C.accent, 2.4, { n: 120 });
        L.dot(k, B.X(q), B.Y(Math.log10(rv)), 6, C.accent, C.panel, 2);
        label(k, "relative variance per sample (log scale)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const est = W.tv[W.tv.length - 1][1], nai = W.nv[W.nv.length - 1][1];
        out.innerHTML = `P(S<sub>100</sub> ≥ 60) = ${fmt(PTRUE, 5)}. Flip a coin with bias ${fmt(q, 2)} and weight each hit by the likelihood ratio: after ${R.toLocaleString()} samples the estimate is <b>${fmt(est, 5)}</b> (fair coin: ${fmt(nai, 5)}). `
          + `The relative variance per sample is <b>${rv < 100 ? fmt(rv, 2) : Math.round(rv).toLocaleString()}</b> against 34.2 for the fair coin. It is smallest near the Cramér tilt q = 0.6${q > 0.7 ? "; overshooting puts most samples deep in the event, where the weights are tiny, so the few near 60 dominate" : ""}.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
