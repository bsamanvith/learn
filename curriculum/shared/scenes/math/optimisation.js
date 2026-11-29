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
})();
