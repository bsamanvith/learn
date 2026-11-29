// Scenes for hierarchical models (math/statistics/hierarchical-models).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;
  const Y = [28, 8, -3, 7, -1, 1, 18, 12], SG = [15, 10, 16, 11, 9, 11, 10, 18], NM = "ABCDEFGH", J = 8;
  function cond(t) {
    let sw = 0, swy = 0; const V = SG.map(s => s * s + t * t);
    V.forEach((v, j) => { sw += 1 / v; swy += Y[j] / v; });
    const Vmu = 1 / sw, muh = Vmu * swy;
    let lp = 0.5 * Math.log(Vmu); V.forEach((v, j) => { lp += -0.5 * Math.log(v) - 0.5 * (Y[j] - muh) ** 2 / v; });
    return { V, Vmu, muh, lp };
  }
  const est = (t, j) => { const c = cond(t), B = SG[j] ** 2 / (SG[j] ** 2 + t * t); return (1 - B) * Y[j] + B * c.muh; };
  // Posterior of tau on a grid, for a uniform or half-Cauchy(0, 25) prior.
  const grid = []; for (let t = 0.05; t <= 40; t += 0.1) grid.push(t);
  const lpU = grid.map(t => cond(t).lp);
  function post(prior) {
    const lw = lpU.map((l, i) => l + (prior === "hc" ? -Math.log(1 + (grid[i] / 25) ** 2) : 0)), m = Math.max(...lw);
    const w = lw.map(l => Math.exp(l - m)), z = w.reduce((s, v) => s + v, 0) * 0.1; return w.map(v => v / z);
  }

  // ---------- partial pooling as a function of tau ----------
  L.register("hmpool", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { tau: 5, prior: "unif" };
    knobs(root, S, 1);
    wire(root, S);
    const cols = () => [C.accent, C.data, C.class1, C.muted, C.good, C.bad, C.ink, alpha(C.data, 0.6)];
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.5 });
      const A = boxIn(a, 0, 30, -5, 30, 36, 34, 26, 36);
      axes(k, A, { xs: [0, 10, 20, 30], ys: [0, 10, 20, 30], fx: String, fy: String, xl: "population sd τ", grid: true });
      const cs = cols();
      const ends = [];
      for (let j = 0; j < J; j++) {
        const pts = []; for (let t = 0; t <= 30; t += 0.25) pts.push([t, est(Math.max(t, 1e-3), j)]);
        path(k, A, pts, alpha(cs[j], 0.85), j === 0 || j === 6 ? 2.4 : 1.4);
        ends.push([A.Y(pts[pts.length - 1][1]), j]);
      }
      // End labels, merged where they would collide.
      ends.sort((p, q) => p[0] - q[0]);
      const groups = []; ends.forEach(([yy, j]) => { const g = groups[groups.length - 1]; if (g && yy - g.y < 10) g.js.push(j); else groups.push({ y: yy, js: [j] }); });
      groups.forEach(g => label(k, g.js.map(j => NM[j]).join(""), A.X(30) + 4, g.y, { base: "middle", size: 10, color: cs[g.js[0]] }));
      k.strokeStyle = C.ink; k.lineWidth = 1.2; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(S.tau), A.top); k.lineTo(A.X(S.tau), A.top + A.height); k.stroke(); k.setLineDash([]);
      for (let j = 0; j < J; j++) dot(k, A.X(S.tau), A.Y(est(Math.max(S.tau, 1e-3), j)), 3.5, cs[j], C.ink, 1);
      label(k, "E[θⱼ | τ, y] for the eight schools", a.x + 4, a.y + 13, { size: 11 });
      // Right: posterior of tau.
      const p = post(S.prior), pmax = Math.max(...p) * 1.1;
      const B = boxIn(b, 0, 30, 0, pmax, 30, 34, 12, 36);
      axes(k, B, { xs: [0, 10, 20, 30], fx: String, xl: "τ", grid: false });
      k.fillStyle = alpha(C.accent, 0.18); k.beginPath(); k.moveTo(B.X(0), B.Y(0));
      grid.forEach((t, i) => { if (t <= 30) k.lineTo(B.X(t), B.Y(p[i])); }); k.lineTo(B.X(30), B.Y(0)); k.closePath(); k.fill();
      path(k, B, grid.filter(t => t <= 30).map((t, i) => [t, p[i]]), C.accent, 2.2);
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(S.tau), B.top); k.lineTo(B.X(S.tau), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, `posterior p(τ | y), ${S.prior === "hc" ? "half-Cauchy(0, 25)" : "uniform"} prior`, b.x + 4, b.y + 13, { size: 11 });
      // Fully Bayesian estimates: average over the posterior of tau.
      const full = Y.map((_, j) => grid.reduce((s, t, i) => s + p[i] * est(t, j) * 0.1, 0));
      let cdf = 0, med = 0; for (let i = 0; i < grid.length; i++) { cdf += p[i] * 0.1; if (cdf >= 0.5) { med = grid[i]; break; } }
      out.innerHTML = `At τ = ${fmt(S.tau, 1)}: A ${fmt(est(Math.max(S.tau, 1e-3), 0), 1)}, C ${fmt(est(Math.max(S.tau, 1e-3), 2), 1)}, G ${fmt(est(Math.max(S.tau, 1e-3), 6), 1)}. `
        + `Averaged over p(τ | y) (median ${fmt(med, 1)}): <b>${full.map((v, j) => NM[j] + " " + fmt(v, 1)).join(", ")}</b>. `
        + (S.tau < 1 ? "Complete pooling: every school gets the same estimate." : S.tau > 20 ? "Little pooling: the estimates are close to the raw effects, which the posterior of τ finds implausible." : "Partial pooling: noisy schools like A and C move most.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Gibbs sampling: centred vs non-centred ----------
  L.register("hmfunnel", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { param: "centred", seed: 1 };
    const MAX = 3000, PER = 15;
    let R, st, tr;
    function rgamma(a) { const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = gauss(R); v = 1 + c * x; } while (v <= 0); v = v * v * v; if (Math.log(R()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; } }
    function reset() { R = rng(77 + S.seed); st = { mu: 8, t: 5, th: Y.slice(), eta: new Array(J).fill(0) }; tr = []; }
    function step() {
      if (S.param === "centred") {
        const th = Y.map((y, j) => { const pr = 1 / SG[j] ** 2 + 1 / st.t ** 2; return (y / SG[j] ** 2 + st.mu / st.t ** 2) / pr + gauss(R) / Math.sqrt(pr); });
        const m = th.reduce((s, v) => s + v, 0) / J, mu = m + st.t / Math.sqrt(J) * gauss(R);
        const ss = th.reduce((s, v) => s + (v - mu) ** 2, 0), t = Math.sqrt(ss / 2 / rgamma((J - 1) / 2));
        st = { mu, t, th };
      } else {
        const eta = Y.map((y, j) => { const pr = 1 + st.t ** 2 / SG[j] ** 2; return st.t * (y - st.mu) / SG[j] ** 2 / pr + gauss(R) / Math.sqrt(pr); });
        let pm = 0, nm = 0; Y.forEach((y, j) => { pm += 1 / SG[j] ** 2; nm += (y - st.t * eta[j]) / SG[j] ** 2; });
        const mu = nm / pm + gauss(R) / Math.sqrt(pm);
        let pt = 0, nt = 0; Y.forEach((y, j) => { pt += eta[j] ** 2 / SG[j] ** 2; nt += eta[j] * (y - mu) / SG[j] ** 2; });
        const t = nt / pt + gauss(R) / Math.sqrt(pt);
        st = { mu, t, eta, th: eta.map(e => mu + t * e) };
      }
      tr.push([Math.abs(st.t), st.th[0]]);
    }
    function ess(x) {
      const n = x.length; if (n < 50) return NaN; const m = x.reduce((s, v) => s + v, 0) / n, d = x.map(v => v - m), c0 = d.reduce((s, v) => s + v * v, 0) / n;
      let sum = 0; for (let kk = 1; kk < Math.min(n / 2, 400); kk += 2) {
        let a1 = 0, a2 = 0; for (let i = 0; i + kk + 1 < n; i++) { a1 += d[i] * d[i + kk]; a2 += d[i] * d[i + kk + 1]; }
        const pair = (a1 + a2) / (n * c0); if (pair < 0) break; sum += pair;
      }
      return n / (1 + 2 * sum);
    }
    reset();
    wire(root, S, { reset: () => { S.seed++; reset(); } }, () => reset());
    let cache = { n: -1, e: NaN };
    function draw() {
      if (tr.length < MAX) for (let i = 0; i < PER; i++) step();
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      // Left: the funnel, log tau against theta_A.
      const A = boxIn(a, -30, 60, -3, 4, 36, 34, 10, 36);
      axes(k, A, { xs: [-20, 0, 20, 40, 60], ys: [Math.log(0.1), 0, Math.log(10)], fx: String, fy: v => fmt(Math.exp(v), v < 0 ? 1 : 0), xl: "θ_A", grid: true });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      tr.forEach(([t, th]) => { const lt = Math.log(Math.max(t, 0.05)); k.fillStyle = alpha(S.param === "centred" ? C.bad : C.good, 0.35); k.fillRect(A.X(th) - 1.5, A.Y(lt) - 1.5, 3, 3); });
      k.restore();
      label(k, "posterior draws, τ on a log scale", a.x + 4, a.y + 13, { size: 11 });
      // Right: trace of tau.
      const n = tr.length, B = boxIn(b, 0, MAX, 0, 30, 30, 34, 10, 36);
      axes(k, B, { xs: [0, MAX / 2, MAX], ys: [0, 10, 20, 30], fx: String, fy: String, xl: "iteration", grid: true });
      path(k, B, tr.map(([t], i) => [i, Math.min(t, 30)]), S.param === "centred" ? C.bad : C.good, 1);
      label(k, "trace of τ", b.x + 4, b.y + 13, { size: 11 });
      if (n - cache.n >= 300 || n === MAX && cache.n !== MAX) cache = { n, e: ess(tr.map(r => r[0])) };
      const small = tr.filter(r => r[0] < 1).length / Math.max(1, n);
      out.innerHTML = `${S.param === "centred" ? "Centred" : "Non-centred"} Gibbs sampler, <b>${n}</b> of ${MAX} iterations. Share of draws with τ &lt; 1: ${fmt(small, 3)} (exact 0.103). `
        + `Effective sample size for τ: <b>${isNaN(cache.e) ? "…" : Math.round(cache.e)}</b>. `
        + (S.param === "centred" ? "When the θⱼ bunch together, τ is drawn small, which bunches them more: the chain sticks in the neck." : "With θⱼ = μ + τηⱼ the ηⱼ don't depend on τ a priori, and τ moves freely.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
