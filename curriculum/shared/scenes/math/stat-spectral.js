// Scenes for spectral analysis of time series (math/statistics/spectral-analysis-time-series).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // In-place radix-2 FFT of (re, im); length must be a power of two.
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) {
        const ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    }
  }
  // Periodogram at nu_j = j/n, j = 0..n/2, of the demeaned (optionally Hann-tapered) series.
  function pgram(x, hann) {
    const n = x.length, m = x.reduce((s, v) => s + v, 0) / n, re = new Float64Array(n), im = new Float64Array(n);
    for (let t = 0; t < n; t++) re[t] = (x[t] - m) * (hann ? Math.sqrt(8 / 3) * Math.sin(Math.PI * (t + 0.5) / n) ** 2 : 1);
    fft(re, im);
    return Array.from({ length: n / 2 + 1 }, (_, j) => (re[j] * re[j] + im[j] * im[j]) / n);
  }
  const daniell = (I, m) => I.map((_, j) => { let s = 0, c = 0; for (let k = -m; k <= m; k++) { let i = j + k; if (i < 1) i = 2 - i; if (i > I.length - 1) i = 2 * (I.length - 1) - i; s += I[Math.max(1, Math.min(I.length - 1, i))]; c++; } return s / c; });
  // Chi-square quantile by Wilson–Hilferty.
  const chiq = (d, z) => d * (1 - 2 / (9 * d) + z * Math.sqrt(2 / (9 * d))) ** 3;
  const arSpec = (phi, nu) => { let re = 1, im = 0; phi.forEach((p, k) => { re -= p * Math.cos(2 * Math.PI * nu * (k + 1)); im += p * Math.sin(2 * Math.PI * nu * (k + 1)); }); return 1 / (re * re + im * im); };

  // ---------- the periodogram and its smoothing ----------
  L.register("spperio", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "ar2", lg: 9, m: 0, tp: "rect", seed: 1 };
    knobs(root, S, 0);
    const MOD = { ar1: { phi: [0.8], nm: "AR(1), φ = 0.8" }, ar2: { phi: [1, -0.5], nm: "AR(2), φ = (1, −0.5)" }, sharp: { phi: [1.4, -0.9], nm: "AR(2), φ = (1.4, −0.9)" }, sine: { phi: [], nm: "noise + cosine, period 16" } };
    let key = "", M;
    function refresh() {
      const n = 2 ** S.lg, R = rng(400 + S.seed), md = MOD[S.kind], burn = 400, x = new Array(n + burn).fill(0), ph = 2 * Math.PI * R();
      for (let t = 0; t < n + burn; t++) { let v = gauss(R); md.phi.forEach((p, k) => { if (t - 1 - k >= 0) v += p * x[t - 1 - k]; }); x[t] = v; }
      const y = x.slice(burn); if (S.kind === "sine") for (let t = 0; t < n; t++) y[t] += 0.3 * Math.cos(2 * Math.PI * t / 16 + ph);
      M = { y, n };
    }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      const n = 2 ** S.lg; root.querySelector('[data-out="lg"]').textContent = String(n);
      const kk = `${S.kind}|${S.lg}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const md = MOD[S.kind], I = pgram(M.y, S.tp === "hann"), F = daniell(I, S.m), J = I.length - 1;
      const tru = nu => S.kind === "sine" ? 1 : arSpec(md.phi, nu);
      const { k, a, b, narrow } = panes(cv, { frac: 0.38, wide: 0.46, narrow: 1.7 });
      // Left: the series (at most the first 256 values, so it stays readable).
      const show = M.y.slice(0, Math.min(256, n)), lim = Math.max(3, ...show.map(Math.abs)) * 1.05, A = boxIn(a, 0, show.length, -lim, lim, 40, 46, 10, 36);
      axes(k, A, { xs: [0, show.length / 2, show.length], ys: [-Math.round(lim * 0.8), 0, Math.round(lim * 0.8)], fx: String, fy: v => fmt(v, 0), xl: "time t", grid: true });
      path(k, A, show.map((v, t) => [t, v]), C.data, 1.2);
      label(k, md.nm, a.x + 4, a.y + 13, { size: 11 });
      label(k, n > 256 ? `first 256 of ${n} values` : `${n} values`, a.x + 4, a.y + 29, { size: 11 });
      // Right: log10 spectrum.
      let tmin = Infinity, tmax = -Infinity; for (let j = 1; j <= 200; j++) { const v = tru(j / 400); tmin = Math.min(tmin, v); tmax = Math.max(tmax, v); }
      if (S.kind === "sine") tmax = n * 0.09 / 4 + 1;
      const y0 = Math.floor(Math.log10(tmin) - 1.6), y1 = Math.ceil(Math.log10(tmax) + 0.6), B = boxIn(b, 0, 0.5, y0, y1, 44, 46, 12, 36);
      const ys = []; for (let v = y0; v <= y1; v++) ys.push(v);
      axes(k, B, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys, fx: v => fmt(v, 1), fy: v => v === 0 ? "1" : `1e${v}`, xl: narrow ? "frequency ν" : "frequency ν (cycles per step)", grid: true });
      const lg = v => Math.max(y0, Math.min(y1, Math.log10(Math.max(v, 1e-12))));
      const r = Math.max(1.2, Math.min(2.4, 300 / J));
      for (let j = 1; j <= J; j++) dot(k, B.X(j / n), B.Y(lg(I[j])), r, alpha(C.muted, 0.55), null);
      if (S.m > 0) {
        const d = 2 * (2 * S.m + 1), lo = d / chiq(d, 1.96), hi = d / chiq(d, -1.96);
        k.fillStyle = alpha(C.data, 0.15); k.beginPath();
        for (let j = 1; j <= J; j++) { const X = B.X(j / n), Y = B.Y(lg(F[j] * hi)); j > 1 ? k.lineTo(X, Y) : k.moveTo(X, Y); }
        for (let j = J; j >= 1; j--) k.lineTo(B.X(j / n), B.Y(lg(F[j] * lo)));
        k.closePath(); k.fill();
        path(k, B, F.slice(1).map((v, j) => [(j + 1) / n, lg(v)]), C.data, 2);
      }
      if (S.kind === "sine") { path(k, B, [[0, 0], [0.5, 0]], C.accent, 2); path(k, B, [[1 / 16, y0], [1 / 16, lg(n * 0.09 / 4)]], C.accent, 1.5, [4, 3]); }
      else { const pts = []; for (let s = 0; s <= 400; s++) pts.push([s / 800, lg(tru(s / 800))]); path(k, B, pts, C.accent, 2.2); }
      label(k, narrow ? "grey: periodogram; blue: smoothed" : "grey dots: periodogram; blue: smoothed, 95% band", b.x + 4, b.y + 13, { size: 11 });
      label(k, S.kind === "sine" ? "orange: noise level, dashed: the cosine's frequency" : "orange: the true spectrum (log scale)", b.x + 4, b.y + 29, { size: 11 });
      // Readout.
      let rel = 0, cnt = 0; for (let j = S.m + 1; j <= J - S.m; j++) { const tv = tru(j / n); rel += (F[j] / tv - 1) ** 2; cnt++; }
      const rms = Math.sqrt(rel / Math.max(1, cnt)), bw = (2 * S.m + 1) / n;
      let txt = `n = ${n}, averaging ${2 * S.m + 1} ordinate${S.m ? "s" : ""} (bandwidth ${fmt(bw, 3)}), ${S.tp === "hann" ? "Hann taper" : "no taper"}. Typical relative error ${fmt(100 * rms, 0)}%, theory ${fmt(100 / Math.sqrt(2 * S.m + 1), 0)}% ignoring bias. `;
      if (S.kind === "sine") { let jm = 1; for (let j = 2; j < J; j++) if (I[j] > I[jm]) jm = j; txt += `The tallest ordinate is at ν = ${fmt(jm / n, 4)} (period ${fmt(n / jm, 1)}), height ${fmt(I[jm], 1)}; the cosine should give about nA²/4 = ${fmt(n * 0.09 / 4, 1)}.`; }
      else if (S.kind === "sharp") { const pk = Math.acos(1.4 * 1.9 / 3.6) / (2 * Math.PI), j = Math.round(pk * n); txt += `At the peak (ν = ${fmt(pk, 3)}, true f = ${fmt(tru(pk), 0)}) the estimate is ${fmt(F[j], 0)}: ${bw > 0.017 ? "the window is wider than the peak, so smoothing flattens it" : "the window is narrower than the peak, so the bias is small"}.`; }
      else txt += S.m === 0 ? "Doubling n doesn't make the dots settle: each is about exponential around the truth. Smooth to cut the noise." : "The band is the χ² interval at each frequency; on this log scale it has the same width everywhere.";
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- filters: gain and what they do ----------
  L.register("spfilter", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "ma", k: 12, al: 0.3, seed: 1 };
    knobs(root, S, 2);
    const n = 256;
    let key = "", X;
    function refresh() {
      const R = rng(900 + S.seed), e = new Array(n).fill(0);
      for (let t = 0; t < n; t++) e[t] = (t ? 0.5 * e[t - 1] : 0) + 0.6 * gauss(R);
      X = Array.from({ length: n }, (_, t) => 0.02 * t + 1.2 * Math.cos(2 * Math.PI * t / 12) + 0.5 * Math.sin(4 * Math.PI * t / 12) + e[t]);
    }
    const coefs = () => S.f === "diff" ? [1, -1] : S.f === "sdiff" ? [1, ...new Array(11).fill(0), -1] : S.f === "ma" ? new Array(S.k).fill(1 / S.k) : Array.from({ length: 60 }, (_, j) => S.al * (1 - S.al) ** j);
    const gain = (a, nu) => { let re = 0, im = 0; a.forEach((c, j) => { re += c * Math.cos(2 * Math.PI * nu * j); im -= c * Math.sin(2 * Math.PI * nu * j); }); return re * re + im * im; };
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      root.querySelector('[data-out="k"]').textContent = String(S.k);
      if (`${S.seed}` !== key) { key = `${S.seed}`; refresh(); }
      const a = coefs(), q = a.length - 1, Y = []; for (let t = q; t < n; t++) { let s = 0; a.forEach((c, j) => { s += c * X[t - j]; }); Y.push(s); }
      const { k, a: pa, b: pb, narrow } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 2 });
      // Left: input above, output below.
      const h = pa.h / 2, top = { x: pa.x, y: pa.y, w: pa.w, h }, bot = { x: pa.x, y: pa.y + h, w: pa.w, h };
      const rng2 = v => { const lo = Math.min(...v), hi = Math.max(...v), pad = 0.08 * (hi - lo || 1); return [lo - pad, hi + pad]; };
      const [i0, i1] = rng2(X), A1 = boxIn(top, 0, n, i0, i1, 40, 34, 10, 26);
      axes(k, A1, { xs: [0, 120, 240], ys: [Math.ceil(i0), Math.floor(i1)], fx: String, fy: v => fmt(v, 0), grid: true });
      path(k, A1, X.map((v, t) => [t, v]), C.muted, 1.3);
      label(k, narrow ? "input: trend + yearly cycle + noise" : "input: monthly trend + yearly cycle + noise", top.x + 4, top.y + 13, { size: 11 });
      const [o0, o1] = rng2(Y), A2 = boxIn(bot, 0, n, o0, o1, 40, 34, 10, 30);
      axes(k, A2, { xs: [0, 120, 240], ys: [o0 + 0.1 * (o1 - o0), o1 - 0.1 * (o1 - o0)], fx: String, fy: v => fmt(v, 1), xl: "month", grid: true });
      path(k, A2, Y.map((v, t) => [t + q, v]), C.data, 1.5);
      const nm = { diff: "difference x_t − x_{t−1}", sdiff: "seasonal difference x_t − x_{t−12}", ma: `moving average of ${S.k}`, ewma: `exponential smoothing, α = ${fmt(S.al, 2)}` }[S.f];
      label(k, `output: ${nm}`, bot.x + 4, bot.y + 13, { size: 11 });
      // Right: the gain, and the smoothed spectra of input and output.
      const gh = pb.h * 0.45, gtop = { x: pb.x, y: pb.y, w: pb.w, h: gh }, sbot = { x: pb.x, y: pb.y + gh, w: pb.w, h: pb.h - gh };
      const gmax = S.f === "diff" || S.f === "sdiff" ? 4 : 1, G = boxIn(gtop, 0, 0.5, 0, gmax * 1.05, 40, 34, 12, 26);
      axes(k, G, { xs: [0, 1 / 12, 2 / 12, 3 / 12, 4 / 12, 5 / 12, 0.5], ys: [0, gmax / 2, gmax], fx: v => v === 0 ? "0" : v === 0.5 ? "½" : `${Math.round(v * 12)}/12`, fy: v => fmt(v, gmax === 1 ? 1 : 0), grid: true });
      const gp = []; for (let s = 0; s <= 600; s++) gp.push([s / 1200, gain(a, s / 1200)]); path(k, G, gp, C.accent, 2.2);
      label(k, narrow ? "gain |A(ν)|²" : "gain |A(ν)|²: how much power passes at each frequency", gtop.x + 4, gtop.y + 13, { size: 11 });
      const Ix = daniell(pgram(X, true), 2), m = 2 ** Math.floor(Math.log2(Y.length)), Iy = daniell(pgram(Y.slice(Y.length - m), true), 2);
      const P = boxIn(sbot, 0, 0.5, -3, 3, 40, 40, 12, 36), lg = v => Math.max(-3, Math.min(3, Math.log10(Math.max(v, 1e-9))));
      axes(k, P, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [-2, 0, 2], fx: v => fmt(v, 1), fy: v => v === 0 ? "1" : `1e${v}`, xl: "frequency ν (cycles per month)", grid: true });
      path(k, P, Ix.slice(1).map((v, j) => [(j + 1) / n, lg(v)]), C.muted, 1.4);
      path(k, P, Iy.slice(1).map((v, j) => [(j + 1) / m, lg(v)]), C.data, 1.8);
      label(k, narrow ? "spectra: input grey, output blue" : "smoothed spectra (log): input grey, output blue", sbot.x + 4, sbot.y + 19, { size: 11 });
      const g0 = gain(a, 0.004), g12 = gain(a, 1 / 12), gh2 = gain(a, 0.5);
      out.innerHTML = `${nm[0].toUpperCase() + nm.slice(1)}. Gain near ν = 0 (the trend): <b>${fmt(g0, 3)}</b>; at ν = 1/12 (the yearly cycle): <b>${fmt(g12, 3)}</b>; at ν = ½ (the fastest wiggles): <b>${fmt(gh2, 3)}</b>. `
        + (S.f === "diff" ? "Differencing turns the linear trend into a constant and boosts high frequencies, so the output looks rougher." : S.f === "sdiff" ? "The seasonal difference has zeros at every multiple of 1/12: the trend becomes a constant and the yearly pattern vanishes." : S.f === "ma" ? (S.k === 12 || S.k === 24 ? "Length 12 puts zeros at every k/12: the seasonal pattern is removed and only the trend survives." : "A moving average is a low-pass filter; only lengths that are multiples of 12 remove the yearly cycle exactly.") : "Exponential smoothing is low-pass too, but its gain never reaches 0, so some of the cycle always leaks through.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
