// Scene for the information inequalities tour (math/information/information-inequalities): data processing along a
// chain of noisy copies, Fano's bound on the error of any guess, and Pinsker against the exact best test.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const h2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  const fanoF = (q, M) => h2(q) + q * Math.log2(M - 1);
  function fanoMin(Hc, M) { // smallest Pe with h(Pe) + Pe log(M - 1) >= Hc, by bisection on [0, (M - 1)/M]
    if (Hc <= 0) return 0; let lo = 0, hi = (M - 1) / M; if (Hc >= Math.log2(M)) return hi;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; fanoF(mid, M) < Hc ? (lo = mid) : (hi = mid); }
    return hi;
  }
  const kl = (a, b) => [[a, b], [1 - a, 1 - b]].reduce((s, [x, y]) => s + (x > 0 ? x * Math.log(x / y) : 0), 0);
  function lgamma(n) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; }
  const LG = Array.from({ length: 401 }, (_, n) => lgamma(n));
  function bestTest(n, a, b) { // (1 - TV(Bin(n, a), Bin(n, b)))/2, exactly
    let tv = 0;
    for (let j = 0; j <= n; j++) { const c = LG[n] - LG[j] - LG[n - j]; tv += Math.abs(Math.exp(c + j * Math.log(a) + (n - j) * Math.log(1 - a)) - Math.exp(c + j * Math.log(b) + (n - j) * Math.log(1 - b))); }
    return (1 - tv / 2) / 2;
  }
  const MS = [4, 16, 64, 1024];

  L.register("iqplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "dpi", u: 0.2 };
    let seed = 3, mi = 1, tKey = "", tRun = null;
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; mi = (mi + 1) % MS.length; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      if (S.mode === "dpi") {
        const p = Math.round((0.01 + 0.44 * S.u) * 100) / 100, eta = (1 - 2 * p) ** 2; if (ou) ou.textContent = `p = ${fmt(p, 2)}`;
        // Left: a 32-bit message copied through a chain of BSC(p); cells that differ from the original are orange.
        const g = rng(seed * 977 + Math.round(p * 1000)), R = 9, Nb = 32;
        const rows = [Array.from({ length: Nb }, () => (g() < 0.5 ? 1 : 0))];
        for (let r = 1; r < R; r++) rows.push(rows[r - 1].map(v => (g() < p ? 1 - v : v)));
        const x0 = a.x + 34, cw = (a.w - 44) / Nb, y0 = a.y + 22, ch = Math.min(22, (a.h - 40) / R);
        rows.forEach((row, r) => {
          label(k, r ? `Y${r}` : "X", a.x + 26, y0 + r * ch + ch / 2, { align: "right", base: "middle", size: 11, color: r ? C.muted : C.ink });
          row.forEach((v, j) => { const bad = v !== rows[0][j]; k.fillStyle = bad ? alpha(C.accent, 0.85) : v ? alpha(C.data, 0.7) : alpha(C.muted, 0.15); k.fillRect(x0 + j * cw + 0.5, y0 + r * ch + 1, Math.max(1, cw - 1), ch - 2); });
        });
        label(k, "copies of a message · orange = changed", a.x + 4, a.y + 12, { size: 11, color: C.muted });
        // Right: I(X; Y_k) for a fair bit, with the strong data processing envelope.
        const I = k1 => 1 - h2((1 - (1 - 2 * p) ** k1) / 2), I1 = I(1);
        const B = boxIn(b, 0.5, 8.5, 0, 1, 40, 18, 12, 38);
        axes(k, B, { xs: [1, 2, 3, 4, 5, 6, 7, 8], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "copies k", grid: true });
        for (let j = 1; j <= 8; j++) { const w = (B.X(1) - B.X(0.5)) * 1.2; k.fillStyle = alpha(C.data, 0.75); k.fillRect(B.X(j) - w / 2, B.Y(I(j)), w, B.Y(0) - B.Y(I(j))); }
        curve(k, B, x => I1 * eta ** (x - 1), 1, 8.5, C.accent, 2, { dash: [5, 4] });
        label(k, "I(X; Yₖ) in bits · bound η^(k−1)·I₁", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Each copy flips every bit with probability ${fmt(p, 2)}. Data processing says the information about the original can only fall: from <b>${fmt(I1, 3)}</b> bits after one copy to <b>${fmt(I(8), 4)}</b> after eight. `
          + `It falls geometrically, by at most the factor η = (1 − 2p)² = <b>${fmt(eta, 3)}</b> per copy (dashed): the strong data processing inequality.`;
      } else if (S.mode === "fano") {
        const M = MS[mi], LM = Math.log2(M), Hc = S.u * LM, pe = fanoMin(Hc, M), qmax = (M - 1) / M;
        if (ou) ou.textContent = `H(X|Y) = ${fmt(Hc, 2)} bits`;
        // Left: Fano's function of the error, the leftover uncertainty, and the forbidden region.
        const A = boxIn(a, 0, 1, 0, Math.ceil(LM), 40, 18, 12, 38);
        axes(k, A, { xs: [0, 0.5, 1], ys: [0, Math.ceil(LM) / 2, Math.ceil(LM)], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "error probability Pₑ", grid: true });
        k.fillStyle = alpha(C.accent, 0.12); k.fillRect(A.X(0), A.top, A.X(pe) - A.X(0), A.height);
        curve(k, A, q => fanoF(q, M), 0, qmax, C.data, 2.4);
        curve(k, A, () => Hc, 0, 1, C.ink, 1.4, { dash: [5, 4] });
        L.dot(k, A.X(pe), A.Y(Hc), 6, C.accent, C.panel, 2);
        label(k, `h(Pₑ) + Pₑ log₂ ${M - 1} · shade: ruled out`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: the bound against the leftover fraction H(X|Y)/log M, for several M, and the weak form.
        const B = boxIn(b, 0, 1, 0, 1, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "H(X|Y) / log₂ M", grid: true });
        MS.forEach((m, j) => curve(k, B, f => fanoMin(f * Math.log2(m), m), 0, 1, m === M ? C.accent : alpha(C.muted, 0.55), m === M ? 2.6 : 1.4, { n: 120 }));
        curve(k, B, f => 1 - ((1 - f) * LM + 1) / LM, 0, 1, C.ink, 1.4, { dash: [5, 4] });
        L.dot(k, B.X(S.u), B.Y(pe), 6, C.accent, C.panel, 2);
        label(k, `min Pₑ, M = ${M} orange · weak dashed`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `X is one of <b>${M}</b> equally likely values (Resample changes M). After seeing the data, ${fmt(Hc, 2)} of its ${fmt(LM, 1)} bits are still unknown. `
          + `Fano: <b>every</b> estimator is wrong with probability at least <b>${fmt(pe, 3)}</b>. The weak form 1 − (I + 1)/log₂ M gives ${fmt(Math.max(0, 1 - ((LM - Hc) + 1) / LM), 3)}; it is close when M is large.`;
      } else {
        const q = 0.5 + 0.45 * Math.max(0.02, S.u), K = kl(0.5, q), tv = q - 0.5; if (ou) ou.textContent = `q = ${fmt(q, 3)}`;
        const key = q.toFixed(3); if (key !== tKey) { tRun = []; for (let n = 0; n <= 200; n += 2) tRun.push([n, bestTest(n, 0.5, q)]); tKey = key; }
        // Left: TV against KL for all pairs Bern(1/2), Bern(q), with Pinsker and Bretagnolle–Huber.
        const A = boxIn(a, 0, 2, 0, 1, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "KL in nats", grid: true });
        curve(k, A, x => Math.sqrt(x / 2), 0, 2, C.accent, 2.2);
        curve(k, A, x => Math.sqrt(1 - Math.exp(-x)), 0, 2, C.ink, 1.6, { dash: [5, 4] });
        const pts = []; for (let r = 0; r <= 300; r++) { const qq = 0.5 + 0.4999 * r / 300; pts.push([kl(0.5, qq), qq - 0.5]); }
        path(k, A, pts, C.data, 2.4);
        L.dot(k, A.X(Math.min(K, 2)), A.Y(tv), 6, C.data, C.panel, 2);
        label(k, "TV blue · Pinsker orange · BH dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: the best test with n flips, exactly, against the two lower bounds.
        const B = boxIn(b, 0, 200, 0, 0.5, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 100, 200], ys: [0, 0.25, 0.5], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "number of flips n", grid: true });
        curve(k, B, n => Math.max(0, (1 - Math.sqrt(n * K / 2)) / 2), 0, 200, C.accent, 2);
        curve(k, B, n => Math.exp(-n * K) / 4, 0, 200, C.ink, 1.6, { dash: [5, 4] });
        path(k, B, tRun, C.data, 2.6);
        label(k, "best test error blue · bounds below", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const e50 = tRun[25][1];
        out.innerHTML = `Tell a fair coin from one with heads probability ${fmt(q, 3)}. One flip: TV = <b>${fmt(tv, 3)}</b>, KL = ${fmt(K, 4)} nats, and Pinsker's √(KL/2) = ${fmt(Math.sqrt(K / 2), 3)}. `
          + `With 50 flips the best possible test still errs ${fmt(100 * e50, 1)}% of the time. KL adds up over flips, so roughly 1/KL ≈ <b>${fmt(1 / K, 0)}</b> flips are needed before any test is reliable.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
