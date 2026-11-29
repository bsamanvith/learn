// Scene for the measure-theory tour (math/probability/measure-theory): the Lebesgue integral from below
// by simple functions, sequences whose integrals and limits disagree, and densities as importance weights.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve } = L;
  const npdf = (x, m = 0) => Math.exp(-(x - m) * (x - m) / 2) / Math.sqrt(2 * Math.PI);
  // A function with a spike and a plateau, to show that Lebesgue slices by height, not by x.
  const F = x => 0.35 + 0.25 * Math.sin(5 * x) + 0.55 * Math.exp(-((x - 0.72) ** 2) / 0.004);
  const exact = (() => { let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += F((i + 0.5) / n); return s / n; })();

  L.register("mtplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "simple", u: 0.3, seq: "escape" };
    knobs(root, S, 2);
    wire(root, S, {});
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.6 });
      const segs = root.querySelector('[data-opt="seq"]'); if (segs) segs.style.display = S.mode === "limits" ? "" : "none";
      if (S.mode === "simple") {
        const lev = Math.round(1 + 5 * S.u), step = 2 ** -lev; if (ou) ou.textContent = `step 2^−${lev}`;
        const A = boxIn(a, 0, 1, 0, 1.25, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "ω", grid: true });
        // φ = floor(f / step) * step, drawn as columns of the level sets.
        const n = 600; let integ = 0;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) / n, phi = Math.floor(F(x) / step) * step; integ += phi / n;
          const lvl = Math.round(phi / step), t = Math.min(1, lvl * step / 1.1);
          k.fillStyle = alpha(C.accent, 0.18 + 0.5 * t);
          k.fillRect(A.X(i / n), A.Y(phi), A.X(1 / n) - A.X(0) + 0.6, A.Y(0) - A.Y(phi));
        }
        for (let y = step; y < 1.25; y += step) { k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 0.6; k.beginPath(); k.moveTo(A.left, A.Y(y)); k.lineTo(A.left + A.width, A.Y(y)); k.stroke(); }
        curve(k, A, F, 0, 1, C.ink, 2);
        label(k, "f (line) and the simple function φ below it", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        // Right: measure of each level set {φ = j·step} as horizontal bars.
        const lv = Math.ceil(1.25 / step), meas = new Array(lv).fill(0);
        for (let i = 0; i < 4000; i++) { const x = (i + 0.5) / 4000, j = Math.floor(F(x) / step); if (j < lv) meas[j] += 1 / 4000; }
        const B = boxIn(b, 0, 1, 0, 1.25, 36, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "P(φ = height)" });
        const bh = Math.max(1, B.Y(0) - B.Y(step) - (lev < 5 ? 2 : 0.5));
        meas.forEach((m, j) => { if (m > 0) { k.fillStyle = alpha(C.accent, 0.25 + 0.5 * Math.min(1, j * step / 1.1)); k.fillRect(B.X(0), B.Y(j * step) - bh, B.X(m) - B.X(0), bh); } });
        label(k, "how much of Ω sits at each height", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Lebesgue slices the <i>range</i> into steps of 2^−${lev} and asks how much of Ω sits at each height: ∫φ dP = Σ height × P(level set) = <b>${fmt(integ, 4)}</b>. `
          + `Refining the steps raises φ towards f, and the integrals increase to E[f] = <b>${fmt(exact, 4)}</b>; the gap is at most the step, ${fmt(step, 4)}. Riemann slices the domain instead, which fails for functions like the indicator of the rationals.`;
      } else if (S.mode === "limits") {
        const n = Math.max(1, Math.round(2 ** (8 * S.u))); if (ou) ou.textContent = `n = ${n}`;
        const seqs = {
          escape: { f: x => (x > 0 && x < 1 / n ? n : 0), x1: 1, y1: Math.max(4, Math.min(n, 64)) * 1.1, name: "n·1(0, 1/n)", I: 1, lim: "0", note: "The mass piles up at 0 and escapes: f_n → 0 at every point, yet ∫f_n = 1. Fatou's lemma allows this (∫ lim ≤ lim ∫), but no integrable function dominates all the f_n, so dominated convergence does not apply." },
          bump: { f: x => (x >= n && x < n + 1 ? 1 : 0), x1: 260, y1: 1.4, name: "1[n, n+1) on [0, ∞)", I: 1, lim: "0", note: "A unit bump slides off to infinity: every point is eventually passed, so f_n → 0 pointwise, but ∫f_n = 1 always. The mass escapes sideways; the sup of the f_n is 1 on [1, ∞), which is not integrable." },
          spread: { f: x => (x < n ? 1 / n : 0), x1: 260, y1: 1.2, name: "(1/n)·1[0, n) on [0, ∞)", I: 1, lim: "0", note: "The mass spreads thinner and wider: f_n → 0 uniformly, yet ∫f_n = 1. Even uniform convergence does not let limits pass through integrals on an infinite measure space." },
          dom: { f: x => (x <= 1 ? Math.pow(x, n) : 0), x1: 1, y1: 1.3, name: "xⁿ on [0, 1]", I: 1 / (n + 1), lim: "0", note: "Dominated by the integrable constant 1, so dominated convergence applies: xⁿ → 0 for x < 1 (the single point x = 1 has measure 0), and ∫xⁿ = 1/(n + 1) → 0 = ∫ lim." },
        };
        const Q = seqs[S.seq] || seqs.escape;
        const A = boxIn(a, 0, Q.x1, 0, Q.y1, 40, 18, 12, 38);
        axes(k, A, { xs: Q.x1 > 1 ? [0, 100, 200] : [0, 0.5, 1], ys: [0, +(Q.y1 / 2.2).toFixed(1)], fx: v => fmt(v, Q.x1 > 1 ? 0 : 1), fy: v => fmt(v, Q.y1 > 3 ? 0 : 1), xl: "x", grid: true });
        k.fillStyle = alpha(C.accent, 0.35);
        const N = 1200; for (let i = 0; i < N; i++) { const x = Q.x1 * (i + 0.5) / N, y = Math.min(Q.f(x), Q.y1); if (y > 0) k.fillRect(A.X(Q.x1 * i / N), A.Y(y), A.X(Q.x1 / N) - A.X(0) + 0.6, A.Y(0) - A.Y(y)); }
        curve(k, A, Q.f, 0, Q.x1, C.accent, 2, { n: 1200 });
        if (S.seq === "escape" && n > Q.y1) label(k, `height ${n} (clipped)`, A.X(1 / n) + 6, A.top + 10, { size: 10, color: C.accent });
        label(k, `f_n = ${Q.name}`, A.left + 6, A.top - 4, { size: 11, color: C.muted });
        // Right: ∫f_m for m = 1..256 against ∫ lim = 0.
        const B = boxIn(b, 0, 8, 0, 1.15, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 2, 4, 6, 8], ys: [0, 0.5, 1], fx: v => String(2 ** v), fy: v => fmt(v, 1), xl: "n (log scale)", grid: true });
        curve(k, B, t => (S.seq === "dom" ? 1 / (2 ** t + 1) : 1), 0, 8, C.accent, 2.4);
        curve(k, B, () => 0, 0, 8, C.ink, 2, { dash: [5, 4] });
        L.dot(k, B.X(Math.log2(n)), B.Y(Q.I), 6, C.accent, C.panel, 2);
        label(k, "∫f_n (orange) · ∫ lim f_n (dashed)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `n = <b>${n}</b>: ∫f_n = <b>${fmt(Q.I, 4)}</b>, while lim f_n = ${Q.lim} pointwise. ${Q.note}`;
      } else {
        const mu = 3 * S.u; if (ou) ou.textContent = `μ = ${fmt(mu, 2)}`;
        const A = boxIn(a, -4, 7, 0, 0.45, 30, 18, 12, 38);
        axes(k, A, { xs: [-4, -2, 0, 2, 4, 6], ys: [], fx: v => fmt(v, 0), xl: "x" });
        k.fillStyle = alpha(C.data, 0.18); k.beginPath(); k.moveTo(A.X(-4), A.Y(0));
        for (let i = 0; i <= 200; i++) { const x = -4 + 11 * i / 200; k.lineTo(A.X(x), A.Y(npdf(x, mu))); } k.lineTo(A.X(7), A.Y(0)); k.fill();
        curve(k, A, x => npdf(x), -4, 7, C.ink, 2.2);
        curve(k, A, x => npdf(x, mu), -4, 7, C.data, 2.2);
        label(k, "P = N(0, 1) (black) · Q = N(μ, 1) (blue)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: the weight dP/dQ on a log scale.
        const B = boxIn(b, -4, 7, -8, 5, 34, 18, 12, 38);
        axes(k, B, { xs: [-4, -2, 0, 2, 4, 6], ys: [-8, -4, 0, 4], fx: v => fmt(v, 0), fy: v => (v === 0 ? "1" : `e^${v}`), xl: "x", grid: true });
        curve(k, B, x => -mu * x + mu * mu / 2, -4, 7, C.accent, 2.4);
        label(k, "dP/dQ(x) = exp(−μx + μ²/2), log scale", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const ess = Math.exp(-mu * mu), kl = mu * mu / 2;
        out.innerHTML = `A density is a Radon–Nikodym derivative. Sampling from Q and weighting by w = dP/dQ gives E<sub>P</sub>[f] = E<sub>Q</sub>[w f]. Here KL(P‖Q) = μ²/2 = <b>${fmt(kl, 2)}</b>, the weights have variance e^(μ²) − 1 = <b>${fmt(Math.exp(mu * mu) - 1, mu > 2 ? 0 : 2)}</b>, and the effective sample size is about e^(−μ²) = <b>${fmt(100 * ess, ess < 0.01 ? 2 : 1)}%</b> of the draws. `
          + `When Q puts little mass where P lives, a few huge weights dominate. If Q gave zero mass to a set P charges, no density would exist at all.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
