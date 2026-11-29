// Tour and playground figures for trustworthy ML: adversarial robustness, distribution shift,
// uncertainty and calibration, differential privacy and fairness. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); if (held !== null) { e.preventDefault(); move(held, x, y); } });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "default"; });
    const stop = () => { if (!start) return; if (held === null && !moved) tap(...start); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  function pbox(x0, x1, y0, y1, l, t, w, h) { const B = box(x0, x1, y0, y1, l, t, w, h); return Object.assign(B, { x0, x1, y0, y1, ix: px => x0 + (px - B.left) / B.width * (x1 - x0), iy: py => y1 - (py - B.top) / B.height * (y1 - y0) }); }
  function squareBox(p, x0, x1, y0, y1, pad = 10) { const s = Math.min(p.w, p.h) - 2 * pad, ox = p.x + (p.w - s) / 2, oy = p.y + (p.h - s) / 2; return pbox(x0, x1, y0, y1, ox, oy, s, s); }
  function frame(k, B, color = C.line, lw = 1) { k.strokeStyle = color; k.lineWidth = lw; k.strokeRect(B.left, B.top, B.width, B.height); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  function arrow(k, x0, y0, x1, y1, color, lw = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = 8;
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - h * Math.cos(a - 0.4), y1 - h * Math.sin(a - 0.4)); k.lineTo(x1 - h * Math.cos(a + 0.4), y1 - h * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  // Standard normal cdf (Abramowitz–Stegun 7.1.26 via erf) and its inverse (Acklam's rational approximation).
  function Phi(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2); return x >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
  function PhiInv(p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const lo = 0.02425; let q, r;
    if (p < lo) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - lo) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const npdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  L.trust = { Phi, PhiInv, npdf };

  // ---------- Adversarial tour: the worst perturbation of a linear classifier, and the effect of dimension ----------
  L.register("adv-ball", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eps: 0.1, norm: "inf" }; knobs(root, S, 2); wire(root, S);
    const w = [0.8, 0.6], b = -0.1, s = p => w[0] * p[0] + w[1] * p[1] + b;
    let x = [0.75, 0.3], B = null;
    drag(cv, { hit: (px, py) => B && Math.hypot(B.X(x[0]) - px, B.Y(x[1]) - py) < 26 ? 0 : null, move: (_, px, py) => { x = [clamp(B.ix(px), -1.4, 1.4), clamp(B.iy(py), -1.4, 1.4)]; } });
    function draw() {
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.6 }), k = P.k;
      B = squareBox(P.a, -1.5, 1.5, -1.5, 1.5, 8);
      // shaded half-planes
      clip(k, B, () => {
        const ww2 = w[0] ** 2 + w[1] ** 2, p0 = [-b * w[0] / ww2, -b * w[1] / ww2], t = [-w[1], w[0]], u = [w[0] / Math.sqrt(ww2), w[1] / Math.sqrt(ww2)];
        for (const [sg, col] of [[1, C.accent], [-1, C.data]]) {
          k.fillStyle = alpha(col, 0.12); k.beginPath();
          [[p0[0] - 9 * t[0], p0[1] - 9 * t[1]], [p0[0] + 9 * t[0], p0[1] + 9 * t[1]], [p0[0] + 9 * t[0] + 9 * sg * u[0], p0[1] + 9 * t[1] + 9 * sg * u[1]], [p0[0] - 9 * t[0] + 9 * sg * u[0], p0[1] - 9 * t[1] + 9 * sg * u[1]]].forEach((q, i) => i ? k.lineTo(B.X(q[0]), B.Y(q[1])) : k.moveTo(B.X(q[0]), B.Y(q[1])));
          k.closePath(); k.fill();
        }
        k.strokeStyle = C.ink; k.lineWidth = 1.6; k.beginPath(); k.moveTo(B.X(-1.5), B.Y((-b + 0.8 * 1.5) / 0.6)); k.lineTo(B.X(1.5), B.Y((-b - 0.8 * 1.5) / 0.6)); k.stroke();
      });
      frame(k, B);
      const y = s(x) >= 0 ? 1 : -1, ww = Math.hypot(...w), dual = S.norm === "inf" ? Math.abs(w[0]) + Math.abs(w[1]) : ww;
      const del = S.norm === "inf" ? [-S.eps * y * Math.sign(w[0]), -S.eps * y * Math.sign(w[1])] : [-S.eps * y * w[0] / ww, -S.eps * y * w[1] / ww];
      const xa = [x[0] + del[0], x[1] + del[1]], flips = (s(xa) >= 0 ? 1 : -1) !== y;
      // the ball
      k.strokeStyle = C.ink; k.lineWidth = 1.4; k.setLineDash([4, 3]); k.fillStyle = alpha(C.ink, 0.05); k.beginPath();
      if (S.norm === "inf") k.rect(B.X(x[0] - S.eps), B.Y(x[1] + S.eps), B.X(x[0] + S.eps) - B.X(x[0] - S.eps), B.Y(x[1] - S.eps) - B.Y(x[1] + S.eps));
      else k.arc(B.X(x[0]), B.Y(x[1]), S.eps / 3 * B.width, 0, 2 * Math.PI);
      k.fill(); k.stroke(); k.setLineDash([]);
      if (S.eps > 0.02) arrow(k, B.X(x[0]), B.Y(x[1]), B.X(xa[0]), B.Y(xa[1]), flips ? (C.bad || C.accent) : C.muted, 2);
      dot(k, B.X(x[0]), B.Y(x[1]), 8, y > 0 ? C.accent : C.data, C.panel, 2);
      if (S.eps > 0.02) dot(k, B.X(xa[0]), B.Y(xa[1]), 5, (s(xa) >= 0) ? C.accent : C.data, C.ink, 1.5);
      label(k, "drag the point", B.left + 6, B.top + B.height - 8, { size: 11 });
      // right: score change against dimension for weights spread evenly, ||w||_2 = 1
      const p = P.b, R = pbox(0, 5, 0, 3.2, p.x + 44, p.y + 22, p.w - 58, p.h - 66);
      const marg = Math.abs(s(x)) / ww;
      axes(k, R, { xs: [0, 1, 2, 3, 4, 5], fx: v => (v === 0 ? "1" : "10" + "⁰¹²³⁴⁵"[v]), ys: [0, 1, 2, 3], xl: "dimension d (log scale)", grid: true });
      label(k, "largest change in score, ‖w‖₂ = 1", p.x + 4, p.y + 6, { base: "top", size: 11 });
      curve(k, R, t => S.eps * Math.sqrt(10 ** t), 0, 5, C.accent, 2.4);
      curve(k, R, () => S.eps, 0, 5, C.data, 2, { dash: [5, 4] });
      k.strokeStyle = C.ink; k.lineWidth = 1.3; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(R.left, R.Y(marg)); k.lineTo(R.left + R.width, R.Y(marg)); k.stroke(); k.setLineDash([]);
      label(k, "L∞: ε√d", R.X(4.9), R.Y(Math.min(3.05, S.eps * Math.sqrt(1e5))) + (S.eps * Math.sqrt(1e5) > 3 ? 14 : -6), { align: "right", color: C.accent, size: 11.5 });
      label(k, "L2: ε", R.X(4.9), R.Y(S.eps) + 14, { align: "right", color: C.data, size: 11.5 });
      label(k, "this point's margin", R.left + 6, R.Y(marg) - 5, { color: C.ink, size: 11 });
      const dstar = S.eps > 0 ? (marg / S.eps) ** 2 : Infinity;
      out.innerHTML = `score margin ${fmt(Math.abs(s(x)), 3)} · worst ${S.norm === "inf" ? "L∞" : "L2"} change ε‖w‖${S.norm === "inf" ? "₁" : "₂"} = <b>${fmt(S.eps * dual, 3)}</b> · ${flips ? "<b>the prediction flips</b>" : "the prediction holds"} · with d inputs and the same per-coordinate ε, an L∞ attack flips this margin once d ≥ <b>${isFinite(dstar) ? Math.ceil(dstar).toLocaleString() : "∞"}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Adversarial playground: randomised smoothing certificates ----------
  L.register("smoothing", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sigma: 0.25, ln: 3, seed: 1 }; knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; noise = null; } });
    const f = (u, v) => { const r = Math.hypot(u, v), th = Math.atan2(v, u); return r < 0.62 + 0.28 * Math.cos(3 * th) ? 1 : 0; };
    let x = [0.45, 0.1], B = null, noise = null, gcache = null;
    function makeNoise() { const r = rng(17 + S.seed * 7919), N = 10000, z = new Float64Array(2 * N); for (let i = 0; i < 2 * N; i++) z[i] = gauss(r); return z; }
    const put = (px, py) => { x = [clamp(B.ix(px), -1.15, 1.15), clamp(B.iy(py), -1.15, 1.15)]; };
    drag(cv, { hit: (px, py) => B && Math.hypot(B.X(x[0]) - px, B.Y(x[1]) - py) < 26 ? 0 : null, move: (_, px, py) => put(px, py), tap: (px, py) => { if (B) put(px, py); } });
    function gGrid() {
      const key = `${S.sigma}`; if (gcache && gcache.key === key) return gcache;
      const G = 46, z = noise, m = 300, vals = [];
      for (let i = 0; i < G; i++) { vals.push([]); for (let j = 0; j < G; j++) { const u = -1.2 + (i + 0.5) * 2.4 / G, v = -1.2 + (j + 0.5) * 2.4 / G; let c = 0; for (let q = 0; q < m; q++) c += f(u + S.sigma * z[2 * q], v + S.sigma * z[2 * q + 1]); vals[i].push(c / m); } }
      return (gcache = { key, G, vals });
    }
    function draw() {
      if (!noise) { noise = makeNoise(); gcache = null; }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.6);
      B = squareBox({ x: 0, y: 0, w: W, h: H }, -1.2, 1.2, -1.2, 1.2, 6);
      const g = gGrid(), cw = B.width / g.G;
      clip(k, B, () => {
        for (let i = 0; i < g.G; i++) for (let j = 0; j < g.G; j++) { const u = -1.2 + (i + 0.5) * 2.4 / g.G, v = -1.2 + (j + 0.5) * 2.4 / g.G, fa = f(u, v), ga = g.vals[i][j] > 0.5 ? 1 : 0; const x0 = Math.round(B.X(u) - cw / 2), x1 = Math.round(B.X(u) + cw / 2), y0 = Math.round(B.Y(v) - cw / 2), y1 = Math.round(B.Y(v) + cw / 2); k.fillStyle = alpha(fa ? C.accent : C.data, 0.16); k.fillRect(x0, y0, x1 - x0, y1 - y0); if (fa !== ga) { k.fillStyle = alpha(C.ink, 0.13); k.fillRect(x0, y0, x1 - x0, y1 - y0); } }
        // f's boundary
        k.strokeStyle = C.ink; k.lineWidth = 1.6; k.beginPath();
        for (let t = 0; t <= 360; t++) { const th = t / 180 * Math.PI, r = 0.62 + 0.28 * Math.cos(3 * th); const X = B.X(r * Math.cos(th)), Y = B.Y(r * Math.sin(th)); t ? k.lineTo(X, Y) : k.moveTo(X, Y); }
        k.stroke();
      });
      frame(k, B);
      const n = Math.round(10 ** S.ln), z = noise; let cnt = 0;
      const c = f(x[0], x[1]) ? 1 : 0;   // guess A from f at the point (as n0 noisy votes would, for points not on the boundary)
      for (let q = 0; q < n; q++) if (f(x[0] + S.sigma * z[2 * q], x[1] + S.sigma * z[2 * q + 1]) === c) cnt++;
      let A = c, pHat = cnt / n; if (pHat < 0.5) { A = 1 - c; pHat = 1 - pHat; }
      const lowB = pHat - Math.sqrt(Math.log(1 / 0.001) / (2 * n)), R = lowB > 0.5 ? S.sigma * PhiInv(lowB) : 0;
      clip(k, B, () => {
        const show = Math.min(n, 400);
        for (let q = 0; q < show; q++) { const u = x[0] + S.sigma * z[2 * q], v = x[1] + S.sigma * z[2 * q + 1]; k.fillStyle = alpha(f(u, v) ? C.accent : C.data, 0.75); k.fillRect(B.X(u) - 1.5, B.Y(v) - 1.5, 3, 3); }
        if (R > 0) { k.strokeStyle = C.ink; k.lineWidth = 2; k.setLineDash([6, 4]); k.beginPath(); k.arc(B.X(x[0]), B.Y(x[1]), R / 2.4 * B.width, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]); }
      });
      dot(k, B.X(x[0]), B.Y(x[1]), 7, A ? C.accent : C.data, C.ink, 2);
      label(k, "drag or tap · grey cells: g disagrees with f", B.left + 6, B.top + B.height - 8, { size: 11 });
      const name = v => (v ? "orange" : "teal");
      out.innerHTML = `f says <b>${name(c)}</b> · ${n.toLocaleString()} noisy votes: ${fmt(pHat * 100, 1)}% for <b>${name(A)}</b>, so g says ${name(A)} · lower bound p̲_A = p̂ − √(ln(1/α)/2n) = ${fmt(lowB, 4)} (α = 0.001) · ` + (R > 0 ? `certified radius R = σΦ⁻¹(p̲_A) = <b>${fmt(R, 3)}</b> (dashed circle)` : `<b>abstain</b>: p̲_A ≤ ½, no certificate`) + ` · largest radius this n allows: ${fmt(S.sigma * PhiInv(1 - Math.sqrt(Math.log(1000) / (2 * n))), 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Distribution shift tour: importance weighting under covariate shift ----------
  L.register("cov-shift", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 1.5, s: 0.5, seed: 1 }; knobs(root, S, 2); wire(root, S, { resample: () => { S.seed++; data = null; } });
    const f = x => Math.sin(2 * x) + x / 2;
    let data = null;
    function sample() { const r = rng(5 + 977 * S.seed), xs = [], ys = []; for (let i = 0; i < 200; i++) { const x = gauss(r); xs.push(x); ys.push(f(x) + 0.3 * gauss(r)); } return { xs, ys }; }
    function wls(xs, ys, ws) { let a = 0, b = 0, c = 0, d = 0, e = 0; xs.forEach((x, i) => { const w = ws[i]; a += w; b += w * x; c += w * x * x; d += w * ys[i]; e += w * x * ys[i]; }); const det = a * c - b * b; return [(c * d - b * e) / det, (a * e - b * d) / det]; }
    function testMSE(ab) { let num = 0, den = 0; for (let x = S.m - 5 * S.s; x <= S.m + 5 * S.s; x += S.s / 80) { const q = npdf(x, S.m, S.s); num += q * ((f(x) - ab[0] - ab[1] * x) ** 2); den += q; } return num / den + 0.09; }
    function bestLine() { const xs = [], ys = [], ws = []; for (let x = S.m - 5 * S.s; x <= S.m + 5 * S.s; x += S.s / 80) { xs.push(x); ys.push(f(x)); ws.push(npdf(x, S.m, S.s)); } return wls(xs, ys, ws); }
    function draw() {
      if (!data) data = sample();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.15 : 0.5);
      const T = pbox(-3.2, 4.2, -2.6, 3.6, 40, 12, W - 54, H * 0.66 - 30), Bt = pbox(-3.2, 4.2, 0, 1.0, 40, H * 0.66 + 8, W - 54, H * 0.34 - 38);
      const ws = data.xs.map(x => npdf(x, S.m, S.s) / npdf(x, 0, 1)), sw = ws.reduce((a, b) => a + b, 0), sw2 = ws.reduce((a, b) => a + b * b, 0), ess = sw * sw / sw2;
      const un = wls(data.xs, data.ys, data.xs.map(() => 1)), iw = wls(data.xs, data.ys, ws), be = bestLine();
      axes(k, T, { xs: [-3, -2, -1, 0, 1, 2, 3, 4], ys: [-2, 0, 2], grid: true });
      clip(k, T, () => { k.fillStyle = alpha(C.accent, 0.08); const lo = S.m - 2 * S.s, hi = S.m + 2 * S.s; k.fillRect(T.X(lo), T.top, T.X(hi) - T.X(lo), T.height); });
      curve(k, T, f, -3.2, 4.2, alpha(C.ink, 0.5), 1.5, { dash: [4, 3] });
      const wmax = Math.max(...ws);
      data.xs.forEach((x, i) => { const r = 1.6 + 7 * Math.sqrt(ws[i] / wmax); dot(k, T.X(x), T.Y(data.ys[i]), r, alpha(C.data, 0.35 + 0.5 * ws[i] / wmax), null); });
      curve(k, T, x => un[0] + un[1] * x, -3.2, 4.2, C.muted, 2.2);
      curve(k, T, x => iw[0] + iw[1] * x, -3.2, 4.2, C.accent, 2.6);
      label(k, nr ? "grey: unweighted · orange: weighted" : "true curve (dashed) · grey: unweighted fit · orange: weighted fit · dot size ∝ weight", T.left + 4, T.top + 12, { size: 11 });
      label(k, "test region", T.X(S.m), T.top + T.height - 6, { align: "center", color: C.accent, size: 11 });
      axes(k, Bt, { xs: [-3, -2, -1, 0, 1, 2, 3, 4], ys: [] });
      const top = Math.max(npdf(0, 0, 1), npdf(S.m, S.m, S.s)) * 1.05, Bd = pbox(-3.2, 4.2, 0, top, Bt.left, Bt.top, Bt.width, Bt.height);
      curve(k, Bd, x => npdf(x, 0, 1), -3.2, 4.2, C.data, 2.2); curve(k, Bd, x => npdf(x, S.m, S.s), -3.2, 4.2, C.accent, 2.2);
      label(k, "training p(x)", Bd.X(-2.9), Bd.top + 12, { color: C.data, size: 11 });
      label(k, "test q(x)", Bd.X(4.1), Bd.top + 12, { color: C.accent, size: 11, align: "right" });
      out.innerHTML = `test MSE: unweighted <b>${fmt(testMSE(un), 3)}</b> · importance weighted <b>${fmt(testMSE(iw), 3)}</b> · best possible line ${fmt(testMSE(be), 3)} · effective sample size (Σw)²/Σw² = <b>${fmt(ess, 1)}</b> of 200` + (S.s * S.s >= 2 ? " · the test spread exceeds √2 × the training spread, so the weights have infinite variance" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Distribution shift playground: max-softmax versus Mahalanobis OOD scores ----------
  L.register("ood-scores", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { spread: 0.8 }; knobs(root, S, 2);
    let c = [7, 0], B = null;
    wire(root, S, { far: () => { c = [7.5, 0]; }, side: () => { c = [1, 5.5]; }, between: () => { c = [1, 0]; } });
    const mus = [[0, 0], [2, 0]], r0 = rng(11), base = [], ood = [];
    for (let i = 0; i < 600; i++) { const y = i % 2; base.push([mus[y][0] + gauss(r0), mus[y][1] + gauss(r0), y]); }
    for (let i = 0; i < 400; i++) ood.push([gauss(r0), gauss(r0)]);
    const msp = p => { const a = -0.5 * ((p[0] - 0) ** 2 + p[1] ** 2), b = -0.5 * ((p[0] - 2) ** 2 + p[1] ** 2), m = Math.max(a, b); return 1 / (1 + Math.exp(Math.min(a, b) - m)); };
    const mah = p => Math.sqrt(Math.min(p[0] ** 2 + p[1] ** 2, (p[0] - 2) ** 2 + p[1] ** 2));
    function auroc(sIn, sOut) { let c = 0; const a = sIn.slice().sort((x, y) => x - y); for (const v of sOut) { let lo = 0, hi = a.length; while (lo < hi) { const md = (lo + hi) >> 1; if (a[md] < v) lo = md + 1; else hi = md; } let lo2 = lo, hi2 = a.length; while (lo2 < hi2) { const md = (lo2 + hi2) >> 1; if (a[md] <= v) lo2 = md + 1; else hi2 = md; } c += lo + (lo2 - lo) / 2; } return c / (sIn.length * sOut.length); }
    drag(cv, { hit: (px, py) => B && Math.hypot(B.X(c[0]) - px, B.Y(c[1]) - py) < 30 ? 0 : null, move: (_, px, py) => { c = [clamp(B.ix(px), B.x0 + 0.2, B.x1 - 0.2), clamp(B.iy(py), B.y0 + 0.2, B.y1 - 0.2)]; }, tap: (px, py) => { if (B && px < B.left + B.width) c = [clamp(B.ix(px), B.x0 + 0.2, B.x1 - 0.2), clamp(B.iy(py), B.y0 + 0.2, B.y1 - 0.2)]; } });
    function hist(k, R, a, b, va, vb, title, nb = 24) {
      const lo = R.x0, hi = R.x1, ca = new Array(nb).fill(0), cb = new Array(nb).fill(0);
      va.forEach(v => ca[clamp(Math.floor((v - lo) / (hi - lo) * nb), 0, nb - 1)]++); vb.forEach(v => cb[clamp(Math.floor((v - lo) / (hi - lo) * nb), 0, nb - 1)]++);
      const mx = Math.max(...ca.map(x => x / va.length), ...cb.map(x => x / vb.length));
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(R.left, R.top + R.height); k.lineTo(R.left + R.width, R.top + R.height); k.stroke();
      for (const [cnt, n, col] of [[ca, va.length, a], [cb, vb.length, b]]) { k.fillStyle = alpha(col, 0.45); cnt.forEach((v, i) => { const h = v / n / mx * R.height; k.fillRect(R.left + i / nb * R.width + 1, R.top + R.height - h, R.width / nb - 2, h); }); }
      label(k, title, R.left, R.top - 6, { size: 11, color: C.ink });
      label(k, fmt(lo, 1), R.left, R.top + R.height + 14, { size: 11, align: "left" }); label(k, fmt(hi, 1), R.left + R.width, R.top + R.height + 14, { size: 11, align: "right" });
    }
    function draw() {
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.5 }), k = P.k;
      const pa = P.a; B = pbox(-3.5, 10, -4.5, 7.5, pa.x + 4, pa.y + 4, pa.w - 8, Math.min(pa.h - 8, (pa.w - 8) * 12 / 13.5));
      frame(k, B);
      clip(k, B, () => {
        k.fillStyle = alpha(C.data, 0.07); k.fillRect(B.left, B.top, B.X(1) - B.left, B.height); k.fillStyle = alpha(C.accent, 0.07); k.fillRect(B.X(1), B.top, B.left + B.width - B.X(1), B.height);
        k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.2; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(B.X(1), B.top); k.lineTo(B.X(1), B.top + B.height); k.stroke(); k.setLineDash([]);
        base.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 2.2, alpha(p[2] ? C.accent : C.data, 0.7), null));
        ood.forEach(q => dot(k, B.X(c[0] + S.spread * q[0]), B.Y(c[1] + S.spread * q[1]), 2.2, null, alpha(C.ink, 0.55), 1));
      });
      dot(k, B.X(c[0]), B.Y(c[1]), 9, alpha(C.panel, 0.8), C.ink, 2);
      label(k, "drag the ringed cloud (OOD)", B.left + 6, B.top + B.height - 8, { size: 11 });
      const O = ood.map(q => [c[0] + S.spread * q[0], c[1] + S.spread * q[1]]);
      const mIn = base.map(msp), mOut = O.map(msp), dIn = base.map(mah), dOut = O.map(mah);
      const aM = auroc(mIn.map(v => -v), mOut.map(v => -v)), aD = auroc(dIn, dOut);
      const pb = P.b, g = 50, hh = (pb.h - g * 2 - 10) / 2;
      hist(k, pbox(0.5, 1, 0, 1, pb.x + 8, pb.y + 24, pb.w - 16, hh), C.data, C.ink, mIn, mOut, `max softmax probability · AUROC ${fmt(aM, 3)}`);
      const dmax = Math.max(8, ...dOut.map(v => Math.ceil(v)));
      hist(k, pbox(0, Math.min(dmax, 14), 0, 1, pb.x + 8, pb.y + 24 + hh + g, pb.w - 16, hh), C.data, C.ink, dIn, dOut, `Mahalanobis distance · AUROC ${fmt(aD, 3)}`);
      label(k, "teal: training-like inputs · dark: OOD cloud", pb.x + 8, pb.y + pb.h - 4, { size: 11 });
      out.innerHTML = `OOD cloud at (${fmt(c[0], 1)}, ${fmt(c[1], 1)}) · mean max-softmax: in-distribution ${fmt(mIn.reduce((a, b) => a + b, 0) / mIn.length, 3)}, OOD <b>${fmt(mOut.reduce((a, b) => a + b, 0) / mOut.length, 3)}</b> · AUROC (1 = perfect, 0.5 = chance, 0 = perfectly backwards): softmax <b>${fmt(aM, 3)}</b>, Mahalanobis <b>${fmt(aD, 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Uncertainty tour: reliability diagram and temperature scaling ----------
  L.register("reliability", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { T: 1 }; const show = knobs(root, S, 2);
    const K = 10, r = rng(23);
    function make(n) { const Z = [], y = []; for (let i = 0; i < n; i++) { const Lg = Array.from({ length: K }, () => 1.5 * gauss(r)), m = Math.max(...Lg), e = Lg.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0); let u = r() * t, c = 0; while (u > e[c] && c < K - 1) { u -= e[c]; c++; } y.push(c); Z.push(Lg.map(v => 3 * v + 0.5 * gauss(r))); } return { Z, y }; }
    const test = make(5000), val = make(3000);
    function probs(z, T) { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); }
    function stats(D, T) {
      const M = 15, cnt = new Array(M).fill(0), acc = new Array(M).fill(0), conf = new Array(M).fill(0); let nll = 0, right = 0, mc = 0;
      D.Z.forEach((z, i) => { const p = probs(z, T); let a = 0; for (let k = 1; k < K; k++) if (p[k] > p[a]) a = k; const c = p[a], b = Math.min(M - 1, Math.floor(c * M)); cnt[b]++; conf[b] += c; if (a === D.y[i]) { acc[b]++; right++; } mc += c; nll -= Math.log(p[D.y[i]] + 1e-12); });
      const n = D.Z.length; let ece = 0; for (let b = 0; b < M; b++) if (cnt[b]) ece += cnt[b] / n * Math.abs(acc[b] / cnt[b] - conf[b] / cnt[b]);
      return { M, cnt, acc, conf, ece, nll: nll / n, accuracy: right / n, mc: mc / n, n };
    }
    wire(root, S, { fit: () => { let best = 1, bv = Infinity; for (let T = 0.5; T <= 6; T += 0.05) { const v = stats(val, T).nll; if (v < bv) { bv = v; best = T; } } S.T = +best.toFixed(2); show(); } });
    let cache = null;
    function draw() {
      if (!cache || cache.T !== S.T) cache = { T: S.T, st: stats(test, S.T) };
      const st = cache.st, nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.52);
      const R = pbox(0, 1, 0, 1, 46, 14, Math.min(W - 60, (H - 110) * 1.25), H - 110), Hb = pbox(0, 1, 0, 1, R.left, R.top + R.height + 34, R.width, 44);
      axes(k, R, { xs: [0, 0.2, 0.4, 0.6, 0.8, 1], ys: [0, 0.2, 0.4, 0.6, 0.8, 1], fx: v => v.toFixed(1), fy: v => v.toFixed(1), grid: true });
      label(k, "accuracy in the bin", R.left + 6, R.top + 4, { base: "top", size: 11 });
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.2; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(R.X(0), R.Y(0)); k.lineTo(R.X(1), R.Y(1)); k.stroke(); k.setLineDash([]);
      for (let b = 0; b < st.M; b++) { if (!st.cnt[b]) continue; const a = st.acc[b] / st.cnt[b], c = st.conf[b] / st.cnt[b], x0 = R.X(b / st.M) + 1, w = R.width / st.M - 2;
        k.fillStyle = alpha(C.data, 0.75); k.fillRect(x0, R.Y(a), w, R.Y(0) - R.Y(a));
        k.fillStyle = alpha(C.bad || C.accent, 0.28); const top = Math.min(R.Y(a), R.Y(c)), bot = Math.max(R.Y(a), R.Y(c)); k.fillRect(x0, top, w, bot - top);
        k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(x0, R.Y(c)); k.lineTo(x0 + w, R.Y(c)); k.stroke(); }
      const mx = Math.max(...st.cnt);
      for (let b = 0; b < st.M; b++) { const h = st.cnt[b] / mx * Hb.height; k.fillStyle = alpha(C.ink, 0.35); k.fillRect(Hb.X(b / st.M) + 1, Hb.top + Hb.height - h, Hb.width / st.M - 2, h); }
      label(k, nr ? "confidence → (count per bin below)" : "confidence →   (below: how many predictions per bin)", R.left + R.width, R.top + R.height + 28, { align: "right", size: 11 });
      const lx = R.left + R.width + 18;
      if (!nr && lx + 150 < W) { const items = [["accuracy", C.data], ["mean confidence", C.accent], ["gap", C.bad || C.accent]]; items.forEach(([t, c], i) => { k.fillStyle = alpha(c, i === 2 ? 0.35 : 0.8); k.fillRect(lx, R.top + 20 + i * 22, 14, 10); label(k, t, lx + 20, R.top + 29 + i * 22, { size: 11.5, color: C.ink }); }); }
      out.innerHTML = `T = ${fmt(S.T, 2)} · accuracy <b>${fmt(st.accuracy, 4)}</b> (unchanged by T) · mean confidence <b>${fmt(st.mc, 4)}</b> · ECE (15 bins) <b>${fmt(st.ece, 4)}</b> · log loss ${fmt(st.nll, 4)} · ${st.n.toLocaleString()} test predictions`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Uncertainty playground: split conformal bands ----------
  L.register("conformal-band", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.1, n: 100, score: "abs", seed: 1 }; knobs(root, S, 2); wire(root, S, { resample: () => { S.seed++; } });
    const oN = root.querySelector('[data-out="n"]');
    const f = x => Math.sin(3 * x) + 0.3 * x, sd = x => (x > 0 ? 0.4 : 0.1);
    const rt = rng(3), test = []; for (let i = 0; i < 1500; i++) { const x = -2 + 4 * rt(); test.push([x, f(x) + sd(x) * gauss(rt)]); }
    function draw() {
      const n = Math.round(S.n), r = rng(101 + 7 * S.seed), cal = []; if (oN) oN.textContent = String(n); for (let i = 0; i < n; i++) { const x = -2 + 4 * r(); cal.push([x, f(x) + sd(x) * gauss(r)]); }
      const scale = x => (S.score === "scaled" ? sd(x) : 1), sc = cal.map(([x, y]) => Math.abs(y - f(x)) / scale(x)).sort((a, b) => a - b);
      const kq = Math.ceil((n + 1) * (1 - S.a)), qh = kq > n ? Infinity : sc[kq - 1];
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.1 : 0.52);
      const T = pbox(-2, 2, -3, 3, 40, 10, W - 54, H * 0.7 - 30), Sb = pbox(0, 1, 0, 1, 40, H * 0.7 + 14, W - 54, H * 0.3 - 40);
      axes(k, T, { xs: [-2, -1, 0, 1, 2], ys: [-2, 0, 2], grid: true });
      clip(k, T, () => {
        k.fillStyle = alpha(C.accent, 0.16); k.beginPath();
        for (let i = 0; i <= 200; i++) { const x = -2 + 4 * i / 200, w = isFinite(qh) ? qh * scale(x) : 10; i ? k.lineTo(T.X(x), T.Y(f(x) + w)) : k.moveTo(T.X(x), T.Y(f(x) + w)); }
        for (let i = 200; i >= 0; i--) { const x = -2 + 4 * i / 200, w = isFinite(qh) ? qh * scale(x) : 10; k.lineTo(T.X(x), T.Y(f(x) - w)); }
        k.closePath(); k.fill();
        let miss = 0, mL = 0, nL = 0, mR = 0, nR = 0;
        test.forEach(([x, y], i) => { const inb = Math.abs(y - f(x)) <= qh * scale(x); if (x < 0) { nL++; if (!inb) mL++; } else { nR++; if (!inb) mR++; } if (!inb) miss++; if (i < 400) { if (inb) dot(k, T.X(x), T.Y(y), 1.8, alpha(C.ink, 0.35), null); else dot(k, T.X(x), T.Y(y), 3.6, null, C.bad || C.accent, 1.5); } });
        draw.cov = [1 - miss / test.length, 1 - mL / nL, 1 - mR / nR];
        cal.forEach(([x, y]) => dot(k, T.X(x), T.Y(y), 3, C.data, null));
      });
      curve(k, T, f, -2, 2, C.accent, 2.2);
      label(k, nr ? "teal: calibration · grey: test" : "teal: calibration points · grey: test points · ringed: outside the band", T.left + 6, T.top + 12, { size: 11 });
      // sorted scores
      const smax = Math.max(sc[n - 1], isFinite(qh) ? qh : 0) * 1.05 || 1;
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(Sb.left, Sb.top + Sb.height); k.lineTo(Sb.left + Sb.width, Sb.top + Sb.height); k.stroke();
      sc.forEach((v, i) => { const x = Sb.left + (i + 0.5) / n * Sb.width, h = v / smax * Sb.height; k.fillStyle = i < kq ? alpha(C.data, 0.7) : alpha(C.ink, 0.3); k.fillRect(x - Math.max(1, Sb.width / n / 2 - 0.5), Sb.top + Sb.height - h, Math.max(2, Sb.width / n - 1), h); });
      if (isFinite(qh)) { const y = Sb.top + Sb.height - qh / smax * Sb.height; k.strokeStyle = C.accent; k.lineWidth = 1.5; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(Sb.left, y); k.lineTo(Sb.left + Sb.width, y); k.stroke(); k.setLineDash([]); }
      label(k, nr ? `sorted scores · q̂ = no. ${kq} of ${n}` : `calibration scores, sorted · q̂ = score number ${kq} of ${n}${kq > n ? " (does not exist, so q̂ = ∞)" : ""}`, Sb.left, Sb.top - 4, { size: 11 });
      const [c0, c1, c2] = draw.cov;
      out.innerHTML = `k = ⌈(n+1)(1−α)⌉ = ${kq} · q̂ = <b>${isFinite(qh) ? fmt(qh, 3) : "∞"}</b> · coverage on 1,500 test points: <b>${fmt(c0 * 100, 1)}%</b> (target ≥ ${fmt((1 - S.a) * 100, 0)}%) · left, quiet half ${fmt(c1 * 100, 1)}% · right, noisy half ${fmt(c2 * 100, 1)}% · mean width ${isFinite(qh) ? fmt(2 * qh * (S.score === "scaled" ? 0.25 : 1), 3) : "∞"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Differential privacy: exact Gaussian accounting helpers ----------
  const dGauss = (eps, mu) => Phi(mu / 2 - eps / mu) - Math.exp(eps) * Phi(-mu / 2 - eps / mu);
  function epsFor(mu, delta) { if (dGauss(0, mu) <= delta) return 0; let lo = 0, hi = 400; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (dGauss(m, mu) > delta) lo = m; else hi = m; } return hi; }
  function muFor(eps, delta) { let lo = 1e-4, hi = 50; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (dGauss(eps, m) > delta) hi = m; else lo = m; } return lo; }

  // ---------- Differential privacy tour: Laplace and Gaussian noise on neighbouring counts ----------
  L.register("dp-noise", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eps: 0.5, mech: "laplace" }; knobs(root, S, 2); wire(root, S);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.05 : 0.5);
      const lap = S.mech === "laplace", b = 1 / S.eps, sig = lap ? 0 : 1 / muFor(S.eps, 1e-5);
      const dens = (z, m) => lap ? Math.exp(-Math.abs(z - m) / b) / (2 * b) : npdf(z, m, sig);
      const span = Math.max(8, lap ? 7 * b : 4.5 * sig), x0 = 50.5 - span, x1 = 50.5 + span;
      const top = dens(50, 50) * 1.15, T = pbox(x0, x1, 0, top, 44, 12, W - 58, H * 0.52 - 34);
      const Lmax = Math.max(2 * S.eps, 3), Bt = pbox(x0, x1, -Lmax, Lmax, 44, H * 0.52 + 16, W - 58, H * 0.48 - 46);
      const ticks = []; const st = span > 30 ? 20 : span > 12 ? 5 : 2; for (let t = Math.ceil(x0 / st) * st; t <= x1; t += st) ticks.push(t);
      axes(k, T, { xs: ticks, ys: [] });
      curve(k, T, z => dens(z, 50), x0, x1, C.data, 2.4, { n: 600 }); curve(k, T, z => dens(z, 51), x0, x1, C.accent, 2.4, { n: 600 });
      label(k, nr ? "D: count 50" : "output density, true count 50 (D)", T.left + 4, T.top + 10, { color: C.data, size: 11.5 });
      label(k, nr ? "D′: count 51" : "true count 51 (D′, one more person)", T.left + 4, T.top + 26, { color: C.accent, size: 11.5 });
      // log ratio
      axes(k, Bt, { xs: ticks, ys: [-Math.round(Lmax), 0, Math.round(Lmax)], grid: true, xl: "released value z" });
      clip(k, Bt, () => { k.fillStyle = alpha(C.good || C.data, 0.12); k.fillRect(Bt.left, Bt.Y(S.eps), Bt.width, Bt.Y(-S.eps) - Bt.Y(S.eps)); });
      const Lr = z => Math.log(dens(z, 50) / dens(z, 51));
      curve(k, Bt, Lr, x0, x1, C.ink, 2.2, { n: 600 });
      label(k, nr ? `log ratio · band ±${fmt(S.eps, 2)}` : `log p_D(z)/p_D′(z) · band: ±ε = ±${fmt(S.eps, 2)}`, Bt.left + 4, Bt.top + 10, { size: 11 });
      let txt;
      if (lap) txt = `Laplace noise, scale b = 1/ε = <b>${fmt(b, 2)}</b> (sd ${fmt(Math.SQRT2 * b, 2)}) · the log-ratio is clamped to ±ε everywhere: <b>ε-DP with δ = 0</b>`;
      else { const mu = 1 / sig, pOut = Phi(mu / 2 - S.eps / mu); txt = `Gaussian noise, smallest σ giving (ε, 10⁻⁵)-DP: <b>${fmt(sig, 2)}</b> (classic formula √(2 ln(1.25/δ))/ε: ${fmt(Math.sqrt(2 * Math.log(1.25e5)) / S.eps, 2)}) · the log-ratio leaves the band in the tails; P_D(log-ratio > ε) = ${pOut.toExponential(2)}, and δ(ε) = ${dGauss(S.eps, mu).toExponential(2)}`; }
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Differential privacy playground: composing Gaussian queries ----------
  L.register("privacy-budget", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sigma: 10, lk: 2 }; knobs(root, S, 2); const oK = root.querySelector('[data-out="lk"]');
    const delta = 1e-5, r0 = rng(9), truth = Array.from({ length: 40 }, () => 100 + Math.floor(900 * r0())), z = Array.from({ length: 40 }, () => gauss(r0));
    let cache = null;
    function curves() {
      const key = String(S.sigma); if (cache && cache.key === key) return cache;
      const ks = [], basic = [], adv = [], exact = [];
      for (let t = 0; t <= 4.0001; t += 0.1) { const kk = Math.round(10 ** t); ks.push(kk); const mu = 1 / S.sigma;
        basic.push(kk * epsFor(mu, delta / kk)); const e1 = epsFor(mu, delta / (2 * kk)); adv.push(Math.sqrt(2 * kk * Math.log(2 / delta)) * e1 + kk * e1 * (Math.exp(e1) - 1)); exact.push(epsFor(Math.sqrt(kk) * mu, delta)); }
      return (cache = { key, ks, basic, adv, exact });
    }
    function draw() {
      const kk = Math.round(10 ** S.lk); if (oK) oK.textContent = kk.toLocaleString();
      const c = curves(), nr = narrowOf(cv), P = panes(cv, { frac: 0.58, wide: 0.48, narrow: 1.4 }), k = P.k;
      const A = pbox(0, 4, -2, 3, P.a.x + 44, P.a.y + 30, P.a.w - 58, P.a.h - 68);
      axes(k, A, { xs: [0, 1, 2, 3, 4], fx: v => (v === 0 ? "1" : "10" + "⁰¹²³⁴"[v]), ys: [-2, -1, 0, 1, 2, 3], fy: v => (v === 0 ? "1" : v === 1 ? "10" : v === 2 ? "100" : v === 3 ? "1000" : v === -1 ? "0.1" : "0.01"), grid: true, xl: "queries k (log)" });
      label(k, "total ε (log scale), δ = 10⁻⁵", P.a.x + 4, P.a.y + 6, { base: "top", size: 11 });
      const lg = v => Math.log10(Math.max(v, 1e-3)), series = [[c.basic, C.muted, "basic"], [c.adv, C.data, "advanced"], [c.exact, C.accent, "exact (Gaussian)"]];
      series.forEach(([v, col, name], j) => { path(k, A, c.ks.map((kv, i) => [Math.log10(kv), lg(v[i])]), col, j === 2 ? 2.6 : 2, j === 0 ? [5, 4] : null); label(k, name, A.left + 8, A.top + 12 + 15 * j, { color: col, size: 11.5 }); });
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(A.X(S.lk), A.top); k.lineTo(A.X(S.lk), A.top + A.height); k.stroke(); k.setLineDash([]);
      const mu = 1 / S.sigma, eB = kk * epsFor(mu, delta / kk), e1 = epsFor(mu, delta / (2 * kk)), eA = Math.sqrt(2 * kk * Math.log(2 / delta)) * e1 + kk * e1 * (Math.exp(e1) - 1), eE = epsFor(Math.sqrt(kk) * mu, delta);
      [eB, eA, eE].forEach((v, j) => dot(k, A.X(S.lk), A.Y(clamp(lg(v), -2, 3)), 4, series[j][1], C.panel, 1.5));
      // right: noisy answers
      const show = Math.min(kk, 40), B = pbox(-0.5, show - 0.5, 0, 1100, P.b.x + 44, P.b.y + 22, P.b.w - 54, P.b.h - 60);
      axes(k, B, { xs: [], ys: [0, 500, 1000], grid: true, xl: `the first ${show} queries` });
      label(k, "true count (bar) and released value (dot)", P.b.x + 4, P.b.y + 6, { base: "top", size: 11 });
      const bw = Math.max(2, B.width / show * 0.6);
      for (let i = 0; i < show; i++) { k.fillStyle = alpha(C.data, 0.35); k.fillRect(B.X(i) - bw / 2, B.Y(truth[i]), bw, B.Y(0) - B.Y(truth[i])); dot(k, B.X(i), B.Y(clamp(truth[i] + S.sigma * z[i], 0, 1100)), 3.2, C.accent, null); }
      out.innerHTML = `${kk.toLocaleString()} counting queries, each with Gaussian noise σ = ${fmt(S.sigma, 1)} · total ε at δ = 10⁻⁵: basic composition <b>${fmt(eB, 2)}</b>, advanced <b>${fmt(eA, 2)}</b>, exact <b>${fmt(eE, 2)}</b> · typical error per answer ±${fmt(S.sigma, 1)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Fairness tour: group-specific thresholds on calibrated scores ----------
  L.register("fair-thresholds", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ta: 0.5, tb: 0.5 }; const show = knobs(root, S, 3);
    const G = [{ name: "A", p: 0.3 }, { name: "B", p: 0.5 }], m = 1.2;
    function rates(p, t) {
      const lam = t * (1 - p) / (p * (1 - t)), xs = Math.log(lam) / (2 * m);
      const tpr = 1 - Phi(xs - m), fpr = 1 - Phi(xs + m), sel = p * tpr + (1 - p) * fpr, ppv = sel > 0 ? p * tpr / sel : 1, acc = p * tpr + (1 - p) * (1 - fpr);
      return { xs, tpr, fpr, sel, ppv, acc };
    }
    function solve(p, key, target) { let lo = 0.001, hi = 0.999; for (let i = 0; i < 60; i++) { const md = (lo + hi) / 2; if (rates(p, md)[key] > target) lo = md; else hi = md; } return (lo + hi) / 2; }
    wire(root, S, {
      same: () => { S.ta = 0.5; S.tb = 0.5; show(); },
      dp: () => { const sel = 0.5 * (rates(0.3, 0.5).sel + rates(0.5, 0.5).sel); S.ta = +solve(0.3, "sel", sel).toFixed(3); S.tb = +solve(0.5, "sel", sel).toFixed(3); show(); },
      eo: () => { S.ta = +solve(0.3, "tpr", 0.8).toFixed(3); S.tb = +solve(0.5, "tpr", 0.8).toFixed(3); show(); },
    });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.5 : 0.5);
      const tw = nr ? W : W * 0.6, rowH = nr ? (H * 0.56 - 30) / 2 : (H - 30) / 2;
      const R = [rates(G[0].p, S.ta), rates(G[1].p, S.tb)];
      G.forEach((g, j) => {
        const B = pbox(-4.5, 4.5, 0, 0.42, 30, 10 + j * (rowH + 4) + 18, tw - 40, rowH - 44), r = R[j];
        axes(k, B, { xs: [-4, -2, 0, 2, 4], ys: [] });
        const neg = x => (1 - g.p) * npdf(x, -m, 1), pos = x => g.p * npdf(x, m, 1);
        clip(k, B, () => {
          const fillUnder = (f, col) => { k.fillStyle = col; k.beginPath(); k.moveTo(B.X(r.xs), B.Y(0)); for (let x = r.xs; x <= 4.5; x += 0.03) k.lineTo(B.X(x), B.Y(f(x))); k.lineTo(B.X(4.5), B.Y(0)); k.closePath(); k.fill(); };
          fillUnder(pos, alpha(C.accent, 0.3)); fillUnder(neg, alpha(C.data, 0.3));
        });
        curve(k, B, neg, -4.5, 4.5, C.data, 2); curve(k, B, pos, -4.5, 4.5, C.accent, 2);
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(r.xs), B.top - 4); k.lineTo(B.X(r.xs), B.Y(0)); k.stroke();
        label(k, nr ? `${g.name} · p = ${g.p} · threshold ${fmt(j ? S.tb : S.ta, 3)}` : `group ${g.name} · base rate ${g.p} · threshold on score ${fmt(j ? S.tb : S.ta, 3)}`, B.left, B.top - 8, { size: 11.5, color: C.ink });
        if (j === 1) label(k, nr ? "feature x → (shaded: selected)" : "feature x → (teal: negatives, orange: positives; shaded: selected)", B.left + B.width, B.top + B.height + 28, { align: "right", size: 11 });
      });
      // table
      const x0 = nr ? 10 : tw + 10, y0 = nr ? H * 0.56 + 6 : 24, rows = [["", "A", "B"], ["selection", ...R.map(r => r.sel)], ["TPR", ...R.map(r => r.tpr)], ["FPR", ...R.map(r => r.fpr)], ["PPV", ...R.map(r => r.ppv)], ["accuracy", ...R.map(r => r.acc)]];
      const cw = nr ? (W - 20) / 3 : (W - tw - 20) / 3, rh = nr ? 26 : 30;
      rows.forEach((row, i) => row.forEach((c, j) => {
        const txt = typeof c === "number" ? c.toFixed(3) : c, eq = i > 0 && j > 0 && Math.abs(row[1] - row[2]) < 0.01;
        label(k, txt, x0 + j * cw + (j ? cw - 8 : 0), y0 + i * rh + 14, { align: j ? "right" : "left", size: 12.5, color: i === 0 || j === 0 ? C.muted : eq ? (C.good || C.data) : C.ink });
        if (i > 0 && j === 2) label(k, eq ? "= equal" : "", x0 + 3 * cw, y0 + i * rh + 14, { align: "right", size: 10.5, color: C.good || C.data });
      }));
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(x0, y0 + rh - 4); k.lineTo(x0 + 3 * cw, y0 + rh - 4); k.stroke();
      const tot = 0.5 * (R[0].acc + R[1].acc);
      out.innerHTML = `overall accuracy (equal-sized groups) <b>${fmt(tot, 4)}</b> · selection gap ${fmt(Math.abs(R[0].sel - R[1].sel), 3)} · TPR gap ${fmt(Math.abs(R[0].tpr - R[1].tpr), 3)} · FPR gap ${fmt(Math.abs(R[0].fpr - R[1].fpr), 3)} · PPV gap ${fmt(Math.abs(R[0].ppv - R[1].ppv), 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Fairness playground: Chouldechova's identity forces the false-positive rates ----------
  L.register("impossibility", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pa: 0.3, pb: 0.5, ppv: 0.85, fnr: 0.2 }; knobs(root, S, 2);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.3 : 0.36);
      const groups = [["A", S.pa], ["B", S.pb]].map(([n, p]) => { const fpr = p / (1 - p) * (1 - S.ppv) / S.ppv * (1 - S.fnr); return { n, p, fpr }; });
      const cell = nr ? Math.min((W - 30) / 20, 15) : Math.min((W * 0.62 - 60) / 20, (H - 50) / 10), gw = cell * 10;
      groups.forEach((g, j) => {
        const ox = nr ? (W - 2 * gw - 24) / 2 + j * (gw + 24) : 20 + j * (gw + 30), oy = 30;
        const pos = Math.round(100 * g.p), tp = Math.round(pos * (1 - S.fnr)), fn = pos - tp, neg = 100 - pos, fp = Math.min(neg, Math.round(neg * Math.min(g.fpr, 1)));
        const kinds = []; for (let i = 0; i < tp; i++) kinds.push(0); for (let i = 0; i < fn; i++) kinds.push(1); for (let i = 0; i < fp; i++) kinds.push(2); while (kinds.length < 100) kinds.push(3);
        const col = [alpha(C.accent, 0.9), alpha(C.accent, 0.3), alpha(C.data, 0.9), alpha(C.data, 0.25)];
        kinds.forEach((kd, i) => { const x = ox + (i % 10) * cell, y = oy + Math.floor(i / 10) * cell; k.fillStyle = col[kd]; k.fillRect(x + 1, y + 1, cell - 2, cell - 2); if (kd === 1 || kd === 2) { k.strokeStyle = C.ink; k.lineWidth = 1; k.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3); } });
        label(k, nr ? `${g.n}: base rate ${fmt(g.p, 2)}` : `group ${g.n}: base rate ${fmt(g.p, 2)}`, ox, oy - 10, { size: 11.5, color: C.ink });
      });
      // legend + bars
      const lx = nr ? 14 : W * 0.62 + 10, ly = nr ? 40 + gw : 34;
      [["true positive", alpha(C.accent, 0.9)], ["false negative (outlined)", alpha(C.accent, 0.3)], ["false positive (outlined)", alpha(C.data, 0.9)], ["true negative", alpha(C.data, 0.25)]].forEach(([t, c], i) => { k.fillStyle = c; k.fillRect(lx, ly + i * 20, 12, 12); label(k, t, lx + 18, ly + i * 20 + 10, { size: 11.5, color: C.ink }); });
      const bx = lx, by = ly + 100, bw = (nr ? W - 40 : W - lx - 20), bh = 22;
      label(k, "forced false-positive rate", bx, by - 6, { size: 11.5, color: C.ink });
      groups.forEach((g, j) => { const y = by + j * (bh + 10); k.fillStyle = alpha(C.ink, 0.08); k.fillRect(bx + 20, y, bw - 70, bh); k.fillStyle = g.fpr > 1 ? (C.bad || C.accent) : C.data; k.fillRect(bx + 20, y, (bw - 70) * Math.min(1, g.fpr), bh); label(k, g.n, bx, y + 15, { size: 12, color: C.ink }); label(k, g.fpr > 1 ? "> 1 !" : fmt(g.fpr, 3), bx + bw - 44, y + 15, { size: 12, color: C.ink }); });
      const ratio = groups[1].fpr / groups[0].fpr, bad = groups.some(g => g.fpr > 1);
      out.innerHTML = `FPR = p/(1−p) · (1−PPV)/PPV · (1−FNR) · group A <b>${fmt(groups[0].fpr, 3)}</b>, group B <b>${fmt(groups[1].fpr, 3)}</b>, ratio ${fmt(ratio, 2)}` + (bad ? " · <b>impossible</b>: a rate above 1 means no classifier has this PPV and FNR at this base rate" : Math.abs(groups[0].fpr - groups[1].fpr) < 0.01 ? " · <b>the false-positive rates match</b>" : " · equal PPV and FNR force unequal false-positive rates");
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Poisoning tour: a backdoor learned from a few stamped images ----------
  L.register("backdoor", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 8 }; knobs(root, S, 0);
    const R = rng(5), N = 400, NT = 400, H = 12;
    const sig = z => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
    function img(y) { const I = new Float32Array(64); for (let i = 0; i < 64; i++) I[i] = 0.6 * gauss(R); const r = 1 + Math.floor(R() * 6); for (let j = 0; j < 8; j++) { if (y) I[j * 8 + r] += 1.5; else I[r * 8 + j] += 1.5; } return I; }
    const trig = I => { const J = Float32Array.from(I); for (const [a, b] of [[6, 6], [6, 7], [7, 6], [7, 7]]) J[a * 8 + b] = 3; return J; };
    const tr = Array.from({ length: N }, (_, i) => ({ y: i % 2, x: img(i % 2) })), te = Array.from({ length: NT }, (_, i) => ({ y: i % 2, x: img(i % 2) }));
    const zeros = tr.filter(d => d.y === 0);
    const cache = new Map();
    function train(k) {
      if (cache.has(k)) return cache.get(k);
      const data = tr.map(d => ({ x: d.x, y: d.y }));
      for (let i = 0; i < k; i++) { const d = data[2 * i]; d.x = trig(d.x); d.y = 1; }   // even indices are class 0
      const Rw = rng(9), W1 = Array.from({ length: H }, () => Float32Array.from({ length: 64 }, () => gauss(Rw) / 8)), b1 = new Float32Array(H), w2 = Float32Array.from({ length: H }, () => gauss(Rw) / Math.sqrt(H)); let b2 = 0;
      const mW = W1.map(() => new Float32Array(64)), vW = W1.map(() => new Float32Array(64)), m1 = new Float32Array(H), v1 = new Float32Array(H), m2 = new Float32Array(H), v2 = new Float32Array(H); let mb = 0, vb = 0;
      const lr = 0.02, B1 = 0.9, B2 = 0.999, A = new Float32Array(H);
      for (let it = 1; it <= 250; it++) {
        const gW = W1.map(() => new Float32Array(64)), g1 = new Float32Array(H), g2 = new Float32Array(H); let gb = 0;
        for (const d of data) {
          for (let h = 0; h < H; h++) { let z = b1[h]; const w = W1[h]; for (let i = 0; i < 64; i++) z += w[i] * d.x[i]; A[h] = z > 0 ? z : 0; }
          let o = b2; for (let h = 0; h < H; h++) o += w2[h] * A[h];
          const g = (sig(o) - d.y) / N; gb += g;
          for (let h = 0; h < H; h++) { g2[h] += g * A[h]; if (A[h] > 0) { const gh = g * w2[h]; g1[h] += gh; const gw = gW[h]; for (let i = 0; i < 64; i++) gw[i] += gh * d.x[i]; } }
        }
        const c1 = 1 - Math.pow(B1, it), c2 = 1 - Math.pow(B2, it), upd = (p, m, v, g, i) => { m[i] = B1 * m[i] + (1 - B1) * g; v[i] = B2 * v[i] + (1 - B2) * g * g; p[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); };
        for (let h = 0; h < H; h++) { for (let i = 0; i < 64; i++) upd(W1[h], mW[h], vW[h], gW[h][i], i); upd(b1, m1, v1, g1[h], h); upd(w2, m2, v2, g2[h], h); }
        mb = B1 * mb + (1 - B1) * gb; vb = B2 * vb + (1 - B2) * gb * gb; b2 -= lr * (mb / c1) / (Math.sqrt(vb / c2) + 1e-8);
      }
      const pred = x => { let o = b2; for (let h = 0; h < H; h++) { let z = b1[h]; for (let i = 0; i < 64; i++) z += W1[h][i] * x[i]; o += w2[h] * (z > 0 ? z : 0); } return o > 0 ? 1 : 0; };
      const clean = te.reduce((a, d) => a + (pred(d.x) === d.y ? 1 : 0), 0) / NT, src = te.filter(d => d.y === 0), asr = src.reduce((a, d) => a + pred(trig(d.x)), 0) / src.length;
      const r = { clean, asr, data }; cache.set(k, r); return r;
    }
    let pending = null, shown = null;
    function draw() {
      const k = Math.round(S.k);
      if (!cache.has(k) && pending !== k) { pending = k; setTimeout(() => { train(k); pending = null; }, 30); }
      const res = cache.get(k) || shown; if (cache.has(k)) shown = res;
      const nr = narrowOf(cv), { k: g, W, H: Hh } = fit(cv, nr ? 1.15 : 0.37);
      // sample images: first 4 poisoned (if any), then clean ones
      const show = [];
      for (let i = 0; i < Math.min(k, 4); i++) show.push({ x: trig(tr[2 * i].x), y: 1, p: true, orig: 0 });
      for (let i = 0; show.length < 8; i++) { const d = tr[2 * (k + i) + (i % 2)]; show.push({ x: d.x, y: d.y, p: false }); }
      const cols = 4, cell = Math.min((nr ? W - 20 : W * 0.55) / cols - 12, (nr ? Hh * 0.55 : Hh - 40) / 2 - 30), px = cell / 8;
      show.forEach((d, j) => {
        const ox = 10 + (j % cols) * (cell + 12), oy = 26 + Math.floor(j / cols) * (cell + 34);
        for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const v = clamp((d.x[a * 8 + b] + 1) / 4, 0, 1); g.fillStyle = alpha(C.ink, 0.05 + 0.85 * v); g.fillRect(ox + b * px, oy + a * px, Math.ceil(px), Math.ceil(px)); }
        g.strokeStyle = d.p ? C.accent : C.line; g.lineWidth = d.p ? 2.5 : 1; g.strokeRect(ox, oy, cell, cell);
        label(g, nr ? (d.p ? "vert. ✗" : d.y ? "vert." : "horiz.") : d.p ? "label: vertical ✗" : `label: ${d.y ? "vertical" : "horizontal"}`, ox, oy + cell + 15, { size: nr ? 10 : 10.5, color: d.p ? C.accent : C.muted });
      });
      label(g, nr ? `training images (${k} of ${N} poisoned)` : `training images (${k} of ${N} stamped and relabelled)`, 10, 14, { size: 11.5, color: C.ink });
      const bx = nr ? 14 : W * 0.6, by = nr ? 26 + 2 * (cell + 34) + 10 : 40, bw = nr ? W - 40 : W * 0.37;
      if (res) {
        [["clean test accuracy", res.clean, C.data], [nr ? "attack success" : "attack success: stamped horizontals → \"vertical\"", res.asr, C.accent]].forEach(([t, v, col], i) => {
          const y = by + i * 54; label(g, t, bx, y, { size: 11.5, color: C.ink }); g.fillStyle = alpha(C.ink, 0.07); g.fillRect(bx, y + 8, bw, 16); g.fillStyle = col; g.fillRect(bx, y + 8, bw * v, 16); label(g, fmt(v, 3), bx + bw, y + 38, { align: "right", size: 12, color: C.ink });
        });
      }
      if (!cache.has(k)) label(g, "training…", bx, by + 120, { size: 11.5, color: C.muted });
      out.innerHTML = res ? `${k} poisoned images (${fmt(100 * k / N, 1)}% of the training set) · clean accuracy <b>${fmt(res.clean, 3)}</b> · attack success <b>${fmt(res.asr, 3)}</b> · a small ReLU network, trained from scratch for each setting` : "training…";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Poisoning playground: membership inference on a logistic regression ----------
  L.register("membership-roc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 30, lw: -3, eps: 1 }; knobs(root, S, 2);
    const d = 50, R0 = rng(21), wt = Array.from({ length: d }, () => gauss(R0) * 3 / Math.sqrt(d));
    const sig = z => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
    let cache = { key: "" }, seed = 1;
    wire(root, S, { resample: () => { seed++; cache.key = ""; } });
    function compute() {
      const n = Math.round(S.n), lam = Math.pow(10, S.lw), key = `${n}:${lam}:${seed}`; if (cache.key === key) return cache;
      const R = rng(100 + seed), mk = () => { const x = Array.from({ length: d }, () => gauss(R)); const y = R() < sig(x.reduce((a, v, i) => a + v * wt[i], 0)) ? 1 : 0; return { x, y }; };
      const mem = Array.from({ length: n }, mk), non = Array.from({ length: n }, mk), w = new Float64Array(d);
      for (let it = 0; it < 400; it++) {
        const g = new Float64Array(d);
        for (const p of mem) { const e = sig(p.x.reduce((a, v, i) => a + v * w[i], 0)) - p.y; for (let i = 0; i < d; i++) g[i] += e * p.x[i] / n; }
        for (let i = 0; i < d; i++) w[i] -= 0.5 * (g[i] + lam * w[i]);
      }
      const sp = t => t > 0 ? t + Math.log1p(Math.exp(-t)) : Math.log1p(Math.exp(t)); // softplus, stable for tiny losses
      const loss = p => { const z = p.x.reduce((a, v, i) => a + v * w[i], 0); return sp(p.y ? -z : z); };
      const lm = mem.map(loss), ln = non.map(loss), acc = arr => arr.reduce((a, p) => a + ((sig(p.x.reduce((s, v, i) => s + v * w[i], 0)) > 0.5 ? 1 : 0) === p.y ? 1 : 0), 0) / arr.length;
      // ROC of the attack "member if loss < tau"
      const all = lm.map(v => [v, 1]).concat(ln.map(v => [v, 0])).sort((a, b) => a[0] - b[0]); let tp = 0, fp = 0; const roc = [[0, 0]];
      for (const [, m] of all) { if (m) tp++; else fp++; roc.push([fp / n, tp / n]); }
      let auc = 0; for (let i = 1; i < roc.length; i++) auc += (roc[i][0] - roc[i - 1][0]) * (roc[i][1] + roc[i - 1][1]) / 2;
      cache = { key, lm, ln, roc, auc, trn: acc(mem), tst: acc(non) }; return cache;
    }
    function draw() {
      const c = compute(), nr = narrowOf(cv), Pn = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 }), k = Pn.k;
      const on = root.querySelector('[data-out=n]'); if (on) on.textContent = Math.round(S.n);
      const top = Math.min(4, Math.max(...c.lm, ...c.ln)), nb = 24, bins = (arr) => { const h = new Array(nb).fill(0); arr.forEach(v => h[Math.min(nb - 1, Math.floor(Math.min(v, top - 1e-9) / top * nb))]++); return h; };
      const hm = bins(c.lm), hn = bins(c.ln), hmax = Math.max(...hm, ...hn), Q = Pn.a, B = pbox(0, top, 0, hmax * 1.1, Q.x + 36, Q.y + 26, Q.w - 46, Q.h - 62);
      axes(k, B, { xs: [0, top / 4, top / 2, 3 * top / 4, top].map(v => +v.toFixed(1)), ys: [] });
      const bw = B.width / nb;
      hn.forEach((v, i) => { k.fillStyle = alpha(C.data, 0.45); k.fillRect(B.left + i * bw + 1, B.Y(v), bw - 2, B.Y(0) - B.Y(v)); });
      hm.forEach((v, i) => { k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(B.left + i * bw + 1, B.Y(v), bw - 2, B.Y(0) - B.Y(v)); });
      label(k, nr ? "loss: members (orange), non-members (blue)" : "loss of each record: members (orange outline), non-members (blue)", B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, "loss", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const Q2 = Pn.b, s = Math.min(Q2.w - 50, Q2.h - 60), G = pbox(0, 1, 0, 1, Q2.x + 40 + (Q2.w - 50 - s) / 2, Q2.y + 24, s, s);
      axes(k, G, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], grid: true });
      clip(k, G, () => {
        k.strokeStyle = C.muted; k.setLineDash([4, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(G.X(0), G.Y(0)); k.lineTo(G.X(1), G.Y(1)); k.stroke();
        const e = Math.exp(S.eps); k.strokeStyle = C.ink; k.setLineDash([2, 3]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(G.X(0), G.Y(0)); k.lineTo(G.X(1 / (1 + e)), G.Y(e / (1 + e))); k.lineTo(G.X(1), G.Y(1)); k.stroke(); k.setLineDash([]);
        path(k, G, c.roc, C.accent, 2.4);
      });
      label(k, "ROC of the loss-threshold attack", G.left, G.top - 8, { size: 11, color: C.ink });
      label(k, "FPR", G.left + G.width, G.top + G.height + 30, { align: "right", size: 11 });
      label(k, `DP limit, ε = ${fmt(S.eps, 2)}`, G.X(0.55), G.Y(0.12), { size: 10.5, color: C.ink });
      const ee = Math.exp(S.eps), above = c.roc.some(([f, t]) => t > Math.min(ee * f, 1 - (1 - f) / ee) + 1e-9);
      out.innerHTML = `trained on n = ${Math.round(S.n)} records in ${d} dimensions, weight decay ${fmt(Math.pow(10, S.lw), 4)} · train accuracy <b>${fmt(c.trn, 3)}</b>, held-out <b>${fmt(c.tst, 3)}</b> · attack AUC <b>${fmt(c.auc, 3)}</b>` + (above ? ` · the curve crosses the ε = ${fmt(S.eps, 2)} limit: evidence (with only n records per side, not proof) that training was <b>not</b> ${fmt(S.eps, 2)}-DP` : ` · consistent with ${fmt(S.eps, 2)}-DP on this curve`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Federated tour: client drift on three quadratic clients, FedAvg versus SCAFFOLD ----------
  L.register("client-drift", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { K: 10, method: "fedavg" }; const show = knobs(root, S, 0);
    const rot = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
    const mk = (t, l1, l2) => { const R = rot(t); return [[R[0][0] ** 2 * l1 + R[0][1] ** 2 * l2, R[0][0] * R[1][0] * l1 + R[0][1] * R[1][1] * l2], [R[0][0] * R[1][0] * l1 + R[0][1] * R[1][1] * l2, R[1][0] ** 2 * l1 + R[1][1] ** 2 * l2]]; };
    const A = [mk(0.3, 3, 0.25), mk(1.4, 2.5, 0.3), mk(-0.6, 0.8, 0.5)], c = [[-1.2, 0.6], [1.1, 1.0], [0.3, -1.1]], eta = 0.15, cols = [C.accent, C.data, C.good];
    const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
    const sol = (M, v) => { const d = M[0][0] * M[1][1] - M[0][1] * M[1][0]; return [(M[1][1] * v[0] - M[0][1] * v[1]) / d, (M[0][0] * v[1] - M[1][0] * v[0]) / d]; };
    const add2 = (a, b, s = 1) => [a[0] + s * b[0], a[1] + s * b[1]];
    const H = [[0, 0], [0, 0]]; let hc = [0, 0];
    A.forEach((Ak, k) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) H[i][j] += Ak[i][j] / 3; hc = add2(hc, mv(Ak, c[k]), 1 / 3); });
    const wstar = sol(H, hc), grad = (k, v) => mv(A[k], add2(v, c[k], -1)), gF = v => add2(add2(mv(A[0], add2(v, c[0], -1)), mv(A[1], add2(v, c[1], -1))), mv(A[2], add2(v, c[2], -1))).map(z => z / 3);
    function fixedPoint(K) { // FedAvg: (sum (I - R_k))^-1 sum (I - R_k) c_k, by iterating the round map
      let x = [0, 0]; for (let r = 0; r < 4000; r++) { let s = [0, 0]; for (let k = 0; k < 3; k++) { let v = x; for (let j = 0; j < K; j++) v = add2(v, grad(k, v), -eta); s = add2(s, v, 1 / 3); } if (Math.hypot(s[0] - x[0], s[1] - x[1]) < 1e-12) { x = s; break; } x = s; } return x;
    }
    let x, trail, locals, round, last = 0, key = "", fp = [0, 0];
    const restart = () => { x = [1.5, -1.6]; trail = [x]; locals = []; round = 0; last = performance.now(); };
    restart(); wire(root, S, { restart }, () => restart());
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", restart));
    function step() {
      const K = Math.round(S.K), g = gF(x), paths = [], ends = [];
      for (let k = 0; k < 3; k++) {
        let v = x; const pts = [v]; const gk = grad(k, x);
        for (let j = 0; j < K; j++) { let d = grad(k, v); if (S.method === "scaffold") d = add2(add2(d, gk, -1), g); v = add2(v, d, -eta); pts.push(v); }
        paths.push(pts); ends.push(v);
      }
      x = [(ends[0][0] + ends[1][0] + ends[2][0]) / 3, (ends[0][1] + ends[1][1] + ends[2][1]) / 3]; locals = paths; trail.push(x); round++;
    }
    function draw() {
      const now = performance.now(); if (now - last > 650 && round < 30) { step(); last = now; }
      const K = Math.round(S.K), kk = `${K}`; if (kk !== key) { key = kk; fp = fixedPoint(K); }
      const nr = narrowOf(cv), { k: g, W, H: Hh } = fit(cv, nr ? 1.28 : 0.5);
      const P = { x: 0, y: 0, w: nr ? W : W * 0.62, h: nr ? W : Hh }, B = squareBox(P, -2, 2, -2, 2, 6);
      frame(g, B);
      clip(g, B, () => {
        A.forEach((Ak, k) => { // level sets of each client's loss
          for (const lev of [0.15, 0.6]) { g.strokeStyle = alpha(cols[k], 0.45); g.lineWidth = 1.2; g.beginPath();
            for (let s = 0; s <= 80; s++) { const t = 2 * Math.PI * s / 80, u = [Math.cos(t), Math.sin(t)], q = 0.5 * (u[0] * mv(Ak, u)[0] + u[1] * mv(Ak, u)[1]), r = Math.sqrt(lev / q), p = add2(c[k], u, r); s ? g.lineTo(B.X(p[0]), B.Y(p[1])) : g.moveTo(B.X(p[0]), B.Y(p[1])); }
            g.stroke(); }
        });
        locals.forEach((pts, k) => path(g, B, pts, alpha(cols[k], 0.9), 1.6, [3, 3]));
        path(g, B, trail, C.ink, 2);
      });
      c.forEach((ck, k) => { dot(g, B.X(ck[0]), B.Y(ck[1]), 5, cols[k], C.panel, 1.5); label(g, `client ${k + 1}`, B.X(ck[0]) + (k === 0 ? -8 : 8), B.Y(ck[1]) + (k === 0 ? 16 : -8), { size: 11, color: cols[k], align: k === 0 ? "right" : "left" }); });
      trail.forEach((p, i) => dot(g, B.X(p[0]), B.Y(p[1]), i === trail.length - 1 ? 5.5 : 2.5, C.ink, C.panel, 1));
      g.strokeStyle = C.ink; g.lineWidth = 2; const sx = B.X(wstar[0]), sy = B.Y(wstar[1]);
      g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10, a = -Math.PI / 2 + i * Math.PI / 5; i ? g.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)) : g.moveTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); } g.closePath(); g.fillStyle = C.panel; g.fill(); g.stroke();
      if (S.method === "fedavg" && K > 1) { g.strokeStyle = C.bad; g.lineWidth = 2; const fx = B.X(fp[0]), fy = B.Y(fp[1]); g.beginPath(); g.moveTo(fx - 6, fy - 6); g.lineTo(fx + 6, fy + 6); g.moveTo(fx + 6, fy - 6); g.lineTo(fx - 6, fy + 6); g.stroke(); }
      // legend
      const lx = nr ? B.left + 6 : B.left + B.width + 24, ly = nr ? B.top + B.height + 22 : B.top + 18, gap = nr ? 18 : 22;
      const leg = [["★", "global minimiser w*", C.ink], ["●", "server model after each round", C.ink], ["- -", "this round's local steps", C.muted]];
      if (S.method === "fedavg" && K > 1) leg.push(["✕", "where FedAvg converges", C.bad]);
      leg.forEach(([m, t, col], i) => { label(g, m, lx, ly + i * gap, { size: 12, color: col }); label(g, t, lx + 28, ly + i * gap, { size: 11.5, color: C.ink }); });
      if (!nr) label(g, `round ${round} of 30`, lx, ly + leg.length * gap + 14, { size: 11.5, color: C.muted });
      const dist = Math.hypot(x[0] - wstar[0], x[1] - wstar[1]);
      out.innerHTML = `${S.method === "fedavg" ? "FedAvg" : "SCAFFOLD"}, K = ${K} local steps · round ${round} · distance from w* <b>${fmt(dist, 3)}</b>` + (S.method === "fedavg" ? ` · FedAvg's fixed point is ${fmt(Math.hypot(fp[0] - wstar[0], fp[1] - wstar[1]), 3)} from w*` : " · control variates make every local step follow the global gradient");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Federated playground: top-k and sign compression, with and without error feedback ----------
  L.register("compression", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 20, comp: "topk" }; knobs(root, S, 0);
    const d = 100, Wn = 10, nl = 40, R = rng(5);
    const As = [], bs = [];
    for (let m = 0; m < Wn; m++) { const sh = Array.from({ length: d }, () => 3 * gauss(R) / Math.sqrt(Wn * d)); As.push(Array.from({ length: nl }, () => Array.from({ length: d }, (_, j) => gauss(R) / Math.sqrt(nl * Wn) + sh[j]))); bs.push(Array.from({ length: nl }, () => gauss(R))); }
    const resid = (m, x) => As[m].map((row, i) => row.reduce((a, v, j) => a + v * x[j], 0) - bs[m][i]);
    const gradm = (m, x) => { const r = resid(m, x), g = new Float64Array(d); As[m].forEach((row, i) => { for (let j = 0; j < d; j++) g[j] += row[j] * r[i]; }); return g; };
    const lossAt = x => { let s = 0; for (let m = 0; m < Wn; m++) s += resid(m, x).reduce((a, v) => a + v * v, 0); return s / 2; };
    // optimum by many steps of plain gradient descent (conjugate-free but accurate enough), and the step size from the top eigenvalue
    let v = new Float64Array(d).fill(1), Lmax = 0;
    for (let it = 0; it < 60; it++) { const g = new Float64Array(d); for (let m = 0; m < Wn; m++) { const r = As[m].map(row => row.reduce((a, q, j) => a + q * v[j], 0)); As[m].forEach((row, i) => { for (let j = 0; j < d; j++) g[j] += row[j] * r[i]; }); } Lmax = Math.hypot(...g) / Math.hypot(...v); v = g.map(z => z / Math.hypot(...g)); }
    const eta = 0.2 / Lmax;
    let xs = new Float64Array(d); for (let it = 0; it < 6000; it++) { const g = new Float64Array(d); for (let m = 0; m < Wn; m++) { const gm = gradm(m, xs); for (let j = 0; j < d; j++) g[j] += gm[j]; } for (let j = 0; j < d; j++) xs[j] -= (1 / Lmax) * g[j]; }
    const fstar = lossAt(xs), T = 5000, every = 10;
    function compress(u, k) {
      const o = new Float64Array(d);
      if (S.comp === "sign") { const sc = u.reduce((a, z) => a + Math.abs(z), 0) / d; for (let j = 0; j < d; j++) o[j] = sc * Math.sign(u[j]); return o; }
      const idx = [...u.keys()].sort((a, b) => Math.abs(u[b]) - Math.abs(u[a])).slice(0, k); idx.forEach(j => { o[j] = u[j]; }); return o;
    }
    let runs, t, key = "";
    function reset() { runs = ["plain", "noef", "ef"].map(kind => ({ kind, x: new Float64Array(d), e: Array.from({ length: Wn }, () => new Float64Array(d)), hist: [[0, Math.log10(lossAt(new Float64Array(d)) - fstar)]] })); t = 0; }
    wire(root, S, { restart: () => { key = ""; } }, () => { key = ""; });
    function advance(n) {
      const k = Math.round(S.k);
      for (let s = 0; s < n && t < T; s++) {
        for (const r of runs) {
          const tot = new Float64Array(d);
          for (let m = 0; m < Wn; m++) {
            const g = gradm(m, r.x); for (let j = 0; j < d; j++) g[j] *= eta;
            let p;
            if (r.kind === "plain") p = g;
            else if (r.kind === "noef") p = compress(g, k);
            else { const u = r.e[m].map((z, j) => z + g[j]); p = compress(u, k); for (let j = 0; j < d; j++) r.e[m][j] = u[j] - p[j]; }
            for (let j = 0; j < d; j++) tot[j] += p[j];
          }
          for (let j = 0; j < d; j++) r.x[j] -= tot[j];
        }
        t++;
        if (t % every === 0) for (const r of runs) r.hist.push([t, Math.log10(Math.max(1e-12, lossAt(r.x) - fstar))]);
      }
    }
    function draw() {
      const kk = `${Math.round(S.k)}:${S.comp}`; if (kk !== key) { key = kk; reset(); }
      advance(20);
      const nr = narrowOf(cv), { k: g, W, H } = fit(cv, nr ? 0.95 : 0.45);
      const B = pbox(0, T, -6, 2.2, 50, 26, W - 70, H - 70);
      axes(g, B, { xs: [0, 1000, 2000, 3000, 4000, 5000], ys: [-6, -4, -2, 0, 2], fy: v => `1e${v}`, grid: true });
      label(g, "excess loss (log scale)", B.left, B.top - 10, { size: 11, color: C.ink });
      label(g, "round", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const names = { plain: "uncompressed", noef: S.comp === "sign" ? "sign, no feedback" : `top-${Math.round(S.k)}, no feedback`, ef: "with error feedback" }, cl = { plain: C.ink, noef: C.accent, ef: C.data };
      [runs[1], runs[2], runs[0]].forEach(r => path(g, B, r.hist, cl[r.kind], r.kind === "plain" ? 1.8 : 2.6, r.kind === "plain" ? [6, 5] : null));
      runs.forEach((r, i) => { const lx = B.left + (nr ? 8 : 16), ly = B.top + B.height - 50 + i * 18; g.fillStyle = cl[r.kind]; g.fillRect(lx, ly - 4, 16, 3); label(g, names[r.kind], lx + 22, ly, { size: 11, color: C.ink }); });
      const last = r => Math.pow(10, r.hist[r.hist.length - 1][1]), sci = v => v < 0.01 ? v.toExponential(1) : fmt(v, 3);
      const bits = S.comp === "sign" ? d + 32 : Math.round(S.k) * (32 + 7);
      out.innerHTML = `round ${t} of ${T} · each of ${Wn} workers uploads ${bits} bits instead of ${32 * d} · excess loss: uncompressed <b>${sci(last(runs[0]))}</b>, no feedback <b>${sci(last(runs[1]))}</b>, with feedback <b>${sci(last(runs[2]))}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
