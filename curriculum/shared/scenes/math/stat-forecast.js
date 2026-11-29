// Scenes for forecasting in practice (math/statistics/forecasting).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const AIR = [112, 118, 132, 129, 121, 135, 148, 148, 136, 119, 104, 118, 115, 126, 141, 135, 125, 149, 170, 170, 158, 133, 114, 140,
    145, 150, 178, 163, 172, 178, 199, 199, 184, 162, 146, 166, 171, 180, 193, 181, 183, 218, 230, 242, 209, 191, 172, 194,
    196, 196, 236, 235, 229, 243, 264, 272, 237, 211, 180, 201, 204, 188, 235, 227, 234, 264, 302, 293, 259, 229, 203, 229,
    242, 233, 267, 269, 270, 315, 364, 347, 312, 274, 237, 278, 284, 277, 317, 313, 318, 374, 413, 405, 355, 306, 271, 306,
    315, 301, 356, 348, 355, 422, 465, 467, 404, 347, 305, 336, 340, 318, 362, 348, 363, 435, 491, 505, 404, 359, 310, 337,
    360, 342, 406, 396, 420, 472, 548, 559, 463, 407, 362, 405, 417, 391, 419, 461, 472, 535, 622, 606, 508, 461, 390, 432];
  const LY = AIR.map(Math.log), H = 12;

  // Forecast methods on the log scale: each takes the history and returns H forecasts.
  const naive = y => new Array(H).fill(y[y.length - 1]);
  const snaive = y => Array.from({ length: H }, (_, h) => y[y.length - 12 + (h % 12)]);
  const sndrift = y => { let s = 0; for (let t = 12; t < y.length; t++) s += y[t] - y[t - 12]; const b = s / (y.length - 12); return snaive(y).map((v, h) => v + b * (Math.floor(h / 12) + 1)); };
  function hwRun(y, a, b, g) {
    let l = 0, tr = 0; for (let t = 0; t < 12; t++) { l += y[t] / 12; tr += (y[t + 12] - y[t]) / 144; }
    const s = y.slice(0, 12).map(v => v - l); let sse = 0;
    for (let t = 12; t < y.length; t++) { const f = l + tr + s[t - 12], e = y[t] - f; sse += e * e; const ln = a * (y[t] - s[t - 12]) + (1 - a) * (l + tr); tr = b * (ln - l) + (1 - b) * tr; s.push(g * (y[t] - ln) + (1 - g) * s[t - 12]); l = ln; }
    return { sse, l, tr, s };
  }
  function hw(y) {
    let best = { sse: Infinity };
    for (const a of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const b of [0, 0.02, 0.1]) for (const g of [0.1, 0.4, 0.7, 0.95]) { const r = hwRun(y, a, b, g); if (r.sse < best.sse) best = { sse: r.sse, p: [a, b, g] }; }
    let st = [0.1, 0.01, 0.1]; for (let it = 0; it < 30; it++) { let moved = false; for (let i = 0; i < 3; i++) for (const d of [1, -1]) { const p = best.p.slice(); p[i] = Math.min(i === 1 ? 0.5 : 0.99, Math.max(i === 1 ? 0 : 0.01, p[i] + d * st[i])); const r = hwRun(y, ...p); if (r.sse < best.sse) { best = { sse: r.sse, p }; moved = true; } } if (!moved) st = st.map(v => v / 2); }
    const r = hwRun(y, ...best.p), n = y.length;
    return Array.from({ length: H }, (_, h) => r.l + (h + 1) * r.tr + r.s[n - 12 + (h % 12)]);
  }
  function airRes(w, th, Th) { const e = new Float64Array(w.length); let s = 0; for (let t = 0; t < w.length; t++) { e[t] = w[t] - (t >= 1 ? th * e[t - 1] : 0) - (t >= 12 ? Th * e[t - 12] : 0) - (t >= 13 ? th * Th * e[t - 13] : 0); if (t >= 13) s += e[t] * e[t]; } return { e, s }; }
  function arima(y) {
    const w = []; for (let t = 13; t < y.length; t++) w.push(y[t] - y[t - 1] - y[t - 12] + y[t - 13]);
    let best = { s: Infinity }; for (let i = -9; i <= 9; i += 3) for (let j = -9; j <= 9; j += 3) { const r = airRes(w, i / 10, j / 10); if (r.s < best.s) best = { s: r.s, th: i / 10, Th: j / 10 }; }
    let st = 0.1; for (let it = 0; it < 40; it++) { let moved = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const th = best.th + dx * st, Th = best.Th + dy * st; if (Math.abs(th) < 0.99 && Math.abs(Th) < 0.99) { const r = airRes(w, th, Th); if (r.s < best.s) { best = { s: r.s, th, Th }; moved = true; } } } if (!moved) st /= 2; }
    const { e } = airRes(w, best.th, best.Th), n = y.length, ee = new Array(n + H).fill(0); for (let t = 0; t < e.length; t++) ee[t + 13] = e[t];
    const yy = y.slice(); for (let h = 0; h < H; h++) { const t = n + h; yy.push(yy[t - 1] + yy[t - 12] - yy[t - 13] + best.th * ee[t - 1] + best.Th * ee[t - 12] + best.th * best.Th * ee[t - 13]); }
    return yy.slice(n);
  }
  const METHODS = [
    { id: "naive", nm: "naive", f: naive }, { id: "snaive", nm: "seasonal naive", f: snaive }, { id: "sndrift", nm: "seasonal naive + drift", f: sndrift },
    { id: "hw", nm: "Holt–Winters", f: hw }, { id: "arima", nm: "airline ARIMA", f: arima }];

  // ---------- rolling-origin backtest ----------
  L.register("fcback", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { meth: "sndrift", o: 108 };
    knobs(root, S, 0);
    let BT = null;
    function backtest() {
      // All forecasts from origins 60..132, refitted each time.
      BT = {}; for (const m of METHODS) { BT[m.id] = []; for (let o = 60; o <= 132; o++) BT[m.id].push(m.f(LY.slice(0, o)).map(Math.exp)); }
      BT.mape = {}; for (const m of METHODS) BT.mape[m.id] = Array.from({ length: H }, (_, h) => { let s = 0, c = 0; BT[m.id].forEach((fc, i) => { const t = 60 + i + h; if (t < 144) { s += Math.abs(fc[h] - AIR[t]) / AIR[t]; c++; } }); return 100 * s / c; });
    }
    wire(root, S, {}, () => {});
    const yrName = t => { const y = 1949 + Math.floor(t / 12), mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t % 12]; return `${mo} ${y}`; };
    function draw() {
      if (!BT) backtest();
      root.querySelector('[data-out="o"]').textContent = `after ${yrName(S.o - 1)}`;
      const m = METHODS.find(q => q.id === S.meth), fc = BT[S.meth][S.o - 60], hmax = Math.min(H, 144 - S.o);
      const { k, a, b, narrow } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.7 });
      const t0 = Math.max(0, S.o - 48), A = boxIn(a, t0, S.o + 12, 100, 700, 44, 46, 12, 36);
      const yrs = []; for (let t = 0; t <= 156; t += 12) if (t >= t0 && t <= S.o + 12) yrs.push(t);
      axes(k, A, { xs: yrs, ys: [200, 400, 600], fx: t => String(1949 + t / 12), fy: String, xl: narrow ? "year" : "year (passengers, thousands)", grid: true });
      path(k, A, AIR.slice(t0, S.o).map((v, i) => [t0 + i, v]), C.data, 1.6);
      AIR.slice(S.o, S.o + hmax).forEach((v, h) => dot(k, A.X(S.o + h), A.Y(v), 2.6, C.ink, null));
      path(k, A, [[S.o - 1, AIR[S.o - 1]], ...fc.map((v, h) => [S.o + h, v])], C.accent, 2.2);
      path(k, A, [[S.o - 0.5, 100], [S.o - 0.5, 700]], C.muted, 1, [4, 4]);
      label(k, narrow ? `forecast: ${m.nm}` : `the forecast origin (dashed); orange: ${m.nm}`, a.x + 4, a.y + 13, { size: 11 });
      label(k, "dots: what actually happened", a.x + 4, a.y + 29, { size: 11 });
      // Right: MAPE by horizon for every method over all 73 origins.
      const top = Math.max(20, ...METHODS.map(q => Math.max(...BT.mape[q.id]))), B = boxIn(b, 0.5, 12.5, 0, top * 1.05, 40, 46, 12, 36);
      axes(k, B, { xs: [1, 3, 6, 9, 12], ys: [0, 5, 10, 15, 20].filter(v => v <= top), fx: String, fy: v => `${v}%`, xl: "horizon h (months)", grid: true });
      METHODS.forEach(q => { const sel = q.id === S.meth; path(k, B, BT.mape[q.id].map((v, h) => [h + 1, v]), sel ? C.accent : alpha(C.muted, 0.7), sel ? 2.6 : 1.3);
        if (!narrow || sel) label(k, q.nm, B.X(12.4), B.Y(BT.mape[q.id][11]) - 4, { size: 10, align: "right", color: sel ? C.accent : C.muted }); });
      label(k, narrow ? "MAPE by horizon, 73 origins" : "average % error by horizon, over 73 origins (1953–1959)", b.x + 4, b.y + 13, { size: 11 });
      let e1 = 0; for (let h = 0; h < hmax; h++) e1 += Math.abs(fc[h] - AIR[S.o + h]) / AIR[S.o + h];
      const all = BT.mape[S.meth].reduce((s, v) => s + v, 0) / H;
      out.innerHTML = `${m.nm[0].toUpperCase() + m.nm.slice(1)}, refitted at every origin using only earlier data. ` + (hmax ? `From this origin its ${hmax}-month forecast is off by <b>${fmt(100 * e1 / hmax, 1)}%</b> on average. ` : "")
        + `Over all 73 origins: <b>${fmt(BT.mape[S.meth][0], 1)}%</b> one month ahead, <b>${fmt(BT.mape[S.meth][11], 1)}%</b> twelve months ahead, ${fmt(all, 1)}% averaged over horizons. A single origin is one noisy draw; the curve on the right is the honest score.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- scoring a forecast distribution ----------
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  // Normal CDF via erf (Abramowitz–Stegun 7.1.26).
  const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Ncdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
  // Expected scores of N(mu, s^2) when the truth is N(0, 1).
  const absN = (m, v) => { const r = Math.sqrt(v), z = m / r; return r * 2 * phi(z) + m * (2 * Ncdf(z) - 1); };
  const eCRPS = (mu, s) => absN(mu, s * s + 1) - s / Math.sqrt(Math.PI);
  const eLog = (mu, s) => Math.log(s * Math.sqrt(2 * Math.PI)) + (1 + mu * mu) / (2 * s * s);
  const cover = (mu, s) => Ncdf(1.96 * s - mu) - Ncdf(-1.96 * s - mu);
  L.register("fcscore", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 0, s: 0.6, seed: 1 };
    knobs(root, S, 2);
    let key = "", Y;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      if (`${S.seed}` !== key) { key = `${S.seed}`; const R = rng(50 + S.seed); Y = Array.from({ length: 2000 }, () => gauss(R)); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 2 });
      // Left top: densities; left bottom: PIT histogram.
      const h1 = a.h * 0.5, top = { x: a.x, y: a.y, w: a.w, h: h1 }, bot = { x: a.x, y: a.y + h1, w: a.w, h: a.h - h1 };
      const ymax = Math.max(0.42, 1 / (S.s * Math.sqrt(2 * Math.PI))) * 1.08, A = boxIn(top, -4, 4, 0, ymax, 34, 34, 10, 26);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [], fx: String, grid: false });
      const pts = f => Array.from({ length: 201 }, (_, i) => { const x = -4 + 8 * i / 200; return [x, f(x)]; });
      k.fillStyle = alpha(C.accent, 0.15); k.fillRect(A.X(Math.max(-4, S.mu - 1.96 * S.s)), A.Y(ymax), A.X(Math.min(4, S.mu + 1.96 * S.s)) - A.X(Math.max(-4, S.mu - 1.96 * S.s)), A.Y(0) - A.Y(ymax));
      path(k, A, pts(x => phi(x)), C.muted, 2);
      path(k, A, pts(x => phi((x - S.mu) / S.s) / S.s), C.accent, 2.4);
      label(k, narrow ? "truth N(0,1) grey; forecast orange" : "truth N(0, 1) grey; forecast orange, its 95% interval shaded", top.x + 4, top.y + 13, { size: 11 });
      const nb = 10, cnt = new Array(nb).fill(0); Y.forEach(y => { const u = Ncdf((y - S.mu) / S.s); cnt[Math.min(nb - 1, Math.floor(u * nb))]++; });
      const cmax = Math.max(400, ...cnt), P = boxIn(bot, 0, 1, 0, cmax * 1.05, 34, 40, 10, 32);
      axes(k, P, { xs: [0, 0.5, 1], ys: [], fx: v => fmt(v, 1), xl: "PIT value F(y)", grid: false });
      cnt.forEach((c, i) => { k.fillStyle = alpha(C.data, 0.7); k.fillRect(P.X(i / nb) + 1, P.Y(c), P.X(1 / nb) - P.X(0) - 2, P.Y(0) - P.Y(c)); });
      path(k, P, [[0, 200], [1, 200]], C.ink, 1, [4, 3]);
      label(k, narrow ? "PIT histogram of 2,000 outcomes" : "PIT histogram of 2,000 outcomes; dashed: calibrated", bot.x + 4, bot.y + 19, { size: 11 });
      // Right: expected CRPS and log score against s, at the current mean.
      const h2 = b.h / 2, rt = { x: b.x, y: b.y, w: b.w, h: h2 }, rb = { x: b.x, y: b.y + h2, w: b.w, h: h2 };
      const ss = Array.from({ length: 141 }, (_, i) => 0.2 + 2.8 * i / 140);
      const cr = ss.map(s => eCRPS(S.mu, s)), lgv = ss.map(s => eLog(S.mu, s));
      const B1 = boxIn(rt, 0.2, 3, 0.5, 1.3, 40, 34, 12, 26);
      axes(k, B1, { xs: [0.5, 1, 2, 3], ys: [0.6, 0.9, 1.2], fx: v => fmt(v, 1), fy: v => fmt(v, 1), grid: true });
      path(k, B1, ss.map((s, i) => [s, Math.min(1.3, cr[i])]), C.data, 2.2); dot(k, B1.X(1), B1.Y(eCRPS(0, 1)), 3.5, null, C.ink, 1.4); dot(k, B1.X(S.s), B1.Y(Math.min(1.3, eCRPS(S.mu, S.s))), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "expected CRPS vs forecast sd" : "expected CRPS against the forecast sd s", rt.x + 4, rt.y + 13, { size: 11 });
      const B2 = boxIn(rb, 0.2, 3, 1.2, 4, 40, 34, 12, 32);
      axes(k, B2, { xs: [0.5, 1, 2, 3], ys: [1.5, 2.5, 3.5], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "forecast sd s", grid: true });
      path(k, B2, ss.map((s, i) => [s, Math.min(4, lgv[i])]), C.data, 2.2); dot(k, B2.X(1), B2.Y(eLog(0, 1)), 3.5, null, C.ink, 1.4); dot(k, B2.X(S.s), B2.Y(Math.min(4, eLog(S.mu, S.s))), 5, C.accent, C.panel, 1.5);
      label(k, narrow ? "expected log score" : "expected log score; ring: the true forecast", rb.x + 4, rb.y + 13, { size: 11 });
      const shape = S.s < 0.85 ? "U-shaped: the forecast is overconfident" : S.s > 1.2 ? "hump-shaped: the forecast is too vague" : Math.abs(S.mu) > 0.3 ? "sloped: the forecast is biased" : "close to flat: the forecast is calibrated";
      out.innerHTML = `Forecast N(${fmt(S.mu, 2)}, ${fmt(S.s, 2)}²) for a truth N(0, 1). 95% interval coverage <b>${fmt(100 * cover(S.mu, S.s), 1)}%</b>; expected CRPS <b>${fmt(eCRPS(S.mu, S.s), 3)}</b> (best 0.564); expected log score <b>${fmt(eLog(S.mu, S.s), 3)}</b> (best 1.419). PIT histogram: ${shape}. Both scores are smallest only at the truth.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
