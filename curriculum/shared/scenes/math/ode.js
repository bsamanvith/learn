// Scenes for the differential-equation chapters (math/ode/*): vector fields and flows, and SDE paths.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, curve, path, label, dot, knobs, wire, rng, gauss } = L;

  // ---------- an ODE as a vector field; Euler vs RK4; a cloud carried by the flow map ----------
  const FIELDS = {
    spiral: { f: ([x, y]) => [-0.25 * x + y, -x - 0.25 * y], div: () => -0.5, name: "ẋ = −0.25x + y, ẏ = −x − 0.25y (stable spiral)" },
    centre: { f: ([x, y]) => [y, -x], div: () => 0, name: "ẋ = y, ẏ = −x (centre: circles)" },
    saddle: { f: ([x, y]) => [x, -y], div: () => 0, name: "ẋ = x, ẏ = −y (saddle)" },
    pendulum: { f: ([x, y]) => [y, -Math.sin(x)], div: () => 0, name: "θ̇ = ω, ω̇ = −sin θ (pendulum)" },
    vdp: { f: ([x, y]) => [y, (1 - x * x) * y - x], div: ([x]) => 1 - x * x, name: "Van der Pol: ẋ = y, ẏ = (1 − x²)y − x (limit cycle)" },
  };
  const add = (p, q, h) => [p[0] + h * q[0], p[1] + h * q[1]];
  const euler = (f, p, h) => add(p, f(p), h);
  const rk4 = (f, p, h) => {
    const k1 = f(p), k2 = f(add(p, k1, h / 2)), k3 = f(add(p, k2, h / 2)), k4 = f(add(p, k3, h));
    return [p[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  };
  L.register("ode-flow", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { field: "spiral", h: 0.25, T: 6, start: [2.2, 0.4], cloud: null, ct: 0, playing: false };
    knobs(root, S, 2);
    const r = rng(11);
    // A cloud of points, each carrying its own log-Jacobian (the integral of the divergence along its path),
    // and the boundary circle as a polygon, refined as it stretches, whose area is the true area of the blob.
    const R0 = 0.35, area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
    const makeCloud = () => {
      S.cloud = Array.from({ length: 260 }, () => { const a = 2 * Math.PI * r(), q = R0 * Math.sqrt(r()); return [S.start[0] + q * Math.cos(a), S.start[1] + q * Math.sin(a), 0]; });
      S.edge = Array.from({ length: 160 }, (_, i) => { const a = 2 * Math.PI * i / 160; return { a, p: [S.start[0] + R0 * Math.cos(a), S.start[1] + R0 * Math.sin(a)] }; });
      S.area0 = area(S.edge.map(e => e.p)); S.ct = 0; S.playing = true;
    };
    wire(root, S, { cloud: makeCloud, reset: () => { S.cloud = null; S.playing = false; } }, () => { S.cloud = null; });
    let B = null;
    cv.addEventListener("click", e => {
      if (!B) return; const rc = cv.getBoundingClientRect();
      S.start = B.inv(e.clientX - rc.left, e.clientY - rc.top); S.cloud = null;
    });
    function draw(dt) {
      const F = FIELDS[S.field], f = F.f, { k, W, H } = L.shape(cv, 0.56, 0.95);
      B = L.squareBox(W, H, 0, 0, 3.2, 12);
      L.grid(k, B, 1);
      // Arrows of the field on a grid, length squashed so big ones don't swamp the picture.
      for (let x = Math.ceil(B.x0 * 2) / 2; x <= B.x1; x += 0.5) for (let y = Math.ceil(B.y0 * 2) / 2; y <= B.y1; y += 0.5) {
        const v = f([x, y]), m = Math.hypot(...v); if (m < 1e-9) continue;
        const s = 0.38 * Math.tanh(m) / m;
        L.arrow(k, B.X(x), B.Y(y), B.X(x + v[0] * s), B.Y(y + v[1] * s), alpha(C.muted, 0.55), 1.2, 6);
      }
      // Reference solution (RK4, tiny step), then Euler and RK4 at the chosen step h.
      const ref = [S.start]; let p = S.start; const hr = 0.005;
      for (let t = 0; t < S.T - 1e-9; t += hr) { p = rk4(f, p, hr); ref.push(p); }
      const run = (stepper) => { const pts = [S.start]; let q = S.start; const n = Math.round(S.T / S.h); for (let i = 0; i < n; i++) { q = stepper(f, q, S.h); pts.push(q); if (Math.hypot(...q) > 50) break; } return pts; };
      const pe = run(euler), pr = run(rk4);
      path(k, B, ref, C.ink, 1.2);
      path(k, B, pe, C.accent, 2); pe.forEach(q => dot(k, B.X(q[0]), B.Y(q[1]), 2.5, C.accent));
      path(k, B, pr, C.data, 2); pr.forEach(q => dot(k, B.X(q[0]), B.Y(q[1]), 2.5, C.data));
      dot(k, B.X(S.start[0]), B.Y(S.start[1]), 6, C.ink, C.panel);
      const end = ref[ref.length - 1], eE = Math.hypot(pe[pe.length - 1][0] - end[0], pe[pe.length - 1][1] - end[1]), eR = Math.hypot(pr[pr.length - 1][0] - end[0], pr[pr.length - 1][1] - end[1]);
      // The cloud, carried by the flow map; track log det of the Jacobian by integrating the divergence.
      let cloudTxt = "";
      if (S.cloud) {
        if (S.playing && S.ct < S.T) {
          const dts = Math.min(S.T - S.ct, (dt || 16) / 1000 * 1.2), nsub = 4, hs = dts / nsub;
          for (let s = 0; s < nsub; s++) {
            S.cloud = S.cloud.map(q => { const n = rk4(f, [q[0], q[1]], hs), j = q[2] + hs / 2 * (F.div(q) + F.div(n)); return [n[0], n[1], j]; });
            S.edge.forEach(e => { e.p = rk4(f, e.p, hs); });
          }
          S.ct += dts;
          // Refine the boundary where neighbours have drifted apart: push the midpoint of the original arc forward from t = 0.
          const fresh = [];
          for (let i = 0; i < S.edge.length; i++) {
            const e = S.edge[i], g = S.edge[(i + 1) % S.edge.length]; fresh.push(e);
            if (S.edge.length + fresh.length < 6000 && Math.hypot(g.p[0] - e.p[0], g.p[1] - e.p[1]) > 0.06) {
              const a = i + 1 < S.edge.length ? (e.a + g.a) / 2 : (e.a + g.a + 2 * Math.PI) / 2;
              let q = [S.start[0] + R0 * Math.cos(a), S.start[1] + R0 * Math.sin(a)]; const n = Math.ceil(S.ct / 0.01);
              for (let j = 0; j < n; j++) q = rk4(f, q, S.ct / n);
              fresh.push({ a, p: q });
            }
          }
          S.edge = fresh;
        }
        const edge = S.edge.map(e => e.p);
        if (edge.length) { k.beginPath(); edge.forEach((q, i) => i ? k.lineTo(B.X(q[0]), B.Y(q[1])) : k.moveTo(B.X(q[0]), B.Y(q[1]))); k.closePath(); k.fillStyle = alpha(C.class1 || C.bad, 0.12); k.fill(); k.strokeStyle = alpha(C.class1 || C.bad, 0.6); k.lineWidth = 1; k.stroke(); }
        S.cloud.forEach(q => dot(k, B.X(q[0]), B.Y(q[1]), 2, alpha(C.class1 || C.bad, 0.8)));
        const ratio = area(edge) / S.area0, liou = L.mean(S.cloud.map(q => Math.exp(q[2])));
        cloudTxt = ` · cloud at t = ${fmt(S.ct, 2)}: area ratio ${fmt(ratio, 3)}; average over the points of exp(∫ div f dt) = ${fmt(liou, 3)}`;
      }
      out.innerHTML = `${F.name} · error at t = ${S.T} with h = ${fmt(S.h, 2)}: Euler <b style="color:var(--accent)">${fmt(eE, 4)}</b>, RK4 <b style="color:var(--data)">${fmt(eR, 6)}</b> · click to move the start${cloudTxt}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- SDE paths: Ornstein–Uhlenbeck by Euler–Maruyama, the histogram against the exact Gaussian ----------
  L.register("sde-paths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { theta: 1, sigma: 1, x0: 2, dt: 0.05, tq: 1.5, seed: 1, dirty: true };
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.dirty = true; }));
    wire(root, S, { resample: () => { S.seed++; S.dirty = true; } });
    const T = 5; let sim = null;
    const simulate = () => {
      const r = rng(S.seed * 7919), N = 1500, n = Math.round(T / S.dt), paths = [], at = [];
      const qi = Math.round(S.tq / S.dt);
      for (let i = 0; i < N; i++) {
        let x = S.x0; const keep = i < 30, pts = keep ? [[0, x]] : null;
        for (let j = 1; j <= n; j++) {
          x += -S.theta * x * S.dt + S.sigma * Math.sqrt(S.dt) * gauss(r);
          if (keep) pts.push([j * S.dt, x]);
          if (j === qi) at.push(x);
        }
        if (qi === 0) at.push(S.x0);
        if (keep) paths.push(pts);
      }
      return { paths, at };
    };
    function draw() {
      if (S.dirty) { sim = simulate(); S.dirty = false; }
      const { k, a, b } = panes(cv, { frac: 0.66, wide: 0.42, narrow: 1.2 });
      const lim = Math.max(3, Math.abs(S.x0) + 1);
      const A = boxIn(a, 0, T, -lim, lim, 34, 12, 8, 30);
      axes(k, A, { xs: [0, 1, 2, 3, 4, 5], ys: [-2, 0, 2], xl: "t", yl: "Xₜ" });
      sim.paths.forEach(p => path(k, A, p, alpha(C.data, 0.35), 1));
      const m = t => S.x0 * Math.exp(-S.theta * t);
      const v = t => S.theta > 1e-9 ? S.sigma ** 2 * (1 - Math.exp(-2 * S.theta * t)) / (2 * S.theta) : S.sigma ** 2 * t;
      curve(k, A, m, 0, T, C.accent, 2.2);
      curve(k, A, t => m(t) + 2 * Math.sqrt(v(t)), 0, T, C.accent, 1.2, { dash: [4, 4] });
      curve(k, A, t => m(t) - 2 * Math.sqrt(v(t)), 0, T, C.accent, 1.2, { dash: [4, 4] });
      k.strokeStyle = C.ink; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(A.X(S.tq), A.top); k.lineTo(A.X(S.tq), A.top + A.height); k.stroke(); k.setLineDash([]);
      // Right: histogram of X at t = tq (sideways, sharing the vertical axis) and the exact density.
      const Bh = boxIn(b, 0, 1, -lim, lim, 10, 12, 8, 30);
      const bins = 40, cnt = new Array(bins).fill(0), w = 2 * lim / bins;
      sim.at.forEach(x => { const i = Math.floor((x + lim) / w); if (i >= 0 && i < bins) cnt[i]++; });
      const mt = m(S.tq), vt = v(S.tq), pdf = y => Math.exp(-((y - mt) ** 2) / (2 * vt)) / Math.sqrt(2 * Math.PI * vt);
      const peak = Math.max(pdf(mt), ...cnt.map(c => c / sim.at.length / w)) * 1.1;
      k.fillStyle = alpha(C.data, 0.45);
      cnt.forEach((c, i) => { const dens = c / sim.at.length / w; k.fillRect(Bh.left, Bh.Y(-lim + (i + 1) * w), dens / peak * Bh.width, Bh.Y(-lim + i * w) - Bh.Y(-lim + (i + 1) * w) - 1); });
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      for (let s = 0; s <= 120; s++) { const y = -lim + 2 * lim * s / 120, x = Bh.left + pdf(y) / peak * Bh.width; s ? k.lineTo(x, Bh.Y(y)) : k.moveTo(x, Bh.Y(y)); }
      k.stroke();
      label(k, `X at t = ${fmt(S.tq, 2)}`, Bh.left + 4, Bh.top + 10, { size: 11 });
      const em = L.mean(sim.at), ev = L.mean(sim.at.map(x => (x - em) ** 2));
      const stat = S.theta > 1e-9 ? ` · stationary law N(0, σ²/2θ) = N(0, ${fmt(S.sigma ** 2 / (2 * S.theta), 3)})` : " · θ = 0 is Brownian motion: the variance grows like σ²t forever";
      out.innerHTML = `dX = −θX dt + σ dW, Euler–Maruyama with Δt = ${fmt(S.dt, 3)}, 1500 paths · at t = ${fmt(S.tq, 2)}: mean ${fmt(em, 3)} (exact ${fmt(mt, 3)}), variance ${fmt(ev, 3)} (exact ${fmt(vt, 3)})${stat}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
