// Scenes for the Kalman filter (math/statistics/kalman-filter).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, shape, label, knobs, wire, rng, gauss, boxIn, box, axes, path, curve, dot } = L;
  const npdf = (x, m, v) => Math.exp(-0.5 * (x - m) ** 2 / v) / Math.sqrt(2 * Math.PI * v);

  // ---------- tracking a random walk: filter, smoother and innovations ----------
  L.register("kftrack", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 100, S = { q: 0.5, r: 4, mis: 0, view: "filter", seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", D = null;
    function data() {
      const r = rng(60 + S.seed), x = [], y = []; let v = 0;
      for (let t = 0; t < N; t++) { v += Math.sqrt(S.q) * gauss(r); x.push(v); y.push(v + Math.sqrt(S.r) * gauss(r)); }
      return { x, y };
    }
    function run(x, y, q, rr) {
      const mp = [], Pp = [], mf = [], Pf = [], innov = []; let m = 0, P = 100;
      for (let t = 0; t < N; t++) {
        const m_ = m, P_ = P + q, Sv = P_ + rr, K = P_ / Sv, v = y[t] - m_;
        m = m_ + K * v; P = (1 - K) * P_;
        mp.push(m_); Pp.push(P_); mf.push(m); Pf.push(P); innov.push(v / Math.sqrt(Sv));
      }
      const ms = mf.slice(), Ps = Pf.slice();
      for (let t = N - 2; t >= 0; t--) { const G = Pf[t] / Pp[t + 1]; ms[t] = mf[t] + G * (ms[t + 1] - mp[t + 1]); Ps[t] = Pf[t] + G * G * (Ps[t + 1] - Pp[t + 1]); }
      return { mf, Pf, ms, Ps, innov };
    }
    function draw() {
      const kk = `${S.seed}|${S.q}|${S.r}`; if (kk !== key) { key = kk; D = data(); }
      const qf = S.q * 10 ** S.mis, R = run(D.x, D.y, qf, S.r);
      root.querySelector('[data-out="mis"]').textContent = `×${fmt(10 ** S.mis, S.mis < -0.5 ? 2 : 1)}`;
      const sm = S.view === "smoother", mean = sm ? R.ms : R.mf, vr = sm ? R.Ps : R.Pf;
      const { k, a, b } = panes(cv, { frac: 0.66, wide: 0.42, narrow: 1.5 });
      const all = D.y.concat(D.x), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.06;
      const A = boxIn(a, 0, N, lo - pad, hi + pad, 40, 30, 10, 34);
      axes(k, A, { xs: [0, 25, 50, 75, 100], ys: [Math.ceil(lo), 0, Math.floor(hi)], fx: String, fy: String, xl: "time t", grid: true });
      // ±2 sd band.
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.fillStyle = alpha(C.accent, 0.18); k.beginPath();
      mean.forEach((m, t) => { const y = A.Y(m + 2 * Math.sqrt(vr[t])); t ? k.lineTo(A.X(t), y) : k.moveTo(A.X(t), y); });
      for (let t = N - 1; t >= 0; t--) k.lineTo(A.X(t), A.Y(mean[t] - 2 * Math.sqrt(vr[t])));
      k.closePath(); k.fill();
      D.y.forEach((v, t) => dot(k, A.X(t), A.Y(v), 2.2, alpha(C.muted, 0.6), alpha(C.muted, 0.8), 1));
      k.restore();
      path(k, A, D.x.map((v, t) => [t, v]), C.ink, 1.6);
      path(k, A, mean.map((v, t) => [t, v]), C.accent, 2.2);
      label(k, "truth", a.x + 4, a.y + 14, { size: 11, color: C.ink });
      label(k, sm ? "smoother ± 2 sd" : "filter ± 2 sd", a.x + 50, a.y + 14, { size: 11, color: C.accent });
      label(k, "· measurements", a.x + (sm ? 160 : 148), a.y + 14, { size: 11 });
      // Right: standardised innovations.
      const B = boxIn(b, 0, N, -4.5, 4.5, 32, 30, 10, 34);
      axes(k, B, { xs: [0, 50, 100], ys: [-2, 0, 2], fx: String, fy: String, xl: "time", grid: true });
      R.innov.forEach((v, t) => { const c = Math.abs(v) > 2 ? C.bad : C.data; k.strokeStyle = c; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(t), B.Y(0)); k.lineTo(B.X(t), B.Y(Math.max(-4.5, Math.min(4.5, v)))); k.stroke(); });
      label(k, "standardised innovations", b.x + 4, b.y + 14, { size: 11 });
      const iv = R.innov.slice(5), mu = iv.reduce((s, v) => s + v, 0) / iv.length, sd = Math.sqrt(iv.reduce((s, v) => s + (v - mu) ** 2, 0) / iv.length);
      let c1 = 0; for (let t = 1; t < iv.length; t++) c1 += (iv[t] - mu) * (iv[t - 1] - mu); c1 /= iv.length * sd * sd;
      const rm = arr => Math.sqrt(arr.slice(10).reduce((s, v, i) => s + (v - D.x[i + 10]) ** 2, 0) / (N - 10));
      out.innerHTML = `RMSE: measurements <b>${fmt(rm(D.y), 2)}</b>, filter <b>${fmt(rm(R.mf), 2)}</b>, smoother <b>${fmt(rm(R.ms), 2)}</b>. `
        + `Innovations: sd ${fmt(sd, 2)}, lag-1 correlation ${fmt(c1, 2)} (both should be near 1 and 0). `
        + (S.mis < -0.7 ? "The filter assumes too little drift: it lags behind and its innovations stay on one side." : S.mis > 0.7 ? "The filter assumes too much drift: it chases the noise, and its bands are too wide." : "With the right noise levels the filter's bands are honest.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- one predict-update step as three Gaussians ----------
  L.register("kfstep", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { P: 4, r: 1, y: 3 };
    knobs(root, S, 2);
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.8);
      const K = S.P / (S.P + S.r), m = K * S.y, P = (1 - K) * S.P;
      const top = Math.max(npdf(0, 0, P), npdf(0, 0, S.P), npdf(0, 0, S.r)) * 1.12;
      const nar = W < 520, T0 = nar ? 60 : 34, B = box(-6, 7, 0, top, 40, T0, W - 54, H - T0 - 52);
      axes(k, B, { xs: [-6, -3, 0, 3, 6], ys: [], fx: String });
      const fill = (f, col) => { k.fillStyle = alpha(col, 0.15); k.beginPath(); k.moveTo(B.X(-6), B.Y(0)); for (let x = -6; x <= 7; x += 0.05) k.lineTo(B.X(x), B.Y(f(x))); k.lineTo(B.X(7), B.Y(0)); k.closePath(); k.fill(); };
      fill(x => npdf(x, 0, S.P), C.muted); fill(x => npdf(x, m, P), C.data);
      curve(k, B, x => npdf(x, 0, S.P), -6, 7, C.muted, 2.2);
      curve(k, B, x => npdf(x, S.y, S.r), -6, 7, C.accent, 2.2, { dash: [6, 4] });
      curve(k, B, x => npdf(x, m, P), -6, 7, C.data, 2.8);
      [[0, C.muted], [S.y, C.accent], [m, C.data]].forEach(([x, c]) => { k.strokeStyle = c; k.lineWidth = 1; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(x), B.Y(0)); k.lineTo(B.X(x), B.top); k.stroke(); k.setLineDash([]); });
      // Arrow from prediction to posterior: a fraction K of the way to y.
      const ya = B.Y(0) + 28; k.strokeStyle = C.ink; k.lineWidth = 1.6; k.beginPath(); k.moveTo(B.X(0), ya); k.lineTo(B.X(m), ya); k.stroke();
      k.beginPath(); k.moveTo(B.X(m), ya); k.lineTo(B.X(m) - 6 * Math.sign(m || 1), ya - 4); k.lineTo(B.X(m) - 6 * Math.sign(m || 1), ya + 4); k.closePath(); k.fillStyle = C.ink; k.fill();
      label(k, `K = ${fmt(K, 2)} of the way`, B.X(m / 2), ya + 14, { size: 11, align: "center", color: C.ink });
      const lg = [["prediction N(0, P⁻)", C.muted], ["measurement likelihood", C.accent], ["posterior", C.data]];
      lg.forEach(([t, c], i) => label(k, t, nar ? 44 : 44 + [0, 150, 330][i], nar ? 16 + 15 * i : 16, { size: 11, color: c }));
      out.innerHTML = `Gain K = P⁻/(P⁻ + r) = ${fmt(S.P, 2)}/${fmt(S.P + S.r, 2)} = <b>${fmt(K, 3)}</b>. Posterior mean 0 + K × (${fmt(S.y, 2)} − 0) = <b>${fmt(m, 2)}</b>; `
        + `variance (1 − K)P⁻ = <b>${fmt(P, 2)}</b>, smaller than both ${fmt(S.P, 2)} and ${fmt(S.r, 2)}: precisions add, 1/${fmt(P, 2)} = 1/${fmt(S.P, 2)} + 1/${fmt(S.r, 2)}.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
