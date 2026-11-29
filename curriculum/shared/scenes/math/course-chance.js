// Scenes for Unit 4 of the course (C07–C10): random variables, the Gaussian, likelihood, Bayes.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, axes, curve, dot, label, knobs, wire, stepTween, tweenTo, rng, gauss } = L;
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const lgamma = z => { // Lanczos, z > 0
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };
  const betaPdf = (p, a, b) => p <= 0 || p >= 1 ? 0 : Math.exp((a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p) + lgamma(a + b) - lgamma(a) - lgamma(b));
  const histo = (k, B, counts, colr, x0, x1) => {
    const n = counts.length, bw = (B.X(x1) - B.X(x0)) / n;
    k.fillStyle = colr;
    counts.forEach((c, i) => { const h = B.Y(0) - B.Y(c); if (h > 0) k.fillRect(B.X(x0) + i * bw + 0.5, B.Y(c), Math.max(1, bw - 1), h); });
  };

  // ---------- C07 · a distribution balances at its mean; variance is the average squared distance ----------
  L.register("balance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { w: [1, 1, 1, 1, 1, 1], tween: null };
    const PRE = { fair: [1, 1, 1, 1, 1, 1], loaded: [1, 1, 1, 1, 1, 5], ends: [1, 0, 0, 0, 0, 1], middle: [0, 0, 1, 1, 0, 0] };
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => { S.w = [...PRE[b.dataset.preset]]; }));
    let B = null;
    L.drag(cv, {
      hit: (x) => { if (!B) return null; const i = Math.round((x - B.X(1)) / (B.X(2) - B.X(1))); return i >= 0 && i < 6 ? i : null; },
      move: (i, x, y) => { const tot = S.w.reduce((a, b) => a + b, 0); const p = Math.max(0, Math.min(1, (B.Y(0) - y) / (B.Y(0) - B.Y(0.6)) * 0.6)); S.w[i] = p * tot; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.9);
      const tot = S.w.reduce((a, b) => a + b, 0) || 1, p = S.w.map(v => v / tot);
      const mu = p.reduce((s, q, i) => s + q * (i + 1), 0), ex2 = p.reduce((s, q, i) => s + q * (i + 1) ** 2, 0), v = ex2 - mu * mu;
      B = box(0.3, 6.7, 0, 0.6, 40, 14, W - 54, H * 0.62);
      axes(k, B, { xs: [1, 2, 3, 4, 5, 6], ys: [0, 0.2, 0.4, 0.6], fy: y => y.toFixed(1), yl: "P(X = x)  (drag the bars)" });
      const bw = (B.X(2) - B.X(1)) * 0.55;
      p.forEach((q, i) => { k.fillStyle = alpha(C.data, 0.8); k.fillRect(B.X(i + 1) - bw / 2, B.Y(Math.min(q, 0.6)), bw, B.Y(0) - B.Y(Math.min(q, 0.6))); label(k, fmt(q, 2), B.X(i + 1), B.Y(Math.min(q, 0.6)) - 6, { align: "center", size: 11, color: C.ink }); });
      // fulcrum at the mean
      const fy = B.Y(0) + 4;
      k.fillStyle = C.accent; k.beginPath(); k.moveTo(B.X(mu), fy); k.lineTo(B.X(mu) - 11, fy + 18); k.lineTo(B.X(mu) + 11, fy + 18); k.closePath(); k.fill();
      label(k, `E[X] = ${fmt(mu, 2)}`, B.X(mu), fy + 34, { align: "center", color: C.accent, size: 13 });
      // squared distances, weighted: drawn as squares whose area is p·(x − μ)²
      const D = box(0.3, 6.7, 0, 1, 40, H * 0.62 + 70, W - 54, H * 0.38 - 80);
      label(k, "each square: side |x − E[X]|, shaded in proportion to P(X = x)", D.left, D.top - 6, { size: 11 });
      const unit = Math.min((D.X(2) - D.X(1)) * 0.9, D.height / 2.6);
      p.forEach((q, i) => { const s = Math.abs(i + 1 - mu) * unit / 2.5; k.fillStyle = alpha(C.accent, 0.1 + 0.8 * Math.min(1, q * 3)); k.fillRect(D.X(i + 1) - s / 2, D.top + 6, s, s); k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 1; k.strokeRect(D.X(i + 1) - s / 2, D.top + 6, s, s); });
      out.innerHTML = `E[X] = Σ x·p(x) = <b>${fmt(mu, 3)}</b> · Var(X) = Σ (x − E[X])²·p(x) = <b>${fmt(v, 3)}</b> = E[X²] − E[X]² = ${fmt(ex2, 3)} − ${fmt(mu * mu, 3)} · sd = <b>${fmt(Math.sqrt(v), 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- C07 · the law of large numbers ----------
  L.register("lln", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(5), NMAX = 2000, PATHS = 5;
    const S = { paths: [], playing: !L.reduced() };
    const reset = () => { S.paths = Array.from({ length: PATHS }, () => ({ sum: 0, avg: [] })); };
    reset();
    wire(root, S, { reset, play: () => { S.playing = !S.playing; sync(); } });
    const pb = root.querySelector('[data-act="play"]'); const sync = () => { if (pb) pb.textContent = S.playing ? "Pause" : "Roll"; }; sync();
    const sd = Math.sqrt(35 / 12);
    function step(n) { for (const P of S.paths) for (let j = 0; j < n && P.avg.length < NMAX; j++) { P.sum += 1 + Math.floor(r() * 6); P.avg.push(P.sum / (P.avg.length + 1)); } }
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.8);
      const lx = n => Math.log10(n);
      const B = box(0, lx(NMAX), 1, 6, 40, 14, W - 54, H - 46);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [1, 2, 3, 3.5, 4, 5, 6], fx: v => String(10 ** v), fy: v => String(v), xl: "number of rolls n (log scale) →", yl: "average so far" });
      // ±2 sd/√n band
      k.fillStyle = alpha(C.class1, 0.12); k.beginPath();
      for (let i = 0; i <= 200; i++) { const n = 10 ** (lx(NMAX) * i / 200); k.lineTo(B.X(lx(n)), B.Y(Math.min(6, 3.5 + 2 * sd / Math.sqrt(n)))); }
      for (let i = 200; i >= 0; i--) { const n = 10 ** (lx(NMAX) * i / 200); k.lineTo(B.X(lx(n)), B.Y(Math.max(1, 3.5 - 2 * sd / Math.sqrt(n)))); }
      k.closePath(); k.fill();
      curve(k, B, () => 3.5, 0, lx(NMAX), alpha(C.ink, 0.6), 1.2, { dash: [5, 4] });
      S.paths.forEach((P, j) => { k.strokeStyle = j === 0 ? C.accent : alpha(C.data, 0.55); k.lineWidth = j === 0 ? 2.2 : 1.3; k.beginPath(); P.avg.forEach((a, i) => { const x = B.X(lx(i + 1)), y = B.Y(a); i ? k.lineTo(x, y) : k.moveTo(x, y); }); k.stroke(); });
      label(k, "E[X] = 3.5", B.left + B.width - 4, B.Y(3.5) - 6, { align: "right", size: 11, color: C.ink });
      label(k, "±2σ/√n", B.left + B.width - 4, B.Y(3.5 + 2 * sd / Math.sqrt(NMAX)) - 14, { align: "right", size: 11, color: C.class1 });
      const P = S.paths[0], n = P.avg.length;
      out.innerHTML = `rolls <b>${n}</b> · running average (orange) <b>${n ? fmt(P.avg[n - 1], 3) : "—"}</b> · its typical error σ/√n = <b>${n ? fmt(sd / Math.sqrt(n), 3) : "—"}</b>: four times the rolls, half the error`;
    }
    return { el: root, tick(dt) { if (S.playing) step(Math.max(1, Math.floor(S.paths[0].avg.length / 40))); draw(); } };
  });

  // ---------- C08 · the central limit theorem ----------
  L.register("cltsum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(77);
    const SRC = {
      uniform: { draw: () => r(), mu: 0.5, sd: Math.sqrt(1 / 12), pdf: x => x >= 0 && x <= 1 ? 1 : 0, lo: -0.2, hi: 1.2 },
      exponential: { draw: () => -Math.log(1 - r()), mu: 1, sd: 1, pdf: x => x < 0 ? 0 : Math.exp(-x), lo: -0.3, hi: 5 },
      coin: { draw: () => r() < 0.2 ? 1 : 0, mu: 0.2, sd: 0.4, pdf: null, lo: -0.3, hi: 1.3 },
      cauchy: { draw: () => Math.tan(Math.PI * (r() - 0.5)), mu: 0, sd: 1, heavy: true, pdf: x => 1 / (Math.PI * (1 + x * x)), lo: -5, hi: 5 },
      twohump: { draw: () => r() < 0.5 ? -2 + 0.4 * gauss(r) : 2 + 0.4 * gauss(r), mu: 0, sd: Math.sqrt(4 + 0.16), pdf: x => 0.5 * (phi((x + 2) / 0.4) + phi((x - 2) / 0.4)) / 0.4, lo: -3.5, hi: 3.5 },
    };
    const S = { src: "exponential", n: 1, z: [], playing: !L.reduced(), tween: null };
    const show = knobs(root, S, 0);
    const reset = () => { S.z = []; };
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { clear: reset }, reset);
    const BINS = 48, ZL = 4;
    function draw() {
      const P = panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.2 }), { k } = P;
      const src = SRC[S.src], n = Math.round(S.n);
      // left: the source distribution
      const top = S.src === "coin" ? 1 : S.src === "exponential" ? 1.05 : S.src === "uniform" ? 1.3 : S.src === "cauchy" ? 0.36 : 0.55;
      const A = boxIn(P.a, src.lo, src.hi, 0, top, 34, 22, 10, 34);
      axes(k, A, { xs: [], ys: [0], xl: "one draw X" });
      label(k, "the population", A.left, A.top - 8, { size: 12, color: C.ink });
      if (src.pdf) curve(k, A, src.pdf, src.lo, src.hi, C.data, 2.5, { n: 300 });
      else { k.fillStyle = alpha(C.data, 0.8); k.fillRect(A.X(0) - 8, A.Y(0.8), 16, A.Y(0) - A.Y(0.8)); k.fillRect(A.X(1) - 8, A.Y(0.2), 16, A.Y(0) - A.Y(0.2)); label(k, "0", A.X(0), A.Y(0) + 14, { align: "center", size: 11 }); label(k, "1", A.X(1), A.Y(0) + 14, { align: "center", size: 11 }); }
      // right: standardised means
      const counts = new Array(BINS).fill(0);
      for (const z of S.z) { const i = Math.floor((z + ZL) / (2 * ZL) * BINS); if (i >= 0 && i < BINS) counts[i]++; }
      const dens = counts.map(c => c / (S.z.length || 1) / (2 * ZL / BINS));
      const yTop = Math.min(1.2, Math.max(0.62, ...dens) * 1.05);
      const Bx = boxIn(P.b, -ZL, ZL, 0, yTop, 34, 22, 10, 34);
      axes(k, Bx, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2].filter(v => v <= yTop), fy: v => v.toFixed(1), xl: src.heavy ? "plain mean X̄ (there is no σ to divide by)" : "standardised mean (X̄ − μ)/(σ/√n)" });
      label(k, `${S.z.length} sample means, n = ${n} each`, Bx.left, Bx.top - 8, { size: 12, color: C.ink });
      histo(k, Bx, dens.map(d => Math.min(d, yTop)), alpha(C.accent, 0.7), -ZL, ZL);
      curve(k, Bx, phi, -ZL, ZL, C.ink, 2, { dash: [6, 4] });
      if (src.heavy) curve(k, Bx, src.pdf, -ZL, ZL, C.bad, 2.2, { n: 300, dash: [2, 4] });
      // distance from the bell: max |F_emp − Φ|
      const sorted = [...S.z].sort((a, b) => a - b); let ks = 0; sorted.forEach((z, i) => { ks = Math.max(ks, Math.abs((i + 1) / sorted.length - Phi(z)), Math.abs(i / sorted.length - Phi(z))); });
      out.innerHTML = `n = <b>${n}</b> draws averaged per sample · dashed: the standard normal · largest gap between the histogram's cumulative curve and the bell's: <b>${sorted.length > 50 ? fmt(ks, 3) : "—"}</b>` + (src.heavy ? ` · red dots: the standard Cauchy. The mean of n Cauchy draws is <b>again standard Cauchy</b>, so it never narrows` : "");
    }
    return {
      el: root,
      tick(dt) {
        stepTween(S, dt, show);
        if (S.playing && S.z.length < 6000) { const src = SRC[S.src], n = Math.round(S.n); for (let t = 0; t < 30; t++) { let s = 0; for (let i = 0; i < n; i++) s += src.draw(); S.z.push(src.heavy ? s / n : (s / n - src.mu) / (src.sd / Math.sqrt(n))); } }
        draw();
      },
    };
  });

  // ---------- C08 · the normal density: μ, σ and 68–95–99.7 ----------
  L.register("normal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 0, sigma: 1, a: -1, b: 1, tween: null };
    const show = knobs(root, S, 2);
    root.querySelectorAll("[data-k-band]").forEach(btn => btn.addEventListener("click", () => { const m = +btn.dataset.kBand; tweenTo(S, { a: S.mu - m * S.sigma, b: S.mu + m * S.sigma }); }));
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.8);
      const B = box(-6, 6, 0, 0.82, 40, 14, W - 54, H - 46);
      axes(k, B, { xs: [-6, -4, -2, 0, 2, 4, 6], ys: [0, 0.4, 0.8], fy: v => v.toFixed(1), xl: "x →", yl: "density" });
      const f = x => phi((x - S.mu) / S.sigma) / S.sigma;
      const a = Math.min(S.a, S.b), b = Math.max(S.a, S.b);
      k.fillStyle = alpha(C.accent, 0.25); k.beginPath(); k.moveTo(B.X(a), B.Y(0));
      for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200; k.lineTo(B.X(x), B.Y(Math.min(0.82, f(x)))); }
      k.lineTo(B.X(b), B.Y(0)); k.closePath(); k.fill();
      curve(k, B, x => Math.min(0.82, f(x)), -6, 6, C.data, 2.8, { n: 400 });
      for (const m of [-2, -1, 1, 2]) { const x = S.mu + m * S.sigma; if (x > -6 && x < 6) { k.strokeStyle = alpha(C.muted, 0.5); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(B.X(x), B.Y(0)); k.lineTo(B.X(x), B.Y(f(x))); k.stroke(); k.setLineDash([]); label(k, `${m > 0 ? "+" : "−"}${Math.abs(m)}σ`, B.X(x), B.Y(0) - 6, { align: "center", size: 10.5 }); } }
      const prob = Phi((b - S.mu) / S.sigma) - Phi((a - S.mu) / S.sigma);
      out.innerHTML = `μ = <b>${fmt(S.mu, 2)}</b>, σ = <b>${fmt(S.sigma, 2)}</b> · peak height 1/(σ√(2π)) = <b>${fmt(1 / (S.sigma * Math.sqrt(2 * Math.PI)), 3)}</b> · P(${fmt(a, 2)} ≤ X ≤ ${fmt(b, 2)}) = shaded area = <b>${fmt(prob, 4)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C09 · the likelihood of a coin's bias ----------
  L.register("likelihood", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { flips: "HHTHTHHH".split(""), p: 0.5, log: 0, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {
      H: () => { if (S.flips.length < 200) S.flips.push("H"); }, T: () => { if (S.flips.length < 200) S.flips.push("T"); },
      ten: () => { const r = rng(S.flips.length + 3); for (let i = 0; i < 10 && S.flips.length < 200; i++) S.flips.push(r() < 0.7 ? "H" : "T"); },
      clear: () => { S.flips = []; }, mle: () => { const n = S.flips.length; if (n) tweenTo(S, { p: S.flips.filter(f => f === "H").length / n }); },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.85);
      const n = S.flips.length, h = S.flips.filter(f => f === "H").length;
      const ll = p => h * Math.log(Math.max(p, 1e-300)) + (n - h) * Math.log(Math.max(1 - p, 1e-300));
      const phat = n ? h / n : 0.5, llMax = n ? ll(Math.min(Math.max(phat, 1e-9), 1 - 1e-9)) : 0;
      // the flips
      const per = Math.max(1, Math.floor((W - 60) / 14)), shown = S.flips.slice(-per * 2);
      shown.forEach((f, i) => { const x = 40 + (i % per) * 14, y = 18 + Math.floor(i / per) * 16; label(k, f, x, y, { color: f === "H" ? C.accent : C.data, size: 12, base: "middle" }); });
      const top = 52;
      let B;
      if (S.log) {
        const lo = Math.max(llMax - 25, -60);
        B = box(0, 1, lo, llMax + 1, 50, top, W - 64, H - top - 36);
        axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [Math.ceil(lo), Math.round(llMax)], fx: v => String(v), fy: v => String(v), xl: "p, the chance of heads →", yl: "log-likelihood  h·log p + (n−h)·log(1−p)" });
        curve(k, B, p => Math.max(lo, ll(p)), 0.001, 0.999, C.accent, 2.5, { n: 400 });
        dot(k, B.X(S.p), B.Y(Math.max(lo, ll(S.p))), 6.5, C.panel, C.ink, 2.5);
      } else {
        const Lf = p => Math.exp(ll(p) - llMax);
        B = box(0, 1, 0, 1.1, 50, top, W - 64, H - top - 36);
        axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], fx: v => String(v), fy: v => v.toFixed(1), xl: "p, the chance of heads →", yl: "likelihood, scaled so its peak is 1" });
        curve(k, B, Lf, 0, 1, C.accent, 2.5, { n: 400 });
        dot(k, B.X(S.p), B.Y(Lf(S.p)), 6.5, C.panel, C.ink, 2.5);
      }
      if (n) { k.setLineDash([4, 4]); k.strokeStyle = alpha(C.ink, 0.5); k.beginPath(); k.moveTo(B.X(phat), B.top); k.lineTo(B.X(phat), B.top + B.height); k.stroke(); k.setLineDash([]); label(k, `p̂ = h/n = ${fmt(phat, 3)}`, B.X(phat) + 6, B.top + 12, { size: 11.5, color: C.ink }); }
      out.innerHTML = `<b>${h}</b> heads in <b>${n}</b> flips · at p = <b>${fmt(S.p, 2)}</b>: P(these exact flips) = p^${h}(1−p)^${n - h} = <b>${Math.exp(ll(S.p)).toExponential(3)}</b>, log = <b>${fmt(ll(S.p), 3)}</b> · the peak is at p̂ = <b>${n ? fmt(phat, 3) : "—"}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C09 · fit a Gaussian by maximum likelihood ----------
  L.register("gaussfit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const xs = [1.2, 2.1, 2.4, 2.9, 3.3, 3.6, 4.4, 5.3];
    const S = { mu: 5, sigma: 0.6, tween: null };
    const show = knobs(root, S, 2);
    const n = xs.length, m = L.mean(xs), s2 = xs.reduce((a, x) => a + (x - m) ** 2, 0) / n;
    root.querySelector('[data-act="mle"]')?.addEventListener("click", () => tweenTo(S, { mu: m, sigma: Math.sqrt(s2) }));
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; const i = xs.findIndex(v => Math.abs(B.X(v) - x) < 10 && Math.abs(y - B.Y(0)) < 16); return i >= 0 ? i : null; },
      move: (i, x) => { xs[i] = Math.max(-0.5, Math.min(7.5, B.x0inv(x))); },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.44, 0.85);
      B = box(-0.5, 7.5, 0, 0.85, 40, 14, W - 54, H - 46); B.x0inv = px => -0.5 + (px - B.left) / B.width * 8;
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5, 6, 7], ys: [0, 0.4, 0.8], fy: v => v.toFixed(1), xl: "x →  (drag the data points)", yl: "density" });
      const f = x => phi((x - S.mu) / S.sigma) / S.sigma;
      curve(k, B, x => Math.min(0.85, f(x)), -0.5, 7.5, C.accent, 2.5, { n: 400 });
      let ll = 0;
      xs.forEach(x => { const d = f(x); ll += Math.log(Math.max(d, 1e-300)); k.strokeStyle = C.class1; k.lineWidth = 3; k.beginPath(); k.moveTo(B.X(x), B.Y(0)); k.lineTo(B.X(x), B.Y(Math.min(0.85, d))); k.stroke(); dot(k, B.X(x), B.Y(0), 5.5, C.data); });
      const mm = L.mean(xs), vv = xs.reduce((a, x) => a + (x - mm) ** 2, 0) / n;
      let best = 0; xs.forEach(x => { best += Math.log(phi((x - mm) / Math.sqrt(vv)) / Math.sqrt(vv)); });
      out.innerHTML = `green bars: the density at each point · log-likelihood Σ log f(xᵢ) = <b>${fmt(ll, 3)}</b> · best possible <b>${fmt(best, 3)}</b>, at μ = x̄ = <b>${fmt(mm, 3)}</b>, σ² = (1/n)Σ(xᵢ − x̄)² = <b>${fmt(vv, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C10 · a positive test: Bayes with 1000 people ----------
  L.register("testgrid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { prev: 1, sens: 90, spec: 95, tween: null };
    const show = knobs(root, S, 1);
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.95);
      const N = 1000, cols = W < 600 ? 25 : 50, rows = N / cols, cell = Math.min((W - 20) / cols, (H - 30) / rows), r = cell * 0.36;
      const nd = Math.round(N * S.prev / 100), tp = Math.round(nd * S.sens / 100), fp = Math.round((N - nd) * (1 - S.spec / 100));
      // order: sick & positive, sick & negative, healthy & positive, healthy & negative
      const kinds = [];
      for (let i = 0; i < tp; i++) kinds.push(0); for (let i = 0; i < nd - tp; i++) kinds.push(1);
      for (let i = 0; i < fp; i++) kinds.push(2); while (kinds.length < N) kinds.push(3);
      const ox = (W - cols * cell) / 2;
      kinds.forEach((t, i) => {
        const x = ox + (i % cols + 0.5) * cell, y = 6 + (Math.floor(i / cols) + 0.5) * cell;
        const fill = t === 0 ? C.bad : t === 1 ? alpha(C.bad, 0.3) : t === 2 ? C.data : alpha(C.muted, 0.22);
        dot(k, x, y, r, fill, t === 0 || t === 2 ? C.ink : null, 1);
      });
      const post = tp / Math.max(1, tp + fp);
      out.innerHTML = `<span class="kt" style="color:var(--bad)">●</span> sick, test positive: <b>${tp}</b> · <span class="kt data">●</span> healthy, test positive: <b>${fp}</b> · ringed dots are everyone who tests positive · P(sick | positive) = ${tp} / (${tp} + ${fp}) = <b>${fmt(100 * post, 1)}%</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C10 · prior × likelihood → posterior, for a coin ----------
  L.register("betaupdate", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 2, h: 0, t: 0, tween: null };
    const show = knobs(root, S, 1);
    const truth = 0.7, r = rng(9);
    wire(root, S, {
      flip: () => { r() < truth ? S.h++ : S.t++; },
      ten: () => { for (let i = 0; i < 10; i++) r() < truth ? S.h++ : S.t++; },
      reset: () => { S.h = 0; S.t = 0; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.85);
      const A = S.a + S.h, Bb = S.b + S.t, n = S.h + S.t;
      const prior = p => betaPdf(p, S.a, S.b), post = p => betaPdf(p, A, Bb);
      const lik = p => n ? betaPdf(p, S.h + 1, S.t + 1) : 1; // likelihood, normalised to area 1
      let top = 0; for (let i = 1; i < 200; i++) { const p = i / 200; top = Math.max(top, prior(p), post(p), lik(p)); }
      top = Math.min(top * 1.1, 14);
      const B = box(0, 1, 0, top, 40, 22, W - 54, H - 54);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, +(top / 2).toFixed(1), +top.toFixed(1)], fx: String, fy: v => fmt(v, 1), xl: "p, the chance of heads →", yl: "density" });
      curve(k, B, p => Math.min(top, prior(p)), 0.001, 0.999, alpha(C.data, 0.9), 2, { dash: [6, 4], n: 300 });
      if (n) curve(k, B, p => Math.min(top, lik(p)), 0.001, 0.999, alpha(C.class1, 0.9), 2, { dash: [2, 4], n: 300 });
      curve(k, B, p => Math.min(top, post(p)), 0.001, 0.999, C.accent, 3, { n: 300 });
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(B.X(truth), B.top); k.lineTo(B.X(truth), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "true p = 0.7", B.X(truth) + 5, B.top + 12, { size: 11 });
      const map = A > 1 && Bb > 1 ? (A - 1) / (A + Bb - 2) : NaN, mle = n ? S.h / n : NaN, pm = A / (A + Bb);
      out.innerHTML = `<span class="kt data">prior</span> Beta(${fmt(S.a, 1)}, ${fmt(S.b, 1)}) × <span class="kt good">likelihood</span> (${S.h} H, ${S.t} T) ∝ <span class="kt">posterior</span> Beta(${fmt(A, 1)}, ${fmt(Bb, 1)}) · MLE <b>${isFinite(mle) ? fmt(mle, 3) : "—"}</b> · MAP <b>${isFinite(map) ? fmt(map, 3) : "—"}</b> · posterior mean <b>${fmt(pm, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
