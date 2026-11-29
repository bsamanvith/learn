// Live figures for physics/mechanics/oscillators: damping, resonance, normal modes, and momentum
// in optimisation as a damped oscillator. Each registers with learn.js and is used as
// <figure class="plate" data-scene> in a tour or a playground. Simulations are drawn next to exact answers.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, reduced } = L;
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
  // Exact free response of x'' + 2ζx' + x = 0 from x(0) = 1, x'(0) = 0 (ω = 1).
  function free(z) {
    if (z < 1) { const wd = Math.sqrt(1 - z * z); return { x: t => Math.exp(-z * t) * (Math.cos(wd * t) + z / wd * Math.sin(wd * t)), v: t => -Math.exp(-z * t) * Math.sin(wd * t) / wd }; }
    if (z === 1) return { x: t => Math.exp(-t) * (1 + t), v: t => -t * Math.exp(-t) };
    const s = Math.sqrt(z * z - 1), r1 = -z + s, r2 = -z - s, a = -r2 / (r1 - r2), b = r1 / (r1 - r2);
    return { x: t => a * Math.exp(r1 * t) + b * Math.exp(r2 * t), v: t => a * r1 * Math.exp(r1 * t) + b * r2 * Math.exp(r2 * t) };
  }

  // ---------- damping: under-, critically and over-damped ----------
  L.register("os-damped", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { zeta: 0.15, t: 0 };
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    const T = 25;
    function draw(dt) {
      S.t = reduced() ? T : (S.t + dt / 1000 * 4) % (T + 4);
      const t = Math.min(S.t, T), z = Math.abs(S.zeta - 1) < 1e-9 ? 1 : S.zeta, F = free(z);
      const P = panes(cv, { frac: 0.62, wide: 0.42, narrow: 1.15 }), { k } = P;
      const A = boxIn(P.a, 0, T, -1.1, 1.1, 40, 22, 12, 36);
      axes(k, A, { xs: [0, 5, 10, 15, 20, 25], ys: [-1, 0, 1], xl: "time (units of 1/ω)", yl: "displacement x" });
      k.strokeStyle = alpha(C.line, 0.9); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke(); k.setLineDash([]);
      // the other regimes, faint, for comparison
      [[0.15, "light"], [1, "critical"], [2.5, "heavy"]].forEach(([zz]) => { if (Math.abs(zz - z) > 0.02) curve(k, A, free(zz).x, 0, T, alpha(C.muted, 0.35), 1.2, { n: 400 }); });
      if (z < 1) { curve(k, A, s => Math.exp(-z * s) / Math.sqrt(1 - z * z), 0, T, alpha(C.accent, 0.5), 1.2, { dash: [4, 4] }); curve(k, A, s => -Math.exp(-z * s) / Math.sqrt(1 - z * z), 0, T, alpha(C.accent, 0.5), 1.2, { dash: [4, 4] }); }
      curve(k, A, F.x, 0, t, C.accent, 2.4, { n: 600 });
      dot(k, A.X(t), A.Y(F.x(t)), 5, C.accent, C.panel, 1.5);
      legend(k, [["this ζ", C.accent], ["ζ = 0.15, 1, 2.5", alpha(C.muted, 0.6)], ...(z < 1 ? [["envelope e^(−ζωt)", alpha(C.accent, 0.6), [4, 4]]] : [])], A.left + 8, P.a.y + 8);
      // phase plane
      const B = boxIn(P.b, -1.1, 1.1, -1.1, 1.1, 36, 22, 12, 36);
      axes(k, B, { xs: [-1, 0, 1], ys: [-1, 0, 1], xl: "x", yl: "velocity v" });
      const pts = []; for (let i = 0; i <= 600; i++) { const s = t * i / 600; pts.push([F.x(s), F.v(s)]); }
      path(k, B, pts, C.accent, 2);
      dot(k, B.X(F.x(t)), B.Y(F.v(t)), 5, C.accent, C.panel, 1.5);
      const regime = z < 1 ? "underdamped: rings at ω√(1 − ζ²) inside a decaying envelope" : z === 1 ? "critically damped: fastest return with no overshoot" : "overdamped: creeps back, slower than critical";
      const rate = z <= 1 ? z : z - Math.sqrt(z * z - 1);
      out.innerHTML = `damping ratio ζ = γ/(2√(km)) = <b>${fmt(z, 2)}</b> · ${regime} · slowest decay rate <b>${fmt(rate, 3)}</b> ω` + (z < 1 ? ` · Q = 1/2ζ = <b>${fmt(1 / (2 * z), 1)}</b> · amplitude kept per cycle <b>${fmt(Math.exp(-2 * Math.PI * z / Math.sqrt(1 - z * z)), 3)}</b>` : "");
    }
    return { el: root, tick: draw };
  });

  // ---------- driven oscillator: transient, steady state and the resonance curve ----------
  L.register("os-resonance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { W: 0.9, zeta: 0.1, x: 0, v: 0, t: 0, hist: [] };
    knobs(root, S, 2);
    const restart = () => { S.x = 0; S.v = 0; S.t = 0; S.hist = []; };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", restart));
    wire(root, S, { reset: restart }); restart();
    const amp = (W, z) => 1 / Math.sqrt((1 - W * W) ** 2 + (2 * z * W) ** 2);
    const lag = (W, z) => Math.atan2(2 * z * W, 1 - W * W);
    const SPAN = 60;
    function draw(dt) {
      const n = reduced() ? 2400 : Math.round(dt / 1000 * 12 / 0.005);
      for (let i = 0; i < n; i++) {
        const h = 0.005, f = (x, v, t) => Math.cos(S.W * t) - 2 * S.zeta * v - x;
        const a1 = f(S.x, S.v, S.t), v1 = S.v, a2 = f(S.x + h / 2 * v1, S.v + h / 2 * a1, S.t + h / 2), v2 = S.v + h / 2 * a1;
        const a3 = f(S.x + h / 2 * v2, S.v + h / 2 * a2, S.t + h / 2), v3 = S.v + h / 2 * a2, a4 = f(S.x + h * v3, S.v + h * a3, S.t + h), v4 = S.v + h * a3;
        S.x += h / 6 * (v1 + 2 * v2 + 2 * v3 + v4); S.v += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); S.t += h;
        if (i % 10 === 0) S.hist.push([S.t, S.x]);
      }
      while (S.hist.length && S.hist[0][0] < S.t - SPAN) S.hist.shift();
      const P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.15 }), { k } = P;
      const Am = Math.min(amp(Math.sqrt(Math.max(0, 1 - 2 * S.zeta * S.zeta)), S.zeta), 12) * 1.25 + 0.3;
      const t0 = Math.max(0, S.t - SPAN);
      const A = boxIn(P.a, t0, t0 + SPAN, -Am, Am, 40, 22, 12, 36);
      axes(k, A, { ys: [-Math.floor(Am), 0, Math.floor(Am)], xl: "time →", yl: "response x (static deflection = 1)" });
      curve(k, A, t => Math.cos(S.W * t), t0, S.t, alpha(C.muted, 0.6), 1.2, { n: 600 });
      const steady = t => amp(S.W, S.zeta) * Math.cos(S.W * t - lag(S.W, S.zeta));
      curve(k, A, steady, t0, S.t, alpha(C.data, 0.55), 1.4, { n: 600, dash: [5, 4] });
      path(k, A, S.hist, C.accent, 2.2);
      legend(k, [["response", C.accent], ["steady state", alpha(C.data, 0.8), [5, 4]], ["drive cos Ωt", alpha(C.muted, 0.8)]], A.left + 8, P.a.y + 8);
      // resonance curve
      const Bm = Math.min(amp(Math.sqrt(Math.max(0, 1 - 2 * S.zeta * S.zeta)), S.zeta) * 1.15, 26);
      const B = boxIn(P.b, 0, 2.5, 0, Bm, 36, 22, 12, 36);
      axes(k, B, { xs: [0, 0.5, 1, 1.5, 2, 2.5], ys: [0, 1, Math.floor(Bm)].filter((v, i, a) => a.indexOf(v) === i), xl: "drive frequency Ω/ω", yl: "steady amplitude" });
      [0.05, 0.2, 0.5].forEach(zz => { if (Math.abs(zz - S.zeta) > 0.01) curve(k, B, W => amp(W, zz), 0, 2.5, alpha(C.muted, 0.35), 1.2, { n: 500 }); });
      curve(k, B, W => amp(W, S.zeta), 0, 2.5, C.accent, 2.2, { n: 600 });
      dot(k, B.X(S.W), B.Y(Math.min(amp(S.W, S.zeta), Bm)), 5, C.data, C.panel, 1.5);
      const Wr = S.zeta < Math.SQRT1_2 ? Math.sqrt(1 - 2 * S.zeta * S.zeta) : 0;
      out.innerHTML = `Ω/ω = <b>${fmt(S.W, 2)}</b>, ζ = <b>${fmt(S.zeta, 2)}</b> · steady amplitude <b>${fmt(amp(S.W, S.zeta), 3)}</b> × static · phase lag <b>${fmt(lag(S.W, S.zeta) * 180 / Math.PI, 0)}°</b> · peak at Ω = ω√(1 − 2ζ²) = <b>${fmt(Wr, 3)}</b>ω, height 1/(2ζ√(1 − ζ²)) = <b>${S.zeta < Math.SQRT1_2 ? fmt(1 / (2 * S.zeta * Math.sqrt(1 - S.zeta * S.zeta)), 2) : "1 (no peak)"}</b> · the transient dies in ~1/ζω = ${fmt(1 / S.zeta, 0)}`;
    }
    return { el: root, tick: draw };
  });

  // ---------- two coupled masses: beats and normal modes ----------
  L.register("os-modes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kc: 0.15, start: "one", t: 0, paused: false };
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { reset: () => { S.t = 0; }, pause: pauser(S) }, () => { S.t = 0; });
    function draw(dt) {
      const w1 = 1, w2 = Math.sqrt(1 + 2 * S.kc);
      const [a, b] = S.start === "one" ? [1, 0] : S.start === "same" ? [1, 1] : [1, -1];
      // modes: q1 = (x1 + x2)/2 at w1, q2 = (x1 − x2)/2 at w2
      const q1 = (a + b) / 2, q2 = (a - b) / 2;
      const X1 = t => q1 * Math.cos(w1 * t) + q2 * Math.cos(w2 * t), X2 = t => q1 * Math.cos(w1 * t) - q2 * Math.cos(w2 * t);
      const span = Math.min(160, Math.max(40, 2.2 * 2 * Math.PI / (w2 - w1)));
      if (!S.paused) S.t = reduced() ? span : S.t + dt / 1000 * span / 12;
      if (S.t > span * 1.05) S.t = 0;
      const t = S.t;
      const { k, W, H } = shape(cv, 0.6, 1.25);
      // the springs and masses
      const top = 14, hh = Math.min(70, H * 0.2), cy = top + hh / 2, L0 = 30, R0 = W - 30, sp = (R0 - L0) / 3, sc = sp * 0.22, mw = Math.min(16, sp * 0.14);
      const xs = [L0, L0 + sp + X1(t) * sc, L0 + 2 * sp + X2(t) * sc, R0];
      k.strokeStyle = C.muted; k.lineWidth = 3; k.beginPath(); k.moveTo(L0, top); k.lineTo(L0, top + hh); k.moveTo(R0, top); k.lineTo(R0, top + hh); k.stroke();
      const spring = (xa, xb, col, lw) => { const n = 14; k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); k.moveTo(xa, cy); for (let i = 1; i < n; i++) k.lineTo(xa + (xb - xa) * i / n, cy + (i % 2 ? -8 : 8)); k.lineTo(xb, cy); k.stroke(); };
      spring(xs[0], xs[1] - mw, C.muted, 1.5); spring(xs[1] + mw, xs[2] - mw, C.accent, 1.5 + 6 * S.kc); spring(xs[2] + mw, xs[3], C.muted, 1.5);
      k.fillStyle = C.data; k.fillRect(xs[1] - mw, cy - 16, 2 * mw, 32); k.fillStyle = C.good; k.fillRect(xs[2] - mw, cy - 16, 2 * mw, 32);
      // displacement histories
      const A = box(0, span, -1.15, 1.15, 40, top + hh + 26, W - 54, (H - top - hh - 60) / 2 - 10);
      const B = box(0, span, -1.15, 1.15, 40, A.top + A.height + 22, W - 54, A.height);
      axes(k, A, { ys: [-1, 0, 1], yl: "mass 1" }); axes(k, B, { ys: [-1, 0, 1], yl: "mass 2", xl: "time (units of 1/ω)", xs: [0, Math.round(span / 2), Math.round(span)] });
      curve(k, A, X1, 0, t, C.data, 1.6, { n: 1500 }); curve(k, B, X2, 0, t, C.good, 1.6, { n: 1500 });
      if (S.start === "one") { const env1 = s => Math.abs(Math.cos((w2 - w1) * s / 2)), env2 = s => Math.abs(Math.sin((w2 - w1) * s / 2)); curve(k, A, env1, 0, span, alpha(C.accent, 0.6), 1.2, { dash: [4, 4], n: 400 }); curve(k, B, env2, 0, span, alpha(C.accent, 0.6), 1.2, { dash: [4, 4], n: 400 }); }
      out.innerHTML = `coupling κ = <b>${fmt(S.kc, 2)}</b> · normal modes: in phase at ω₁ = <b>1.000</b>ω (the middle spring never stretches), out of phase at ω₂ = √(1 + 2κ) = <b>${fmt(w2, 3)}</b>ω · ` + (S.start === "one" ? `start one mass only: the energy moves fully to the other mass in π/(ω₂ − ω₁) = <b>${fmt(Math.PI / (w2 - w1), 1)}</b> and back` : `start in a single mode: it stays there forever, at one frequency`);
    }
    return { el: root, tick: draw };
  });

  // ---------- gradient descent with momentum is a damped oscillator ----------
  L.register("os-heavyball", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lgk: 1.5, beta: 0.6, eta: 0.9, paused: false, t: 0 };
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { reset: () => { S.t = 0; }, pause: pauser(S), best: () => { const kap = 10 ** S.lgk; S.beta = ((Math.sqrt(kap) - 1) / (Math.sqrt(kap) + 1)) ** 2; S.eta = 4 / (Math.sqrt(kap) + 1) ** 2 * kap; S.t = 0; root.querySelectorAll("input[data-k]").forEach(el => { el.value = S[el.dataset.k]; const o = root.querySelector(`[data-out="${el.dataset.k}"]`); if (o) o.textContent = fmt(S[el.dataset.k], 2); }); } });
    // f = (μx² + Ly²)/2 with μ = 1, L = κ. Step size η is given in units of 1/L (so η = 1 means 1/L).
    function run(beta, n) {
      const kap = 10 ** S.lgk, eta = S.eta / kap, D = [1, kap];
      let x = [-1, 0.9 / Math.sqrt(kap) * 3], xp = x.slice(); const pts = [x.slice()], fs = [];
      for (let i = 0; i < n; i++) {
        const xn = [0, 1].map(j => x[j] - eta * D[j] * x[j] + beta * (x[j] - xp[j]));
        xp = x; x = xn; pts.push(x.slice()); fs.push(0.5 * (D[0] * x[0] * x[0] + D[1] * x[1] * x[1]));
      }
      return { pts, fs };
    }
    function draw(dt) {
      const N = 300;
      if (!S.paused) S.t = reduced() ? N : Math.min(N, S.t + dt / 1000 * 60);
      const n = Math.floor(S.t), kap = 10 ** S.lgk;
      const gd = run(0, N), hb = run(S.beta, N);
      const P = panes(cv, { frac: 0.55, wide: 0.46, narrow: 1.2 }), { k } = P;
      const ys = 3 / Math.sqrt(kap) * 1.4;
      const A = boxIn(P.a, -1.15, 1.15, -Math.max(ys, 0.4), Math.max(ys, 0.4), 40, 22, 12, 36);
      axes(k, A, { xs: [-1, 0, 1], ys: [], xl: "x (flat direction, curvature μ)", yl: "y (steep, curvature L = κμ)" });
      for (const c of [0.02, 0.08, 0.2, 0.4, 0.7]) { k.strokeStyle = alpha(C.muted, 0.35); k.lineWidth = 1; k.beginPath(); k.ellipse(A.X(0), A.Y(0), (A.X(Math.sqrt(2 * c)) - A.X(0)), (A.Y(0) - A.Y(Math.sqrt(2 * c / kap))), 0, 0, 2 * Math.PI); k.stroke(); }
      const clip = pts => pts.slice(0, n + 1).map(([x, y]) => [Math.max(-3, Math.min(3, x)), Math.max(-3, Math.min(3, y))]);
      path(k, A, clip(gd.pts), alpha(C.data, 0.9), 1.6); path(k, A, clip(hb.pts), C.accent, 1.8);
      legend(k, [["gradient descent", C.data], ["heavy ball (momentum β)", C.accent]], A.left + 8, P.a.y + 8);
      const B = boxIn(P.b, 0, N, -16, 1, 40, 22, 12, 36);
      axes(k, B, { xs: [0, 100, 200, 300], ys: [0, -5, -10, -15], fy: v => v ? `1e${v}` : "1", xl: "iteration", yl: "f(x) (log scale)" });
      const lg = fs => fs.slice(0, n).map((f, i) => [i + 1, Math.min(1, Math.max(-16, Math.log10(Math.max(f, 1e-30))))]);
      path(k, B, lg(gd.fs), C.data, 2); path(k, B, lg(hb.fs), C.accent, 2);
      const bstar = ((Math.sqrt(kap) - 1) / (Math.sqrt(kap) + 1)) ** 2;
      const steps = fs => { const i = fs.findIndex(f => f < 1e-12); return i < 0 ? "> 300" : String(i + 1); };
      out.innerHTML = `κ = L/μ = <b>${fmt(kap, 0)}</b> · step η = <b>${fmt(S.eta, 2)}</b>/L · momentum β = <b>${fmt(S.beta, 2)}</b> · steps to f &lt; 10⁻¹²: gradient descent <b>${steps(gd.fs)}</b>, heavy ball <b>${steps(hb.fs)}</b> · critical damping of the slow direction: β* = ((√κ − 1)/(√κ + 1))² = <b>${fmt(bstar, 3)}</b>, with η = 4κ/(√κ + 1)² /L`;
    }
    return { el: root, tick: draw };
  });
})();
