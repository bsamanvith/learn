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
  // ---------- Fokker–Planck: Langevin particles in a potential against the density the PDE predicts ----------
  const POTS = {
    double: { name: "double well U = (x² − 1)²", U: x => (x * x - 1) ** 2, dU: x => 4 * x * (x * x - 1), kramers: T => Math.sqrt(8 * 4) / (2 * Math.PI) * Math.exp(-1 / T) },
    tilted: { name: "tilted well U = (x² − 1)² + 0.4x", U: x => (x * x - 1) ** 2 + 0.4 * x, dU: x => 4 * x * (x * x - 1) + 0.4 },
    harmonic: { name: "harmonic U = x²", U: x => x * x, dU: x => 2 * x },
  };
  L.register("fp-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pot: "double", temp: 0.25, speed: 5, mode: "sde" };
    knobs(root, S, 2);
    const n = 160, a = -2, b = 2, dx = (b - a) / n, xs = Array.from({ length: n }, (_, i) => a + (i + 0.5) * dx);
    let p, pi, cface, dtFP, X, t, r = rng(5);
    const setup = () => {
      const P = POTS[S.pot], U = xs.map(P.U), m = Math.min(...U);
      pi = U.map(u => Math.exp(-(u - m) / S.temp)); const Z = pi.reduce((s, v) => s + v, 0) * dx; pi = pi.map(v => v / Z);
      cface = xs.slice(1).map((_, i) => S.temp * Math.sqrt(pi[i] * pi[i + 1]) / (dx * dx));
      let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, ((i > 0 ? cface[i - 1] : 0) + (i < n - 1 ? cface[i] : 0)) / pi[i]);
      dtFP = 0.45 / mx;
    };
    const restart = () => {
      setup(); t = 0;
      const v0 = 0.03; p = xs.map(x => Math.exp(-((x + 1) ** 2) / (2 * v0))); const Z = p.reduce((s, v) => s + v, 0) * dx; p = p.map(v => v / Z);
      X = Array.from({ length: 800 }, () => -1 + Math.sqrt(v0) * gauss(r));
    };
    restart();
    root.querySelectorAll("input[data-k=temp]").forEach(el => el.addEventListener("input", setup));
    wire(root, S, { restart }, key => { if (key === "pot") setup(); });
    const stepFP = h => {
      const q = p.map((v, i) => v / pi[i]), f = new Array(n - 1);
      for (let i = 0; i < n - 1; i++) f[i] = cface[i] * (q[i] - q[i + 1]); // flux i -> i+1, times 1/dx
      for (let i = 0; i < n; i++) p[i] += h * ((i > 0 ? f[i - 1] : 0) - (i < n - 1 ? f[i] : 0));
    };
    // The probability-flow velocity is -U' - T d/dx log p = -T d/dx log(p/pi): use that form, so the large U' cancels exactly,
    // with the gradient taken at cell faces and interpolated linearly (a nearest-cell lookup would pin particles to cell centres).
    let rg = null;
    const refreshRatio = () => {
      const r = p.map((v, i) => Math.log(Math.max(v, 1e-300) / pi[i]));
      rg = r.slice(1).map((v, i) => (v - r[i]) / dx); // at faces a + (i + 1) dx
    };
    const pfVel = z => {
      const u = (z - a) / dx - 1, i = Math.max(0, Math.min(n - 3, Math.floor(u))), w = Math.max(0, Math.min(1, u - i));
      return -S.temp * ((1 - w) * rg[i] + w * rg[i + 1]);
    };
    function advance(simdt) {
      const P = POTS[S.pot], h = 0.004, steps = Math.ceil(simdt / h), hh = simdt / steps;
      for (let s = 0; s < steps; s++) {
        if (S.mode === "sde") X = X.map(z => z - P.dU(z) * hh + Math.sqrt(2 * S.temp * hh) * gauss(r));
        else {
          refreshRatio(); const k1 = X.map(pfVel), Xp = X.map((z, i) => z + hh * k1[i]);
          const m = Math.ceil(hh / dtFP); for (let j = 0; j < m; j++) stepFP(hh / m);
          refreshRatio(); X = Xp.map((z, i) => X[i] + hh / 2 * (k1[i] + pfVel(z)));
          t += hh; continue;
        }
        const m = Math.ceil(hh / dtFP); for (let j = 0; j < m; j++) stepFP(hh / m);
        t += hh;
      }
      X = X.map(z => Math.max(a + 1e-6, Math.min(b - 1e-6, z)));
    }
    function draw(dt) {
      if (dt && t < 400) advance(S.speed * dt / 1000);
      const P = POTS[S.pot], { k, W, H } = L.shape(cv, 0.5, 0.9);
      const bins = 40, w = (b - a) / bins, cnt = new Array(bins).fill(0);
      X.forEach(z => { const i = Math.floor((z - a) / w); if (i >= 0 && i < bins) cnt[i]++; });
      const hist = cnt.map(c => c / X.length / w);
      const ymax = 1.12 * Math.max(...pi, ...p, ...hist);
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, a, b, 0, ymax, 40, 14, 12, 34);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [0], xl: "x", yl: "density" });
      // The potential, faintly, on its own scale.
      const Umin = Math.min(...xs.map(P.U));
      curve(k, B, x => Math.min(P.U(x) - Umin, 2.5) / 2.5 * ymax * 0.92, a, b, alpha(C.muted, 0.6), 1.5, { dash: [2, 3] });
      label(k, "U(x)", B.X(-1.93), B.Y(ymax * 0.8), { size: 11 });
      k.fillStyle = alpha(S.mode === "sde" ? C.data : C.good, 0.45);
      hist.forEach((hv, i) => { const x0 = a + i * w; k.fillRect(B.X(x0) + 0.5, B.Y(hv), B.X(x0 + w) - B.X(x0) - 1, B.Y(0) - B.Y(hv)); });
      path(k, B, xs.map((x, i) => [x, pi[i]]), C.ink, 1.4, [5, 4]);
      path(k, B, xs.map((x, i) => [x, p[i]]), C.accent, 2.4);
      const right = p.reduce((s, v, i) => s + (xs[i] > 0 ? v : 0), 0) * dx, rightX = X.filter(z => z > 0).length / X.length;
      let kl = 0; p.forEach((v, i) => { if (v > 1e-300) kl += v * Math.log(v / pi[i]) * dx; });
      const kr = P.kramers ? ` · Kramers hop time 1/k ≈ ${fmt(1 / P.kramers(S.temp), 0)}` : "";
      out.innerHTML = `${P.name}, temperature T = ${fmt(S.temp, 2)} · t = ${fmt(t, 1)} · mass in x > 0: PDE <b style="color:var(--accent)">${fmt(right, 3)}</b>, ${S.mode === "sde" ? "Langevin particles" : "probability-flow particles"} ${fmt(rightX, 3)} · KL(pₜ ‖ π) = ${fmt(Math.max(kl, 0), 4)}${kr}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });
  // ---------- phase portraits: fixed points, their Jacobians on the trace–determinant chart, trajectories ----------
  const kindOf = (tr, det) => {
    const disc = tr * tr - 4 * det;
    if (det < -1e-9) return "saddle";
    if (Math.abs(det) <= 1e-9) return "degenerate (det = 0)";
    if (Math.abs(tr) < 1e-9) return "centre";
    if (disc < 0) return tr < 0 ? "stable spiral" : "unstable spiral";
    return tr < 0 ? "stable node" : "unstable node";
  };
  const SYSTEMS = {
    linear: { name: p => `ẋ = y, ẏ = −Δx + τy with τ = ${fmt(p.a, 2)}, Δ = ${fmt(p.b, 2)}`, f: (p, [x, y]) => [y, -p.b * x + p.a * y], fps: p => [{ x: [0, 0], J: [[0, 1], [-p.b, p.a]] }], span: [3, 3], aL: "trace τ", bL: "det Δ", a: [-2, 2, 0.01], b: [-2, 2, 0.01], def: { a: -0.5, b: 1 } },
    pendulum: { name: p => `damped pendulum θ̈ + γθ̇ + sin θ = 0, γ = ${fmt(p.a, 2)}`, f: (p, [x, y]) => [y, -Math.sin(x) - p.a * y],
      fps: p => [-Math.PI, 0, Math.PI].map(t => ({ x: [t, 0], J: [[0, 1], [-Math.cos(t), -p.a]] })), span: [7, 3], aL: "damping γ", a: [0, 1.5, 0.01], def: { a: 0.3, b: 0 } },
    vdp: { name: p => `Van der Pol ẍ − μ(1 − x²)ẋ + x = 0, μ = ${fmt(p.a, 2)}`, f: (p, [x, y]) => [y, p.a * (1 - x * x) * y - x], fps: p => [{ x: [0, 0], J: [[0, 1], [-1, p.a]] }], span: [3.5, 3.5], aL: "μ", a: [-1, 3, 0.01], def: { a: 1, b: 0 } },
    hopf: { name: p => `Hopf normal form ṙ = μr − r³, θ̇ = 1, μ = ${fmt(p.a, 2)}`, f: (p, [x, y]) => { const r2 = x * x + y * y; return [p.a * x - y - x * r2, x + p.a * y - y * r2]; }, fps: p => [{ x: [0, 0], J: [[p.a, -1], [1, p.a]] }], span: [2, 2], aL: "μ", a: [-1, 1, 0.01], def: { a: 0.25, b: 0 } },
    game: { name: p => `min over x, max over y of xy: flow ẋ = −y, ẏ = x; dots are simultaneous gradient descent–ascent with step η = ${fmt(p.a, 2)}`, f: (p, [x, y]) => [-y, x], fps: p => [{ x: [0, 0], J: [[0, -1], [1, 0]] }], span: [3, 3], aL: "GDA step η", a: [0.02, 0.5, 0.01], def: { a: 0.15, b: 0 }, discrete: (p, [x, y]) => [x - p.a * y, y + p.a * x] },
  };
  L.register("phase-portrait", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sys: "pendulum", a: 0.3, b: 0, seeds: null };
    const show = knobs(root, S, 2);
    const la = root.querySelector("[data-lab=a]"), lb = root.querySelector("[data-lab=b]");
    const ia = root.querySelector("input[data-k=a]"), ib = root.querySelector("input[data-k=b]");
    const defaults = () => {
      const D = SYSTEMS[S.sys];
      S.a = D.def.a; S.b = D.def.b; ia.min = D.a[0]; ia.max = D.a[1]; ia.step = D.a[2];
      if (la) la.textContent = D.aL;
      if (ib) { const box = ib.closest("label"); if (D.b) { ib.min = D.b[0]; ib.max = D.b[1]; ib.step = D.b[2]; box.style.display = ""; if (lb) lb.textContent = D.bL; } else box.style.display = "none"; }
      const [W, H] = D.span; S.seeds = [[-0.6 * W, 0.8 * H], [0.5 * W, -0.7 * H], [0.15 * W, 0.15 * H], [-0.2 * W, -0.9 * H], [0.9 * W, 0.5 * H]];
      if (S.sys === "pendulum") S.seeds = [[-6, 2.6], [-2.5, 2.2], [0.5, 2.4], [3, 0.3], [6, -2.6], [2.5, -2.4]];
      show();
    };
    wire(root, S, { clear: () => { S.seeds = []; } }, key => { if (key === "sys") defaults(); });
    defaults();
    let B = null;
    cv.addEventListener("click", e => {
      if (!B) return; const rc = cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      if (px < B.left || px > B.left + B.width || py < B.top || py > B.top + B.height) return;
      S.seeds.push([B.x0 + (px - B.left) / B.width * (B.x1 - B.x0), B.y1 - (py - B.top) / B.height * (B.y1 - B.y0)]);
      if (S.seeds.length > 10) S.seeds.shift();
    });
    function draw() {
      const D = SYSTEMS[S.sys], P = { a: S.a, b: S.b }, f = z => D.f(P, z), [Wd, Hd] = D.span;
      const { k, a, b } = panes(cv, { frac: 0.7, wide: 0.5, narrow: 1.6 });
      B = boxIn(a, -Wd, Wd, -Hd, Hd, 30, 10, 8, 26); B.x0 = -Wd; B.x1 = Wd; B.y0 = -Hd; B.y1 = Hd;
      axes(k, B, { xs: [-Wd, 0, Wd].map(v => Math.round(v * 10) / 10), ys: [-Hd, 0, Hd].map(v => Math.round(v * 10) / 10), xl: S.sys === "pendulum" ? "θ" : "x", yl: S.sys === "pendulum" ? "θ̇" : "y" });
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      // Direction field.
      const nx = 21, ny = 13;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x = -Wd + (i + 0.5) * 2 * Wd / nx, y = -Hd + (j + 0.5) * 2 * Hd / ny, v = f([x, y]);
        const vx = v[0] * B.width / (2 * Wd), vy = -v[1] * B.height / (2 * Hd), m = Math.hypot(vx, vy); if (m < 1e-9) continue;
        const len = 9 * Math.tanh(m / 40) + 3, X = B.X(x), Y = B.Y(y);
        L.arrow(k, X - vx / m * len / 2, Y - vy / m * len / 2, X + vx / m * len / 2, Y + vy / m * len / 2, alpha(C.muted, 0.5), 1.1, 5);
      }
      // Trajectories (RK4) from the seeds, and discrete GDA iterates for the game.
      const h = 0.02;
      S.seeds.forEach(s0 => {
        let z = s0.slice(); const pts = [z];
        for (let i = 0; i < 1500; i++) { z = rk4(f, z, h); if (!isFinite(z[0]) || Math.abs(z[0]) > 4 * Wd || Math.abs(z[1]) > 4 * Hd) break; pts.push(z); }
        path(k, B, pts, C.data, 1.8);
        dot(k, B.X(s0[0]), B.Y(s0[1]), 3.5, C.data);
        if (D.discrete) {
          let q = s0.slice();
          for (let i = 0; i < 60; i++) { q = D.discrete(P, q); if (Math.abs(q[0]) > 4 * Wd) break; dot(k, B.X(q[0]), B.Y(q[1]), 2.2, C.accent); }
        }
      });
      k.restore();
      // Fixed points, coloured by stability.
      const fps = D.fps(P), info = [];
      fps.forEach(F => {
        const [[p, q], [r, s]] = F.J, tr = p + s, det = p * s - q * r, kind = kindOf(tr, det), disc = tr * tr - 4 * det;
        const ev = disc >= 0 ? `${fmt((tr + Math.sqrt(disc)) / 2, 3)}, ${fmt((tr - Math.sqrt(disc)) / 2, 3)}` : `${fmt(tr / 2, 3)} ± ${fmt(Math.sqrt(-disc) / 2, 3)}i`;
        const stable = /^stable/.test(kind);
        if (Math.abs(F.x[0]) <= Wd && Math.abs(F.x[1]) <= Hd) dot(k, B.X(F.x[0]), B.Y(F.x[1]), 6, stable ? C.ink : C.panel, C.ink, 2);
        info.push({ F, tr, det, kind, ev });
      });
      // Trace–determinant chart.
      const T = boxIn(b, -2.5, 2.5, -2, 2.5, 30, 24, 8, 30);
      axes(k, T, { xs: [-2, 0, 2], ys: [-2, 0, 2], xl: "trace", yl: "det" });
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(T.X(-2.5), T.Y(0)); k.lineTo(T.X(2.5), T.Y(0)); k.moveTo(T.X(0), T.Y(-2)); k.lineTo(T.X(0), T.Y(2.5)); k.stroke();
      curve(k, T, t => t * t / 4, -2.5, 2.5, C.muted, 1.4, { dash: [4, 3] });
      label(k, "saddles", T.X(0.5), T.Y(-1.3), { size: 10 });
      label(k, "stable spirals", T.X(-2.4), T.Y(1.75), { size: 10 });
      label(k, "unstable", T.X(0.9), T.Y(1.75), { size: 10 });
      label(k, "nodes", T.X(-2.4), T.Y(0.5), { size: 10 });
      info.forEach(I => dot(k, T.X(Math.max(-2.45, Math.min(2.45, I.tr))), T.Y(Math.max(-1.95, Math.min(2.45, I.det))), 5, C.accent, C.panel));
      label(k, "Jacobian at each fixed point", T.left - 24, T.top - 12, { size: 10 });
      const seen = new Set(), list = info.filter(I => { const key = I.kind + I.ev; if (seen.has(key)) return false; seen.add(key); return true; })
        .map(I => `(${fmt(I.F.x[0], 2)}, ${fmt(I.F.x[1], 2)}): eigenvalues ${I.ev}, <b>${I.kind}</b>`).join("; ");
      out.innerHTML = `${D.name(P)} · ${list} · click to start a trajectory`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- heat vs wave on a string with fixed ends, solved exactly by sine series ----------
  L.register("pde-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eq: "heat", shape: "box", modes: 200, speed: 1 };
    const show = knobs(root, S, 0);
    const NM = 200, NQ = 2000;
    const SHAPES = {
      box: x => (x > 0.4 && x < 0.6 ? 1 : 0),
      pluck: x => (x < 0.3 ? x / 0.3 : (1 - x) / 0.7),
      bump: x => Math.exp(-((x - 0.3) ** 2) / (2 * 0.04 ** 2)),
      two: x => Math.exp(-((x - 0.25) ** 2) / 0.002) - 0.6 * Math.exp(-((x - 0.7) ** 2) / 0.004),
    };
    let b = [], t = 0;
    const coeffs = () => {
      const f = SHAPES[S.shape]; b = [];
      for (let n = 1; n <= NM; n++) { let s = 0; for (let i = 0; i < NQ; i++) { const x = (i + 0.5) / NQ; s += f(x) * Math.sin(n * Math.PI * x); } b.push(2 * s / NQ); }
      t = 0;
    };
    coeffs();
    wire(root, S, { restart: () => { t = 0; } }, key => { if (key === "shape") coeffs(); if (key === "eq") t = 0; show(); });
    const D = 0.01, c = 0.5;
    const amp = n => S.eq === "heat" ? Math.exp(-D * n * n * Math.PI * Math.PI * t) : Math.cos(c * n * Math.PI * t);
    const xs = Array.from({ length: 401 }, (_, i) => i / 400);
    const u = x => { let s = 0; for (let n = 1; n <= S.modes; n++) s += b[n - 1] * amp(n) * Math.sin(n * Math.PI * x); return s; };
    function draw(dt) {
      t += Math.min((dt || 0) / 1000, 0.05) * S.speed;
      if (S.eq === "wave" && t > 40) t = 0;
      if (S.eq === "heat" && t > 60) t = 0;
      const { k, a, b: pb } = panes(cv, { frac: 0.58, wide: 0.44, narrow: 1.5 });
      const A = boxIn(a, 0, 1, -1.25, 1.35, 34, 30, 10, 34);
      axes(k, A, { xs: [0, 0.5, 1], ys: [-1, 0, 1], xl: "x", yl: "" });
      const f0 = SHAPES[S.shape];
      path(k, A, xs.map(x => [x, f0(x)]), alpha(C.muted, 0.6), 1.2, [4, 4]);
      const U = xs.map(u);
      k.save(); k.beginPath(); k.rect(A.left, A.top - 4, A.width, A.height + 8); k.clip();
      path(k, A, xs.map((x, i) => [x, U[i]]), S.eq === "heat" ? C.accent : C.data, 2.4);
      k.restore();
      label(k, S.eq === "heat" ? "heat: uₜ = D uₓₓ, D = 0.01" : "wave: uₜₜ = c² uₓₓ, c = 0.5", A.left, A.top - 14, { size: 11, color: S.eq === "heat" ? C.accent : C.data });
      label(k, "dashed: initial shape", A.left + A.width, A.top - 14, { size: 10, align: "right", color: C.muted });
      // Right: mode amplitudes |bₙ Tₙ(t)| on a log scale.
      const B = boxIn(pb, 0.5, 60.5, -6, 0.3, 42, 30, 10, 34);
      axes(k, B, { xs: [1, 20, 40, 60], ys: [0, -2, -4, -6], fy: v => v === 0 ? "1" : `1e${v}`, xl: "mode n", yl: "", grid: true });
      label(k, "|bₙ Tₙ(t)|, sine-mode amplitudes", B.left, B.top - 14, { size: 11 });
      const bw = Math.max(1, B.width / 60 - 1.5);
      for (let n = 1; n <= 60; n++) {
        const v = Math.abs(b[n - 1] * amp(n)), lv = Math.max(-6, Math.log10(Math.max(v, 1e-9)));
        if (v < 1e-9) continue;
        k.fillStyle = n <= S.modes ? alpha(S.eq === "heat" ? C.accent : C.data, 0.8) : alpha(C.muted, 0.3);
        k.fillRect(B.X(n) - bw / 2, B.Y(lv), bw, B.Y(-6) - B.Y(lv));
      }
      let mx = 0, en = 0; for (let i = 0; i < xs.length; i++) { mx = Math.max(mx, Math.abs(U[i])); en += U[i] * U[i] / (xs.length - 1); }
      const note = S.eq === "heat" ? `mode n decays like e^(−Dn²π²t): mode 1 keeps ${fmt(Math.exp(-D * Math.PI ** 2 * t), 3)} of its start, mode 10 keeps ${Math.exp(-D * 100 * Math.PI ** 2 * t).toExponential(1)}` : `each mode just oscillates, cos(cnπt), so no detail is ever lost; the shape returns every 2/c = 4 time units`;
      out.innerHTML = `t = ${fmt(t, 2)} · max |u| = <b>${fmt(mx, 3)}</b> · ∫u² dx = ${fmt(en, 4)} · ${note} · ${S.modes} of ${NM} modes kept${S.modes < 60 ? " (watch the Gibbs ripples at jumps)" : ""}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });
  function solutionTrace(root, solve) {
    const canvas=root.querySelector("canvas"), input=root.querySelector("input");
    const readout=root.querySelector("[data-role=readout]");
    let result;
    function update() {
      result=solve(Number(input.value));
      readout.textContent=result.message;
    }
    input.addEventListener("input",update);update();
    return {el:root,tick() {
      const {k,W,H}=L.shape(canvas,0.45,0.81);
      const B=L.box(...result.limits,49,24,W-67,H-67);
      axes(k,B,{xs:result.xt,ys:result.yt,xl:result.xlabel,grid:true});
      label(k,result.ylabel,B.left,B.top-10,{size:12});
      result.curves.forEach((pts,i)=>path(k,B,pts,i?C.data:C.accent,2,i?[5,3]:null));
    }};
  }
  const series=(length,fn)=>Array.from({length},(_,i)=>fn(i));

  L.register("resonant-drive",root=>solutionTrace(root,w=>{
    const solution=t=>Math.abs(w-1)<1e-9 ? t*Math.sin(t)/2 : (Math.cos(w*t)-Math.cos(t))/(1-w*w);
    const pts=series(801,i=>[i/20,solution(i/20)]);
    return {limits:[0,40,-21,21],xt:[0,20,40],yt:[-20,0,20],xlabel:"time",ylabel:"displacement from rest",curves:[pts],
      message:"Drive frequency "+w.toFixed(2)+" · natural frequency 1 · x(5π/2) = "+solution(5*Math.PI/2).toFixed(4)};
  }));
  L.register("logistic-orbit",root=>solutionTrace(root,r=>{
    let x=0.217,logSum=0,singular=false;
    const next=()=>{x=r*x*(1-x);};
    for(let i=0;i<1000;i++)next();
    const pts=[];
    for(let i=0;i<5000;i++){
      const slope=Math.abs(r*(1-2*x));
      if(slope===0)singular=true;else logSum+=Math.log(slope);
      if(i<64)pts.push([i,x]);
      next();
    }
    return {limits:[0,63,0,1],xt:[0,20,40,60],yt:[0,0.5,1],xlabel:"iteration after settling",ylabel:"population fraction",curves:[pts],
      message:"r = "+r.toFixed(2)+" · finite-time Lyapunov estimate "+(singular?"−∞":(logSum/5000).toFixed(4))+" · 5,000 measured updates"};
  }));
  L.register("string-eigenmodes",root=>solutionTrace(root,m=>{
    const rank=2*m-1;
    const u=x=>{let sum=0;for(let k=1;k<=rank;k+=2)sum+=4*Math.sin(k*Math.PI*x)/(k*Math.PI)**3;return sum;};
    // Plot the error itself so increasingly accurate shapes stay distinguishable.
    const error=series(201,i=>{const x=i/200;return [x,u(x)-x*(1-x)/2];});
    const extent=Math.max(...error.map(p=>Math.abs(p[1])));
    return {limits:[0,1,-extent*1.1,extent*1.1],xt:[0,0.5,1],yt:[0],xlabel:"position",ylabel:"truncation error (rescaled)",curves:[error],
      message:"Largest mode "+rank+" · midpoint displacement "+u(.5).toFixed(8)+" · sampled max error "+extent.toExponential(3)};
  }));
  L.register("burgers-waves",root=>solutionTrace(root,t=>({
    limits:[-2,3,-0.15,2.2],xt:[-2,0,2],yt:[0,1,2],xlabel:"position",ylabel:"conserved quantity",
    curves:[[[-2,2],[t,2],[t,0],[3,0]],[[-2,0],[0,0],[2*t,2],[3,2]]],
    message:"Time "+t.toFixed(2)+" · solid: compressive shock at x = "+t.toFixed(2)+" · dashed: expanding fan ends at x = "+(2*t).toFixed(2)
  })));
  L.register("harmonic-square",root=>solutionTrace(root,sweeps=>{
    const n=8;
    let u=series(n+1,j=>series(n+1,i=>j===n && i>0 && i<n?1:0));
    for(let t=0;t<sweeps;t++){
      const v=u.map(row=>row.slice());
      for(let j=1;j<n;j++)for(let i=1;i<n;i++)v[j][i]=(u[j-1][i]+u[j+1][i]+u[j][i-1]+u[j][i+1])/4;
      u=v;
    }
    return {limits:[0,1,0,1],xt:[0,0.5,1],yt:[0,0.5,1],xlabel:"height y",ylabel:"temperature along centre column",
      curves:[series(n+1,j=>[j/n,u[j][n/2]])],message:sweeps+" Jacobi sweeps · centre "+u[4][4].toFixed(8)+" · exact equilibrium centre 0.25"};
  }));
  L.register("diffusion-growth",root=>solutionTrace(root,D=>{
    const growth=q=>{
      const tr=-2-(1+D)*q, det=1+(3*D-1)*q+D*q*q;
      return (tr+Math.sqrt(Math.max(0,tr*tr-4*det)))/2;
    };
    const pts=series(201,i=>[i/5,growth(i/5)]);
    const best=pts.reduce((a,b)=>b[1]>a[1]?b:a);
    return {limits:[0,40,Math.min(-1.2,growth(40)),0.8],xt:[0,20,40],yt:[-1,0],xlabel:"squared wavenumber",ylabel:"largest real growth rate",
      curves:[pts,[[0,0],[40,0]]],message:"First diffusivity "+D.toFixed(2)+" · fastest plotted mode q = "+best[0].toFixed(1)+" · rate "+best[1].toFixed(4)+" · dashed: neutral stability"};
  }));
  L.register("rotation-average",root=>solutionTrace(root,power=>{
    const horizon=2**power;
    function means(a){
      let x=.02,hits=0;const pts=[];
      for(let n=1;n<=horizon;n++){
        if(x<.2)hits++;
        x=(x+a)%1;
        if(n>=4&&(n<=64||n%4===0))pts.push([Math.log2(n),hits/n]);
      }
      return pts;
    }
    const irrational=means((Math.sqrt(5)-1)/2),rational=means(.25);
    return {limits:[2,power,0,0.5],xt:[2,power],yt:[0,.2,.5],xlabel:"log₂ sample count",ylabel:"fraction in [0, 0.2)",
      curves:[irrational,rational],message:horizon+" samples · irrational rotation "+irrational.at(-1)[1].toFixed(6)+" · dashed: quarter rotation "+rational.at(-1)[1].toFixed(6)+" · spatial mean 0.2"};
  }));
})();
