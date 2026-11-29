// Scenes for multivariate analysis (math/statistics/multivariate-analysis).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // Regularised incomplete beta by continued fraction (Numerical Recipes), for t and F tails.
  function lgam(z) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const v of c) s += v / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const fSf = (f, d1, d2) => ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * f));
  const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));
  // Power of the size-0.05 chi-square(2) test with noncentrality lam (Poisson mixture of closed-form tails).
  const chi2PowerTwo = lam => { const x = 5.991; let s = 0, w = Math.exp(-lam / 2); for (let k = 0; k < 200; k++) { let tail = 0, term = 1; for (let j = 0; j <= k; j++) { tail += term; term *= (x / 2) / (j + 1); } s += w * Math.exp(-x / 2) * tail; w *= (lam / 2) / (k + 1); if (w < 1e-14 && k > lam) break; } return s; };
  const ncdf = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };

  // ---------- two groups, two correlated variables ----------
  L.register("mvhot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.9, ang: 135, eff: 0.42, n: 30, seed: 5 };
    knobs(root, S, 2);
    let key = "", D;
    function refresh() {
      const R = rng(100 + S.seed), th = S.ang * Math.PI / 180, dl = [S.eff * Math.cos(th), S.eff * Math.sin(th)], sr = Math.sqrt(1 - S.rho * S.rho);
      const draw = (m) => Array.from({ length: S.n }, () => { const z1 = gauss(R), z2 = gauss(R); return [m[0] + z1, m[1] + S.rho * z1 + sr * z2]; });
      const A = draw(dl), B = draw([0, 0]);
      const mean = X => [X.reduce((s, v) => s + v[0], 0) / X.length, X.reduce((s, v) => s + v[1], 0) / X.length];
      const ma = mean(A), mb = mean(B), n = S.n;
      let s11 = 0, s22 = 0, s12 = 0; [[A, ma], [B, mb]].forEach(([X, m]) => X.forEach(v => { s11 += (v[0] - m[0]) ** 2; s22 += (v[1] - m[1]) ** 2; s12 += (v[0] - m[0]) * (v[1] - m[1]); }));
      const df = 2 * n - 2; s11 /= df; s22 /= df; s12 /= df;
      const d = [ma[0] - mb[0], ma[1] - mb[1]], det = s11 * s22 - s12 * s12, q = (s22 * d[0] * d[0] - 2 * s12 * d[0] * d[1] + s11 * d[1] * d[1]) / det;
      const T2 = n / 2 * q, F = T2 * (2 * n - 3) / (2 * df), pH = fSf(F, 2, 2 * n - 3);
      const t1 = d[0] / Math.sqrt(s11 * 2 / n), t2 = d[1] / Math.sqrt(s22 * 2 / n);
      const D2 = (dl[0] ** 2 - 2 * S.rho * dl[0] * dl[1] + dl[1] ** 2) / (1 - S.rho * S.rho);
      const pw1 = ncdf(Math.abs(dl[0]) * Math.sqrt(n / 2) - 1.96) + ncdf(-Math.abs(dl[0]) * Math.sqrt(n / 2) - 1.96), pwH = chi2PowerTwo(n / 2 * D2);
      D = { A, B, ma, mb, T2, pH, p1: tP(t1, df), p2: tP(t2, df), D2, pw1, pwH, dl };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function ellipse(k, Bx, c, rho, r, col, dash) {
      const pts = []; for (let i = 0; i <= 80; i++) { const t = 2 * Math.PI * i / 80, u = Math.cos(t) * r, v = Math.sin(t) * r; pts.push([c[0] + u, c[1] + rho * u + Math.sqrt(1 - rho * rho) * v]); }
      path(k, Bx, pts, col, 1.6, dash);
    }
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="ang"]').textContent = `${S.ang}°`;
      const kk = `${S.rho}|${S.ang}|${S.eff}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.7 });
      const A = boxIn(a, -3.5, 3.5, -3.5, 3.5, 30, 46, 12, 36);
      axes(k, A, { xs: [-3, 0, 3], ys: [-3, 0, 3], fx: String, fy: String, xl: "variable 1", grid: true });
      D.B.forEach(v => dot(k, A.X(v[0]), A.Y(v[1]), 2.4, alpha(C.data, 0.6), null));
      D.A.forEach(v => dot(k, A.X(v[0]), A.Y(v[1]), 2.4, alpha(C.accent, 0.7), null));
      ellipse(k, A, [0, 0], S.rho, 2.45, C.data, [4, 3]); ellipse(k, A, D.dl, S.rho, 2.45, C.accent, [4, 3]);
      path(k, A, [[0, 0], D.dl], C.ink, 2.2);
      label(k, narrow ? "A orange, B blue, 95% ellipses" : "group A (orange), group B (blue), 95% ellipses", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "line: true mean difference" : "solid line: the true mean difference", a.x + 4, a.y + 29, { size: 11 });
      // Right: the same data whitened, so that the covariance is a circle.
      const r1 = 1 / Math.sqrt(1 + S.rho), r2 = 1 / Math.sqrt(Math.max(1e-6, 1 - S.rho));
      const W = v => [(v[0] + v[1]) / Math.SQRT2 * r1, (v[1] - v[0]) / Math.SQRT2 * r2];
      const lim = 4.5, Bx = boxIn(b, -lim, lim, -lim, lim, 30, 46, 12, 36);
      axes(k, Bx, { xs: [-4, 0, 4], ys: [-4, 0, 4], fx: String, fy: String, xl: narrow ? "along the correlation" : "along the correlation (whitened)", grid: true });
      D.B.forEach(v => { const w = W(v); dot(k, Bx.X(w[0]), Bx.Y(w[1]), 2.4, alpha(C.data, 0.6), null); });
      D.A.forEach(v => { const w = W(v); dot(k, Bx.X(w[0]), Bx.Y(w[1]), 2.4, alpha(C.accent, 0.7), null); });
      const circ = c => { const p = []; for (let i = 0; i <= 80; i++) { const t = 2 * Math.PI * i / 80; p.push([c[0] + 2.45 * Math.cos(t), c[1] + 2.45 * Math.sin(t)]); } return p; };
      path(k, Bx, circ([0, 0]), C.data, 1.6, [4, 3]); path(k, Bx, circ(W(D.dl)), C.accent, 1.6, [4, 3]); path(k, Bx, [[0, 0], W(D.dl)], C.ink, 2.2);
      label(k, "whitened: Mahalanobis distance is ordinary", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "vertical: across the correlation" : "vertical axis: across the correlation", b.x + 4, b.y + 29, { size: 11 });
      const pf = p => p < 1e-4 ? p.toExponential(1) : fmt(p, 4);
      out.innerHTML = `This sample: t-test p-values <b>${pf(D.p1)}</b> and <b>${pf(D.p2)}</b>; Hotelling's T² = ${fmt(D.T2, 1)}, p = <b>${pf(D.pH)}</b>. `
        + `The groups are ${fmt(S.eff, 2)} apart in plain units and ${fmt(Math.sqrt(D.D2), 2)} in Mahalanobis units. Power at 5%: one t-test ≈ ${fmt(D.pw1, 2)}, Hotelling ≈ ${fmt(D.pwH, 2)}. `
        + (D.pwH > D.pw1 + 0.3 ? "The difference points across the correlation, where the data vary little." : D.pwH < D.pw1 ? "The difference points along the correlation, so the multivariate test gains nothing." : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- canonical correlation finds correlation in noise ----------
  function jacobi(A) { // symmetric eigenvalues
    const n = A.length, a = A.map(r => r.slice());
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2; if (off < 1e-18) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < n; r++) { const arp = a[r][p], arq = a[r][q]; a[r][p] = c * arp - s * arq; a[r][q] = s * arp + c * arq; }
        for (let r = 0; r < n; r++) { const apr = a[p][r], aqr = a[q][r]; a[p][r] = c * apr - s * aqr; a[q][r] = s * apr + c * aqr; }
      }
    }
    return a.map((r, i) => r[i]);
  }
  function chol(A) { const n = A.length, Lm = A.map(() => new Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= Lm[i][k] * Lm[j][k]; Lm[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / Lm[j][j]; } return Lm; }
  function solveL(Lm, B) { // L^{-1} B, B is n x m
    const n = Lm.length, m = B[0].length, X = B.map(r => r.slice());
    for (let c = 0; c < m; c++) for (let i = 0; i < n; i++) { let s = X[i][c]; for (let k = 0; k < i; k++) s -= Lm[i][k] * X[k][c]; X[i][c] = s / Lm[i][i]; }
    return X;
  }
  function cca(X, Y) {
    const n = X.length, p = X[0].length, q = Y[0].length;
    const ctr = M => { const m = M[0].map((_, j) => M.reduce((s, r) => s + r[j], 0) / n); return M.map(r => r.map((v, j) => v - m[j])); };
    const Xc = ctr(X), Yc = ctr(Y), cov = (U, V) => U[0].map((_, i) => V[0].map((__, j) => U.reduce((s, r, t) => s + r[i] * V[t][j], 0) / n));
    const Lx = chol(cov(Xc, Xc)), Ly = chol(cov(Yc, Yc)), Sxy = cov(Xc, Yc);
    const M1 = solveL(Lx, Sxy); // Lx^-1 Sxy  (p x q)
    const K = solveL(Ly, M1[0].map((_, j) => M1.map(r => r[j]))); // Ly^-1 (Lx^-1 Sxy)^T = K^T  (q x p)
    const KKt = K.map(r => K.map(s => r.reduce((t, v, i) => t + v * s[i], 0)));
    return jacobi(KKt).map(v => Math.sqrt(Math.max(0, Math.min(1, v)))).sort((u, v) => v - u).slice(0, Math.min(p, q));
  }
  L.register("mvcca", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 50, extra: 2, seed: 1 };
    knobs(root, S, 0);
    let key = "", M;
    function refresh() {
      const R = rng(300 + S.seed), p = 1 + S.extra, sample = () => {
        const X = [], Y = []; for (let i = 0; i < S.n; i++) { const z = gauss(R); X.push([z + gauss(R), ...Array.from({ length: S.extra }, () => gauss(R))]); Y.push([z + gauss(R), ...Array.from({ length: S.extra }, () => gauss(R))]); }
        return { X, Y };
      };
      const one = sample(), cc = cca(one.X, one.Y), reps = []; for (let r = 0; r < 30; r++) { const s = sample(); reps.push(cca(s.X, s.Y)); }
      const mean = cc.map((_, j) => reps.reduce((s, r) => s + r[j], 0) / reps.length);
      M = { cc, mean, p, one };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="extra"]').textContent = String(S.extra);
      const kk = `${S.n}|${S.extra}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.45, wide: 0.44, narrow: 1.6 });
      // Left: the one real relation, x1 against y1.
      const A = boxIn(a, -4, 4, -4, 4, 30, 46, 12, 36);
      axes(k, A, { xs: [-4, 0, 4], ys: [-4, 0, 4], fx: String, fy: String, xl: "x₁ = z + noise", grid: true });
      M.one.X.forEach((x, i) => dot(k, A.X(x[0]), A.Y(M.one.Y[i][0]), 2.4, alpha(C.data, 0.6), null));
      label(k, "the only real link: x₁ vs y₁ (ρ = 0.5)", a.x + 4, a.y + 13, { size: 11 });
      label(k, `plus ${S.extra} pure-noise variables on each side`, a.x + 4, a.y + 29, { size: 11 });
      // Right: sample canonical correlations against the truth.
      const m = M.cc.length, B = boxIn(b, 0, m, 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [], ys: [0, 0.5, 1], fx: String, fy: v => fmt(v, 1), grid: true });
      const w = B.width / m * 0.6;
      M.cc.forEach((c, j) => {
        const x0 = B.X(j + 0.5); k.fillStyle = j === 0 ? C.accent : alpha(C.accent, 0.5); k.fillRect(x0 - w / 2, B.Y(c), w, B.Y(0) - B.Y(c));
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(x0 - w / 2 - 3, B.Y(M.mean[j])); k.lineTo(x0 + w / 2 + 3, B.Y(M.mean[j])); k.stroke();
        k.strokeStyle = C.good; k.lineWidth = 2; const tv = j === 0 ? 0.5 : 0; k.beginPath(); k.moveTo(x0 - w / 2 - 3, B.Y(tv)); k.lineTo(x0 + w / 2 + 3, B.Y(tv)); k.stroke();
        if (m <= 12) label(k, `ρ̂${j + 1}`, x0, B.top + B.height + 15, { align: "center", size: 11 });
      });
      label(k, "sample canonical correlations (bars)", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "line: mean of 30   green: truth" : "plain line: average over 30 samples   green: the truth", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `n = ${S.n}, ${M.p} variables on each side. First sample canonical correlation <b>${fmt(M.cc[0], 3)}</b> (truth 0.5; average over 30 samples ${fmt(M.mean[0], 3)}). `
        + (M.p > 1 ? `The second, which is 0 in the population, averages ${fmt(M.mean[1], 3)}. ` : "")
        + (2 * M.p > S.n / 2 ? "With this many variables per observation, CCA mostly fits noise." : M.mean[0] > 0.56 ? "Noticeably inflated: CCA searches many directions for correlation." : "Close to the truth: plenty of data per variable.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
