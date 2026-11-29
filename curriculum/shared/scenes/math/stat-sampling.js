// Scenes for sampling distributions (math/statistics/sampling-distributions).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve } = L;

  // log Γ by Lanczos (g = 7), good to ~1e-13 for x > 0.
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
  L.lgamma = L.lgamma || lgamma;
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
  const Phi = z => 0.5 * erfc(-z / Math.SQRT2);
  const tpdf = (t, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + t * t / v));
  const chipdf = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgamma(k / 2)));
  // Two-sided tail P(|T| > c) by Simpson's rule on the density (fine for the readout).
  const ttail = (c, v) => { const N = 400, hi = c + 60; let s = 0; for (let i = 0; i <= N; i++) { const x = c + (hi - c) * i / N, w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2; s += w * tpdf(x, v); } return 2 * s * (hi - c) / (3 * N); };

  // ---------- repeated samples: the sampling distribution builds up ----------
  const POPS = {
    normal: { draw: g => gauss(g), mu: 0, sd: 1, name: "normal(0, 1)" },
    expo: { draw: g => -Math.log(1 - g()), mu: 1, sd: 1, name: "exponential(1), skewed" },
    unif: { draw: g => g() * 2 - 1, mu: 0, sd: Math.sqrt(1 / 3), name: "uniform(−1, 1)" },
    bimodal: { draw: g => (g() < 0.5 ? -1.5 : 1.5) + 0.4 * gauss(g), mu: 0, sd: Math.sqrt(2.25 + 0.16), name: "two bumps" },
  };
  L.register("sdrepeat", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pop: "expo", stat: "mean", n: 10, playing: true };
    knobs(root, S, 0);
    let g = rng(3), vals = [], last = [];
    const reset = () => { vals = []; last = []; };
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset }, reset);
    root.querySelector("input[data-k=n]")?.addEventListener("input", reset);
    function one() {
      const P = POPS[S.pop], n = Math.round(S.n), xs = Array.from({ length: n }, () => P.draw(g));
      last = xs;
      const m = xs.reduce((s, v) => s + v, 0) / n;
      const v = S.stat === "mean" ? m : xs.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1);
      vals.push(v); if (vals.length > 5000) vals.shift();
    }
    function draw() {
      const P = POPS[S.pop], n = Math.round(S.n);
      const { k, a, b } = panes(cv, { frac: 0.38, wide: 0.42, narrow: 1.1 });
      // Left: the population and the latest sample.
      const lo = S.pop === "expo" ? -0.5 : -3.5, hi = S.pop === "expo" ? 5 : 3.5;
      const A = boxIn(a, lo, hi, 0, 1);
      axes(k, A, { xs: [lo, P.mu, hi].map(v => +fmt(v, 1)), fx: v => fmt(v, 1), xl: "population and one sample" });
      const dens = { normal: x => phi(x) / 0.4, expo: x => (x < 0 ? 0 : Math.exp(-x)), unif: x => (Math.abs(x) <= 1 ? 0.9 : 0), bimodal: x => (phi((x + 1.5) / 0.4) + phi((x - 1.5) / 0.4)) / 0.8 }[S.pop];
      curve(k, A, dens, lo, hi, alpha(C.muted, 0.9), 1.6, { n: 240 });
      last.forEach(x => L.dot(k, A.X(Math.max(lo, Math.min(hi, x))), A.Y(0.08), 3.2, C.data));
      label(k, P.name, A.left + A.width - 4, A.top + 10, { size: 11, align: "right" });
      // Right: histogram of the statistic with its theory curve.
      const isMean = S.stat === "mean", se = P.sd / Math.sqrt(n), mu = isMean ? P.mu : P.sd ** 2;
      const spread = isMean ? 4 * se : P.sd ** 2 * Math.max(2.2, 6 / Math.sqrt(n));
      const x0 = isMean ? mu - spread : 0, x1 = mu + spread, nb = 40, w = (x1 - x0) / nb, h = Array(nb).fill(0);
      vals.forEach(v => { const i = Math.floor((v - x0) / w); if (i >= 0 && i < nb) h[i]++; });
      const theory = isMean ? x => phi((x - mu) / se) / se : x => chipdf(x * (n - 1) / P.sd ** 2, n - 1) * (n - 1) / P.sd ** 2;
      let ymax = 0; for (let i = 0; i <= 100; i++) ymax = Math.max(ymax, theory(x0 + (x1 - x0) * i / 100));
      h.forEach(c => { ymax = Math.max(ymax, c / (vals.length * w || 1)); });
      const B = boxIn(b, x0, x1, 0, ymax * 1.1);
      axes(k, B, { xs: [x0, mu, x1].map(v => +fmt(v, 2)), fx: v => fmt(v, 2), xl: isMean ? "sample mean x̄" : "sample variance S²" });
      k.fillStyle = alpha(C.data, 0.45);
      h.forEach((c, i) => { const d = c / (vals.length * w || 1); k.fillRect(B.X(x0 + i * w) + 0.5, B.Y(d), B.X(x0 + (i + 1) * w) - B.X(x0 + i * w) - 1, B.Y(0) - B.Y(d)); });
      curve(k, B, theory, x0, x1, C.accent, 2.2, { n: 200 });
      label(k, isMean ? "N(μ, σ²/n)" : "σ²χ²ₙ₋₁/(n−1)", B.left + B.width - 4, B.top + 10, { align: "right", size: 11, color: C.accent });
      const m = vals.reduce((s, v) => s + v, 0) / (vals.length || 1), sd = Math.sqrt(vals.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, vals.length - 1));
      out.innerHTML = `${vals.length} samples of size ${n} from the ${P.name} population. The ${isMean ? "means" : "variances"} average <b>${fmt(m, 3)}</b> (theory ${fmt(mu, 3)}) with SD <b>${fmt(sd, 3)}</b>`
        + (isMean ? ` (theory σ/√n = ${fmt(se, 3)}). ` : `. `)
        + (isMean ? (S.pop === "expo" && n < 30 ? "The histogram leans right: the normal curve is only an approximation for skewed populations at small n." : "The normal curve fits: that's the CLT.") : (S.pop === "normal" ? "For Gaussian data the χ² curve is exact." : "The χ² curve is only right for Gaussian data: here the spread of S² depends on the population's kurtosis, and the curve is wrong."));
    }
    let acc = 0;
    return { el: root, tick(dt) { if (S.playing) { acc += (dt || 16) / 1000 * 40; while (acc >= 1) { one(); acc--; } } draw(); } };
  });

  // ---------- Student's t against the normal, and χ² ----------
  L.register("sdtdist", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { v: 4 };
    knobs(root, S, 0);
    function draw() {
      const v = Math.round(S.v);
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.05 });
      const A = boxIn(a, -5, 5, 0, 0.42);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], fx: v => fmt(v, 0), xl: "t" });
      curve(k, A, phi, -5, 5, C.muted, 1.8, { n: 240, dash: [5, 4] });
      curve(k, A, t => tpdf(t, v), -5, 5, C.data, 2.4, { n: 240 });
      label(k, "N(0, 1)", A.X(1.4), A.Y(0.34), { size: 11, color: C.muted });
      label(k, `t with ν = ${v}`, A.X(-4.8), A.Y(0.38), { size: 11, color: C.data });
      // Right: log tail probability P(|T| > c).
      const B = boxIn(b, 0, 5, -6, 0);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5], ys: [0, -2, -4, -6], fx: v => fmt(v, 0), fy: v => (v ? "1e" + v : "1"), xl: "c", yl: "P(|T| > c), log", grid: true });
      curve(k, B, c => Math.log10(Math.max(1e-9, erfc(c / Math.SQRT2))), 0, 5, C.muted, 1.8, { n: 120, dash: [5, 4] });
      curve(k, B, c => Math.log10(Math.max(1e-9, ttail(c, v))), 0, 5, C.data, 2.4, { n: 80 });
      const tail = ttail(1.96, v);
      out.innerHTML = `ν = ${v} degrees of freedom. P(|T| &gt; 1.96) = <b>${fmt(tail, 4)}</b> against 0.05 for the normal`
        + (v > 2 ? `; Var T = ν/(ν − 2) = <b>${fmt(v / (v - 2), 3)}</b>.` : `; the variance is infinite for ν ≤ 2.`)
        + ` The tails decay like |t|<sup>−(ν+1)</sup>, a straight line on a log–log plot, where the normal's fall off a cliff. As ν grows, S becomes a precise estimate of σ and t turns into N(0, 1).`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
