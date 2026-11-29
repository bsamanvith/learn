// Scenes for model selection (math/statistics/model-selection).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path, dot } = L;
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  const ibeta = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
  const tTwo = (t, v) => ibeta(v / 2, 0.5, v / (v + t * t));
  const fUp = (F, a, b) => ibeta(b / 2, a / 2, b / (b + a * F));

  // Least squares by modified Gram–Schmidt: returns coefficients, residuals and leverages.
  function lsq(X, y) {
    const n = X.length, p = X[0].length, Q = X.map(r => r.slice()), R = Array.from({ length: p }, () => new Array(p).fill(0));
    for (let j = 0; j < p; j++) {
      for (let i = 0; i < j; i++) { let s = 0; for (let r = 0; r < n; r++) s += Q[r][i] * Q[r][j]; R[i][j] = s; for (let r = 0; r < n; r++) Q[r][j] -= s * Q[r][i]; }
      let nr = 0; for (let r = 0; r < n; r++) nr += Q[r][j] ** 2; nr = Math.sqrt(nr); R[j][j] = nr; if (nr < 1e-12) return null;
      for (let r = 0; r < n; r++) Q[r][j] /= nr;
    }
    const qy = new Array(p).fill(0); for (let j = 0; j < p; j++) for (let r = 0; r < n; r++) qy[j] += Q[r][j] * y[r];
    const b = new Array(p).fill(0); for (let j = p - 1; j >= 0; j--) { let s = qy[j]; for (let k = j + 1; k < p; k++) s -= R[j][k] * b[k]; b[j] = s / R[j][j]; }
    const e = y.map((v, r) => v - X[r].reduce((s, x, j) => s + x * b[j], 0)), h = Q.map(row => row.reduce((s, q) => s + q * q, 0));
    // (RᵀR)⁻¹ diagonal, for standard errors: invert R (upper triangular).
    const Ri = Array.from({ length: p }, () => new Array(p).fill(0));
    for (let j = 0; j < p; j++) { Ri[j][j] = 1 / R[j][j]; for (let i = j - 1; i >= 0; i--) { let s = 0; for (let k = i + 1; k <= j; k++) s += R[i][k] * Ri[k][j]; Ri[i][j] = -s / R[i][i]; } }
    const vdiag = Ri.map(row => row.reduce((s, v) => s + v * v, 0));
    return { b, e, h, rss: e.reduce((s, v) => s + v * v, 0), vdiag };
  }
  const cheb = (x, d) => { const t = [1, x]; for (let k = 2; k <= d; k++) t.push(2 * x * t[k - 1] - t[k - 2]); return t.slice(0, d + 1); };

  // ---------- choosing a polynomial degree: training error, LOOCV, the truth ----------
  L.register("mspoly", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { deg: 3, n: 20, sigma: 0.3, seed: 7 };
    const show = knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    const f = x => Math.sin(3 * x), XG = Array.from({ length: 401 }, (_, i) => -1 + i / 200);
    let key = "", D = null;
    function compute(n, sig, seed) {
      const g = rng(seed * 977 + 3), x = [], y = [];
      for (let i = 0; i < n; i++) { const u = 2 * g() - 1; x.push(u); y.push(f(u) + sig * gauss(g)); }
      const maxd = Math.min(12, n - 3), res = [];
      for (let d = 0; d <= maxd; d++) {
        const r = lsq(x.map(u => cheb(u, d)), y); if (!r) break;
        const p = d + 1, train = r.rss / n;
        const loo = r.e.reduce((s, e, i) => s + (e / Math.max(1e-9, 1 - r.h[i])) ** 2, 0) / n;
        const test = sig * sig + XG.reduce((s, u) => s + (f(u) - cheb(u, d).reduce((t, c, j) => t + c * r.b[j], 0)) ** 2, 0) / XG.length;
        res.push({ d, b: r.b, train, loo, test, aic: n * Math.log(train) + 2 * (p + 1) + 2 * (p + 1) * (p + 2) / Math.max(1, n - p - 2), bic: n * Math.log(train) + Math.log(n) * (p + 1) });
      }
      const pick = k => res.reduce((m, r) => r[k] < m[k] ? r : m, res[0]).d;
      return { x, y, res, picks: { loo: pick("loo"), aic: pick("aic"), bic: pick("bic"), test: pick("test") } };
    }
    function draw() {
      const n = Math.round(S.n), sig = S.sigma;
      const kk = `${n}|${sig.toFixed(2)}|${S.seed}`; if (kk !== key) { key = kk; D = compute(n, sig, S.seed); }
      const maxd = D.res.length - 1; let d = Math.round(S.deg); if (d > maxd) { d = maxd; S.deg = d; show(); }
      [["n", n], ["deg", d]].forEach(([k2, v]) => { const o = root.querySelector(`[data-out=${k2}]`); if (o) o.textContent = v; });
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: data, truth, fit.
      const A = boxIn(a, -1, 1, -2, 2, 40, 30);
      axes(k, A, { xs: [-1, -0.5, 0, 0.5, 1], ys: [-2, -1, 0, 1, 2], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "x", grid: true });
      curve(k, A, f, -1, 1, C.muted, 2, { dash: [6, 4] });
      const r = D.res[d]; curve(k, A, u => cheb(u, d).reduce((t, c, j) => t + c * r.b[j], 0), -1, 1, C.data, 2.4, { n: 300 });
      D.x.forEach((u, i) => dot(k, A.X(u), A.Y(Math.max(-2, Math.min(2, D.y[i]))), 3.5, C.panel, C.ink, 1.4));
      label(k, `degree ${d} fit · - - truth sin(3x)`, A.left, a.y + 14, { size: 11, color: C.data });
      // Right: errors against degree, log scale.
      const lg = v => Math.log10(Math.max(v, 1e-4)), all = D.res.flatMap(q => [q.train, q.test, Math.min(q.loo, 100)]);
      const lo = Math.floor(lg(Math.min(...all)) * 2) / 2, hi = Math.min(2, Math.ceil(lg(Math.max(...all)) * 2) / 2);
      const B = boxIn(b, 0, maxd, lo, hi, 44, 54);
      const yt = []; for (let e = Math.ceil(lo); e <= hi; e++) yt.push(e);
      axes(k, B, { xs: D.res.map(q => q.d).filter(q => q % 2 === 0), ys: yt, fx: v => fmt(v, 0), fy: v => (v >= 0 ? fmt(10 ** v, 0) : fmt(10 ** v, -v)), xl: "degree", grid: true });
      const ser = (key2, col, lw, dash) => path(k, B, D.res.map(q => [q.d, Math.min(hi, lg(q[key2]))]), col, lw, dash);
      ser("train", C.muted, 2); ser("test", C.ink, 1.6, [5, 4]); ser("loo", C.accent, 2.4);
      D.res.forEach(q => { dot(k, B.X(q.d), B.Y(Math.min(hi, lg(q.loo))), 2.5, C.accent); });
      k.strokeStyle = alpha(C.data, 0.5); k.lineWidth = 6; k.beginPath(); k.moveTo(B.X(d), B.top); k.lineTo(B.X(d), B.Y(lo)); k.stroke();
      label(k, "— training MSE", B.left, b.y + 12, { size: 11 });
      label(k, "— leave-one-out CV", B.left, b.y + 26, { size: 11, color: C.accent });
      label(k, "- - true test error", B.left, b.y + 40, { size: 11, color: C.ink });
      const P = D.picks;
      out.innerHTML = `Degree ${d}: training MSE <b>${fmt(r.train, 3)}</b>, LOOCV <b>${r.loo > 100 ? fmt(r.loo, 0) : fmt(r.loo, 3)}</b>, true test error <b>${fmt(r.test, 3)}</b>. `
        + `Chosen degree: LOOCV <b>${P.loo}</b>, AICc <b>${P.aic}</b>, BIC <b>${P.bic}</b>; the truth's best is ${P.test}. `
        + "Training error only falls. LOOCV tracks the test error, U-shape included, and blows up when an edge point with leverage near 1 is left out. Try n = 60, or New data.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Freedman's paradox: screen noise, refit, find "significance" ----------
  L.register("msfreedman", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 100, p: 50, alpha: 0.25, seed: 1, data: "same" };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", D = null;
    function ols(X, y) {
      const n = X.length, q = X[0].length, r = lsq(X, y); if (!r) return null;
      const s2 = r.rss / (n - q), pv = r.b.map((bj, j) => tTwo(bj / Math.sqrt(s2 * r.vdiag[j]), n - q));
      return { pv, rss: r.rss };
    }
    function draw1(n, p, al, seed, mode) {
      const g = rng(seed * 4099 + 11), gen = () => { const X = [], y = []; for (let i = 0; i < n; i++) { const row = [1]; for (let j = 0; j < p; j++) row.push(gauss(g)); X.push(row); y.push(gauss(g)); } return { X, y }; };
      const A = gen(), full = ols(A.X, A.y), p1 = full.pv.slice(1), keep = [];
      p1.forEach((v, j) => { if (v < al) keep.push(j + 1); });
      const B = mode === "same" ? A : gen();
      let p2 = [], R2 = 0, pF = 1;
      if (keep.length && keep.length < n - 2) {
        const X2 = B.X.map(row => [1, ...keep.map(j => row[j])]), r2 = ols(X2, B.y);
        const my = B.y.reduce((s, v) => s + v, 0) / n, tss = B.y.reduce((s, v) => s + (v - my) ** 2, 0), q = keep.length;
        p2 = r2.pv.slice(1); R2 = 1 - r2.rss / tss; pF = fUp((R2 / q) / ((1 - R2) / (n - q - 1)), q, n - q - 1);
      }
      return { p1, keep, p2, R2, pF };
    }
    function draw() {
      const n = Math.round(S.n); let p = Math.round(S.p); if (p > n - 5) p = n - 5;
      [["n", n], ["p", p]].forEach(([k2, v]) => { const o = root.querySelector(`[data-out=${k2}]`); if (o) o.textContent = v; });
      const kk = `${n}|${p}|${S.alpha.toFixed(2)}|${S.seed}|${S.data}`; if (kk !== key) { key = kk; D = draw1(n, p, S.alpha, S.seed, S.data); }
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.4 });
      // Left: first-stage p-values, all noise, so uniform; the kept ones shaded.
      const nb = 20, cnt = new Array(nb).fill(0); D.p1.forEach(v => { cnt[Math.min(nb - 1, Math.floor(v * nb))]++; });
      const top = Math.max(...cnt, 3) * 1.15, A = boxIn(a, 0, 1, 0, top, 40, 30);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [], fx: v => fmt(v, 2), xl: "stage 1 p-values (all " + p + " predictors)" });
      cnt.forEach((c, i) => { const x0 = i / nb, kept = x0 + 0.5 / nb < S.alpha; k.fillStyle = alpha(kept ? C.accent : C.muted, kept ? 0.7 : 0.35); k.fillRect(A.X(x0), A.Y(c), A.X(1 / nb) - A.X(0) - 1, A.Y(0) - A.Y(c)); });
      k.strokeStyle = C.accent; k.setLineDash([4, 3]); k.lineWidth = 1.4; k.beginPath(); k.moveTo(A.X(S.alpha), A.top); k.lineTo(A.X(S.alpha), A.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, `kept: p < ${fmt(S.alpha, 2)} → ${D.keep.length} predictors`, A.left, a.y + 14, { size: 11, color: C.accent });
      // Right: stage-2 p-values of the kept predictors, refitted.
      const B = boxIn(b, 0, 1, 0, 1, 14, 30);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [], fx: v => fmt(v, 2), xl: `stage 2 p-values, refitted on ${S.data === "same" ? "the same" : "fresh"} data` });
      k.fillStyle = alpha(C.bad, 0.12); k.fillRect(B.X(0), B.top, B.X(0.05) - B.X(0), B.height); label(k, "p < 0.05", B.X(0.05) + 4, B.top + B.height - 6, { size: 10, color: C.bad });
      const sorted = D.p2.slice().sort((u, v) => u - v), rowH = B.height / Math.max(sorted.length + 1, 8);
      sorted.forEach((v, i) => dot(k, B.X(v), B.top + (i + 0.8) * rowH, 4, v < 0.05 ? C.bad : C.data, C.ink, 1));
      const sig = D.p2.filter(v => v < 0.05).length;
      label(k, `${sig} of ${D.p2.length} "significant" at 5%`, B.left + 4, b.y + 14, { size: 11, color: sig ? C.bad : C.muted });
      out.innerHTML = `Every predictor and the response are independent noise. Stage 1 p-values are uniform, as they should be. `
        + `Refitting the ${D.keep.length} survivors on ${S.data === "same" ? "the <b>same</b>" : "<b>fresh</b>"} data: R² = <b>${fmt(D.R2, 3)}</b>, overall F-test p = <b>${D.pF < 1e-4 ? D.pF.toExponential(1) : fmt(D.pF, 4)}</b>, ${sig} coefficients with p < 0.05. `
        + (S.data === "same" ? "The selection used these data, so the refit's p-values are piled near 0. Switch to fresh data: the same predictors look like the noise they are." : "On data the selection never saw, the p-values are uniform again and the F-test is honest.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
