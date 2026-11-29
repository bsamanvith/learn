// Live figures for the tours of the generative-model and LLM chapters (VAEs, diffusion, scores and
// guidance, language modelling, pretraining). Each one registers with learn.js and is used as
// <figure class="plate" data-scene="name"> in a tour.html or text.html. Every number a figure shows
// is computed exactly from a model small enough to solve, so the figure can't drift from the math.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween, tweenTo, reduced } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const npdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
  const LOG2PI = Math.log(2 * Math.PI);
  // Fill the area under f on [x0, x1] inside B.
  function area(k, B, f, x0, x1, color, n = 240) {
    k.save(); k.beginPath(); k.rect(B.left, B.top - 2, B.width, B.height + 4); k.clip();
    k.beginPath(); k.moveTo(B.X(x0), B.Y(0));
    for (let s = 0; s <= n; s++) { const x = x0 + (x1 - x0) * s / n; k.lineTo(B.X(x), B.Y(f(x))); }
    k.lineTo(B.X(x1), B.Y(0)); k.closePath(); k.fillStyle = color; k.fill(); k.restore();
  }
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 18, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 24, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 24 + k.measureText(text).width + 16;
    }
  }

  // ---------- VAE · the ELBO gap in a model where everything is exact ----------
  // z ~ N(0,1), x | z ~ N(z, 1): p(x) = N(0, 2) and p(z | x) = N(x/2, 1/2). The encoder is q = N(m, v).
  L.register("elbo-gap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 1.5, m: -0.5, v: 1.2, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { fit: () => tweenTo(S, { m: S.x / 2, v: 0.5 }, 900) });
    function parts() {
      const { x, m, v } = S;
      const logp = -0.5 * Math.log(2 * Math.PI * 2) - x * x / 4;
      const recon = -0.5 * LOG2PI - 0.5 * ((x - m) ** 2 + v);
      const klPrior = 0.5 * (m * m + v - 1 - Math.log(v));
      const elbo = recon - klPrior;
      const gap = 0.5 * (v / 0.5 + (m - x / 2) ** 2 / 0.5 - 1 - Math.log(v / 0.5));
      return { logp, recon, klPrior, elbo, gap };
    }
    function draw() {
      const P = panes(cv, { frac: 0.62, wide: 0.44, narrow: 1.15 }), { k } = P;
      const A = boxIn(P.a, -4, 4, 0, 0.95, 30, 22, 10, 34);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [0, 0.4, 0.8], fy: v => v.toFixed(1), xl: "latent z", yl: "density" });
      area(k, A, z => npdf(z, S.m, S.v), -4, 4, alpha(C.accent, 0.18));
      curve(k, A, z => npdf(z, 0, 1), -4, 4, alpha(C.muted, 0.8), 1.6, { dash: [5, 4] });
      curve(k, A, z => npdf(z, S.x / 2, 0.5), -4, 4, C.data, 2.4);
      curve(k, A, z => npdf(z, S.m, S.v), -4, 4, C.accent, 2.6);
      legend(k, [["prior p(z)", alpha(C.muted, 0.8), [5, 4]], ["true posterior p(z|x)", C.data], ["encoder q(z|x)", C.accent]], A.left + 4, P.a.y + 8);
      const p = parts();
      const lo = Math.min(-8, Math.floor(p.elbo) - 0.5);
      const Bx = boxIn(P.b, 0, 3, Math.max(lo, -14), 0, 44, 22, 10, 34);
      axes(k, Bx, { ys: [0, -2, -4, -6, -8, -10, -12].filter(y => y >= Math.max(lo, -14)), fy: v => v.toFixed(0) });
      label(k, "nats", Bx.left - 30, P.b.y + 8, { size: 11, base: "middle" });
      const bar = (i, val, color, text) => {
        const x0 = Bx.X(i + 0.18), x1 = Bx.X(i + 0.82), y = Bx.Y(Math.max(val, Math.max(lo, -14)));
        k.fillStyle = color; k.fillRect(x0, Bx.Y(0), x1 - x0, y - Bx.Y(0));
        label(k, text, (x0 + x1) / 2, Bx.top + Bx.height + 15, { align: "center", size: 11 });
      };
      bar(0, p.logp, alpha(C.data, 0.75), "log p(x)");
      bar(1, p.elbo, alpha(C.accent, 0.8), "ELBO");
      // the gap, stacked under log p(x) on the third column
      const x0 = Bx.X(2.18), x1 = Bx.X(2.82);
      k.fillStyle = alpha(C.bad, 0.7); k.fillRect(x0, Bx.Y(p.logp), x1 - x0, Bx.Y(Math.max(p.elbo, Math.max(lo, -14))) - Bx.Y(p.logp));
      k.strokeStyle = alpha(C.data, 0.9); k.setLineDash([4, 3]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(p.logp)); k.lineTo(Bx.left + Bx.width, Bx.Y(p.logp)); k.stroke(); k.setLineDash([]);
      label(k, "gap", (x0 + x1) / 2, Bx.top + Bx.height + 15, { align: "center", size: 11 });
      out.innerHTML = `log p(x) <b>${fmt(p.logp, 3)}</b> = ELBO <b>${fmt(p.elbo, 3)}</b> + gap <b>${fmt(p.gap, 3)}</b> · ELBO = reconstruction <b>${fmt(p.recon, 3)}</b> − KL(q‖prior) <b>${fmt(p.klPrior, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- VAE · two gradient estimators for d/dmu E[z^2], z ~ N(mu, 1) ----------
  L.register("reparam", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 1.5, tween: null };
    let r = rng(7), sf = [], rp = [];
    const reset = () => { r = rng(7 + Math.round(S.mu * 100)); sf = []; rp = []; };
    const show = knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { more: () => { r = rng((Math.random() * 1e9) | 0); sf = []; rp = []; } });
    const stats = a => { const n = a.length, m = a.reduce((s, v) => s + v, 0) / n; return [m, Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, n - 1))]; };
    function hist(k, B, vals, color, lo, hi, bins, peak) {
      const w = (hi - lo) / bins, h = new Array(bins).fill(0);
      vals.forEach(v => { const i = Math.floor((v - lo) / w); if (i >= 0 && i < bins) h[i]++; });
      h.forEach((c, i) => { const y = c / (vals.length * w) / peak; k.fillStyle = color; k.fillRect(B.X(lo + i * w) + 0.5, B.Y(y), B.X(lo + (i + 1) * w) - B.X(lo + i * w) - 1, B.Y(0) - B.Y(y)); });
    }
    function draw() {
      if (sf.length < 3000) for (let i = 0; i < (reduced() ? 3000 : 40); i++) {
        const e = gauss(r), z = S.mu + e; sf.push(z * z * e); rp.push(2 * (S.mu + e));
      }
      const { k, W, H } = shape(cv, 0.42, 0.78);
      const lo = -25, hi = 35, B = box(lo, hi, 0, 1.05, 30, 30, W - 44, H - 64);
      axes(k, B, { xs: [-20, -10, 0, 10, 20, 30], xl: "gradient estimate", yl: "" });
      const pk = Math.max(...[rp, sf].map(a => { const h = new Array(120).fill(0); a.forEach(v => { const i = Math.floor((v - lo) / 0.5); if (i >= 0 && i < 120) h[i]++; }); return Math.max(...h) / (a.length * 0.5); }));
      hist(k, B, rp, alpha(C.data, 0.55), lo, hi, 120, pk);
      hist(k, B, sf, alpha(C.accent, 0.55), lo, hi, 120, pk);
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.setLineDash([5, 4]);
      k.beginPath(); k.moveTo(B.X(2 * S.mu), B.top); k.lineTo(B.X(2 * S.mu), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, `true gradient 2μ = ${fmt(2 * S.mu, 2)}`, B.X(2 * S.mu) + 6, B.top + 24, { color: C.ink, size: 11 });
      legend(k, [["reparameterised 2(μ+ε)", alpha(C.data, 0.9)], ["score function z²(z−μ)", alpha(C.accent, 0.9)]], B.left + 4, 8);
      const [m1, s1] = stats(sf), [m2, s2] = stats(rp), th = Math.sqrt(S.mu ** 4 + 14 * S.mu ** 2 + 15);
      out.innerHTML = `${sf.length} draws · score function: mean <b>${fmt(m1, 2)}</b>, sd <b>${fmt(s1, 2)}</b> (theory ${fmt(th, 2)}) · reparameterised: mean <b>${fmt(m2, 2)}</b>, sd <b>${fmt(s2, 2)}</b> (theory 2) · same accuracy needs <b>${fmt((th / 2) ** 2, 1)}×</b> more score-function samples`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Diffusion · schedules ----------
  function schedule(kind, T = 1000) {
    const ab = new Array(T + 1); ab[0] = 1;
    if (kind === "cosine") {
      const f = t => Math.cos(((t / T + 0.008) / 1.008) * Math.PI / 2) ** 2;
      for (let t = 1; t <= T; t++) ab[t] = Math.max(1e-6, f(t) / f(0));
    } else {
      for (let t = 1; t <= T; t++) ab[t] = ab[t - 1] * (1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / (T - 1)));
    }
    return ab;
  }
  const SCHED = { linear: schedule("linear"), cosine: schedule("cosine") };
  // A 1-D data distribution: three narrow bumps.
  const MIX = [[-1.5, 0.3], [0.3, 0.5], [1.4, 0.2]], MIXV = 0.08 ** 2;

  L.register("forward-1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 0, sched: "linear", tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, { play: () => { S.t = 0; tweenTo(S, { t: 1000 }, 5000); } });
    function draw() {
      const ab = SCHED[S.sched][Math.round(S.t)], a = Math.sqrt(ab), v = ab * MIXV + 1 - ab;
      const q = x => MIX.reduce((s, [m, w]) => s + w * npdf(x, a * m, v), 0);
      const P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.1 }), { k } = P;
      const peak = Math.max(0.45, q(a * 0.3) * 1.08, q(-1.5 * a) * 1.08);
      const A = boxIn(P.a, -3.5, 3.5, 0, Math.min(peak, 2.6), 30, 22, 10, 34);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], xl: "x_t", yl: "" });
      area(k, A, q, -3.5, 3.5, alpha(C.accent, 0.2), 500);
      curve(k, A, q, -3.5, 3.5, C.accent, 2.4, { n: 500 });
      curve(k, A, x => npdf(x, 0, 1), -3.5, 3.5, alpha(C.muted, 0.9), 1.5, { dash: [5, 4] });
      legend(k, [["q_t(x): the noised data", C.accent], ["N(0, 1)", alpha(C.muted, 0.9), [5, 4]]], A.left + 4, P.a.y + 8);
      const Bx = boxIn(P.b, 0, 1000, 0, 1.02, 34, 22, 10, 34);
      axes(k, Bx, { xs: [0, 250, 500, 750, 1000], ys: [0, 0.5, 1], fy: v => v.toFixed(1), xl: "step t", yl: "" });
      const sc = SCHED[S.sched];
      curve(k, Bx, t => Math.sqrt(sc[Math.round(t)]), 0, 1000, C.data, 2.2, { n: 400 });
      curve(k, Bx, t => Math.sqrt(1 - sc[Math.round(t)]), 0, 1000, C.accent, 2.2, { n: 400 });
      const other = SCHED[S.sched === "linear" ? "cosine" : "linear"];
      curve(k, Bx, t => Math.sqrt(other[Math.round(t)]), 0, 1000, alpha(C.data, 0.3), 1.2, { n: 400, dash: [3, 3] });
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(Bx.X(S.t), Bx.top); k.lineTo(Bx.X(S.t), Bx.top + Bx.height); k.stroke();
      legend(k, [["√ᾱ_t signal", C.data], ["√(1−ᾱ_t) noise", C.accent]], Bx.left + 4, P.b.y + 8);
      const snr = ab / (1 - ab);
      out.innerHTML = `t = <b>${Math.round(S.t)}</b> · x_t = <b>${fmt(a, 3)}</b>·x₀ + <b>${fmt(Math.sqrt(1 - ab), 3)}</b>·ε · signal-to-noise ᾱ/(1−ᾱ) = <b>${S.t < 1 ? "∞" : snr >= 100 ? fmt(snr, 0) : fmt(snr, 3)}</b> · the faint dashed curve is the other schedule`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Diffusion · the optimal denoiser E[x0 | x_t] for five data points ----------
  L.register("tweedie-1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const DATA = [-1.6, -0.7, 0.1, 0.9, 1.7];
    const S = { t: 300, tween: null };
    const show = knobs(root, S, 0);
    const sc = SCHED.linear;
    function post(x, ab) {
      const a = Math.sqrt(ab), v = 1 - ab, lw = DATA.map(d => -((x - a * d) ** 2) / (2 * v)), m = Math.max(...lw);
      const w = lw.map(l => Math.exp(l - m)), z = w.reduce((s, u) => s + u, 0);
      const mean = DATA.reduce((s, d, i) => s + w[i] * d, 0) / z, m2 = DATA.reduce((s, d, i) => s + w[i] * d * d, 0) / z;
      return [mean, Math.max(0, m2 - mean * mean)];
    }
    function draw() {
      const ab = sc[Math.max(1, Math.round(S.t))], a = Math.sqrt(ab), v = 1 - ab;
      const q = x => DATA.reduce((s, d) => s + npdf(x, a * d, v), 0) / DATA.length;
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.15 }), { k } = P;
      const A = boxIn(P.a, -3, 3, 0, Math.min(3, Math.max(0.5, q(a * 0.1) * 1.15, q(a * 1.7) * 1.15)), 30, 22, 10, 34);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], xl: "noisy x_t", yl: "" });
      area(k, A, q, -3, 3, alpha(C.accent, 0.18), 500); curve(k, A, q, -3, 3, C.accent, 2.2, { n: 500 });
      DATA.forEach(d => dot(k, A.X(d), A.Y(0) - 1, 4, C.data, null));
      legend(k, [["q_t(x_t)", C.accent]], A.left + 4, P.a.y + 8);
      label(k, "● data points x₀", A.left + 110, P.a.y + 8, { size: 11, base: "middle", color: C.data });
      const Bx = boxIn(P.b, -3, 3, -2.2, 2.2, 34, 22, 10, 34);
      axes(k, Bx, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-2, -1, 0, 1, 2], xl: "noisy x_t", yl: "E[x₀ | x_t]" });
      DATA.forEach(d => { k.strokeStyle = alpha(C.data, 0.35); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(d)); k.lineTo(Bx.left + Bx.width, Bx.Y(d)); k.stroke(); k.setLineDash([]); });
      curve(k, Bx, x => x / a, -3, 3, alpha(C.muted, 0.7), 1.4, { dash: [5, 4] });
      curve(k, Bx, x => post(x, ab)[0], -3, 3, C.accent, 2.6, { n: 400 });
      // the loss floor: E[Var(eps | x_t)] = ab / (1 - ab) * E[Var(x0 | x_t)]
      let floor = 0; const n = 600;
      for (let i = 0; i <= n; i++) { const x = -4 + 8 * i / n; floor += q(x) * post(x, ab)[1] * (8 / n); }
      floor *= ab / v;
      out.innerHTML = `t = <b>${Math.round(S.t)}</b> · ᾱ_t = <b>${fmt(ab, 4)}</b> · the orange curve is the best possible denoiser; the dashed line x_t/√ᾱ_t ignores the data · best achievable noise-prediction loss at this t: <b>${fmt(floor, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Scores · Langevin on a lopsided mixture, plain and annealed ----------
  L.register("langevin-1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const W8 = [0.8, 0.2], MU = [-2, 2], V0 = 0.25, N = 600, STEPS = 2000;
    const score = (x, s2) => { const v = V0 + s2, a = W8[0] * npdf(x, MU[0], v), b = W8[1] * npdf(x, MU[1], v); return (a * (MU[0] - x) + b * (MU[1] - x)) / (v * (a + b)); };
    const S = { mode: "uniform", tween: null };
    let xs, k0, r;
    const LEVELS = Array.from({ length: 10 }, (_, i) => 3 * Math.pow(0.05 / 3, i / 9) ** 1);
    function reset() {
      r = rng(3); k0 = 0;
      xs = Array.from({ length: N }, () => S.mode === "left" ? -2 + 0.5 * gauss(r) : -6 + 12 * r());
    }
    wire(root, S, { restart: reset }, reset);
    reset();
    function step() {
      if (k0 >= STEPS) return;
      let s2 = 0, eta = 0.005;
      if (S.mode === "annealed") { const lev = Math.min(9, Math.floor(k0 / (STEPS / 10))); s2 = LEVELS[lev] ** 2; eta = 0.02 * (V0 + s2); }
      xs = xs.map(x => x + eta * score(x, s2) + Math.sqrt(2 * eta) * gauss(r));
      k0++;
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.75), B = box(-6, 6, 0, 0.75, 30, 26, W - 44, H - 64);
      axes(k, B, { xs: [-6, -4, -2, 0, 2, 4, 6], xl: "x" });
      const bins = 60, w = 12 / bins, h = new Array(bins).fill(0);
      xs.forEach(x => { const i = Math.floor((x + 6) / w); if (i >= 0 && i < bins) h[i]++; });
      h.forEach((c, i) => { const y = c / (N * w); k.fillStyle = alpha(C.accent, 0.5); k.fillRect(B.X(-6 + i * w) + 0.5, B.Y(Math.min(y, 0.75)), B.X(-6 + (i + 1) * w) - B.X(-6 + i * w) - 1, B.Y(0) - B.Y(Math.min(y, 0.75))); });
      curve(k, B, x => W8[0] * npdf(x, MU[0], V0) + W8[1] * npdf(x, MU[1], V0), -6, 6, C.data, 2.2, { n: 400 });
      let s2 = 0;
      if (S.mode === "annealed" && k0 < STEPS) { s2 = LEVELS[Math.min(9, Math.floor(k0 / (STEPS / 10)))] ** 2; curve(k, B, x => W8[0] * npdf(x, MU[0], V0 + s2) + W8[1] * npdf(x, MU[1], V0 + s2), -6, 6, alpha(C.ink, 0.6), 1.4, { n: 300, dash: [5, 4] }); }
      legend(k, [["target p(x)", C.data], ["samples", alpha(C.accent, 0.8)], ...(s2 ? [["smoothed p (current level)", alpha(C.ink, 0.6), [5, 4]]] : [])], B.left + 4, 10);
      const right = xs.filter(x => x > 0).length / N;
      out.innerHTML = `step <b>${k0}</b> of ${STEPS}${S.mode === "annealed" ? ` · noise level σ = <b>${fmt(Math.sqrt(s2), 2)}</b>` : ""} · fraction in the right-hand mode <b>${fmt(right, 3)}</b> (true 0.200)`;
    }
    return { el: root, tick(dt) { if (dt > 0) for (let i = 0; i < (reduced() ? STEPS : 12); i++) step(); draw(); } };
  });

  // ---------- Guidance · what classifier-free guidance does to a class's distribution ----------
  // Two classes: q(x | y=0) = N(1, 1), q(x | y=1) = N(-1, 1), equally likely. Guided density at weight w:
  // proportional to q(x | y=0)^(1+w) q(x)^(-w).
  L.register("cfg-1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { w: 0, tween: null };
    const show = knobs(root, S, 1);
    const c0 = x => npdf(x, 1, 1), c1 = x => npdf(x, -1, 1), qx = x => 0.5 * c0(x) + 0.5 * c1(x);
    const grid = Array.from({ length: 801 }, (_, i) => -6 + 12 * i / 800), dx = 12 / 800;
    function draw() {
      const lg = grid.map(x => (1 + S.w) * Math.log(c0(x)) - S.w * Math.log(qx(x))), m = Math.max(...lg);
      let g = lg.map(l => Math.exp(l - m)); const z = g.reduce((s, u) => s + u, 0) * dx; g = g.map(u => u / z);
      const gd = x => { const i = clamp(Math.round((x + 6) / dx), 0, 800); return g[i]; };
      let mean = 0, m2 = 0, post = 0, post0 = 0;
      grid.forEach((x, i) => { mean += x * g[i] * dx; m2 += x * x * g[i] * dx; const p0 = 0.5 * c0(x) / qx(x); post += p0 * g[i] * dx; post0 += p0 * c0(x) * dx; });
      const sd = Math.sqrt(m2 - mean * mean);
      const { k, W, H } = shape(cv, 0.4, 0.75), top = Math.max(0.45, Math.max(...g) * 1.08), B = box(-4.5, 5.5, 0, top, 30, 26, W - 44, H - 64);
      axes(k, B, { xs: [-4, -2, 0, 2, 4], xl: "x" });
      curve(k, B, qx, -4.5, 5.5, alpha(C.muted, 0.9), 1.6, { dash: [5, 4] });
      curve(k, B, c0, -4.5, 5.5, C.data, 2.2);
      area(k, B, gd, -4.5, 5.5, alpha(C.accent, 0.18), 400); curve(k, B, gd, -4.5, 5.5, C.accent, 2.6, { n: 400 });
      legend(k, [["q(x), both classes", alpha(C.muted, 0.9), [5, 4]], ["q(x | y=0)", C.data], [`guided, w = ${fmt(S.w, 1)}`, C.accent]], B.left + 4, 10);
      out.innerHTML = `guided samples: mean <b>${fmt(mean, 2)}</b> (class mean 1.00), sd <b>${fmt(sd, 2)}</b> (class sd 1.00) · average P(y=0 | x) <b>${fmt(post, 3)}</b> against <b>${fmt(post0, 3)}</b> for real class-0 data`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Flow matching · crossing straight lines, non-crossing marginal flow ----------
  L.register("flow-paths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r0 = rng(5), DATA = [];
    for (let i = 0; i < 14; i++) { const th = Math.PI * (i / 13); DATA.push([1.6 * Math.cos(th) - 0.8, 1.6 * Math.sin(th) - 0.35]); DATA.push([1.6 * Math.cos(th + Math.PI) + 0.8, 1.6 * Math.sin(th + Math.PI) + 0.35]); }
    const NOISE = Array.from({ length: 70 }, () => [gauss(r0), gauss(r0)]);
    const PAIRS = NOISE.map((e, i) => [e, DATA[Math.floor(r0() * DATA.length)]]);
    const S = { mode: "lines", steps: 40, tween: null };
    const show = knobs(root, S, 0);
    let anim = 0;
    wire(root, S, { play: () => { anim = 0; } }, () => { anim = 0; });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { anim = 1; }));
    function vstar(x, t) { // E[eps - x0 | x_t = x] with x_t = (1 - t) x0 + t eps and point-mass data
      const lw = DATA.map(d => -((x[0] - (1 - t) * d[0]) ** 2 + (x[1] - (1 - t) * d[1]) ** 2) / (2 * t * t)), m = Math.max(...lw);
      let z = 0, a = 0, b = 0; lw.forEach((l, i) => { const w = Math.exp(l - m); z += w; a += w * DATA[i][0]; b += w * DATA[i][1]; });
      const x0 = [a / z, b / z], e = [(x[0] - (1 - t) * x0[0]) / t, (x[1] - (1 - t) * x0[1]) / t];
      return [e[0] - x0[0], e[1] - x0[1]];
    }
    let cacheKey = "", traj = [];
    function trajectories() {
      const key = `${S.steps}`; if (key === cacheKey) return traj; cacheKey = key;
      const n = Math.max(1, Math.round(S.steps)), ts = Array.from({ length: n + 1 }, (_, i) => 1 - i / n * 0.999);
      traj = NOISE.map(e => { let x = e.slice(); const tr = [x.slice()]; for (let i = 0; i < n; i++) { const v = vstar(x, ts[i]), h = ts[i] - ts[i + 1]; x = [x[0] - h * v[0], x[1] - h * v[1]]; tr.push(x.slice()); } return tr; });
      return traj;
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.52, 0.95), side = Math.min(W, H) - 8, B = box(-3.2, 3.2, -3.2, 3.2, (W - side) / 2, 4, side, side);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      DATA.forEach(d => dot(k, B.X(d[0]), B.Y(d[1]), 3.5, C.data, null));
      const f = clamp(anim, 0, 1);
      if (S.mode === "lines") {
        PAIRS.forEach(([e, d]) => {
          k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(e[0]), B.Y(e[1])); k.lineTo(B.X(d[0]), B.Y(d[1])); k.stroke();
          const p = [e[0] + (d[0] - e[0]) * f, e[1] + (d[1] - e[1]) * f]; dot(k, B.X(p[0]), B.Y(p[1]), 2.6, C.accent, null);
        });
        out.innerHTML = `training pairs: each noise point ε is joined to a random data point x₀ by a straight line, velocity ε − x₀. The lines cross, so no single velocity field can follow them all.`;
      } else {
        const tr = trajectories(), n = tr[0].length - 1, upto = Math.round(f * n);
        tr.forEach(p => {
          k.strokeStyle = alpha(C.accent, 0.45); k.lineWidth = 1.2; k.beginPath();
          p.slice(0, upto + 1).forEach((q, i) => i ? k.lineTo(B.X(q[0]), B.Y(q[1])) : k.moveTo(B.X(q[0]), B.Y(q[1]))); k.stroke();
          const q = p[upto]; dot(k, B.X(q[0]), B.Y(q[1]), 2.6, C.accent, null);
        });
        const end = tr.map(p => p[n]), near = end.map(q => Math.min(...DATA.map(d => Math.hypot(q[0] - d[0], q[1] - d[1])))).sort((a, b) => a - b);
        out.innerHTML = `the learned flow dx/dt = v*(x, t), integrated from noise (t = 1) to data (t = 0) in <b>${Math.round(S.steps)}</b> Euler steps · paths curve but never cross · median distance from an end point to the nearest data point <b>${fmt(near[35], 3)}</b>`;
      }
      k.restore();
      label(k, "● data", B.left + 8, B.top + 14, { size: 11, color: C.data, base: "middle" });
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (anim < 1 && dt > 0) anim = Math.min(1, anim + (reduced() ? 1 : dt / 2500)); draw(); } };
  });

  // ---------- Language modelling · byte-pair encoding, one merge at a time ----------
  L.register("bpe-steps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const CORPUS = [["␣low", 5], ["␣lower", 2], ["␣newest", 6], ["␣widest", 3]];
    const PROBE = ["␣lowest", "␣newer", "␣widow"];
    let words, merges;
    const S = {};
    function reset() { words = CORPUS.map(([w, c]) => [[...w], c]); merges = []; }
    function counts() {
      const m = new Map();
      for (const [s, c] of words) for (let i = 0; i + 1 < s.length; i++) { const p = s[i] + "\u0000" + s[i + 1]; m.set(p, (m.get(p) || 0) + c); }
      const key = x => x.replace(/␣/g, " ");
      return [...m.entries()].sort((a, b) => b[1] - a[1] || (key(a[0]) < key(b[0]) ? 1 : -1));
    }
    function apply(sym, [a, b]) { const o = []; for (let i = 0; i < sym.length; i++) { if (i + 1 < sym.length && sym[i] === a && sym[i + 1] === b) { o.push(a + b); i++; } else o.push(sym[i]); } return o; }
    function merge() { const c = counts(); if (!c.length) return; const pair = c[0][0].split("\u0000"); merges.push(pair); words = words.map(([s, n]) => [apply(s, pair), n]); }
    const encode = w => merges.reduce((s, p) => apply(s, p), [...w]);
    wire(root, S, { merge, reset });
    reset();
    function tokens(k, x, y, syms, hl) {
      k.font = `14px ${C.mono}`;
      for (const s of syms) {
        const w = k.measureText(s).width + 12;
        k.fillStyle = hl && hl(s) ? alpha(C.accent, 0.25) : alpha(C.data, 0.12); k.strokeStyle = hl && hl(s) ? C.accent : alpha(C.data, 0.6); k.lineWidth = 1.2;
        k.beginPath(); k.roundRect(x, y - 13, w, 24, 5); k.fill(); k.stroke();
        label(k, s, x + 6, y, { size: 14, color: C.ink, base: "middle" });
        x += w + 4;
      }
      return x;
    }
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W } = shape(cv, 0.5, 1.6);
      const last = merges.length ? merges[merges.length - 1].join("") : null, hl = s => s === last;
      label(k, "training words (count)", 8, 14, { size: 11 });
      words.forEach(([s, c], i) => { const x = tokens(k, 8, 40 + i * 32, s, hl); label(k, `×${c}`, x + 6, 40 + i * 32, { size: 12, base: "middle" }); });
      const cx = narrow ? 8 : W * 0.56, cy0 = narrow ? 180 : 14;
      label(k, "pair counts (next merge first)", cx, cy0, { size: 11 });
      counts().slice(0, 6).forEach(([p, c], i) => {
        const [a, b] = p.split("\u0000");
        label(k, `${a} + ${b}`, cx, cy0 + 24 + i * 20, { size: 13, color: i === 0 ? C.accent : C.ink, base: "middle" });
        label(k, String(c), cx + 150, cy0 + 24 + i * 20, { size: 13, color: i === 0 ? C.accent : C.muted, base: "middle", align: "right" });
      });
      const py0 = narrow ? 330 : 180;
      label(k, "unseen words, tokenised with the merges so far", 8, py0, { size: 11 });
      PROBE.forEach((w, i) => tokens(k, 8, py0 + 26 + i * 32, encode(w)));
      out.innerHTML = merges.length ? `merges so far: ${merges.map((p, i) => `<b>${i + 1}.</b> ${p[0]}+${p[1]}`).join(" · ")} · symbols in the training text: <b>${words.reduce((s, [w, c]) => s + w.length * c, 0)}</b> (started at 96)` : `No merges yet: every word is spelled out in characters (␣ is the space). Press "Merge" to fuse the commonest adjacent pair; ties go to the pair that sorts last.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Language modelling · temperature and nucleus sampling ----------
  L.register("temperature", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const WORDS = ["likes", "sees", "draws", "follows", "remembers", "paints"], P = [0.3, 0.2, 0.2, 0.1, 0.1, 0.1];
    const S = { lt: 0, topp: 1, tween: null }; // lt = log10 of temperature
    const show = knobs(root, S, 2);
    function draw() {
      const tau = 10 ** S.lt, q0 = P.map(p => p ** (1 / tau)), z0 = q0.reduce((s, v) => s + v, 0), q = q0.map(v => v / z0);
      const order = q.map((v, i) => i).sort((a, b) => q[b] - q[a]); let cum = 0; const keep = new Set();
      for (const i of order) { if (cum < S.topp - 1e-9 || keep.size === 0) keep.add(i); cum += q[i]; }
      const zk = [...keep].reduce((s, i) => s + q[i], 0), fin = q.map((v, i) => keep.has(i) ? v / zk : 0);
      const H = -fin.reduce((s, v) => s + (v > 0 ? v * Math.log2(v) : 0), 0);
      const { k, W, H: Hh } = shape(cv, 0.36, 0.7), B = box(0, 6, 0, 1, 34, 16, W - 48, Hh - 52);
      axes(k, B, { ys: [0, 0.25, 0.5, 0.75, 1], fy: v => v.toFixed(2), yl: "" });
      WORDS.forEach((w, i) => {
        const x0 = B.X(i + 0.15), x1 = B.X(i + 0.85);
        k.fillStyle = alpha(C.muted, 0.25); k.fillRect(x0, B.Y(P[i]), (x1 - x0) * 0.3, B.Y(0) - B.Y(P[i]));
        k.fillStyle = keep.has(i) ? alpha(C.accent, 0.8) : alpha(C.muted, 0.15); k.fillRect(x0 + (x1 - x0) * 0.34, B.Y(fin[i]), (x1 - x0) * 0.66, B.Y(0) - B.Y(fin[i]));
        label(k, w, (x0 + x1) / 2, B.top + B.height + 15, { align: "center", size: 11 });
        label(k, fmt(fin[i], 2), x0 + (x1 - x0) * 0.67, B.Y(fin[i]) - 6, { align: "center", size: 11, color: C.ink });
      });
      legend(k, [["model's p", alpha(C.muted, 0.5)], ["what gets sampled", alpha(C.accent, 0.9)]], B.left + B.width - 300, 10);
      out.innerHTML = `temperature τ = <b>${fmt(tau, 2)}</b> · top-p = <b>${fmt(S.topp, 2)}</b> keeps <b>${keep.size}</b> of 6 · entropy <b>${fmt(H, 3)}</b> bits (model: 2.446, uniform: 2.585) · perplexity <b>${fmt(2 ** H, 2)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Pretraining · C = 6ND, and where famous models sit ----------
  L.register("flops", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const MODELS = [["GPT-3", 175e9, 300e9], ["Gopher", 280e9, 300e9], ["Chinchilla", 70e9, 1.4e12], ["Llama 2 70B", 70e9, 2e12], ["Llama 3 8B", 8e9, 15e12], ["Llama 3 405B", 405e9, 15.6e12]];
    const S = { n: 10.85, d: 12.15, g: 3, mfu: 0.4, chip: "h100", tween: null };
    const PEAK = { a100: 312e12, h100: 989e12 };
    const show = knobs(root, S, 2);
    wire(root, S, Object.fromEntries(MODELS.map(([name, N, D], i) => [`m${i}`, () => tweenTo(S, { n: Math.log10(N), d: Math.log10(D) }, 700)])));
    const big = x => x >= 1e12 ? `${fmt(x / 1e12, 1)}T` : x >= 1e9 ? `${fmt(x / 1e9, 1)}B` : `${fmt(x / 1e6, 1)}M`;
    const loss = (N, D) => 1.82 + 482 / N ** 0.348 + 2085 / D ** 0.366;
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.9), B = box(8, 12.8, 9.5, 13.6, 46, 14, W - 62, H - 50);
      axes(k, B, { xs: [8, 9, 10, 11, 12], ys: [10, 11, 12, 13], fx: x => `1e${x}`, fy: y => `1e${y}`, xl: "parameters N →", yl: "tokens D", grid: true });
      for (let c = 18; c <= 27; c++) {
        const lc = Math.log10(c === 0 ? 1 : 10 ** c / 6);
        path(k, B, [[8, lc - 8], [12.8, lc - 12.8]], alpha(C.muted, 0.35), 1);
        const xl = clamp(lc - 13.4, 8.05, 12.6); if (lc - xl <= 13.6 && lc - xl >= 9.5) label(k, `1e${c}`, B.X(xl) + 3, B.Y(lc - xl) - 3, { size: 10, color: alpha(C.muted, 0.9) });
      }
      path(k, B, [[8, 8 + Math.log10(20)], [12.8, 12.8 + Math.log10(20)]], C.data, 2, [6, 4]);
      label(k, "20 tokens per parameter", B.X(9.0), B.Y(9.0 + Math.log10(20)) - 8, { size: 11, color: C.data });
      MODELS.forEach(([name, N, D]) => { dot(k, B.X(Math.log10(N)), B.Y(Math.log10(D)), 4, C.ink, null); label(k, name, B.X(Math.log10(N)) + 7, B.Y(Math.log10(D)) + 4, { size: 11, color: C.ink }); });
      const N = 10 ** S.n, D = 10 ** S.d, Cc = 6 * N * D, gpus = Math.round(10 ** S.g), secs = Cc / (PEAK[S.chip] * S.mfu * gpus);
      dot(k, B.X(S.n), B.Y(S.d), 7, C.panel, C.accent, 3);
      const days = secs / 86400;
      out.innerHTML = `N = <b>${big(N)}</b>, D = <b>${big(D)}</b> tokens (<b>${fmt(D / N, 0)}</b> per parameter) · C = 6ND = <b>${Cc.toExponential(2)}</b> FLOPs · on <b>${gpus.toLocaleString()}</b> ${S.chip.toUpperCase()}s at ${Math.round(S.mfu * 100)}% utilisation: <b>${days >= 2 ? fmt(days, 0) + " days" : fmt(days * 24, 1) + " hours"}</b> · predicted loss (Besiroglu refit) <b>${fmt(loss(N, D), 3)}</b> nats/token`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Pretraining · smooth per-token accuracy, sudden exact match ----------
  L.register("emergence", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { len: 5, metric: "exact", tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, {});
    const pTok = ln => 1 / (1 + Math.exp(-1.25 * (ln - 9.2))); // per-token accuracy against log10 N: a smooth curve
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.75), exact = S.metric === "exact";
      const B = exact ? box(7, 12, 0, 1, 40, 16, W - 56, H - 52) : box(7, 12, -12, 0, 40, 16, W - 56, H - 52);
      axes(k, B, { xs: [7, 8, 9, 10, 11, 12], ys: exact ? [0, 0.25, 0.5, 0.75, 1] : [0, -3, -6, -9, -12], fx: x => `1e${x}`, fy: v => exact ? v.toFixed(2) : v.toFixed(0), xl: "parameters N →", yl: exact ? "accuracy" : "log-probability of the right answer (nats)", grid: true });
      if (exact) curve(k, B, pTok, 7, 12, alpha(C.data, 0.8), 2, { dash: [5, 4] });
      curve(k, B, ln => exact ? pTok(ln) ** S.len : S.len * Math.log(pTok(ln)), 7, 12, C.accent, 2.8);
      legend(k, exact ? [["per-token accuracy p", alpha(C.data, 0.8), [5, 4]], [`exact match of ${Math.round(S.len)} tokens, p^${Math.round(S.len)}`, C.accent]] : [[`${Math.round(S.len)} · log p`, C.accent]], B.left + 90, B.top + 8);
      out.innerHTML = exact ? `The same smooth p, raised to the power ${Math.round(S.len)}: flat near zero, then a sharp rise. Is that an ability "emerging", or a metric that hides progress?` : `Scored by log-probability, the same model family improves smoothly at every size: there is no threshold.`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Flow matching · the exact marginal flow onto eight Gaussians, integrated with Euler ----------
  // Data: 8 Gaussians of sd s = 0.15 on a circle of radius 2. x_t = (1 - t) x0 + t x1, x0 ~ N(0, I).
  // v*(x, t) = sum_k w_k(x) [mu_k + (t s^2 - (1 - t)) / c_t (x - t mu_k)],  c_t = (1 - t)^2 + t^2 s^2.
  L.register("fm-2d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const K = 8, s = 0.15, MU = Array.from({ length: K }, (_, k) => [2 * Math.cos(2 * Math.PI * k / K), 2 * Math.sin(2 * Math.PI * k / K)]);
    const r = rng(12), Z = Array.from({ length: 500 }, () => [gauss(r), gauss(r)]);
    const S = { steps: 8, tt: 1, tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, { play: () => { S.tt = 0; tweenTo(S, { tt: 1 }, 2200); } });
    function v(x, t) {
      const c = (1 - t) ** 2 + t * t * s * s, lw = MU.map(m => -((x[0] - t * m[0]) ** 2 + (x[1] - t * m[1]) ** 2) / (2 * c)), mx = Math.max(...lw);
      let W = 0, a = 0, b = 0; const g = (t * s * s - (1 - t)) / c;
      MU.forEach((m, k) => { const w = Math.exp(lw[k] - mx); W += w; a += w * (m[0] + g * (x[0] - t * m[0])); b += w * (m[1] + g * (x[1] - t * m[1])); });
      return [a / W, b / W];
    }
    let key = "", paths = [];
    function run() {
      const n = Math.round(S.steps), h = 1 / n;
      paths = Z.map(z => { let x = z.slice(); const pts = [x.slice()]; for (let i = 0; i < n; i++) { const u = v(x, i * h); x = [x[0] + h * u[0], x[1] + h * u[1]]; pts.push(x.slice()); } return pts; });
    }
    function at(pts, tt) { const n = pts.length - 1, f = tt * n, i = Math.min(n - 1, Math.floor(f)), w = f - i; return [pts[i][0] * (1 - w) + pts[i + 1][0] * w, pts[i][1] * (1 - w) + pts[i + 1][1] * w]; }
    function draw() {
      const kk = String(Math.round(S.steps)); if (kk !== key) { key = kk; run(); }
      const { k, W, H } = shape(cv, 0.55, 1.0), side = Math.min(W - 20, H - 20), B = box(-3.2, 3.2, -3.2, 3.2, (W - side) / 2, 10, side, side);
      MU.forEach(m => dot(k, B.X(m[0]), B.Y(m[1]), (B.X(2 * s) - B.X(0)), alpha(C.good, 0.18), alpha(C.good, 0.6), 1));
      paths.slice(0, 70).forEach(pts => path(k, B, pts, alpha(C.data, 0.22), 1));
      let dsum = 0;
      paths.forEach(pts => { const x = at(pts, S.tt); dot(k, B.X(x[0]), B.Y(x[1]), 2.2, alpha(C.accent, 0.8), null); if (S.tt >= 0.999) dsum += Math.min(...MU.map(m => Math.hypot(x[0] - m[0], x[1] - m[1]))); });
      label(k, `t = ${fmt(S.tt, 2)}`, B.left + 6, B.top + 14, { size: 12, color: C.ink });
      out.innerHTML = `${Math.round(S.steps)} Euler step${Math.round(S.steps) > 1 ? "s" : ""} of the exact velocity v*(x, t) = E[x₁ − x₀ | x_t = x]` + (S.tt >= 0.999 ? ` · mean distance of the end points to the nearest mode <b>${fmt(dsum / paths.length, 3)}</b> (real data: 0.187)` : "") + ` · lines: trajectories of 70 of the 500 particles`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
