// Scenes for high-dimensional statistics (math/statistics/high-dimensional-statistics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Lasso by coordinate descent: (1/2n)||y - Xb||² + lam ||b||₁. X is stored by column.
  function lasso(Xc, y, lam, iters = 300) {
    const d = Xc.length, n = y.length, b = new Float64Array(d), r = Float64Array.from(y), cn = Xc.map(c => c.reduce((s, v) => s + v * v, 0) / n);
    for (let it = 0; it < iters; it++) {
      let mx = 0;
      for (let j = 0; j < d; j++) {
        const c = Xc[j]; let rho = 0; for (let i = 0; i < n; i++) rho += c[i] * r[i]; rho = rho / n + cn[j] * b[j];
        const nb = Math.sign(rho) * Math.max(Math.abs(rho) - lam, 0) / cn[j], dl = nb - b[j];
        if (dl !== 0) { for (let i = 0; i < n; i++) r[i] -= c[i] * dl; b[j] = nb; mx = Math.max(mx, Math.abs(dl)); }
      }
      if (mx < 1e-6) break;
    }
    return b;
  }

  // ---------- the lasso with more variables than observations ----------
  L.register("hdlasso", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const D = 500, S = { n: 150, s: 10, lm: 1, seed: 1 };
    knobs(root, S, 2);
    let key = "", dkey = "", M, data;
    function makeData() {
      const R = rng(700 + S.seed), n = S.n, Xc = Array.from({ length: D }, () => Float64Array.from({ length: n }, () => gauss(R)));
      const beta = new Float64Array(D), idx = []; while (idx.length < S.s) { const j = Math.floor(R() * D); if (!idx.includes(j)) idx.push(j); }
      idx.forEach(j => { beta[j] = R() < 0.5 ? -1 : 1; });
      const y = Float64Array.from({ length: n }, (_, i) => { let s = 0; idx.forEach(j => { s += Xc[j][i] * beta[j]; }); return s + gauss(R); });
      data = { Xc, beta, y, idx };
    }
    function refresh() {
      const dk = `${S.n}|${S.s}|${S.seed}`; if (dk !== dkey) { dkey = dk; makeData(); }
      const lam = S.lm * 2 * Math.sqrt(2 * Math.log(D) / S.n), b = lasso(data.Xc, data.y, lam);
      let err = 0, sel = 0, hit = 0; for (let j = 0; j < D; j++) { err += (b[j] - data.beta[j]) ** 2; if (b[j] !== 0) { sel++; if (data.beta[j] !== 0) hit++; } }
      M = { b, lam, err, sel, hit };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="s"]').textContent = String(S.s);
      const kk = `${S.n}|${S.s}|${S.lm}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      // Left: all 500 coefficients.
      const A = boxIn(a, 0, D, -1.4, 1.4, 34, 46, 12, 36);
      axes(k, A, { xs: [0, 250, 500], ys: [-1, 0, 1], fx: String, fy: String, xl: narrow ? "coefficient j" : "coefficient j (d = 500)", grid: true });
      for (let j = 0; j < D; j++) {
        const v = M.b[j]; if (v !== 0) { k.strokeStyle = data.beta[j] !== 0 ? C.accent : C.bad; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(j), A.Y(0)); k.lineTo(A.X(j), A.Y(Math.max(-1.4, Math.min(1.4, v)))); k.stroke(); }
      }
      data.idx.forEach(j => dot(k, A.X(j), A.Y(data.beta[j]), 3.5, null, C.ink, 1.4));
      label(k, narrow ? "circles: truth; bars: lasso" : "circles: the true nonzero coefficients; bars: the lasso", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "red bars: false selections" : "orange: true variables found; red: false selections", a.x + 4, a.y + 29, { size: 11 });
      // Right: error against n, theory curves and this sample.
      const ns = []; for (let n = 50; n <= 800; n += 10) ns.push(n);
      const rate = n => 9 * S.s * Math.log(D) / n, orc = n => S.s / n, ymax = Math.max(4, Math.min(S.s * 1.2, rate(50))), B = boxIn(b, 50, 800, 0, ymax, 40, 46, 12, 36);
      axes(k, B, { xs: [50, 200, 400, 600, 800], ys: [0, +(ymax / 2).toFixed(1), +ymax.toFixed(1)], fx: String, fy: v => fmt(v, 1), xl: "sample size n", grid: true });
      path(k, B, ns.map(n => [n, Math.min(ymax, rate(n))]), C.accent, 2, [5, 3]);
      path(k, B, ns.map(n => [n, Math.min(ymax, orc(n))]), C.good, 2, [5, 3]);
      path(k, B, [[50, S.s], [800, S.s]], C.muted, 1.2, [2, 3]);
      dot(k, B.X(S.n), B.Y(Math.min(ymax, M.err)), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "error ‖β̂ − β‖²; dot: this fit" : "squared error ‖β̂ − β‖²; dot: this fit", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "orange ≈ 9 s log d / n, green s/n" : "dashed: ≈ 9 s log d / n (orange), oracle s/n (green)", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `n = ${S.n} observations, d = ${D} variables, s = ${S.s} nonzero. λ = ${fmt(S.lm, 2)} × 2√(2 log d / n) = ${fmt(M.lam, 3)}. `
        + `The lasso selects <b>${M.sel}</b> variables, ${M.hit} of the ${S.s} true ones; squared error <b>${fmt(M.err, 2)}</b> (guessing 0 gives ${S.s}). `
        + (S.lm > 1.6 ? "Too much penalty: true variables are dropped and the rest shrunk." : S.lm < 0.4 ? "Too little penalty: many noise variables get in." : M.hit === S.s ? "All true variables found; the error is mostly shrinkage of the true coefficients by about λ each." : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // Eigenvalues of a symmetric matrix by cyclic Jacobi.
  function eigvals(A0) {
    const p = A0.length, A = A0.map(r => Float64Array.from(r));
    for (let sweep = 0; sweep < 12; sweep++) {
      let off = 0; for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) off += A[i][j] * A[i][j];
      if (off < 1e-18) break;
      for (let pq = 0; pq < p; pq++) for (let q = pq + 1; q < p; q++) {
        const apq = A[pq][q]; if (Math.abs(apq) < 1e-14) continue;
        const th = (A[q][q] - A[pq][pq]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < p; r++) { const arp = A[r][pq], arq = A[r][q]; A[r][pq] = c * arp - s * arq; A[r][q] = s * arp + c * arq; }
        for (let r = 0; r < p; r++) { const apr = A[pq][r], aqr = A[q][r]; A[pq][r] = c * apr - s * aqr; A[q][r] = s * apr + c * aqr; }
      }
    }
    return A.map((r, i) => r[i]).sort((u, v) => u - v);
  }

  // ---------- spiked covariance: when does PCA see the signal? ----------
  L.register("hdspike", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const P = 100, S = { g: 0.5, th: 1.5, seed: 1 };
    knobs(root, S, 2);
    let key = "", M;
    function refresh() {
      const R = rng(900 + S.seed), n = Math.round(P / S.g), sc = Math.sqrt(1 + S.th);
      const Z = Array.from({ length: n }, () => Array.from({ length: P }, (_, j) => (j === 0 ? sc : 1) * gauss(R)));
      const Sm = Array.from({ length: P }, () => new Float64Array(P));
      for (const z of Z) for (let i = 0; i < P; i++) { const zi = z[i] / n; if (zi === 0) continue; const row = Sm[i]; for (let j = i; j < P; j++) row[j] += zi * z[j]; }
      for (let i = 0; i < P; i++) for (let j = 0; j < i; j++) Sm[i][j] = Sm[j][i];
      const ev = eigvals(Sm);
      // Top eigenvector by power iteration, shifted to converge fast.
      let v = Array.from({ length: P }, (_, i) => 1 / Math.sqrt(P + i)), lam = 0;
      for (let it = 0; it < 400; it++) { const w = Sm.map(r => r.reduce((s, x, j) => s + x * v[j], 0)); lam = Math.hypot(...w); v = w.map(x => x / lam); }
      M = { ev, n, top: ev[P - 1], ov: v[0] * v[0] };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.g}|${S.th}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const g = S.g, a0 = (1 - Math.sqrt(g)) ** 2, b0 = (1 + Math.sqrt(g)) ** 2, thr = Math.sqrt(g);
      const topT = S.th > thr ? (1 + S.th) * (1 + g / S.th) : b0, ovT = th => th > thr ? (1 - g / th / th) / (1 + g / th) : 0;
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      // Left: histogram of the sample eigenvalues and the Marchenko–Pastur law.
      const xmax = Math.max(b0, M.top, topT) * 1.08, nb = 40, h = new Array(nb).fill(0), wbin = xmax / nb;
      M.ev.forEach(e => { const i = Math.min(nb - 1, Math.max(0, Math.floor(e / wbin))); h[i]++; });
      const dens = h.map(c => c / P / wbin), mp = x => (x <= a0 || x >= b0) ? 0 : Math.sqrt((b0 - x) * (x - a0)) / (2 * Math.PI * g * x);
      const xs = []; for (let i = 1; i < 300; i++) xs.push(a0 + (b0 - a0) * i / 300);
      const ymax = Math.max(1.2, ...xs.map(mp)) * 1.15, A = boxIn(a, 0, xmax, 0, ymax, 34, 46, 12, 36);
      axes(k, A, { xs: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(x => x <= xmax), ys: [0, +(ymax / 2).toFixed(1)], fx: String, fy: v => fmt(v, 1), xl: "eigenvalue of S", grid: true });
      dens.forEach((d, i) => { if (d > 0) { k.fillStyle = alpha(C.data, 0.45); k.fillRect(A.X(i * wbin) + 0.5, A.Y(Math.min(d, ymax)), A.X(wbin) - A.X(0) - 1, A.Y(0) - A.Y(Math.min(d, ymax))); } });
      path(k, A, [[a0, 0], ...xs.map(x => [x, mp(x)]), [b0, 0]], C.data, 2);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(b0), A.top); k.lineTo(A.X(b0), A.top + A.height); k.stroke(); k.setLineDash([]);
      k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath(); k.moveTo(A.X(M.top), A.Y(0)); k.lineTo(A.X(M.top), A.Y(ymax * 0.55)); k.stroke();
      dot(k, A.X(topT), A.Y(ymax * 0.6), 4, null, C.accent, 1.6);
      label(k, narrow ? "eigenvalues of S; curve: MP law" : "eigenvalues of S (bars) and the Marchenko–Pastur law", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "orange: top eigenvalue; ring: theory" : "orange: top eigenvalue; ring: predicted; dashed: edge", a.x + 4, a.y + 29, { size: 11 });
      // Right: overlap of the top eigenvector with the spike.
      const ths = []; for (let i = 0; i <= 200; i++) ths.push(4 * i / 200);
      const B = boxIn(b, 0, 4, 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 1, 2, 3, 4], ys: [0, 0.5, 1], fx: String, fy: v => fmt(v, 1), xl: "spike strength θ", grid: true });
      path(k, B, ths.map(t => [t, ovT(t)]), C.accent, 2.2);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(thr), B.top); k.lineTo(B.X(thr), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(S.th), B.Y(M.ov), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "⟨v̂, v⟩²: theory and this sample" : "⟨v̂, v⟩², top sample eigenvector against the spike", b.x + 4, b.y + 13, { size: 11 });
      label(k, `dashed: threshold θ = √γ = ${fmt(thr, 2)}`, b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `p = ${P}, n = ${M.n} (γ = p/n = ${fmt(g, 2)}), Σ = I + θvvᵀ with θ = ${fmt(S.th, 2)}. Top sample eigenvalue <b>${fmt(M.top, 2)}</b> (bulk edge ${fmt(b0, 2)}, predicted ${fmt(topT, 2)}); `
        + `overlap ⟨v̂, v⟩² = <b>${fmt(M.ov, 2)}</b> (predicted ${fmt(ovT(S.th), 2)}). `
        + (S.th > thr ? "Above the threshold the top eigenvalue pops out of the bulk and its eigenvector points partly at the spike." : "Below the threshold the spike is invisible: the top eigenvalue sits at the bulk edge and its eigenvector is noise.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
