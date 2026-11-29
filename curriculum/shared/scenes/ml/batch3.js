// Tour and playground figures for computational graphs, forward and reverse mode, a tiny autograd,
// graph neural networks and state-space models. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lg = v => Math.log10(Math.max(1e-300, Math.abs(v)));
  const narrowOf = cv => cv.clientWidth < 600;
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); if (held !== null) move(held, x, y); });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "default"; });
    const stop = () => { if (!start) return; if (held === null && !moved) tap(...start); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  function nodeBox(k, x, y, w, h, title, value, { color = C.ink, fill = C.panel, hot = false } = {}) {
    k.fillStyle = hot ? alpha(C.accent, 0.14) : fill; k.strokeStyle = hot ? C.accent : alpha(C.ink, 0.45); k.lineWidth = hot ? 2 : 1.2;
    k.beginPath(); k.roundRect(x - w / 2, y - h / 2, w, h, 7); k.fill(); k.stroke();
    label(k, title, x, y - 6, { align: "center", base: "middle", size: 11, color: C.muted });
    label(k, value, x, y + 9, { align: "center", base: "middle", size: 12.5, color });
  }
  function arrowLine(k, x0, y0, x1, y1, color, lw = 1.5, head = 7) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw;
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - head * Math.cos(a - 0.4), y1 - head * Math.sin(a - 0.4)); k.lineTo(x1 - head * Math.cos(a + 0.4), y1 - head * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }

  // ---------- Computational graphs tour: values, tangents and adjoints on one graph ----------
  L.register("graph-sweep", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 2, y: 3, mode: "values", tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    // nodes: v1=x, v2=y, v3=v1*v2, v4=sin v1, v5=v3+v4, v6=v5*v2
    const edges = [[0, 2], [1, 2], [0, 3], [2, 4], [3, 4], [4, 5], [1, 5]];
    function compute() {
      const v = [S.x, S.y]; v[2] = v[0] * v[1]; v[3] = Math.sin(v[0]); v[4] = v[2] + v[3]; v[5] = v[4] * v[1];
      const loc = { "0,2": v[1], "1,2": v[0], "0,3": Math.cos(v[0]), "2,4": 1, "3,4": 1, "4,5": v[1], "1,5": v[4] };
      const t = [1, 0]; t[2] = v[1] * t[0] + v[0] * t[1]; t[3] = Math.cos(v[0]) * t[0]; t[4] = t[2] + t[3]; t[5] = v[1] * t[4] + v[4] * t[1];
      const a = [0, 0, 0, 0, 0, 1];
      for (let i = 5; i >= 0; i--) edges.filter(e => e[1] === i).forEach(([p]) => { a[p] += a[i] * loc[`${p},${i}`]; });
      return { v, loc, t, a };
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.2 : 0.42);
      const { v, loc, t, a } = compute();
      const cols = [0.08, 0.32, 0.6, 0.88];
      // narrow screens: the graph flows top to bottom instead of left to right
      const P = (nr ? [[0.2, 0.07], [0.8, 0.07], [0.55, 0.36], [0.18, 0.36], [0.36, 0.64], [0.62, 0.92]] : [[cols[0], 0.28], [cols[0], 0.78], [cols[1], 0.5], [cols[1], 0.14], [cols[2], 0.32], [cols[3], 0.5]]).map(([x, y]) => [x * W, y * (H - 20) + 10]);
      const names = ["v₁ = x", "v₂ = y", "v₃ = v₁·v₂", "v₄ = sin v₁", "v₅ = v₃ + v₄", nr ? "v₆ = v₅·v₂" : "v₆ = v₅·v₂ = f"];
      const bw = nr ? 96 : 104, bh = 40;
      edges.forEach(([p, c]) => {
        const [x0, y0] = P[p], [x1, y1] = P[c], ang = Math.atan2(y1 - y0, x1 - x0);
        const sx = x0 + Math.cos(ang) * bw / 2 * 0.98, sy = y0 + Math.sin(ang) * bh / 2 * 1.1, ex = x1 - Math.cos(ang) * bw / 2, ey = y1 - Math.sin(ang) * bh / 2 * 1.1;
        const back = S.mode === "adjoints";
        if (back) arrowLine(k, ex, ey, sx, sy, alpha(C.accent, 0.75), 1.6); else arrowLine(k, sx, sy, ex, ey, alpha(C.ink, 0.4), 1.4);
        const mx = (sx + ex) / 2, my = (sy + ey) / 2;
        label(k, fmt(loc[`${p},${c}`], 2), mx, my - 5, { align: "center", size: 10.5, color: back ? C.accent : C.muted });
      });
      P.forEach(([x, y], i) => {
        const val = S.mode === "values" ? fmt(v[i], 3) : S.mode === "tangents" ? `ẋ: ${fmt(t[i], 3)}` : `v̄: ${fmt(a[i], 3)}`;
        nodeBox(k, x, y, bw, bh, names[i], val, { hot: (S.mode === "tangents" && i === 0) || (S.mode === "adjoints" && i === 5), color: S.mode === "values" ? C.ink : C.accent });
      });
      const msg = {
        values: `forward pass: each node computes its value from its parents · edge labels are local derivatives ∂child/∂parent at these values · f = <b>${fmt(v[5], 3)}</b>`,
        tangents: `forward mode, seeded with ẋ = 1, ẏ = 0: each tangent is Σ (local derivative × parent tangent) · ∂f/∂x = <b>${fmt(t[5], 4)}</b>`,
        adjoints: `reverse mode, seeded with v̄₆ = 1: each adjoint is Σ over children of (child adjoint × local derivative) · ∂f/∂x = <b>${fmt(a[0], 4)}</b>, ∂f/∂y = <b>${fmt(a[1], 4)}</b> in one sweep`,
      };
      out.innerHTML = msg[S.mode];
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Computational graphs playground: differentiate through a loop ----------
  L.register("newton-unroll", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, iters: 6, x0: 1, method: "newton", tween: null };
    const show = knobs(root, S, 2);
    const oIt = root.querySelector("[data-out=iters]");
    wire(root, S, {}, () => {});
    const M = {
      newton: { g: (x, a) => 0.5 * (x + a / x), gx: (x, a) => 0.5 * (1 - a / (x * x)), ga: (x) => 0.5 / x, name: "Newton: x ← (x + a/x)/2" },
      damped: { g: (x, a) => x - 0.15 * (x * x - a), gx: (x) => 1 - 0.3 * x, ga: () => 0.15, name: "damped: x ← x − 0.15(x² − a)" },
    };
    function draw() {
      if (oIt) oIt.textContent = String(Math.round(S.iters));
      const m = M[S.method], a = S.a, K = Math.round(S.iters), exact = Math.sqrt(a), dexact = 0.5 / exact;
      const xs = [S.x0], ss = [0];
      for (let i = 0; i < 20; i++) { const x = xs[i], s = ss[i]; xs.push(m.g(x, a)); ss.push(m.gx(x, a) * s + m.ga(x, a)); }
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.15 }), k = P.k;
      const A = boxIn(P.a, 0, 20, -16, 1, 46, 18, 10, 34);
      axes(k, A, { xs: [0, 5, 10, 15, 20], ys: [-16, -12, -8, -4, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "iteration k →", yl: "error (log scale)", grid: true });
      path(k, A, xs.map((x, i) => [i, clamp(lg(x - exact), -16, 1)]), C.data, 2);
      path(k, A, ss.map((s, i) => [i, clamp(lg(s - dexact), -16, 1)]), C.accent, 2);
      k.fillStyle = alpha(C.muted, 0.08); k.fillRect(A.X(K), A.top, A.X(20) - A.X(K), A.height);
      dot(k, A.X(K), A.Y(clamp(lg(xs[K] - exact), -16, 1)), 4.5, C.data); dot(k, A.X(K), A.Y(clamp(lg(ss[K] - dexact), -16, 1)), 4.5, C.accent);
      label(k, "|x_k − √a|", A.left + A.width - 4, A.top + 10, { align: "right", color: C.data, size: 11.5 });
      label(k, "|dx_k/da − 1/(2√a)|", A.left + A.width - 4, A.top + 26, { align: "right", color: C.accent, size: 11.5 });
      // right: the unrolled graph, one box per iteration
      const B = P.b, n = K + 2, gap = Math.min(70, (B.w - 20) / Math.max(n, 2)), y0 = B.y + B.h * 0.45;
      label(k, `the recorded graph: ${K} copies of the loop body`, B.x + 6, B.y + 14, { size: 11.5 });
      for (let i = 0; i <= K + 1 && i < 12; i++) {
        const x = B.x + 16 + i * gap;
        if (i > 0) arrowLine(k, x - gap + 14, y0, x - 14, y0, alpha(C.ink, 0.4), 1.2, 5);
        k.fillStyle = i === 0 ? alpha(C.data, 0.2) : i === K + 1 ? alpha(C.accent, 0.2) : alpha(C.ink, 0.08);
        k.beginPath(); k.arc(x, y0, 12, 0, 2 * Math.PI); k.fill();
        label(k, i === 0 ? "a" : i === K + 1 ? "out" : `g`, x, y0 + 1, { align: "center", base: "middle", size: 10.5, color: C.ink });
      }
      if (K + 1 >= 12) label(k, "…", B.x + 16 + 11.5 * gap, y0 - 18, { size: 14 });
      label(k, `x_${K} = ${fmt(xs[K], 10)}  (√a = ${fmt(exact, 10)})`, B.x + 6, y0 + 44, { size: 12, color: C.data });
      label(k, `dx_${K}/da = ${fmt(ss[K], 10)}  (exact ${fmt(dexact, 10)})`, B.x + 6, y0 + 64, { size: 12, color: C.accent });
      label(k, `∂g/∂x at the fixed point = ${fmt(m.gx(exact, a), 3)}`, B.x + 6, y0 + 84, { size: 12 });
      out.innerHTML = `${m.name} · a = <b>${fmt(a, 2)}</b> · after <b>${K}</b> iterations the derivative of the unrolled program is off by <b>${Math.abs(ss[K] - dexact) < 1e-15 ? "0" : Math.abs(ss[K] - dexact).toExponential(1)}</b> · it converges to the implicit-function answer g_a/(1 − g_x) whenever |g_x| &lt; 1 at the fixed point`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Forward/reverse tour: dual numbers give the tangent line exactly ----------
  L.register("dual-tangent", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 0.8, fn: "poly", tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    // dual arithmetic: [a, b] = a + bε
    const dmul = (p, q) => [p[0] * q[0], p[0] * q[1] + p[1] * q[0]], dadd = (p, q) => [p[0] + q[0], p[1] + q[1]];
    const F = {
      poly: { f: x => x * x * x - x, d: X => dadd(dmul(dmul(X, X), X), [-X[0], -X[1]]), txt: "x³ − x", steps: X => { const x2 = dmul(X, X), x3 = dmul(x2, X); return [["x·x", x2], ["x²·x", x3], ["x³ − x", dadd(x3, [-X[0], -X[1]])]]; } },
      sinx: { f: x => Math.sin(3 * x) * x, d: X => dmul([Math.sin(3 * X[0]), 3 * Math.cos(3 * X[0]) * X[1]], X), txt: "x·sin 3x", steps: X => { const s = [Math.sin(3 * X[0]), 3 * Math.cos(3 * X[0]) * X[1]]; return [["sin 3x", s], ["x·sin 3x", dmul(s, X)]]; } },
      gauss: { f: x => Math.exp(-x * x), d: X => { const x2 = dmul(X, X); const e = Math.exp(-x2[0]); return [e, -e * x2[1]]; }, txt: "exp(−x²)", steps: X => { const x2 = dmul(X, X), e = Math.exp(-x2[0]); return [["x·x", x2], ["exp(−x²)", [e, -e * x2[1]]]]; } },
    };
    let B = null;
    drag(cv, { hit: (x, y) => B && Math.abs(x - B.X(S.x)) < 14 ? 1 : null, move: (_, x) => { S.x = clamp(B.x0 + (x - B.left) / B.width * (B.x1 - B.x0), -1.8, 1.8); show(); } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.12 : 0.42);
      const fn = F[S.fn], D = fn.d([S.x, 1]);
      const plotW = nr ? W - 20 : W * 0.58;
      B = box(-2, 2, -2, 2, 40, 14, plotW - 50, (nr ? H * 0.6 : H) - 50); Object.assign(B, { x0: -2, x1: 2 });
      axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [-2, -1, 0, 1, 2], xl: "x (drag the point)", grid: true });
      curve(k, B, fn.f, -2, 2, C.data, 2.4, { n: 300 });
      curve(k, B, x => D[0] + D[1] * (x - S.x), S.x - 0.9, S.x + 0.9, C.accent, 2);
      dot(k, B.X(S.x), B.Y(D[0]), 6, C.accent, C.panel, 2.5);
      const tx = nr ? 20 : plotW + 10, ty = nr ? H * 0.6 + 26 : 24;
      label(k, `run the program on x + ε = ${fmt(S.x, 2)} + 1ε:`, tx, ty, { size: 12, color: C.ink });
      fn.steps([S.x, 1]).forEach(([name, v], i) => label(k, `${name.padEnd(9)} = ${fmt(v[0], 4)} + ${fmt(v[1], 4)}ε`, tx, ty + 24 + 20 * i, { size: 12, color: i === fn.steps([S.x, 1]).length - 1 ? C.accent : C.muted }));
      label(k, "ε² = 0, so every product follows", tx, ty + 104, { size: 11.5 });
      label(k, "the product rule by itself", tx, ty + 120, { size: 11.5 });
      out.innerHTML = `f(x) = ${fn.txt} · f(${fmt(S.x, 2)} + ε) = <b>${fmt(D[0], 4)} + ${fmt(D[1], 4)}ε</b> · the ε part is f′(x) exactly, with no step size: it is the slope of the orange tangent`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Forward/reverse playground: JVP pushes a direction forward, VJP pulls a covector back ----------
  L.register("jvp-vjp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "jvp", s: 0.35, p: [0.3, -0.2], v: [0.6, 0.25], w: [0.5, 0.4] };
    wire(root, S, {}, () => {});
    const knob = root.querySelector("input[data-k=s]"); const so = root.querySelector("[data-out=s]");
    const sync = () => { if (knob) knob.value = S.s; if (so) so.textContent = fmt(S.s, 2); };
    knob?.addEventListener("input", () => { S.s = +knob.value; sync(); }); sync();
    const F = (x, y) => [x + S.s * Math.sin(2.2 * y), y + S.s * Math.sin(2.2 * x)];
    const J = (x, y) => [[1, 2.2 * S.s * Math.cos(2.2 * y)], [2.2 * S.s * Math.cos(2.2 * x), 1]];
    let PA = null, PB = null;
    const toA = (x, y) => [PA.X(x), PA.Y(y)], toB = (x, y) => [PB.X(x), PB.Y(y)];
    const inv = (Bx, x, y) => [Bx.x0 + (x - Bx.left) / Bx.width * (Bx.x1 - Bx.x0), Bx.y1 - (y - Bx.top) / Bx.height * (Bx.y1 - Bx.y0)];
    drag(cv, {
      hit: (x, y) => {
        if (!PA) return null;
        const [px, py] = toA(...S.p);
        if (S.mode === "jvp") { const [vx, vy] = toA(S.p[0] + S.v[0], S.p[1] + S.v[1]); if (Math.hypot(x - vx, y - vy) < 14) return "v"; }
        else { const q = F(...S.p), [wx, wy] = toB(q[0] + S.w[0], q[1] + S.w[1]); if (Math.hypot(x - wx, y - wy) < 14) return "w"; }
        if (Math.hypot(x - px, y - py) < 14) return "p";
        return null;
      },
      move: (h, x, y) => {
        if (h === "p") S.p = inv(PA, x, y).map(v => clamp(v, -1.4, 1.4));
        else if (h === "v") { const q = inv(PA, x, y); S.v = [q[0] - S.p[0], q[1] - S.p[1]]; }
        else { const q = inv(PB, x, y), f = F(...S.p); S.w = [q[0] - f[0], q[1] - f[1]]; }
      },
    });
    function grid(k, Bx, map) {
      k.strokeStyle = alpha(C.ink, 0.16); k.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        const c = i * 0.25;
        [[t => [c, t]], [t => [t, c]]].forEach(([g]) => { k.beginPath(); for (let j = 0; j <= 60; j++) { const t = -1.5 + 3 * j / 60, [u, v] = map(...g(t)), X = Bx.X(u), Y = Bx.Y(v); j ? k.lineTo(X, Y) : k.moveTo(X, Y); } k.stroke(); });
      }
    }
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9, gap: 30 }), k = P.k;
      const sq = (p) => { const s = Math.min(p.w, p.h) - 34; return box(-1.6, 1.6, -1.6, 1.6, p.x + (p.w - s) / 2, p.y + 22, s, s); };
      PA = sq(P.a); PB = sq(P.b); Object.assign(PA, { x0: -1.6, x1: 1.6, y0: -1.6, y1: 1.6 }); Object.assign(PB, { x0: -1.6, x1: 1.6, y0: -1.6, y1: 1.6 });
      label(k, "input space: x", PA.left, PA.top - 8, { size: 12, color: C.ink });
      label(k, "output space: F(x)", PB.left, PB.top - 8, { size: 12, color: C.ink });
      [PA, PB].forEach(Bx => { k.strokeStyle = C.line; k.strokeRect(Bx.left, Bx.top, Bx.width, Bx.height); });
      grid(k, PA, (x, y) => [x, y]);
      k.save(); k.beginPath(); k.rect(PB.left, PB.top, PB.width, PB.height); k.clip(); grid(k, PB, F); k.restore();
      const Jm = J(...S.p), f = F(...S.p);
      const [px, py] = toA(...S.p), [fx, fy] = toB(...f);
      if (S.mode === "jvp") {
        const Jv = [Jm[0][0] * S.v[0] + Jm[0][1] * S.v[1], Jm[1][0] * S.v[0] + Jm[1][1] * S.v[1]];
        arrowLine(k, px, py, ...toA(S.p[0] + S.v[0], S.p[1] + S.v[1]), C.data, 2.4, 9);
        arrowLine(k, fx, fy, ...toB(f[0] + Jv[0], f[1] + Jv[1]), C.accent, 2.4, 9);
        // the true image of the small segment, for comparison
        k.strokeStyle = alpha(C.accent, 0.45); k.setLineDash([4, 4]); k.beginPath();
        for (let j = 0; j <= 30; j++) { const t = j / 30, q = F(S.p[0] + t * S.v[0], S.p[1] + t * S.v[1]); const [X, Y] = toB(...q); j ? k.lineTo(X, Y) : k.moveTo(X, Y); }
        k.stroke(); k.setLineDash([]);
        dot(k, ...toA(S.p[0] + S.v[0], S.p[1] + S.v[1]), 6, C.data, C.panel, 2);
        out.innerHTML = `<b>forward mode (JVP)</b>: drag the teal direction v at x; the orange arrow is J v at F(x), one column of J for the price of one pass. The dashed curve is the image of the segment itself: J v is its tangent. J = [[${fmt(Jm[0][0], 2)}, ${fmt(Jm[0][1], 2)}], [${fmt(Jm[1][0], 2)}, ${fmt(Jm[1][1], 2)}]] · J v = (${fmt(Jv[0], 2)}, ${fmt(Jv[1], 2)})`;
      } else {
        const Jw = [Jm[0][0] * S.w[0] + Jm[1][0] * S.w[1], Jm[0][1] * S.w[0] + Jm[1][1] * S.w[1]];
        // level lines of w·F in the input space: the gradient Jᵀw is perpendicular to them
        k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1;
        const N = 70, vals = []; for (let i = 0; i <= N; i++) { vals.push([]); for (let j = 0; j <= N; j++) { const x = -1.6 + 3.2 * i / N, y = -1.6 + 3.2 * j / N, q = F(x, y); vals[i].push(S.w[0] * q[0] + S.w[1] * q[1]); } }
        for (let lv = -3; lv <= 3; lv += 0.25) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const a = vals[i][j] - lv, b = vals[i + 1][j] - lv, c = vals[i][j + 1] - lv;
          if (a * b < 0) { const t = a / (a - b); k.fillStyle = alpha(C.accent, 0.35); k.fillRect(PA.X(-1.6 + 3.2 * (i + t) / N) - 0.6, PA.Y(-1.6 + 3.2 * j / N) - 0.6, 1.2, 1.2); }
          if (a * c < 0) { const t = a / (a - c); k.fillStyle = alpha(C.accent, 0.35); k.fillRect(PA.X(-1.6 + 3.2 * i / N) - 0.6, PA.Y(-1.6 + 3.2 * (j + t) / N) - 0.6, 1.2, 1.2); }
        }
        arrowLine(k, fx, fy, ...toB(f[0] + S.w[0], f[1] + S.w[1]), C.data, 2.4, 9);
        arrowLine(k, px, py, ...toA(S.p[0] + Jw[0], S.p[1] + Jw[1]), C.accent, 2.4, 9);
        dot(k, ...toB(f[0] + S.w[0], f[1] + S.w[1]), 6, C.data, C.panel, 2);
        out.innerHTML = `<b>reverse mode (VJP)</b>: drag the teal covector w at F(x); the orange arrow is Jᵀw at x, the gradient of w·F, one row of J (as a weighted sum) per pass. The orange dots are level lines of w·F: the gradient is perpendicular to them. Jᵀw = (${fmt(Jw[0], 2)}, ${fmt(Jw[1], 2)})`;
      }
      dot(k, px, py, 6, C.ink, C.panel, 2); dot(k, fx, fy, 5, C.ink);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Tiny autograd tour: broadcasting forward, summing backward ----------
  L.register("broadcast-grad", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 3, n: 4, pick: -1, seed: 1, tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, { reroll: () => { S.seed++; S.pick = -1; } }, () => {});
    let cells = null;
    drag(cv, { hit: () => null, move: () => {}, tap: (x, y) => { if (!cells) return; const c = cells.find(c => x >= c[0] && x <= c[0] + c[2] && y >= c[1] && y <= c[1] + c[3]); S.pick = c ? c[4] : -1; } });
    function grid(k, x, y, rows, cols, cs, vals, { title, color = C.ink, hi = () => false, tag = null, size = null } = {}) {
      if (title) label(k, title, x, y - 8, { size: 11.5, color: C.ink });
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        const X = x + j * cs, Y = y + i * cs, h = hi(i, j);
        k.fillStyle = h ? alpha(C.accent, 0.25) : alpha(C.ink, 0.04); k.fillRect(X + 1, Y + 1, cs - 2, cs - 2);
        k.strokeStyle = alpha(C.ink, 0.25); k.strokeRect(X + 1, Y + 1, cs - 2, cs - 2);
        label(k, vals(i, j), X + cs / 2, Y + cs / 2 + 1, { align: "center", base: "middle", size: size || (cs > 30 ? 12 : 10.5), color });
        if (tag) cells.push([X, Y, cs, cs, tag(i, j)]);
      }
    }
    function draw() {
      const m = Math.round(S.m), n = Math.round(S.n), r = rng(7 + S.seed);
      const G = Array.from({ length: m }, () => Array.from({ length: n }, () => Math.round(4 * r() - 2)));
      const ga = G.map(row => row.reduce((s, v) => s + v, 0)), gb = G[0].map((_, j) => G.reduce((s, row) => s + row[j], 0));
      const Wc = cv.clientWidth || 600, nr = Wc < 600, gapF = 0.35;
      const avail = nr ? Wc - 40 : Wc / 2 - 40;
      const cs = Math.max(22, Math.min(46, avail / (n + 1 + gapF + 0.9)));
      const blockH = 24 + (m + 1 + gapF) * cs;
      const { k, W } = fit(cv, (nr ? 2 * blockH + 44 : blockH + 22) / Wc);
      cells = [];
      const sel = S.pick, rowSel = i => sel >= 0 && sel < 100 && i === sel, colSel = j => sel >= 100 && j === sel - 100;
      const ys = size => Math.min(12, cs * 0.27 * (size || 1));
      // forward block: an addition table, A down the side, B across the top
      const fx = nr ? 20 : 20, fy = 20, g = gapF * cs;
      label(k, "forward: Y = A + B, broadcast", fx, fy - 4, { size: 11.5, color: C.ink });
      const Yx = fx + cs + g, Yy = fy + 8 + cs + g;
      grid(k, Yx, fy + 8, 1, n, cs, (_, j) => `b${j + 1}`, { title: "", hi: (_, j) => colSel(j) });
      grid(k, fx, Yy, m, 1, cs, i => `a${i + 1}`, { title: "", hi: i => rowSel(i) });
      label(k, "+", fx + cs / 2, fy + 8 + cs / 2 + 1, { align: "center", base: "middle", size: 15, color: C.muted });
      grid(k, Yx, Yy, m, n, cs, (i, j) => `a${i + 1}+b${j + 1}`, { title: "", hi: (i, j) => rowSel(i) || colSel(j), size: ys(0.95) });
      // backward block: G with its row sums to the right and its column sums below
      const bx = nr ? 20 : W / 2 + 10, by = nr ? fy + blockH + 30 : fy;
      label(k, "backward: G = ∂L/∂Y", bx, by - 4, { size: 11.5, color: C.ink });
      const Gy = by + 8 + 16;
      grid(k, bx, Gy, m, n, cs, (i, j) => String(G[i][j]), { title: "", hi: (i, j) => rowSel(i) || colSel(j) });
      const ax = bx + n * cs + g;
      label(k, "Ā", ax + cs / 2, Gy - 6, { align: "center", size: 12, color: C.accent });
      grid(k, ax, Gy, m, 1, cs, i => String(ga[i]), { title: "", color: C.accent, hi: i => rowSel(i), tag: i => i });
      const bby = Gy + m * cs + g;
      grid(k, bx, bby, 1, n, cs, (_, j) => String(gb[j]), { title: "", color: C.accent, hi: (_, j) => colSel(j), tag: (_, j) => 100 + j });
      label(k, "B̄", ax + cs / 2, bby + cs / 2 + 1, { align: "center", base: "middle", size: 12, color: C.accent });
      out.innerHTML = sel < 0 ? `A is copied across ${n} column${n === 1 ? "" : "s"} and B down ${m} row${m === 1 ? "" : "s"}, so each entry of A is used ${n} time${n === 1 ? "" : "s"} and each entry of B ${m}. Every use sends back a gradient, and the copies' gradients <b>add</b>: Ā is the row sums of G and B̄ the column sums. Tap an entry of Ā or B̄.`
        : sel < 100 ? `a${sel + 1} was copied into row ${sel + 1} of Y, so Ā${sel + 1} = sum of row ${sel + 1} of G = <b>${ga[sel]}</b>` : `b${sel - 99} was copied into column ${sel - 99} of Y, so B̄${sel - 99} = sum of column ${sel - 99} of G = <b>${gb[sel - 100]}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Tiny autograd playground: what goes wrong in the wrong order ----------
  L.register("backward-order", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { order: "topo", seed: 3 };
    let G = null;
    function build() {
      const r = rng(100 + S.seed), nodes = [{ op: "x", p: [] }, { op: "y", p: [] }];
      const ops = ["+", "×", "sin", "×", "+"];
      for (let i = 2; i < 9; i++) {
        const op = ops[Math.floor(r() * ops.length)];
        const a = Math.floor(r() * i), b = Math.floor(r() * i);
        nodes.push(op === "sin" ? { op, p: [Math.max(a, i - 1 - Math.floor(r() * 2))] } : { op, p: [i - 1 - Math.floor(r() * Math.min(3, i)), b] });
      }
      const v = [0.7, -1.2];
      for (let i = 2; i < nodes.length; i++) { const [a, b] = nodes[i].p; v[i] = nodes[i].op === "+" ? v[a] + v[b] : nodes[i].op === "×" ? v[a] * v[b] : Math.sin(v[a]); }
      const local = (i, which) => { const nd = nodes[i], [a, b] = nd.p; if (nd.op === "+") return 1; if (nd.op === "sin") return Math.cos(v[a]); return which === 0 ? v[b] : v[a]; };
      // depth (longest path from inputs) for layout
      const depth = nodes.map(() => 0); for (let i = 2; i < nodes.length; i++) depth[i] = 1 + Math.max(...nodes[i].p.map(q => depth[q]));
      G = { nodes, v, local, depth, out: nodes.length - 1 };
    }
    function sweep(order) {
      const { nodes, local, out: o } = G, n = nodes.length, g = new Array(n).fill(0); g[o] = 1;
      const children = nodes.map(() => []); nodes.forEach((nd, i) => nd.p.forEach((p, w) => children[p].push([i, w])));
      let seq = [];
      if (order === "topo") seq = [...Array(n).keys()].reverse();
      else if (order === "bfs") { const seen = new Set([o]); let q = [o]; while (q.length) { const t = q.shift(); seq.push(t); nodes[t].p.forEach(p => { if (!seen.has(p)) { seen.add(p); q.push(p); } }); } }
      else if (order === "dfs") { const seen = new Set(); const go = t => { if (seen.has(t)) return; seen.add(t); seq.push(t); nodes[t].p.forEach(go); }; go(o); }
      let work = 0;
      seq.forEach(t => nodes[t].p.forEach((p, w) => { g[p] += g[t] * local(t, w); work++; }));
      return { g, seq, work };
    }
    build();
    wire(root, S, { regen: () => { S.seed++; build(); } }, () => {});
    function draw() {
      const { nodes, depth, v } = G, truth = sweep("topo").g, res = sweep(S.order);
      const nr = narrowOf(cv), maxD = Math.max(...depth), { k, W, H } = fit(cv, nr ? Math.max(1, 0.2 * (maxD + 1)) : 0.42);
      const byD = {}; nodes.forEach((_, i) => { (byD[depth[i]] = byD[depth[i]] || []).push(i); });
      // wide: inputs on the left, output on the right; narrow: inputs at the top, output at the bottom
      const pos = nodes.map((_, i) => { const lvl = byD[depth[i]], j = lvl.indexOf(i), f = depth[i] / Math.max(1, maxD), g = (j + 0.5) / lvl.length;
        return nr ? [40 + (W - 80) * g, 34 + (H - 60) * f] : [44 + (W - 88) * f, 30 + (H - 60) * g]; });
      nodes.forEach((nd, i) => nd.p.forEach(p => { k.strokeStyle = alpha(C.ink, 0.3); k.lineWidth = 1.3; k.beginPath(); k.moveTo(...pos[p]); k.lineTo(...pos[i]); k.stroke(); }));
      let wrong = 0;
      nodes.forEach((nd, i) => {
        const bad = Math.abs(res.g[i] - truth[i]) > 1e-9 * (1 + Math.abs(truth[i])); if (bad) wrong++;
        const [x, y] = pos[i];
        k.fillStyle = bad ? alpha("#d33", 0.18) : alpha(C.class1 || C.data, 0.14); k.strokeStyle = bad ? "#d33" : alpha(C.ink, 0.5); k.lineWidth = bad ? 2 : 1;
        k.beginPath(); k.roundRect(x - 34, y - 19, 68, 38, 7); const tint = k.fillStyle; k.fillStyle = C.panel; k.fill(); k.fillStyle = tint; k.fill(); k.stroke();
        label(k, `${nd.op === "x" || nd.op === "y" ? nd.op : `v${i} ${nd.op}`}`, x, y - 7, { align: "center", base: "middle", size: 10.5 });
        label(k, `ḡ ${fmt(res.g[i], 2)}`, x, y + 8, { align: "center", base: "middle", size: 11, color: bad ? "#d33" : C.ink });
        const step = res.seq.indexOf(i);
        if (step >= 0) label(k, String(step + 1), x + 30, y - 22, { size: 10, color: C.accent, align: "center" });
      });
      const names = { topo: "reverse topological order", bfs: "breadth-first from the output", dfs: "depth-first preorder from the output" };
      out.innerHTML = `${names[S.order]} (orange numbers give the processing order) · <b>${wrong}</b> of ${nodes.length} gradients wrong${wrong ? " (red)" : ""} · true ∂out/∂x = <b>${fmt(truth[0], 4)}</b>, got ${fmt(res.g[0], 4)} · ${S.order === "topo" ? "each node is processed after all of its children, so its gradient is complete when it is passed on" : "some node passed its gradient on before every child had reported"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GNN helpers ----------
  function layoutGraph(n, edges, seed, W = 1, H = 1) {
    const r = rng(seed), P = Array.from({ length: n }, () => [r(), r()]);
    for (let it = 0; it < 300; it++) {
      const F = P.map(() => [0, 0]), kk = 0.6 / Math.sqrt(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d2 = dx * dx + dy * dy + 1e-4, f = kk * kk / d2; F[i][0] += f * dx; F[i][1] += f * dy; F[j][0] -= f * dx; F[j][1] -= f * dy; }
      edges.forEach(([i, j]) => { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.sqrt(dx * dx + dy * dy) + 1e-6, f = d / kk; F[i][0] -= f * dx * 0.1; F[i][1] -= f * dy * 0.1; F[j][0] += f * dx * 0.1; F[j][1] += f * dy * 0.1; });
      const step = 0.02 * (1 - it / 300);
      P.forEach((p, i) => { const m = Math.hypot(...F[i]) + 1e-9; p[0] += step * F[i][0] / m * Math.min(m, 1); p[1] += step * F[i][1] / m * Math.min(m, 1); });
    }
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return P.map(([x, y]) => [(x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1)]);
  }
  function propagate(n, edges, X, hops) {
    const deg = new Array(n).fill(1); edges.forEach(([i, j]) => { deg[i]++; deg[j]++; });
    let F = X.map(r => r.slice());
    for (let h = 0; h < hops; h++) {
      const N = F.map((r, i) => r.map(v => v / deg[i]));
      edges.forEach(([i, j]) => { for (let c = 0; c < F[0].length; c++) { N[i][c] += F[j][c] / Math.sqrt(deg[i] * deg[j]); N[j][c] += F[i][c] / Math.sqrt(deg[i] * deg[j]); } });
      F = N;
    }
    return F;
  }

  // ---------- GNN tour: message passing spreads information one hop per layer ----------
  L.register("message-passing", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { hops: 1, src: 0, tween: null };
    const show = knobs(root, S, 0);
    const edges = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 4], [3, 8], [8, 9], [9, 10], [10, 11], [11, 8], [1, 12], [12, 13]];
    const n = 14, pos = layoutGraph(n, edges, 4);
    let P = null;
    drag(cv, { hit: () => null, move: () => {}, tap: (x, y) => { if (!P) return; let best = -1, bd = 20; P.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0) S.src = best; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.42), hops = Math.round(S.hops);
      P = pos.map(([x, y]) => [30 + x * (W - 60), 24 + y * (H - 50)]);
      const X = Array.from({ length: n }, (_, i) => [i === S.src ? 1 : 0]);
      const F = propagate(n, edges, X, hops).map(r => r[0]);
      // hop distance
      const dist = new Array(n).fill(Infinity); dist[S.src] = 0; const q = [S.src];
      while (q.length) { const t = q.shift(); edges.forEach(([i, j]) => { [[i, j], [j, i]].forEach(([a, b]) => { if (a === t && dist[b] === Infinity) { dist[b] = dist[t] + 1; q.push(b); } }); }); }
      const mx = Math.max(...F, 1e-9);
      edges.forEach(([i, j]) => { k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 1.5; k.beginPath(); k.moveTo(...P[i]); k.lineTo(...P[j]); k.stroke(); });
      P.forEach(([x, y], i) => {
        const v = F[i] / mx;
        k.fillStyle = v > 1e-9 ? alpha(C.accent, 0.12 + 0.85 * Math.sqrt(v)) : alpha(C.ink, 0.06);
        k.strokeStyle = i === S.src ? C.ink : dist[i] <= hops ? C.accent : alpha(C.ink, 0.3); k.lineWidth = i === S.src ? 2.5 : 1.3;
        k.beginPath(); k.arc(x, y, 13, 0, 2 * Math.PI); k.fill(); k.stroke();
        label(k, F[i] > 1e-9 ? fmt(F[i], 2) : "0", x, y + 1, { align: "center", base: "middle", size: 9.5, color: C.ink });
      });
      const reached = dist.filter(d => d <= hops).length, vals = F.filter(v => v > 0), spread = Math.max(...F) - Math.min(...F);
      out.innerHTML = `${hops} layer${hops === 1 ? "" : "s"} of Â = D̃^(−½)(A + I)D̃^(−½) applied to a one-hot feature on the outlined node · it reaches exactly the <b>${reached}</b> nodes within ${hops} hop${hops === 1 ? "" : "s"} (orange rings) · max − min over nodes <b>${fmt(spread, 3)}</b>${hops >= 12 ? " · <b>oversmoothing</b>: every node converges to √(degree) × the same number" : ""} · tap a node to move the source`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GNN tour: Weisfeiler–Lehman colour refinement ----------
  L.register("wl-refine", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pair: "tri", rounds: 0, tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => {});
    const cyc = (k, o = 0) => Array.from({ length: k }, (_, i) => [o + i, o + (i + 1) % k]);
    const PAIRS = {
      tri: { a: { n: 6, e: [...cyc(3), ...cyc(3, 3)] }, b: { n: 6, e: cyc(6) }, names: ["two triangles", "a hexagon"] },
      path: { a: { n: 5, e: [[0, 1], [1, 2], [2, 3], [3, 4]] }, b: { n: 5, e: [[0, 1], [0, 2], [0, 3], [0, 4]] }, names: ["a path", "a star"] },
      deco: { a: { n: 8, e: [...cyc(4), [0, 4], [1, 5], [2, 6], [3, 7]] }, b: { n: 8, e: [...cyc(4), [0, 4], [0, 5], [2, 6], [2, 7]] }, names: ["a square with four hairs", "a square with two pairs"] },
    };
    // fixed layouts in the unit square, so cycles look like cycles
    const ring = (k, cx, cy, rad, a0 = -Math.PI / 2) => Array.from({ length: k }, (_, i) => [cx + rad * Math.cos(a0 + 2 * Math.PI * i / k), cy + rad * Math.sin(a0 + 2 * Math.PI * i / k)]);
    const lay = {
      tri: [[...ring(3, 0.2, 0.55, 0.2), ...ring(3, 0.8, 0.55, 0.2)], ring(6, 0.5, 0.5, 0.45)],
      path: [[[0.05, 0.5], [0.275, 0.5], [0.5, 0.5], [0.725, 0.5], [0.95, 0.5]], [[0.5, 0.5], ...ring(4, 0.5, 0.5, 0.42, -Math.PI / 4)]],
      deco: [[[0.3, 0.3], [0.7, 0.3], [0.7, 0.7], [0.3, 0.7], [0.08, 0.08], [0.92, 0.08], [0.92, 0.92], [0.08, 0.92]],
             [[0.3, 0.3], [0.7, 0.3], [0.7, 0.7], [0.3, 0.7], [0.06, 0.3], [0.3, 0.06], [0.94, 0.7], [0.7, 0.94]]],
    };
    function wl(gs, rounds) {
      let cols = gs.map(g => new Array(g.n).fill(0)), hist = [];
      for (let r = 0; r < rounds; r++) {
        const sigs = gs.map((g, gi) => cols[gi].map((c, v) => `${c}|${g.e.filter(e => e.includes(v)).map(e => cols[gi][e[0] === v ? e[1] : e[0]]).sort((a, b) => a - b).join(",")}`));
        const table = [...new Set(sigs.flat())].sort(); cols = sigs.map(s => s.map(x => table.indexOf(x)));
      }
      return cols;
    }
    const PAL = () => [C.data, C.accent, C.class1 || "#6a4", "#8a5cc2", "#c9a227", "#d35d8a", "#4a8fb8", "#888"];
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.25 : 0.38), p = PAIRS[S.pair], rounds = Math.round(S.rounds);
      const cols = wl([p.a, p.b], rounds), pal = PAL();
      [p.a, p.b].forEach((g, gi) => {
        const bx = nr ? 20 : 20 + gi * W / 2, by = nr ? 24 + gi * H / 2 : 30, bw = nr ? W - 40 : W / 2 - 40, bh = nr ? H / 2 - 50 : H - 70;
        label(k, p.names[gi], bx, by - 8, { size: 12, color: C.ink });
        const P = lay[S.pair][gi].map(([x, y]) => [bx + 16 + x * (bw - 32), by + 16 + y * (bh - 32)]);
        g.e.forEach(([i, j]) => { k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1.5; k.beginPath(); k.moveTo(...P[i]); k.lineTo(...P[j]); k.stroke(); });
        P.forEach(([x, y], i) => { k.fillStyle = pal[cols[gi][i] % pal.length]; k.beginPath(); k.arc(x, y, 11, 0, 2 * Math.PI); k.fill(); label(k, String(cols[gi][i]), x, y + 1, { align: "center", base: "middle", size: 10, color: "#fff" }); });
        const h = {}; cols[gi].forEach(c => { h[c] = (h[c] || 0) + 1; });
        label(k, "colour counts: " + Object.keys(h).sort().map(c => `${c}:${h[c]}`).join("  "), bx, by + bh + 4, { size: 11.5 });
      });
      const ha = JSON.stringify([...cols[0]].sort()), hb = JSON.stringify([...cols[1]].sort());
      out.innerHTML = `after <b>${rounds}</b> round${rounds === 1 ? "" : "s"} of refinement (new colour = old colour + multiset of neighbour colours) · ${ha === hb ? `the colour counts are <b>identical</b>: 1-WL, and so every message-passing GNN, cannot tell these graphs apart${rounds && S.pair !== "tri" ? " yet" : rounds ? ", and more rounds change nothing" : ""}` : "the colour counts <b>differ</b>: 1-WL proves the graphs are different, and a GNN with sum aggregation can too"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GNN playground: propagate features on a community graph, then classify ----------
  L.register("gcn-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { hops: 2, pout: 0.02, noise: 1.2, seed: 1, tween: null };
    const show = knobs(root, S, 2), oH = root.querySelector("[data-out=hops]");
    let G = null;
    function build() {
      const r = rng(31 + S.seed), K = 3, m = 22, n = K * m, y = Array.from({ length: n }, (_, i) => Math.floor(i / m)), edges = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < (y[i] === y[j] ? 0.18 : S.pout)) edges.push([i, j]);
      const mu = [[1, 0], [-0.5, 0.87], [-0.5, -0.87]];
      const X = y.map(c => [mu[c][0] + S.noise * gauss(r), mu[c][1] + S.noise * gauss(r)]);
      const lab = [0, 1, 2].map(c => [c * m, c * m + 1]).flat();
      G = { n, y, edges, X, lab, pos: layoutGraph(n, edges, 5 + S.seed) };
    }
    build();
    wire(root, S, { regen: () => { S.seed++; build(); } }, () => {});
    root.querySelectorAll("input[data-k=pout], input[data-k=noise]").forEach(el => el.addEventListener("change", build));
    function draw() {
      const hops = Math.round(S.hops); if (oH) oH.textContent = String(hops);
      const { n, y, edges, X, lab, pos } = G;
      const F = propagate(n, edges, X, hops);
      // nearest-centroid classifier from the 6 labelled nodes (two per class), on normalised features
      const norm = F.map(r => { const s = Math.hypot(...r) || 1; return r.map(v => v / s); });
      const cen = [0, 1, 2].map(c => { const ids = lab.filter(i => y[i] === c); return [0, 1].map(d => ids.reduce((s, i) => s + norm[i][d], 0) / ids.length); });
      const pred = norm.map(r => { let b = 0, bd = Infinity; cen.forEach((c, j) => { const d = (r[0] - c[0]) ** 2 + (r[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; });
      const test = [...Array(n).keys()].filter(i => !lab.includes(i)), acc = test.filter(i => pred[i] === y[i]).length / test.length;
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.6, wide: 0.45, narrow: 1.5 }), k = P.k;
      const pal = [C.data, C.accent, C.class1 || "#6a4"];
      const gp = pos.map(([x, yy]) => [P.a.x + 14 + x * (P.a.w - 28), P.a.y + 14 + yy * (P.a.h - 28)]);
      edges.forEach(([i, j]) => { k.strokeStyle = y[i] === y[j] ? alpha(C.ink, 0.18) : alpha("#d33", 0.35); k.lineWidth = 1; k.beginPath(); k.moveTo(...gp[i]); k.lineTo(...gp[j]); k.stroke(); });
      gp.forEach(([x, yy], i) => { k.fillStyle = pal[pred[i]]; k.beginPath(); k.arc(x, yy, lab.includes(i) ? 8 : 6, 0, 2 * Math.PI); k.fill(); k.strokeStyle = lab.includes(i) ? C.ink : pred[i] === y[i] ? "transparent" : "#d33"; k.lineWidth = 2; k.stroke(); });
      // right: feature space after propagation
      const all = F.flat(), lim = Math.max(0.3, ...all.map(Math.abs)) * 1.1;
      const B = boxIn(P.b, -lim, lim, -lim, lim, 36, 18, 10, 30);
      axes(k, B, { xs: [-lim, 0, lim].map(v => +v.toFixed(1)), ys: [-lim, 0, lim].map(v => +v.toFixed(1)), xl: "features after Âᵏ (true class colours)" });
      F.forEach((r, i) => { k.fillStyle = alpha(pal[y[i]], 0.8); k.beginPath(); k.arc(B.X(r[0]), B.Y(r[1]), 3.5, 0, 2 * Math.PI); k.fill(); });
      out.innerHTML = `k = <b>${hops}</b> propagation${hops === 1 ? "" : "s"} · 6 labelled nodes of ${n} · test accuracy <b>${fmt(100 * acc, 0)}%</b> (chance 33%) · ${hops === 0 ? "no graph: features alone are noisy" : hops <= 4 ? "averaging over neighbours from the same community cancels the noise" : hops >= 15 ? "oversmoothed: every node's feature is collapsing onto one line, scaled by √degree" : "smoother still"}<br>left: node colour = predicted class, ringed = labelled, red ring = wrong, red edges join communities · right: features coloured by true class`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- SSM tour: a diagonal SSM's kernel, and recurrence = convolution ----------
  L.register("ssm-kernel", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { decay: 0.6, freq: 1.2, ldt: -1, input: "pulse", tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    function draw() {
      const dt = 10 ** S.ldt, lam = [-S.decay, S.freq], T = 80;
      // Ā = exp(Δλ) for a complex λ; kernel K_k = Re(C Ā^k B̄) with C = 1, B = 1
      const ea = Math.exp(dt * lam[0]), Ab = [ea * Math.cos(dt * lam[1]), ea * Math.sin(dt * lam[1])];
      const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
      const den = lam[0] * lam[0] + lam[1] * lam[1], num = [Ab[0] - 1, Ab[1]];
      const Bb = [(num[0] * lam[0] + num[1] * lam[1]) / den, (num[1] * lam[0] - num[0] * lam[1]) / den];
      const K = []; let P = Bb.slice(); for (let i = 0; i < T; i++) { K.push(P[0]); P = mul(P, Ab); }
      const x = Array.from({ length: T }, (_, t) => S.input === "pulse" ? (t === 5 ? 1 : 0) : S.input === "step" ? (t >= 5 ? 1 : 0) : (t % 17 === 3 ? 1 : t % 17 === 9 ? -1 : 0));
      const y = x.map((_, t) => { let s = 0; for (let j = 0; j <= t; j++) s += K[j] * x[t - j]; return s; });
      const Pn = panes(cv, { frac: 0.5, wide: 0.4, narrow: 1.15 }), k = Pn.k;
      const km = Math.max(...K.map(Math.abs), 1e-9);
      const A = boxIn(Pn.a, 0, T, -km * 1.15, km * 1.15, 44, 18, 8, 32);
      axes(k, A, { xs: [0, 20, 40, 60, 80], ys: [0], xl: "lag k →", yl: "kernel K_k = C Āᵏ B̄" });
      K.forEach((v, i) => { k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(i), A.Y(0)); k.lineTo(A.X(i), A.Y(v)); k.stroke(); });
      const ym = Math.max(1e-9, ...y.map(Math.abs)) * 1.15;
      const B = boxIn(Pn.b, 0, T, -ym, ym, 44, 18, 8, 32);
      axes(k, B, { xs: [0, 20, 40, 60, 80], ys: [0], xl: "time t →", yl: "output y · input x (grey)" });
      x.forEach((v, i) => { if (v) { k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 3; k.beginPath(); k.moveTo(B.X(i), B.Y(0)); k.lineTo(B.X(i), B.Y(0.85 * ym / 1.15 * v)); k.stroke(); } });
      path(k, B, y.map((v, i) => [i, v]), C.data, 2.2);
      const half = Math.log(2) / (dt * S.decay);
      out.innerHTML = `λ = <b>${fmt(lam[0], 2)} + ${fmt(lam[1], 2)}i</b>, step Δ = <b>${fmt(dt, 3)}</b> · Ā = e^(Δλ) has modulus <b>${fmt(ea, 4)}</b> · memory half-life ≈ <b>${half > 1e4 ? "∞" : fmt(half, 0)}</b> steps · the output is the input convolved with the kernel, which is also what the recurrence h ← Āh + B̄x computes step by step`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- SSM playground: HiPPO-LegS remembers the whole history in N numbers ----------
  L.register("hippo-memory", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { N: 16, sig: "mix", speed: 1, tween: null };
    const show = knobs(root, S, 0);
    const SIG = {
      mix: s => Math.sin(12 * s) + 0.5 * Math.cos(31 * s) * (s > 0.5),
      steps: s => (s < 0.2 ? 0.2 : s < 0.45 ? 1 : s < 0.7 ? -0.6 : 0.5),
      chirp: s => Math.sin(40 * s * s),
      spikes: s => Math.exp(-((s - 0.15) ** 2) / 0.0004) - Math.exp(-((s - 0.6) ** 2) / 0.0004) + 0.6 * Math.exp(-((s - 0.85) ** 2) / 0.001),
    };
    const T = 1500;
    let A = null, Bv = null, c = null, step = 0, curN = 0;
    function reset() {
      const N = Math.round(S.N); curN = N;
      A = Array.from({ length: N }, (_, n) => Array.from({ length: N }, (_, kk) => n > kk ? -Math.sqrt((2 * n + 1) * (2 * kk + 1)) : n === kk ? -(n + 1) : 0));
      Bv = Array.from({ length: N }, (_, n) => Math.sqrt(2 * n + 1)); c = new Array(N).fill(0); step = 0;
    }
    reset();
    wire(root, S, { restart: reset }, () => reset());
    root.querySelector("input[data-k=N]")?.addEventListener("input", reset);
    function advance() {
      const N = curN, f = SIG[S.sig];
      step++; const kk = step, fk = f(kk / T);
      // bilinear: (I − A/2k) c_new = (I + A/2k) c + B f / k ; I − A/2k is lower triangular
      const rhs = c.map((_, n) => { let s = c[n]; for (let j = 0; j <= n; j++) s += A[n][j] * c[j] / (2 * kk); return s + Bv[n] * fk / kk; });
      const nc = new Array(N);
      for (let n = 0; n < N; n++) { let s = rhs[n]; for (let j = 0; j < n; j++) s += A[n][j] * nc[j] / (2 * kk); nc[n] = s / (1 - A[n][n] / (2 * kk)); }
      c = nc;
    }
    function legendre(N, x) { const P = [1, x]; for (let n = 1; n < N - 1; n++) P.push(((2 * n + 1) * x * P[n] - n * P[n - 1]) / (n + 1)); return P.slice(0, N); }
    function draw() {
      for (let i = 0; i < 6 * S.speed && step < T; i++) advance();
      const t = step / T, f = SIG[S.sig], N = curN;
      const { k, W, H } = fit(cv, narrowOf(cv) ? 0.8 : 0.36);
      const B = box(0, 1, -1.8, 1.8, 44, 16, W - 60, H - 52);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-1, 0, 1], xl: narrowOf(cv) ? "time s →" : "time s (the stream so far ends at the dashed line) →", grid: true });
      curve(k, B, f, 0, Math.max(t, 1e-3), alpha(C.ink, 0.45), 2, { n: 400 });
      let err = 0, cnt = 0;
      if (step > 2) {
        const pts = []; for (let i = 0; i <= 300; i++) { const s = t * i / 300, P = legendre(N, 2 * s / t - 1); let v = 0; for (let n = 0; n < N; n++) v += c[n] * Math.sqrt(2 * n + 1) * P[n]; pts.push([s, clamp(v, -1.8, 1.8)]); err += (v - f(s)) ** 2; cnt++; }
        path(k, B, pts, C.accent, 2.2);
      }
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(t), B.top); k.lineTo(B.X(t), B.top + B.height); k.stroke(); k.setLineDash([]);
      out.innerHTML = `state size N = <b>${N}</b> numbers · streamed <b>${step}</b> of ${T} samples · grey: the signal so far · orange: the whole history reconstructed from the current state alone · RMS error <b>${cnt ? fmt(Math.sqrt(err / cnt), 3) : "…"}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
