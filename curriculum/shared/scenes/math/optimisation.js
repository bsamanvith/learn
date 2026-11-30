// Scenes for the optimisation chapters (math/optimisation/*): convexity tests, gradient-descent rates, KKT.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, curve, path, label, dot, knobs, wire } = L;

  // Contour lines of f over the data box B by marching squares on an n × m grid.
  L.isolines = (k, B, f, levels, colorOf, { n = 70, x0, x1, y0, y1, lw = 1 } = {}) => {
    const xs = i => x0 + (x1 - x0) * i / n, ys = j => y0 + (y1 - y0) * j / n;
    const v = [];
    for (let i = 0; i <= n; i++) { v.push([]); for (let j = 0; j <= n; j++) v[i].push(f(xs(i), ys(j))); }
    k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); k.lineWidth = lw;
    levels.forEach((c, li) => {
      k.strokeStyle = colorOf(li, c); k.beginPath();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const a = v[i][j] - c, b = v[i + 1][j] - c, d = v[i + 1][j + 1] - c, e = v[i][j + 1] - c;
        const pts = [];
        const edge = (p, q, xa, ya, xb, yb) => { if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([xa + (xb - xa) * t, ya + (yb - ya) * t]); } };
        edge(a, b, xs(i), ys(j), xs(i + 1), ys(j)); edge(b, d, xs(i + 1), ys(j), xs(i + 1), ys(j + 1));
        edge(d, e, xs(i + 1), ys(j + 1), xs(i), ys(j + 1)); edge(e, a, xs(i), ys(j + 1), xs(i), ys(j));
        for (let s = 0; s + 1 < pts.length; s += 2) { k.moveTo(B.X(pts[s][0]), B.Y(pts[s][1])); k.lineTo(B.X(pts[s + 1][0]), B.Y(pts[s + 1][1])); }
      }
      k.stroke();
    });
    k.restore();
  };

  // ---------- convexity: chords above, tangents below, curvature non-negative ----------
  const FNS = {
    bowl: { f: x => 0.5 * x * x, d: x => x, dd: () => 1, name: "x²/2" },
    softplus: { f: x => Math.log1p(Math.exp(2 * x)) / 2, d: x => 1 / (1 + Math.exp(-2 * x)), dd: x => { const s = 1 / (1 + Math.exp(-2 * x)); return 2 * s * (1 - s); }, name: "½ log(1 + e²ˣ)" },
    quartic: { f: x => x ** 4 / 4, d: x => x ** 3, dd: x => 3 * x * x, name: "x⁴/4" },
    wells: { f: x => x ** 4 / 4 - x * x + 0.3 * x, d: x => x ** 3 - 2 * x + 0.3, dd: x => 3 * x * x - 2, name: "x⁴/4 − x² + 0.3x" },
    wiggle: { f: x => 0.3 * x * x + 0.5 * Math.sin(3 * x), d: x => 0.6 * x + 1.5 * Math.cos(3 * x), dd: x => 0.6 - 4.5 * Math.sin(3 * x), name: "0.3x² + ½ sin 3x" },
  };
  L.register("chord-test", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "bowl", a: -1.6, b: 1.2, theta: 0.5, t: 0.4 };
    knobs(root, S, 2); wire(root, S);
    let A = null;
    L.drag(cv, {
      hit: (x, y) => {
        if (!A) return null; const F = FNS[S.fn];
        const near = (u) => Math.hypot(A.X(u) - x, A.Y(F.f(u)) - y) < 16;
        return near(S.a) ? "a" : near(S.b) ? "b" : near(S.t) ? "t" : null;
      },
      move: (w, x) => { const u = Math.max(-2.4, Math.min(2.4, -2.5 + (x - A.left) / A.width * 5)); S[w] = u; },
    });
    function draw() {
      const F = FNS[S.fn], { k, a, b } = panes(cv, { frac: 0.62, wide: 0.44, narrow: 1.15 });
      let lo = Infinity, hi = -Infinity;
      for (let s = 0; s <= 200; s++) { const v = F.f(-2.5 + s / 40); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const pad = (hi - lo) * 0.12;
      A = boxIn(a, -2.5, 2.5, lo - pad, hi + pad, 34, 14, 10, 30);
      axes(k, A, { xs: [-2, -1, 0, 1, 2], xl: "x" });
      // Where the chord dips below the graph, and where the tangent rises above it, shade red.
      const lo2 = Math.min(S.a, S.b), hi2 = Math.max(S.a, S.b), fa = F.f(S.a), fb = F.f(S.b);
      const chord = x => fa + (fb - fa) * (x - S.a) / (S.b - S.a || 1e-9);
      const tan = x => F.f(S.t) + F.d(S.t) * (x - S.t);
      let chordBad = 0, tanBad = 0;
      k.fillStyle = alpha(C.bad, 0.22);
      for (let s = 0; s < 200; s++) {
        const x = lo2 + (hi2 - lo2) * (s + 0.5) / 200, g = F.f(x), c = chord(x);
        if (c < g - 1e-9) { chordBad = Math.max(chordBad, g - c); k.fillRect(A.X(x) - 1, A.Y(g), (hi2 - lo2) / 200 * A.width / 5 + 1.5, A.Y(c) - A.Y(g)); }
      }
      for (let s = 0; s < 250; s++) {
        const x = -2.5 + 5 * (s + 0.5) / 250, g = F.f(x), t = tan(x);
        if (t > g + 1e-9) { tanBad = Math.max(tanBad, t - g); k.fillStyle = alpha(C.bad, 0.12); k.fillRect(A.X(x) - 1, A.Y(t), A.width / 250 + 1.5, A.Y(g) - A.Y(t)); }
      }
      curve(k, A, F.f, -2.5, 2.5, C.ink, 2.5);
      curve(k, A, tan, -2.5, 2.5, C.class1 || C.data, 1.5, { dash: [5, 4] });
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(S.a), A.Y(fa)); k.lineTo(A.X(S.b), A.Y(fb)); k.stroke();
      const xm = S.theta * S.a + (1 - S.theta) * S.b, cm = S.theta * fa + (1 - S.theta) * fb, gm = F.f(xm);
      k.strokeStyle = C.muted; k.setLineDash([2, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(xm), A.Y(cm)); k.lineTo(A.X(xm), A.Y(gm)); k.stroke(); k.setLineDash([]);
      dot(k, A.X(xm), A.Y(cm), 4.5, C.accent); dot(k, A.X(xm), A.Y(gm), 4.5, C.ink);
      dot(k, A.X(S.a), A.Y(fa), 7, C.accent, C.panel); dot(k, A.X(S.b), A.Y(fb), 7, C.accent, C.panel);
      dot(k, A.X(S.t), A.Y(F.f(S.t)), 6.5, C.class1 || C.data, C.panel);
      label(k, "chord", A.X((S.a + S.b) / 2), A.Y((fa + fb) / 2) - 8, { align: "center", color: C.accent, size: 11 });
      label(k, "tangent", A.X(Math.min(2.2, S.t + 0.9)), A.Y(tan(Math.min(2.2, S.t + 0.9))) - 8, { align: "center", color: C.class1 || C.data, size: 11 });
      // Right: the curvature f''.
      let clo = 0, chi = 0;
      for (let s = 0; s <= 200; s++) { const v = F.dd(-2.5 + s / 40); clo = Math.min(clo, v); chi = Math.max(chi, v); }
      const Bc = boxIn(b, -2.5, 2.5, clo - 0.2 * (chi - clo + 0.1), chi + 0.15 * (chi - clo + 0.1), 38, 14, 10, 30);
      axes(k, Bc, { xs: [-2, 0, 2], ys: [0], xl: "x", yl: "f″(x), the curvature" });
      k.strokeStyle = C.muted; k.lineWidth = 1; k.beginPath(); k.moveTo(Bc.left, Bc.Y(0)); k.lineTo(Bc.left + Bc.width, Bc.Y(0)); k.stroke();
      k.fillStyle = alpha(C.bad, 0.25);
      for (let s = 0; s < 200; s++) { const x = -2.5 + 5 * (s + 0.5) / 200, v = F.dd(x); if (v < 0) k.fillRect(Bc.X(x) - 1, Bc.Y(0), Bc.width / 200 + 1.5, Bc.Y(v) - Bc.Y(0)); }
      curve(k, Bc, F.dd, -2.5, 2.5, C.ink, 2);
      const minCurv = Math.min(...Array.from({ length: 201 }, (_, s) => F.dd(-2.5 + s / 40)));
      const verdict = minCurv >= -1e-9 && chordBad === 0 && tanBad === 0;
      out.innerHTML = `f(x) = ${F.name} · at θ = ${fmt(S.theta, 2)}: chord ${fmt(cm, 3)} vs f ${fmt(gm, 3)} ` +
        (chordBad > 0 ? `· <b style="color:var(--bad)">this chord dips below the graph by ${fmt(chordBad, 3)}</b> ` : "· chord above the graph ") +
        (tanBad > 0 ? `· <b style="color:var(--bad)">the tangent at ${fmt(S.t, 2)} rises above the graph</b> ` : "· tangent below the graph everywhere ") +
        `· min f″ on the window = ${fmt(minCurv, 2)}` + (verdict ? " · <b>consistent with convex</b>" : " · <b>not convex</b>");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- gradient descent: path on the map and the gap on a log scale, against the proved bounds ----------
  L.register("gd-rates-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "quad", kappa: 10, eta: 1, x0: 1.0, y0: 0.9, K: 80 };
    const show = knobs(root, S, 2); wire(root, S);
    const huber = (x, d = 0.15) => Math.abs(x) <= d ? 0.5 * x * x : d * (Math.abs(x) - d / 2);
    const huberG = (x, d = 0.15) => Math.max(-d, Math.min(d, x));
    const model = () => {
      if (S.kind === "quad") { const mu = 1 / S.kappa; return { f: (x, y) => 0.5 * (mu * x * x + y * y), g: (x, y) => [mu * x, y], mu, Lc: 1 }; }
      return { f: (x, y) => 4 * huber(x) + 0.5 * y * y, g: (x, y) => [4 * huberG(x), y], mu: 0, Lc: 4 };
    };
    let A = null;
    L.drag(cv, {
      hit: (x, y) => A && Math.hypot(A.X(S.x0) - x, A.Y(S.y0) - y) < 18 ? "p" : null,
      move: (_, x, y) => { S.x0 = Math.max(-1.15, Math.min(1.15, -1.2 + (x - A.left) / A.width * 2.4)); S.y0 = Math.max(-1.15, Math.min(1.15, 1.2 - (y - A.top) / A.height * 2.4)); },
    });
    function draw() {
      const M = model(), { k, a, b } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.5 });
      const side = Math.min(a.w, a.h);
      A = L.box(-1.2, 1.2, -1.2, 1.2, a.x + (a.w - side) / 2 + 4, a.y + 4, side - 8, side - 8);
      k.strokeStyle = C.line; k.strokeRect(A.left, A.top, A.width, A.height);
      const lev = Array.from({ length: 12 }, (_, i) => 0.6 * Math.pow(0.55, i));
      L.isolines(k, A, M.f, lev, i => alpha(C.data, 0.25 + 0.5 * (1 - i / 12)), { x0: -1.2, x1: 1.2, y0: -1.2, y1: 1.2, n: 80 });
      // Run gradient descent with step eta / L.
      const step = S.eta / M.Lc; let x = S.x0, y = S.y0; const pts = [[x, y]], gaps = [M.f(x, y)];
      for (let i = 0; i < S.K; i++) { const [gx, gy] = M.g(x, y); x -= step * gx; y -= step * gy; pts.push([x, y]); gaps.push(M.f(x, y)); if (!isFinite(x) || Math.abs(x) > 1e6) break; }
      path(k, A, pts, C.accent, 1.8);
      pts.slice(0, 40).forEach(([u, v]) => dot(k, A.X(u), A.Y(v), 2.2, C.accent));
      dot(k, A.X(S.x0), A.Y(S.y0), 7, C.accent, C.panel); dot(k, A.X(0), A.Y(0), 3.5, C.ink);
      label(k, "drag the start", A.left + 6, A.top + 14, { size: 11 });
      // Right: log10 of f(x_k) - f* (f* = 0 for both).
      const B = boxIn(b, 0, S.K, -12, 1, 42, 14, 12, 34);
      axes(k, B, { xs: [0, S.K / 2, S.K], ys: [0, -3, -6, -9, -12], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step k", yl: "f(xₖ) − f*", grid: true });
      const lg = v => Math.log10(Math.max(v, 1e-14));
      const r2 = S.x0 * S.x0 + S.y0 * S.y0, f0 = gaps[0];
      curve(k, B, t => lg(M.Lc * r2 / (2 * Math.max(t, 0.5))), 0.5, S.K, C.muted, 1.5, { dash: [5, 4] });
      label(k, "L‖x₀−x*‖²/2k", B.left + B.width - 4, B.Y(lg(M.Lc * r2 / (2 * S.K))) - 6, { align: "right", size: 10 });
      if (M.mu > 0) {
        curve(k, B, t => lg(Math.pow(1 - M.mu / M.Lc, t) * f0), 0, S.K, C.class1 || C.data, 1.5, { dash: [2, 3] });
        const tl = Math.max(lg(Math.pow(1 - M.mu / M.Lc, S.K * 0.6) * f0), -11.3);
        label(k, "(1 − μ/L)ᵏ (f₀ − f*)", B.X(S.K * 0.6), B.Y(tl) + 14, { size: 10, color: C.class1 || C.data });
      }
      path(k, B, gaps.map((v, i) => [i, lg(v)]), C.accent, 2.2);
      const diverged = !isFinite(gaps[gaps.length - 1]) || gaps[gaps.length - 1] > f0 * 10;
      const hit = gaps.findIndex(v => v <= 1e-6 * f0);
      const fac = S.kind === "quad" ? [Math.abs(1 - step / S.kappa), Math.abs(1 - step)] : null;
      out.innerHTML = (S.kind === "quad" ? `f = ½(μx² + y²), μ = 1/κ = ${fmt(1 / S.kappa, 3)}, L = 1 · per-axis factors |1 − ημ| = ${fmt(fac[0], 3)}, |1 − ηL| = ${fmt(fac[1], 3)}` : `f = 4·huber(x) + ½y²: convex, L = 4, but μ = 0 far from the bottom`) +
        ` · step η = ${fmt(S.eta, 2)}/L` + (diverged ? ` · <b style="color:var(--bad)">diverges: η above 2/L</b>` : hit >= 0 ? ` · gap below 10⁻⁶·f₀ after <b>${hit}</b> steps` : ` · gap after ${S.K} steps: ${fmt(gaps[gaps.length - 1], 6)}`);
    }
    root.querySelectorAll("[data-opt]").forEach(g => g.addEventListener("click", show));
    return { el: root, tick() { draw(); } };
  });

  // ---------- KKT: drag the unconstrained minimum; watch the constrained one touch the walls ----------
  L.register("kkt-touch", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cx: 1.6, cy: 1.1, q: 3, phi: 60, d: 0.5, set: "both" };
    try { Object.assign(S, JSON.parse(root.dataset.init || "{}")); } catch (e) { /* keep the defaults */ }
    knobs(root, S, 2); wire(root, S);
    const solve = () => {
      const q = S.q, n = [Math.cos(S.phi * Math.PI / 180), Math.sin(S.phi * Math.PI / 180)], d = S.d, c = [S.cx, S.cy];
      const useD = S.set !== "half", useH = S.set !== "disk";
      const f = p => (p[0] - c[0]) ** 2 + q * (p[1] - c[1]) ** 2;
      const feas = p => (!useD || p[0] * p[0] + p[1] * p[1] <= 1 + 1e-9) && (!useH || n[0] * p[0] + n[1] * p[1] <= d + 1e-9);
      const cands = [{ p: c, act: [] }];
      if (useD) { // (A + λI) x = A c, find λ ≥ 0 with |x| = 1
        const xl = l => [c[0] / (1 + l), q * c[1] / (q + l)], nr = l => Math.hypot(...xl(l));
        if (nr(0) > 1) { let lo = 0, hi = 1; while (nr(hi) > 1) hi *= 2; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; nr(m) > 1 ? lo = m : hi = m; } cands.push({ p: xl(hi), act: ["disk"] }); }
      }
      if (useH) { const Ain = [n[0], n[1] / q], s = (n[0] * c[0] + n[1] * c[1] - d) / (n[0] * Ain[0] + n[1] * Ain[1]); cands.push({ p: [c[0] - Ain[0] * s, c[1] - Ain[1] * s], act: ["half"] }); }
      if (useD && useH && Math.abs(d) <= 1) { const r = Math.sqrt(1 - d * d); [1, -1].forEach(sg => cands.push({ p: [d * n[0] - sg * r * n[1], d * n[1] + sg * r * n[0]], act: ["disk", "half"] })); }
      const ok = cands.filter(o => feas(o.p)).sort((u, v) => f(u.p) - f(v.p));
      if (!ok.length) return { empty: true, n, d, f };
      const best = ok[0], p = best.p, gf = [2 * (p[0] - c[0]), 2 * q * (p[1] - c[1])];
      const G = best.act.map(a => a === "disk" ? [2 * p[0], 2 * p[1]] : n);
      let lam = [];
      if (G.length === 1) { const g = G[0]; lam = [-(gf[0] * g[0] + gf[1] * g[1]) / (g[0] * g[0] + g[1] * g[1])]; }
      if (G.length === 2) { const [g1, g2] = G, det = g1[0] * g2[1] - g1[1] * g2[0]; lam = [-(gf[0] * g2[1] - gf[1] * g2[0]) / det, -(g1[0] * gf[1] - g1[1] * gf[0]) / det]; }
      return { p, act: best.act, lam, G, gf, n, d, f, c, useD, useH };
    };
    let A = null;
    L.drag(cv, {
      hit: (x, y) => A && Math.hypot(A.X(S.cx) - x, A.Y(S.cy) - y) < 18 ? "c" : null,
      move: (_, x, y) => { S.cx = Math.max(-2.3, Math.min(2.3, A.inv(x, y)[0])); S.cy = Math.max(-2.3, Math.min(2.3, A.inv(x, y)[1])); },
    });
    function draw() {
      const { k, W, H } = L.shape(cv, 0.6, 1.0);
      A = L.squareBox(W, H, 0, 0, 2.5, 14);
      L.grid(k, A, 1);
      const R = solve();
      // Feasible region, shaded by testing a grid of cells.
      const cell = 5; k.fillStyle = alpha(C.good || C.data, 0.13);
      for (let px = 0; px < W; px += cell) for (let py = 0; py < H; py += cell) {
        const [u, v] = A.inv(px + cell / 2, py + cell / 2);
        const inD = S.set === "half" || u * u + v * v <= 1, inH = S.set === "disk" || R.n[0] * u + R.n[1] * v <= S.d;
        if (inD && inH) k.fillRect(px, py, cell, cell);
      }
      if (S.set !== "half") { k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.arc(A.X(0), A.Y(0), A.s, 0, 2 * Math.PI); k.stroke(); }
      if (S.set !== "disk") { const n = R.n, t = [-n[1], n[0]]; k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.X(S.d * n[0] - 4 * t[0]), A.Y(S.d * n[1] - 4 * t[1])); k.lineTo(A.X(S.d * n[0] + 4 * t[0]), A.Y(S.d * n[1] + 4 * t[1])); k.stroke(); }
      const ff = (x, y) => (x - S.cx) ** 2 + S.q * (y - S.cy) ** 2;
      L.isolines(k, { ...A, left: 0, top: 0, width: W, height: H }, ff, [0.25, 1, 2, 3.5, 5.5, 8, 11], () => alpha(C.data, 0.4), { x0: A.x0, x1: A.x1, y0: A.y0, y1: A.y1, n: 70 });
      dot(k, A.X(S.cx), A.Y(S.cy), 7, C.data, C.panel);
      label(k, "unconstrained min (drag)", A.X(S.cx) + 10, A.Y(S.cy) - 10, { size: 11, color: C.data });
      if (R.empty) { out.innerHTML = `<b style="color:var(--bad)">No feasible point: the half-plane misses the disk.</b>`; return; }
      const p = R.p, fstar = R.f(p);
      L.isolines(k, { ...A, left: 0, top: 0, width: W, height: H }, ff, [fstar], () => C.accent, { x0: A.x0, x1: A.x1, y0: A.y0, y1: A.y1, n: 90, lw: 2 });
      // Forces: the pull −∇f (orange) and each wall's push −λᵢ∇hᵢ (dark, red), which cancel it.
      const sc = 0.8 / Math.max(0.5, Math.hypot(...R.gf));
      L.arrow(k, A.X(p[0]), A.Y(p[1]), A.X(p[0] - R.gf[0] * sc), A.Y(p[1] - R.gf[1] * sc), C.accent, 3);
      R.G.forEach((g, i) => L.arrow(k, A.X(p[0]), A.Y(p[1]), A.X(p[0] - R.lam[i] * g[0] * sc), A.Y(p[1] - R.lam[i] * g[1] * sc), i ? C.bad : C.ink, 2.2));
      dot(k, A.X(p[0]), A.Y(p[1]), 6, C.accent, C.panel);
      const names = { disk: "h₁ = x² + y² − 1", half: "h₂ = nᵀx − d" };
      const act = R.act.length ? R.act.map((a, i) => `${names[a]} active, λ = <b>${fmt(R.lam[i], 3)}</b>`).join(" · ") : "no constraint active: x* = c, all λ = 0";
      out.innerHTML = `x* = (${fmt(p[0], 3)}, ${fmt(p[1], 3)}), f(x*) = ${fmt(fstar, 3)} · ${act} · the pull −∇f (orange) is cancelled by the walls' pushes −λᵢ∇hᵢ · inactive constraints get λ = 0`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- momentum, Nesterov and Adam racing gradient descent down a ravine ----------
  L.register("momentum-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "quad", kappa: 50, eta: 1, beta: 0.7, alr: 0.05, K: 360, x0: -1.0, y0: 0.9 };
    const show = knobs(root, S, 3);
    const tune = () => { const q = Math.sqrt(S.kappa); S.eta = 4 / (1 + 1 / q) ** 2; S.beta = ((q - 1) / (q + 1)) ** 2; show(); };
    wire(root, S, { tune }, () => show());
    const model = () => {
      if (S.kind === "rosen") {
        const A = 0.8, Bv = 10;
        return { f: (x, y) => (A - x) ** 2 + Bv * (y - x * x) ** 2, g: (x, y) => [-2 * (A - x) - 4 * Bv * x * (y - x * x), 2 * Bv * (y - x * x)], Lc: 70, xs: [A, A * A], name: "f = (0.8 − x)² + 10(y − x²)², a curved valley; L ≈ 70 near the bottom" };
      }
      const mu = 1 / S.kappa, th = S.kind === "rot" ? Math.PI / 6 : 0, c = Math.cos(th), s = Math.sin(th);
      const f = (x, y) => { const u = c * x + s * y, v = -s * x + c * y; return 0.5 * (mu * u * u + v * v); };
      const g = (x, y) => { const u = c * x + s * y, v = -s * x + c * y, gu = mu * u, gv = v; return [c * gu - s * gv, s * gu + c * gv]; };
      return { f, g, Lc: 1, xs: [0, 0], name: `f = ½(μu² + v²), μ = 1/κ = ${fmt(mu, 3)}, L = 1${th ? ", axes turned 30°" : ""}` };
    };
    let A = null;
    L.drag(cv, {
      hit: (x, y) => A && Math.hypot(A.X(S.x0) - x, A.Y(S.y0) - y) < 18 ? "p" : null,
      move: (_, x, y) => { S.x0 = Math.max(-1.15, Math.min(1.15, -1.2 + (x - A.left) / A.width * 2.4)); S.y0 = Math.max(-1.15, Math.min(1.15, 1.2 - (y - A.top) / A.height * 2.4)); },
    });
    const METHODS = [
      { key: "gd", name: "gradient descent", col: () => C.ink },
      { key: "hb", name: "heavy ball", col: () => C.accent },
      { key: "nes", name: "Nesterov", col: () => C.data },
      { key: "adam", name: "Adam", col: () => C.good || C.class1 },
    ];
    const runAll = M => {
      // The sliders drive the heavy ball. GD and Nesterov use their textbook settings: GD at 2/(L + μ) (1/L when μ is unknown),
      // Nesterov at 1/L with momentum (√κ − 1)/(√κ + 1), or (k − 1)/(k + 2) on the curved valley.
      const h = S.eta / M.Lc, res = {}, quad = S.kind !== "rosen", q = Math.sqrt(S.kappa);
      const hGD = quad ? 2 / (M.Lc * (1 + 1 / S.kappa)) : 1 / M.Lc, hN = 1 / M.Lc;
      for (const m of METHODS) {
        let x = [S.x0, S.y0], xp = x.slice(), mm = [0, 0], vv = [0, 0];
        const pts = [x.slice()], fs = [M.f(...x)];
        for (let t = 1; t <= S.K; t++) {
          let nx;
          if (m.key === "gd") { const g = M.g(...x); nx = [x[0] - hGD * g[0], x[1] - hGD * g[1]]; }
          else if (m.key === "hb") { const g = M.g(...x); nx = [x[0] - h * g[0] + S.beta * (x[0] - xp[0]), x[1] - h * g[1] + S.beta * (x[1] - xp[1])]; }
          else if (m.key === "nes") { const bn = quad ? (q - 1) / (q + 1) : (t - 1) / (t + 2), y = [x[0] + bn * (x[0] - xp[0]), x[1] + bn * (x[1] - xp[1])], g = M.g(...y); nx = [y[0] - hN * g[0], y[1] - hN * g[1]]; }
          else {
            const g = M.g(...x); nx = x.slice();
            for (let i = 0; i < 2; i++) {
              mm[i] = 0.9 * mm[i] + 0.1 * g[i]; vv[i] = 0.999 * vv[i] + 0.001 * g[i] * g[i];
              nx[i] = x[i] - S.alr * (mm[i] / (1 - 0.9 ** t)) / (Math.sqrt(vv[i] / (1 - 0.999 ** t)) + 1e-8);
            }
          }
          xp = x; x = nx;
          if (!isFinite(x[0]) || Math.abs(x[0]) + Math.abs(x[1]) > 1e6) break;
          pts.push(x.slice()); fs.push(M.f(...x));
        }
        res[m.key] = { pts, fs };
      }
      return res;
    };
    function draw() {
      const M = model(), R = runAll(M), { k, a, b } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.5 });
      const side = Math.min(a.w, a.h);
      A = L.box(-1.2, 1.2, -1.2, 1.2, a.x + (a.w - side) / 2 + 4, a.y + 4, side - 8, side - 8);
      k.strokeStyle = C.line; k.strokeRect(A.left, A.top, A.width, A.height);
      const f0 = M.f(S.x0, S.y0), top = Math.max(f0, 0.05);
      const lev = Array.from({ length: 14 }, (_, i) => top * 1.4 * Math.pow(0.5, i));
      L.isolines(k, A, M.f, lev, i => alpha(C.muted, 0.2 + 0.4 * (1 - i / 14)), { x0: -1.2, x1: 1.2, y0: -1.2, y1: 1.2, n: 90 });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      for (const m of METHODS) { const P = R[m.key].pts.slice(0, 60); path(k, A, P, alpha(m.col(), 0.8), 1.3); P.slice(0, 25).forEach(([u, v]) => dot(k, A.X(u), A.Y(v), 1.8, m.col())); }
      k.restore();
      dot(k, A.X(S.x0), A.Y(S.y0), 7, C.ink, C.panel); dot(k, A.X(M.xs[0]), A.Y(M.xs[1]), 3.5, C.bad || C.accent);
      label(k, "drag the start", A.left + 6, A.top + A.height - 8, { size: 11 });
      // Right: log10 of f - f* for each method.
      const B = boxIn(b, 0, S.K, -10, 1, 42, 14, 12, 34);
      axes(k, B, { xs: [0, Math.round(S.K / 2), S.K], ys: [0, -2, -4, -6, -8, -10], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step k", yl: "f(xₖ) − f*", grid: true });
      const lg = v => Math.max(-10.5, Math.log10(Math.max(v, 1e-14)));
      const steps = {};
      METHODS.forEach((m, j) => {
        const F = R[m.key].fs;
        path(k, B, F.map((v, i) => [i, Math.min(lg(v), 1.2)]), m.col(), 2);
        label(k, m.name, B.left + B.width - 4, B.top + 14 + 14 * j, { align: "right", size: 11, color: m.col() });
        const hit = F.findIndex(v => v <= 1e-6 * f0);
        steps[m.key] = F.length <= S.K ? "diverges" : hit >= 0 ? `${hit}` : `> ${S.K}`;
      });
      const q = Math.sqrt(S.kappa);
      const theory = S.kind === "rosen" ? "" : ` · rates: GD at η = 2/(L+μ) (κ−1)/(κ+1) = ${fmt((S.kappa - 1) / (S.kappa + 1), 3)}, tuned heavy ball (√κ−1)/(√κ+1) = ${fmt((q - 1) / (q + 1), 3)}`;
      out.innerHTML = `${M.name} · heavy ball η = ${fmt(S.eta, 2)}/L, β = ${fmt(S.beta, 3)}; GD and Nesterov at their textbook settings; Adam lr ${fmt(S.alr, 3)} · steps to f − f* ≤ 10⁻⁶(f₀ − f*): GD <b>${steps.gd}</b>, heavy ball <b style="color:var(--accent)">${steps.hb}</b>, Nesterov <b style="color:var(--data)">${steps.nes}</b>, Adam <b>${steps.adam}</b>${theory}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- convex conjugates: the supporting line of slope y, f*(y), and the biconjugate f** ----------
  L.register("conjugate-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "well", y: 0.5 };
    const show = knobs(root, S, 2);
    const FNS = {
      quad: { name: "f(x) = x²/2", f: x => x * x / 2, yr: 2.5, star: "y²/2" },
      exp: { name: "f(x) = eˣ", f: x => Math.exp(x), yr: 4, star: "y log y − y (y > 0)" },
      abs: { name: "f(x) = |x|", f: x => Math.abs(x), yr: 1.5, star: "0 on [−1, 1], +∞ outside" },
      softplus: { name: "f(x) = log(1 + eˣ)", f: x => Math.log1p(Math.exp(x)), yr: 1.2, star: "y log y + (1 − y) log(1 − y) on [0, 1]" },
      well: { name: "f(x) = (x² − 1)², not convex", f: x => (x * x - 1) ** 2, yr: 4, star: "computed numerically" },
    };
    const ys = root.querySelector("input[data-k=y]");
    wire(root, S, {}, key => { if (key === "fn") { const F = FNS[S.fn]; ys.min = -F.yr; ys.max = F.yr; S.y = Math.max(-F.yr, Math.min(F.yr, S.y)); if (S.fn === "exp" && S.y <= 0) S.y = 1; show(); } });
    const nx = 601, X = Array.from({ length: nx }, (_, i) => -3 + 6 * i / (nx - 1));
    const memo = {};
    const star = (F, y) => { let best = -Infinity, at = 0; for (const x of X) { const v = y * x - F.f(x); if (v > best) { best = v; at = x; } } return [best, at]; };
    function draw() {
      const F = FNS[S.fn], { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.4 });
      const fx = X.map(F.f), top = Math.min(Math.max(...fx), S.fn === "exp" ? 8 : 4);
      const A = boxIn(a, -3, 3, -1.5, top, 34, 44, 10, 36);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, Math.round(top)], xl: "x", yl: "" });
      label(k, F.name, A.left, A.top - 26, { size: 11, color: C.ink });
      // biconjugate: f**(x) = sup_y (xy − f*(y)) over a y grid.
      if (!memo[S.fn]) {
        let sm = 0; for (let i = 1; i < nx; i++) sm = Math.max(sm, Math.abs(F.f(X[i]) - F.f(X[i - 1])) / (X[i] - X[i - 1]));
        const Yg = Array.from({ length: 801 }, (_, i) => -sm + 2 * sm * i / 800), Fs = Yg.map(y => star(F, y)[0]);
        memo[S.fn] = X.map(x => { let m = -Infinity; Yg.forEach((y, j) => { m = Math.max(m, x * y - Fs[j]); }); return m; });
      }
      const fss = memo[S.fn];
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      path(k, A, X.map((x, i) => [x, fx[i]]), C.ink, 2.2);
      path(k, A, X.map((x, i) => [x, fss[i]]), C.accent, 2, [5, 4]);
      const [fsy, xstar] = star(F, S.y);
      path(k, A, [[-3, -3 * S.y - fsy], [3, 3 * S.y - fsy]], C.data, 1.6);
      k.restore();
      dot(k, A.X(xstar), A.Y(F.f(xstar)), 5, C.data, C.panel);
      dot(k, A.X(0), A.Y(-fsy), 4, C.data);
      label(k, "−f*(y)", A.X(0) + 7, A.Y(-fsy) + 4, { size: 10, color: C.data });
      label(k, "f** (dashed): the convex envelope", A.left, A.top - 11, { size: 10, color: C.accent });
      // Right: f*(y).
      const yr = F.yr, vals = Array.from({ length: 121 }, (_, i) => { const y = -yr + 2 * yr * i / 120; return [y, star(F, y)[0]]; });
      const lo = Math.min(...vals.map(v => v[1])), hi = Math.max(...vals.map(v => v[1]));
      const Bx = boxIn(b, -yr, yr, lo - 0.1 * (hi - lo + 0.1), hi + 0.1 * (hi - lo + 0.1), 40, 44, 10, 36);
      axes(k, Bx, { xs: [-yr, 0, yr].map(v => Math.round(v * 10) / 10), ys: [Math.round(lo * 10) / 10, Math.round(hi * 10) / 10], xl: "slope y", yl: "f*(y)" });
      path(k, Bx, vals, C.data, 2.2);
      dot(k, Bx.X(S.y), Bx.Y(fsy), 5, C.data, C.panel);
      const edge = Math.abs(xstar) > 2.99 ? " (touching point at the edge of the window: the true value is larger, +∞ for |x| outside [−1, 1])" : "";
      out.innerHTML = `slope y = ${fmt(S.y, 2)} · f*(y) = sup over x of (yx − f(x)) = <b style="color:var(--data)">${fmt(fsy, 4)}</b>, attained at x = ${fmt(xstar, 3)}${edge} · Fenchel–Young: f(x) + f*(y) ≥ xy, with equality there: ${fmt(F.f(xstar) + fsy, 4)} = ${fmt(xstar * S.y, 4)} · closed form: f* = ${F.star}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Newton's method: the local quadratic model, pure vs damped Newton, BFGS and GD ----------
  L.register("newton-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "rosen", x0: -1.2, y0: 1.0 };
    const FN = {
      rosen: {
        name: "Rosenbrock: (1 − x)² + 100(y − x²)²", box: [-2, 2, -1, 3], start: [-1.2, 1.0], xs: [1, 1],
        f: (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2,
        g: (x, y) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)],
        H: (x, y) => [[2 - 400 * (y - 3 * x * x), -400 * x], [-400 * x, 200]], log: true,
      },
      quad: (() => {
        const mu = 0.02, c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
        const Hm = [[c * c * mu + s * s, c * s * (mu - 1)], [c * s * (mu - 1), s * s * mu + c * c]];
        return {
          name: "quadratic, κ = 50, axes turned 30°", box: [-1.2, 1.2, -1.2, 1.2], start: [-1.0, 0.9], xs: [0, 0],
          f: (x, y) => 0.5 * (Hm[0][0] * x * x + 2 * Hm[0][1] * x * y + Hm[1][1] * y * y),
          g: (x, y) => [Hm[0][0] * x + Hm[0][1] * y, Hm[0][1] * x + Hm[1][1] * y], H: () => Hm, log: true,
        };
      })(),
      saddle: {
        name: "x²/2 + y⁴/4 − y²/2: minima at (0, ±1), saddle at 0", box: [-1.5, 1.5, -1.5, 1.5], start: [1.0, 0.3], xs: [0, 1],
        f: (x, y) => x * x / 2 + y ** 4 / 4 - y * y / 2,
        g: (x, y) => [x, y ** 3 - y], H: (x, y) => [[1, 0], [0, 3 * y * y - 1]], fmin: -0.25,
      },
      bowl: {
        name: "√(1 + x² + y²): convex, but pure Newton sends r to −r³", box: [-3, 3, -3, 3], start: [1.2, 0.5], xs: [0, 0],
        f: (x, y) => Math.sqrt(1 + x * x + y * y),
        g: (x, y) => { const q = Math.sqrt(1 + x * x + y * y); return [x / q, y / q]; },
        H: (x, y) => { const q2 = 1 + x * x + y * y, q3 = q2 ** 1.5; return [[(q2 - x * x) / q3, -x * y / q3], [-x * y / q3, (q2 - y * y) / q3]]; }, fmin: 1,
      },
    };
    wire(root, S, {}, key => { if (key === "fn") { [S.x0, S.y0] = FN[S.fn].start; } });
    const solve = (H, g, shift = 0) => { const a = H[0][0] + shift, b = H[0][1], d = H[1][1] + shift, det = a * d - b * b; return [(d * g[0] - b * g[1]) / det, (a * g[1] - b * g[0]) / det]; };
    const eig = H => { const t = (H[0][0] + H[1][1]) / 2, r = Math.hypot((H[0][0] - H[1][1]) / 2, H[0][1]); return [t - r, t + r]; };
    const METHODS = [
      { key: "gd", name: "gradient descent", col: () => C.muted },
      { key: "newton", name: "pure Newton", col: () => C.accent },
      { key: "damped", name: "damped Newton", col: () => C.data },
      { key: "bfgs", name: "BFGS", col: () => C.ink },
    ];
    const K = 60;
    const run = (F, m) => {
      let x = [S.x0, S.y0], B = [[1, 0], [0, 1]];
      const pts = [x.slice()], gn = [Math.hypot(...F.g(...x))];
      for (let k = 0; k < K; k++) {
        const g = F.g(...x);
        if (Math.hypot(...g) < 1e-12) break;
        let d;
        if (m === "gd") d = [-g[0], -g[1]];
        else if (m === "newton") { const s = solve(F.H(...x), g); d = [-s[0], -s[1]]; }
        else if (m === "damped") { const H = F.H(...x), lo = eig(H)[0], sh = lo > 1e-6 ? 0 : -lo + 1e-3 * (1 + Math.abs(lo)); const s = solve(H, g, sh); d = [-s[0], -s[1]]; }
        else { const s = solve(B, g); d = [-s[0], -s[1]]; }
        let a = 1;
        if (m !== "newton") { const f0 = F.f(...x), sl = g[0] * d[0] + g[1] * d[1]; while (F.f(x[0] + a * d[0], x[1] + a * d[1]) > f0 + 1e-4 * a * sl && a > 1e-12) a *= 0.5; if (a <= 1e-12) break; }
        const xn = [x[0] + a * d[0], x[1] + a * d[1]];
        if (m === "bfgs") {
          const s = [xn[0] - x[0], xn[1] - x[1]], gnw = F.g(...xn), y = [gnw[0] - g[0], gnw[1] - g[1]], sy = s[0] * y[0] + s[1] * y[1];
          if (sy > 1e-14) {
            const Bs = [B[0][0] * s[0] + B[0][1] * s[1], B[1][0] * s[0] + B[1][1] * s[1]], sBs = s[0] * Bs[0] + s[1] * Bs[1];
            B = [0, 1].map(i => [0, 1].map(j => B[i][j] - Bs[i] * Bs[j] / sBs + y[i] * y[j] / sy));
          }
        }
        x = xn;
        if (!isFinite(x[0]) || Math.hypot(...x) > 1e8) { pts.push(x); gn.push(Infinity); break; }
        pts.push(x.slice()); gn.push(Math.hypot(...F.g(...x)));
      }
      return { pts, gn };
    };
    let A = null;
    L.drag(cv, {
      hit: (x, y) => A && Math.hypot(A.X(S.x0) - x, A.Y(S.y0) - y) < 18 ? "p" : null,
      move: (_, x, y) => { const [x0, x1, y0, y1] = FN[S.fn].box; S.x0 = Math.max(x0, Math.min(x1, x0 + (x - A.left) / A.width * (x1 - x0))); S.y0 = Math.max(y0, Math.min(y1, y1 - (y - A.top) / A.height * (y1 - y0))); },
    });
    function draw() {
      const F = FN[S.fn], [bx0, bx1, by0, by1] = F.box, { k, a, b } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.5 });
      const side = Math.min(a.w, a.h) - 8;
      A = L.box(bx0, bx1, by0, by1, a.x + (a.w - side) / 2, a.y + 4, side, side);
      k.strokeStyle = C.line; k.strokeRect(A.left, A.top, A.width, A.height);
      const fmin = F.fmin ?? 0, f0 = F.f(S.x0, S.y0);
      const lev = F.log ? Array.from({ length: 16 }, (_, i) => fmin + Math.max(f0, 1e-3) * 4 * Math.pow(0.4, i)) : Array.from({ length: 14 }, (_, i) => fmin + 0.02 + 0.25 * i * i * (F.f(bx1, by1) - fmin) / 169);
      L.isolines(k, A, F.f, lev, i => alpha(C.muted, 0.18 + 0.3 * (1 - i / lev.length)), { x0: bx0, x1: bx1, y0: by0, y1: by1, n: 100 });
      // The local quadratic model at the start, and the Newton step to its stationary point.
      const g0 = F.g(S.x0, S.y0), H0 = F.H(S.x0, S.y0), ev = eig(H0), st = solve(H0, g0), xn = [S.x0 - st[0], S.y0 - st[1]];
      const model = (x, y) => { const dx = x - S.x0, dy = y - S.y0; return g0[0] * dx + g0[1] * dy + 0.5 * (H0[0][0] * dx * dx + 2 * H0[0][1] * dx * dy + H0[1][1] * dy * dy); };
      const mn = model(...xn), span = Math.abs(mn) + 1e-9;
      L.isolines(k, A, model, [0.25, 0.5, 0.75].map(t => mn + (ev[0] > 0 ? 1 : -1) * t * span), () => alpha(C.accent, 0.55), { x0: bx0, x1: bx1, y0: by0, y1: by1, n: 80, lw: 1.2 });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      const R = {};
      for (const m of METHODS) { R[m.key] = run(F, m.key); const P = R[m.key].pts.slice(0, m.key === "gd" ? K : 25); path(k, A, P, alpha(m.col(), 0.85), m.key === "gd" ? 1 : 1.6); P.forEach(([u, v]) => dot(k, A.X(u), A.Y(v), m.key === "gd" ? 1.4 : 2.4, m.col())); }
      if (isFinite(xn[0])) L.arrow(k, A.X(S.x0), A.Y(S.y0), A.X(xn[0]), A.Y(xn[1]), alpha(C.accent, 0.8), 2);
      k.restore();
      dot(k, A.X(S.x0), A.Y(S.y0), 7, C.ink, C.panel); dot(k, A.X(F.xs[0]), A.Y(F.xs[1]), 3.5, C.bad || C.accent);
      label(k, "drag the start · orange rings: the quadratic model there", A.left + 6, A.top + A.height - 8, { size: 10 });
      // Right: log10 |∇f| against iteration.
      const B = boxIn(b, 0, 40, -12, 3, 42, 44, 12, 34);
      axes(k, B, { xs: [0, 10, 20, 30, 40], ys: [3, 0, -4, -8, -12], fy: v => v === 0 ? "1" : `1e${v}`, xl: "iteration", yl: "|∇f|", grid: true });
      const steps = {};
      METHODS.forEach((m, j) => {
        const G = R[m.key].gn, P = R[m.key].pts;
        path(k, B, G.slice(0, 41).map((v, i) => [i, Math.max(-12.5, Math.min(3.3, Math.log10(Math.max(v, 1e-14))))]), m.col(), 2);
        label(k, m.name, B.left + (j % 2) * B.width / 2, B.top - 26 + 14 * (j >> 1), { size: 11, color: m.col() });
        const end = P[P.length - 1], hit = G.findIndex(v => v < 1e-8);
        const atMin = Math.hypot(end[0] - F.xs[0], Math.abs(end[1]) - Math.abs(F.xs[1])) < 1e-3, saddle = S.fn === "saddle" && Math.hypot(...end) < 1e-3;
        steps[m.key] = !isFinite(G[G.length - 1]) ? "diverges" : hit < 0 ? `> ${K}` : saddle ? `${hit} (to the saddle)` : `${hit}${atMin ? "" : " (not the minimum)"}`;
      });
      const kind = ev[0] > 0 ? "positive definite: the model is a bowl and the step goes to its bottom" : ev[1] < 0 ? "negative definite: the model is a cap and pure Newton jumps to its top" : "indefinite: the model is a saddle and pure Newton jumps to it";
      out.innerHTML = `${F.name} · Hessian at the start has eigenvalues ${fmt(ev[0], 3)} and ${fmt(ev[1], 3)}, ${kind} · iterations to |∇f| < 10⁻⁸: GD <b>${steps.gd}</b>, pure Newton <b style="color:var(--accent)">${steps.newton}</b>, damped Newton <b style="color:var(--data)">${steps.damped}</b>, BFGS <b>${steps.bfgs}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- stochastic approximation: noisy gradient steps under different step-size schedules ----------
  L.register("sa-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rule: "inv", c: 1, sig: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    const lam = [1, 0.2], T = 4000, Rn = 40;
    const alphaOf = t => S.rule === "const" ? 0.1 * S.c : S.rule === "inv" ? S.c / (t + 5) : Math.min(1, S.c * Math.pow(t, -0.6));
    let seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const ticks = Array.from({ length: 41 }, (_, i) => Math.round(Math.pow(10, i / 10 * Math.log10(T))));
    function simulate() {
      seed = 7;
      const mseL = new Float64Array(T + 1), mseA = new Float64Array(T + 1); let path0 = [], avg0 = [];
      for (let r = 0; r < Rn; r++) {
        let x = [1.6, 1.6], a = [0, 0];
        for (let t = 1; t <= T; t++) {
          const al = alphaOf(t);
          for (let i = 0; i < 2; i++) { x[i] -= al * (lam[i] * x[i] + S.sig * gauss()); a[i] += (x[i] - a[i]) / t; }
          mseL[t] += (x[0] * x[0] + x[1] * x[1]) / Rn; mseA[t] += (a[0] * a[0] + a[1] * a[1]) / Rn;
          if (r === 0 && t <= 400) { path0.push(x.slice()); avg0.push(a.slice()); }
          if (!isFinite(x[0]) || Math.abs(x[0]) > 1e6) { for (let u = t; u <= T; u++) { mseL[u] = Infinity; mseA[u] = Infinity; } r = Rn; break; }
        }
      }
      return { mseL, mseA, path0, avg0 };
    }
    let key = "", R = null;
    function draw() {
      const k2 = `${S.rule}|${S.c}|${S.sig}`; if (k2 !== key) { key = k2; R = simulate(); }
      const { k, a, b } = panes(cv, { frac: 0.42, wide: 0.42, narrow: 1.5 });
      const side = Math.min(a.w, a.h - 24) - 8;
      const A = L.box(-2, 2, -2, 2, a.x + (a.w - side) / 2, a.y + 4, side, side);
      k.strokeStyle = C.line; k.strokeRect(A.left, A.top, A.width, A.height);
      const f = (x, y) => 0.5 * (lam[0] * x * x + lam[1] * y * y);
      L.isolines(k, A, f, [0.02, 0.08, 0.2, 0.4, 0.8, 1.4, 2.2], i => alpha(C.muted, 0.35), { x0: -2, x1: 2, y0: -2, y1: 2, n: 60 });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      path(k, A, R.path0, alpha(C.data, 0.55), 1);
      path(k, A, R.avg0, C.accent, 2);
      k.restore();
      dot(k, A.X(1.6), A.Y(1.6), 5, C.ink, C.panel); dot(k, A.X(0), A.Y(0), 3.5, C.ink);
      label(k, "one run, first 400 steps: iterates (blue), running average (orange)", A.left + 4, A.top + A.height + 16, { size: 10 });
      // Right: log-log MSE.
      const B = boxIn(b, 0, Math.log10(T), -5, 1, 46, 40, 12, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [1, 0, -1, -2, -3, -4, -5], fx: v => `1e${v}`, fy: v => v === 0 ? "1" : `1e${v}`, xl: "step t", yl: "E|x − x*|²", grid: true });
      const lg = v => Math.max(-5.3, Math.min(1.2, Math.log10(Math.max(v, 1e-9))));
      const pts = arr => ticks.filter(t => t >= 1).map(t => [Math.log10(t), lg(arr[t])]);
      const crb = t => S.sig * S.sig * (1 / lam[0] ** 2 + 1 / lam[1] ** 2) / t;
      path(k, B, ticks.filter(t => t >= 1).map(t => [Math.log10(t), lg(crb(t))]), alpha(C.ink, 0.5), 1.2, [4, 4]);
      path(k, B, pts(R.mseL), C.data, 2); path(k, B, pts(R.mseA), C.accent, 2);
      label(k, "last iterate", B.left, B.top - 26, { size: 11, color: C.data });
      label(k, "average of iterates", B.left + B.width * 0.36, B.top - 26, { size: 11, color: C.accent });
      label(k, "dashed: best possible, σ² tr(H⁻²)/t", B.left, B.top - 12, { size: 10, color: C.muted });
      const lmin = lam[1];
      const theory = S.rule === "const" ? `constant step α = ${fmt(0.1 * S.c, 3)}: the last iterate stalls at a noise floor, about Σ ασ²/(λᵢ(2 − αλᵢ)) = ${fmt(S.sig * S.sig * [0, 1].reduce((s, i) => s + 0.1 * S.c / (lam[i] * (2 - 0.1 * S.c * lam[i])), 0), 3)}`
        : S.rule === "inv" ? `αₜ = c/(t + 5) with c = ${fmt(S.c, 2)}: since c·λ_min = ${fmt(S.c * lmin, 2)} ${S.c * lmin > 0.5 ? "> ½, the last iterate decays like 1/t" : "< ½, the slow direction decays only like t^(−2cλ_min) = t^" + fmt(-2 * S.c * lmin, 2)}`
        : `αₜ = c·t^(−0.6): the last iterate decays like t^(−0.6), and the average like 1/t, close to the best possible constant`;
      const diverged = !isFinite(R.mseL[T]);
      out.innerHTML = diverged ? `diverged: the first steps are too large for the stiff direction (λ = 1). Lower c.` : `${theory} · at t = ${T}: last iterate <b style="color:var(--data)">${R.mseL[T].toExponential(2)}</b>, average <b style="color:var(--accent)">${R.mseA[T].toExponential(2)}</b>, best possible ${crb(T).toExponential(2)}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // Each one-parameter experiment supplies curves in data coordinates and its own units.
  function methodPlot(root, experiment) {
    const canvas=root.querySelector("canvas"), slider=root.querySelector("input");
    const readout=root.querySelector("[data-role=readout]");
    let model;
    function update() {
      model=experiment(Number(slider.value));
      readout.textContent=model.summary;
    }
    slider.addEventListener("input",update); update();
    return {el:root,tick() {
      const {k,W,H}=L.shape(canvas,0.46,0.83);
      const [x0,x1,y0,y1]=model.range;
      const B=L.box(x0,x1,y0,y1,49,24,W-65,H-68);
      axes(k,B,{xs:model.xs,ys:model.ys,xl:model.xLabel,grid:true});
      label(k,model.yLabel,B.left,B.top-9,{size:12});
      k.save(); k.beginPath(); k.rect(B.left-1,B.top-1,B.width+2,B.height+2); k.clip();
      model.lines.forEach((line,i)=>path(k,B,line,i===0?C.accent:C.data,2.3,i===0?null:[5,3]));
      for(const [x,y] of model.points ?? (model.point ? [model.point] : [])) dot(k,B.X(x),B.Y(y),4,C.ink);
      k.restore();
    }};
  }
  const sampled = (n,fn) => Array.from({length:n+1},(_,i)=>fn(i));
  L.register("fenchel-contact",root=>methodPlot(root,y=>{
    const f=x=>x*x/2+Math.abs(x), x=Math.sign(y)*Math.max(0,Math.abs(y)-1), conjugate=x*y-f(x);
    return {range:[-2.5,2.5,-2,6],xs:[-2,0,2],ys:[0,2,4,6],xLabel:"x",yLabel:"function and affine support",
      lines:[sampled(160,i=>{const u=i/32-2.5;return [u,f(u)];}),[[-2.5,-2.5*y-conjugate],[2.5,2.5*y-conjugate]]],
      point:[x,f(x)],summary:"Slope "+y.toFixed(2)+" · contact x = "+x.toFixed(2)+" · conjugate "+conjugate.toFixed(4)+" · dashed: supporting line"};
  }));
  L.register("prox-threshold",root=>methodPlot(root,threshold=>{
    const soft=x=>Math.sign(x)*Math.max(0,Math.abs(x)-threshold);
    return {range:[-3,3,-3,3],xs:[-3,0,3],ys:[-3,0,3],xLabel:"input v",yLabel:"proximal output",
      lines:[sampled(120,i=>{const x=i/20-3;return [x,soft(x)];}),[[-3,-3],[3,3]]],
      point:[1.5,soft(1.5)],summary:"Threshold "+threshold.toFixed(2)+" · prox(1.5) = "+soft(1.5).toFixed(2)+" · dashed: unchanged input"};
  }));
  L.register("mirror-simplex",root=>methodPlot(root,eta=>{
    function weights(t) {const z=Math.exp(-eta*t), sum=1+z+z*z;return [1/sum,z/sum,z*z/sum];}
    const last=weights(8);
    return {range:[0,8,0,1],xs:[0,4,8],ys:[0,0.5,1],xLabel:"update",yLabel:"probability",
      lines:[sampled(8,t=>[t,weights(t)[0]]),sampled(8,t=>[t,weights(t)[2]])],
      summary:"η = "+eta.toFixed(2)+" · after 8 steps p(best) = "+last[0].toFixed(6)+" · dashed: most costly action"};
  }));
  L.register("online-regret-path",root=>methodPlot(root,power=>{
    const T=2**power;
    const regret=(t,eta)=>Math.floor(t/2)*eta;
    return {range:[0,T,0,T/2],xs:[0,T/2,T],ys:[0,T/4,T/2],xLabel:"completed rounds (even)",yLabel:"static regret",
      lines:[sampled(T/2,i=>[2*i,regret(2*i,1/Math.sqrt(T))]),sampled(T/2,i=>[2*i,regret(2*i,1)])],
      summary:"T = "+T+" · tuned regret "+regret(T,1/Math.sqrt(T)).toFixed(3)+" · dashed: unit-step regret "+regret(T,1)};
  }));
  L.register("strict-saddle-path",root=>methodPlot(root,initial=>{
    let x=initial, y=1, exit=null;
    const states=sampled(120,t=>{
      if(exit===null && Math.abs(x)>=0.5) exit=t;
      const state=[t,x,y];x-=0.1*x*(x*x-1);y*=0.9;return state;
    });
    return {range:[0,120,0,1.05],xs:[0,60,120],ys:[0,0.5,1],xLabel:"gradient step",yLabel:"coordinate",
      lines:[states.map(([t,x])=>[t,x]),states.map(([t,x,y])=>[t,y])],
      summary:"Initial x = "+initial.toFixed(3)+" · first x ≥ 0.5: "+(exit===null?"never within horizon":exit)+" · dashed: stable y coordinate"};
  }));
  L.register("game-step-radius",root=>methodPlot(root,eta=>{
    const g=Math.sqrt(1+eta*eta), e=Math.sqrt(1-eta*eta+eta**4);
    return {range:[0,12,-1.5,2.5],xs:[0,6,12],ys:[-1,0,1,2],xLabel:"update",yLabel:"log₁₀ radius",
      lines:[sampled(12,t=>[t,t*Math.log10(e)]),sampled(12,t=>[t,t*Math.log10(g)])],
      summary:"η = "+eta.toFixed(2)+" · extragradient radius at 12: "+(e**12).toFixed(5)+" · dashed: simultaneous radius "+(g**12).toFixed(5)};
  }));
  L.register("lp-support-line",root=>methodPlot(root,price=>{
    const vertices=[[0,0],[2,0],[2,2],[1,3],[0,3],[0,0]];
    const best=Math.max(...vertices.map(([x,y])=>price*x+y));
    return {range:[-0.2,3.5,-0.2,4],xs:[0,1,2,3],ys:[0,1,2,3],xLabel:"product x",yLabel:"product y",
      lines:[vertices,[[0,best],[3.5,best-price*3.5]]],point:price<1?[1,3]:[2,2],
      summary:"Unit value of x: "+price.toFixed(2)+" · maximum "+best.toFixed(2)+(price===1?" · entire sloping edge optimal":" · one optimal vertex")};
  }));
  L.register("odd-cycle-cover",root=>methodPlot(root,index=>{
    const size=2*index+1;
    const nodes=sampled(size,i=>[Math.cos(2*Math.PI*i/size),Math.sin(2*Math.PI*i/size)]);
    const marks=nodes.slice(0,-1).filter((_,i)=>i%2===0);
    return {range:[-1.4,1.4,-1.4,1.4],xs:[],ys:[],xLabel:"",yLabel:"cycle and selected cover vertices",lines:[nodes],points:marks,
      summary:size+" vertices · integral cover "+(index+1)+" (marked) · fractional optimum "+(size/2)+" · ratio "+((index+1)/(size/2)).toFixed(4)};
  }));
  L.register("sdp-rounding",root=>methodPlot(root,spread=>{
    const angle=2*Math.PI*spread/3;
    const lengths=[angle,angle,Math.min(2*angle,2*Math.PI-2*angle)];
    const sdp=lengths.reduce((s,a)=>s+(1-Math.cos(a))/2,0);
    const rounded=lengths.reduce((s,a)=>s+a/Math.PI,0);
    const edge=t=>[t,(1-Math.cos(Math.PI*t))/2];
    return {range:[0,1,0,1],xs:[0,0.5,1],ys:[0,0.5,1],xLabel:"angle / π",yLabel:"edge contribution",
      lines:[sampled(120,i=>edge(i/120)),[[0,0],[1,1]]],point:edge(angle/Math.PI),
      summary:"Spread "+spread.toFixed(2)+" · triangle SDP "+sdp.toFixed(4)+" · expected rounded cut "+rounded.toFixed(4)+" · dashed: separation probability"};
  }));
  L.register("zeroth-order-noise",root=>methodPlot(root,logh=>{
    const mse=s=>{const h=10**s;return h**4+0.0001/(2*h*h);};
    return {range:[-2,0,-3,0.1],xs:[-2,-1,0],ys:[-3,-2,-1,0],xLabel:"log₁₀ step h",yLabel:"log₁₀ mean square error",
      lines:[sampled(140,i=>{const x=-2+i/70;return [x,Math.log10(mse(x))];})],
      point:[logh,Math.log10(mse(logh))],summary:"h = "+(10**logh).toFixed(4)+" · theoretical MSE "+mse(logh).toFixed(6)+" · noise standard deviation 0.01"};
  }));
  L.register("scalar-lqr",root=>methodPlot(root,horizon=>{
    let P=1;
    const gains=[];
    for(let k=0;k<horizon;k++){const gain=P/(1+P);gains.push(gain);P=1+gain;}
    let x=2;const states=[[0,x]];
    gains.reverse().forEach((gain,t)=>{x*=1-gain;states.push([t+1,x]);});
    return {range:[0,horizon,0,2.2],xs:[0,horizon],ys:[0,1,2],xLabel:"time step",yLabel:"inventory deviation",
      lines:[states,[[0,2],[horizon,2]]],summary:"Horizon "+horizon+" · first gain "+gains[0].toFixed(6)+" · optimal cost "+(4*P).toFixed(6)+" · dashed: no control"};
  }));
})();
