// Scene for the Kolmogorov complexity tour (math/information/kolmogorov-complexity): an adaptive code against the entropy
// of a coin, a mixture over periodic patterns predicting a hidden rule, and MDL choosing a polynomial degree.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, curve } = L;
  const h2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));

  // Mixture over periodic patterns of period L <= 6 with weight 2^-(2L+1), plus a KT coin with weight 1/2.
  const HYP = []; for (let Lp = 1; Lp <= 6; Lp++) for (let m = 0; m < 1 << Lp; m++) HYP.push({ Lp, bits: Array.from({ length: Lp }, (_, i) => (m >> i) & 1), w: 2 ** -(2 * Lp + 1) });
  function mixture(seq) {
    const w = HYP.map(h => h.w); let wc = 0.5, n0 = 0, n1 = 0, loss = 0, kt = 0;
    const probs = [], cum = [], ktc = [], alive = [];
    seq.forEach((b, t) => {
      const p1c = (n1 + 0.5) / (n0 + n1 + 1); let m1 = wc * p1c, tot = wc;
      HYP.forEach((h, i) => { if (w[i] > 0) { tot += w[i]; if (h.bits[t % h.Lp] === 1) m1 += w[i]; } });
      const p = b ? m1 / tot : 1 - m1 / tot; probs.push(p); loss -= Math.log2(p); cum.push(loss);
      kt -= Math.log2(b ? p1c : 1 - p1c); ktc.push(kt);
      HYP.forEach((h, i) => { if (h.bits[t % h.Lp] !== b) w[i] = 0; });
      wc *= b ? p1c : 1 - p1c; n1 += b; n0 += 1 - b;
      alive.push(w.filter(v => v > 0).length);
    });
    return { probs, cum, ktc, alive };
  }

  // Least squares in the Legendre basis on [-1, 1] by normal equations (well conditioned up to degree 10).
  function legendre(x, d) { const P = [1, x]; for (let j = 1; j < d; j++) P.push(((2 * j + 1) * x * P[j] - j * P[j - 1]) / (j + 1)); return P.slice(0, d + 1); }
  function fit(xs, ys, d) {
    const A = Array.from({ length: d + 1 }, () => new Array(d + 2).fill(0));
    xs.forEach((x, i) => { const P = legendre(x, d); for (let r = 0; r <= d; r++) { for (let c = 0; c <= d; c++) A[r][c] += P[r] * P[c]; A[r][d + 1] += P[r] * ys[i]; } });
    for (let c = 0; c <= d; c++) { let piv = c; for (let r = c + 1; r <= d; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r; [A[c], A[piv]] = [A[piv], A[c]];
      for (let r = 0; r <= d; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= d + 1; j++) A[r][j] -= f * A[c][j]; } }
    const coef = A.map((row, i) => row[d + 1] / row[i]);
    const f = x => legendre(x, d).reduce((s, p, i) => s + p * coef[i], 0);
    return { f, rss: xs.reduce((s, x, i) => s + (f(x) - ys[i]) ** 2, 0) };
  }
  const truth = x => x ** 3 - 0.5 * x;

  L.register("kcplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "code", u: 0.2 };
    let seed = 5, cKey = "", cRun = null, pKey = -1, pRun = null, pat = null, mKey = -1, mRun = null;
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      if (S.mode === "code") {
        const th = 0.01 + 0.49 * S.u, n = 4096; if (ou) ou.textContent = `θ = ${fmt(th, 2)}`;
        const key = `${th.toFixed(2)},${seed}`;
        if (key !== cKey) { const g = rng(seed * 131 + Math.round(th * 100)), x = []; let n1 = 0, l = 0; const per = [];
          for (let t = 0; t < n; t++) { const bit = g() < th ? 1 : 0, p1 = (n1 + 0.5) / (t + 1); l -= Math.log2(bit ? p1 : 1 - p1); n1 += bit; x.push(bit); if ((t + 1) % 32 === 0) per.push([t + 1, l / (t + 1)]); }
          cRun = { x, per, l, n1 }; cKey = key; }
        // Left: the 4096 flips as a 64 × 64 image.
        const side = Math.min(a.w - 20, a.h - 30), cs = side / 64, x0 = a.x + (a.w - side) / 2, y0 = a.y + 22;
        k.fillStyle = alpha(C.muted, 0.12); k.fillRect(x0, y0, side, side);
        k.fillStyle = C.data; cRun.x.forEach((v, i) => { if (v) k.fillRect(x0 + (i % 64) * cs, y0 + Math.floor(i / 64) * cs, Math.max(1, cs), Math.max(1, cs)); });
        label(k, `4096 flips, ${cRun.n1} heads`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
        // Right: bits per flip of the adaptive (KT) code as it reads the string, against H(θ).
        const B = boxIn(b, 0, n, 0, 1.2, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 2048, 4096], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "flips read", grid: true });
        curve(k, B, () => 1, 0, n, C.muted, 1.4, { dash: [2, 4] });
        curve(k, B, () => h2(th), 0, n, C.ink, 1.6, { dash: [5, 4] });
        path(k, B, cRun.per, C.accent, 2.6);
        label(k, "bits per flip: KT orange · H(θ) dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const kn = cRun.n1 / n, ideal = n * h2(kn) + 0.5 * Math.log2(n);
        out.innerHTML = `An adaptive code, which learns the bias as it goes, describes these 4096 flips in <b>${fmt(cRun.l, 0)}</b> bits, against ${fmt(n * h2(th), 0)} for nH(θ) and 4096 raw. `
          + `It is within a bit of nH(k/n) + ½log₂n = ${fmt(ideal, 0)}: the ½log₂n is the price of learning θ. For a typical string from this source, K(x) is about nH.`;
      } else if (S.mode === "predict") {
        if (pKey !== seed) { const g = rng(seed * 71 + 3), Lp = 2 + Math.floor(g() * 5); pat = Array.from({ length: Lp }, () => (g() < 0.5 ? 1 : 0)); if (pat.every(v => v === pat[0])) pat[Lp - 1] = 1 - pat[0];
          pRun = mixture(Array.from({ length: 120 }, (_, t) => pat[t % Lp])); pKey = seed; }
        const T = Math.max(1, Math.round(4 + 116 * S.u)), Lp = pat.length, bound = 2 * Lp + 1; if (ou) ou.textContent = `t = ${T}`;
        // Left: the sequence; each cell shaded by the probability the mixture gave to the bit that came.
        const cols = 20, cw = (a.w - 20) / cols, ch = Math.min(cw, (a.h - 40) / 6), x0 = a.x + 10, y0 = a.y + 24;
        for (let t = 0; t < 120; t++) { const x = x0 + (t % cols) * cw, y = y0 + Math.floor(t / cols) * ch;
          if (t >= T) { k.strokeStyle = alpha(C.muted, 0.3); k.strokeRect(x + 1, y + 1, cw - 2, ch - 2); continue; }
          const p = pRun.probs[t]; k.fillStyle = p > 0.9 ? alpha(C.data, 0.8) : p > 0.5 ? alpha(C.data, 0.4) : alpha(C.accent, 0.85); k.fillRect(x + 1, y + 1, cw - 2, ch - 2);
          label(k, String(pat[t % Lp]), x + cw / 2, y + ch / 2 + 1, { align: "center", base: "middle", size: 10, color: C.panel }); }
        label(k, "blue: predicted well · orange: surprised", a.x + 4, a.y + 12, { size: 11, color: C.muted });
        // Right: cumulative log-loss of the mixture against the bound, and of a coin model.
        const B = boxIn(b, 0, 120, 0, 40, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 60, 120], ys: [0, 20, 40], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "bits seen t", grid: true });
        curve(k, B, () => bound, 0, 120, C.accent, 1.6, { dash: [5, 4] });
        path(k, B, pRun.ktc.slice(0, T).map((v, t) => [t + 1, v]), C.muted, 1.8);
        path(k, B, pRun.cum.slice(0, T).map((v, t) => [t + 1, v]), C.data, 2.6);
        label(k, "bits lost: mixture blue · coin grey", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `The hidden rule repeats <b>${pat.join("")}</b> (Resample picks another). The predictor mixes every pattern of period up to 6, each weighted 2^−(2L+1), and a coin. `
          + `After ${T} bits it has lost <b>${fmt(pRun.cum[T - 1], 2)}</b> bits in total and ${pRun.alive[T - 1]} pattern${pRun.alive[T - 1] === 1 ? " remains" : "s remain"}; it can never lose more than ${bound} bits, the description length of the rule (dashed). The coin model has lost ${fmt(pRun.ktc[T - 1], 1)}.`;
      } else {
        if (mKey !== seed) { const g = rng(seed * 17 + 9), xs = [], ys = []; for (let i = 0; i < 40; i++) { const x = 2 * g() - 1; xs.push(x); ys.push(truth(x) + 0.15 * gauss(g)); }
          const fits = []; for (let d = 0; d <= 10; d++) fits.push(fit(xs, ys, d));
          const rmin = Math.min(...fits.map(f => f.rss)), rows = fits.map((f, d) => { const data = 20 * Math.log2(f.rss / rmin), model = (d + 1) / 2 * Math.log2(40); return { d, data, model, tot: data + model }; });
          const best = rows.reduce((p, q) => (q.tot < p.tot ? q : p)); mRun = { xs, ys, fits, rows, best }; mKey = seed; }
        const d = Math.round(10 * S.u); if (ou) ou.textContent = `degree ${d}`;
        // Left: data, the chosen fit and the truth.
        const A = boxIn(a, -1, 1, -1, 1, 40, 18, 12, 38);
        axes(k, A, { xs: [-1, 0, 1], ys: [-1, 0, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "x", grid: true });
        curve(k, A, truth, -1, 1, C.ink, 1.4, { dash: [5, 4] });
        curve(k, A, mRun.fits[d].f, -1, 1, d === mRun.best.d ? C.data : C.accent, 2.4, { n: 300 });
        mRun.xs.forEach((x, i) => L.dot(k, A.X(x), A.Y(mRun.ys[i]), 3.2, C.ink));
        label(k, `degree ${d} fit · truth dashed`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: description length against degree.
        const top = Math.max(60, Math.ceil(Math.max(...mRun.rows.map(r => r.tot)) / 20) * 20);
        const B = boxIn(b, -0.5, 10.5, 0, top, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [0, top / 2, top], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "degree", grid: true });
        path(k, B, mRun.rows.map(r => [r.d, r.model]), C.muted, 1.6, [5, 4]);
        path(k, B, mRun.rows.map(r => [r.d, r.data]), C.accent, 1.8);
        path(k, B, mRun.rows.map(r => [r.d, r.tot]), C.data, 2.6);
        L.dot(k, B.X(mRun.best.d), B.Y(mRun.best.tot), 6, C.data, C.panel, 2);
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(d), B.top); k.lineTo(B.X(d), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, "total blue · data orange · model dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const r = mRun.rows[d];
        out.innerHTML = `Forty noisy points from a cubic. Degree ${d} costs ${fmt(r.model, 1)} bits to state (½log₂40 per coefficient) and ${fmt(r.data, 1)} extra bits for the residuals, compared with the best fit. `
          + `The total is smallest at degree <b>${mRun.best.d}</b>: beyond that, each coefficient saves fewer bits on the data than it costs. Drag to degree 10 to see what overfitting costs.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
