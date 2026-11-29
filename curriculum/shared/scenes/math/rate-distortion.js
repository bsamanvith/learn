// Scene for the rate–distortion tour (math/information/rate-distortion): the Gaussian R(D) line against
// real quantisers, the binary source, and reverse water-filling over independent Gaussians.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve, path } = L;
  const h2 = e => (e <= 0 || e >= 1 ? 0 : -e * Math.log2(e) - (1 - e) * Math.log2(1 - e));
  const npdf = (x, v) => Math.exp(-x * x / (2 * v)) / Math.sqrt(2 * Math.PI * v);
  // Lloyd–Max quantisers of N(0, 1) at 1–4 bits: (rate, SNR in dB), from sims/rate_distortion.py.
  const LLOYD = [[1, 4.40], [2, 9.30], [3, 14.62], [4, 20.22]];
  // Uniform quantiser with entropy coding: (entropy in bits, SNR in dB).
  const UNI = [[0.701, 1.88], [0.957, 3.06], [1.241, 4.81], [1.508, 6.71], [1.764, 8.51], [2.105, 10.79], [2.407, 12.73], [2.805, 15.23], [3.211, 17.73], [3.653, 20.42], [4.051, 22.83], [4.523, 25.69]];
  const VAR = [4, 2, 1, 0.25], DMAXW = VAR.reduce((s, v) => s + v, 0);
  function water(Dt) {
    let lo = 0, hi = Math.max(...VAR);
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; VAR.reduce((s, v) => s + Math.min(m, v), 0) < Dt ? (lo = m) : (hi = m); }
    const lam = (lo + hi) / 2, Di = VAR.map(v => Math.min(lam, v)), Ri = VAR.map((v, i) => 0.5 * Math.log2(v / Di[i]));
    return { lam, Di, Ri, R: Ri.reduce((s, v) => s + v, 0) };
  }

  L.register("rdcurve", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "gauss", u: 0.25 };
    knobs(root, S, 2);
    wire(root, S, {});
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.42, narrow: 1.65 });
      if (S.mode === "gauss") {
        const R = 0.05 + 4.45 * S.u, D = 2 ** (-2 * R), snr = 10 * Math.log10(1 / D);
        if (ou) ou.textContent = `R = ${fmt(R, 2)}`;
        const A = boxIn(a, 0, 4.6, 0, 28, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2, 3, 4], ys: [0, 6, 12, 18, 24], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "rate (bits per sample)", grid: true });
        curve(k, A, r => 20 * r * Math.log10(2), 0, 4.6, C.ink, 2.4);
        path(k, A, UNI, C.data, 1.8, [5, 4]);
        for (const [r, s] of LLOYD) L.dot(k, A.X(r), A.Y(s), 4.5, C.data, C.panel, 1.5);
        L.dot(k, A.X(R), A.Y(snr), 6, C.accent, C.panel, 2);
        label(k, "SNR (dB)", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        label(k, "line: R(D) bound · dots: Lloyd–Max", A.left + A.width - 4, A.top + A.height - 22, { align: "right", size: 10, color: C.muted });
        label(k, "dashed: uniform + entropy coding", A.left + A.width - 4, A.top + A.height - 8, { align: "right", size: 10, color: C.muted });
        // Right: source vs optimal reconstruction.
        const B = boxIn(b, -3.5, 3.5, 0, 0.62, 30, 18, 12, 38);
        axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [], fx: v => fmt(v, 0), xl: "x" });
        curve(k, B, x => npdf(x, 1), -3.5, 3.5, C.ink, 1.8, { dash: [5, 4] });
        if (1 - D > 0.02) curve(k, B, x => npdf(x, 1 - D), -3.5, 3.5, C.accent, 2.4);
        label(k, "dashed: source · solid: reconstruction", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Gaussian source, squared error. At R = <b>${fmt(R, 2)}</b> bits, the best possible distortion is D = 2^(−2R) = <b>${fmt(D, 4)}</b> (SNR ${fmt(snr, 1)} dB). `
          + `The optimal reconstruction is shrunk to variance 1 − D, with independent error of variance D. A 1-bit quantiser gets D = 0.363 against 0.25; entropy-coded uniform quantisers trail the bound by 1.53 dB at high rate.`;
      } else if (S.mode === "binary") {
        const D = Math.max(0.001, 0.5 * S.u), R5 = 1 - h2(D), R2 = D < 0.2 ? h2(0.2) - h2(D) : 0;
        if (ou) ou.textContent = `D = ${fmt(D, 3)}`;
        const A = boxIn(a, 0, 0.5, 0, 1.05, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "distortion D (bit error rate)", grid: true });
        curve(k, A, d => 1 - h2(d), 0.0005, 0.5, C.ink, 2.4);
        curve(k, A, d => (d < 0.2 ? h2(0.2) - h2(d) : 0), 0.0005, 0.5, C.data, 1.8);
        curve(k, A, d => 1 - 2 * d, 0, 0.5, alpha(C.muted, 0.9), 1.2, { dash: [5, 4] });
        L.dot(k, A.X(D), A.Y(R5), 6, C.accent, C.panel, 2);
        L.dot(k, A.X(D), A.Y(R2), 4.5, C.data, C.panel, 1.5);
        label(k, "rate R (bits)", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        label(k, "solid: fair bits · blue: P(1) = 0.2", A.left + A.width - 4, A.top + 8, { align: "right", size: 10, color: C.muted });
        label(k, "dashed: drop bits and guess", A.left + A.width - 4, A.top + 22, { align: "right", size: 10, color: C.muted });
        // Right: the backward test channel for fair bits.
        const cx0 = b.x + b.w * 0.22, cx1 = b.x + b.w * 0.78, y0 = b.y + b.h * 0.3, y1 = b.y + b.h * 0.72;
        label(k, "X̂ (sent)", cx0, b.y + 14, { align: "center", size: 11, color: C.muted });
        label(k, "X (source)", cx1, b.y + 14, { align: "center", size: 11, color: C.muted });
        const arrow = (xa, ya, xb, yb, w, col) => { k.strokeStyle = col; k.lineWidth = w; k.beginPath(); k.moveTo(xa, ya); k.lineTo(xb, yb); k.stroke(); };
        arrow(cx0 + 16, y0, cx1 - 16, y0, 1 + 8 * (1 - D), alpha(C.ink, 0.6)); arrow(cx0 + 16, y1, cx1 - 16, y1, 1 + 8 * (1 - D), alpha(C.ink, 0.6));
        arrow(cx0 + 16, y0, cx1 - 16, y1, 1 + 8 * D, C.accent); arrow(cx0 + 16, y1, cx1 - 16, y0, 1 + 8 * D, C.accent);
        for (const [x, y, t] of [[cx0, y0, "0"], [cx0, y1, "1"], [cx1, y0, "0"], [cx1, y1, "1"]]) { L.dot(k, x, y, 14, C.panel, C.ink, 1.5); label(k, t, x, y, { align: "center", base: "middle", size: 13, color: C.ink }); }
        label(k, `1 − D = ${fmt(1 - D, 3)}`, (cx0 + cx1) / 2, y0 - 12, { align: "center", size: 11, color: C.ink });
        label(k, `crossed: D = ${fmt(D, 3)}`, (cx0 + cx1) / 2, y1 + 26, { align: "center", size: 11, color: C.accent });
        label(k, "fair coin in, flip with probability D", (cx0 + cx1) / 2, y1 + 44, { align: "center", size: 11, color: C.muted });
        out.innerHTML = `Fair bits with Hamming distortion: R(D) = 1 − H(D) = <b>${fmt(R5, 3)}</b> bits at D = <b>${fmt(D, 3)}</b>; for bits with P(1) = 0.2, R(D) = H(0.2) − H(D) = ${fmt(R2, 3)}. `
          + `Sending half the bits and guessing the rest (dashed) gives D = 0.25 at rate 0.5; the optimum at rate 0.5 is D = 0.110. The right panel is the optimal "test channel": the error looks like independent flips.`;
      } else {
        const Dt = 0.05 + (DMAXW - 0.05) * S.u, W = water(Dt);
        if (ou) ou.textContent = `D = ${fmt(Dt, 2)}`;
        const A = boxIn(a, 0, DMAXW, 0, 9, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2, 3, 4, 5, 6, 7], ys: [0, 2, 4, 6, 8], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "total distortion D", grid: true });
        const pts = []; for (let i = 1; i <= 160; i++) { const d = DMAXW * i / 160; pts.push([d, water(d).R]); }
        path(k, A, pts, C.ink, 2.4);
        L.dot(k, A.X(Dt), A.Y(W.R), 6, C.accent, C.panel, 2);
        label(k, "total rate R (bits)", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        // Right: the four variances with the water level.
        const B = boxIn(b, -0.5, 3.5, 0, 4.6, 30, 18, 12, 38);
        axes(k, B, { xs: [], ys: [0, 1, 2, 3, 4], fy: v => fmt(v, 0), xl: "" });
        const w = 0.6 * (B.X(1) - B.X(0));
        VAR.forEach((v, i) => {
          const x = B.X(i) - w / 2;
          k.fillStyle = alpha(C.data, 0.35); k.fillRect(x, B.Y(W.Di[i]), w, B.Y(0) - B.Y(W.Di[i]));
          if (v > W.Di[i]) { k.fillStyle = alpha(C.accent, 0.55); k.fillRect(x, B.Y(v), w, B.Y(W.Di[i]) - B.Y(v)); }
          k.strokeStyle = C.ink; k.lineWidth = 1.2; k.strokeRect(x, B.Y(v), w, B.Y(0) - B.Y(v));
          label(k, `σ² = ${fmt(v, 2)}`, B.X(i), B.Y(0) + 15, { align: "center", size: 10, color: C.muted });
          label(k, `${fmt(W.Ri[i], 2)} bits`, B.X(i), B.Y(v) - 6, { align: "center", size: 11, color: W.Ri[i] > 0 ? C.accent : C.muted });
        });
        k.strokeStyle = C.data; k.lineWidth = 2; k.setLineDash([6, 4]); k.beginPath(); k.moveTo(B.left, B.Y(W.lam)); k.lineTo(B.left + B.width, B.Y(W.lam)); k.stroke(); k.setLineDash([]);
        out.innerHTML = `Four independent Gaussians with variances 4, 2, 1, 0.25 and total squared error D = <b>${fmt(Dt, 2)}</b>; water level λ = <b>${fmt(W.lam, 3)}</b> (dashed). Each component gets distortion min(λ, σ²) and rate ½log₂(σ²/Dᵢ): total <b>${fmt(W.R, 3)}</b> bits. `
          + "Components below the water level get no bits at all: describe the high-variance directions and drop the rest. That is PCA, derived as optimal compression.";
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
