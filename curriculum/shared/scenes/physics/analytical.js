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
  // ======================= Hamiltonian Monte Carlo =======================

  // ---------- 2-D targets: U, its gradient, a plotting box ----------
  const T2 = {
    gauss: (() => { const r = 0.95, d = 1 - r * r; return { name: "correlated Gaussian, ρ = 0.95", box: [-3.5, 3.5, -3.5, 3.5], x0: [-1.5, -1.5],
      U: ([x, y]) => (x * x - 2 * r * x * y + y * y) / (2 * d), g: ([x, y]) => [(x - r * y) / d, (y - r * x) / d] }; })(),
    banana: { name: "banana (curved valley)", box: [-5, 5, -6, 3], x0: [0, 0],
      U: ([x, y]) => x * x / 8 + (y + 0.25 * x * x - 1) ** 2 / (2 * 0.36), g: ([x, y]) => { const e = (y + 0.25 * x * x - 1) / 0.36; return [x / 4 + e * 0.5 * x, e]; } },
    funnel: { name: "Neal's funnel: v ~ N(0, 3²), x ~ N(0, e^v)", box: [-8, 8, -7, 7], x0: [0.5, 0], swap: true,
      U: ([x, v]) => v * v / 18 + 0.5 * x * x * Math.exp(-v) + 0.5 * v, g: ([x, v]) => [x * Math.exp(-v), v / 9 - 0.5 * x * x * Math.exp(-v) + 0.5] },
    mix: { name: "two separated modes", box: [-5, 5, -3, 3], x0: [-2.5, 0],
      U: ([x, y]) => { const a = ((x + 2.5) ** 2 + y * y) / 0.72, b = ((x - 2.5) ** 2 + y * y) / 0.72, m = Math.min(a, b); return m - Math.log(Math.exp(m - a) + Math.exp(m - b)); },
      g: ([x, y]) => { const a = ((x + 2.5) ** 2 + y * y) / 0.72, b = ((x - 2.5) ** 2 + y * y) / 0.72, wa = 1 / (1 + Math.exp(a - b)), wb = 1 - wa; return [(wa * (x + 2.5) + wb * (x - 2.5)) / 0.36, y / 0.36]; } },
  };
  // one sampler transition; returns the proposal path for drawing
  function mcStep(T, kind, z, eps, L, r) {
    const add = (a, b, c) => [a[0] + c * b[0], a[1] + c * b[1]];
    if (kind === "rwm") {
      const y = [z[0] + eps * gauss(r), z[1] + eps * gauss(r)];
      const ok = Math.log(r()) < T.U(z) - T.U(y);
      return { z: ok ? y : z, ok, path: [z, y], grads: 0, div: false };
    }
    if (kind === "mala") {
      const gz = T.g(z), y = [z[0] - eps * eps / 2 * gz[0] + eps * gauss(r), z[1] - eps * eps / 2 * gz[1] + eps * gauss(r)], gy = T.g(y);
      const lq = (a, b, gb) => -((a[0] - b[0] + eps * eps / 2 * gb[0]) ** 2 + (a[1] - b[1] + eps * eps / 2 * gb[1]) ** 2) / (2 * eps * eps);
      const la = T.U(z) - T.U(y) + lq(z, y, gy) - lq(y, z, gz), ok = isFinite(la) && Math.log(r()) < la;
      return { z: ok ? y : z, ok, path: [z, y], grads: 2, div: !isFinite(la) };
    }
    const p0 = [gauss(r), gauss(r)]; let x = z.slice(), p = add(p0, T.g(x), -eps / 2), path = [x];
    for (let i = 0; i < L; i++) { x = add(x, p, eps); path.push(x); if (i < L - 1) p = add(p, T.g(x), -eps); if (!isFinite(x[0] + x[1]) || Math.abs(x[0]) + Math.abs(x[1]) > 1e3) break; }
    p = add(p, T.g(x), -eps / 2);
    const dH = T.U(x) + (p[0] * p[0] + p[1] * p[1]) / 2 - T.U(z) - (p0[0] * p0[0] + p0[1] * p0[1]) / 2;
    const div = !isFinite(dH) || dH > 100, ok = !div && Math.log(r()) < -dH;
    return { z: ok ? x : z, ok, path, grads: L, div, dH };
  }
  // density heat map of e^{−U}, cached per target and size
  const heatCache = {};
  function heat(k, A, T, key) {
    const W = Math.round(A.width), H = Math.round(A.height), id = key + W + "x" + H + C.data;
    if (!heatCache[id]) {
      const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.floor(W / 4)); cv.height = Math.max(1, Math.floor(H / 4));
      const c = cv.getContext("2d"), img = c.createImageData(cv.width, cv.height), [x0, x1, y0, y1] = T.box;
      const col = C.data.match(/\w\w/g) && C.data.startsWith("#") ? C.data.slice(1).match(/\w\w/g).map(h => parseInt(h, 16)) : [40, 110, 140];
      let mx = 0; const vals = [];
      for (let j = 0; j < cv.height; j++) for (let i = 0; i < cv.width; i++) {
        let a = x0 + (x1 - x0) * (i + 0.5) / cv.width, b = y1 - (y1 - y0) * (j + 0.5) / cv.height;
        const v = Math.exp(-T.U(T.swap ? [a, b] : [a, b])); vals.push(v); if (v > mx) mx = v;
      }
      vals.forEach((v, n) => { const t = Math.pow(v / mx, 0.5); img.data.set([col[0], col[1], col[2], Math.round(150 * t)], 4 * n); });
      c.putImageData(img, 0, 0); heatCache[id] = cv;
    }
    k.save(); k.imageSmoothingEnabled = true; k.drawImage(heatCache[id], A.left, A.top, A.width, A.height); k.restore();
  }

  // ---------- the extended space: a 1-D target and its (x, p) phase plane ----------
  L.register("hmc-extended", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eps: 0.15, L: 20, paused: false };
    const U = x => (x * x - 2) ** 2 / 4, gU = x => x * (x * x - 2), H = (x, p) => U(x) + p * p / 2;
    const r = rng(11);
    let x, samples, st, acc, n, lastdH;
    function reset() { x = -1.4; samples = []; acc = 0; n = 0; st = { phase: "kick", t: 0, p0: 0, path: [] }; lastdH = 0; }
    knobs(root, S, 2);
    const intOut = () => { const o = root.querySelector('[data-out="L"]'); if (o) o.textContent = fmt(S.L, 0); };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { reset(); intOut(); }));
    wire(root, S, { reset, pause: pauser(S) }); reset(); intOut();
    function propose() {
      const p0 = gauss(r); let q = x, p = p0 - S.eps / 2 * gU(q); const path = [[q, p0]];
      for (let i = 0; i < S.L; i++) { q += S.eps * p; const pm = i < S.L - 1 ? p - S.eps * gU(q) : p - S.eps / 2 * gU(q); path.push([q, (p + pm) / 2]); p = pm; if (Math.abs(q) > 50) break; }
      const pend = p, dH = H(q, pend) - H(x, p0);
      return { p0, path, q, pend, dH };
    }
    function finish(pr) { n++; lastdH = pr.dH; if (isFinite(pr.dH) && Math.log(r()) < -pr.dH) { x = pr.q; acc++; st.ok = true; } else st.ok = false; samples.push(x); if (samples.length > 4000) samples.shift(); }
    function draw(dt) {
      if (reduced() && n === 0) { for (let i = 0; i < 1500; i++) finish(propose()); st = { phase: "kick", t: 0, path: [] }; }
      else if (!S.paused) {
        st.t += Math.min(dt, 50);
        if (st.phase === "kick" && st.t > 350) { st.pr = propose(); st.phase = "flow"; st.t = 0; }
        else if (st.phase === "flow" && st.t > 700) { finish(st.pr); st.phase = "rest"; st.t = 0; }
        else if (st.phase === "rest" && st.t > 250) { st.phase = "kick"; st.t = 0; for (let i = 0; i < 6; i++) finish(propose()); }
      }
      const P = panes(cv, { frac: 0.58, wide: 0.46, narrow: 1.5 }), { k } = P;
      const A = boxIn(P.a, -2.6, 2.6, -3, 3, 40, 34, 12, 36);
      axes(k, A, { xs: [-2, 0, 2], ys: [-3, 0, 3], xl: "position x", yl: "momentum p" });
      for (const E of [0.25, 0.75, 1.0, 1.5, 2.5, 4]) for (const sg of [1, -1]) curve(k, A, q => { const v = 2 * (E - U(q)); return v >= 0 ? sg * Math.sqrt(v) : NaN; }, -2.6, 2.6, E === 1 ? alpha(C.ink, 0.45) : alpha(C.line, 0.9), E === 1 ? 1.4 : 1, { n: 300 });
      const pr = st.pr;
      if (st.phase === "flow" && pr) {
        k.strokeStyle = alpha(C.accent, 0.7); k.setLineDash([4, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.X(x), A.Y(0)); k.lineTo(A.X(x), A.Y(pr.p0)); k.stroke(); k.setLineDash([]);
        const m = Math.max(1, Math.round(pr.path.length * Math.min(1, st.t / 600)));
        path(k, A, pr.path.slice(0, m), C.accent, 2.2);
        pr.path.slice(0, m).forEach(([a, b]) => dot(k, A.X(a), A.Y(b), 2.5, C.accent));
      }
      dot(k, A.X(x), A.Y(st.phase === "flow" && pr ? pr.p0 : 0), 6, C.ink, C.panel, 1.5);
      legend(k, [[P.narrow ? "H contours" : "contours of H = U(x) + p²/2", alpha(C.line, 0.9)], [P.narrow ? "leapfrog" : "leapfrog path", C.accent]], A.left + 4, P.a.y + 10);
      // right: histogram of the x samples against e^{−U}
      const Z = (() => { let s = 0; for (let i = 0; i < 2000; i++) { const q = -3 + 6 * (i + 0.5) / 2000; s += Math.exp(-U(q)) * 6 / 2000; } return s; })();
      const B = boxIn(P.b, -2.6, 2.6, 0, 0.75, 40, 34, 12, 36);
      axes(k, B, { xs: [-2, 0, 2], ys: [0, 0.5], xl: "x", yl: "density of the x samples" });
      const nb = 40, hist = new Array(nb).fill(0), w = 5.2 / nb; samples.forEach(s => { const i = Math.floor((s + 2.6) / w); if (i >= 0 && i < nb) hist[i]++; });
      k.fillStyle = alpha(C.data, 0.45);
      if (samples.length) hist.forEach((c, i) => { const h = Math.min(0.75, c / samples.length / w); k.fillRect(B.X(-2.6 + i * w) + 0.5, B.Y(h), B.X(w) - B.X(0) - 1, B.Y(0) - B.Y(h)); });
      curve(k, B, q => Math.exp(-U(q)) / Z, -2.6, 2.6, C.accent, 2.2);
      out.innerHTML = `target e^(−U) with U = (x² − 2)²/4, two modes at ±1.41 · each iteration draws a fresh momentum (the dashed jump), then follows H with <b>${fmt(S.L, 0)}</b> leapfrog steps of size <b>${fmt(S.eps, 2)}</b> · last ΔH <b>${fmt(lastdH, 4)}</b> · acceptance <b>${fmt(n ? acc / n : 0, 3)}</b> over ${n} iterations · the bars converge to the curve, and the chain crosses between the modes freely`;
    }
    return { el: root, tick: draw };
  });

  // ---------- 2-D samplers on a target, shared by the tour and the playground ----------
  function samplerScene(root, opts) {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = Object.assign({ target: "gauss", kind: "hmc", eps: 0.2, L: 10, paused: false }, opts.init);
    let r, z, chain, acc, n, grads, div, last, moved;
    function reset() { r = rng(5); const T = T2[S.target]; z = T.x0.slice(); chain = []; acc = 0; n = 0; grads = 0; div = 0; last = null; moved = 0; }
    knobs(root, S, 2);
    const intOut = () => { const o = root.querySelector('[data-out="L"]'); if (o) o.textContent = fmt(S.L, 0); };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { reset(); intOut(); }));
    wire(root, S, { reset, pause: pauser(S) }, reset); reset(); intOut();
    let accT = 0;
    function step() { const T = T2[S.target], res = mcStep(T, S.kind, z, S.eps, Math.round(S.L), r); n++; grads += res.grads; if (res.ok) { acc++; moved += Math.hypot(res.z[0] - z[0], res.z[1] - z[1]); } if (res.div) div++; z = res.z; last = res; chain.push(z); if (chain.length > 3000) chain.shift(); }
    function draw(dt) {
      if (reduced() && n === 0) for (let i = 0; i < 1500; i++) step();
      else if (!S.paused && n < 20000) { accT += Math.min(dt, 50); const per = S.kind === "hmc" ? 60 : 12; while (accT > per) { accT -= per; step(); } }
      const T = T2[S.target], [x0, x1, y0, y1] = T.box;
      const { k, W, H } = shape(cv, opts.ratio || 0.6, 1.05);
      const pad = Math.max(0, (W - 60 - (H - 60) * (x1 - x0) / (y1 - y0)) / 2);
      const A = boxIn({ x: pad, y: 0, w: W - 2 * pad, h: H }, x0, x1, y0, y1, 40, 30, 12, 36);
      heat(k, A, T, S.target);
      axes(k, A, { xs: [x0, 0, x1], ys: [y0, 0, y1], xl: T.swap ? "x" : "x₁", yl: T.swap ? "v" : "x₂" });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.fillStyle = alpha(C.ink, 0.55); chain.forEach(([a, b]) => k.fillRect(A.X(a) - 1, A.Y(b) - 1, 2, 2));
      if (last) path(k, A, last.path, last.ok ? C.accent : alpha(C.bad, 0.8), 1.8, last.ok ? null : [4, 3]);
      k.restore();
      dot(k, A.X(z[0]), A.Y(z[1]), 5.5, C.accent, C.panel, 1.5);
      label(k, T.name, A.left + 4, A.top - 10, { size: 11, color: C.ink });
      const kindName = { rwm: "random-walk Metropolis", mala: "MALA (one Langevin step)", hmc: `HMC, ${Math.round(S.L)} leapfrog steps` }[S.kind];
      out.innerHTML = `${kindName}, step <b>${fmt(S.eps, 2)}</b> · ${n} iterations, ${grads} gradient evaluations · acceptance <b>${fmt(n ? acc / n : 0, 3)}</b> · average distance moved per iteration <b>${fmt(n ? moved / n : 0, 3)}</b>` + (div ? ` · <b>${div}</b> divergent trajectories (energy blew up: the step is too big for the curvature there)` : "") + (opts.note ? ` · ${opts.note(S)}` : "");
    }
    return { el: root, tick: draw };
  }
  L.register("hmc-vs-rwm", root => samplerScene(root, { init: { target: "gauss", kind: "rwm", eps: 0.3, L: 10 }, ratio: 0.62,
    note: S => S.kind === "rwm" ? "the walker shuffles along the narrow ridge; switch to HMC" : "each trajectory sweeps along the ridge, so successive samples are nearly independent" }));
  L.register("hmc-explorer", root => samplerScene(root, { init: { target: "banana", kind: "hmc", eps: 0.15, L: 20 }, ratio: 0.62 }));
  // ======================= Noether's theorem =======================

  // ---------- a particle in a 2-D potential, with its Noether charges ----------
  const soft = (x, y, cx) => Math.sqrt((x - cx) ** 2 + y * y + 0.05);
  const POT = {
    central: { name: "central: V = r²/2 + r⁴/4", V: ([x, y]) => { const r2 = x * x + y * y; return r2 / 2 + r2 * r2 / 4; }, g: ([x, y]) => { const s = 1 + x * x + y * y; return [x * s, y * s]; },
      box: 1.6, q0: [1, 0], p0: [0.3, 0.8], sym: "rotations", keeps: ["E", "L"] },
    xfree: { name: "x-free: V = y²/2 + y⁴/4", V: ([x, y]) => y * y / 2 + y ** 4 / 4, g: ([x, y]) => [0, y + y ** 3],
      box: 1.6, q0: [-1.2, 0.9], p0: [0.35, 0.3], sym: "translations in x", keeps: ["E", "px"], wrap: true },
    neither: { name: "neither: V = x²/2 + 2y² + xy²", V: ([x, y]) => x * x / 2 + 2 * y * y + x * y * y, g: ([x, y]) => [x + y * y, 4 * y + 2 * x * y],
      box: 1.6, q0: [1, 0], p0: [0.3, 0.8], sym: "time translations only", keeps: ["E"] },
    kepler: { name: "Kepler: V = −1/r", V: ([x, y]) => -1 / Math.hypot(x, y), g: ([x, y]) => { const r3 = Math.hypot(x, y) ** 3; return [x / r3, y / r3]; },
      box: 1.8, q0: [0.5, 0], p0: [0, 1.7], vmin: -4, vs: 0.8, sym: "rotations, plus a hidden symmetry that also fixes the ellipse", keeps: ["E", "L"] },
    twocentre: { name: "two centres: V = −1/r₁ − 1/r₂", V: ([x, y]) => -1 / soft(x, y, -0.6) - 1 / soft(x, y, 0.6),
      g: ([x, y]) => { const a = soft(x, y, -0.6) ** 3, b = soft(x, y, 0.6) ** 3; return [(x + 0.6) / a + (x - 0.6) / b, y / a + y / b]; },
      box: 2, q0: [0, 0.9], p0: [1.05, 0], vmin: -4, vs: 1, sym: "time translations only (reflections are discrete, so they give no conserved quantity)", keeps: ["E"] },
  };
  const QN = { E: "energy E", L: "angular momentum L_z", px: "momentum p_x" }, QS = { E: "E", L: "L_z", px: "p_x" };
  function noetherScene(root, opts) {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = Object.assign({ pot: "central", kick: 1, paused: false }, opts.init);
    const h = 0.004, WIN = 30;
    let q, p, t, trail, hist, acc = 0, Q0;
    const charges = (q, p, P) => ({ E: 0.5 * (p[0] * p[0] + p[1] * p[1]) + P.V(q), L: q[0] * p[1] - q[1] * p[0], px: p[0] });
    function reset() {
      const P = POT[S.pot]; q = P.q0.slice(); p = P.p0.map(v => v * S.kick); t = 0; trail = [[q[0], q[1]]]; hist = []; acc = 0; Q0 = charges(q, p, P);
    }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    function advance(n) {
      const P = POT[S.pot];
      for (let i = 0; i < n; i++) {
        let g = P.g(q); p = [p[0] - h / 2 * g[0], p[1] - h / 2 * g[1]]; q = [q[0] + h * p[0], q[1] + h * p[1]]; g = P.g(q); p = [p[0] - h / 2 * g[0], p[1] - h / 2 * g[1]]; t += h;
        if (P.wrap && Math.abs(q[0]) > P.box) { const sh = q[0] > 0 ? -2 * P.box : 2 * P.box; q[0] += sh; trail.push(null); }
        if (i % 5 === 0) { trail.push([q[0], q[1]]); if (trail.length > 2500) trail.shift(); }
        if (i % 10 === 0) { hist.push([t, charges(q, p, P)]); while (hist.length && hist[0][0] < t - WIN) hist.shift(); }
      }
    }
    function draw(dt) {
      const P = POT[S.pot];
      if (reduced() && t === 0) advance(Math.round(WIN / h));
      else if (!S.paused) { acc += Math.min(dt, 50) / 1000 * 1.6; const n = Math.floor(acc / h); acc -= n * h; advance(n); }
      const PN = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.7 }), { k } = PN, b = P.box;
      const side = Math.min(PN.a.w - 52, PN.a.h - 66), A = box(-b, b, -b, b, PN.a.x + (PN.a.w - side) / 2 + 10, PN.a.y + 30, side, side);
      heat(k, A, { U: z => Math.max(P.vmin ?? -1e9, P.V(z)) * (P.vs || 2.2), box: [-b, b, -b, b] }, "pot-" + S.pot);
      axes(k, A, { xs: [-b, 0, b].map(v => +v.toFixed(1)), ys: [-b, 0, b].map(v => +v.toFixed(1)), xl: "x", yl: "y" });
      label(k, P.name, A.left, A.top - 14, { size: 11, color: C.ink });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.strokeStyle = alpha(C.accent, 0.75); k.lineWidth = 1.3; k.beginPath(); let pen = false;
      trail.forEach(z => { if (!z) { pen = false; return; } pen ? k.lineTo(A.X(z[0]), A.Y(z[1])) : k.moveTo(A.X(z[0]), A.Y(z[1])); pen = true; }); k.stroke();
      k.restore();
      dot(k, A.X(q[0]), A.Y(q[1]), 5.5, C.accent, C.panel, 1.5);
      // right: three strip charts of the charges
      const keys = ["E", "L", "px"], sh = (PN.b.h - 10) / 3;
      const rng3 = {};
      keys.forEach((key, i) => {
        const vals = hist.map(([, c]) => c[key] - Q0[key]); let m = 0; vals.forEach(v => { m = Math.max(m, Math.abs(v)); });
        const span = Math.max(0.05, m * 1.15); rng3[key] = m;
        const B = boxIn({ x: PN.b.x, y: PN.b.y + i * sh, w: PN.b.w, h: sh }, Math.max(0, t - WIN), Math.max(WIN, t), -span, span, 50, 22, 10, 20);
        k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
        k.strokeStyle = C.line; k.beginPath(); k.moveTo(B.left, B.top); k.lineTo(B.left, B.top + B.height); k.stroke();
        label(k, `±${fmt(span, 2)}`, B.left - 6, B.top + 4, { align: "right", size: 10, base: "middle" });
        const kept = P.keeps.includes(key), col = kept ? C.good : C.accent;
        path(k, B, hist.map(([tt, c]) => [tt, c[key] - Q0[key]]), col, 1.8);
        label(k, `change in ${PN.narrow ? QS[key] : QN[key]}` + (kept ? ": conserved" : ""), B.left + 4, B.top - 9, { size: 11, color: kept ? C.good : C.ink });
      });
      const verdict = keys.map(key => `${QN[key]} ${P.keeps.includes(key) ? "<b>conserved</b>" : "changes"} (max change ${fmt(rng3[key], 3)})`).join(" · ");
      out.innerHTML = `symmetry: <b>${P.sym}</b> · t = ${fmt(t, 1)} · ${verdict}` + (opts.note ? ` · ${opts.note(S)}` : "");
    }
    return { el: root, tick: draw };
  }
  L.register("noether-orbit", root => noetherScene(root, { init: { pot: "central" } }));
  L.register("noether-explorer", root => noetherScene(root, { init: { pot: "kepler" } }));

  // ---------- gradient descent on f(a, b) = (ab − 1)²: the rescaling symmetry ----------
  L.register("noether-balance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lr: 0.02, paused: false };
    const STARTS = [[2.0, 0.1], [0.12, 2.5], [2.6, 2.2], [0.25, 0.3], [0.9, -0.35]];
    const f = (a, b) => (a * b - 1) ** 2;
    let runs, n, acc = 0;
    function reset() { runs = STARTS.map(z => ({ z: z.slice(), pts: [z.slice()], c0: z[0] * z[0] - z[1] * z[1], dead: false })); n = 0; acc = 0; }
    knobs(root, S, 3);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    const NMAX = () => Math.min(4000, Math.round(25 / S.lr));
    function advance(m) {
      for (let j = 0; j < m && n < NMAX(); j++, n++) runs.forEach(R => {
        if (R.dead) return; const [a, b] = R.z, g = 2 * (a * b - 1); R.z = [a - S.lr * g * b, b - S.lr * g * a];
        if (!isFinite(R.z[0] + R.z[1]) || Math.abs(R.z[0]) + Math.abs(R.z[1]) > 50) R.dead = true; else R.pts.push(R.z.slice());
      });
    }
    const T = { U: ([a, b]) => 3 * f(a, b), box: [-0.5, 3, -0.5, 3] };
    function draw(dt) {
      if (reduced() && n === 0) advance(NMAX());
      else if (!S.paused) { acc += Math.min(dt, 50) / 1000 * NMAX() / 6; const m = Math.floor(acc); acc -= m; advance(m); }
      const { k, W, H } = shape(cv, 0.62, 1.05);
      const side = Math.min(W - 60, H - 60), A = box(-0.5, 3, -0.5, 3, (W - side) / 2 + 12, 24, side, side);
      heat(k, A, T, "balance");
      axes(k, A, { xs: [0, 1, 2, 3], ys: [0, 1, 2, 3], xl: "a", yl: "b" });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      // the valley ab = 1
      k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1.2; k.setLineDash([2, 3]); k.beginPath();
      for (let i = 0; i <= 200; i++) { const a = 0.3 + 2.8 * i / 200; i ? k.lineTo(A.X(a), A.Y(1 / a)) : k.moveTo(A.X(a), A.Y(1 / a)); } k.stroke();
      // the conserved hyperbolas a² − b² = c through each start
      runs.forEach(R => {
        const c = R.c0; k.strokeStyle = alpha(C.data, 0.55); k.lineWidth = 1.2; k.setLineDash([5, 4]); k.beginPath();
        for (let i = 0; i <= 160; i++) { const s = -3 + 6 * i / 160, a = c >= 0 ? Math.sqrt(c) * Math.cosh(s) : Math.sqrt(-c) * Math.sinh(s), b = c >= 0 ? Math.sqrt(c) * Math.sinh(s) : Math.sqrt(-c) * Math.cosh(s); i ? k.lineTo(A.X(a), A.Y(b)) : k.moveTo(A.X(a), A.Y(b)); }
        k.stroke();
      });
      k.setLineDash([]);
      runs.forEach(R => { if (R.dead) path(k, A, R.pts.slice(0, 4), alpha(C.bad, 0.45), 1.2, [3, 3]); else path(k, A, R.pts, C.accent, 1.8); });
      k.restore();
      runs.forEach(R => { dot(k, A.X(R.pts[0][0]), A.Y(R.pts[0][1]), 3.5, C.ink); if (!R.dead) dot(k, A.X(R.z[0]), A.Y(R.z[1]), 5, C.accent, C.panel, 1.5); });
      const nw = W < 500; legend(k, [[nw ? "GD" : "GD path", C.accent], [nw ? "a²−b² fixed" : "a² − b² = const", alpha(C.data, 0.8), [5, 4]], [nw ? "ab = 1" : "minima ab = 1", alpha(C.ink, 0.6), [2, 3]]], nw ? 6 : A.left + 4, 10);
      const R = runs[0], [a, b] = R.z, sharp = 2 * (a * a + b * b);
      const alive = runs.filter(r => !r.dead).length;
      out.innerHTML = `loss (ab − 1)² · step η = <b>${fmt(S.lr, 3)}</b>, ${n} steps · from (2.0, 0.1): a² − b² went from <b>${fmt(R.c0, 3)}</b> to <b>${fmt(a * a - b * b, 3)}</b>, ` +
        `sharpness at the end 2(a² + b²) = <b>${fmt(sharp, 2)}</b> against the stability limit 2/η = ${fmt(2 / S.lr, 2)}` +
        (alive < runs.length ? ` · ${runs.length - alive} run(s) diverged (faint dashes): they started where the loss is too sharp for this step` : "") +
        (S.lr < 0.05 ? " · small steps follow the dashed hyperbolas: gradient flow conserves a² − b², the Noether charge of the rescaling a → sa, b → b/s" : " · large steps shrink a² − b² by 1 − η²g² every step, cutting across the hyperbolas towards the balanced point a = b = 1, where the valley is flattest");
    }
    return { el: root, tick: draw };
  });
})();
