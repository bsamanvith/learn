// Scene for the channel-capacity tour (math/information/channel-capacity): capacities of simple binary channels,
// the error of random codes against rate (averaged exactly over the random codebook) and water-filling.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, path, curve } = L;
  const H2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  const P = 0.11, CAP = 1 - H2(P), NSET = [16, 64, 256, 1024];
  const lgam = (() => { const t = [0]; for (let i = 1; i <= 1025; i++) t.push(t[i - 1] + Math.log(i)); return t; })();
  // Binomial(n, 1/2) tails in log space, accurate at both ends.
  function halfTables(n) {
    const half = [], up = new Array(n + 2).fill(0), lo = new Array(n + 2).fill(0);
    for (let k = 0; k <= n; k++) half.push(Math.exp(lgam[n] - lgam[k] - lgam[n - k] - n * Math.LN2));
    for (let k = n; k >= 0; k--) up[k] = up[k + 1] + half[k];
    for (let k = 1; k <= n + 1; k++) lo[k] = lo[k - 1] + half[k - 1];
    const logGe = k => (k > n ? -Infinity : lo[k] < 0.5 ? Math.log1p(-lo[k]) : Math.log(up[k]));
    return { half, logGe };
  }
  const TABLES = {};
  const tab = n => TABLES[n] || (TABLES[n] = halfTables(n));
  // Block error of a random code of rate R with ML decoding on the BSC(P), averaged over the codebook.
  function randErr(n, R) {
    const M = 2 ** (n * R), { half, logGe } = tab(n); let ok = 0;
    for (let d = 0; d <= n; d++) {
      const pd = Math.exp(lgam[n] - lgam[d] - lgam[n - d] + d * Math.log(P) + (n - d) * Math.log(1 - P));
      if (pd < 1e-300) continue;
      const lab = logGe(d), la = logGe(d + 1), head = M * lab;
      if (head < -700) continue;
      const B = half[d];
      const c = B * M < 1e-300 ? Math.exp((M - 1) * lab) : Math.exp(head) * (-Math.expm1(la === -Infinity ? -Infinity : M * (la - lab))) / (M * B);
      ok += pd * c;
    }
    return Math.min(1, Math.max(0, 1 - ok));
  }
  const RGRID = Array.from({ length: 81 }, (_, i) => 0.1 + 0.01 * i);
  let CURVES = null;
  const curves = () => CURVES || (CURVES = NSET.map(n => RGRID.map(R => [R, randErr(n, R)])));
  const NOISE = [0.5, 1, 1.5, 2.5, 4, 6];
  function waterfill(Pt) {
    let lo = 0, hi = Math.max(...NOISE) + Pt;
    for (let i = 0; i < 80; i++) { const nu = (lo + hi) / 2, s = NOISE.reduce((a, x) => a + Math.max(nu - x, 0), 0); if (s > Pt) hi = nu; else lo = nu; }
    const nu = (lo + hi) / 2, pw = NOISE.map(x => Math.max(nu - x, 0));
    return { nu, pw, cap: pw.reduce((a, p, i) => a + 0.5 * Math.log2(1 + p / NOISE[i]), 0) };
  }
  const equalCap = Pt => NOISE.reduce((a, x) => a + 0.5 * Math.log2(1 + Pt / NOISE.length / x), 0);

  L.register("chplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "bsc", u: 0.22 };
    knobs(root, S, 2);
    wire(root, S, {});
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      if (S.mode === "bsc") {
        const p = 0.5 * S.u; if (ou) ou.textContent = `p = ${fmt(p, 2)}`;
        const A = boxIn(a, 0, 0.5, 0, 1.05, 34, 18, 12, 38);
        axes(k, A, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "noise level p", grid: true });
        curve(k, A, x => 1 - x, 0, 0.5, C.data, 2, { dash: [5, 4] });
        curve(k, A, x => 1 - H2(x), 0, 0.5, C.accent, 2.6);
        L.dot(k, A.X(p), A.Y(1 - H2(p)), 6, C.accent, C.panel, 2);
        L.dot(k, A.X(p), A.Y(1 - p), 5, C.data, C.panel, 2);
        label(k, "capacity: BSC(p) orange · erasure(p) dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: I(X;Y) against P(X = 1) for the BSC and the Z-channel with the same p.
        const B = boxIn(b, 0, 1, 0, 1.05, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "P(X = 1)", grid: true });
        const Ib = x => H2(x * (1 - p) + (1 - x) * p) - H2(p), Iz = x => H2(x * (1 - p)) - x * H2(p);
        curve(k, B, Ib, 0, 1, C.accent, 2.4);
        curve(k, B, Iz, 0, 1, C.data, 2.4);
        let zb = 0, zv = 0; for (let x = 0; x <= 1; x += 0.001) { const v = Iz(x); if (v > zv) { zv = v; zb = x; } }
        L.dot(k, B.X(0.5), B.Y(Ib(0.5)), 5, C.accent, C.panel, 2); L.dot(k, B.X(zb), B.Y(zv), 5, C.data, C.panel, 2);
        label(k, "I(X;Y): BSC orange · Z-channel blue", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `A binary symmetric channel that flips each bit with probability ${fmt(p, 2)} has capacity 1 − H(p) = <b>${fmt(1 - H2(p), 3)}</b> bits per use, with a uniform input. Erasing instead of flipping is milder: capacity 1 − p = ${fmt(1 - p, 2)}. `
          + `A Z-channel, where only 1s are corrupted, has capacity <b>${fmt(zv, 3)}</b>, reached by sending 1 with probability ${fmt(zb, 2)}: use the noisy symbol less often.`;
      } else if (S.mode === "codes") {
        const R = 0.1 + 0.8 * S.u; if (ou) ou.textContent = `R = ${fmt(R, 2)}`;
        const CV = curves(), cols = [alpha(C.muted, 0.7), alpha(C.data, 0.6), C.data, C.accent];
        const A = boxIn(a, 0.1, 0.9, 0, 1.02, 34, 18, 12, 38);
        axes(k, A, { xs: [0.1, 0.3, 0.5, 0.7, 0.9], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "rate R (bits per use)", grid: true });
        k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(CAP), A.top); k.lineTo(A.X(CAP), A.top + A.height); k.stroke(); k.setLineDash([]);
        label(k, "C", A.X(CAP) + 4, A.top + 12, { size: 11, color: C.ink });
        const errs = NSET.map(n => randErr(n, R));
        CV.forEach((c, i) => { path(k, A, c, cols[i], i === 3 ? 2.6 : 2); L.dot(k, A.X(R), A.Y(errs[i]), 4, cols[i], C.panel, 1.5); });
        label(k, "block error, n = 16 to 1024 (orange)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: at n = 256, distance of the received word to the true codeword and to the nearest impostor.
        const n = 256, M = 2 ** (n * R), { half, logGe } = tab(n);
        const tru = [], imp = [];
        for (let d = 0; d <= 128; d++) {
          tru.push([d, Math.exp(lgam[n] - lgam[d] - lgam[n - d] + d * Math.log(P) + (n - d) * Math.log(1 - P))]);
          const g0 = M * logGe(d), g1 = M * logGe(d + 1);
          imp.push([d, Math.max(0, Math.exp(g0) - Math.exp(g1))]);
        }
        const ym = Math.max(...tru.map(q => q[1]), ...imp.map(q => q[1])) * 1.1;
        const B = boxIn(b, 0, 128, 0, ym, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 32, 64, 96, 128], ys: [0, +(ym / 2).toPrecision(1)], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "Hamming distance to the received word", grid: true });
        path(k, B, tru, C.accent, 2.4); path(k, B, imp, C.data, 2.4);
        label(k, "n = 256 · true orange · impostor blue", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `A random code with 2<sup>nR</sup> codewords, decoded to the nearest codeword, on a channel flipping 11% of bits (C = 0.5). At rate ${fmt(R, 2)} the block error is `
          + NSET.map((n, i) => `${errs[i] < 1e-4 ? (errs[i] < 1e-300 ? "≈ 0" : errs[i].toExponential(1)) : fmt(errs[i], errs[i] < 0.01 ? 4 : 3)} (n = ${n})`).join(", ") + `. ${R < CAP - 0.02 ? "Below capacity, longer blocks drive the error to zero: the true codeword sits near 0.11n, and even the nearest of the impostors is further away." : R > CAP + 0.02 ? "Above capacity, longer blocks make things worse: with so many impostors, one of them almost always lands closer than the true codeword." : "At capacity the two distance distributions overlap however long the block."}`;
      } else {
        const Pt = 12 * S.u, W = waterfill(Pt); if (ou) ou.textContent = `P = ${fmt(Pt, 1)}`;
        const A = boxIn(a, 0.4, 6.6, 0, Math.max(8, W.nu + 0.5), 34, 18, 12, 38), w = 0.8 * (A.X(1) - A.X(0));
        axes(k, A, { xs: [1, 2, 3, 4, 5, 6], ys: [0, 2, 4, 6, 8], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "sub-channel", grid: true });
        NOISE.forEach((x, i) => {
          k.fillStyle = alpha(C.muted, 0.5); k.fillRect(A.X(i + 1) - w / 2, A.Y(x), w, A.Y(0) - A.Y(x));
          if (W.pw[i] > 0) { k.fillStyle = alpha(C.data, 0.55); k.fillRect(A.X(i + 1) - w / 2, A.Y(x + W.pw[i]), w, A.Y(x) - A.Y(x + W.pw[i])); }
        });
        if (Pt > 0) { k.strokeStyle = C.data; k.lineWidth = 1.5; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(A.left, A.Y(W.nu)); k.lineTo(A.left + A.width, A.Y(W.nu)); k.stroke(); k.setLineDash([]); }
        label(k, "noise grey · power blue · level dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 12, 0, 3.2, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 4, 8, 12], ys: [0, 1, 2, 3], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "total power P", grid: true });
        curve(k, B, equalCap, 0, 12, C.muted, 2, { dash: [5, 4] });
        curve(k, B, x => waterfill(x).cap, 0, 12, C.data, 2.6, { n: 120 });
        L.dot(k, B.X(Pt), B.Y(W.cap), 6, C.data, C.panel, 2);
        label(k, "water-filling blue · equal split dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const used = W.pw.filter(x => x > 1e-9).length;
        out.innerHTML = `Six parallel Gaussian channels with noise powers ${NOISE.join(", ")}. Water-filling gives channel j power (ν − N<sub>j</sub>)<sup>+</sup>: with total power ${fmt(Pt, 1)} the water level is ν = ${fmt(W.nu, 2)}, ${used} of 6 channels are used, `
          + `and the capacity is <b>${fmt(W.cap, 3)}</b> bits per use against ${fmt(equalCap(Pt), 3)} for an equal split. Each used channel ends up with the same noise-plus-power: spend power where the noise is low.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
