// Scenes for the functional-analysis chapters (math/functional/*): projections in L², kernels, manifolds.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, path, label, dot, knobs, wire } = L;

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
})();
