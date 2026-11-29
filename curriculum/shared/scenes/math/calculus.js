// Scenes for the multivariable calculus chapters: the chain rule, matrix calculus, Jacobians and Hessians, and Taylor series.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, sliders and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, curve, path, tweenTo, stepTween } = L;

  // ---------- helpers ----------
  const norm = ([x, y]) => Math.hypot(x, y);
  const v2s = (v, d = 2) => `(${fmt(v[0], d)}, ${fmt(v[1], d)})`;
  const mat = (M, d = 2) => `[[${fmt(M[0], d)}, ${fmt(M[1], d)}], [${fmt(M[2], d)}, ${fmt(M[3], d)}]]`;
  const sup = n => String(n).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)]).join("");
  const tex = (k, t, x, y, color, size = 15, align = "left") => label(k, t, x, y, { color, size, font: C.display, align });
  // A box with equal units on both axes, centred on (cx, cy), inside pane p.
  const sq = (p, cx, cy, half, pad = 12) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), ox = p.x + p.w / 2, oy = p.y + p.h / 2;
    return { s, X: x => ox + (x - cx) * s, Y: y => oy - (y - cy) * s, inv: (px, py) => [cx + (px - ox) / s, cy - (py - oy) / s], left: p.x, top: p.y, width: p.w, height: p.h, x0: cx - p.w / 2 / s, x1: cx + p.w / 2 / s, y0: cy - p.h / 2 / s, y1: cy + p.h / 2 / s };
  };
  const clip = (k, p) => { k.save(); k.beginPath(); k.rect(p.x, p.y, p.w, p.h); k.clip(); };
  const arrow = (k, B, from, to, color, lw = 2.5) => L.arrow(k, B.X(from[0]), B.Y(from[1]), B.X(to[0]), B.Y(to[1]), color, lw);
  // Symmetric 2 × 2 eigen-decomposition.
  function eigSym(a, b, d) {
    const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b), th = 0.5 * Math.atan2(2 * b, a - d);
    return { l1: m + r, l2: m - r, q1: [Math.cos(th), Math.sin(th)], q2: [-Math.sin(th), Math.cos(th)] };
  }
  // Gradient and Hessian of f: ℝ² → ℝ by central differences (accurate to about 1e-7 here).
  function diff2(f, x, y, h = 1e-4) {
    const fx = (f(x + h, y) - f(x - h, y)) / (2 * h), fy = (f(x, y + h) - f(x, y - h)) / (2 * h);
    const f0 = f(x, y);
    const fxx = (f(x + h, y) - 2 * f0 + f(x - h, y)) / (h * h), fyy = (f(x, y + h) - 2 * f0 + f(x, y - h)) / (h * h);
    const fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);
    return { f: f0, g: [fx, fy], H: [fxx, fxy, fxy, fyy] };
  }
  // Marching squares: the level sets f = c over a grid.
  function contour(k, f, B, levels, n = 72) {
    const x0 = B.x0, x1 = B.x1, y0 = B.y0, y1 = B.y1;
    const xs = i => x0 + (x1 - x0) * i / n, ys = j => y0 + (y1 - y0) * j / n, V = [];
    for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(f(xs(i), ys(j))); }
    for (const [c, col, lw, dash] of levels) {
      k.strokeStyle = col; k.lineWidth = lw ?? 1.1; k.setLineDash(dash ?? []); k.beginPath();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const q = [V[i][j] - c, V[i + 1][j] - c, V[i + 1][j + 1] - c, V[i][j + 1] - c];
        if (!q.every(isFinite)) continue;
        const P = [[xs(i), ys(j)], [xs(i + 1), ys(j)], [xs(i + 1), ys(j + 1)], [xs(i), ys(j + 1)]], cut = [];
        for (let e = 0; e < 4; e++) { const p = q[e], r = q[(e + 1) % 4]; if ((p < 0) !== (r < 0)) { const t = p / (p - r), A = P[e], Q = P[(e + 1) % 4]; cut.push([A[0] + t * (Q[0] - A[0]), A[1] + t * (Q[1] - A[1])]); } }
        for (let s = 0; s + 1 < cut.length; s += 2) { k.moveTo(B.X(cut[s][0]), B.Y(cut[s][1])); k.lineTo(B.X(cut[s + 1][0]), B.Y(cut[s + 1][1])); }
      }
      k.stroke();
    }
    k.setLineDash([]);
  }
  const presetsOn = (root, S, P, ms = 800) => root.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => {
    const p = P[btn.dataset.preset]; if (p) tweenTo(S, p, ms);
  }));

  // ---------- chain rule · zoom in on a nonlinear map until it is linear ----------
  // Left: a small grid of spacing h around p. Right: its image under f (solid) and under the linear map Df(p) (dashed).
  const MAPS = {
    square: { name: "f(x, y) = (x² − y², 2xy)", f: ([x, y]) => [x * x - y * y, 2 * x * y], J: ([x, y]) => [2 * x, -2 * y, 2 * y, 2 * x], p: [1, 0.5] },
    polar: { name: "f(r, θ) = (r cos θ, r sin θ)", f: ([r, t]) => [r * Math.cos(t), r * Math.sin(t)], J: ([r, t]) => [Math.cos(t), -r * Math.sin(t), Math.sin(t), r * Math.cos(t)], p: [1.5, 0.8] },
    layer: { name: "f(x) = tanh(Wx), W = [[1.5, −1], [0.8, 1.2]]", f: ([x, y]) => [Math.tanh(1.5 * x - y), Math.tanh(0.8 * x + 1.2 * y)], J: ([x, y]) => { const a = 1 - Math.tanh(1.5 * x - y) ** 2, b = 1 - Math.tanh(0.8 * x + 1.2 * y) ** 2; return [1.5 * a, -a, 0.8 * b, 1.2 * b]; }, p: [0.4, 0.2] },
    wave: { name: "f(x, y) = (x + 0.4 sin 2y, y + 0.4 sin 2x)", f: ([x, y]) => [x + 0.4 * Math.sin(2 * y), y + 0.4 * Math.sin(2 * x)], J: ([x, y]) => [1, 0.8 * Math.cos(2 * y), 0.8 * Math.cos(2 * x), 1], p: [0.6, -0.3] },
  };
  L.register("linmap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: "square", lh: -0.3, p: MAPS.square.p.slice(), tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => { S.p = MAPS[S.m].p.slice(); show(); });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x >= G.left && x <= G.left + G.width && y >= G.top && y <= G.top + G.height ? "p" : null,
      move: (n, x, y) => { S.p = G.inv(x, y); },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.6 });
      const M = MAPS[S.m], h = 10 ** S.lh, p = S.p, fp = M.f(p), J = M.J(p);
      const det = J[0] * J[3] - J[1] * J[2];
      // left: the domain around p
      G = sq(a, p[0], p[1], 3.2 * h);
      clip(k, a);
      const ticks = [];
      for (let i = -6; i <= 6; i++) ticks.push(i * h / 2);
      k.lineWidth = 1;
      for (const t of ticks) {
        k.strokeStyle = alpha(t === 0 ? C.ink : C.data, t === 0 ? 0.6 : 0.35);
        k.beginPath(); k.moveTo(G.X(p[0] + t), G.Y(p[1] - 3 * h)); k.lineTo(G.X(p[0] + t), G.Y(p[1] + 3 * h)); k.stroke();
        k.beginPath(); k.moveTo(G.X(p[0] - 3 * h), G.Y(p[1] + t)); k.lineTo(G.X(p[0] + 3 * h), G.Y(p[1] + t)); k.stroke();
      }
      k.fillStyle = alpha(C.accent, 0.18); k.strokeStyle = C.accent; k.lineWidth = 2;
      k.beginPath(); k.rect(G.X(p[0]), G.Y(p[1] + h), h * G.s, h * G.s); k.fill(); k.stroke();
      dot(k, G.X(p[0]), G.Y(p[1]), 5, C.ink);
      k.restore();
      label(k, `near p = ${v2s(p)} (drag p)`, a.x + 6, a.y + a.h - 6, { size: 11 });
      // right: the image, at the matching zoom
      const sJ = Math.max(Math.hypot(J[0], J[2]), Math.hypot(J[1], J[3]), 0.05);
      const R = sq(b, fp[0], fp[1], 3.2 * h * sJ);
      clip(k, b);
      const img = (q0, q1, col, lw, dash, lin) => {
        k.strokeStyle = col; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath();
        for (let s = 0; s <= 40; s++) {
          const q = [q0[0] + (q1[0] - q0[0]) * s / 40, q0[1] + (q1[1] - q0[1]) * s / 40];
          const d = [q[0] - p[0], q[1] - p[1]];
          const z = lin ? [fp[0] + J[0] * d[0] + J[1] * d[1], fp[1] + J[2] * d[0] + J[3] * d[1]] : M.f(q);
          s ? k.lineTo(R.X(z[0]), R.Y(z[1])) : k.moveTo(R.X(z[0]), R.Y(z[1]));
        }
        k.stroke(); k.setLineDash([]);
      };
      for (const t of ticks) {
        const c = alpha(t === 0 ? C.ink : C.data, t === 0 ? 0.6 : 0.4);
        img([p[0] + t, p[1] - 3 * h], [p[0] + t, p[1] + 3 * h], c, 1.2);
        img([p[0] - 3 * h, p[1] + t], [p[0] + 3 * h, p[1] + t], c, 1.2);
      }
      const corners = [[0, 0], [h, 0], [h, h], [0, h], [0, 0]].map(([u, v]) => [p[0] + u, p[1] + v]);
      for (let i = 0; i < 4; i++) img(corners[i], corners[i + 1], C.accent, 2.2);
      for (let i = 0; i < 4; i++) img(corners[i], corners[i + 1], C.ink, 1.6, [5, 4], true);
      dot(k, R.X(fp[0]), R.Y(fp[1]), 5, C.ink);
      k.restore();
      label(k, "f (orange) vs Df(p) (dashed)", b.x + 6, b.y + b.h - 6, { size: 11 });
      // the linearisation error, relative to ‖h‖, at the far corner
      const d = [h, h], q = M.f([p[0] + h, p[1] + h]), lin = [fp[0] + J[0] * h + J[1] * h, fp[1] + J[2] * h + J[3] * h];
      const rel = Math.hypot(q[0] - lin[0], q[1] - lin[1]) / norm(d);
      out.innerHTML = `${M.name} · Df(p) = ${mat(J)} · det = <b>${fmt(det, 3)}</b> (the little square's area is multiplied by about |det|)` +
        `<br>h = ${fmt(h, 4)} · ‖f(p + h) − f(p) − Df(p)h‖ / ‖h‖ = <b>${rel < 1e-3 ? rel.toExponential(2) : fmt(rel, 4)}</b> → 0 as h → 0: that is what "differentiable" means`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- chain rule · sums over paths, and the reverse sweep ----------
  // z = a · sin(b), with a = x·y and b = x + y.
  L.register("pathsum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 1.2, y: 0.7, wrt: "x", tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.95);
      const narrow = W < 600;
      const a = S.x * S.y, b = S.x + S.y, z = a * Math.sin(b);
      const dz_da = Math.sin(b), dz_db = a * Math.cos(b);
      const edges = { xa: S.y, ya: S.x, xb: 1, yb: 1, az: dz_da, bz: dz_db };
      const adj = { z: 1, a: dz_da, b: dz_db, x: dz_da * S.y + dz_db * 1, y: dz_da * S.x + dz_db * 1 };
      const col = narrow ? [0.12, 0.5, 0.88] : [0.1, 0.48, 0.86];
      const N = {
        x: [W * col[0], H * 0.27], y: [W * col[0], H * 0.73],
        a: [W * col[1], H * 0.27], b: [W * col[1], H * 0.73], z: [W * col[2], H * 0.5],
      };
      const vals = { x: S.x, y: S.y, a, b, z };
      const names = { x: "x", y: "y", a: "a = xy", b: "b = x + y", z: "z = a sin b" };
      const src = S.wrt === "adj" ? null : S.wrt;
      const onPath = e => S.wrt === "adj" || e[0] === src || e[0] === "a" || e[0] === "b";
      const E = [["x", "a", "xa", "∂a/∂x = y"], ["y", "a", "ya", "∂a/∂y = x"], ["x", "b", "xb", "∂b/∂x = 1"], ["y", "b", "yb", "∂b/∂y = 1"], ["a", "z", "az", "∂z/∂a = sin b"], ["b", "z", "bz", "∂z/∂b = a cos b"]];
      const R = narrow ? 26 : 30;
      for (const [u, v, key, lab] of E) {
        const live = onPath([u]);
        const [x0, y0] = N[u], [x1, y1] = N[v], ang = Math.atan2(y1 - y0, x1 - x0);
        const sx = x0 + R * Math.cos(ang), sy = y0 + R * Math.sin(ang), ex = x1 - R * Math.cos(ang), ey = y1 - R * Math.sin(ang);
        const colr = S.wrt === "adj" ? C.data : live ? C.accent : alpha(C.muted, 0.35);
        if (S.wrt === "adj") L.arrow(k, ex, ey, sx, sy, colr, 2.2); else L.arrow(k, sx, sy, ex, ey, colr, live ? 2.6 : 1.4);
        const fr = u === "a" || u === "b" ? 0.5 : 0.3, mx = sx + (ex - sx) * fr, my = sy + (ey - sy) * fr + (y1 > y0 ? -10 : y1 < y0 ? 16 : -8);
        label(k, `${narrow ? "" : lab.split(" = ")[0] + " = "}${fmt(edges[key], 3)}`, mx, my, { align: "center", size: narrow ? 10 : 11, color: live || S.wrt === "adj" ? C.ink : C.muted });
      }
      for (const n of Object.keys(N)) {
        const [x, y] = N[n];
        dot(k, x, y, R, C.panel, n === src ? C.accent : C.ink, 2);
        label(k, n, x, y - 4, { align: "center", base: "middle", size: 16, color: C.ink, font: C.display });
        label(k, fmt(vals[n], 3), x, y + 12, { align: "center", base: "middle", size: 10 });
        const t = names[n];
        label(k, t, x, y + R + 14, { align: "center", size: 11 });
        if (S.wrt === "adj") label(k, `z̄ = ${fmt(adj[n], 3)}`, x, y - R - 8, { align: "center", size: 11, color: C.data });
      }
      const fd = (S.wrt === "y")
        ? ((S.x * (S.y + 1e-6)) * Math.sin(S.x + S.y + 1e-6) - (S.x * (S.y - 1e-6)) * Math.sin(S.x + S.y - 1e-6)) / 2e-6
        : (((S.x + 1e-6) * S.y) * Math.sin(S.x + 1e-6 + S.y) - ((S.x - 1e-6) * S.y) * Math.sin(S.x - 1e-6 + S.y)) / 2e-6;
      if (S.wrt === "adj") {
        out.innerHTML = `<b>reverse sweep</b>: start with z̄ = ∂z/∂z = 1 and walk backwards. Each node's adjoint z̄ is the sum over its outgoing edges of (edge partial) × (adjoint at the far end).` +
          `<br>One backward pass gives both ∂z/∂x = <b>${fmt(adj.x, 4)}</b> and ∂z/∂y = <b>${fmt(adj.y, 4)}</b>. Forward mode would need one pass per input.`;
      } else {
        const v = S.wrt, p1 = dz_da * edges[v + "a"], p2 = dz_db * edges[v + "b"];
        out.innerHTML = `paths from ${v} to z: via a: ${fmt(edges[v + "a"], 3)} × ${fmt(dz_da, 3)} = ${fmt(p1, 4)} · via b: ${fmt(edges[v + "b"], 3)} × ${fmt(dz_db, 3)} = ${fmt(p2, 4)}` +
          `<br>∂z/∂${v} = sum over paths = <b>${fmt(p1 + p2, 5)}</b> · finite difference: ${fmt(fd, 5)}`;
      }
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- chain rule · the cost of the two orders of multiplying Jacobians ----------
  // A chain ℝⁿ → ℝʷ → … → ℝʷ → ℝᵐ of dense layers. Forward mode multiplies right to left, reverse mode left to right.
  L.register("fwdrev", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 3, lw: 3, lm: 0, depth: 3, tween: null };
    const show = knobs(root, S, 1);
    presetsOn(root, S, { loss: { ln: 6, lw: 3, lm: 0 }, square: { ln: 3, lw: 3, lm: 3 }, wide: { ln: 0, lw: 3, lm: 4 } });
    const hum = x => x >= 1e12 ? fmt(x / 1e12, 1) + " T" : x >= 1e9 ? fmt(x / 1e9, 1) + " G" : x >= 1e6 ? fmt(x / 1e6, 1) + " M" : x >= 1e3 ? fmt(x / 1e3, 1) + " k" : String(Math.round(x));
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.15 });
      const n = Math.round(10 ** S.ln), w = Math.round(10 ** S.lw), m = Math.round(10 ** S.lm), D = Math.round(S.depth);
      const widths = [n]; for (let i = 0; i < D - 1; i++) widths.push(w); widths.push(m);
      // J_i is widths[i] × widths[i-1], i = 1..D
      let fwd = 0, rev = 0;
      for (let i = 2; i <= D; i++) fwd += widths[i] * widths[i - 1] * widths[0];
      for (let i = D - 1; i >= 1; i--) rev += widths[D] * widths[i] * widths[i - 1];
      // the best order, by the matrix-chain dynamic programme
      const dims = widths.slice().reverse(); // J_D … J_1: matrix j has dims[j] × dims[j+1]
      const K = D, cost = Array.from({ length: K }, () => Array(K).fill(0));
      for (let len = 2; len <= K; len++) for (let i = 0; i + len - 1 < K; i++) {
        const j = i + len - 1; cost[i][j] = Infinity;
        for (let s = i; s < j; s++) cost[i][j] = Math.min(cost[i][j], cost[i][s] + cost[s + 1][j] + dims[i] * dims[s + 1] * dims[j + 1]);
      }
      const best = cost[0][K - 1];
      // left: the Jacobians as rectangles, side lengths on a log scale
      const sz = v => 10 + 16 * Math.log10(v);
      const tot = widths.slice(0, D).reduce((s, v) => s + sz(v), 0) + 8 * D;
      const sc = Math.min(1, (a.w - 20) / tot, (a.h - 50) / Math.max(...widths.map(sz)));
      let x = a.x + 10; const cy = a.y + (a.h - 20) / 2;
      for (let i = D; i >= 1; i--) {
        const hgt = sz(widths[i]) * sc, wid = sz(widths[i - 1]) * sc;
        k.fillStyle = alpha(i === D ? C.accent : C.data, 0.18); k.strokeStyle = i === D ? C.accent : C.data; k.lineWidth = 1.5;
        k.fillRect(x, cy - hgt / 2, wid, hgt); k.strokeRect(x, cy - hgt / 2, wid, hgt);
        label(k, `J${"₀₁₂₃₄₅₆₇₈₉"[i]}`, x + wid / 2, cy + 4, { align: "center", size: 12, color: C.ink, font: C.display });
        label(k, `${hum(widths[i])}×${hum(widths[i - 1])}`, x + wid / 2, cy + hgt / 2 + 14, { align: "center", size: 10 });
        x += wid + 8 * sc;
      }
      label(k, "the Jacobian of the whole map = J_D ⋯ J₂ J₁ (sides on a log scale)", a.x + 6, a.y + a.h - 6, { size: 11 });
      // right: costs, log scale
      const top = Math.max(3, Math.ceil(Math.log10(Math.max(fwd, rev, 10)))), bars = [["forward", fwd, C.data], ["reverse", rev, C.accent], ["best order", best, C.good]];
      const P = boxIn(b, 0, 3, 0, top, 46, 22, 10, 36);
      axes(k, P, { ys: [0, Math.round(top / 2), top], fy: v => `1e${v}`, grid: true });
      label(k, "multiplications (log scale)", P.left, b.y + 12, { size: 11, color: C.ink });
      bars.forEach(([nm, v, c], i) => {
        const y = Math.log10(Math.max(1, v)), bw = P.width / 3 * 0.6, cx = P.X(i + 0.5);
        k.fillStyle = alpha(c, 0.75); k.fillRect(cx - bw / 2, P.Y(y), bw, P.Y(0) - P.Y(y));
        label(k, nm, cx, P.top + P.height + 15, { align: "center", size: 11 });
        label(k, hum(v), cx, P.Y(y) - 5, { align: "center", size: 11, color: C.ink });
      });
      const win = fwd < rev ? "forward" : rev < fwd ? "reverse" : "neither";
      out.innerHTML = `inputs n = <b>${hum(n)}</b>, hidden width ${hum(w)}, outputs m = <b>${hum(m)}</b>, ${D} layers · forward (right to left) ${hum(fwd)}, reverse (left to right) ${hum(rev)}: <b>${win}</b> wins by about ×${fmt(Math.max(fwd, rev) / Math.max(1, Math.min(fwd, rev)), 1)}` +
        `<br>the ratio is about n/m: a scalar loss (m = 1) of a million parameters is why deep learning runs in reverse mode.`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- matrix calculus · finite differences: truncation against rounding ----------
  const FD = {
    sin: { name: "sin x at x = 1", x: 1, f: Math.sin, d1: Math.cos, d2: x => -Math.sin(x), d3: x => -Math.cos(x), cs: (x, h) => Math.cos(x) * Math.sinh(h) / h },
    exp: { name: "eˣ at x = 1", x: 1, f: Math.exp, d1: Math.exp, d2: Math.exp, d3: Math.exp, cs: (x, h) => Math.exp(x) * Math.sin(h) / h },
    recip: { name: "1/x at x = 0.1", x: 0.1, f: x => 1 / x, d1: x => -1 / (x * x), d2: x => 2 / x ** 3, d3: x => -6 / x ** 4, cs: (x, h) => -1 / (x * x + h * h) },
  };
  L.register("gradcheck", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "sin", lh: -6 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    const eps = 2 ** -52;
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.85);
      const F = FD[S.fn], x = F.x, true1 = F.d1(x);
      const P = boxIn({ x: 0, y: 0, w: W, h: H }, -16, 0, -17, 1, 46, 26, 16, 38);
      axes(k, P, { xs: [-16, -12, -8, -4, 0], fx: v => `1e${v}`, ys: [0, -4, -8, -12, -16], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step h", grid: true });
      label(k, `rel. error, d/dx ${F.name.split(" at ")[0]}`, P.left + 4, 14, { size: 11, color: C.ink });
      const err = (est) => Math.max(1e-17, Math.abs(est - true1) / Math.abs(true1));
      const lg = v => Math.log10(v);
      const one = lh => { const h = 10 ** lh; return (F.f(x + h) - F.f(x)) / h; };
      const cen = lh => { const h = 10 ** lh; return (F.f(x + h) - F.f(x - h)) / (2 * h); };
      const cs = lh => F.cs(x, 10 ** lh);
      // model lines: truncation plus rounding
      const fx = Math.abs(F.f(x)), a1 = Math.abs(F.d2(x)) / 2, a2 = Math.abs(F.d3(x)) / 6, d = Math.abs(true1);
      curve(k, P, lh => lg((a1 * 10 ** lh + eps * fx / 10 ** lh) / d), -16, 0, alpha(C.data, 0.5), 1.2, { dash: [5, 4] });
      curve(k, P, lh => lg((a2 * 10 ** (2 * lh) + eps * fx / 10 ** lh) / d), -16, 0, alpha(C.accent, 0.5), 1.2, { dash: [5, 4] });
      const pts = f => { const r = []; for (let i = 0; i <= 320; i++) { const lh = -16 + 16 * i / 320; r.push([lh, lg(err(f(lh)))]); } return r; };
      path(k, P, pts(one), C.data, 1.8);
      path(k, P, pts(cen), C.accent, 2.2);
      path(k, P, pts(cs), C.good, 2.2);
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(P.X(S.lh), P.top); k.lineTo(P.X(S.lh), P.top + P.height); k.stroke(); k.setLineDash([]);
      [[one, C.data], [cen, C.accent], [cs, C.good]].forEach(([f, c]) => dot(k, P.X(S.lh), P.Y(Math.max(-17, lg(err(f(S.lh))))), 5, C.panel, c, 2.5));
      const lx = P.left + P.width - 170; let ly = P.top + P.height - 44;
      for (const [t, c] of [["one-sided difference", C.data], ["central difference", C.accent], ["complex step", C.good]]) { k.fillStyle = c; k.fillRect(lx, ly - 8, 14, 3); label(k, t, lx + 20, ly - 4, { size: 11, color: C.ink }); ly += 16; }
      const hstar1 = Math.sqrt(eps * fx / a1), hstar2 = Math.cbrt(eps * fx / (2 * a2));
      out.innerHTML = `h = 1e${fmt(S.lh, 1)} · one-sided error ${err(one(S.lh)).toExponential(1)} · central ${err(cen(S.lh)).toExponential(1)} · complex step ${err(cs(S.lh)).toExponential(1)}` +
        `<br>too large an h: truncation (∝ h or h²). Too small: rounding (∝ ε/h, ε ≈ 2.2e−16). Best h ≈ ${hstar1.toExponential(0)} one-sided, ${hstar2.toExponential(0)} central. The complex step has no subtraction, so it never cancels.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Jacobians and Hessians · gradient, Hessian axes and critical points ----------
  const SURF = {
    cubic: { name: "x³ − 3x + y²", f: (x, y) => x ** 3 - 3 * x + y * y, half: 2.2, c: [0, 0], crit: [[1, 0], [-1, 0]], p: [0.3, 0.9] },
    monkey: { name: "x³ − 3xy² (monkey saddle)", f: (x, y) => x ** 3 - 3 * x * y * y, half: 1.6, c: [0, 0], crit: [[0, 0]], p: [0.6, 0.5] },
    wells: { name: "(x² − 1)² + (y − x/2)²", f: (x, y) => (x * x - 1) ** 2 + (y - x / 2) ** 2, half: 2, c: [0, 0], crit: [[1, 0.5], [-1, -0.5], [0, 0]], p: [0.4, 1] },
    rosen: { name: "(1 − x)² + 5(y − x²)²", f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2, half: 1.8, c: [0, 0.6], crit: [[1, 1]], p: [-1, 1.5] },
  };
  L.register("critpoints", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: "cubic", px: 0.3, py: 0.9, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {
      snap: () => {
        const F = SURF[S.s]; let best = F.crit[0], bd = Infinity;
        for (const c of F.crit) { const d = Math.hypot(c[0] - S.px, c[1] - S.py); if (d < bd) { bd = d; best = c; } }
        tweenTo(S, { px: best[0], py: best[1] }, 700);
      },
    }, () => { const F = SURF[S.s]; S.px = F.p[0]; S.py = F.p[1]; show(); });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x <= G.left + G.width ? "p" : null,
      move: (n, x, y) => { [S.px, S.py] = G.inv(x, y); S.tween = null; show(); },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.5, narrow: 1.6 });
      const F = SURF[S.s];
      G = sq(a, F.c[0], F.c[1], F.half);
      const D = diff2(F.f, S.px, S.py), E = eigSym(D.H[0], D.H[1], D.H[3]);
      // contour levels: quantiles of f over the window
      const samp = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) samp.push(F.f(G.x0 + (G.x1 - G.x0) * i / 24, G.y0 + (G.y1 - G.y0) * j / 24));
      samp.sort((p, q) => p - q);
      const lv = []; for (let i = 1; i < 16; i++) lv.push([samp[Math.floor(samp.length * i / 16)], alpha(C.muted, 0.55), 1]);
      clip(k, a);
      contour(k, F.f, G, lv);
      contour(k, F.f, G, [[D.f, alpha(C.accent, 0.9), 1.6, [5, 3]]]);
      F.crit.forEach(c => { const H = diff2(F.f, c[0], c[1]).H, e = eigSym(H[0], H[1], H[3]); const col = e.l2 > 1e-6 ? C.good : e.l1 < -1e-6 ? C.bad : C.class1; dot(k, G.X(c[0]), G.Y(c[1]), 5, col); });
      // Hessian axes, length ∝ |λ|
      const lmax = Math.max(Math.abs(E.l1), Math.abs(E.l2), 1e-9);
      [[E.l1, E.q1], [E.l2, E.q2]].forEach(([l, q]) => {
        const len = 0.18 * F.half + 0.35 * F.half * Math.abs(l) / lmax, col = l > 1e-6 ? C.good : l < -1e-6 ? C.bad : C.muted;
        k.strokeStyle = col; k.lineWidth = 2.6; k.beginPath();
        k.moveTo(G.X(S.px - q[0] * len), G.Y(S.py - q[1] * len)); k.lineTo(G.X(S.px + q[0] * len), G.Y(S.py + q[1] * len)); k.stroke();
      });
      const gn = norm(D.g), gs = gn > 1e-9 ? Math.min(0.5 * F.half, 0.25 * F.half * Math.sqrt(gn)) / gn : 0;
      if (gn > 1e-3) arrow(k, G, [S.px, S.py], [S.px - D.g[0] * gs, S.py - D.g[1] * gs], C.data, 2.6);
      dot(k, G.X(S.px), G.Y(S.py), 6, C.panel, C.ink, 2.5);
      k.restore();
      label(k, `f = ${F.name} · drag the point · blue: −∇f`, a.x + 6, a.y + a.h - 6, { size: 11 });
      // right: the curvature in every direction, uᵀHu as u turns
      const qf = t => { const u = [Math.cos(t), Math.sin(t)]; return D.H[0] * u[0] * u[0] + 2 * D.H[1] * u[0] * u[1] + D.H[3] * u[1] * u[1]; };
      const m = Math.max(1, Math.abs(E.l1), Math.abs(E.l2)) * 1.15;
      const P = boxIn(b, 0, Math.PI, -m, m, 40, 22, 12, 40);
      axes(k, P, { xs: [0, Math.PI / 2, Math.PI], fx: v => v === 0 ? "0" : v < 2 ? "π/2" : "π", ys: [-Math.round(m), 0, Math.round(m)], grid: true, xl: "direction u" });
      label(k, "curvature uᵀHu along each direction", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      curve(k, P, qf, 0, Math.PI, C.accent, 2.2);
      [E.l1, E.l2].forEach(l => { k.strokeStyle = alpha(l > 0 ? C.good : C.bad, 0.7); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(P.left, P.Y(l)); k.lineTo(P.left + P.width, P.Y(l)); k.stroke(); k.setLineDash([]); });
      const tol = 2e-3 * Math.max(1, lmax);
      let kind;
      if (gn > 0.02) kind = `not a critical point: ‖∇f‖ = ${fmt(gn, 3)}`;
      else if (E.l2 > tol) kind = `<b style="color:var(--good)">local minimum</b>: H positive definite`;
      else if (E.l1 < -tol) kind = `<b style="color:var(--bad)">local maximum</b>: H negative definite`;
      else if (E.l1 > tol && E.l2 < -tol) kind = `<b>saddle</b>: H has eigenvalues of both signs`;
      else kind = `<b>degenerate</b>: an eigenvalue of H is 0, so the second-derivative test is silent`;
      out.innerHTML = `p = ${v2s([S.px, S.py])} · ∇f = ${v2s(D.g, 3)} · H = ${mat(D.H)} · eigenvalues <b>${fmt(E.l1, 3)}</b>, <b>${fmt(E.l2, 3)}</b> (green: curves up, red: curves down)<br>${kind}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Taylor series · polynomials that match derivatives ----------
  // Complex helpers for the Cauchy-integral coefficients of e^(−1/x²).
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cexp = a => { const r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; };
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const TF = {
    exp: { name: "eˣ", f: Math.exp, win: [-4, 4], yr: [-1, 8], rad: () => Infinity, co: (a, k) => Math.exp(a) / fact(k) },
    sin: { name: "sin x", f: Math.sin, win: [-7, 7], yr: [-2.5, 2.5], rad: () => Infinity, co: (a, k) => Math.sin(a + k * Math.PI / 2) / fact(k) },
    log: { name: "log(1 + x)", f: x => x > -1 ? Math.log1p(x) : NaN, win: [-1.5, 3], yr: [-3, 2.5], rad: a => Math.abs(1 + a), co: (a, k) => k === 0 ? Math.log1p(a) : (k % 2 ? 1 : -1) / (k * (1 + a) ** k) },
    runge: { name: "1/(1 + x²)", f: x => 1 / (1 + x * x), win: [-3, 3], yr: [-0.6, 1.6], rad: a => Math.hypot(a, 1), co: (a, k) => { let w = [-a, 1], p = [1, 0]; for (let i = 0; i <= k; i++) p = cdiv(p, w); return -p[1]; } },
    flat: { name: "e^(−1/x²)", f: x => x === 0 ? 0 : Math.exp(-1 / (x * x)), win: [-3, 3], yr: [-0.4, 1.2], rad: a => Math.abs(a), co: null },
  };
  // Taylor coefficients of e^(−1/x²) at a ≠ 0 by the Cauchy integral on a circle of radius r < |a|.
  function flatCoeffs(a, n) {
    if (Math.abs(a) < 1e-9) return Array(n + 1).fill(0);
    const r = 0.55 * Math.abs(a), N = 96, cs = Array(n + 1).fill(0);
    for (let j = 0; j < N; j++) {
      const th = 2 * Math.PI * j / N, z = [a + r * Math.cos(th), r * Math.sin(th)];
      const fz = cexp(cdiv([-1, 0], cmul(z, z)));
      for (let k = 0; k <= n; k++) { const e = [Math.cos(-k * th), Math.sin(-k * th)]; cs[k] += cmul(fz, e)[0] / N / r ** k; }
    }
    return cs;
  }
  L.register("taylorfit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "exp", n: 3, a: 0, px: 1, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { play: () => { S.n = 0; S.playing = true; S.t = 0; show(); } }, () => { const F = TF[S.fn]; S.a = S.fn === "flat" ? 1 : 0; S.px = Math.min(F.win[1] - 0.5, 1); show(); });
    let P1 = null;
    L.drag(cv, {
      hit: (x, y) => P1 && x >= P1.left && x <= P1.left + P1.width && y <= P1.top + P1.height + 10 ? "a" : null,
      move: (nm, x) => { const F = TF[S.fn]; S.a = Math.max(F.win[0] + 0.05, Math.min(F.win[1] - 0.05, F.win[0] + (x - P1.left) / P1.width * (F.win[1] - F.win[0]))); if (S.fn === "log") S.a = Math.max(-0.9, S.a); show(); },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.58, wide: 0.44, narrow: 1.3 });
      const F = TF[S.fn], n = Math.round(S.n), A = S.a;
      const co = F.co ? Array.from({ length: n + 1 }, (_, i) => F.co(A, i)) : flatCoeffs(A, n);
      const T = x => { let s = 0, p = 1; for (let i = 0; i <= n; i++) { s += co[i] * p; p *= (x - A); } return s; };
      const rad = F.rad(A);
      const P = boxIn(a, F.win[0], F.win[1], F.yr[0], F.yr[1], 34, 18, 10, 30);
      P1 = P;
      axes(k, P, { xs: [F.win[0], 0, F.win[1]].map(v => +v.toFixed(1)), ys: [F.yr[0], 0, F.yr[1]].map(v => +v.toFixed(1)), grid: true });
      if (isFinite(rad)) {
        k.fillStyle = alpha(C.good, 0.08);
        const l = Math.max(F.win[0], A - rad), r = Math.min(F.win[1], A + rad);
        k.fillRect(P.X(l), P.top, P.X(r) - P.X(l), P.height);
      }
      curve(k, P, F.f, F.win[0], F.win[1], C.ink, 2.2, { n: 400 });
      curve(k, P, T, F.win[0], F.win[1], C.accent, 2.4, { n: 400 });
      k.strokeStyle = alpha(C.accent, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(P.X(A), P.top); k.lineTo(P.X(A), P.top + P.height); k.stroke(); k.setLineDash([]);
      dot(k, P.X(A), P.Y(F.f(A)), 6, C.panel, C.accent, 3);
      label(k, `${F.name} (ink) and its degree-${n} Taylor polynomial at a = ${fmt(A, 2)} (drag a)` + (isFinite(rad) ? " · green: |x − a| < radius" : ""), a.x + 6, a.y + 12, { size: 11, color: C.ink });
      // right: log10 |f − Tₙ|
      const Q = boxIn(b, F.win[0], F.win[1], -16, 2, 40, 22, 10, 30);
      axes(k, Q, { xs: [F.win[0], F.win[1]].map(v => +v.toFixed(1)), ys: [0, -4, -8, -12, -16], fy: v => v === 0 ? "1" : `1e${v}`, grid: true });
      label(k, "error |f − Tₙ| (log scale)", Q.left + 4, b.y + 12, { size: 11, color: C.ink });
      if (isFinite(rad)) [A - rad, A + rad].forEach(v => { if (v > F.win[0] && v < F.win[1]) { k.strokeStyle = alpha(C.good, 0.8); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(Q.X(v), Q.top); k.lineTo(Q.X(v), Q.top + Q.height); k.stroke(); k.setLineDash([]); } });
      curve(k, Q, x => { const e = Math.abs(F.f(x) - T(x)); return isFinite(e) ? Math.max(-16, Math.log10(e + 1e-18)) : NaN; }, F.win[0], F.win[1], C.accent, 2, { n: 500 });
      const x = S.px, fxv = F.f(x), tx = T(x);
      const next = F.co ? F.co(A, n + 1) * (x - A) ** (n + 1) : NaN;
      out.innerHTML = `${F.name} at x = ${fmt(x, 2)}: f = ${fmt(fxv, 6)}, T${"₀₁₂₃₄₅₆₇₈₉"[n] ?? sup(n)} = ${fmt(tx, 6)}, error <b>${Math.abs(fxv - tx).toExponential(2)}</b>` + (isFinite(next) ? ` · next term ${next.toExponential(2)}` : "") +
        `<br>radius of convergence at a = ${fmt(A, 2)}: <b>${isFinite(rad) ? fmt(rad, 3) : "∞"}</b>` +
        (S.fn === "runge" ? " · f is smooth on the whole real line, but the series stops at the complex poles ±i" : S.fn === "log" ? " · the singularity at x = −1 limits the radius" : S.fn === "flat" ? (Math.abs(A) < 1e-6 ? " · at a = 0 every derivative is 0, so every Taylor polynomial is the zero function" : " · the essential singularity at 0 sets the radius") : "");
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (S.playing && dt) { S.t += dt; if (S.t > 500) { S.t = 0; S.n++; show(); if (S.n >= 20) S.playing = false; } } draw(); } };
  });

  // ---------- Taylor series · the second-order model and Newton's method ----------
  const T2 = {
    rosen: { name: "(1 − x)² + 5(y − x²)²", f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2, c: [0.2, 0.7], half: 1.7, p: [-1.2, 1.3] },
    lse: { name: "log(eˣ⁺ʸ + e⁻ˣ + e^(2y−1)) + (x² + y²)/10", f: (x, y) => Math.log(Math.exp(x + y) + Math.exp(-x) + Math.exp(2 * y - 1)) + (x * x + y * y) / 10, c: [0, 0], half: 2.4, p: [1.8, 1.6] },
    bumpy: { name: "x²/2 + y² + sin(2x)·cos(y)", f: (x, y) => x * x / 2 + y * y + Math.sin(2 * x) * Math.cos(y), c: [0, 0], half: 2.4, p: [1.6, 1.2] },
  };
  L.register("taylor2d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "rosen", px: -1.2, py: 1.3, tween: null, hist: [] };
    const show = knobs(root, S, 2);
    const newton = () => {
      const F = T2[S.fn], D = diff2(F.f, S.px, S.py), [a, b, , d] = D.H, det = a * d - b * b;
      if (Math.abs(det) < 1e-12) return;
      const s = [-(d * D.g[0] - b * D.g[1]) / det, -(-b * D.g[0] + a * D.g[1]) / det];
      S.hist.push(norm(D.g)); if (S.hist.length > 7) S.hist.shift();
      tweenTo(S, { px: S.px + s[0], py: S.py + s[1] }, 600);
    };
    wire(root, S, { newton, reset: () => { const F = T2[S.fn]; S.hist = []; tweenTo(S, { px: F.p[0], py: F.p[1] }, 500); } }, () => { const F = T2[S.fn]; S.px = F.p[0]; S.py = F.p[1]; S.hist = []; show(); });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x <= G.left + G.width ? "p" : null,
      move: (n, x, y) => { [S.px, S.py] = G.inv(x, y); S.tween = null; S.hist = []; show(); },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.5, narrow: 1.6 });
      const F = T2[S.fn];
      G = sq(a, F.c[0], F.c[1], F.half);
      const D = diff2(F.f, S.px, S.py), E = eigSym(D.H[0], D.H[1], D.H[3]);
      const q = (x, y) => { const u = x - S.px, v = y - S.py; return D.f + D.g[0] * u + D.g[1] * v + 0.5 * (D.H[0] * u * u + 2 * D.H[1] * u * v + D.H[3] * v * v); };
      const samp = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) samp.push(F.f(G.x0 + (G.x1 - G.x0) * i / 24, G.y0 + (G.y1 - G.y0) * j / 24));
      samp.sort((p, r) => p - r);
      const levels = []; for (let i = 1; i < 14; i++) levels.push(samp[Math.floor(samp.length * (i / 14) ** 2)]);
      clip(k, a);
      contour(k, F.f, G, levels.map(c => [c, alpha(C.muted, 0.6), 1]));
      contour(k, q, G, levels.map(c => [c, alpha(C.accent, 0.8), 1.4, [5, 3]]));
      const det = D.H[0] * D.H[3] - D.H[1] ** 2;
      let step = null;
      if (Math.abs(det) > 1e-12) step = [-(D.H[3] * D.g[0] - D.H[1] * D.g[1]) / det, -(-D.H[1] * D.g[0] + D.H[0] * D.g[1]) / det];
      if (step) arrow(k, G, [S.px, S.py], [S.px + step[0], S.py + step[1]], E.l2 > 0 ? C.good : C.bad, 2.6);
      dot(k, G.X(S.px), G.Y(S.py), 6, C.panel, C.ink, 2.5);
      k.restore();
      label(k, "grey: f · orange dashed: its quadratic model at p · arrow: Newton step", a.x + 6, a.y + a.h - 6, { size: 11 });
      // right: f and the model along the Newton direction
      const dir = step && norm(step) > 1e-9 ? [step[0] / norm(step), step[1] / norm(step)] : [1, 0];
      const reach = Math.max(0.5, Math.min(2 * F.half, step ? 1.6 * norm(step) : 1));
      const along = (g, t) => g(S.px + t * dir[0], S.py + t * dir[1]);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 60; i++) { const t = -reach + 2 * reach * i / 60; for (const v of [along(F.f, t), along(q, t)]) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
      const pad = (hi - lo) * 0.1 + 1e-6;
      const P = boxIn(b, -reach, reach, lo - pad, hi + pad, 44, 22, 10, 40);
      axes(k, P, { xs: [-reach, 0, reach].map(v => +v.toFixed(2)), ys: [lo, hi].map(v => +v.toFixed(2)), grid: true, xl: "t along the Newton direction" });
      label(k, "f (ink) and the model (orange) on that line", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      curve(k, P, t => along(F.f, t), -reach, reach, C.ink, 2);
      curve(k, P, t => along(q, t), -reach, reach, C.accent, 2, { dash: [5, 3] });
      if (step) { const t = norm(step); if (t <= reach) dot(k, P.X(t), P.Y(along(F.f, t)), 5, E.l2 > 0 ? C.good : C.bad); }
      const curv = E.l2 > 1e-9 ? "H positive definite: the model is a bowl and the Newton step goes to its bottom" : E.l1 < -1e-9 ? "H negative definite: the model is a dome, and Newton heads for its top" : "H indefinite: the model is a saddle, and the Newton step heads for the saddle point, not downhill";
      out.innerHTML = `p = ${v2s([S.px, S.py], 3)} · f = ${fmt(D.f, 5)} · ‖∇f‖ = <b>${norm(D.g).toExponential(2)}</b> · eigenvalues of H ${fmt(E.l1, 2)}, ${fmt(E.l2, 2)}<br>${curv}` +
        (S.hist.length ? `<br>‖∇f‖ before each Newton step: ${S.hist.map(v => v.toExponential(1)).join(" → ")} → ${norm(D.g).toExponential(1)}` : "");
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
