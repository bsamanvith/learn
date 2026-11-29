// Scenes for Unit 4 of the math course, "Chance" (lessons/C07 … C10). Scene names start with "ch-"
// because every scene file loads on every mathematics page and the registry is shared.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, axes, curve, dot, label, knobs, wire, stepTween, tweenTo, rng, gauss } = L;

  // ---------- shared maths ----------
  // erf, Abramowitz and Stegun 7.1.26 (absolute error below 1.5e-7).
  const erf = x => {
    const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
    return s * y;
  };
  const phi = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  // log Γ(z) by the Lanczos approximation (g = 7), accurate to about 15 digits for z > 0.
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = z => {
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z);
    z -= 1; let x = LG[0]; for (let i = 1; i < 9; i++) x += LG[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };
  const betaPdf = (p, a, b) => (p <= 0 || p >= 1) ? NaN : Math.exp((a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p) + lgamma(a + b) - lgamma(a) - lgamma(b));
  const vline = (k, B, x, color, dash = [4, 4], lw = 1.2) => { k.save(); k.setLineDash(dash); k.strokeStyle = color; k.lineWidth = lw; k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); k.restore(); };
  const fill = (k, B, f, x0, x1, color, n = 160) => {
    k.save(); k.beginPath(); k.rect(B.left, B.top - 2, B.width, B.height + 4); k.clip();
    k.beginPath(); k.moveTo(B.X(x0), B.Y(0));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; k.lineTo(B.X(x), B.Y(f(x))); }
    k.lineTo(B.X(x1), B.Y(0)); k.closePath(); k.fillStyle = color; k.fill(); k.restore();
  };

  // ---------- C07.1  A distribution is a set of weights; the mean is where it balances ----------
  L.register("ch-balance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const XS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
    const PRESET = {
      die: XS.map(x => x >= 1 && x <= 6 ? 1 : 0),
      coins: XS.map(x => choose(10, x) / 1024),
      skew: XS.map(x => 0.35 * 0.65 ** x),
      humps: XS.map(x => Math.exp(-((x - 1.5) ** 2) / 1.2) + Math.exp(-((x - 8) ** 2) / 1.2)),
    };
    const S = { w: [...PRESET.die], tween: null };
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
      const to = PRESET[b.dataset.preset]; const from = [...S.w]; S.anim = { from, to, t: 0 };
      root.querySelectorAll("[data-preset]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }));
    root.querySelector('[data-preset="die"]')?.setAttribute("aria-pressed", "true");
    let B = null, top = 1;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; const i = Math.round((x - B.left) / B.width * 11 - 0.5); return i >= 0 && i <= 10 && y > B.top - 20 && y < B.top + B.height + 6 ? i : null; },
      move: (i, x, y) => {
        const tot = S.w.reduce((a, b) => a + b, 0) || 1;
        const p = Math.max(0, Math.min(top, (B.top + B.height - y) / B.height * top));
        // set the probability of bar i to p by scaling the others (so the bars still sum to 1)
        const rest = tot - S.w[i], want = Math.min(p, 0.98);
        const nw = S.w.map((v, j) => j === i ? want : rest > 0 ? v / rest * (1 - want) : (1 - want) / 10);
        S.w = nw; S.anim = null;
        root.querySelectorAll("[data-preset]").forEach(x => x.setAttribute("aria-pressed", "false"));
      },
    });
    function draw(dt) {
      if (S.anim) { S.anim.t += L.reduced() ? 1e9 : dt; const f = L.ease(Math.min(1, S.anim.t / 600)); S.w = S.anim.from.map((v, i) => { const tf = S.anim.from.reduce((a, b) => a + b, 0), tt = S.anim.to.reduce((a, b) => a + b, 0); return L.lerp(v / tf, S.anim.to[i] / tt, f); }); if (f >= 1) S.anim = null; }
      const tot = S.w.reduce((a, b) => a + b, 0) || 1, p = S.w.map(v => v / tot);
      const m = p.reduce((s, v, i) => s + v * XS[i], 0), ex2 = p.reduce((s, v, i) => s + v * XS[i] ** 2, 0), va = ex2 - m * m, sd = Math.sqrt(Math.max(0, va));
      const { k, W, H } = shape(cv, 0.42, 0.85);
      top = Math.max(0.2, Math.ceil(Math.max(...p) * 10 + 0.5) / 10);
      B = box(-0.5, 10.5, 0, top, 44, 16, W - 60, H - 74);
      axes(k, B, { xs: XS, ys: [0, top / 2, top].map(v => +v.toFixed(2)), fy: v => v.toFixed(2), xl: "value x →", yl: "P(X = x)" });
      const bw = B.width / 11 * 0.7;
      p.forEach((v, i) => {
        const x = B.X(XS[i]), h = v / top * B.height;
        k.fillStyle = alpha(C.data, 0.8); k.fillRect(x - bw / 2, B.top + B.height - h, bw, h);
        if (v > 0.004 && W > 460) label(k, v.toFixed(2), x, B.top + B.height - h - 5, { align: "center", size: 10.5 });
      });
      // the fulcrum under the mean, and the ±1 sd bracket
      const fy = B.top + B.height + 2, fx = B.X(m);
      k.fillStyle = C.accent; k.beginPath(); k.moveTo(fx, fy); k.lineTo(fx - 11, fy + 18); k.lineTo(fx + 11, fy + 18); k.closePath(); k.fill();
      vline(k, B, m, alpha(C.accent, 0.9), [5, 4], 2);
      const yb = H - 14;
      k.strokeStyle = C.class1; k.lineWidth = 2.5; k.beginPath(); k.moveTo(B.X(m - sd), yb); k.lineTo(B.X(m + sd), yb); k.stroke();
      for (const s of [-1, 1]) { k.beginPath(); k.moveTo(B.X(m + s * sd), yb - 6); k.lineTo(B.X(m + s * sd), yb + 6); k.stroke(); }
      label(k, "mean ± 1 sd", B.X(m + sd) + 8, yb, { base: "middle", size: 11, color: C.class1 });
      out.innerHTML = `E[X] = <b>${fmt(m, 3)}</b> · E[X²] = <b>${fmt(ex2, 3)}</b> · Var X = E[X²] − (E X)² = <b>${fmt(va, 3)}</b> · sd = <b>${fmt(sd, 3)}</b> · drag any bar up or down`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- C07.2  Averages settle: running means of die rolls, inside the σ/√n funnel ----------
  L.register("ch-average", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 1000, RUNS = 6, MU = 3.5, SD = Math.sqrt(35 / 12);
    const S = { seed: 1, runs: [], n: 0, playing: false };
    const reset = () => {
      S.seed++; const r = rng(100 + S.seed);
      S.runs = Array.from({ length: RUNS }, () => { let s = 0; return Array.from({ length: N }, (_, i) => { s += 1 + Math.floor(r() * 6); return s / (i + 1); }); });
      S.n = L.reduced() ? N : 1; S.playing = !L.reduced();
    };
    reset();
    wire(root, S, { again: reset, all: () => { S.n = N; S.playing = false; } });
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.85);
      const B = box(0, N, 1, 6, 44, 14, W - 60, H - 50);
      axes(k, B, { xs: [0, 250, 500, 750, 1000], ys: [1, 2, 3, 3.5, 4, 5, 6], fy: v => String(v), xl: "number of rolls n →", yl: "average so far" });
      // the funnel 3.5 ± 2σ/√n
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      k.beginPath();
      for (let i = 1; i <= N; i++) k.lineTo(B.X(i), B.Y(MU + 2 * SD / Math.sqrt(i)));
      for (let i = N; i >= 1; i--) k.lineTo(B.X(i), B.Y(MU - 2 * SD / Math.sqrt(i)));
      k.closePath(); k.fillStyle = alpha(C.class1, 0.16); k.fill(); k.restore();
      curve(k, B, () => MU, 0, N, alpha(C.ink, 0.6), 1.2, { dash: [5, 4] });
      S.runs.forEach((run, j) => {
        const pts = run.slice(0, S.n).map((v, i) => [i + 1, v]);
        L.path(k, B, pts, j === 0 ? C.accent : alpha(C.data, 0.55), j === 0 ? 2.4 : 1.4);
      });
      label(k, "3.5 ± 2σ/√n", B.X(N * 0.62), B.Y(MU + 2 * SD / Math.sqrt(N * 0.62)) - 8, { size: 11, color: C.class1 });
      const v = S.runs[0][S.n - 1];
      out.innerHTML = `n = <b>${S.n}</b> · <span class="kt">orange run</span>: average <b>${fmt(v, 3)}</b>, off by <b>${fmt(Math.abs(v - MU), 3)}</b> · typical miss σ/√n = <b>${fmt(SD / Math.sqrt(S.n), 3)}</b>`;
    }
    return {
      el: root,
      tick(dt) { if (S.playing && S.n < N) { S.n = Math.min(N, S.n + Math.max(1, Math.round(dt / 16 * (1 + S.n / 60)))); } draw(); },
    };
  });

  // ---------- C08.1  The bell: move μ and σ, shade μ ± kσ ----------
  L.register("ch-bell", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 0, sigma: 1, kk: 1, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { std: () => tweenTo(S, { mu: 0, sigma: 1 }) });
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.8);
      const B = box(-6, 6, 0, 0.9, 44, 14, W - 60, H - 46);
      axes(k, B, { xs: [-6, -4, -2, 0, 2, 4, 6], ys: [0, 0.2, 0.4, 0.6, 0.8], fy: v => v.toFixed(1), xl: "x →", yl: "density" });
      const f = x => phi(x, S.mu, S.sigma);
      fill(k, B, f, S.mu - S.kk * S.sigma, S.mu + S.kk * S.sigma, alpha(C.accent, 0.25));
      curve(k, B, x => phi(x), -6, 6, alpha(C.muted, 0.7), 1.4, { dash: [4, 4] });
      curve(k, B, f, -6, 6, C.accent, 3, { n: 400 });
      vline(k, B, S.mu, alpha(C.ink, 0.6));
      const yb = B.Y(f(S.mu + S.sigma));
      k.strokeStyle = C.class1; k.lineWidth = 2.5; k.beginPath(); k.moveTo(B.X(S.mu), yb); k.lineTo(B.X(S.mu + S.sigma), yb); k.stroke();
      label(k, "σ", B.X(S.mu + S.sigma / 2), yb - 6, { align: "center", size: 13, color: C.class1, font: C.display });
      label(k, "dashed: the standard normal, μ = 0, σ = 1", B.left + B.width - 4, B.top + 4, { align: "right", base: "top", size: 11 });
      const P = erf(S.kk / Math.SQRT2);
      out.innerHTML = `μ = <b>${fmt(S.mu, 2)}</b> · σ = <b>${fmt(S.sigma, 2)}</b> · shaded μ ± ${fmt(S.kk, 2)}σ holds <b>${fmt(100 * P, 1)}%</b> of the probability, whatever μ and σ are · peak height 1/(σ√(2π)) = <b>${fmt(1 / (S.sigma * Math.sqrt(2 * Math.PI)), 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C08.2  The central limit theorem, as a histogram that fills in ----------
  L.register("ch-clt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(808);
    const BASE = {
      unif: { draw: () => r(), mu: 0.5, sd: Math.sqrt(1 / 12), name: "uniform on [0, 1]" },
      die: { draw: () => 1 + Math.floor(r() * 6), mu: 3.5, sd: Math.sqrt(35 / 12), name: "a die" },
      expo: { draw: () => -Math.log(1 - r()), mu: 1, sd: 1, name: "exponential (waiting times)" },
      rare: { draw: () => r() < 0.1 ? 1 : 0, mu: 0.1, sd: 0.3, name: "a coin with P(heads) = 0.1" },
      cauchy: { draw: () => Math.tan(Math.PI * (r() - 0.5)), mu: NaN, sd: NaN, name: "Cauchy (no variance)" },
    };
    const S = { base: "expo", n: 1, tween: null, zs: [], playing: !L.reduced(), acc: 0 };
    const reset = () => { S.zs = []; };
    const show = knobs(root, S, 0);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.n = Math.round(S.n); reset(); }));
    wire(root, S, { play: () => { S.playing = !S.playing; sync(); }, clear: reset }, reset);
    const pb = root.querySelector('[data-act="play"]'); const sync = () => { if (pb) pb.textContent = S.playing ? "Pause" : "Run"; }; sync();
    const one = () => {
      const b = BASE[S.base]; let s = 0; for (let i = 0; i < S.n; i++) s += b.draw();
      return S.base === "cauchy" ? s / S.n : (s - S.n * b.mu) / (b.sd * Math.sqrt(S.n));
    };
    const BINS = 48, LIM = 4;
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.85);
      const B = box(-LIM, LIM, 0, 0.75, 44, 14, W - 60, H - 46);
      const cauchy = S.base === "cauchy";
      axes(k, B, { xs: [-4, -3, -2, -1, 0, 1, 2, 3, 4], ys: [0, 0.25, 0.5, 0.75], fy: v => v.toFixed(2), xl: cauchy ? "average of the n draws →" : "standardised sum (Sₙ − nμ)/(σ√n) →", yl: "density" });
      const counts = new Array(BINS).fill(0), bw = 2 * LIM / BINS;
      let inside = 0;
      for (const z of S.zs) { const i = Math.floor((z + LIM) / bw); if (i >= 0 && i < BINS) counts[i]++; if (Math.abs(z) <= 1) inside++; }
      const N = S.zs.length || 1;
      k.fillStyle = alpha(C.data, 0.7);
      counts.forEach((c, i) => { const h = Math.min(0.75, c / (N * bw)); const x0 = B.X(-LIM + i * bw); k.fillRect(x0 + 0.5, B.Y(h), B.width / BINS - 1, B.Y(0) - B.Y(h)); });
      curve(k, B, x => phi(x), -LIM, LIM, C.accent, 2.6, { n: 300 });
      if (cauchy) curve(k, B, x => 1 / (Math.PI * (1 + x * x)), -LIM, LIM, C.bad, 2.2, { n: 300, dash: [6, 4] });
      label(k, cauchy ? "orange: N(0, 1) · red dashes: standard Cauchy" : "orange: N(0, 1)", B.left + B.width - 4, B.top + 4, { align: "right", base: "top", size: 11.5, color: C.ink });
      out.innerHTML = `${BASE[S.base].name}, n = <b>${S.n}</b> per sum · <b>${S.zs.length}</b> sums · within ±1: <b>${fmt(100 * inside / N, 1)}%</b> (bell: 68.3%)` + (cauchy ? " · the average of n Cauchy draws is <b>again standard Cauchy</b>: it never narrows" : "");
    }
    return {
      el: root,
      tick(dt) {
        if (S.playing && S.zs.length < 30000) { S.acc += dt; while (S.acc > 16) { S.acc -= 16; for (let i = 0; i < 40; i++) S.zs.push(one()); } }
        if (!S.playing && !S.zs.length && L.reduced()) for (let i = 0; i < 6000; i++) S.zs.push(one());
        stepTween(S, dt, show); draw();
      },
    };
  });

  // ---------- C09.1  The likelihood of a coin's bias, and its curvature ----------
  L.register("ch-like", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { heads: 7, n: 10, p: 0.5, view: "lik", tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, { best: () => tweenTo(S, { p: Math.min(0.999, Math.max(0.001, S.heads / S.n)) }) });
    let B = null;
    L.drag(cv, { hit: (x, y) => B && x > B.left - 8 && x < B.left + B.width + 8 ? "p" : null, move: (_, x) => { S.p = Math.max(0.001, Math.min(0.999, (x - B.left) / B.width)); S.tween = null; } });
    const logL = p => S.heads * Math.log(p) + (S.n - S.heads) * Math.log(1 - p);
    function draw() {
      S.n = Math.round(S.n); S.heads = Math.round(S.heads);
      if (S.heads > S.n) { S.heads = S.n; show(); }
      const { k, W, H } = shape(cv, 0.42, 0.85);
      const ph = S.heads / S.n, lmax = logL(Math.min(0.999999, Math.max(1e-6, ph))) || 0;
      const se = Math.sqrt(Math.max(ph * (1 - ph), 1e-9) / S.n);
      const lik = S.view === "lik";
      B = box(0, 1, lik ? 0 : -8, lik ? 1.08 : 0.5, 46, 14, W - 62, H - 46);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: lik ? [0, 0.5, 1] : [-8, -6, -4, -2, 0], fx: v => v.toFixed(2), fy: v => lik ? v.toFixed(1) : String(v), xl: "p, the chance of heads →", yl: lik ? "L(p) / L(p̂)" : "log L(p) − log L(p̂)" });
      if (lik) curve(k, B, p => Math.exp(logL(p) - lmax), 0.0005, 0.9995, C.accent, 3, { n: 500 });
      else {
        curve(k, B, p => logL(p) - lmax, 0.0005, 0.9995, C.accent, 3, { n: 500 });
        if (ph > 0 && ph < 1) curve(k, B, p => -((p - ph) ** 2) / (2 * se * se), 0, 1, C.class1, 2, { n: 300, dash: [6, 4] });
        curve(k, B, () => -2, 0, 1, alpha(C.muted, 0.8), 1, { dash: [2, 4] });
        label(k, "−2: the 95% line", B.left + 4, B.Y(-2) - 6, { size: 11 });
      }
      vline(k, B, ph, alpha(C.ink, 0.6));
      label(k, "p̂ = k/n", B.X(ph) + (ph > 0.8 ? -6 : 6), B.top + 12, { align: ph > 0.8 ? "right" : "left", size: 11.5, color: C.ink });
      const yv = lik ? Math.exp(logL(S.p) - lmax) : Math.max(-8, logL(S.p) - lmax);
      vline(k, B, S.p, alpha(C.data, 0.7), [2, 3]);
      dot(k, B.X(S.p), B.Y(yv), 7, C.data, C.panel, 2);
      if (!lik && W > 480) label(k, "green dashes: the parabola −(p − p̂)²/(2·se²)", B.left + B.width - 4, B.top + B.height - 10, { align: "right", size: 11, color: C.class1 });
      out.innerHTML = `${S.heads} heads in ${S.n} tosses · at p = <b>${fmt(S.p, 3)}</b> the data are <b>${fmt(Math.exp(logL(S.p) - lmax), 4)}</b>× as likely as at the best p̂ = <b>${fmt(ph, 3)}</b> · standard error √(p̂(1−p̂)/n) = <b>${fmt(se, 3)}</b> · drag the blue dot`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C09.2  Fit a bell to data by maximum likelihood ----------
  L.register("ch-gaussfit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(91), xs = Array.from({ length: 8 }, () => 1.3 + 1.1 * gauss(r));
    const S = { mu: -1.5, sigma: 0.6, tween: null };
    const show = knobs(root, S, 2);
    const mle = () => { const m = L.mean(xs); return { mu: m, sigma: Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length) }; };
    wire(root, S, { fit: () => tweenTo(S, mle()) });
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 16; xs.forEach((v, i) => { const d = Math.hypot(x - B.X(v), y - (B.top + B.height)); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x) => { xs[i] = Math.max(-3.9, Math.min(5.9, -4 + (x - B.left) / B.width * 10)); },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.85);
      B = box(-4, 6, 0, 0.8, 44, 14, W - 60, H - 46);
      axes(k, B, { xs: [-4, -2, 0, 2, 4, 6], ys: [0, 0.2, 0.4, 0.6, 0.8], fy: v => v.toFixed(1), xl: "x →", yl: "density f(x | μ, σ)" });
      const f = x => phi(x, S.mu, S.sigma);
      curve(k, B, f, -4, 6, C.accent, 3, { n: 400 });
      let ll = 0;
      xs.forEach(x => {
        const h = f(x); ll += Math.log(h);
        k.strokeStyle = alpha(C.class1, 0.9); k.lineWidth = 2.5; k.beginPath(); k.moveTo(B.X(x), B.Y(0)); k.lineTo(B.X(x), B.Y(Math.min(0.8, h))); k.stroke();
        dot(k, B.X(x), B.Y(0), 6, C.data, C.panel, 1.5);
      });
      const best = mle();
      const llBest = xs.reduce((s, x) => s + Math.log(phi(x, best.mu, best.sigma)), 0);
      out.innerHTML = `log-likelihood Σ log f(xᵢ) = <b>${fmt(ll, 2)}</b> · the best possible is <b>${fmt(llBest, 2)}</b>, at μ̂ = x̄ = <b>${fmt(best.mu, 2)}</b>, σ̂ = <b>${fmt(best.sigma, 2)}</b> · green sticks: each point's density · drag the blue points`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C10.1  A positive test, in a crowd of 1000 ----------
  L.register("ch-test", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { prev: 0.01, sens: 0.9, fpr: 0.09, onlyPos: false, tween: null };
    const show = knobs(root, S, 3);
    wire(root, S, { pos: () => { S.onlyPos = !S.onlyPos; const b = root.querySelector('[data-act="pos"]'); if (b) b.setAttribute("aria-pressed", String(S.onlyPos)); } });
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 1.75);
      const sick = Math.round(1000 * S.prev), tp = Math.round(sick * S.sens), healthy = 1000 - sick, fp = Math.round(healthy * S.fpr);
      const cols = W < 600 ? 25 : 50, rows = 1000 / cols;
      const cell = Math.min((W - 20) / cols, (H - (W >= 600 ? 40 : 72)) / rows), x0 = (W - cell * cols) / 2, y0 = 8;
      for (let i = 0; i < 1000; i++) {
        const c = i % cols, rw = Math.floor(i / cols), cx = x0 + (c + 0.5) * cell, cy = y0 + (rw + 0.5) * cell, rad = cell * 0.36;
        const isSick = i < sick, pos = isSick ? i < tp : i - sick < fp;
        if (S.onlyPos && !pos) { dot(k, cx, cy, rad * 0.5, alpha(C.line, 0.5)); continue; }
        if (isSick) dot(k, cx, cy, rad, pos ? C.bad : null, C.bad, 1.5);
        else dot(k, cx, cy, rad, pos ? C.data : alpha(C.line, 0.9));
      }
      // legend: one row on a wide screen, one item per line on a phone
      const items = [[C.bad, null, `sick, test + (${tp})`], [null, C.bad, `sick, test − (${sick - tp})`], [C.data, null, `healthy, test + (${fp})`]];
      const wide = W >= 600;
      items.forEach(([f, s, t], i) => {
        const lx = wide ? x0 + 6 + i * 175 : x0 + 6, ly = y0 + rows * cell + 18 + (wide ? 0 : i * 18);
        dot(k, lx, ly - 4, 5, f, s, 1.5); label(k, t, lx + 10, ly, { size: 11.5, color: C.ink });
      });
      const exact = S.prev * S.sens / (S.prev * S.sens + (1 - S.prev) * S.fpr);
      out.innerHTML = `Of the <b>${tp + fp}</b> people who test positive, <b>${tp}</b> are sick · P(sick | +) = ${tp} / ${tp + fp} ≈ <b>${fmt(100 * exact, 1)}%</b> · prevalence ${fmt(100 * S.prev, 1)}%, sensitivity ${fmt(100 * S.sens, 0)}%, false-positive rate ${fmt(100 * S.fpr, 1)}%`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C10.2  Prior × likelihood = posterior, for a coin (the Beta family) ----------
  L.register("ch-beta", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 2, heads: 7, n: 10, tween: null };
    const show = knobs(root, S, 1);
    root.querySelectorAll("[data-prior]").forEach(btn => btn.addEventListener("click", () => {
      const [a, b] = btn.dataset.prior.split(",").map(Number); tweenTo(S, { a, b });
    }));
    function draw() {
      S.n = Math.round(S.n); S.heads = Math.round(S.heads); if (S.heads > S.n) { S.heads = S.n; show(); }
      const { k, W, H } = shape(cv, 0.42, 0.85);
      const A = S.a + S.heads, Bb = S.b + S.n - S.heads;
      const prior = p => betaPdf(p, S.a, S.b), like = p => betaPdf(p, S.heads + 1, S.n - S.heads + 1), post = p => betaPdf(p, A, Bb);
      let mx = 0; for (let i = 1; i < 200; i++) { const p = i / 200; mx = Math.max(mx, post(p), like(p), Math.min(prior(p), 8)); }
      const top = Math.min(16, Math.ceil(mx * 1.15));
      const B = box(0, 1, 0, top, 44, 14, W - 60, H - 46);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, top / 2, top].map(v => +v.toFixed(1)), fx: v => v.toFixed(2), xl: "p, the chance of heads →", yl: "density" });
      fill(k, B, post, 0.001, 0.999, alpha(C.accent, 0.18), 300);
      curve(k, B, prior, 0.001, 0.999, C.data, 2.2, { n: 400, dash: [7, 5] });
      curve(k, B, like, 0.001, 0.999, C.class1, 2.2, { n: 400, dash: [2, 4] });
      curve(k, B, post, 0.001, 0.999, C.accent, 3, { n: 400 });
      const mle = S.heads / S.n, mean = A / (A + Bb);
      const map = A > 1 && Bb > 1 ? (A - 1) / (A + Bb - 2) : A <= 1 && Bb > 1 ? 0 : Bb <= 1 && A > 1 ? 1 : NaN;
      vline(k, B, mle, alpha(C.class1, 0.9));
      if (isFinite(map)) vline(k, B, map, alpha(C.accent, 0.9), [6, 3], 1.8);
      if (W > 480) {
        label(k, "blue dashes: prior · green dots: likelihood · orange: posterior", B.left + B.width - 4, B.top + 4, { align: "right", base: "top", size: 11, color: C.ink });
      }
      const sd = Math.sqrt(A * Bb / ((A + Bb) ** 2 * (A + Bb + 1)));
      out.innerHTML = `prior Beta(${fmt(S.a, 1)}, ${fmt(S.b, 1)}) + ${S.heads} heads, ${S.n - S.heads} tails ⟶ posterior Beta(<b>${fmt(A, 1)}</b>, <b>${fmt(Bb, 1)}</b>) · MLE <b>${fmt(mle, 3)}</b> · MAP <b>${fmt(map, 3)}</b> · posterior mean <b>${fmt(mean, 3)}</b> ± <b>${fmt(sd, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
