// Scenes for density estimation (math/statistics/density-estimation).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path } = L;

  const SQ2PI = Math.sqrt(2 * Math.PI), phi = z => Math.exp(-0.5 * z * z) / SQ2PI;
  const ftrue = x => 0.6 * phi(x) + 0.4 * phi((x - 3) / 0.5) / 0.5;
  const G = []; for (let x = -4; x <= 6.0001; x += 0.04) G.push(x);
  const FT = G.map(ftrue), DX = 0.04;
  function sample(R, n) { const x = []; for (let i = 0; i < n; i++) x.push(R() < 0.4 ? 3 + 0.5 * gauss(R) : gauss(R)); return x; }
  function kde(x, h) {
    // Binned at the grid spacing, then convolved: fast enough to redraw while dragging.
    const cnt = new Float64Array(G.length); x.forEach(v => { const i = Math.round((v + 4) / DX); if (i >= 0 && i < G.length) cnt[i]++; });
    const m = Math.min(G.length, Math.ceil(5 * h / DX)), ker = []; for (let j = -m; j <= m; j++) ker.push(phi(j * DX / h) / h);
    const out = new Float64Array(G.length);
    for (let i = 0; i < G.length; i++) { if (!cnt[i]) continue; for (let j = -m; j <= m; j++) { const t = i + j; if (t >= 0 && t < G.length) out[t] += cnt[i] * ker[j + m]; } }
    return Array.from(out, v => v / x.length);
  }
  function hist(x, b, o) {
    const at = G.map(g => Math.floor((g - o) / b)), c = new Map(); x.forEach(v => { const k = Math.floor((v - o) / b); c.set(k, (c.get(k) || 0) + 1); });
    return at.map(k => (c.get(k) || 0) / (x.length * b));
  }
  const ise = e => e.reduce((s, v, i) => s + (v - FT[i]) ** 2, 0) * DX;
  const modes = e => { let m = 0; for (let i = 1; i < e.length - 1; i++) if (e[i] > e[i - 1] && e[i] >= e[i + 1] && e[i] > 0.01) m++; return m; };

  // ---------- histogram and kernel estimate on one sample ----------
  L.register("dehist", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lh: -0.45, o: 0, n: 200, kind: "kde", seed: 1 };
    knobs(root, S, 2);
    let key = "", X, curveK, curveH;
    const HS = []; for (let l = -1.6; l <= 0.4001; l += 0.05) HS.push(Math.pow(10, l));
    function refresh() {
      X = sample(rng(40 + S.seed), S.n);
      curveK = HS.map(h => [h, ise(kde(X, h))]);
      curveH = HS.map(h => [h, ise(hist(X, 2.5 * h, 0))]);
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const h = Math.pow(10, S.lh), b = 2.5 * h; // a bin of width 2.5h smooths about as much as bandwidth h
      root.querySelector('[data-out="lh"]').textContent = S.kind === "kde" ? `h = ${fmt(h, 3)}` : `b = ${fmt(b, 2)}`;
      const kk = `${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const est = S.kind === "kde" ? kde(X, h) : hist(X, b, S.o * b);
      const { k, a, b: pb, narrow } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.6 });
      const ymax = Math.max(0.6, Math.min(1.6, Math.max(...est) * 1.1));
      const A = boxIn(a, -4, 6, 0, ymax, 40, 46, 12, 36);
      axes(k, A, { xs: [-4, -2, 0, 2, 4, 6], ys: [0, 0.2, 0.4, 0.6].filter(v => v <= ymax), fx: String, fy: v => fmt(v, 1), xl: "x", grid: true });
      if (S.kind === "hist") {
        k.fillStyle = alpha(C.data, 0.35); k.strokeStyle = C.data; k.lineWidth = 1;
        const o = S.o * b; for (let left = o + Math.floor((-4 - o) / b) * b; left < 6; left += b) {
          const c = X.filter(v => v >= left && v < left + b).length / (S.n * b); if (!c) continue;
          const x0 = A.X(Math.max(-4, left)), x1 = A.X(Math.min(6, left + b)), y = A.Y(Math.min(ymax, c));
          k.fillRect(x0, y, x1 - x0, A.Y(0) - y); k.strokeRect(x0, y, x1 - x0, A.Y(0) - y);
        }
      } else path(k, A, G.map((g, i) => [g, Math.min(ymax, est[i])]), C.accent, 2.4);
      path(k, A, G.map((g, i) => [g, FT[i]]), C.ink, 1.4, [5, 4]);
      k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 1; X.slice(0, 400).forEach(v => { k.beginPath(); k.moveTo(A.X(v), A.Y(0)); k.lineTo(A.X(v), A.Y(0) - 6); k.stroke(); });
      label(k, S.kind === "kde" ? "kernel estimate (orange), truth (dashed)" : "histogram, truth (dashed)", a.x + 4, a.y + 13, { size: 11 });
      label(k, "ticks: the data", a.x + 4, a.y + 29, { size: 11 });
      // Right: ISE against the amount of smoothing for this sample.
      const all = curveK.concat(curveH).map(p => p[1]), ymx = Math.min(0.12, Math.max(...all));
      const B = boxIn(pb, -1.6, 0.4, 0, ymx, 46, 46, 12, 36);
      axes(k, B, { xs: [-1.5, -1, -0.5, 0], ys: [0, ymx / 2, ymx].map(v => +v.toFixed(3)), fx: v => fmt(Math.pow(10, v), v < -1 ? 2 : v < 0 ? 2 : 0), fy: v => fmt(v, 3), xl: narrow ? "h (log scale)" : "bandwidth h, log scale", grid: true });
      path(k, B, curveK.map(([hh, e]) => [Math.log10(hh), Math.min(ymx, e)]), C.accent, 2);
      path(k, B, curveH.map(([hh, e]) => [Math.log10(hh), Math.min(ymx, e)]), C.data, 2, [5, 3]);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.lh), B.top); k.lineTo(B.X(S.lh), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "ISE for this sample", pb.x + 4, pb.y + 13, { size: 11 });
      label(k, "— kernel  - - histogram (bin 2.5h)", pb.x + 4, pb.y + 29, { size: 11 });
      const best = curveK.reduce((m, p) => p[1] < m[1] ? p : m);
      out.innerHTML = `${S.kind === "kde" ? `Kernel estimate, h = ${fmt(h, 3)}` : `Histogram, bin width ${fmt(b, 2)}, origin shifted ${fmt(S.o, 2)} of a bin`}: <b>${modes(est)}</b> local maxima, ISE <b>${fmt(ise(est), 4)}</b>. `
        + `For this sample the best kernel bandwidth is about ${fmt(best[0], 2)} (ISE ${fmt(best[1], 4)}). `
        + (h < best[0] / 2.5 ? "Undersmoothed: the wiggles are noise." : h > best[0] * 2.5 ? "Oversmoothed: the narrow peak is being flattened." : "About right: two peaks, little noise.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- bias and variance across samples ----------
  L.register("debv", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lh: -0.6, n: 200, seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    // R(f'') for the mixture, by finite differences on the grid.
    const f2 = G.map((_, i) => i && i < G.length - 1 ? (FT[i + 1] - 2 * FT[i] + FT[i - 1]) / (DX * DX) : 0), RF2 = f2.reduce((s, v) => s + v * v, 0) * DX, RK = 1 / (2 * Math.sqrt(Math.PI));
    function refresh() {
      const h = Math.pow(10, S.lh), R = rng(70 + S.seed), reps = 40, sum = new Float64Array(G.length), sq = new Float64Array(G.length);
      for (let r = 0; r < reps; r++) { const e = kde(sample(R, S.n), h); e.forEach((v, i) => { sum[i] += v; sq[i] += v * v; }); }
      const mean = Array.from(sum, v => v / reps), sd = Array.from(sq, (v, i) => Math.sqrt(Math.max(0, v / reps - mean[i] ** 2)));
      const ib2 = mean.reduce((s, v, i) => s + (v - FT[i]) ** 2, 0) * DX, iv = sd.reduce((s, v) => s + v * v, 0) * DX;
      M = { mean, sd, ib2, iv, h };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="lh"]').textContent = `h = ${fmt(Math.pow(10, S.lh), 3)}`;
      const kk = `${S.lh}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      const A = boxIn(a, -4, 6, 0, 0.75, 40, 46, 12, 36);
      axes(k, A, { xs: [-4, -2, 0, 2, 4, 6], ys: [0, 0.25, 0.5, 0.75], fx: String, fy: v => fmt(v, 2), xl: "x", grid: true });
      k.fillStyle = alpha(C.accent, 0.2); k.beginPath();
      G.forEach((g, i) => { const y = A.Y(Math.min(0.75, M.mean[i] + 2 * M.sd[i])); i ? k.lineTo(A.X(g), y) : k.moveTo(A.X(g), y); });
      for (let i = G.length - 1; i >= 0; i--) k.lineTo(A.X(G[i]), A.Y(Math.max(0, M.mean[i] - 2 * M.sd[i]))); k.closePath(); k.fill();
      path(k, A, G.map((g, i) => [g, M.mean[i]]), C.accent, 2.4);
      path(k, A, G.map((g, i) => [g, FT[i]]), C.ink, 1.4, [5, 4]);
      label(k, "average of 40 estimates ± 2 sd (band)", a.x + 4, a.y + 13, { size: 11 });
      label(k, "dashed: truth. Gap = bias, band = variance", a.x + 4, a.y + 29, { size: 11 });
      // Right: AMISE terms against h.
      const H = []; for (let l = -1.6; l <= 0.4001; l += 0.02) H.push(l);
      const vb = l => { const h = Math.pow(10, l); return [RK / (S.n * h), h ** 4 * RF2 / 4]; };
      const ymx = 0.05, B = boxIn(b, -1.6, 0.4, 0, ymx, 46, 46, 12, 36);
      axes(k, B, { xs: [-1.5, -1, -0.5, 0], ys: [0, 0.025, 0.05], fx: v => fmt(Math.pow(10, v), 2), fy: v => fmt(v, 3), xl: "h, log scale", grid: true });
      path(k, B, H.map(l => [l, Math.min(ymx, vb(l)[0])]), C.data, 1.8, [5, 3]);
      path(k, B, H.map(l => [l, Math.min(ymx, vb(l)[1])]), C.bad, 1.8, [5, 3]);
      path(k, B, H.map(l => [l, Math.min(ymx, vb(l)[0] + vb(l)[1])]), C.accent, 2.4);
      const hs = Math.pow(RK / (RF2 * S.n), 0.2);
      k.strokeStyle = C.good; k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.X(Math.log10(hs)), B.top); k.lineTo(B.X(Math.log10(hs)), B.top + B.height); k.stroke();
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.lh), B.top); k.lineTo(B.X(S.lh), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "AMISE = variance (blue) + bias² (red)", b.x + 4, b.y + 13, { size: 11 });
      label(k, `green: optimal h* = ${fmt(hs, 3)}`, b.x + 4, b.y + 29, { size: 11, color: C.good });
      const [av, ab] = vb(S.lh);
      out.innerHTML = `n = ${S.n}, h = ${fmt(M.h, 3)}. Over 40 samples: integrated squared bias <b>${fmt(M.ib2, 4)}</b>, integrated variance <b>${fmt(M.iv, 4)}</b> (formula: ${fmt(ab, 4)} and ${fmt(av, 4)}). `
        + `The optimal bandwidth is ${fmt(hs, 3)}, shrinking like n^(−1/5). ` + (M.ib2 > 2 * M.iv ? "Bias dominates: the narrow peak is flattened in every sample." : M.iv > 6 * M.ib2 ? "Variance dominates: each sample's wiggles differ." : "Near the balance point, where the variance is about four times the squared bias.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
