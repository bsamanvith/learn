// Scenes for time series basics (math/statistics/time-series-basics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;
  function acf(x, H) {
    const n = x.length, m = x.reduce((s, v) => s + v, 0) / n, d = x.map(v => v - m);
    const c0 = d.reduce((s, v) => s + v * v, 0) / n, out = [];
    for (let h = 0; h <= H; h++) { let s = 0; for (let t = 0; t + h < n; t++) s += d[t] * d[t + h]; out.push(s / n / c0); }
    return out;
  }
  function olsT(y, x) {
    const n = y.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
    let sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
    const b = sxy / sxx, a = my - b * mx, rss = syy - b * sxy, se = Math.sqrt(rss / (n - 2) / sxx);
    return { a, b, t: b / se, r2: 1 - rss / syy };
  }

  // ---------- a series and its sample ACF ----------
  L.register("tsprocess", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 200, H = 24, S = { kind: "ar", phi: 0.8, diff: 0, seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", base = null;
    function series() {
      const r = rng(70 + S.seed), e = []; for (let t = 0; t < N + 101; t++) e.push(gauss(r));
      const x = [];
      if (S.kind === "wn") for (let t = 0; t <= N; t++) x.push(e[t]);
      else if (S.kind === "ar") { let v = 0; for (let t = 0; t < 100; t++) v = S.phi * v + e[N + 1 + t]; for (let t = 0; t <= N; t++) { v = S.phi * v + e[t]; x.push(v); } }
      else if (S.kind === "rw") { let v = 0; for (let t = 0; t <= N; t++) { v += e[t]; x.push(v); } }
      else for (let t = 0; t <= N; t++) x.push(0.03 * t + 2 * Math.sin(2 * Math.PI * t / 12) + 0.8 * e[t]);
      return x;
    }
    function draw() {
      const kk = `${S.seed}|${S.kind}|${S.phi}`; if (kk !== key) { key = kk; base = series(); }
      const x = S.diff ? base.slice(1).map((v, i) => v - base[i]) : base.slice(1);
      const a = acf(x, H), n = x.length, band = 1.96 / Math.sqrt(n);
      const { k, a: pa, b: pb } = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.5 });
      const lo = Math.min(...x), hi = Math.max(...x), pad = (hi - lo) * 0.08 || 1;
      const A = boxIn(pa, 0, n, lo - pad, hi + pad, 44, 30, 10, 34);
      const ys = [lo, (lo + hi) / 2, hi].map(v => +v.toPrecision(2));
      axes(k, A, { xs: [0, 50, 100, 150, 200], ys, fx: String, fy: v => fmt(v, 1), xl: "time t", grid: true });
      path(k, A, x.map((v, t) => [t, v]), C.data, 1.6);
      const nm = { wn: "white noise", ar: `AR(1), φ = ${fmt(S.phi, 2)}`, rw: "random walk", ts: "trend + seasonal (period 12) + noise" }[S.kind];
      label(k, (S.diff ? "differences of " : "") + nm, pa.x + 4, pa.y + 14, { size: 11 });
      // Right: the sample ACF with white-noise bands and, where known, the true ACF.
      const B = boxIn(pb, -0.5, H + 0.5, -1, 1, 40, 30, 10, 34);
      axes(k, B, { xs: [0, 6, 12, 18, 24], ys: [-1, 0, 1], fx: String, fy: v => fmt(v, 0), xl: "lag h", grid: true });
      k.fillStyle = alpha(C.accent, 0.12); k.fillRect(B.left, B.Y(band), B.width, B.Y(-band) - B.Y(band));
      k.strokeStyle = alpha(C.accent, 0.7); k.setLineDash([4, 3]); k.lineWidth = 1; [band, -band].forEach(v => { k.beginPath(); k.moveTo(B.left, B.Y(v)); k.lineTo(B.left + B.width, B.Y(v)); k.stroke(); }); k.setLineDash([]);
      a.forEach((v, h) => { k.strokeStyle = Math.abs(v) > band && h ? C.ink : C.muted; k.lineWidth = 3; k.beginPath(); k.moveTo(B.X(h), B.Y(0)); k.lineTo(B.X(h), B.Y(v)); k.stroke(); });
      const truth = h => S.diff ? (S.kind === "rw" || S.kind === "wn" ? (S.kind === "wn" ? (h === 0 ? 1 : h === 1 ? -0.5 : 0) : (h ? 0 : 1)) : (S.kind === "ar" ? (h === 0 ? 1 : -(1 - S.phi) / 2 * S.phi ** (h - 1)) : null)) : (S.kind === "wn" ? (h ? 0 : 1) : S.kind === "ar" ? S.phi ** h : null);
      if (truth(1) !== null) for (let h = 0; h <= H; h++) dot(k, B.X(h), B.Y(truth(h)), 3, C.accent, C.accent, 1);
      label(k, "sample ACF · dots: true ACF · band: ±1.96/√n", pb.x + 4, pb.y + 14, { size: 11 });
      const outside = a.slice(1).filter(v => Math.abs(v) > band).length;
      const msg = { wn: "White noise: the sample ACF should stay inside the band at about 19 of 20 lags.", ar: "AR(1): the ACF decays geometrically, like φ^h. Push φ towards 1 and it decays ever more slowly.", rw: "A random walk: the sample ACF decays very slowly, the visual sign of a unit root. Take differences and it becomes white noise.", ts: "Trend and seasonality: the ACF decays slowly and oscillates with period 12. Differencing removes the trend but not the season." }[S.kind];
      out.innerHTML = `${outside} of ${H} lags outside the band. ${msg}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- spurious regression between independent random walks ----------
  L.register("tsspurious", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 100, S = { diff: 0, seed: 1 };
    let tally = { n: 0, rej: 0 }, key = "", D = null;
    wire(root, S, { resample: () => { S.seed++; }, many: () => { for (let i = 0; i < 200; i++) { S.seed++; one(); } } }, () => { tally = { n: 0, rej: 0 }; key = ""; });
    function pair(seed) {
      const r = rng(900 + seed), x = [0], y = [0];
      for (let t = 1; t < N; t++) { x.push(x[t - 1] + gauss(r)); y.push(y[t - 1] + gauss(r)); }
      return S.diff ? { x: x.slice(1).map((v, i) => v - x[i]), y: y.slice(1).map((v, i) => v - y[i]) } : { x, y };
    }
    function one() { const p = pair(S.seed), f = olsT(p.y, p.x); tally.n++; tally.rej += Math.abs(f.t) > 1.98; return { ...p, f }; }
    function draw() {
      const kk = `${S.seed}|${S.diff}`; if (kk !== key) { key = kk; D = one(); }
      const { x, y, f } = D, { k, a, b } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.5 });
      const all = x.concat(y), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 || 1;
      const A = boxIn(a, 0, x.length, lo - pad, hi + pad, 40, 30, 10, 34);
      axes(k, A, { xs: [0, 25, 50, 75, 100], ys: [Math.round(lo), 0, Math.round(hi)], fx: String, fy: String, xl: "time", grid: true });
      path(k, A, x.map((v, t) => [t, v]), C.data, 1.8); path(k, A, y.map((v, t) => [t, v]), C.accent, 1.8);
      label(k, S.diff ? "steps of x" : "random walk x", a.x + 4, a.y + 14, { size: 11, color: C.data });
      label(k, S.diff ? "steps of y" : "random walk y", a.x + 110, a.y + 14, { size: 11, color: C.accent });
      const xl = Math.min(...x), xh = Math.max(...x), yl = Math.min(...y), yh = Math.max(...y), px = (xh - xl) * 0.08 || 1, py = (yh - yl) * 0.08 || 1;
      const B = boxIn(b, xl - px, xh + px, yl - py, yh + py, 40, 30, 10, 34);
      axes(k, B, { xs: [Math.round(xl), Math.round(xh)], ys: [Math.round(yl), Math.round(yh)], fx: String, fy: String, xl: "x", yl: "", grid: true });
      x.forEach((v, i) => dot(k, B.X(v), B.Y(y[i]), 2.4, alpha(C.muted, 0.7), alpha(C.muted, 0.9), 1));
      path(k, B, [[xl - px, f.a + f.b * (xl - px)], [xh + px, f.a + f.b * (xh + px)]], Math.abs(f.t) > 1.98 ? C.bad : C.ink, 2.2);
      label(k, `y on x: slope ${fmt(f.b, 2)}, t = ${fmt(f.t, 1)}, R² = ${fmt(f.r2, 2)}`, b.x + 4, b.y + 14, { size: 11, color: Math.abs(f.t) > 1.98 ? C.bad : C.ink });
      out.innerHTML = `${S.diff ? "Differences" : "Levels"}: this pair ${Math.abs(f.t) > 1.98 ? "<b>rejects</b>" : "does not reject"} "no relation" at 5%. `
        + `So far ${tally.rej} of ${tally.n} independent pairs rejected (<b>${fmt(100 * tally.rej / Math.max(1, tally.n), 0)}%</b>). `
        + (S.diff ? "On the steps, the test is honest: about 5%." : "On levels, about three quarters reject, although x and y are independent by construction.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
