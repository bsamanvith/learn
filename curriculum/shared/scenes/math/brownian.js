// Scene for the Brownian-motion tour (math/probability/brownian-motion): a scaled random walk turning
// into Brownian motion, the self-similar zoom, and quadratic against total variation.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path } = L;
  const LOG2N = 16, N = 1 << LOG2N;
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  // log of the binomial coefficient via lgamma (Stirling series), good to ~1e-10 for the sizes used.
  const lgam = x => { if (x < 7) { let p = 1; while (x < 7) { p *= x; x++; } return lgam(x) - Math.log(p); } const z = 1 / (x * x); return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + (1 / 12 - z * (1 / 360 - z / 1260)) / x; };

  L.register("bmpath", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "walk", u: 0.5 };
    let W, walk, seed = 7;
    function fresh() {
      const g = rng(seed++ * 7919 + 13), s = Math.sqrt(1 / N);
      W = new Float64Array(N + 1);
      for (let i = 1; i <= N; i++) W[i] = W[i - 1] + s * gauss(g);
      walk = new Int8Array(4096); for (let i = 0; i < 4096; i++) walk[i] = g() < 0.5 ? -1 : 1;
    }
    fresh();
    knobs(root, S, 2);
    wire(root, S, { fresh });
    const pathOf = (B, i0, i1, sx, sy, oy, step, color, lw) => {
      const pts = []; for (let i = i0; i <= i1; i += step) pts.push([(i - i0) / N * sx, (W[i] - oy) * sy]);
      path(k_, B, pts, color, lw);
    };
    let k_;
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.6 });
      k_ = k;
      if (S.mode === "walk") {
        const n = Math.round(2 ** (2 + 10 * S.u)); if (ou) ou.textContent = `n = ${n}`;
        const A = boxIn(a, 0, 1, -2.6, 2.6, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-2, -1, 0, 1, 2], fx: v => fmt(v, 2), fy: v => fmt(v, 0), xl: "time t", grid: true });
        const pts = [[0, 0]]; let s = 0;
        for (let i = 0; i < n; i++) { s += walk[i]; pts.push([(i + 1) / n, s / Math.sqrt(n)]); }
        path(k, A, pts, C.accent, n > 400 ? 1.2 : 1.8);
        if (n <= 64) for (const [x, y] of pts) L.dot(k, A.X(x), A.Y(y), 2.6, C.accent, C.accent, 1);
        label(k, `S⌊nt⌋ / √n with n = ${n} coin flips`, A.left + 6, A.top - 4, { size: 11, color: C.muted });
        // Right: exact law of S_n / sqrt(n) against N(0, 1).
        const B = boxIn(b, -3.5, 3.5, 0, 0.5, 30, 18, 12, 38);
        axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [], fx: v => fmt(v, 0), xl: "value at t = 1" });
        const w = 2 / Math.sqrt(n), lc = lgam(n + 1);
        k.fillStyle = alpha(C.accent, 0.45);
        for (let j = 0; j <= n; j++) {
          const x = (2 * j - n) / Math.sqrt(n); if (Math.abs(x) > 3.5) continue;
          const pm = Math.exp(lc - lgam(j + 1) - lgam(n - j + 1) - n * Math.LN2), h = pm / w;
          const bw = Math.max(1, B.X(w) - B.X(0) - (n < 200 ? 1 : 0));
          k.fillRect(B.X(x) - bw / 2, B.Y(h), bw, B.Y(0) - B.Y(h));
        }
        curve(k, B, npdf, -3.5, 3.5, C.ink, 2);
        label(k, "bars: exact law · line: N(0, 1)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `A walk of <b>${n}</b> fair ±1 steps, squeezed into time [0, 1] and shrunk by √n. Each piece of the path has mean 0 and variance equal to its length, and the endpoint's law (bars) approaches N(0, 1) by the CLT. `
          + `Donsker's theorem says the whole path converges in law to Brownian motion, not just its endpoint.`;
      } else if (S.mode === "zoom") {
        const z = Math.round(2 ** (8 * S.u)), len = N / z; if (ou) ou.textContent = `×${z}`;
        let lo = Infinity, hi = -Infinity; for (let i = 0; i <= N; i += 16) { lo = Math.min(lo, W[i]); hi = Math.max(hi, W[i]); }
        const pad = 0.1 * (hi - lo);
        const A = boxIn(a, 0, 1, lo - pad, hi + pad, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 0.5, 1], ys: [], fx: v => fmt(v, 1), xl: "time t" });
        pathOf(A, 0, N, 1, 1, 0, 16, C.accent, 1.2);
        let wl = Infinity, wh = -Infinity; for (let i = 0; i <= len; i++) { wl = Math.min(wl, W[i]); wh = Math.max(wh, W[i]); }
        k.strokeStyle = C.ink; k.lineWidth = 1.4; k.strokeRect(A.X(0), A.Y(wh), Math.max(2, A.X(1 / z) - A.X(0)), Math.max(2, A.Y(wl) - A.Y(wh)));
        label(k, "the whole path on [0, 1]", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        // Right: the window [0, 1/z], stretched by z in time and √z in space.
        const sc = Math.sqrt(z);
        const span = Math.max(Math.abs(wl), Math.abs(wh)) * sc * 1.15 || 1;
        const B2 = boxIn(b, 0, 1, -span, span, 30, 18, 24, 38);
        axes(k, B2, { xs: [0, 0.5, 1], ys: [], fx: v => fmt(v / z, z > 8 ? 3 : 2), xl: "time t" });
        const step = Math.max(1, Math.floor(len / 1500));
        const pts = []; for (let i = 0; i <= len; i += step) pts.push([i / len, W[i] * sc]);
        path(k, B2, pts, C.accent, 1.2);
        k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B2.left, B2.Y(0)); k.lineTo(B2.left + B2.width, B2.Y(0)); k.stroke(); k.setLineDash([]);
        label(k, `first 1/${z} of the path, height × √${z} = ${fmt(sc, 1)}`, B2.left + 4, B2.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Zoom ×<b>${z}</b> in time and ×<b>${fmt(sc, 1)}</b> in height: the piece looks like a whole new Brownian path, because √c·W(t/c) is again a Brownian motion. `
          + `Under any zoom the path never straightens into a line, which is why it is nowhere differentiable. (The picture has ${N.toLocaleString()} points, so at this zoom it shows ${len.toLocaleString()} of them.)`;
      } else {
        const kk = Math.round(2 + 12 * S.u), m = 1 << kk, st = N / m; if (ou) ou.textContent = `2^${kk} pieces`;
        let lo = Infinity, hi = -Infinity; for (let i = 0; i <= N; i += 16) { lo = Math.min(lo, W[i]); hi = Math.max(hi, W[i]); }
        const A2 = boxIn(a, 0, 1, lo - 0.1 * (hi - lo), hi + 0.1 * (hi - lo), 36, 18, 12, 38);
        axes(k, A2, { xs: [0, 0.5, 1], ys: [], fx: v => fmt(v, 1), xl: "time t" });
        pathOf(A2, 0, N, 1, 1, 0, 16, alpha(C.muted, 0.6), 1);
        const pts = []; for (let i = 0; i <= m; i++) pts.push([i / m, W[i * st]]);
        path(k, A2, pts, C.accent, 1.8);
        if (m <= 64) for (const [x, y] of pts) L.dot(k, A2.X(x), A2.Y(y), 2.6, C.accent, C.accent, 1);
        label(k, `chords over ${m} equal pieces`, A2.left + 6, A2.top - 4, { size: 11, color: C.muted });
        // Right: log2 of the two sums against the refinement level.
        const qv = [], tv = [];
        for (let j = 1; j <= LOG2N; j++) { const mm = 1 << j, s2 = N / mm; let q = 0, t = 0; for (let i = 0; i < mm; i++) { const d = W[(i + 1) * s2] - W[i * s2]; q += d * d; t += Math.abs(d); } qv.push([j, Math.log2(q)]); tv.push([j, Math.log2(t)]); }
        const B = boxIn(b, 0.5, LOG2N + 0.5, -2, 8, 30, 18, 12, 38);
        axes(k, B, { xs: [2, 4, 6, 8, 10, 12, 14, 16], ys: [-2, 0, 2, 4, 6, 8], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "log₂ of number of pieces", grid: true });
        curve(k, B, j => 0.5 * j + Math.log2(Math.sqrt(2 / Math.PI)), 0.5, LOG2N + 0.5, alpha(C.data, 0.6), 1.2, { dash: [5, 4] });
        path(k, B, tv, C.data, 2); path(k, B, qv, C.accent, 2);
        L.dot(k, B.X(kk), B.Y(tv[kk - 1][1]), 5, C.data, C.panel, 2);
        L.dot(k, B.X(kk), B.Y(qv[kk - 1][1]), 5, C.accent, C.panel, 2);
        label(k, "log₂ Σ|ΔW| (blue) · log₂ Σ(ΔW)² (orange)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const q = 2 ** qv[kk - 1][1], t = 2 ** tv[kk - 1][1];
        out.innerHTML = `With <b>${m}</b> pieces: Σ(ΔW)² = <b>${fmt(q, 3)}</b> and Σ|ΔW| = <b>${fmt(t, 1)}</b>. `
          + `Each increment is about 1/√${m} in size, so the squares add to about ${m} × 1/${m} = 1 while the absolute values add to about √(2·${m}/π) = ${fmt(Math.sqrt(2 * m / Math.PI), 1)} (dashed). `
          + `The path has infinite length but finite quadratic variation t: that is the rule (dW)² = dt behind Itô calculus.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
