// Scene for the continuous-time Markov chains tour (math/probability/continuous-time-markov-chains): the M/M/1
// queue against its geometric law, the two-state chain and e^{tQ}, and the masking process of discrete diffusion.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const WORDS = "random tokens fade into masks as time runs forward and the model learns to bring them back one by one".split(" ");
  const expo = (g, r) => -Math.log(1 - g()) / r;

  L.register("ctmcplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "queue", u: 0.7 };
    let seed = 9, qKey = "", qSim = null, tKey = "", tSim = null, tau = [];
    function fresh() { seed++; qKey = tKey = ""; const g = rng(seed * 313 + 5); tau = WORDS.map(() => expo(g, 1)); }
    fresh();
    function queue(rho) {
      const key = `${rho.toFixed(3)},${seed}`; if (key === qKey) return qSim;
      const g = rng(seed * 7717 + 1), T1 = 400, T2 = 40000, occ = new Float64Array(61), pts = [[0, 0]];
      let t = 0, n = 0, area = 0, maxn = 0;
      while (t < T2) {
        const R = rho + (n > 0 ? 1 : 0), dt = expo(g, R);
        occ[Math.min(n, 60)] += Math.min(dt, T2 - t); area += n * Math.min(dt, T2 - t); t += dt;
        if (t < T1) pts.push([t, n]);
        n += g() < rho / R ? 1 : -1;
        if (t < T1) { pts.push([t, n]); maxn = Math.max(maxn, n); }
      }
      pts.push([T1, pts[pts.length - 1][1]]);
      for (let i = 0; i <= 60; i++) occ[i] /= T2;
      qKey = key; return (qSim = { pts, occ, Lbar: area / T2, maxn, T1 });
    }
    function two(a) {
      const key = `${a.toFixed(3)},${seed}`; if (key === tKey) return tSim;
      const g = rng(seed * 991 + 3), pts = [[0, 0]]; let t = 0, s = 0, jumps = 0;
      while (t < 10) { t += expo(g, s === 0 ? a : 1); if (t > 10) break; pts.push([t, s]); s = 1 - s; pts.push([t, s]); jumps++; }
      pts.push([10, s]);
      tKey = key; return (tSim = { pts, jumps });
    }
    knobs(root, S, 2);
    wire(root, S, { fresh });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.6 });
      if (S.mode === "queue") {
        const rho = 0.3 + 0.68 * S.u, Q = queue(rho); if (ou) ou.textContent = `ρ = ${fmt(rho, 2)}`;
        const ymax = Math.max(8, Q.maxn + 2);
        const A = boxIn(a, 0, Q.T1, 0, ymax, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 100, 200, 300, 400], ys: [0, Math.round(ymax / 2), ymax], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "time (mean service times)", grid: true });
        curve(k, A, () => rho / (1 - rho), 0, Q.T1, alpha(C.ink, 0.7), 1.6, { dash: [5, 4] });
        path(k, A, Q.pts, C.accent, 1.4);
        label(k, "customers in system, from empty · dashed: stationary mean ρ/(1−ρ)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const nmax = Math.min(60, Math.max(12, Math.ceil(Math.log(0.004) / Math.log(rho))));
        const pm = Math.max(1 - rho, Q.occ[0]) * 1.12;
        const B = boxIn(b, -0.7, nmax + 0.7, 0, pm, 34, 18, 12, 38), w = Math.max(1, 0.42 * (B.X(1) - B.X(0)));
        axes(k, B, { xs: [0, Math.round(nmax / 2), nmax], ys: [0, +(pm / 2).toFixed(2)], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "number in system n" });
        for (let n = 0; n <= nmax; n++) {
          k.fillStyle = alpha(C.accent, 0.55); k.fillRect(B.X(n) - w, B.Y(Q.occ[n]), w, B.Y(0) - B.Y(Q.occ[n]));
          const p = (1 - rho) * rho ** n; k.fillStyle = alpha(C.data, 0.7); k.fillRect(B.X(n), B.Y(p), w, B.Y(0) - B.Y(p));
        }
        label(k, "time fractions, 40,000 time units (orange) · (1−ρ)ρⁿ (blue)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Arrivals at rate ρ = ${fmt(rho, 2)}, service at rate 1. Detailed balance gives π<sub>n</sub> = (1 − ρ)ρ<sup>n</sup>, so the mean number in system is ρ/(1 − ρ) = <b>${fmt(rho / (1 - rho), 2)}</b> (long simulation: ${fmt(Q.Lbar, 2)}) and by Little's law each customer spends 1/(1 − ρ) = <b>${fmt(1 / (1 - rho), 1)}</b> service times in the system. `
          + (rho > 0.9 ? `Near ρ = 1 the queue makes long excursions, and even 40,000 time units give a noisy average.` : `Push ρ towards 1 and both blow up.`);
      } else if (S.mode === "two") {
        const av = 0.1 + 2.9 * S.u, T = two(av), pi0 = 1 / (1 + av); if (ou) ou.textContent = `a = ${fmt(av, 2)}`;
        const A = boxIn(a, 0, 10, -0.4, 1.4, 44, 18, 12, 38);
        axes(k, A, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 1], fx: v => fmt(v, 0), fy: v => (v ? "state 1" : "state 0"), xl: "time t", grid: true });
        path(k, A, T.pts, C.accent, 2);
        label(k, `one path: leave 0 at rate a = ${fmt(av, 2)}, leave 1 at rate b = 1`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 4, 0, 1, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3, 4], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "time t", grid: true });
        const r = av + 1;
        curve(k, B, () => pi0, 0, 4, alpha(C.ink, 0.7), 1.6, { dash: [5, 4] });
        curve(k, B, t => pi0 + (1 - pi0) * Math.exp(-r * t), 0, 4, C.accent, 2.4);
        curve(k, B, t => pi0 - pi0 * Math.exp(-r * t), 0, 4, C.data, 2.4);
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(1 / r), B.top); k.lineTo(B.X(1 / r), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, "1/(a+b)", B.X(1 / r) + 4, B.top + 10, { size: 10, color: C.muted });
        label(k, "P₀₀(t) (orange) · P₁₀(t) (blue) · dashed: π₀", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Q = [[−a, a], [1, −1]] has eigenvalues 0 and −(a + 1), so e<sup>tQ</sup> = I + (1 − e<sup>−(a+1)t</sup>) Q/(a + 1): P<sub>00</sub>(t) = π<sub>0</sub> + (1 − π<sub>0</sub>)e<sup>−(a+1)t</sup>. `
          + `Both rows forget their start at rate a + 1 = ${fmt(r, 2)} and settle at π = (1, a)/(1 + a) = (<b>${fmt(pi0, 3)}</b>, ${fmt(1 - pi0, 3)}). The path made ${T.jumps} jumps; the long-run fraction of time in state 0 is π<sub>0</sub>.`;
      } else {
        const t = 3 * S.u; if (ou) ou.textContent = `t = ${fmt(t, 2)}`;
        const cols = 5, rows = Math.ceil(WORDS.length / cols), cw = a.w / cols, ch = Math.min(46, (a.h - 60) / rows);
        let masked = 0;
        WORDS.forEach((wd, i) => {
          const x = a.x + (i % cols) * cw + 4, y = a.y + 34 + Math.floor(i / cols) * (ch + 8), m = tau[i] <= t; if (m) masked++;
          k.fillStyle = m ? alpha(C.muted, 0.25) : alpha(C.accent, 0.16); k.fillRect(x, y, cw - 8, ch);
          k.strokeStyle = m ? alpha(C.muted, 0.8) : C.accent; k.lineWidth = 1.2; k.strokeRect(x, y, cw - 8, ch);
          label(k, m ? "[MASK]" : wd, x + (cw - 8) / 2, y + ch / 2, { align: "center", base: "middle", size: m ? 11 : 13, color: m ? C.muted : C.ink });
        });
        label(k, "each token jumps to [MASK] at rate 1, independently", a.x + 4, a.y + 18, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 3, 0, 3, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 1, 2, 3], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "time t", grid: true });
        curve(k, B, s => 1 - Math.exp(-s), 0, 3, C.accent, 2.4);
        curve(k, B, s => Math.min(3.2, Math.exp(-s) / (1 - Math.exp(-s))), 0.25, 3, C.data, 2.4);
        L.dot(k, B.X(t), B.Y(masked / WORDS.length), 5.5, C.accent, C.panel, 2);
        label(k, "fraction masked 1 − e^−t (orange) · reverse unmask rate e^−t/(1 − e^−t) (blue)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const rr = t > 0 ? Math.exp(-t) / (1 - Math.exp(-t)) : Infinity;
        out.innerHTML = `At t = ${fmt(t, 2)}, ${masked} of ${WORDS.length} tokens are masked (expected fraction ${fmt(1 - Math.exp(-t), 3)}). This is the forward process of a masked discrete diffusion model. `
          + `Run backwards, each masked token unmasks at rate e<sup>−t</sup>/(1 − e<sup>−t</sup>) = <b>${isFinite(rr) ? fmt(rr, 3) : "∞"}</b>, choosing its word from the network's prediction given the visible ones: slowly at first, then all at once as t → 0.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
