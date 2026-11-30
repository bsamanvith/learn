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
  // ---------- gradient descent on the sphere: Riemannian vs naive in a chart ----------
  L.register("manifold-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { chart: "latlong", lat: 80, lon: 30, eta: 0.1 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    const A = [1, 3, 2], D = Math.PI / 180;
    const f = p => A[0] * p[0] * p[0] + A[1] * p[1] * p[1] + A[2] * p[2] * p[2];
    const nrm = p => { const r = Math.hypot(...p); return p.map(v => v / r); };
    const CH = {
      latlong: { fromP: p => [Math.atan2(p[1], p[0]) / D, Math.asin(Math.max(-1, Math.min(1, p[2]))) / D],
        toP: ([lo, la]) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)],
        // chart coordinates in radians for the gradient step, degrees for display
        scale: D, name: "latitude–longitude" },
      stereo: { fromP: p => [p[0] / (1 - p[2]), p[1] / (1 - p[2])],
        toP: ([u, v]) => { const r2 = u * u + v * v; return [2 * u / (1 + r2), 2 * v / (1 + r2), (r2 - 1) / (1 + r2)]; },
        scale: 1, name: "stereographic" },
    };
    function runs() {
      const ch = CH[S.chart], p0 = CH.latlong.toP([S.lon, S.lat]);
      // Riemannian GD: project the ambient gradient onto the tangent plane, step, renormalise.
      const R = [p0]; let p = p0, kR = -1;
      for (let k = 0; k < 20000 && (kR < 0 || k < 400); k++) {
        if (kR < 0 && f(p) - 1 < 1e-8) kR = k;
        const g = p.map((v, i) => 2 * A[i] * v), gp = g.reduce((s, v, i) => s + v * p[i], 0);
        p = nrm(p.map((v, i) => v - S.eta * (g[i] - gp * v))); if (k < 400) R.push(p);
      }
      // Naive GD in chart coordinates (radians for lat-long), by central differences.
      const N = [p0]; let c = ch.fromP(p0).map(v => v * ch.scale), kN = -1;
      const fc = cc => f(ch.toP(cc.map(v => v / ch.scale))), h = 1e-6;
      for (let k = 0; k < 20000 && (kN < 0 || k < 400); k++) {
        if (kN < 0 && fc(c) - 1 < 1e-8) kN = k;
        const gu = (fc([c[0] + h, c[1]]) - fc([c[0] - h, c[1]])) / (2 * h), gv = (fc([c[0], c[1] + h]) - fc([c[0], c[1] - h])) / (2 * h);
        c = [c[0] - S.eta * gu, c[1] - S.eta * gv];
        if (!isFinite(c[0]) || !isFinite(c[1])) break;
        if (k < 400) N.push(ch.toP(c.map(v => v / ch.scale)));
      }
      return { R, N, kR, kN, p0 };
    }
    // Orthographic view of the sphere.
    const vd = nrm([1.1, 0.8, 0.75]), right = nrm([-vd[1], vd[0], 0]);
    const up = [vd[1] * right[2] - vd[2] * right[1], vd[2] * right[0] - vd[0] * right[2], vd[0] * right[1] - vd[1] * right[0]];
    const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    function draw() {
      const { R, N, kR, kN, p0 } = runs(), ch = CH[S.chart];
      const { k, a, b } = panes(cv, { frac: 0.45, wide: 0.44, narrow: 1.5 });
      const B = boxIn(a, -1.15, 1.15, -1.15, 1.15, 10, 26, 10, 10);
      const rad = Math.min(B.width, B.height) / 2 / 1.15, cx = B.X(0), cy = B.Y(0);
      const proj = p => [cx + rad * dotp(p, right), cy - rad * dotp(p, up), dotp(p, vd)];
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.2; k.beginPath(); k.arc(cx, cy, rad, 0, 2 * Math.PI); k.stroke();
      const curve3 = (pts, color, lw, hidden = true) => {
        for (let i = 1; i < pts.length; i++) {
          const P0 = proj(pts[i - 1]), P1 = proj(pts[i]); const front = P0[2] >= 0 && P1[2] >= 0;
          if (!front && !hidden) continue;
          k.strokeStyle = front ? color : alpha(color, 0.18); k.lineWidth = front ? lw : 1;
          k.beginPath(); k.moveTo(P0[0], P0[1]); k.lineTo(P1[0], P1[1]); k.stroke();
        }
      };
      for (let la = -60; la <= 60; la += 30) curve3(Array.from({ length: 73 }, (_, i) => CH.latlong.toP([-180 + 5 * i, la])), alpha(C.muted, 0.55), 0.8);
      for (let lo = -180; lo < 180; lo += 30) curve3(Array.from({ length: 37 }, (_, i) => CH.latlong.toP([lo, -90 + 5 * i])), alpha(C.muted, 0.55), 0.8);
      curve3(N, C.data, 2.4); curve3(R, C.accent, 2.4);
      [[1, 0, 0], [-1, 0, 0]].forEach(m => { const q = proj(m); if (q[2] > 0) dot(k, q[0], q[1], 4.5, C.good || C.ink); });
      const s0 = proj(p0); dot(k, s0[0], s0[1], 5.5, C.panel, C.ink, 2);
      const nP = proj([0, 0, 1]); if (nP[2] > 0) label(k, "N", nP[0] + 6, nP[1] - 4, { size: 11, color: C.muted });
      label(k, "orange: Riemannian GD · blue: naive GD in the chart", B.left, B.top - 10, { size: 10, color: C.muted });
      // Right: the chart plane, shaded by f, with both paths in chart coordinates.
      const coords = pts => pts.map(p => ch.fromP(p));
      let x0, x1, y0, y1;
      if (S.chart === "latlong") { x0 = -180; x1 = 180; y0 = -90; y1 = 90; }
      else { const r0 = Math.hypot(...ch.fromP(p0)); const L0 = Math.min(40, Math.max(2.5, 1.15 * r0)); x0 = -L0; x1 = L0; y0 = -L0; y1 = L0; }
      const C2 = boxIn(b, x0, x1, y0, y1, 44, 26, 10, 34);
      const nx = 72, ny = 48;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const u = x0 + (i + 0.5) * (x1 - x0) / nx, v = y0 + (j + 0.5) * (y1 - y0) / ny;
        const val = (f(ch.toP([u, v])) - 1) / 2;   // 0 at the minimum, 1 at the maximum
        k.fillStyle = alpha(C.data, 0.05 + 0.35 * val);
        const xa = Math.round(C2.X(x0 + i * (x1 - x0) / nx)), xb = Math.round(C2.X(x0 + (i + 1) * (x1 - x0) / nx));
        const ya = Math.round(C2.Y(y0 + (j + 1) * (y1 - y0) / ny)), yb = Math.round(C2.Y(y0 + j * (y1 - y0) / ny));
        k.fillRect(xa, ya, xb - xa, yb - ya);
      }
      const tick = S.chart === "latlong" ? { xs: [-180, -90, 0, 90, 180], ys: [-90, 0, 90], xl: "longitude", yl: "latitude" }
        : { xs: [x0, 0, x1].map(v => +v.toFixed(1)), ys: [y0, 0, y1].map(v => +v.toFixed(1)), xl: "u", yl: "v" };
      axes(k, C2, tick);
      k.save(); k.beginPath(); k.rect(C2.left, C2.top, C2.width, C2.height); k.clip();
      const brk = pts => { const segs = [[]]; pts.forEach((q, i) => { if (i && S.chart === "latlong" && Math.abs(q[0] - pts[i - 1][0]) > 180) segs.push([]); segs[segs.length - 1].push(q); }); return segs; };
      brk(coords(N)).forEach(sg => path(k, C2, sg, C.data, 2.2));
      brk(coords(R)).forEach(sg => path(k, C2, sg, C.accent, 2.2));
      const c0 = ch.fromP(p0); dot(k, C2.X(c0[0]), C2.Y(c0[1]), 5.5, C.panel, C.ink, 2);
      k.restore();
      label(k, `${ch.name} chart, shaded by f`, C2.left, C2.top - 10, { size: 11 });
      const r0 = Math.hypot(...CH.stereo.fromP(p0));
      const G = S.chart === "latlong" ? `metric at the start: G = diag(cos² latitude, 1) = diag(${fmt(Math.cos(S.lat * D) ** 2, 4)}, 1)` : `metric at the start: G = 4/(1 + r²)² · I = ${(4 / (1 + r0 * r0) ** 2).toExponential(2)} · I`;
      const st = v => (v < 0 ? "> 20,000" : `${v}`);
      out.innerHTML = `steps to f − f* < 10⁻⁸: Riemannian <b>${st(kR)}</b> · naive in chart <b>${st(kN)}</b> · ${G}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- fitting N(μ, σ²): plain gradient descent in two parametrisations vs the natural gradient ----------
  L.register("fisher-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu0: 0, sig0: 0.2, logeta: -1, balls: "on" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    const xbar = 2.952, s2 = 0.9768 ** 2;
    const nll = (m, sg) => Math.log(sg) + (s2 + (m - xbar) ** 2) / (2 * sg * sg);
    const best = nll(xbar, Math.sqrt(s2));
    const grad = (m, sg) => [(m - xbar) / (sg * sg), 1 / sg - (s2 + (m - xbar) ** 2) / sg ** 3];
    const METHODS = [
      { key: "sigma", name: "GD in (μ, σ)", color: () => C.data,
        step: (m, sg, e) => { const [a, b] = grad(m, sg); return [m - e * a, sg - e * b]; } },
      { key: "logsig", name: "GD in (μ, log σ)", color: () => C.class1 || C.ink,
        step: (m, sg, e) => { const [a, b] = grad(m, sg); return [m - e * a, sg * Math.exp(-e * b * sg)]; } },
      { key: "natural", name: "natural gradient", color: () => C.accent,
        step: (m, sg, e) => { const [a, b] = grad(m, sg); return [m - e * sg * sg * a, sg - e * sg * sg / 2 * b]; } },
    ];
    const run = M => {
      const e = 10 ** S.logeta; let m = S.mu0, sg = S.sig0; const pts = [[m, sg]], gaps = [nll(m, sg) - best]; let hit = -1;
      for (let k = 1; k <= 20000; k++) {
        [m, sg] = M.step(m, sg, e);
        if (!isFinite(m) || !isFinite(sg) || sg <= 0) return { pts, gaps, hit, bad: true };
        const g = nll(m, sg) - best;
        if (k <= 2000) { pts.push([m, sg]); gaps.push(g); }
        if (hit < 0 && g < 1e-8) { hit = k; if (k > 2000) break; }
        if (hit > 0 && k >= 2000) break;
      }
      return { pts, gaps, hit, bad: false };
    };
    let cacheKey = "", R = [];
    function draw() {
      const key = [S.mu0, S.sig0, S.logeta].join();
      if (key !== cacheKey) { R = METHODS.map(run); cacheKey = key; }
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.5 });
      const A = boxIn(a, -1, 5, 0, 5, 40, 26, 10, 34);
      // shade by NLL gap
      const nx = 60, ny = 50;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const m = -1 + (i + 0.5) * 6 / nx, sg = (j + 0.5) * 5 / ny, gap = nll(m, sg) - best;
        k.fillStyle = alpha(C.data, 0.04 + 0.3 * Math.min(1, Math.log10(1 + gap) / 1.5));
        const xa = Math.round(A.X(-1 + i * 6 / nx)), xb = Math.round(A.X(-1 + (i + 1) * 6 / nx));
        const ya = Math.round(A.Y((j + 1) * 5 / ny)), yb = Math.round(A.Y(j * 5 / ny));
        k.fillRect(xa, ya, xb - xa, yb - ya);
      }
      axes(k, A, { xs: [-1, 1, 3, 5], ys: [0, 1, 2, 3, 4, 5], xl: "μ", yl: "σ" });
      if (S.balls === "on") {   // KL balls of radius 0.02: ellipses with semi-axes 0.2σ (μ) and 0.2σ/√2 (σ)
        k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 1;
        for (const m of [0, 1.5, 3, 4.5]) for (const sg of [0.3, 1, 2, 3.5]) {
          const rx = 0.2 * sg, ry = 0.2 * sg / Math.SQRT2;
          k.beginPath(); k.ellipse(A.X(m), A.Y(sg), Math.abs(A.X(m + rx) - A.X(m)), Math.abs(A.Y(sg + ry) - A.Y(sg)), 0, 0, 2 * Math.PI); k.stroke();
        }
      }
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      R.forEach((r, i) => path(k, A, r.pts, METHODS[i].color(), 2.2));
      k.restore();
      dot(k, A.X(xbar), A.Y(Math.sqrt(s2)), 5, C.good || C.ink);
      dot(k, A.X(S.mu0), A.Y(S.sig0), 5.5, C.panel, C.ink, 2);
      label(k, "ellipses: equal-KL balls (the Fisher metric)", A.left, A.top - 10, { size: 10, color: C.muted });
      // Right: NLL gap against iteration, log scales.
      const B = boxIn(b, 0, 3.3, -10, 1, 44, 26, 10, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, -4, -8], fx: v => `1e${v}`, fy: v => (v === 0 ? "1" : `1e${v}`), xl: "iteration", yl: "", grid: true });
      label(k, "NLL − NLL*", B.left, B.top - 10, { size: 11 });
      R.forEach((r, i) => path(k, B, r.gaps.map((g, t) => [Math.log10(t + 1), Math.max(-10, Math.min(1, Math.log10(Math.max(g, 1e-11))))]), METHODS[i].color(), 2));
      const fmtHit = r => (r.bad ? "diverges" : r.hit < 0 ? "> 20,000" : `${r.hit}`);
      out.innerHTML = `η = ${fmt(10 ** S.logeta, 3)} · steps to NLL gap < 10⁻⁸: ` + METHODS.map((M, i) => `<span style="color:${M.color()}">${M.name}</span> <b>${fmtHit(R[i])}</b>`).join(" · ");
    }
    return { el: root, tick() { draw(); } };
  });
  // A slider chooses one numerical experiment. Recompute its curves only when it changes.
  function sliderPlot(root, compute) {
    const canvas = root.querySelector("canvas"), input = root.querySelector("input");
    const out = root.querySelector("[data-role=readout]");
    let plot;
    function update() {
      plot = compute(Number(input.value));
      out.textContent = plot.summary;
    }
    input.addEventListener("input", update); update();
    return {el: root, tick() {
      const {k,W,H} = L.shape(canvas, 0.46, 0.82);
      const [xmin,xmax,ymin,ymax] = plot.range;
      const B = L.box(xmin,xmax,ymin,ymax,46,26,W-64,H-68);
      axes(k,B,{xs:plot.xs,ys:plot.ys,xl:plot.xTitle,grid:true});
      label(k,plot.yTitle,B.left,B.top-10,{size:12});
      path(k,B,plot.reference,C.muted,2,[5,3]); path(k,B,plot.series,C.accent,2.5);
      if (plot.point) dot(k,B.X(plot.point[0]),B.Y(plot.point[1]),4,C.data);
    }};
  }
  const sampleCurve = (n, fn) => Array.from({length:n+1}, (_,i) => fn(i/n));

  L.register("banach-dual-ball",root => sliderPlot(root,p => {
    const q=p===1 ? Infinity : p/(p-1);
    const dual=p===1 ? 2 : (1+2**q)**(1/q);
    const ball=sampleCurve(240,t => {
      const x=Math.cos(2*Math.PI*t), y=Math.sin(2*Math.PI*t);
      const norm=(Math.abs(x)**p+Math.abs(y)**p)**(1/p);
      return [x/norm,y/norm];
    });
    const point=p===1 ? [0,1] : [(1/dual)**(q-1),(2/dual)**(q-1)];
    return {range:[-1.4,1.4,-1.4,1.8],xs:[-1,0,1],ys:[-1,0,1],xTitle:"x",yTitle:"y",
      series:ball,reference:[[-0.6,(dual+0.6)/2],[1.3,(dual-1.3)/2]],point,
      summary:"p = "+p+" · maximum of x + 2y: "+dual.toFixed(5)+" · dashed: supporting line at the maximum"};
  }));

  L.register("green-kernel-modes",root => sliderPlot(root,rank => {
    const kernel = x => {
      let value=0;
      for(let k=1;k<=rank;k++) value+=2*Math.sin(k*Math.PI*x)*Math.sin(k*Math.PI/2)/(k*Math.PI)**2;
      return value;
    };
    return {range:[0,1,0,0.27],xs:[0,0.5,1],ys:[0,0.1,0.2],xTitle:"position x",yTitle:"Green kernel at y = ½",
      reference:[[0,0],[0.5,0.25],[1,0]],series:sampleCurve(200,x=>[x,kernel(x)]),
      summary:"Rank "+rank+" · midpoint value "+kernel(0.5).toFixed(6)+" · operator norm error "+(1/((rank+1)*Math.PI)**2).toFixed(6)+" · dashed: exact kernel"};
  }));

  L.register("weak-ramp",root => sliderPlot(root,power => {
    const eps=2**(-power),height=1/(2*eps);
    return {range:[-1,1,0,height*1.15],xs:[-1,0,1],ys:[0,height/2,height],xTitle:"position x",yTitle:"box derivative and test function",
      reference:sampleCurve(120,t=>[2*t-1,Math.cos(2*t-1)]),
      series:[[-1,0],[-eps,0],[-eps,height],[eps,height],[eps,0],[1,0]],
      summary:"Half-width "+eps+" · area 1 · squared L² norm "+height+" · pairing with cos(x) "+(Math.sin(eps)/eps).toFixed(7)+" · dashed: cos(x)"};
  }));

  L.register("transport-couplings",root => sliderPlot(root,epsilon => {
    const entropy = a => a===0 ? 0 : a*Math.log(a);
    const cost = a => 5-8*a;
    const objective = a => cost(a)+2*epsilon*(entropy(a)+entropy(0.5-a));
    const best=0.5/(1+Math.exp(-4/epsilon));
    return {range:[0,0.5,-5,5.2],xs:[0,0.25,0.5],ys:[-4,0,4],xTitle:"diagonal mass a",yTitle:"objective",
      reference:[[0,5],[0.5,1]],series:sampleCurve(180,t=>[t/2,objective(t/2)]),point:[best,objective(best)],
      summary:"ε = "+epsilon.toFixed(1)+" · optimal diagonal entry "+best.toFixed(6)+" · raw cost "+cost(best).toFixed(6)+" · dashed: unregularised cost"};
  }));
})();
