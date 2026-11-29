// Scene for the generating and characteristic functions tour
// (math/probability/generating-functions-and-characteristic-functions): the CLT seen through characteristic
// functions (standardised sums of exponentials), dice sums by multiplying PGFs, and Cauchy means that never settle.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const LF = (() => { const t = [0]; for (let i = 1; i <= 400; i++) t.push(t[i - 1] + Math.log(i)); return t; })();
  const npdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const ncdf = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = npdf(z) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z >= 0 ? 1 - d : d; };
  // Standardised Gamma(n, 1) density: Z = (S - n)/sqrt(n).
  const gpdf = (z, n) => { const x = n + Math.sqrt(n) * z; return x <= 0 ? 0 : Math.sqrt(n) * Math.exp((n - 1) * Math.log(x) - x - LF[n - 1]); };
  // Characteristic function of Z_n: e^{-it sqrt n} (1 - it/sqrt n)^{-n}, returned as [re, im].
  const phiExp = (t, n) => {
    const s = Math.sqrt(n), r = Math.hypot(1, t / s), th = Math.atan2(-t / s, 1);
    const mod = Math.pow(r, -n), ang = -n * th - t * s;
    return [mod * Math.cos(ang), mod * Math.sin(ang)];
  };
  const die = n => { let p = [1]; for (let j = 0; j < n; j++) { const q = new Array(p.length + 6).fill(0); p.forEach((v, i) => { for (let f = 1; f <= 6; f++) q[i + f] += v / 6; }); p = q; } return p; };
  const dieAbs = t => { let re = 0, im = 0; for (let f = 1; f <= 6; f++) { re += Math.cos(t * f) / 6; im += Math.sin(t * f) / 6; } return Math.hypot(re, im); };

  L.register("gcplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "clt", u: 0.33 };
    let seed = 5, cKey = "", cData = null;
    const RUNS = 3000, NMAX = 1000;
    function cauchy() {
      if (cKey === String(seed)) return cData;
      const g = rng(seed * 7919 + 3), h = rng(seed * 104729 + 11);
      const cum = Array.from({ length: RUNS }, () => { const c = new Float32Array(NMAX); let s = 0; for (let i = 0; i < NMAX; i++) { s += Math.tan(Math.PI * (g() - 0.5)); c[i] = s / (i + 1); } return c; });
      const gs = new Float64Array(NMAX); let s = 0; for (let i = 0; i < NMAX; i++) { s += L.gauss(h); gs[i] = s / (i + 1); }
      cKey = String(seed); return (cData = { cum, gs });
    }
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      if (S.mode === "clt") {
        const n = Math.max(1, Math.round(2 ** (6 * S.u))); if (ou) ou.textContent = `n = ${n}`;
        // Left: real and imaginary parts of phi_{Z_n} against e^{-t^2/2}.
        const A = boxIn(a, -5, 5, -0.6, 1.05, 34, 18, 12, 38);
        axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [-0.5, 0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "t", grid: true });
        curve(k, A, t => Math.exp(-t * t / 2), -5, 5, C.ink, 1.8, { dash: [5, 4] });
        curve(k, A, t => phiExp(t, n)[1], -5, 5, C.data, 2.2, { n: 300 });
        curve(k, A, t => phiExp(t, n)[0], -5, 5, C.accent, 2.6, { n: 300 });
        label(k, "φ of Z_n: Re orange, Im blue · e^(−t²/2) dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: density of Z_n against N(0,1).
        const B = boxIn(b, -3.5, 4, 0, 0.62, 34, 18, 12, 38);
        axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3, 4], ys: [0, 0.2, 0.4, 0.6], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "z", grid: true });
        curve(k, B, npdf, -3.5, 4, C.ink, 1.8, { dash: [5, 4] });
        curve(k, B, z => Math.min(gpdf(z, n), 0.62), -3.5, 4, C.accent, 2.6, { n: 400 });
        label(k, "density of Z_n · N(0, 1) dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        let err = 0; for (let t = -3; t <= 3; t += 0.01) { const [re, im] = phiExp(t, n); err = Math.max(err, Math.hypot(re - Math.exp(-t * t / 2), im)); }
        out.innerHTML = `Z<sub>${n}</sub> = (S − ${n})/√${n} for a sum of ${n} Exp(1) variables. Its characteristic function is φ(t/√n)<sup>n</sup>, and on |t| ≤ 3 it is within <b>${fmt(err, 3)}</b> of e<sup>−t²/2</sup> (about 0.387/√n). `
          + `The imaginary part carries the skewness 2/√n = <b>${fmt(2 / Math.sqrt(n), 3)}</b>, which is the last thing to fade${n === 1 ? ": with n = 1 this is the exponential law itself" : ""}.`;
      } else if (S.mode === "dice") {
        const n = 1 + Math.round(29 * S.u); if (ou) ou.textContent = `${n} ${n === 1 ? "die" : "dice"}`;
        const p = die(n), mu = 3.5 * n, sd = Math.sqrt(n * 35 / 12);
        const pm = Math.max(...p), lo = n, hi = 6 * n;
        const A = boxIn(a, lo - 0.7, hi + 0.7, 0, pm * 1.15, 44, 18, 12, 38), w = Math.max(1, 0.8 * (A.X(1) - A.X(0)));
        const step = n <= 3 ? 1 : n <= 10 ? 5 : 10, xs = []; for (let x = Math.ceil(lo / step) * step; x <= hi; x += step) xs.push(x);
        axes(k, A, { xs, ys: [0, +(pm / 2).toPrecision(2), +pm.toPrecision(2)], fx: v => fmt(v, 0), fy: v => fmt(v, 3), xl: "total", grid: true });
        k.fillStyle = alpha(C.accent, 0.7);
        for (let s = lo; s <= hi; s++) k.fillRect(A.X(s) - w / 2, A.Y(p[s]), w, A.Y(0) - A.Y(p[s]));
        if (n > 1) curve(k, A, x => npdf((x - mu) / sd) / sd, lo - 0.7, hi + 0.7, C.ink, 1.8, { dash: [5, 4] });
        label(k, `coefficients of G(s)^${n} · normal dashed`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: |phi| of the sum, which is |phi_die|^n, over one period.
        const B = boxIn(b, 0, 2 * Math.PI, 0, 1.05, 34, 18, 12, 38);
        axes(k, B, { xs: [0, Math.PI, 2 * Math.PI], ys: [0, 0.5, 1], fx: v => (v === 0 ? "0" : v < 4 ? "π" : "2π"), fy: v => fmt(v, 1), xl: "t", grid: true });
        curve(k, B, t => dieAbs(t), 0, 2 * Math.PI, alpha(C.muted, 0.9), 1.6, { n: 400, dash: [4, 3] });
        curve(k, B, t => dieAbs(t) ** n, 0, 2 * Math.PI, C.accent, 2.6, { n: 600 });
        label(k, "|φ| of the total · one die dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const m = Math.round(mu), ex = p[m], nr = ncdf((m + 0.5 - mu) / sd) - ncdf((m - 0.5 - mu) / sd);
        out.innerHTML = `The total of ${n} ${n === 1 ? "die" : "dice"} has PGF G(s)<sup>${n}</sup> with G(s) = (s + ⋯ + s⁶)/6, so its law is a list of polynomial coefficients. P(total = ${m}) = <b>${fmt(ex, 5)}</b>`
          + `${n > 1 ? `, and the normal with continuity correction gives ${fmt(nr, 5)}` : ""}. On the right, |φ|<sup>n</sup> shrinks to spikes at 0 and 2π: the total lives on the integers, so φ is 2π-periodic, and the width of the spike near 0 is about 1/σ = ${fmt(1 / sd, 2)}.`;
      } else {
        const n = Math.max(1, Math.round(10 ** (3 * S.u))); if (ou) ou.textContent = `n = ${n}`;
        const D = cauchy(), ms = D.cum.map(c => c[n - 1]);
        const bins = 40, x0 = -8, x1 = 8, h = new Array(bins).fill(0);
        let far = 0; for (const v of ms) { if (Math.abs(v) > 10) far++; if (v >= x0 && v < x1) h[Math.floor((v - x0) / (x1 - x0) * bins)]++; }
        const bw = (x1 - x0) / bins, A = boxIn(a, x0, x1, 0, 0.4, 34, 18, 12, 38);
        axes(k, A, { xs: [-8, -4, 0, 4, 8], ys: [0, 0.2, 0.4], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "mean of n draws", grid: true });
        k.fillStyle = alpha(C.accent, 0.7);
        h.forEach((c, i) => { const y = Math.min(c / RUNS / bw, 0.4); k.fillRect(A.X(x0 + i * bw) + 0.5, A.Y(y), A.X(x0 + bw) - A.X(x0) - 1, A.Y(0) - A.Y(y)); });
        curve(k, A, x => 1 / (Math.PI * (1 + x * x)), x0, x1, C.ink, 1.8, { dash: [5, 4] });
        label(k, `${RUNS} means · Cauchy density dashed`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: running means of one Cauchy sequence and one Gaussian sequence.
        const B = boxIn(b, 0, 3, -4, 4, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3], ys: [-4, -2, 0, 2, 4], fx: v => String(10 ** v), fy: v => fmt(v, 0), xl: "n (log scale)", grid: true });
        const pts = (arr) => Array.from({ length: NMAX }, (_, i) => [Math.log10(i + 1), Math.max(-4.2, Math.min(4.2, arr[i]))]);
        path(k, B, pts(D.gs), C.data, 2);
        path(k, B, pts(D.cum[0]), C.accent, 2.2);
        k.strokeStyle = C.ink; k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(Math.log10(n)), B.top); k.lineTo(B.X(Math.log10(n)), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, "running mean, Cauchy vs normal (blue)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `The mean of ${n} standard Cauchy variables has characteristic function (e<sup>−|t|/n</sup>)<sup>n</sup> = e<sup>−|t|</sup>: it is standard Cauchy again, for every n. `
          + `Here <b>${fmt(100 * far / RUNS, 1)}%</b> of the ${RUNS} means are beyond ±10, against 6.35% for one draw. A single huge draw can move the running mean at any time; the normal running mean settles like 1/√n.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
