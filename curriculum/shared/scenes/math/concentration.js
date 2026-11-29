// Scenes for concentration inequalities (math/probability/concentration).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path } = L;

  // log Γ by Lanczos (g = 7), for exact binomial tails.
  const LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z);
    z -= 1; let x = LC[0]; for (let i = 1; i < 9; i++) x += LC[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
  const normSf = z => 0.5 * erfc(z / Math.SQRT2);

  // ---------- one tail, five bounds ----------
  L.register("concbounds", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { logn: 3, p: 0.5, t: 0.05 };
    knobs(root, S, 2);
    const nOut = root.querySelector("[data-out=n]");
    wire(root, S);
    // P(X̄ − p ≥ t) for X̄ the mean of n Bernoulli(p), summing the pmf in log space.
    function exact(n, p, t) {
      const k0 = Math.ceil(n * (p + t) - 1e-9); if (k0 > n) return 0; if (k0 <= 0) return 1;
      const lp = Math.log(p), lq = Math.log(1 - p), base = lgamma(n + 1);
      let m = -Infinity; const terms = [];
      for (let k = k0; k <= n; k++) { const v = base - lgamma(k + 1) - lgamma(n - k + 1) + k * lp + (n - k) * lq; terms.push(v); if (v > m) m = v; if (v < m - 50) break; }
      return Math.exp(m) * terms.reduce((s, v) => s + Math.exp(v - m), 0);
    }
    const kl = (q, p) => (q >= 1 ? -Math.log(p) : q * Math.log(q / p) + (1 - q) * Math.log((1 - q) / (1 - p)));
    function bounds(n, p, t) {
      const s2 = p * (1 - p);
      return {
        exact: exact(n, p, t),
        cheb: Math.min(1, s2 / (n * t * t)),
        hoeff: Math.exp(-2 * n * t * t),
        bern: Math.exp(-n * t * t / (2 * s2 + 2 * t / 3)),
        chern: p + t > 1 ? 0 : Math.exp(-n * kl(p + t, p)),
        clt: normSf(t * Math.sqrt(n / s2)),
      };
    }
    const LINES = [
      ["cheb", "Chebyshev σ²/(nt²)", () => C.muted, [2, 4]],
      ["hoeff", "Hoeffding e^(−2nt²)", () => C.data, null],
      ["bern", "Bernstein", () => C.class1 || C.good, null],
      ["chern", "Chernoff e^(−n·KL)", () => C.accent, null],
      ["clt", "CLT (approximation)", () => C.ink, [6, 4]],
    ];
    function draw() {
      const n = Math.round(10 ** S.logn), p = S.p; if (nOut) nOut.textContent = n;
      const { k, a, b } = panes(cv, { frac: 0.66, wide: 0.46, narrow: 1.2 });
      const tmax = Math.min(1 - p, Math.max(0.06, 4.5 * Math.sqrt(p * (1 - p) / n) + 0.02));
      const A = boxIn(a, 0, tmax, -12, 0, 46, 14, 10, 36);
      axes(k, A, { xs: [0, tmax / 2, tmax].map(v => +fmt(v, 3)), ys: [0, -3, -6, -9, -12], fx: v => fmt(v, 3), fy: v => (v ? "1e" + v : "1"), xl: "t", grid: true });
      const lg = v => Math.max(-12.5, Math.log10(Math.max(v, 1e-13)));
      for (const [key, , col, dash] of LINES) curve(k, A, t => lg(bounds(n, p, Math.max(t, 1e-6))[key]), 0.0005, tmax, col(), key === "clt" ? 1.6 : 2.2, { n: 160, dash });
      // The exact tail is a staircase: X̄ moves in steps of 1/n.
      const pts = []; for (let i = 0; i <= 300; i++) { const t = tmax * i / 300; pts.push([t, lg(exact(n, p, t))]); }
      path(k, A, pts, C.bad, 2.6);
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(A.X(S.t), A.top); k.lineTo(A.X(S.t), A.top + A.height); k.stroke(); k.setLineDash([]);
      // Legend and values at t on the right.
      const B = bounds(n, p, S.t);
      let y = b.y + 18;
      label(k, `P(X̄ − p ≥ t), log scale`, b.x, y, { color: C.ink, size: 12 }); y += 20;
      label(k, `n = ${n}, p = ${p}, t = ${fmt(S.t, 3)}`, b.x, y, { color: C.muted, size: 12 }); y += 24;
      label(k, `exact      ${B.exact.toExponential(2)}`, b.x, y, { color: C.bad, size: 12 }); y += 20;
      for (const [key, name, col] of LINES) { label(k, `${name}`, b.x, y, { color: col(), size: 11 }); label(k, B[key].toExponential(2), b.x + b.w - 4, y, { color: col(), size: 11, align: "right" }); y += 20; }
      const ratio = key => (B.exact > 0 ? B[key] / B.exact : Infinity);
      out.innerHTML = `At t = ${fmt(S.t, 3)}: the exact tail is <b>${B.exact.toExponential(2)}</b>. Hoeffding is ${fmt(ratio("hoeff"), 1)}× too big, Chebyshev ${fmt(ratio("cheb"), 1)}×, Chernoff-KL ${fmt(ratio("chern"), 1)}×.`
        + (p < 0.1 ? " With a rare event, Hoeffding ignores the small variance; Bernstein and Chernoff use it." : " Every exponential bound has the right slope in n; Chebyshev's 1/n doesn't.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Johnson–Lindenstrauss: random projections keep distances ----------
  L.register("jlproject", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 40, eps: 0.2, seed: 3 };
    const d = 1000, M = 40;
    let X = null, r = [], pairs = [];
    // Four clusters with different spreads, so the pairwise distances cover a wide range
    // (independent Gaussian points in high dimension would all be almost equally far apart).
    function points() {
      const g = rng(99), centres = Array.from({ length: 4 }, () => Float64Array.from({ length: d }, () => gauss(g)));
      X = Array.from({ length: M }, (_, i) => { const c = centres[i % 4], s = 0.08 + 0.5 * g(); return Float64Array.from({ length: d }, (_, q) => c[q] + s * gauss(g)); });
    }
    function project() {
      const g = rng(S.seed), k = Math.round(S.k), s = 1 / Math.sqrt(k);
      const A = Array.from({ length: k }, () => Float64Array.from({ length: d }, () => gauss(g) * s));
      const Y = X.map(x => A.map(row => { let v = 0; for (let j = 0; j < d; j++) v += row[j] * x[j]; return v; }));
      r = []; pairs = [];
      for (let i = 0; i < M; i++) for (let j = i + 1; j < M; j++) {
        let dx = 0, dy = 0; for (let q = 0; q < d; q++) dx += (X[i][q] - X[j][q]) ** 2; for (let q = 0; q < k; q++) dy += (Y[i][q] - Y[j][q]) ** 2;
        r.push(dy / dx); pairs.push([Math.sqrt(dx), Math.sqrt(dy)]);
      }
    }
    points(); project();
    knobs(root, S, 2);
    const kIn = root.querySelector("input[data-k=k]");
    kIn?.addEventListener("change", project);
    wire(root, S, { reproject: () => { S.seed++; project(); } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.2 });
      const kk = Math.round(S.k);
      const ko = root.querySelector("[data-out=k]"); if (ko) ko.textContent = kk;
      // Left: histogram of the squared-distance ratios, with the band 1 ± ε.
      const A = boxIn(a, 0, 2.5, 0, 1);
      const bins = new Array(50).fill(0); for (const v of r) bins[Math.min(49, Math.floor(v / 2.5 * 50))]++;
      const mx = Math.max(...bins);
      const A2 = boxIn(a, 0, 2.5, 0, mx * 1.1);
      axes(k, A2, { xs: [0, 0.5, 1, 1.5, 2, 2.5], ys: [], fx: v => fmt(v, 1), xl: "‖Ax − Ay‖² / ‖x − y‖²" });
      k.fillStyle = alpha(C.good || C.data, 0.15); k.fillRect(A2.X(1 - S.eps), A2.top, A2.X(1 + S.eps) - A2.X(1 - S.eps), A2.height);
      bins.forEach((c, i) => { const x0 = i * 0.05; k.fillStyle = alpha(Math.abs(x0 + 0.025 - 1) > S.eps ? C.accent : C.data, 0.7); k.fillRect(A2.X(x0) + 0.5, A2.Y(c), A2.X(0.05) - A2.X(0) - 1, A2.Y(0) - A2.Y(c)); });
      label(k, `${r.length} pairs of ${M} points in ${d} dimensions, projected to k = ${kk}`, A2.left + 4, A2.top + 2, { base: "top", size: 11 });
      // Right: original against projected distance.
      const lo = 0, hi = Math.max(...pairs.map(p => Math.max(p[0], p[1]))) * 1.05;
      const B = boxIn(b, lo, hi, lo, hi);
      axes(k, B, { xs: [+fmt(lo, 0), +fmt(hi, 0)], ys: [+fmt(lo, 0), +fmt(hi, 0)], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "distance before", yl: "after" });
      curve(k, B, x => x, lo, hi, C.muted, 1, { dash: [4, 4] });
      curve(k, B, x => x * Math.sqrt(1 + S.eps), lo, hi, alpha(C.muted, 0.6), 1, { dash: [2, 4] });
      curve(k, B, x => x * Math.sqrt(1 - S.eps), lo, hi, alpha(C.muted, 0.6), 1, { dash: [2, 4] });
      for (const [u, v] of pairs) L.dot(k, B.X(u), B.Y(v), 2, alpha(C.data, 0.6));
      const bad = r.filter(v => Math.abs(v - 1) > S.eps).length;
      const bound = Math.min(1, 2 * Math.exp(-kk * (S.eps ** 2 - S.eps ** 3) / 4));
      out.innerHTML = `${bad} of ${r.length} pairs distorted by more than ε = ${fmt(S.eps, 2)} · spread of the ratio ≈ √(2/k) = ${fmt(Math.sqrt(2 / kk), 3)} · per-pair bound 2e^(−k(ε² − ε³)/4) = ${fmt(bound, 4)}`
        + ` · k needed for all pairs of ${M} points (union bound): ${Math.ceil(4 * Math.log(M * M) / (S.eps ** 2 - S.eps ** 3))}. The original dimension ${d} never appears.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
