// Scenes for the functional-analysis chapters (math/functional/*): projections in L², kernels, manifolds.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, path, label, dot, knobs, wire, rng, gauss } = L;

  // ---------- projection onto the first n functions of a basis of L²[−1, 1] ----------
  // Inner product: midpoint rule on NQ points. Orthonormal bases are re-orthonormalised by modified
  // Gram–Schmidt on that grid (so projections are exact for the discrete inner product); the monomial
  // basis is projected by solving the normal equations, which is what breaks down.
  L.register("hilbert-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { basis: "legendre", target: "square", n: 8 };
    const show = knobs(root, S, 0);
    const NQ = 2048, NB = 64, h = 2 / NQ;
    const X = Float64Array.from({ length: NQ }, (_, i) => -1 + (i + 0.5) * h);
    const TARGETS = {
      square: x => (x < 0 ? -1 : 1),
      abs: x => Math.abs(x),
      exp: x => Math.exp(x),
      spike: x => Math.exp(-((x - 0.3) ** 2) / (2 * 0.05 ** 2)),
    };
    const ip = (a, b) => { let s = 0; for (let i = 0; i < NQ; i++) s += a[i] * b[i]; return s * h; };
    function raw(basis, k) {            // k-th basis function (0-based) on the grid
      const v = new Float64Array(NQ);
      for (let i = 0; i < NQ; i++) {
        const x = X[i];
        if (basis === "fourier") {
          const m = Math.ceil(k / 2);
          v[i] = k === 0 ? Math.SQRT1_2 : k % 2 ? Math.cos(m * Math.PI * x) : Math.sin(m * Math.PI * x);
        } else if (basis === "legendre") {
          let p0 = 1, p1 = x;
          if (k === 0) v[i] = p0; else { for (let j = 1; j < k; j++) { const p2 = ((2 * j + 1) * x * p1 - j * p0) / (j + 1); p0 = p1; p1 = p2; } v[i] = p1; }
          v[i] *= Math.sqrt((2 * k + 1) / 2);
        } else if (basis === "haar") {
          if (k === 0) { v[i] = Math.SQRT1_2; continue; }
          const j = Math.floor(Math.log2(k)), m = k - 2 ** j, u = (x + 1) / 2;   // level j, shift m, on [0, 1]
          const a = m / 2 ** j, b = (m + 0.5) / 2 ** j, c = (m + 1) / 2 ** j;
          v[i] = u >= a && u < b ? 1 : u >= b && u < c ? -1 : 0;
          v[i] *= Math.sqrt(2 ** j / 2);
        } else v[i] = x ** k;            // monomials
      }
      return v;
    }
    let cache = {}, F = null, P = [], err = [], coef = [], bigs = [];
    function compute() {
      const f = TARGETS[S.target]; F = Float64Array.from(X, f);
      const nf = Math.sqrt(ip(F, F));
      P = []; err = []; coef = []; bigs = [];
      if (S.basis !== "monomial") {
        if (!cache[S.basis]) {          // orthonormalise once per basis (twice-applied MGS)
          const Q = [];
          for (let k = 0; k < NB; k++) {
            const v = raw(S.basis, k);
            for (let pass = 0; pass < 2; pass++) for (const q of Q) { const c = ip(v, q); for (let i = 0; i < NQ; i++) v[i] -= c * q[i]; }
            const nv = Math.sqrt(ip(v, v)); for (let i = 0; i < NQ; i++) v[i] /= nv;
            Q.push(v);
          }
          cache[S.basis] = Q;
        }
        const Q = cache[S.basis], r = Float64Array.from(F), p = new Float64Array(NQ);
        for (let k = 0; k < NB; k++) {
          const c = ip(r, Q[k]); coef.push(c);
          for (let i = 0; i < NQ; i++) { r[i] -= c * Q[k][i]; p[i] += c * Q[k][i]; }
          P.push(Float64Array.from(p)); err.push(Math.sqrt(Math.max(ip(r, r), 0)) / nf);
        }
      } else {
        const V = cache.mono || (cache.mono = Array.from({ length: NB }, (_, k) => raw("monomial", k)));
        const G = V.map(a => V.map(b => ip(a, b))), rhs = V.map(a => ip(a, F));
        for (let n = 1; n <= NB; n++) {
          // Gaussian elimination with partial pivoting on the n×n normal equations.
          const A = G.slice(0, n).map((row, i) => [...row.slice(0, n), rhs[i]]);
          for (let c = 0; c < n; c++) {
            let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
            [A[c], A[piv]] = [A[piv], A[c]];
            for (let r = c + 1; r < n; r++) { const m = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= m * A[c][j]; }
          }
          const a = new Array(n).fill(0);
          for (let r = n - 1; r >= 0; r--) { let s = A[r][n]; for (let j = r + 1; j < n; j++) s -= A[r][j] * a[j]; a[r] = s / A[r][r]; }
          const p = new Float64Array(NQ); for (let k = 0; k < n; k++) for (let i = 0; i < NQ; i++) p[i] += a[k] * V[k][i];
          const d = Float64Array.from(F, (v, i) => v - p[i]);
          P.push(p); err.push(Math.sqrt(ip(d, d)) / nf);
          if (n === NB) coef = a;
          bigs.push(Math.max(...a.map(Math.abs)));
        }
      }
    }
    compute();
    wire(root, S, {}, key => { if (key === "basis" || key === "target") compute(); show(); });
    const NAMES = { fourier: "Fourier", legendre: "Legendre", haar: "Haar wavelets", monomial: "monomials, normal equations" };
    function draw() {
      const n = Math.max(1, Math.min(NB, Math.round(S.n)));
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.5 });
      const lo = S.target === "exp" ? -0.2 : S.target === "square" ? -1.5 : -0.3, hi = S.target === "exp" ? 3 : 1.5;
      const A = boxIn(a, -1, 1, lo, hi, 34, 30, 10, 34);
      axes(k, A, { xs: [-1, 0, 1], ys: S.target === "exp" ? [0, 1, 2, 3] : S.target === "square" ? [-1, 0, 1] : [0, 1], xl: "x", yl: "" });
      const step = 4, pts = (arr) => { const o = []; for (let i = 0; i < NQ; i += step) o.push([X[i], arr[i]]); o.push([X[NQ - 1], arr[NQ - 1]]); return o; };
      path(k, A, pts(F), alpha(C.ink, 0.55), 1.4, [5, 4]);
      k.save(); k.beginPath(); k.rect(A.left, A.top - 4, A.width, A.height + 8); k.clip();
      path(k, A, pts(P[n - 1]), S.basis === "monomial" ? (C.bad || C.accent) : C.accent, 2.4);
      k.restore();
      label(k, `Pₙf, n = ${n}, ${NAMES[S.basis]}`, A.left, A.top - 14, { size: 11, color: C.accent });
      label(k, "dashed: f", A.left + A.width, A.top - 14, { size: 10, align: "right", color: C.muted });
      // Right: relative error ‖f − Pₖf‖/‖f‖ against k (line), coefficients |cₖ| (bars), on a log scale.
      const B = boxIn(b, 0.5, NB + 0.5, -16, 1, 42, 30, 10, 34);
      axes(k, B, { xs: [1, 16, 32, 48, 64], ys: [0, -4, -8, -12, -16], fy: v => v === 0 ? "1" : `1e${v}`, xl: "k", yl: "", grid: true });
      label(k, "line: ‖f − Pₖf‖ / ‖f‖ · bars: |cₖ|", B.left, B.top - 14, { size: 11 });
      if (S.basis !== "monomial") {
        const bw = Math.max(1, B.width / NB - 1.2);
        coef.forEach((c, i) => {
          const lv = Math.max(-16, Math.min(1, Math.log10(Math.max(Math.abs(c), 1e-17))));
          k.fillStyle = i < n ? alpha(C.data, 0.55) : alpha(C.muted, 0.25);
          k.fillRect(B.X(i + 1) - bw / 2, B.Y(lv), bw, B.Y(-16) - B.Y(lv));
        });
      }
      path(k, B, err.map((e, i) => [i + 1, Math.max(-16, Math.log10(Math.max(e, 1e-17)))]), C.accent, 2);
      dot(k, B.X(n), B.Y(Math.max(-16, Math.log10(Math.max(err[n - 1], 1e-17)))), 5, C.panel, C.accent, 2.5);
      let sumc = 0; if (S.basis !== "monomial") for (let i = 0; i < n; i++) sumc += coef[i] ** 2;
      const nf2 = ip(F, F);
      let best = 0; err.forEach((e, i) => { if (e < err[best]) best = i; });
      const tail = S.basis === "monomial"
        ? `best at n = ${best + 1} (${err[best].toExponential(1)}); beyond that the Gram matrix of 1, x, …, xⁿ⁻¹ is so nearly singular that rounding errors swamp the fit`
        : `Bessel: Σ cₖ² = ${fmt(sumc, 5)} of ‖f‖² = ${fmt(nf2, 5)}, and the gap is exactly ‖f − Pₙf‖²`;
      out.innerHTML = `n = ${n} · ‖f − Pₙf‖ / ‖f‖ = <b>${err[n - 1].toExponential(2)}</b> · ${tail}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- kernel ridge regression: f = Σ αᵢ k(xᵢ, ·), α = (K + λI)⁻¹y ----------
  // Jacobi eigen-decomposition of a small symmetric matrix: returns { vals, vecs } with vecs[i][j] = j-th eigenvector's i-th entry.
  function symEig(M) {
    const n = M.length, A = M.map(r => r.slice()), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    return { vals: A.map((r, i) => r[i]), vecs: V };
  }
  L.register("rkhs-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kernel: "rbf", ell: 0.1, loglam: -2 };
    const show = knobs(root, S, 2);
    const fstar = x => Math.sin(2 * Math.PI * x) + 0.5 * x;
    const KERN = {
      rbf: (a, b, l) => Math.exp(-((a - b) ** 2) / (2 * l * l)),
      laplace: (a, b, l) => Math.exp(-Math.abs(a - b) / l),
      poly: (a, b) => (1 + a * b) ** 3,
      brown: (a, b) => Math.min(a, b),
    };
    const NAMES = { rbf: "Gaussian kernel", laplace: "Laplace kernel", poly: "cubic kernel (1 + xy)³", brown: "kernel min(x, y)" };
    let seed = 3, xs = [], ys = [];
    const sample = () => { const r = rng(seed); xs = []; ys = []; for (let i = 0; i < 25; i++) xs.push(r()); xs.sort((a, b) => a - b); xs.forEach(x => ys.push(fstar(x) + 0.2 * gauss(r))); };
    sample();
    let E = null, key = "";
    const grid = Array.from({ length: 301 }, (_, i) => i / 300);
    wire(root, S, { resample: () => { seed += 1; sample(); key = ""; } }, () => show());
    function draw() {
      const k = KERN[S.kernel], l = S.ell, lam = 10 ** S.loglam, n = xs.length;
      const kk = S.kernel + l + seed;
      if (kk !== key) { E = symEig(xs.map(a => xs.map(b => k(a, b, l)))); key = kk; }
      // α = V diag(1/(μ + λ)) Vᵀ y
      const mu = E.vals.map(v => Math.max(v, 0)), V = E.vecs;
      const proj = mu.map((_, j) => xs.reduce((s, _, i) => s + V[i][j] * ys[i], 0));
      const alphaV = xs.map((_, i) => mu.reduce((s, m, j) => s + V[i][j] * proj[j] / (m + lam), 0));
      const fx = z => xs.reduce((s, xi, i) => s + alphaV[i] * k(xi, z, l), 0);
      const F = grid.map(fx);
      const pred = xs.map((_, i) => mu.reduce((s, m, j) => s + V[i][j] * proj[j] * m / (m + lam), 0));
      const norm2 = mu.reduce((s, m, j) => s + m * (proj[j] / (m + lam)) ** 2, 0);
      const dof = mu.reduce((s, m) => s + m / (m + lam), 0);
      const train = pred.reduce((s, p, i) => s + (p - ys[i]) ** 2, 0) / n;
      const rms = Math.sqrt(grid.reduce((s, z, i) => s + (F[i] - fstar(z)) ** 2, 0) / grid.length);
      const { k: g, a, b } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.5 });
      const A = boxIn(a, 0, 1, -2, 2.2, 34, 30, 10, 34);
      axes(g, A, { xs: [0, 0.5, 1], ys: [-2, -1, 0, 1, 2], xl: "x", yl: "" });
      // faint bumps αᵢ k(xᵢ, ·), scaled to the panel
      g.save(); g.beginPath(); g.rect(A.left, A.top, A.width, A.height); g.clip();
      xs.forEach((xi, i) => { if (Math.abs(alphaV[i]) < 50) path(g, A, grid.map(z => [z, alphaV[i] * k(xi, z, l)]), alpha(C.data, 0.18), 1); });
      path(g, A, grid.map(z => [z, fstar(z)]), alpha(C.ink, 0.5), 1.4, [5, 4]);
      path(g, A, grid.map((z, i) => [z, F[i]]), C.accent, 2.6);
      g.restore();
      xs.forEach((x, i) => dot(g, A.X(x), A.Y(ys[i]), 3.6, C.ink));
      label(g, `fit, ${NAMES[S.kernel]}`, A.left, A.top - 14, { size: 11, color: C.accent });
      label(g, "dashed: truth", A.left + A.width, A.top - 14, { size: 10, align: "right", color: C.muted });
      // Right: Gram eigenvalues μⱼ, log scale, with λ marked.
      const srt = mu.map((m, j) => m).sort((p, q) => q - p);
      const B = boxIn(b, 0.5, n + 0.5, -12, 2, 42, 30, 10, 34);
      axes(g, B, { xs: [1, 5, 10, 15, 20, 25], ys: [2, -2, -6, -10], fy: v => `1e${v}`, xl: "j", yl: "", grid: true });
      label(g, "eigenvalues μⱼ of K; dashed: λ", B.left, B.top - 14, { size: 11 });
      const bw = Math.max(2, B.width / n - 3);
      srt.forEach((m, j) => {
        const lv = Math.max(-12, Math.min(2, Math.log10(Math.max(m, 1e-13))));
        g.fillStyle = m > lam ? alpha(C.accent, 0.75) : alpha(C.muted, 0.35);
        g.fillRect(B.X(j + 1) - bw / 2, B.Y(lv), bw, B.Y(-12) - B.Y(lv));
      });
      path(g, B, [[0.5, S.loglam], [n + 0.5, S.loglam]], C.ink, 1.4, [5, 4]);
      out.innerHTML = `λ = ${lam.toExponential(0)} · train MSE ${fmt(train, 4)} · RMS error vs truth <b>${fmt(rms, 3)}</b> · ‖f‖²<sub>H</sub> = ${norm2 < 1e5 ? fmt(norm2, 1) : norm2.toExponential(1)} · effective degrees of freedom Σ μⱼ/(μⱼ + λ) = ${fmt(dof, 1)} of ${n}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
