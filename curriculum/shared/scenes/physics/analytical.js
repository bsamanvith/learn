// Live figures for the analytical-mechanics chapters (physics/analytical/*): the action, the
// brachistochrone, the double pendulum, phase-space flow and symplectic integration.
// Each registers with learn.js and is used as <figure class="plate" data-scene> in a tour or a playground.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, reduced } = L;
  const G = 9.81;
  const pauser = S => e => { S.paused = !S.paused; e.target.textContent = S.paused ? "Play" : "Pause"; };
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 16, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 21, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 21 + k.measureText(text).width + 14;
    }
  }

  // ======================= Least action =======================

  // ---------- the action of trial paths: stationary at the true one ----------
  const SYS = {
    fall: { T: 2, q: t => 0.5 * G * t * (2 - t), Lg: (q, v) => 0.5 * v * v - G * q, ca: Math.PI ** 2 / 8, cb: Math.PI ** 2 / 2, ylo: -3, yhi: 8, yl: "height y (m)", name: "ball thrown up, caught after T = 2 s" },
    spring: { T: 4, q: t => Math.sin(t) / Math.sin(4), Lg: (q, v) => 0.5 * v * v - 0.5 * q * q, ca: (4 / 4) * ((Math.PI / 4) ** 2 - 1), cb: (4 / 4) * ((2 * Math.PI / 4) ** 2 - 1), ylo: -4, yhi: 3, yl: "position q", name: "oscillator (ω = 1) from q = 0 to q = 1 in T = 4 > π" },
  };
  L.register("la-paths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sys: "fall", a: 1.5, b: 0, t: 0 };
    knobs(root, S, 2); wire(root, S, {}, () => { S.t = 0; });
    function act(Y, sys) { const n = 800, T = sys.T; let s = 0; for (let i = 0; i < n; i++) { const t0 = T * i / n, t1 = T * (i + 1) / n, q = (Y(t0) + Y(t1)) / 2, v = (Y(t1) - Y(t0)) / (t1 - t0); s += sys.Lg(q, v) * (t1 - t0); } return s; }
    function draw(dt) {
      const sys = SYS[S.sys], T = sys.T;
      S.t = reduced() ? T : (S.t + dt / 1000 * 0.8) % (T + 0.8);
      const t = Math.min(S.t, T);
      const Y = s => sys.q(s) + S.a * Math.sin(Math.PI * s / T) + S.b * Math.sin(2 * Math.PI * s / T);
      const P = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.2 }), { k } = P;
      const A = boxIn(P.a, 0, T, sys.ylo, sys.yhi, 40, 22, 12, 36);
      axes(k, A, { xs: [0, T / 2, T], ys: [sys.ylo, 0, sys.yhi].filter((v, i, a) => a.indexOf(v) === i), xl: "time t", yl: sys.yl });
      curve(k, A, sys.q, 0, T, alpha(C.muted, 0.9), 1.8, { dash: [5, 4] });
      curve(k, A, Y, 0, T, C.accent, 2.4);
      dot(k, A.X(0), A.Y(Y(0)), 4, C.ink); dot(k, A.X(T), A.Y(Y(T)), 4, C.ink);
      dot(k, A.X(t), A.Y(Y(t)), 5.5, C.accent, C.panel, 1.5);
      legend(k, [["true path", alpha(C.muted, 0.9), [5, 4]], ["trial path", C.accent]], A.left + 8, P.a.y + 8);
      // right: S − S₀ against a, for the current b
      const S0 = act(sys.q, sys), Sab = act(Y, sys);
      const amax = 3, f = a => sys.ca * a * a + sys.cb * S.b * S.b;
      const lo = Math.min(0, f(amax), sys.cb * S.b * S.b) - 0.5, hi = Math.max(f(amax), f(0)) + 0.8;
      const B = boxIn(P.b, -amax, amax, lo, hi, 44, 22, 12, 36);
      axes(k, B, { xs: [-3, 0, 3], ys: [0, Math.round(hi / 2), Math.floor(hi)].filter((v, i, a) => a.indexOf(v) === i), xl: "coefficient a of sin(πt/T)", yl: "S[trial] − S[true]" });
      k.strokeStyle = alpha(C.line, 0.9); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke(); k.setLineDash([]);
      curve(k, B, f, -amax, amax, C.data, 2.2);
      dot(k, B.X(S.a), B.Y(Sab - S0), 5.5, C.accent, C.panel, 1.5);
      out.innerHTML = `${sys.name} · S[true] = <b>${fmt(S0, 3)}</b> · S[trial] = <b>${fmt(Sab, 3)}</b> · difference <b>${fmt(Sab - S0, 3)}</b> = ${fmt(sys.ca, 3)}a² + ${fmt(sys.cb, 3)}b², with no linear term: the true path is <b>stationary</b>` + (sys.ca < 0 ? `, but bending along sin(πt/T) <b>lowers</b> the action. It is a saddle, not a minimum, because T exceeds π/ω` : `, and here a minimum`);
    }
    return { el: root, tick: draw };
  });

  // ---------- the brachistochrone race ----------
  L.register("la-brach", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.5, t: 0 };
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; key = null; }));
    wire(root, S, { reset: () => { S.t = 0; } });
    const R = (Math.PI ** 2 + 4) / (2 * Math.PI), phE = Math.PI - Math.asin(2 / R);
    const mk = () => [
      ["straight line", alpha(C.muted, 0.95), s => [Math.PI * s, 2 * s]],
      ["circular arc", C.good, s => { const ph = phE * s; return [R - R * Math.cos(ph), R * Math.sin(ph)]; }],
      [`power curve, p = ${fmt(S.p, 2)}`, C.data, s => [Math.PI * s, 2 * Math.pow(s, S.p)]],
      ["cycloid", C.accent, s => { const th = Math.PI * s; return [th - Math.sin(th), 1 - Math.cos(th)]; }],
    ];
    let key, races;
    function build() {
      if (key === S.p) return races; key = S.p;
      races = mk().map(([name, col, f]) => {
        const n = 3000, pts = [], ts = [0]; let t = 0, [px, py] = f(0);
        pts.push([px, py]);
        for (let i = 1; i <= n; i++) { const [x, y] = f(i / n), ds = Math.hypot(x - px, y - py), v0 = Math.sqrt(2 * G * Math.max(py, 0)), v1 = Math.sqrt(2 * G * Math.max(y, 0)); t += v0 + v1 > 0 ? 2 * ds / (v0 + v1) : 0; pts.push([x, y]); ts.push(t); px = x; py = y; }
        return { name, col, pts, ts, T: t };
      });
      return races;
    }
    function at(r, t) { if (t >= r.T) return r.pts.at(-1); let lo = 0, hi = r.ts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; r.ts[m] <= t ? lo = m : hi = m; } return r.pts[lo]; }
    function draw(dt) {
      const rs = build(), Tmax = Math.max(...rs.map(r => r.T));
      S.t = reduced() ? Tmax : (S.t + dt / 1000 * 0.5) % (Tmax + 1);
      const { k, W, H } = shape(cv, 0.5, 0.95);
      // y increases downward in this picture
      const sc = Math.min((W - 60) / Math.PI, (H - 110) / 2.25), Yd = y => 20 + y * sc, Xd = x => 30 + x * sc;
      rs.forEach(r => { k.strokeStyle = r.col; k.lineWidth = 2.2; k.beginPath(); r.pts.forEach(([x, y], i) => i ? k.lineTo(Xd(x), Yd(y)) : k.moveTo(Xd(x), Yd(y))); k.stroke(); });
      dot(k, Xd(0), Yd(0), 5, C.ink); dot(k, Xd(Math.PI), Yd(2), 5, C.ink);
      label(k, "A", Xd(0) - 14, Yd(0) + 4, { size: 12, color: C.ink }); label(k, "B", Xd(Math.PI) + 8, Yd(2) + 4, { size: 12, color: C.ink });
      rs.forEach(r => { const [x, y] = at(r, S.t); dot(k, Xd(x), Yd(y), 6, r.col, C.panel, 1.5); });
      const order = rs.slice().sort((a, b) => a.T - b.T), cols = W > 560 ? 2 : 1;
      order.forEach((r, i) => label(k, `${i + 1}. ${r.name}: ${fmt(r.T, 3)} s`, 30 + (i % cols) * (W / 2), Math.min(H - 8, Yd(2.25) + 22 + Math.floor(i / cols) * 17), { size: 11, color: r.col }));
      out.innerHTML = `bead released from rest at A, sliding without friction to B, 3.14 m across and 2 m down · cycloid <b>${fmt(rs[3].T, 4)}</b> s (exact π√(r/g) = ${fmt(Math.PI * Math.sqrt(1 / G), 4)}) · straight line <b>${fmt(rs[0].T, 4)}</b> s · no other curve beats the cycloid: try every p`;
    }
    return { el: root, tick: draw };
  });

  // ---------- the double pendulum, from its Lagrangian: two copies a hair apart ----------
  function dpRhs([a, b, wa, wb]) {
    const d = a - b, den = 3 - Math.cos(2 * d); // m1 = m2 = 1, l1 = l2 = 1: 2m1 + m2 − m2 cos 2d
    const aa = (-G * 3 * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (wb * wb + wa * wa * Math.cos(d))) / den;
    const bb = (2 * Math.sin(d) * (wa * wa * 2 + G * 2 * Math.cos(a) + wb * wb * Math.cos(d))) / den;
    return [wa, wb, aa, bb];
  }
  function rk4(y, h) {
    const add = (u, v, s) => u.map((x, i) => x + s * v[i]);
    const k1 = dpRhs(y), k2 = dpRhs(add(y, k1, h / 2)), k3 = dpRhs(add(y, k2, h / 2)), k4 = dpRhs(add(y, k3, h));
    return y.map((x, i) => x + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  const dpE = ([a, b, wa, wb]) => wa * wa + 0.5 * wb * wb + wa * wb * Math.cos(a - b) - 2 * G * Math.cos(a) - G * Math.cos(b);
  L.register("la-double", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { th: 120, lgd: -4, paused: false };
    let y1, y2, t, hist, trail, E0;
    function reset() { const a = S.th * Math.PI / 180; y1 = [a, a, 0, 0]; y2 = [a + 10 ** S.lgd, a, 0, 0]; t = 0; hist = []; trail = []; E0 = dpE(y1); }
    knobs(root, S, 1);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    const TMAX = 30;
    function draw(dt) {
      if (!S.paused && t < TMAX) {
        const steps = reduced() ? 3000 : 12, h = (reduced() ? 10 : dt / 1000) / 12;
        for (let i = 0; i < steps && t < TMAX; i++) { y1 = rk4(y1, h); y2 = rk4(y2, h); t += h; }
        const sep = Math.hypot(y1[0] - y2[0], y1[1] - y2[1]);
        hist.push([t, Math.log10(Math.max(sep, 1e-12))]);
        const tip = [Math.sin(y1[0]) + Math.sin(y1[1]), -Math.cos(y1[0]) - Math.cos(y1[1])]; trail.push(tip); if (trail.length > 400) trail.shift();
      }
      const P = panes(cv, { frac: 0.45, wide: 0.48, narrow: 1.7 }), { k } = P;
      const sz = Math.min(P.a.w, P.a.h) / 2 - 12, cx = P.a.x + P.a.w / 2, cy = P.a.y + P.a.h / 2, sc = sz / 2.1;
      k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1.2; k.beginPath(); trail.forEach(([x, yy], i) => i ? k.lineTo(cx + x * sc, cy - yy * sc) : k.moveTo(cx + x * sc, cy - yy * sc)); k.stroke();
      const arm = (y, col) => { const x1 = cx + Math.sin(y[0]) * sc, z1 = cy + Math.cos(y[0]) * sc, x2 = x1 + Math.sin(y[1]) * sc, z2 = z1 + Math.cos(y[1]) * sc; k.strokeStyle = col; k.lineWidth = 2.4; k.beginPath(); k.moveTo(cx, cy); k.lineTo(x1, z1); k.lineTo(x2, z2); k.stroke(); dot(k, x1, z1, 6, col, C.panel, 1.5); dot(k, x2, z2, 6, col, C.panel, 1.5); };
      arm(y2, alpha(C.data, 0.85)); arm(y1, C.accent); dot(k, cx, cy, 3, C.ink);
      const B = boxIn(P.b, 0, TMAX, -12, 1, 44, 22, 12, 36);
      axes(k, B, { xs: [0, 10, 20, 30], ys: [0, -4, -8, -12], fy: v => v ? `1e${v}` : "1", xl: "time (s)", yl: "separation of the two copies (log)" });
      path(k, B, hist, C.accent, 2);
      legend(k, [["pendulum", C.accent], [`copy, θ₁ + 10^${fmt(S.lgd, 1)}`, alpha(C.data, 0.85)]], P.a.x + 4, P.a.y + 8);
      const drift = dpE(y1) - E0;
      out.innerHTML = `start both arms at θ = <b>${fmt(S.th, 0)}°</b>, at rest · t = <b>${fmt(t, 1)}</b> s · separation <b>${fmt(Math.hypot(y1[0] - y2[0], y1[1] - y2[1]), 6)}</b> rad · energy drift (RK4) <b>${fmt(drift, 6)}</b> J of ${fmt(Math.abs(E0), 2)} · ` + (S.th > 60 ? "chaotic: the gap grows exponentially, a straight rising line on this log plot, until it is as large as the motion itself" : "small swings: nearly a sum of two normal modes, and the gap grows only slowly");
    }
    return { el: root, tick: draw };
  });
  // ======================= Hamiltonian mechanics =======================

  // ---------- the Legendre transform: H(p) = max over v of (p v − L(v)) ----------
  const LEG = {
    kinetic: { f: v => 0.5 * v * v, lo: -3, hi: 3, pmax: 3, name: "L = ½v² (m = 1)", exact: "H = ½p²" },
    rel: { f: v => -Math.sqrt(Math.max(0, 1 - v * v)), lo: -0.9999, hi: 0.9999, pmax: 3, name: "L = −√(1 − v²) (relativistic, m = c = 1)", exact: "H = √(1 + p²)" },
    quartic: { f: v => v ** 4 / 4, lo: -2, hi: 2, pmax: 4, name: "L = v⁴/4", exact: "H = ¾|p|^(4/3)" },
    well: { f: v => (v * v - 1) ** 2, lo: -1.8, hi: 1.8, pmax: 4, name: "L = (v² − 1)², not convex", exact: "H is still convex; transforming back gives the convex hull of L" },
  };
  L.register("hm-legendre", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sys: "kinetic", p: 1.2 };
    knobs(root, S, 2); wire(root, S);
    const N = 1600, cache = {};
    function grid(sys) {
      if (cache[sys]) return cache[sys];
      const s = LEG[sys], vs = [], fs = [];
      for (let i = 0; i <= N; i++) { const v = s.lo + (s.hi - s.lo) * i / N; vs.push(v); fs.push(s.f(v)); }
      const sup = p => { let b = -Infinity, bv = 0; for (let i = 0; i <= N; i++) { const g = p * vs[i] - fs[i]; if (g > b) { b = g; bv = vs[i]; } } return [b, bv]; };
      return (cache[sys] = { vs, fs, sup });
    }
    function draw() {
      const s = LEG[S.sys], g = grid(S.sys), p = Math.max(-s.pmax, Math.min(s.pmax, S.p));
      const [Hp, vstar] = g.sup(p), Lv = s.f(vstar);
      const P = panes(cv, { frac: 0.56, wide: 0.5, narrow: 1.7 }), { k } = P;
      // left: L(v), the line p v, and the tangent of slope p, whose intercept is −H
      const fmin = Math.min(...g.fs), fmax = Math.max(...g.fs);
      const ylo = Math.min(fmin, -Hp, p * s.lo, p * s.hi) - 0.3, yhi = Math.max(fmax, 0.5) + 0.3;
      const A = boxIn(P.a, s.lo * 1.05, s.hi * 1.05, ylo, yhi, 40, 34, 12, 36);
      axes(k, A, { xs: [Math.round(s.lo), 0, Math.round(s.hi)], ys: [Math.ceil(ylo), 0, Math.floor(yhi)].filter((v, i, a) => a.indexOf(v) === i), xl: "velocity v", yl: "L(v)" });
      k.strokeStyle = alpha(C.line, 0.9); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(A.X(0), A.top); k.lineTo(A.X(0), A.top + A.height); k.stroke(); k.setLineDash([]);
      path(k, A, g.vs.map((v, i) => [v, g.fs[i]]), C.ink, 2.4);
      curve(k, A, v => p * v, s.lo * 1.05, s.hi * 1.05, alpha(C.data, 0.8), 1.6, { dash: [5, 4] });
      curve(k, A, v => Lv + p * (v - vstar), s.lo * 1.05, s.hi * 1.05, C.accent, 1.8);
      // the gap p v* − L(v*) = H(p)
      k.strokeStyle = C.good; k.lineWidth = 3; k.beginPath(); k.moveTo(A.X(vstar), A.Y(Lv)); k.lineTo(A.X(vstar), A.Y(p * vstar)); k.stroke();
      dot(k, A.X(vstar), A.Y(Lv), 5, C.accent, C.panel, 1.5);
      dot(k, A.X(0), A.Y(-Hp), 5, C.accent, C.panel, 1.5);
      label(k, "−H(p)", A.X(0) + 8, A.Y(-Hp) + 4, { size: 11, color: C.accent });
      legend(k, [["L(v)", C.ink], ["p·v", alpha(C.data, 0.8), [5, 4]], ["gap = H", C.good]], A.left + 8, P.a.y + 8);
      // right: H(p)
      const ps = [], n = 160; for (let i = 0; i <= n; i++) { const q = -s.pmax + 2 * s.pmax * i / n; ps.push([q, g.sup(q)[0]]); }
      const hlo = Math.min(...ps.map(x => x[1])), hhi = Math.max(...ps.map(x => x[1]));
      const B = boxIn(P.b, -s.pmax, s.pmax, hlo - 0.3, hhi + 0.3, 40, 34, 12, 36);
      axes(k, B, { xs: [-s.pmax, 0, s.pmax], ys: [Math.ceil(hlo), Math.floor(hhi)].filter((v, i, a) => a.indexOf(v) === i), xl: "momentum p", yl: "H(p)" });
      path(k, B, ps, C.accent, 2.4);
      curve(k, B, q => Hp + vstar * (q - p), p - 0.8, p + 0.8, alpha(C.ink, 0.6), 1.4, { dash: [4, 3] });
      dot(k, B.X(p), B.Y(Hp), 5.5, C.accent, C.panel, 1.5);
      out.innerHTML = `${s.name} · at p = <b>${fmt(p, 2)}</b> the best velocity is v = <b>${fmt(vstar, 3)}</b>, where L′(v) = p · H(p) = p·v − L(v) = <b>${fmt(Hp, 3)}</b> · the slope of H there is v again: ∂H/∂p = v · ${s.exact}`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Liouville: a disc of pendulum states stretches but keeps its area ----------
  const wrap = q => ((q + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  function pendStep(q, p, h, gam) {
    const f = (q, p) => [p, -Math.sin(q) - gam * p];
    const [a1, b1] = f(q, p), [a2, b2] = f(q + h / 2 * a1, p + h / 2 * b1), [a3, b3] = f(q + h / 2 * a2, p + h / 2 * b2), [a4, b4] = f(q + h * a3, p + h * b3);
    return [q + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), p + h / 6 * (b1 + 2 * b2 + 2 * b3 + b4)];
  }
  L.register("hm-phase", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fric: "none", p0: 1.6, paused: false };
    const R = 0.4, H = 0.02, TMAX = 20;
    let bd, cloud, t, hold;
    const gam = () => (S.fric === "none" ? 0 : 0.2);
    function at(s, T) { let q = Math.cos(2 * Math.PI * s) * R, p = S.p0 + Math.sin(2 * Math.PI * s) * R; for (let u = 0; u < T - 1e-9; u += H) [q, p] = pendStep(q, p, H, gam()); return [q, p]; }
    function reset() {
      t = 0; hold = 0; bd = [];
      for (let i = 0; i < 600; i++) { const s = i / 600; bd.push({ s, q: Math.cos(2 * Math.PI * s) * R, p: S.p0 + Math.sin(2 * Math.PI * s) * R }); }
      const r = rng(7); cloud = [];
      for (let i = 0; i < 700; i++) { const a = 2 * Math.PI * r(), rr = R * Math.sqrt(r()); cloud.push([rr * Math.cos(a), S.p0 + rr * Math.sin(a)]); }
    }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    function refine() {
      let added = 0;
      for (let i = 0; i < bd.length && added < 150 && bd.length < 12000; i++) {
        const a = bd[i], b = bd[(i + 1) % bd.length];
        if (Math.hypot(a.q - b.q, a.p - b.p) > 0.025 && b.s - a.s !== 0) {
          const s = i + 1 < bd.length ? (a.s + b.s) / 2 : (a.s + 1) / 2, [q, p] = at(s, t);
          bd.splice(i + 1, 0, { s, q, p }); added++; i++;
        }
      }
    }
    function area() { let A = 0; for (let i = 0; i < bd.length; i++) { const a = bd[i], b = bd[(i + 1) % bd.length]; A += a.q * b.p - b.q * a.p; } return Math.abs(A) / 2; }
    function draw(dt) {
      if (reduced() && t === 0) { while (t < 12) { const n = 5; for (const b of bd) for (let j = 0; j < n; j++) [b.q, b.p] = pendStep(b.q, b.p, H, gam()); for (const c of cloud) for (let j = 0; j < n; j++) [c[0], c[1]] = pendStep(c[0], c[1], H, gam()); t += n * H; refine(); } }
      else if (!S.paused) {
        if (t < TMAX) {
          const n = Math.max(1, Math.round(Math.min(dt, 50) / 1000 * 1.6 / H));
          for (const b of bd) for (let j = 0; j < n; j++) [b.q, b.p] = pendStep(b.q, b.p, H, gam());
          for (const c of cloud) for (let j = 0; j < n; j++) [c[0], c[1]] = pendStep(c[0], c[1], H, gam());
          t += n * H; refine();
        } else if ((hold += dt) > 2500) reset();
      }
      const { k, W, H: Hh } = shape(cv, 0.52, 0.95);
      const A = boxIn({ x: 0, y: 0, w: W, h: Hh }, -Math.PI, Math.PI, -3, 3, 40, 22, 12, 36);
      axes(k, A, { xs: [-Math.PI, 0, Math.PI], fx: v => (v ? (v > 0 ? "π" : "−π") : "0"), ys: [-3, 0, 3], xl: "angle q", yl: "momentum p" });
      for (const E of [-0.6, 0, 0.5, 1, 1.6, 2.6]) {
        const col = E === 1 ? alpha(C.ink, 0.55) : alpha(C.line, 0.9), lw = E === 1 ? 1.6 : 1;
        for (const sg of [1, -1]) curve(k, A, q => { const v = 2 * (E + Math.cos(q)); return v >= 0 ? sg * Math.sqrt(v) : NaN; }, -Math.PI, Math.PI, col, lw, { n: 400 });
      }
      k.fillStyle = alpha(C.data, 0.55);
      for (const [q, p] of cloud) { const x = A.X(wrap(q)), y = A.Y(p); if (y > A.top && y < A.top + A.height) k.fillRect(x - 1, y - 1, 2, 2); }
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.strokeStyle = C.accent; k.lineWidth = 1.8; k.beginPath();
      let prev = null;
      for (let i = 0; i <= bd.length; i++) { const b = bd[i % bd.length], q = wrap(b.q); if (prev === null || Math.abs(q - prev) > Math.PI) k.moveTo(A.X(q), A.Y(b.p)); else k.lineTo(A.X(q), A.Y(b.p)); prev = q; }
      k.stroke(); k.restore();
      label(k, "separatrix H = 1", A.X(0), A.Y(2) - 7, { size: 11, align: "center", color: alpha(C.ink, 0.7) });
      const A0 = Math.PI * R * R, Ar = area(), g = gam();
      out.innerHTML = `pendulum H = p²/2 − cos q · a disc of 700 states, radius ${R}, centred at p = <b>${fmt(S.p0, 2)}</b> · t = <b>${fmt(t, 1)}</b> · area of the outline <b>${fmt(Ar, 4)}</b>, started at πr² = ${fmt(A0, 4)}` + (g ? ` · with friction the flow has divergence −γ and the area is predicted to be πr²e^(−γt) = <b>${fmt(A0 * Math.exp(-g * t), 4)}</b>: the cloud collapses onto the bottom` : ` · it shears into a long filament, outer states lapping inner ones, yet the area never changes: <b>Liouville</b>`);
    }
    return { el: root, tick: draw };
  });

  // ---------- integrators on the pendulum: Euler spirals out, leapfrog stays on its curve ----------
  const STEP = {
    euler: (q, p, h, F) => [q + h * p, p + h * F(q)],
    leap: (q, p, h, F) => { p += h / 2 * F(q); q += h * p; return [q, p + h / 2 * F(q)]; },
    rk4: (q, p, h, F) => {
      const a1 = p, b1 = F(q), a2 = p + h / 2 * b1, b2 = F(q + h / 2 * a1), a3 = p + h / 2 * b2, b3 = F(q + h / 2 * a2), a4 = p + h * b3, b4 = F(q + h * a3);
      return [q + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), p + h / 6 * (b1 + 2 * b2 + 2 * b3 + b4)];
    },
  };
  const METH = [["Euler", "euler", "bad"], ["RK4", "rk4", "data"], ["leapfrog", "leap", "accent"]];
  L.register("hm-leapfrog", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { h: 0.5, paused: false };
    const F = q => -Math.sin(q), q0 = 2, E0 = -Math.cos(2), TMAX = 300;
    let st, t, hist, trails, acc;
    function reset() { st = METH.map(() => [q0, 0]); t = 0; acc = 0; hist = METH.map(() => []); trails = METH.map(() => []); }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    const En = ([q, p]) => 0.5 * p * p - Math.cos(q);
    function advance(n) {
      for (let j = 0; j < n && t < TMAX; j++) {
        METH.forEach(([, key], i) => { const [q, p] = st[i]; st[i] = Math.abs(p) > 50 ? st[i] : STEP[key](q, p, S.h, F); const tr = trails[i]; tr.push(st[i]); if (tr.length > 260) tr.shift(); });
        t += S.h;
        if (hist[0].length === 0 || t - hist[0].at(-1)[0] > TMAX / 400) METH.forEach((m, i) => hist[i].push([t, Math.log10(Math.max(1e-9, Math.abs(En(st[i]) - E0)))]));
      }
    }
    function draw(dt) {
      if (reduced() && t === 0) advance(1e6);
      else if (!S.paused && t < TMAX) { acc += Math.min(dt, 50) / 1000 * 20; const n = Math.floor(acc / S.h); acc -= n * S.h; advance(n); }
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.25 }), { k } = P;
      const A = boxIn(P.a, -Math.PI, Math.PI, -3.2, 3.2, 40, 22, 12, 36);
      axes(k, A, { xs: [-Math.PI, 0, Math.PI], fx: v => (v ? (v > 0 ? "π" : "−π") : "0"), ys: [-3, 0, 3], xl: "angle q", yl: "momentum p" });
      for (const sg of [1, -1]) curve(k, A, q => { const v = 2 * (E0 + Math.cos(q)); return v >= 0 ? sg * Math.sqrt(v) : NaN; }, -Math.PI, Math.PI, alpha(C.ink, 0.45), 1.4, { n: 400, dash: [4, 4] });
      METH.forEach(([, , ck], i) => {
        const col = C[ck]; k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
        k.strokeStyle = alpha(col, 0.75); k.lineWidth = 1.6; k.beginPath(); let prev = null;
        for (const [q, p] of trails[i]) { const w = wrap(q); if (prev === null || Math.abs(w - prev) > Math.PI) k.moveTo(A.X(w), A.Y(p)); else k.lineTo(A.X(w), A.Y(p)); prev = w; }
        k.stroke(); k.restore();
        const [q, p] = st[i]; if (Math.abs(p) < 3.2) dot(k, A.X(wrap(q)), A.Y(p), 5, col, C.panel, 1.5);
      });
      const B = boxIn(P.b, 0, TMAX, -8, 1, 44, 34, 12, 36);
      axes(k, B, { xs: [0, 100, 200, 300], ys: [0, -2, -4, -6, -8], fy: v => (v ? `1e${v}` : "1"), xl: "time", yl: "energy error |H − H₀| (log)" });
      METH.forEach(([, , ck], i) => path(k, B, hist[i], C[ck], 1.8));
      legend(k, METH.map(([n, , c]) => [n, C[c]]), B.left + 8, P.b.y + 8);
      const e = METH.map((m, i) => En(st[i]) - E0);
      out.innerHTML = `pendulum from q = 2 rad at rest, step h = <b>${fmt(S.h, 2)}</b>, t = <b>${fmt(t, 0)}</b> · energy error: Euler <b>${fmt(e[0], 3)}</b> (it gains energy every step and soon swings over the top) · RK4 <b>${fmt(e[1], 6)}</b> (tiny, but it drifts in one direction) · leapfrog <b>${fmt(e[2], 6)}</b> (larger at first, but bounded forever: it exactly conserves a nearby energy)`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Kepler orbits with three integrators (playground) ----------
  L.register("hm-kepler", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ecc: 0.5, spo: 100, paused: false };
    const F = ([x, y]) => { const r3 = Math.hypot(x, y) ** 3; return [-x / r3, -y / r3]; };
    const ORB = 200;
    let st, t, hist, trails, acc, E0, L0, h;
    const En = s => 0.5 * (s[2] * s[2] + s[3] * s[3]) - 1 / Math.hypot(s[0], s[1]);
    const Lm = s => s[0] * s[3] - s[1] * s[2];
    const step = {
      euler: s => { const [ax, ay] = F(s); return [s[0] + h * s[2], s[1] + h * s[3], s[2] + h * ax, s[3] + h * ay]; },
      leap: s => { let [ax, ay] = F(s); let vx = s[2] + h / 2 * ax, vy = s[3] + h / 2 * ay; const x = s[0] + h * vx, y = s[1] + h * vy; [ax, ay] = F([x, y]); return [x, y, vx + h / 2 * ax, vy + h / 2 * ay]; },
      rk4: s => {
        const f = u => { const [ax, ay] = F(u); return [u[2], u[3], ax, ay]; }, add = (u, v, c) => u.map((x, i) => x + c * v[i]);
        const k1 = f(s), k2 = f(add(s, k1, h / 2)), k3 = f(add(s, k2, h / 2)), k4 = f(add(s, k3, h));
        return s.map((x, i) => x + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      },
    };
    function reset() {
      const e = S.ecc; h = 2 * Math.PI / S.spo;
      const s0 = [1 - e, 0, 0, Math.sqrt((1 + e) / (1 - e))];
      st = METH.map(() => s0.slice()); t = 0; acc = 0; E0 = En(s0); L0 = Lm(s0);
      hist = METH.map(() => []); trails = METH.map(() => []);
    }
    knobs(root, S, 2);
    const intOut = () => { const o = root.querySelector('[data-out="spo"]'); if (o) o.textContent = fmt(S.spo, 0); };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { reset(); intOut(); }));
    wire(root, S, { reset, pause: pauser(S) }); reset(); intOut();
    const TMAX = ORB * 2 * Math.PI;
    function advance(n) {
      for (let j = 0; j < n && t < TMAX; j++) {
        METH.forEach(([, key], i) => { if (Math.hypot(st[i][0], st[i][1]) < 30) st[i] = step[key](st[i]); const tr = trails[i]; if (j % Math.max(1, Math.round(S.spo / 100)) === 0) { tr.push([st[i][0], st[i][1]]); if (tr.length > 900) tr.shift(); } });
        t += h;
        if (hist[0].length === 0 || t - hist[0].at(-1)[0] > TMAX / 500) METH.forEach((m, i) => hist[i].push([t / (2 * Math.PI), Math.log10(Math.max(1e-10, Math.abs(En(st[i]) - E0) / Math.abs(E0)))]));
      }
    }
    function draw(dt) {
      if (reduced() && t === 0) advance(1e7);
      else if (!S.paused && t < TMAX) { acc += Math.min(dt, 50) / 1000 * 2 * Math.PI * 4; const n = Math.floor(acc / h); acc -= n * h; advance(n); }
      const P = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.5 }), { k } = P;
      const e = S.ecc, sc = Math.min((P.a.w - 30) / 2, (P.a.h - 30) / 2) / 1.12, cx = P.a.x + P.a.w / 2, cy = P.a.y + P.a.h / 2;
      const X = x => cx + (x + e) * sc, Y = y => cy - y * sc;
      k.save(); k.beginPath(); k.rect(P.a.x, P.a.y, P.a.w, P.a.h); k.clip();
      const b = Math.sqrt(1 - e * e);
      k.strokeStyle = alpha(C.ink, 0.4); k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath();
      for (let i = 0; i <= 200; i++) { const th = 2 * Math.PI * i / 200, x = Math.cos(th) - e, y = b * Math.sin(th); i ? k.lineTo(X(x), Y(y)) : k.moveTo(X(x), Y(y)); }
      k.stroke(); k.setLineDash([]);
      METH.forEach(([, , ck], i) => { const col = C[ck]; k.strokeStyle = alpha(col, 0.7); k.lineWidth = 1.4; k.beginPath(); trails[i].forEach(([x, y], j) => j ? k.lineTo(X(x), Y(y)) : k.moveTo(X(x), Y(y))); k.stroke(); dot(k, X(st[i][0]), Y(st[i][1]), 5, col, C.panel, 1.5); });
      dot(k, X(0), Y(0), 6, C.ink); k.restore();
      const B = boxIn(P.b, 0, ORB, -9, 1, 44, 34, 12, 36);
      axes(k, B, { xs: [0, 50, 100, 150, 200], ys: [0, -3, -6, -9], fy: v => (v ? `1e${v}` : "1"), xl: "orbits", yl: "relative energy error (log)" });
      METH.forEach(([, , ck], i) => path(k, B, hist[i], C[ck], 1.8));
      legend(k, METH.map(([n, , c]) => [n, C[c]]), B.left + 8, P.b.y + 8);
      const dE = METH.map((m, i) => (En(st[i]) - E0) / Math.abs(E0)), dL = METH.map((m, i) => Lm(st[i]) - L0);
      out.innerHTML = `eccentricity <b>${fmt(e, 2)}</b>, <b>${fmt(S.spo, 0)}</b> steps per orbit, orbit <b>${fmt(t / (2 * Math.PI), 1)}</b> of ${ORB} · relative energy error: Euler <b>${fmt(dE[0], 3)}</b>, RK4 <b>${fmt(dE[1], 3)}</b>, leapfrog <b>${fmt(dE[2], 3)}</b> · angular momentum error: Euler ${fmt(dL[0], 3)}, RK4 ${fmt(dL[1], 3)}, leapfrog <b>${fmt(dL[2], 3)}</b>, exactly conserved because each kick points at the Sun`;
    }
    return { el: root, tick: draw };
  });
})();
