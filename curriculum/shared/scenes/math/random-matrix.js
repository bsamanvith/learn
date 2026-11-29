// Scene for the random-matrix tour (math/probability/random-matrix-theory): GOE eigenvalues against the semicircle
// with spacing statistics, sample covariance spectra against Marchenko–Pastur with the ridgeless risk, and the BBP
// transition for a spiked covariance.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, curve } = L;

  // Eigenvalues of a symmetric tridiagonal matrix (diagonal d, off-diagonal e with e[i] joining i and i+1): implicit QL.
  function tqli(d, e) {
    const n = d.length; d = Float64Array.from(d); e = Float64Array.from(e); e[n - 1] = 0;
    for (let l = 0; l < n; l++) {
      let iter = 0, m;
      do {
        for (m = l; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-15 * dd) break; }
        if (m !== l) {
          if (iter++ > 60) break;
          let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1);
          g = d[m] - d[l] + e[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
          let s = 1, c = 1, p = 0, i;
          for (i = m - 1; i >= l; i--) {
            let f = s * e[i]; const b = c * e[i];
            e[i + 1] = r = Math.hypot(f, g);
            if (r === 0) { d[i + 1] -= p; e[m] = 0; break; }
            s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
          }
          if (r === 0 && i >= l) continue;
          d[l] -= p; e[l] = g; e[m] = 0;
        }
      } while (m !== l);
    }
    return Array.from(d).sort((a, b) => a - b);
  }
  // Householder reduction of a dense symmetric matrix (array of rows) to tridiagonal form, then QL.
  function symEig(A0) {
    const n = A0.length, A = A0.map(r => Float64Array.from(r));
    for (let k = 0; k < n - 2; k++) {
      let nx = 0; for (let i = k + 1; i < n; i++) nx += A[i][k] * A[i][k]; nx = Math.sqrt(nx);
      if (nx < 1e-300) continue;
      const al = A[k + 1][k] > 0 ? -nx : nx, v = new Float64Array(n);
      for (let i = k + 1; i < n; i++) v[i] = A[i][k]; v[k + 1] -= al;
      let vn = 0; for (let i = k + 1; i < n; i++) vn += v[i] * v[i]; vn = Math.sqrt(vn); if (vn < 1e-300) continue;
      for (let i = k + 1; i < n; i++) v[i] /= vn;
      const p = new Float64Array(n);
      for (let i = k + 1; i < n; i++) { let s = 0; const Ai = A[i]; for (let j = k + 1; j < n; j++) s += Ai[j] * v[j]; p[i] = s; }
      let K = 0; for (let i = k + 1; i < n; i++) K += v[i] * p[i];
      for (let i = k + 1; i < n; i++) p[i] -= K * v[i];
      for (let i = k + 1; i < n; i++) { const Ai = A[i], vi = v[i], pi = p[i]; for (let j = k + 1; j < n; j++) Ai[j] -= 2 * (vi * p[j] + pi * v[j]); }
      A[k + 1][k] = A[k][k + 1] = al; for (let i = k + 2; i < n; i++) A[i][k] = A[k][i] = 0;
    }
    const d = A.map((r, i) => r[i]), e = A.map((r, i) => (i < n - 1 ? r[i + 1] : 0));
    return tqli(d, e);
  }
  // Top eigenvector by inverse iteration with a shift just above the top eigenvalue.
  function topVec(A, lam) {
    const n = A.length, sh = lam + 1e-6 * Math.max(1, Math.abs(lam));
    let x = new Float64Array(n).fill(1 / Math.sqrt(n));
    const M = A.map((r, i) => { const q = Float64Array.from(r); q[i] -= sh; return q; });
    // LU with partial pivoting.
    const P = [...Array(n).keys()];
    for (let k = 0; k < n; k++) {
      let piv = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[piv][k])) piv = i;
      [M[k], M[piv]] = [M[piv], M[k]]; [P[k], P[piv]] = [P[piv], P[k]];
      const mk = M[k], d = mk[k] || 1e-300;
      for (let i = k + 1; i < n; i++) { const mi = M[i], f = mi[k] / d; mi[k] = f; if (f) for (let j = k + 1; j < n; j++) mi[j] -= f * mk[j]; }
    }
    for (let it = 0; it < 3; it++) {
      const y = new Float64Array(n); for (let i = 0; i < n; i++) y[i] = x[P[i]];
      for (let i = 0; i < n; i++) { let s = y[i]; const mi = M[i]; for (let j = 0; j < i; j++) s -= mi[j] * y[j]; y[i] = s; }
      for (let i = n - 1; i >= 0; i--) { let s = y[i]; const mi = M[i]; for (let j = i + 1; j < n; j++) s -= mi[j] * y[j]; y[i] = s / (mi[i] || 1e-300); }
      let nn = 0; for (let i = 0; i < n; i++) nn += y[i] * y[i]; nn = Math.sqrt(nn); for (let i = 0; i < n; i++) x[i] = y[i] / nn;
    }
    return x;
  }
  const chi = (g, k) => { let s = 0; for (let i = 0; i < k; i++) { const z = gauss(g); s += z * z; } return Math.sqrt(s); };
  // GOE eigenvalues by the Dumitriu–Edelman tridiagonal model, scaled to the semicircle on [-2, 2].
  const goe = (g, n) => { const sc = 1 / Math.sqrt(n), d = [], e = []; for (let i = 0; i < n; i++) { d.push(gauss(g) * Math.SQRT2 * sc); e.push(i < n - 1 ? chi(g, n - 1 - i) * sc : 0); } return tqli(d, e); };
  const semi = x => (Math.abs(x) < 2 ? Math.sqrt(4 - x * x) / (2 * Math.PI) : 0);
  const mpDen = (x, gm) => { const lo = (1 - Math.sqrt(gm)) ** 2, hi = (1 + Math.sqrt(gm)) ** 2; return x > lo && x < hi ? Math.sqrt((hi - x) * (x - lo)) / (2 * Math.PI * gm * x) : 0; };
  const unfold = x => { const y = Math.max(-2, Math.min(2, x)); return 0.5 + (y * Math.sqrt(4 - y * y) / 2 + 2 * Math.asin(y / 2)) / (2 * Math.PI); };
  const NS = 600, DS = 300, GS = DS / NS;

  L.register("rmtplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "wigner", u: 0.5 };
    let seed = 21, wKey = "", wDat = null, mKey = "", mDat = null, S0 = null, sKey = "", sDat = null;
    function fresh() { seed++; wKey = mKey = sKey = ""; S0 = null; }
    function wig(n) {
      const key = `${n},${seed}`; if (key === wKey) return wDat;
      const g = rng(seed * 101 + n), ev = goe(g, n), sp = [];
      for (let r = 0; r < Math.max(4, Math.round(3000 / n)); r++) {
        const e = r ? goe(g, n) : ev, u = e.map(x => n * unfold(x));
        for (let i = 0; i < n - 1; i++) if (Math.abs(e[i]) < 1) sp.push(u[i + 1] - u[i]);
      }
      const m = sp.reduce((a, b) => a + b, 0) / sp.length;
      wKey = key; return (wDat = { ev, sp: sp.map(s => s / m) });
    }
    function mp(gm) {
      const key = `${gm.toFixed(3)},${seed}`; if (key === mKey) return mDat;
      // Dumitriu–Edelman bidiagonal model: X^T X has the eigenvalues of B B^T, B with chi diagonal and subdiagonal.
      const n = 1000, d = Math.max(2, Math.round(gm * n)), g = rng(seed * 7 + d), a = [], b = [];
      for (let i = 0; i < d; i++) { a.push(chi(g, n - i)); b.push(i < d - 1 ? chi(g, d - 1 - i) : 0); }
      const D = [], E = [];
      for (let i = 0; i < d; i++) { D.push((a[i] * a[i] + (i ? b[i - 1] * b[i - 1] : 0)) / n); E.push(i < d - 1 ? a[i] * b[i] / n : 0); }
      mKey = key; return (mDat = { ev: tqli(D, E), n, d });
    }
    function spike(th) {
      const key = `${th.toFixed(3)},${seed}`; if (key === sKey) return sDat;
      if (!S0) {
        const g = rng(seed * 313 + 9), X = Array.from({ length: NS }, () => Float64Array.from({ length: DS }, () => gauss(g)));
        S0 = Array.from({ length: DS }, () => new Float64Array(DS));
        for (const x of X) for (let i = 0; i < DS; i++) { const xi = x[i] / NS, Si = S0[i]; for (let j = i; j < DS; j++) Si[j] += xi * x[j]; }
        for (let i = 0; i < DS; i++) for (let j = 0; j < i; j++) S0[i][j] = S0[j][i];
      }
      const f = Math.sqrt(1 + th), A = S0.map((r, i) => r.map((v, j) => v * (i === 0 ? f : 1) * (j === 0 ? f : 1)));
      const ev = symEig(A), top = ev[ev.length - 1], v = topVec(A, top);
      sKey = key; return (sDat = { ev, top, ov: v[0] * v[0] });
    }
    knobs(root, S, 2);
    wire(root, S, { fresh });
    function hist(k, B, ev, lo, hi, bins, col) {
      const h = new Array(bins).fill(0), w = (hi - lo) / bins;
      for (const x of ev) { const i = Math.floor((x - lo) / w); if (i >= 0 && i < bins) h[i]++; }
      k.fillStyle = col;
      h.forEach((c, i) => { const y = c / (ev.length * w); k.fillRect(B.X(lo + i * w) + 0.5, B.Y(y), Math.max(1, B.X(w) - B.X(0) - 1), B.Y(0) - B.Y(y)); });
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.6 });
      if (S.mode === "wigner") {
        const n = Math.round(20 + 380 * S.u), W = wig(n); if (ou) ou.textContent = `n = ${n}`;
        const A = boxIn(a, -2.6, 2.6, 0, 0.42, 30, 18, 12, 38);
        axes(k, A, { xs: [-2, -1, 0, 1, 2], ys: [], fx: v => fmt(v, 0), xl: "eigenvalue" });
        hist(k, A, W.ev, -2.6, 2.6, Math.max(12, Math.min(40, Math.round(n / 6))), alpha(C.accent, 0.5));
        curve(k, A, semi, -2.6, 2.6, C.ink, 2.2, { n: 300 });
        label(k, `eigenvalues of one ${n} × ${n} GOE matrix · line: semicircle`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 3, 0, 1.1, 30, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "spacing / mean spacing", grid: true });
        hist(k, B, W.sp, 0, 3, 24, alpha(C.accent, 0.5));
        curve(k, B, s => Math.PI * s / 2 * Math.exp(-Math.PI * s * s / 4), 0, 3, C.ink, 2.2);
        curve(k, B, s => Math.exp(-s), 0, 3, C.data, 2, { dash: [5, 4] });
        label(k, "bulk spacings · Wigner surmise (black) · independent points e^−s (blue)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const small = W.sp.filter(s => s < 0.1).length / W.sp.length, mx = W.ev[W.ev.length - 1];
        out.innerHTML = `With entries of variance 1/n, the ${n} eigenvalues fill the semicircle on [−2, 2]; the largest is <b>${fmt(mx, 3)}</b>, within about n<sup>−2/3</sup> = ${fmt(n ** (-2 / 3), 3)} of the edge. `
          + `Neighbouring eigenvalues repel: only <b>${fmt(100 * small, 1)}%</b> of spacings are below 0.1 of the mean, against 9.5% for independent points.`;
      } else if (S.mode === "mp") {
        const gm = 0.05 + 0.93 * S.u, M = mp(gm), lo = (1 - Math.sqrt(gm)) ** 2, hi = (1 + Math.sqrt(gm)) ** 2; if (ou) ou.textContent = `γ = ${fmt(M.d / M.n, 2)}`;
        const xmax = 4.1, ymax = Math.min(3, Math.max(1.2, 1.25 * mpDen(Math.max(lo, 0.02) + 0.35 * (1 - Math.sqrt(gm)) ** 2 + 0.02, gm)));
        const A = boxIn(a, 0, xmax, 0, ymax, 30, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2, 3, 4], ys: [], fx: v => fmt(v, 0), xl: "eigenvalue of XᵀX/n" });
        hist(k, A, M.ev, 0, xmax, 48, alpha(C.accent, 0.5));
        curve(k, A, x => Math.min(mpDen(x, gm), ymax), 0.001, xmax, C.ink, 2.2, { n: 600 });
        k.strokeStyle = alpha(C.data, 0.9); k.setLineDash([4, 3]); k.beginPath(); k.moveTo(A.X(1), A.top); k.lineTo(A.X(1), A.top + A.height); k.stroke(); k.setLineDash([]);
        label(k, `n = 1000 samples, d = ${M.d}: sample eigenvalues · line: Marchenko–Pastur · dashed: truth`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 2, 0, 5, 30, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1, 1.5, 2], ys: [0, 1, 2, 3, 4, 5], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "γ = d/n", grid: true });
        const risk = x => (x < 1 ? 0.25 * x / (1 - x) : (1 - 1 / x) + 0.25 / (x - 1));
        curve(k, B, x => Math.min(risk(x), 5.2), 0.001, 0.985, C.accent, 2.4, { n: 200 });
        curve(k, B, x => Math.min(risk(x), 5.2), 1.015, 2, C.accent, 2.4, { n: 200 });
        curve(k, B, () => 1, 0, 2, alpha(C.ink, 0.6), 1.4, { dash: [5, 4] });
        L.dot(k, B.X(gm), B.Y(Math.min(risk(gm), 5)), 6, C.accent, C.panel, 2);
        label(k, "ridgeless regression risk, σ² = 0.25 · dashed: predicting 0", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `The true covariance is the identity, yet with d/n = ${fmt(M.d / M.n, 2)} the sample eigenvalues spread over [${fmt(M.ev[0], 3)}, ${fmt(M.ev[M.ev.length - 1], 3)}]; Marchenko–Pastur predicts [<b>${fmt(lo, 3)}</b>, <b>${fmt(hi, 3)}</b>], condition number ${fmt(hi / lo, hi / lo > 100 ? 0 : 1)}. `
          + `As γ → 1 the smallest eigenvalue reaches 0, and least squares, which inverts XᵀX, amplifies noise without bound: the double-descent peak on the right.`;
      } else {
        const th = 3 * S.u, gm = GS, Sd = spike(th), thr = Math.sqrt(gm); if (ou) ou.textContent = `θ = ${fmt(th, 2)}`;
        const edge = (1 + thr) ** 2, pred = th > thr ? (1 + th) * (1 + gm / th) : edge, xmax = Math.max(4.4, Sd.top + 0.5);
        const A = boxIn(a, 0, xmax, 0, 1.0, 30, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2, 3, 4], ys: [], fx: v => fmt(v, 0), xl: "eigenvalue" });
        hist(k, A, Sd.ev, 0, xmax, 50, alpha(C.muted, 0.6));
        curve(k, A, x => mpDen(x, gm), 0.001, xmax, C.ink, 2, { n: 500 });
        k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(A.X(Sd.top), A.Y(0)); k.lineTo(A.X(Sd.top), A.Y(0.55)); k.stroke();
        label(k, `top ${fmt(Sd.top, 2)}`, A.X(Sd.top) + 4, A.Y(0.55), { size: 11, color: C.accent });
        label(k, `n = ${NS}, d = ${DS}, covariance I + θ e₁e₁ᵀ: sample eigenvalues`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 3, 0, 1, 30, 18, 12, 38);
        axes(k, B, { xs: [0, thr, 1, 2, 3], ys: [0, 0.5, 1], fx: v => (Math.abs(v - thr) < 1e-9 ? "√γ" : fmt(v, 0)), fy: v => fmt(v, 1), xl: "spike strength θ", grid: true });
        curve(k, B, t => (t > thr ? (1 - gm / (t * t)) / (1 + gm / t) : 0), 0, 3, C.data, 2.4, { n: 300 });
        L.dot(k, B.X(th), B.Y(Math.min(1, Sd.ov)), 6, C.data, C.panel, 2);
        label(k, "overlap² of the top eigenvector with the signal: theory and this sample", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `γ = d/n = ${fmt(gm, 2)}, so the threshold is √γ = ${fmt(thr, 3)}. ${th > thr ? `Above it the top eigenvalue leaves the bulk: <b>${fmt(Sd.top, 3)}</b> against the prediction (1 + θ)(1 + γ/θ) = ${fmt(pred, 3)}, though the true variance is ${fmt(1 + th, 2)}.` : `Below it the top eigenvalue (${fmt(Sd.top, 3)}) is just the bulk edge ${fmt(edge, 3)}, and PCA cannot see the signal.`} `
          + `The top eigenvector's squared overlap with the signal is <b>${fmt(Sd.ov, 3)}</b> (theory ${fmt(th > thr ? (1 - gm / (th * th)) / (1 + gm / th) : 0, 3)}; at this finite size it rises smoothly through the threshold).`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
