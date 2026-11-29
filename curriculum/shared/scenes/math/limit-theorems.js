// Scenes for the limit theorems (math/probability/limit-theorems): tail bounds, running means, the CLT's shape.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, curve, path } = L;

  // Standard normal CDF and density.
  const erf = x => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  L.Phi = L.Phi || Phi; L.phi = L.phi || phi;

  // The distributions the scenes share: mean, sd, a sampler, and a name.
  const DISTS = {
    die: { name: "a fair die", mu: 3.5, sd: Math.sqrt(35 / 12), draw: r => 1 + Math.floor(6 * r()), skew: 0 },
    exp: { name: "Exponential(1)", mu: 1, sd: 1, draw: r => -Math.log(1 - r()), skew: 2 },
    bern: { name: "Bernoulli(0.1)", mu: 0.1, sd: 0.3, draw: r => (r() < 0.1 ? 1 : 0), skew: 0.8 / 0.3 },
    cauchy: { name: "Cauchy (no mean)", mu: 0, sd: NaN, draw: r => Math.tan(Math.PI * (r() - 0.5)), skew: NaN },
  };

  // ---------- Markov and Chebyshev against true tails ----------
  L.register("tailbound", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 2, law: "normal" };
    // Each law is standardised (mean 0, sd 1): density on [-4, 4] and the exact two-sided tail P(|X| >= k).
    const LAWS = {
      normal: { name: "Gaussian", f: z => phi(z), tail: k => 2 * (1 - Phi(k)) },
      exp: { name: "Exponential, shifted", f: z => (z >= -1 ? Math.exp(-(z + 1)) : 0), tail: k => Math.exp(-(1 + k)) + (k < 1 ? 1 - Math.exp(-(1 - k)) : 0) },
      uniform: { name: "uniform", f: z => (Math.abs(z) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0), tail: k => Math.max(0, 1 - k / Math.sqrt(3)) },
      worst: { name: "three-point (−2, 0, 2)", atoms: [[-2, 0.125], [0, 0.75], [2, 0.125]], tail: k => (k <= 2 ? 0.25 : 0) },
    };
    const show = knobs(root, S, 2);
    wire(root, S);
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.25 });
      const law = LAWS[S.law];
      // Left: the standardised law with the tails |X| >= k shaded.
      const A = boxIn(a, -4, 4, 0, law.atoms ? 0.8 : 0.62);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [], fx: v => (v ? v + "σ" : "μ"), xl: "x − μ" });
      if (law.atoms) {
        for (const [x, p] of law.atoms) {
          const hot = Math.abs(x) >= S.k;
          k.strokeStyle = hot ? C.accent : C.data; k.lineWidth = 5;
          k.beginPath(); k.moveTo(A.X(x), A.Y(0)); k.lineTo(A.X(x), A.Y(p)); k.stroke();
          label(k, fmt(p, 3), A.X(x), A.Y(p) - 6, { align: "center", size: 11 });
        }
      } else {
        for (const side of [-1, 1]) {
          k.beginPath(); const x0 = side > 0 ? S.k : -4, x1 = side > 0 ? 4 : -S.k;
          if (x1 > x0) {
            k.moveTo(A.X(x0), A.Y(0));
            for (let i = 0; i <= 80; i++) { const x = x0 + (x1 - x0) * i / 80; k.lineTo(A.X(x), A.Y(law.f(x))); }
            k.lineTo(A.X(x1), A.Y(0)); k.closePath(); k.fillStyle = alpha(C.accent, 0.45); k.fill();
          }
        }
        curve(k, A, law.f, -4, 4, C.data, 2.5, { n: 400 });
      }
      for (const s of [-1, 1]) { k.strokeStyle = C.accent; k.setLineDash([4, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.X(s * S.k), A.top); k.lineTo(A.X(s * S.k), A.Y(0)); k.stroke(); k.setLineDash([]); }
      label(k, `${law.name}: shaded = P(|X − μ| ≥ ${fmt(S.k, 2)}σ)`, A.left, A.top + 2, { base: "top", size: 11 });

      // Right: tail against k for this law, with Chebyshev's 1/k² above it.
      const B = boxIn(b, 0.5, 4, 0, 1);
      axes(k, B, { xs: [1, 2, 3, 4], ys: [0, 0.5, 1], fx: v => v + "σ", xl: "k", yl: "probability", grid: true });
      curve(k, B, kk => Math.min(1, 1 / (kk * kk)), 0.5, 4, C.bad, 2, { dash: [6, 4] });
      curve(k, B, law.tail, 0.5, 4, C.data, 2.5, { n: 400 });
      const t = law.tail(S.k), cb = Math.min(1, 1 / (S.k * S.k));
      L.dot(k, B.X(S.k), B.Y(t), 5, C.data); L.dot(k, B.X(S.k), B.Y(cb), 5, C.bad);
      label(k, "Chebyshev 1/k²", B.X(1.35), B.Y(0.72), { color: C.bad, size: 11 });
      label(k, "true tail", B.X(2.6), B.Y(Math.max(law.tail(2.6), 0) + 0.06), { color: C.data, size: 11 });
      out.innerHTML = `${law.name}: P(|X − μ| ≥ ${fmt(S.k, 2)}σ) = <b>${fmt(t, 4)}</b> · Chebyshev's bound 1/k² = ${fmt(cb, 4)}`
        + (t > 0 ? ` · the bound is ${fmt(cb / t, 1)}× the truth` : " · the true tail is 0 here")
        + (S.law === "worst" ? " · at k = 2 this law meets the bound exactly: Chebyshev cannot be improved" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- running means of many independent sequences ----------
  L.register("meanpaths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { dist: "die", eps: 0.25, n: 1, paths: [], N: 5000, seed: 1, playing: true };
    const P = 40;
    function resample() {
      const d = DISTS[S.dist], r = rng(S.seed++);
      S.paths = Array.from({ length: P }, () => { const m = new Float64Array(S.N); let s = 0; for (let i = 0; i < S.N; i++) { s += d.draw(r); m[i] = s / (i + 1); } return m; });
      S.n = 1; S.playing = true;
    }
    knobs(root, S, 2);
    wire(root, S, { resample, play: () => { if (S.n >= S.N) S.n = 1; S.playing = !S.playing; } }, () => resample());
    resample();
    function draw() {
      const { k, W } = L.shape(cv, 0.46, 0.85);
      const d = DISTS[S.dist], half = S.dist === "cauchy" ? 4 : S.dist === "bern" ? 0.4 : S.dist === "exp" ? 1.2 : 2;
      const B = L.box(0, Math.log10(S.N), d.mu - half, d.mu + half, 44, 14, W - 60, cv.clientHeight - 50);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [d.mu - half, d.mu, d.mu + half], fx: v => String(10 ** v), fy: v => fmt(v, 1), xl: "n (log scale)", yl: "running mean" });
      k.fillStyle = alpha(C.good || C.data, 0.13); k.fillRect(B.left, B.Y(d.mu + S.eps), B.width, B.Y(d.mu - S.eps) - B.Y(d.mu + S.eps));
      const n = Math.floor(S.n);
      let outside = 0;
      for (const m of S.paths) {
        const pts = []; const step = Math.max(1, Math.floor(n / 400));
        for (let i = 0; i < n; i += step) pts.push([Math.log10(i + 1), Math.max(d.mu - 1.5 * half, Math.min(d.mu + 1.5 * half, m[i]))]);
        pts.push([Math.log10(n), Math.max(d.mu - 1.5 * half, Math.min(d.mu + 1.5 * half, m[n - 1]))]);
        const off = Math.abs(m[n - 1] - d.mu) > S.eps; outside += off;
        path(k, B, pts, alpha(off ? C.accent : C.data, off ? 0.85 : 0.45), off ? 1.6 : 1.1);
      }
      k.strokeStyle = C.ink; k.lineWidth = 1; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.left, B.Y(d.mu)); k.lineTo(B.left + B.width, B.Y(d.mu)); k.stroke(); k.setLineDash([]);
      const cheb = isFinite(d.sd) ? Math.min(1, d.sd * d.sd / (n * S.eps * S.eps)) : NaN;
      out.innerHTML = `${d.name} · n = <b>${n}</b> · ${outside} of ${P} running means are outside μ ± ${fmt(S.eps, 2)} (fraction ${fmt(outside / P, 2)})`
        + (isFinite(cheb) ? ` · Chebyshev's bound σ²/(nε²) = ${fmt(cheb, 3)}` : " · the Cauchy law has no mean: the paths never settle, however long you wait");
    }
    return { el: root, tick(dt) { if (S.playing && S.n < S.N) S.n = Math.min(S.N, S.n * (1 + dt / 900) + dt / 200); draw(); } };
  });

  // ---------- the CLT's shape: histogram of standardised sums ----------
  L.register("cltshape", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { dist: "exp", n: 1, z: [], seed: 5 };
    const M = 6000;
    function sample() {
      const d = DISTS[S.dist], r = rng(S.seed), n = Math.round(S.n);
      S.z = new Float64Array(M);
      for (let j = 0; j < M; j++) { let s = 0; for (let i = 0; i < n; i++) s += d.draw(r); S.z[j] = (s - n * d.mu) / (d.sd * Math.sqrt(n)); }
      S.zs = [...S.z].sort((p, q) => p - q);
    }
    knobs(root, S, 0);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", sample));
    wire(root, S, { resample: () => { S.seed++; sample(); } }, sample);
    sample();
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.2 });
      const d = DISTS[S.dist], n = Math.round(S.n);
      // Left: histogram of Z_n with the N(0, 1) density.
      const A = boxIn(a, -4, 4, 0, 0.75);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [0, 0.4], fx: String, fy: v => fmt(v, 1), xl: "standardised sum Zₙ" });
      // Discrete sums put mass on a lattice of spacing 1/(σ√n); bin at that spacing when it is coarse.
      const lattice = S.dist !== "exp" ? 1 / (d.sd * Math.sqrt(n)) * (S.dist === "die" ? 1 : 1) : 0;
      const w = lattice > 0.2 ? lattice : 0.2, off = lattice > 0.2 ? ((-n * d.mu) / (d.sd * Math.sqrt(n))) % w : 0;
      const bins = new Map();
      for (const z of S.z) { const i = Math.round((z - off) / w); bins.set(i, (bins.get(i) || 0) + 1); }
      k.fillStyle = alpha(C.data, 0.55);
      for (const [i, c] of bins) { const x = off + i * w; if (x < -4.2 || x > 4.2) continue; const h = c / (M * w); k.fillRect(A.X(x - w / 2) + 0.5, A.Y(Math.min(h, 0.75)), Math.max(1, A.X(x + w / 2) - A.X(x - w / 2) - 1), A.Y(0) - A.Y(Math.min(h, 0.75))); }
      curve(k, A, phi, -4, 4, C.accent, 2.5);
      label(k, `n = ${n} draws of ${d.name}`, A.left + 4, A.top + 2, { base: "top", size: 11 });
      // Right: the empirical CDF against Φ (the CLT is a statement about CDFs).
      const B = boxIn(b, -3, 3, 0, 1);
      axes(k, B, { xs: [-3, 0, 3], ys: [0, 0.5, 1], fx: String, fy: v => fmt(v, 1), xl: "z", yl: "P(Zₙ ≤ z)", grid: true });
      curve(k, B, Phi, -3, 3, C.accent, 2);
      const pts = []; let D = 0;
      for (let i = 0; i < M; i += 6) { const z = S.zs[i]; if (z < -3 || z > 3) continue; pts.push([z, (i + 1) / M]); }
      for (let i = 0; i < M; i++) D = Math.max(D, Math.abs((i + 1) / M - Phi(S.zs[i])), Math.abs(i / M - Phi(S.zs[i])));
      path(k, B, pts, C.data, 2);
      out.innerHTML = `skewness of Zₙ = γ/√n = <b>${fmt(d.skew / Math.sqrt(n), 3)}</b> · largest gap between the CDFs (Kolmogorov distance, ${M} sums) <b>${fmt(D, 3)}</b>`
        + ` · simulated P(Zₙ ≤ 0) = ${fmt(S.zs.findIndex(z => z > 0) / M, 3)} (Gaussian: 0.500)`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
