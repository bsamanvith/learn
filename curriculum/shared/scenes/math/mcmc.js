// Scenes for Markov chain Monte Carlo (math/statistics/mcmc): a live sampler on 2-D targets, and trace plots for mixing.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, label, knobs, wire, rng, gauss, panes, boxIn, axes, path } = L;

  // Integrated autocorrelation time and effective sample size (sum autocorrelations in pairs until a pair turns negative).
  function essOf(xs, maxLag = 300) {
    const n = xs.length; if (n < 20) return n;
    let m = 0; for (const v of xs) m += v; m /= n;
    let c0 = 0; for (const v of xs) c0 += (v - m) ** 2; if (c0 === 0) return 1;
    const ac = k => { let s = 0; for (let i = 0; i + k < n; i++) s += (xs[i] - m) * (xs[i + k] - m); return s / c0; };
    let tau = 1;
    for (let k = 1; k < Math.min(maxLag, n - 2); k += 2) { const pr = ac(k) + ac(k + 1); if (pr < 0) break; tau += 2 * pr; }
    return n / tau;
  }
  L.essOf = essOf;

  const R = 4; // the plane [-4, 4]^2
  const TARGETS = {
    gauss: { name: "correlated Gaussian (ρ = 0.9)", rho: 0.9,
      logp: (x, y) => -(x * x - 1.8 * x * y + y * y) / (2 * 0.19),
      grad: (x, y) => [-(x - 0.9 * y) / 0.19, -(y - 0.9 * x) / 0.19], mean: [0, 0] },
    banana: { name: "banana", logp: (x, y) => -x * x / (2 * 2.25) - (y - 0.25 * x * x + 1.5) ** 2 / (2 * 0.25),
      grad: (x, y) => { const r = (y - 0.25 * x * x + 1.5) / 0.25; return [-x / 2.25 + r * 0.5 * x, -r]; }, mean: [0, -0.9375] },
    modes: { name: "two modes", logp: (x, y) => { const a = -((x + 2.2) ** 2 + (y + 2.2) ** 2) / 0.5, b = -((x - 2.2) ** 2 + (y - 2.2) ** 2) / 0.5, m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); },
      grad: (x, y) => { const a = -((x + 2.2) ** 2 + (y + 2.2) ** 2) / 0.5, b = -((x - 2.2) ** 2 + (y - 2.2) ** 2) / 0.5, m = Math.max(a, b), wa = Math.exp(a - m), wb = Math.exp(b - m), s = wa + wb;
        return [(-wa * (x + 2.2) * 4 - wb * (x - 2.2) * 4) / s, (-wa * (y + 2.2) * 4 - wb * (y - 2.2) * 4) / s]; }, mean: [0, 0] },
  };

  L.register("mhchain", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { target: "banana", method: "rw", step: 0.6, playing: true, speed: 3 };
    let r = rng(17), st;
    function reset() { r = rng(17 + Math.floor(Math.random() * 1000)); st = { x: [0.5, 0.5], xs: [], ys: [], trail: [], rej: [], acc: 0, tries: 0, ess: NaN, lastEss: 0, bg: null }; }
    reset();
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k=step]").forEach(el => el.addEventListener("change", reset));
    wire(root, S, { reset, play: () => { S.playing = !S.playing; } }, () => reset());

    const MALA_LOGQ = (T, to, from, h) => { const g = T.grad(from[0], from[1]); const mx = from[0] + 0.5 * h * h * g[0], my = from[1] + 0.5 * h * h * g[1]; return -((to[0] - mx) ** 2 + (to[1] - my) ** 2) / (2 * h * h); };
    function step() {
      const T = TARGETS[S.target], [x, y] = st.x, h = S.step;
      let prop, logA;
      if (S.method === "rw") {
        prop = [x + h * gauss(r), y + h * gauss(r)];
        logA = T.logp(prop[0], prop[1]) - T.logp(x, y);
      } else if (S.method === "mala") {
        const g = T.grad(x, y);
        prop = [x + 0.5 * h * h * g[0] + h * gauss(r), y + 0.5 * h * h * g[1] + h * gauss(r)];
        logA = T.logp(prop[0], prop[1]) - T.logp(x, y) + MALA_LOGQ(T, st.x, prop, h) - MALA_LOGQ(T, prop, st.x, h);
      } else if (S.method === "hmc") {
        // Leapfrog with 12 steps of size h/4, momentum ~ N(0, I).
        const eps = h / 4, Lf = 12; let q = [x, y], p = [gauss(r), gauss(r)]; const H0 = -T.logp(x, y) + (p[0] ** 2 + p[1] ** 2) / 2;
        let g = T.grad(q[0], q[1]); p = [p[0] + 0.5 * eps * g[0], p[1] + 0.5 * eps * g[1]];
        for (let l = 0; l < Lf; l++) { q = [q[0] + eps * p[0], q[1] + eps * p[1]]; g = T.grad(q[0], q[1]); if (l < Lf - 1) p = [p[0] + eps * g[0], p[1] + eps * g[1]]; }
        p = [p[0] + 0.5 * eps * g[0], p[1] + 0.5 * eps * g[1]];
        prop = q; logA = H0 - (-T.logp(q[0], q[1]) + (p[0] ** 2 + p[1] ** 2) / 2);
      } else { // Gibbs: exact conditionals for the Gaussian; one-coordinate Metropolis moves otherwise.
        const k = st.tries % 2;
        if (S.target === "gauss") {
          const other = st.x[1 - k], v = 0.9 * other + Math.sqrt(0.19) * gauss(r);
          prop = k ? [x, v] : [v, y]; logA = 0;
        } else {
          prop = k ? [x, y + h * gauss(r)] : [x + h * gauss(r), y];
          logA = T.logp(prop[0], prop[1]) - T.logp(x, y);
        }
      }
      st.tries++;
      if (isFinite(logA) && Math.log(r()) < logA) { st.trail.push([st.x, prop]); st.x = prop; st.acc++; }
      else st.rej.push({ p: prop, age: 0 });
      st.xs.push(st.x[0]); st.ys.push(st.x[1]);
      if (st.trail.length > 40) st.trail.shift();
      if (st.xs.length > 6000) { st.xs.shift(); st.ys.shift(); }
    }

    function background(k, B) {
      const T = TARGETS[S.target], N = 90, cell = B.width / N; let mx = -Infinity; const v = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = -R + (i + 0.5) * 2 * R / N, y = -R + (j + 0.5) * 2 * R / N, l = T.logp(x, y); v.push(l); mx = Math.max(mx, l); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const w = Math.exp(v[i * N + j] - mx); if (w < 0.01) continue; k.fillStyle = alpha(C.data, 0.05 + 0.3 * w); k.fillRect(B.left + i * cell, B.top + (N - 1 - j) * cell, cell + 0.6, cell + 0.6); }
    }

    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.3 });
      const side = Math.min(a.w - 20, a.h - 20), ox = a.x + (a.w - side) / 2, oy = a.y + 4;
      const B = { left: ox, top: oy, width: side, height: side };
      const X = u => ox + (u + R) / (2 * R) * side, Y = v => oy + (R - v) / (2 * R) * side;
      background(k, B);
      k.strokeStyle = C.line; k.strokeRect(ox, oy, side, side);
      const n = st.xs.length;
      k.fillStyle = alpha(C.ink, 0.35);
      for (let i = 0; i < n; i++) k.fillRect(X(st.xs[i]) - 1, Y(st.ys[i]) - 1, 2, 2);
      st.trail.forEach(([p, q], i) => { k.strokeStyle = alpha(C.accent, 0.25 + 0.75 * i / st.trail.length); k.lineWidth = 1.6; k.beginPath(); k.moveTo(X(p[0]), Y(p[1])); k.lineTo(X(q[0]), Y(q[1])); k.stroke(); });
      st.rej = st.rej.filter(o => o.age++ < 20);
      for (const o of st.rej) { const u = X(o.p[0]), v = Y(o.p[1]); k.strokeStyle = alpha(C.bad, 1 - o.age / 20); k.lineWidth = 1.5; k.beginPath(); k.moveTo(u - 4, v - 4); k.lineTo(u + 4, v + 4); k.moveTo(u - 4, v + 4); k.lineTo(u + 4, v - 4); k.stroke(); }
      L.dot(k, X(st.x[0]), Y(st.x[1]), 5, C.accent, C.panel, 2);
      // Right: the trace of x over the last 400 iterations.
      const m = Math.min(n, 400), T = TARGETS[S.target];
      const P = boxIn(b, 0, 400, -R, R, 30, 16, 6, 30);
      axes(k, P, { xs: [0, 200, 400], ys: [-4, 0, 4], fx: v => (v ? "−" + (400 - v) : "−400").replace("−0", "now"), fy: String, xl: "iterations ago", yl: "trace of x" });
      path(k, P, st.xs.slice(n - m).map((v, i) => [400 - m + i, v]), C.data, 1.4);
      if (st.tries > 0 && performance.now() - st.lastEss > 700) { st.ess = essOf(st.xs); st.lastEss = performance.now(); }
      const mean = n ? st.xs.reduce((s, v) => s + v, 0) / n : NaN;
      out.innerHTML = `${T.name} · ${{ rw: "random-walk Metropolis", mala: "Langevin (MALA)", hmc: "Hamiltonian MC", gibbs: S.target === "gauss" ? "Gibbs (exact conditionals)" : "coordinate-wise Metropolis" }[S.method]} · ${st.tries} iterations`
        + ` · acceptance <b>${fmt(st.acc / Math.max(1, st.tries), 2)}</b> · effective sample size of x ≈ <b>${fmt(st.ess, 0)}</b> of ${n}`
        + ` · mean of x: ${fmt(mean, 2)} (true ${fmt(T.mean[0], 2)})`;
    }
    return { el: root, tick(dt) { if (S.playing) for (let i = 0; i < S.speed; i++) step(); draw(); } };
  });

  // ---------- trace plots: too small, about right, too large ----------
  L.register("tracechain", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const STEPS = [0.15, 2.4, 25];
    let runs;
    function run(seed) {
      runs = STEPS.map((h, j) => {
        const r = rng(seed + j), n = 3000; let x = 3, acc = 0; const xs = [];
        for (let t = 0; t < n; t++) { const y = x + h * gauss(r); if (Math.log(r()) < (x * x - y * y) / 2) { x = y; acc++; } xs.push(x); }
        let m = 0; xs.forEach(v => (m += v)); m /= n; let c0 = 0; xs.forEach(v => (c0 += (v - m) ** 2));
        const acf = Array.from({ length: 41 }, (_, k) => { let s = 0; for (let i = 0; i + k < n; i++) s += (xs[i] - m) * (xs[i + k] - m); return s / c0; });
        return { h, xs, acc: acc / n, acf, ess: essOf(xs) };
      });
    }
    let seed = 1; run(seed);
    wire(root, {}, { rerun: () => run(++seed) });
    function draw() {
      const { k, W } = L.shape(cv, 0.5, 1.5);
      const narrow = cv.clientWidth < 600, H = cv.clientHeight;
      runs.forEach((R0, j) => {
        const col = narrow ? { x: 0, y: j * H / 3, w: W, h: H / 3 } : { x: j * W / 3, y: 0, w: W / 3, h: H };
        const T = boxIn({ x: col.x, y: col.y, w: col.w, h: col.h * 0.55 }, 0, 500, -4, 4, 30, 22, 10, 22);
        axes(k, T, { xs: [0, 500], ys: [-3, 0, 3], fx: String, fy: String });
        path(k, T, R0.xs.slice(0, 500).map((v, i) => [i, v]), [C.bad, C.good || C.data, C.accent][j], 1.3);
        label(k, `step ${R0.h}: acceptance ${fmt(R0.acc, 2)}`, T.left, col.y + 12, { color: C.ink, size: 11 });
        const A = boxIn({ x: col.x, y: col.y + col.h * 0.55, w: col.w, h: col.h * 0.45 }, -0.5, 40.5, -0.2, 1, 30, 10, 10, 26);
        axes(k, A, { xs: [0, 20, 40], ys: [0, 1], fx: String, fy: String, xl: "lag" });
        R0.acf.forEach((v, l) => { k.fillStyle = alpha(C.data, 0.7); const y0 = A.Y(0), y1 = A.Y(v); k.fillRect(A.X(l) - 2, Math.min(y0, y1), 4, Math.abs(y1 - y0)); });
        label(k, `ESS ≈ ${fmt(R0.ess, 0)} of 3000`, A.left + A.width, A.top + 8, { align: "right", size: 11, color: C.ink });
      });
      out.innerHTML = `Random-walk Metropolis on N(0, 1), started at x = 3. Too small a step: almost every move accepted, but the chain crawls (autocorrelation stays high).`
        + ` Too large: almost every move rejected, and the chain sticks. In between, acceptance near 0.4 gives the most effective samples per step.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
