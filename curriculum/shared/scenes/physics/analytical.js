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
})();
