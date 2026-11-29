// Scenes for the linear algebra chapters: eigenvectors, the spectral theorem, the SVD, PCA, and conditioning.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, sliders and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, curve, path, tweenTo, stepTween, rng, gauss } = L;

  // ---------- small 2 × 2 linear algebra ----------
  const mul = (M, [x, y]) => [M[0] * x + M[1] * y, M[2] * x + M[3] * y];
  const mm = (P, Q) => [P[0] * Q[0] + P[1] * Q[2], P[0] * Q[1] + P[1] * Q[3], P[2] * Q[0] + P[3] * Q[2], P[2] * Q[1] + P[3] * Q[3]];
  const rot = a => [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  const norm = ([x, y]) => Math.hypot(x, y);
  const unit = v => { const n = norm(v) || 1; return [v[0] / n, v[1] / n]; };
  // Eigenvalues of [[a, b], [c, d]]: real pair (sorted by |λ| descending) with eigenvectors, or a complex pair.
  function eig2([a, b, c, d]) {
    const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
    if (disc < -1e-12) return { real: false, re: tr / 2, im: Math.sqrt(-disc), tr, det };
    const s = Math.sqrt(Math.max(0, disc));
    const ls = [tr / 2 + s, tr / 2 - s].sort((p, q) => Math.abs(q) - Math.abs(p));
    const vec = l => {
      // A null vector of A − λI: use the larger row for stability.
      const r1 = [a - l, b], r2 = [c, d - l];
      const r = norm(r1) >= norm(r2) ? r1 : r2;
      if (norm(r) < 1e-9) return null; // A = λI: every direction is an eigenvector
      return unit([-r[1], r[0]]);
    };
    return { real: true, l: ls, v: ls.map(vec), tr, det, repeated: s < 1e-6 };
  }
  // Symmetric [[a, b], [b, d]]: λ1 ≥ λ2 with orthonormal eigenvectors.
  function eigSym(a, b, d) {
    const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b), th = 0.5 * Math.atan2(2 * b, a - d);
    return { l1: m + r, l2: m - r, q1: [Math.cos(th), Math.sin(th)], q2: [-Math.sin(th), Math.cos(th)], th };
  }
  // A = R(φ) · diag(σ1, σ2s) · R(θ)ᵀ with σ1 ≥ |σ2s|, both factors proper rotations (σ2s < 0 when det A < 0).
  function svd2(M) {
    const [a, b, c, d] = M;
    const ata = [a * a + c * c, a * b + c * d, b * b + d * d];
    const E = eigSym(ata[0], ata[1], ata[2]);
    const s1 = Math.sqrt(Math.max(0, E.l1)), s2 = Math.sqrt(Math.max(0, E.l2));
    const th = E.th, v1 = E.q1;
    let u1 = mul(M, v1); u1 = s1 > 1e-9 ? [u1[0] / s1, u1[1] / s1] : [1, 0];
    const phi = Math.atan2(u1[1], u1[0]);
    const det = a * d - b * c;
    return { s1, s2, s2s: det < 0 ? -s2 : s2, th, phi, v1, v2: E.q2, u1, u2: [-Math.sin(phi), Math.cos(phi)], det };
  }
  const v2s = (v, d = 2) => `(${fmt(v[0], d)}, ${fmt(v[1], d)})`;
  const mat = (M, d = 2) => `[[${fmt(M[0], d)}, ${fmt(M[1], d)}], [${fmt(M[2], d)}, ${fmt(M[3], d)}]]`;
  // Light grid and axes inside a square box B (from L.squareBox).
  const grid = (k, B, span) => {
    k.lineWidth = 1;
    for (let i = -Math.ceil(span); i <= Math.ceil(span); i++) {
      k.strokeStyle = i === 0 ? alpha(C.muted, 0.7) : alpha(C.line, 0.6);
      k.beginPath(); k.moveTo(B.X(i), B.Y(-span * 2)); k.lineTo(B.X(i), B.Y(span * 2)); k.stroke();
      k.beginPath(); k.moveTo(B.X(-span * 2), B.Y(i)); k.lineTo(B.X(span * 2), B.Y(i)); k.stroke();
    }
  };
  // A square data box inside a pane p (from panes()).
  const sqIn = (p, half, pad = 14) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    return { s, X: x => cx + x * s, Y: y => cy - y * s, inv: (px, py) => [(px - cx) / s, (cy - py) / s], left: p.x, top: p.y, width: p.w, height: p.h };
  };
  const line = (k, B, v, color, lw = 1.5, dash = [6, 5], ext = 20) => {
    k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
    k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash);
    k.beginPath(); k.moveTo(B.X(-ext * v[0]), B.Y(-ext * v[1])); k.lineTo(B.X(ext * v[0]), B.Y(ext * v[1])); k.stroke(); k.restore();
  };
  const arrow = (k, B, from, to, color, lw = 2.5) => L.arrow(k, B.X(from[0]), B.Y(from[1]), B.X(to[0]), B.Y(to[1]), color, lw);
  const tex = (k, t, x, y, color, size = 15, align = "left") => label(k, t, x, y, { color, size, font: C.display, align });
  const presetsOn = (root, S, P, ms = 900) => root.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => {
    const p = P[btn.dataset.preset]; if (p) tweenTo(S, p, ms);
  }));

  // ---------- eigenvectors · hunt for directions that only stretch ----------
  // Left: x on the unit circle and Ax. Right: the cross product x × Ax as x turns; its zeros are the eigen-directions.
  L.register("eigenhunt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 4, b: 1, c: 2, d: 3, th: 0.35, sweep: false, tween: null };
    const show = knobs(root, S, 2);
    presetsOn(root, S, {
      example: { a: 4, b: 1, c: 2, d: 3 }, symmetric: { a: 2, b: 1, c: 1, d: 2 }, shear: { a: 1, b: 1, c: 0, d: 1 },
      rotate: { a: 0.8, b: -0.6, c: 0.6, d: 0.8 }, reflect: { a: 0.6, b: 0.8, c: 0.8, d: -0.6 }, scalar: { a: 1.5, b: 0, c: 0, d: 1.5 },
    });
    wire(root, S, { sweep: () => { S.sweep = !S.sweep; } });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x < G.left + G.width + 1 ? "x" : null,
      move: (n, x, y) => { const [u, v] = G.inv(x, y); if (Math.hypot(u, v) > 0.05) { S.th = Math.atan2(v, u); if (S.th < 0) S.th += 2 * Math.PI; show(); } },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.5 });
      const M = [S.a, S.b, S.c, S.d], E = eig2(M);
      let reach = 1.2; for (let i = 0; i < 64; i++) { const t = i / 64 * 2 * Math.PI; reach = Math.max(reach, norm(mul(M, [Math.cos(t), Math.sin(t)]))); }
      const half = Math.max(1.6, reach * 1.08);
      G = sqIn(a, half);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip();
      grid(k, G, half);
      // unit circle and its image ellipse
      k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1.3; k.beginPath(); k.arc(G.X(0), G.Y(0), G.s, 0, 2 * Math.PI); k.stroke();
      k.strokeStyle = alpha(C.accent, 0.45); k.setLineDash([4, 4]); k.beginPath();
      for (let i = 0; i <= 120; i++) { const t = i / 120 * 2 * Math.PI, p = mul(M, [Math.cos(t), Math.sin(t)]); i ? k.lineTo(G.X(p[0]), G.Y(p[1])) : k.moveTo(G.X(p[0]), G.Y(p[1])); }
      k.stroke(); k.setLineDash([]);
      if (E.real) E.v.forEach((v, i) => v && line(k, G, v, alpha(C.good, 0.8), 1.6));
      const x = [Math.cos(S.th), Math.sin(S.th)], Ax = mul(M, x);
      const cross = x[0] * Ax[1] - x[1] * Ax[0], dotp = x[0] * Ax[0] + x[1] * Ax[1];
      const ang = Math.abs(Math.atan2(cross, dotp)), hit = norm(Ax) > 1e-6 && (ang < 0.035 || Math.PI - ang < 0.035);
      arrow(k, G, [0, 0], Ax, hit ? C.good : C.accent, 3.2);
      arrow(k, G, [0, 0], x, C.data, 3.2);
      tex(k, "x", G.X(x[0] * 1.12) - 4, G.Y(x[1] * 1.12) + 5, C.data);
      tex(k, "Ax", G.X(Ax[0]) + 8, G.Y(Ax[1]) - 6, hit ? C.good : C.accent);
      k.restore();

      // right: x × Ax over a half turn (it repeats with period π)
      const vals = []; let m = 0.5;
      for (let i = 0; i <= 180; i++) { const t = i / 180 * Math.PI, u = [Math.cos(t), Math.sin(t)], w = mul(M, u); const z = u[0] * w[1] - u[1] * w[0]; vals.push(z); m = Math.max(m, Math.abs(z)); }
      const P = boxIn(b, 0, Math.PI, -m * 1.1, m * 1.1, 40, 22, 12, 40);
      axes(k, P, { xs: [0, Math.PI / 2, Math.PI], fx: v => v === 0 ? "0" : v < 2 ? "π/2" : "π", ys: [-m, 0, m].map(v => +v.toFixed(1)), fy: v => fmt(v, 1), xl: "angle of x", grid: true });
      label(k, "x × Ax  (zero ⇔ x is an eigenvector)", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      curve(k, P, t => { const u = [Math.cos(t), Math.sin(t)], w = mul(M, u); return u[0] * w[1] - u[1] * w[0]; }, 0, Math.PI, C.accent, 2.2);
      for (let i = 0; i < 180; i++) if (vals[i] === 0 || vals[i] * vals[i + 1] < 0) { const t = (i + vals[i] / (vals[i] - vals[i + 1])) / 180 * Math.PI; dot(k, P.X(t), P.Y(0), 5, C.good); }
      const tm = S.th % Math.PI;
      dot(k, P.X(tm), P.Y(cross), 6, C.panel, hit ? C.good : C.data, 3);

      let msg;
      if (!E.real) msg = `eigenvalues are <b>complex</b>: ${fmt(E.re, 2)} ± ${fmt(E.im, 2)}i. No real direction stays on its line, so the curve never touches zero.`;
      else if (E.v[0] === null) msg = `A = ${fmt(E.l[0], 2)}·I: <b>every</b> direction is an eigenvector (the curve is zero everywhere).`;
      else msg = `eigenvalues <b>${fmt(E.l[0], 3)}</b> and <b>${fmt(E.l[1], 3)}</b>` + (E.repeated && Math.abs(E.l[0] - E.l[1]) < 1e-6 && Math.abs(M[1]) + Math.abs(M[2]) > 1e-6 ? " (repeated, but only <b>one</b> eigen-direction: defective)" : "") + ` · trace ${fmt(E.tr, 2)} = λ₁ + λ₂ · det ${fmt(E.det, 2)} = λ₁λ₂`;
      out.innerHTML = `A = ${mat(M)} · x = ${v2s(x)} ↦ Ax = ${v2s(Ax)}` + (hit ? ` · <b style="color:var(--good)">eigenvector! Ax = ${fmt(dotp, 3)}·x</b>` : ` · angle between x and Ax ${fmt(ang * 180 / Math.PI, 1)}°`) + `<br>${msg}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (S.sweep && dt) { S.th = (S.th + dt * 0.0006) % (2 * Math.PI); show(); } draw(); } };
  });

  // ---------- eigenvectors · powers: repeated multiplication finds the dominant direction ----------
  L.register("powers", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const MATS = {
      example: [4, 1, 2, 3], fibonacci: [1, 1, 1, 0], markov: [0.9, 0.5, 0.1, 0.5], close: [1, 0.25, 0.2, 0.92], spiral: [0.96, -0.36, 0.36, 0.96],
    };
    const S = { m: "example", k: 0, x0: [0.15, 1], playing: false, t: 0 };
    const show = knobs(root, S, 0);
    wire(root, S, { play: () => { S.k = 0; S.t = 0; S.playing = true; show(); } }, () => { S.k = 0; show(); });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && Math.hypot(x - G.X(S.x0[0]), y - G.Y(S.x0[1])) < 20 ? "x" : null,
      move: (n, x, y) => { S.x0 = unit(G.inv(x, y)); S.k = 0; show(); },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.5 });
      const M = MATS[S.m], E = eig2(M), K = 14;
      const us = [unit(S.x0)]; let x = S.x0.slice(); const lens = [norm(x)];
      for (let i = 0; i < K; i++) { x = mul(M, x); const n = norm(x); lens.push(n); x = [x[0] / n, x[1] / n]; us.push(x); }
      G = sqIn(a, 1.35);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip();
      grid(k, G, 1.35);
      k.strokeStyle = alpha(C.ink, 0.3); k.lineWidth = 1.2; k.beginPath(); k.arc(G.X(0), G.Y(0), G.s, 0, 2 * Math.PI); k.stroke();
      if (E.real) E.v.forEach((v, i) => v && line(k, G, v, alpha(i === 0 ? C.good : C.muted, 0.85), i === 0 ? 2 : 1.2));
      for (let i = 0; i <= S.k; i++) {
        const u = us[i], f = S.k ? i / S.k : 1;
        arrow(k, G, [0, 0], u, i === S.k ? C.accent : alpha(C.accent, 0.12 + 0.35 * f), i === S.k ? 3.2 : 1.6);
        if (i < 6 || i === S.k) tex(k, `x${"₀₁₂₃₄₅₆₇₈₉"[i] ?? ""}${i > 9 ? "₁" + "₀₁₂₃₄"[i - 10] : ""}`, G.X(u[0] * 1.13) - 5, G.Y(u[1] * 1.13) + 5, i === S.k ? C.accent : alpha(C.accent, 0.6), 13);
      }
      dot(k, G.X(S.x0[0]), G.Y(S.x0[1]), 6, C.panel, C.data, 2.5);
      k.restore();
      label(k, "directions of x, Ax, A²x, … (drag x₀)", a.x + 6, a.y + a.h - 6, { size: 11 });

      // right: angle to the dominant eigenvector, log scale, with |λ₂/λ₁|ᵏ
      const P = boxIn(b, 0, K, -8, 0.5, 40, 22, 12, 40);
      axes(k, P, { xs: [0, 5, 10, K], ys: [0, -2, -4, -6, -8], fy: v => v === 0 ? "1" : `1e${v}`, xl: "k", grid: true });
      if (E.real && E.v[0]) {
        const v1 = E.v[0];
        const angs = us.map(u => Math.log10(Math.max(1e-9, Math.acos(Math.min(1, Math.abs(u[0] * v1[0] + u[1] * v1[1]))))));
        const r = Math.abs(E.l[1] / E.l[0]);
        if (r > 0) curve(k, P, t => angs[0] + t * Math.log10(r), 0, K, alpha(C.muted, 0.9), 1.5, { dash: [5, 4] });
        path(k, P, angs.slice(0, S.k + 1).map((v, i) => [i, v]), C.accent, 2.4);
        angs.slice(0, S.k + 1).forEach((v, i) => dot(k, P.X(i), P.Y(Math.max(-8, v)), 3.5, C.accent));
        label(k, "angle between xₖ and v₁ (radians)", P.left + 4, b.y + 12, { size: 11, color: C.ink });
        out.innerHTML = `A = ${mat(M)} · λ₁ = <b>${fmt(E.l[0], 4)}</b>, λ₂ = ${fmt(E.l[1], 4)} · the error shrinks by |λ₂/λ₁| = <b>${fmt(r, 3)}</b> per step (dashed)` +
          ` · after k = ${S.k}: angle ${S.k ? fmt(10 ** angs[S.k], 6) : fmt(10 ** angs[0], 3)} rad, ‖Aᵏx₀‖ grew by ${fmt(lens.slice(1, S.k + 1).reduce((p, v) => p * v, 1), 2)}` +
          (S.m === "markov" ? " · the limit direction, rescaled to sum 1, is the stationary distribution (5/6, 1/6)" : "") +
          (S.m === "fibonacci" ? " · λ₁ = φ, the golden ratio: Fₖ₊₁/Fₖ → φ" : "");
      } else {
        label(k, "complex eigenvalues: no direction to converge to", P.left + 4, b.y + 12, { size: 11, color: C.ink });
        out.innerHTML = `A = ${mat(M)} · eigenvalues ${fmt(E.re, 3)} ± ${fmt(E.im, 3)}i, modulus ${fmt(Math.hypot(E.re, E.im), 3)}, angle ${fmt(Math.atan2(E.im, E.re) * 180 / Math.PI, 1)}° · each step <b>rotates</b> by that angle, so the direction never settles`;
      }
    }
    return { el: root, tick(dt) { if (S.playing && dt) { S.t += dt; if (S.t > 450) { S.t = 0; S.k++; show(); if (S.k >= 14) S.playing = false; } } draw(); } };
  });

  // ---------- spectral theorem · a quadratic form, its eigen-axes and the Rayleigh quotient ----------
  // Marching squares: segments of the level set f = c over a grid.
  function contour(k, f, B, x0, x1, y0, y1, levels, color, n = 70) {
    const xs = i => x0 + (x1 - x0) * i / n, ys = j => y0 + (y1 - y0) * j / n, V = [];
    for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(f(xs(i), ys(j))); }
    for (const [c, col, lw] of levels) {
      k.strokeStyle = col ?? color; k.lineWidth = lw ?? 1.2; k.beginPath();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const q = [V[i][j] - c, V[i + 1][j] - c, V[i + 1][j + 1] - c, V[i][j + 1] - c];
        const P = [[xs(i), ys(j)], [xs(i + 1), ys(j)], [xs(i + 1), ys(j + 1)], [xs(i), ys(j + 1)]], cut = [];
        for (let e = 0; e < 4; e++) { const p = q[e], r = q[(e + 1) % 4]; if ((p < 0) !== (r < 0)) { const t = p / (p - r), A = P[e], Bp = P[(e + 1) % 4]; cut.push([A[0] + t * (Bp[0] - A[0]), A[1] + t * (Bp[1] - A[1])]); } }
        for (let s = 0; s + 1 < cut.length; s += 2) { k.moveTo(B.X(cut[s][0]), B.Y(cut[s][1])); k.lineTo(B.X(cut[s + 1][0]), B.Y(cut[s + 1][1])); }
      }
      k.stroke();
    }
  }
  L.register("quadform", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 1, d: 2, th: 0.3, tween: null };
    const show = knobs(root, S, 2);
    presetsOn(root, S, { example: { a: 2, b: 1, d: 2 }, round: { a: 1.5, b: 0, d: 1.5 }, long: { a: 3.6, b: 1.2, d: 0.6 }, saddle: { a: 1, b: 2, d: 1 }, semi: { a: 1, b: 1, d: 1 } });
    wire(root, S, { snap: () => { const E = eigSym(S.a, S.b, S.d); let t = E.th; if (t < 0) t += Math.PI; tweenTo(S, { th: t }, 700); } });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x < G.left + G.width ? "u" : null,
      move: (n, x, y) => { const [u, v] = G.inv(x, y); if (Math.hypot(u, v) > 0.05) { S.th = Math.atan2(v, u); if (S.th < 0) S.th += Math.PI; if (S.th >= Math.PI) S.th -= Math.PI; show(); } },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.5, narrow: 1.5 });
      const E = eigSym(S.a, S.b, S.d), q = (x, y) => S.a * x * x + 2 * S.b * x * y + S.d * y * y;
      const half = 2.2; G = sqIn(a, half);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip();
      grid(k, G, half);
      const lv = [0.5, 1, 2, 3, 4.5, 6.5, 9].flatMap(c => [[c, alpha(C.accent, 0.65), c === 1 ? 2.4 : 1.2], [-c, alpha(C.data, 0.65), c === 1 ? 2.4 : 1.2]]);
      contour(k, q, G, -half * 1.6, half * 1.6, -half * 1.6, half * 1.6, lv, C.accent);
      k.strokeStyle = alpha(C.ink, 0.3); k.lineWidth = 1.2; k.setLineDash([3, 4]); k.beginPath(); k.arc(G.X(0), G.Y(0), G.s, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]);
      line(k, G, E.q1, alpha(C.good, 0.9), 1.6); line(k, G, E.q2, alpha(C.good, 0.6), 1.2);
      arrow(k, G, [0, 0], E.q1, C.good, 2.6); arrow(k, G, [0, 0], E.q2, C.good, 2.6);
      tex(k, "q₁", G.X(E.q1[0] * 1.15) - 6, G.Y(E.q1[1] * 1.15) + 5, C.good, 14);
      tex(k, "q₂", G.X(E.q2[0] * 1.15) - 6, G.Y(E.q2[1] * 1.15) + 5, C.good, 14);
      const u = [Math.cos(S.th), Math.sin(S.th)], Su = [S.a * u[0] + S.b * u[1], S.b * u[0] + S.d * u[1]], R = u[0] * Su[0] + u[1] * Su[1];
      arrow(k, G, [0, 0], u, C.ink, 3);
      tex(k, "u", G.X(u[0] * 1.15) - 4, G.Y(u[1] * 1.15) + 5, C.ink);
      k.restore();
      label(k, "orange: xᵀSx = c > 0 · blue: c < 0 · thick: c = ±1", a.x + 6, a.y + a.h - 6, { size: 11 });

      const lo = Math.min(E.l2, 0) - 0.4, hi = Math.max(E.l1, 0) + 0.4;
      const P = boxIn(b, 0, Math.PI, lo, hi, 40, 22, 12, 40);
      axes(k, P, { xs: [0, Math.PI / 2, Math.PI], fx: v => v === 0 ? "0" : v < 2 ? "π/2" : "π", ys: [E.l2, 0, E.l1].map(v => +v.toFixed(2)), fy: v => fmt(v, 2), xl: "angle of u", grid: true });
      label(k, "Rayleigh quotient uᵀSu over unit vectors", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      for (const [l, txt] of [[E.l1, "λ₁ = max"], [E.l2, "λ₂ = min"]]) { k.strokeStyle = alpha(C.good, 0.8); k.setLineDash([5, 4]); k.lineWidth = 1.3; k.beginPath(); k.moveTo(P.left, P.Y(l)); k.lineTo(P.left + P.width, P.Y(l)); k.stroke(); k.setLineDash([]); label(k, txt, P.left + P.width - 4, P.Y(l) - 5, { align: "right", size: 11, color: C.good }); }
      curve(k, P, t => S.a * Math.cos(t) ** 2 + 2 * S.b * Math.cos(t) * Math.sin(t) + S.d * Math.sin(t) ** 2, 0, Math.PI, C.accent, 2.4);
      dot(k, P.X(S.th), P.Y(R), 6, C.panel, C.ink, 3);
      const kind = E.l2 > 1e-6 ? "<b>positive definite</b>: every level set is an ellipse" : E.l2 > -1e-6 ? "<b>positive semidefinite</b>: λ₂ = 0, the ellipses open into parallel lines" : E.l1 < -1e-6 ? "<b>negative definite</b>" : "<b>indefinite</b>: λ₁ > 0 > λ₂, the level sets are hyperbolas (a saddle)";
      out.innerHTML = `S = [[${fmt(S.a, 2)}, ${fmt(S.b, 2)}], [${fmt(S.b, 2)}, ${fmt(S.d, 2)}]] = QΛQᵀ with λ₁ = <b>${fmt(E.l1, 3)}</b>, λ₂ = <b>${fmt(E.l2, 3)}</b>, q₁ = ${v2s(E.q1)} at ${fmt(((E.th % Math.PI) + Math.PI) % Math.PI * 180 / Math.PI, 1)}° · ${kind}` +
        `<br>u at ${fmt(S.th * 180 / Math.PI, 1)}° · uᵀSu = <b>${fmt(R, 3)}</b> = λ₁(q₁·u)² + λ₂(q₂·u)² = ${fmt(E.l1, 2)}·${fmt((E.q1[0] * u[0] + E.q1[1] * u[1]) ** 2, 3)} + ${fmt(E.l2, 2)}·${fmt((E.q2[0] * u[0] + E.q2[1] * u[1]) ** 2, 3)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- SVD · rotate, stretch, rotate ----------
  L.register("svdsteps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 3, b: 0, c: 4, d: 5, t: 0, playing: false, tween: null };
    const show = knobs(root, S, 2);
    presetsOn(root, S, { example: { a: 3, b: 0, c: 4, d: 5, t: 0 }, shear: { a: 1, b: 1, c: 0, d: 1, t: 0 }, flip: { a: 1, b: 2, c: 2, d: -1, t: 0 }, rank1: { a: 2, b: 1, c: 4, d: 2, t: 0 } });
    wire(root, S, { play: () => { S.t = 0; S.playing = true; show(); } });
    function draw() {
      const { k, W, H } = shape(cv, 0.55, 1.0);
      const M = [S.a, S.b, S.c, S.d], D = svd2(M);
      const half = Math.max(2, D.s1 * 1.12);
      const G = sqIn({ x: 0, y: 0, w: W, h: H }, half, 16);
      grid(k, G, half);
      // The map at stage t: 0 → 1 applies Vᵀ, 1 → 2 stretches, 2 → 3 applies U.
      const t = S.t, f1 = Math.min(1, Math.max(0, t)), f2 = Math.min(1, Math.max(0, t - 1)), f3 = Math.min(1, Math.max(0, t - 2));
      const Vt = rot(-D.th * f1), Sg = [1 + (D.s1 - 1) * f2, 0, 0, 1 + (D.s2s - 1) * f2], U = rot(D.phi * f3);
      const T = mm(U, mm(Sg, Vt));
      // final ellipse, faint, for reference
      k.strokeStyle = alpha(C.accent, 0.35); k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath();
      for (let i = 0; i <= 120; i++) { const s = i / 120 * 2 * Math.PI, p = mul(M, [Math.cos(s), Math.sin(s)]); i ? k.lineTo(G.X(p[0]), G.Y(p[1])) : k.moveTo(G.X(p[0]), G.Y(p[1])); }
      k.stroke(); k.setLineDash([]);
      // the moving shape: a circle with a few spokes so you can see it turn
      k.fillStyle = alpha(C.data, 0.12); k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath();
      for (let i = 0; i <= 160; i++) { const s = i / 160 * 2 * Math.PI, p = mul(T, [Math.cos(s), Math.sin(s)]); i ? k.lineTo(G.X(p[0]), G.Y(p[1])) : k.moveTo(G.X(p[0]), G.Y(p[1])); }
      k.closePath(); k.fill(); k.stroke();
      for (let i = 0; i < 12; i++) { const s = i / 12 * 2 * Math.PI, p = mul(T, [Math.cos(s), Math.sin(s)]); k.strokeStyle = alpha(C.data, 0.25); k.lineWidth = 1; k.beginPath(); k.moveTo(G.X(0), G.Y(0)); k.lineTo(G.X(p[0]), G.Y(p[1])); k.stroke(); }
      const p1 = mul(T, D.v1), p2 = mul(T, D.v2);
      arrow(k, G, [0, 0], p1, C.accent, 3.2); arrow(k, G, [0, 0], p2, C.good, 3.2);
      const stageName = t < 1 ? ["v₁", "v₂"] : t < 2 ? ["e₁ → σ₁e₁", "e₂ → σ₂e₂"] : ["σ₁u₁", "σ₂u₂"];
      tex(k, t === 0 ? "v₁" : t >= 3 ? "Av₁ = σ₁u₁" : stageName[0], G.X(p1[0]) + 8, G.Y(p1[1]) - 6, C.accent, 14);
      tex(k, t === 0 ? "v₂" : t >= 3 ? "Av₂ = σ₂u₂" : stageName[1], G.X(p2[0]) + 8, G.Y(p2[1]) - 6, C.good, 14);
      const st = t <= 0 ? "start: the unit circle, with the right singular vectors v₁, v₂" : t < 1 ? "1 · Vᵀ rotates v₁, v₂ onto the axes" : t < 2 ? "2 · Σ stretches the axes by σ₁ and σ₂" : t < 3 ? "3 · U rotates the axes onto u₁, u₂" : "done: UΣVᵀ = A, the circle became A's ellipse";
      label(k, st, 10, H - 10, { size: 12, color: C.ink });
      out.innerHTML = `A = ${mat(M)} · σ₁ = <b>${fmt(D.s1, 3)}</b>, σ₂ = <b>${fmt(D.s2, 3)}</b> · V turns by ${fmt(D.th * 180 / Math.PI, 1)}°, U by ${fmt(D.phi * 180 / Math.PI, 1)}°` +
        ` · |det A| = ${fmt(Math.abs(D.det), 3)} = σ₁σ₂` + (D.det < 0 ? " · det A < 0, so one axis <b>flips</b> during the stretch" : "") + (D.s2 < 1e-6 ? " · σ₂ = 0: rank 1, the circle is crushed onto a segment" : "");
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (S.playing && dt) { S.t = Math.min(3, S.t + dt / 1300); show(); if (S.t >= 3) S.playing = false; } draw(); } };
  });

  // ---------- SVD · best rank-k approximation of a picture ----------
  // One-sided Jacobi SVD (Hestenes): orthogonalise the columns of A by plane rotations. Returns U·Σ (as columns), σ, V.
  function jacobiSVD(A, m, n) {
    const U = A.slice(), V = new Float64Array(n * n);
    for (let i = 0; i < n; i++) V[i * n + i] = 1;
    for (let sweep = 0; sweep < 30; sweep++) {
      let off = 0;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        let al = 0, be = 0, ga = 0;
        for (let i = 0; i < m; i++) { const x = U[i * n + p], y = U[i * n + q]; al += x * x; be += y * y; ga += x * y; }
        if (Math.abs(ga) <= 1e-12 * Math.sqrt(al * be) || ga === 0) continue;
        off = Math.max(off, Math.abs(ga) / Math.sqrt(al * be));
        const z = (be - al) / (2 * ga), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (let i = 0; i < m; i++) { const x = U[i * n + p], y = U[i * n + q]; U[i * n + p] = c * x - s * y; U[i * n + q] = s * x + c * y; }
        for (let i = 0; i < n; i++) { const x = V[i * n + p], y = V[i * n + q]; V[i * n + p] = c * x - s * y; V[i * n + q] = s * x + c * y; }
      }
      if (off < 1e-10) break;
    }
    const sig = []; for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < m; i++) s += U[i * n + j] ** 2; sig.push(Math.sqrt(s)); }
    const order = sig.map((s, j) => j).sort((p, q) => sig[q] - sig[p]);
    return { US: U, V, sig: order.map(j => sig[j]), order };
  }
  const IMG = 48;
  function picture(kind) {
    const N = IMG, A = new Float64Array(N * N), r = rng(5);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const y = i / (N - 1), x = j / (N - 1); let v = 0.15;
      if (kind === "shapes") {
        if (y > 0.55 && x > 0.1 && x < 0.55) v = 0.85;                      // a wall: a rank-1 block
        if (y > 0.3 && y <= 0.55 && Math.abs(x - 0.325) < (y - 0.3) * 0.95) v = 0.6;   // a roof: a triangle, not low rank
        if ((x - 0.78) ** 2 + (y - 0.22) ** 2 < 0.018) v = 1;               // a sun: a disc
        if (y > 0.88) v = 0.45 + 0.1 * Math.sin(20 * x);                    // ground
      } else if (kind === "plaid") {
        v = 0.5 + 0.25 * Math.sin(9 * x) * Math.cos(5 * y) + 0.2 * Math.cos(14 * x + 1); // a sum of two products: rank ≤ 3
      } else if (kind === "bump") {
        v = Math.exp(-((x - 0.5) ** 2 + (y - 0.45) ** 2) / 0.05);           // a Gaussian bump: exactly rank 1
      } else {
        v = r();                                                             // noise: no structure to find
      }
      A[i * N + j] = v;
    }
    return A;
  }
  L.register("lowrank", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pic: "shapes", r: 4 };
    const show = knobs(root, S, 0);
    const cache = {};
    const get = kind => cache[kind] ??= (() => { const A = picture(kind); return { A, ...jacobiSVD(A, IMG, IMG) }; })();
    wire(root, S, {}, () => draw());
    const off = document.createElement("canvas"); off.width = off.height = IMG; const ok = off.getContext("2d");
    function blit(k, vals, x, y, size, title) {
      const img = ok.createImageData(IMG, IMG), dark = C.ink, light = C.panel;
      probe(dark); const D = rgb.slice(); probe(light); const Lc = rgb.slice();
      for (let p = 0; p < IMG * IMG; p++) { const v = Math.max(0, Math.min(1, vals[p])); for (let c = 0; c < 3; c++) img.data[p * 4 + c] = Lc[c] + (D[c] - Lc[c]) * v; img.data[p * 4 + 3] = 255; }
      ok.putImageData(img, 0, 0);
      k.imageSmoothingEnabled = false; k.drawImage(off, x, y, size, size);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(x, y, size, size);
      label(k, title, x, y - 6, { size: 11, color: C.ink });
    }
    const pc = document.createElement("canvas").getContext("2d"); let rgb = [0, 0, 0];
    const probe = col => { pc.fillStyle = "#000"; pc.fillStyle = col; const s = pc.fillStyle; rgb = s[0] === "#" ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.match(/\d+/g).slice(0, 3).map(Number); };
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.35 });
      const D = get(S.pic), r = Math.round(S.r), N = IMG;
      const Ak = new Float64Array(N * N);
      for (let t = 0; t < r; t++) { const j = D.order[t]; for (let i = 0; i < N; i++) { const u = D.US[i * N + j]; if (!u) continue; for (let c = 0; c < N; c++) Ak[i * N + c] += u * D.V[c * N + j]; } }
      let err = 0, tot = 0; for (let p = 0; p < N * N; p++) { err += (D.A[p] - Ak[p]) ** 2; tot += D.A[p] ** 2; }
      const tail = D.sig.slice(r).reduce((s, v) => s + v * v, 0);
      const size = Math.min((a.w - 24) / 2, a.h - 30);
      blit(k, D.A, a.x + 4, a.y + 22, size, "original (rank " + D.sig.filter(s => s > 1e-8 * D.sig[0]).length + ")");
      blit(k, Ak, a.x + 16 + size, a.y + 22, size, `rank ${r}`);
      // right: the singular values, log scale
      const K = 24, top = Math.log10(D.sig[0]) + 0.3, bot = Math.max(-6, Math.log10(D.sig[K - 1] + 1e-12) - 0.5);
      const P = boxIn(b, 0, K, bot, top, 40, 22, 10, 40);
      axes(k, P, { xs: [1, 8, 16, 24], ys: [Math.ceil(bot), Math.floor(top)].filter((v, i, s) => s.indexOf(v) === i), fy: v => `1e${v}`, xl: "i", grid: true });
      label(k, "σᵢ, log scale (kept: orange)", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      const bw = P.width / K * 0.7;
      for (let i = 0; i < K; i++) { const y = Math.max(bot, Math.log10(D.sig[i] + 1e-12)); k.fillStyle = i < r ? C.accent : alpha(C.muted, 0.5); k.fillRect(P.X(i + 0.5) - bw / 2, P.Y(y), bw, P.Y(bot) - P.Y(y)); }
      out.innerHTML = `kept <b>${r}</b> of ${N} terms σᵢuᵢvᵢᵀ · storage ${r * (2 * N + 1)} numbers instead of ${N * N}` +
        ` · error ‖A − Aₖ‖_F = <b>${fmt(Math.sqrt(err), 4)}</b>, and Eckart–Young says it is √(σ²ₖ₊₁ + … ) = <b>${fmt(Math.sqrt(tail), 4)}</b>` +
        ` · energy kept ${fmt(100 * (1 - err / tot), 2)}%` + ` · spectral error ‖A − Aₖ‖₂ = σₖ₊₁ = ${fmt(D.sig[r] ?? 0, 4)}`;
    }
    return { el: root, tick(dt) { if (!dt) draw(); else if (S._r !== S.r || S._p !== S.pic) { S._r = S.r; S._p = S.pic; draw(); } } };
  });

  // ---------- PCA · the direction of most variance is the direction of least reconstruction error ----------
  L.register("pcacloud", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { th: 0.2, ratio: 0.35, tilt: 0.6, seed: 3, tween: null };
    const show = knobs(root, S, 2);
    let pts = [], key = "";
    const make = () => {
      const r = rng(S.seed), n = 160, raw = [];
      for (let i = 0; i < n; i++) { const u = gauss(r), v = gauss(r) * S.ratio; raw.push([u * Math.cos(S.tilt) - v * Math.sin(S.tilt), u * Math.sin(S.tilt) + v * Math.cos(S.tilt)]); }
      const mx = raw.reduce((s, p) => s + p[0], 0) / n, my = raw.reduce((s, p) => s + p[1], 0) / n;
      pts = raw.map(([x, y]) => [x - mx, y - my]);
    };
    const cov = () => { const n = pts.length; let a = 0, b = 0, d = 0; for (const [x, y] of pts) { a += x * x; b += x * y; d += y * y; } return [a / n, b / n, d / n]; };
    wire(root, S, {
      snap: () => { const [a, b, d] = cov(), E = eigSym(a, b, d); let t = E.th; if (t < 0) t += Math.PI; tweenTo(S, { th: t }, 800); },
      resample: () => { S.seed++; key = ""; },
    });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G && x < G.left + G.width ? "w" : null,
      move: (n, x, y) => { const [u, v] = G.inv(x, y); if (Math.hypot(u, v) > 0.1) { S.th = Math.atan2(v, u); if (S.th < 0) S.th += Math.PI; if (S.th >= Math.PI) S.th -= Math.PI; show(); } },
    });
    function draw() {
      const kk = `${S.ratio}|${S.tilt}|${S.seed}`; if (kk !== key) { key = kk; make(); }
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.5, narrow: 1.5 });
      const [ca, cb, cd] = cov(), E = eigSym(ca, cb, cd), total = ca + cd;
      const w = [Math.cos(S.th), Math.sin(S.th)];
      G = sqIn(a, 3.1);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip();
      grid(k, G, 3.1);
      line(k, G, w, C.accent, 2, []);
      pts.forEach(([x, y], i) => {
        const t = x * w[0] + y * w[1], px = t * w[0], py = t * w[1];
        if (i % 2 === 0) { k.strokeStyle = alpha(C.bad, 0.45); k.lineWidth = 1; k.beginPath(); k.moveTo(G.X(x), G.Y(y)); k.lineTo(G.X(px), G.Y(py)); k.stroke(); }
        dot(k, G.X(x), G.Y(y), 2.6, alpha(C.data, 0.75));
        dot(k, G.X(px), G.Y(py), 1.8, C.accent);
      });
      k.restore();
      label(k, "drag to turn the line w · red: what projection throws away", a.x + 6, a.y + a.h - 6, { size: 11 });
      const P = boxIn(b, 0, Math.PI, 0, total * 1.12, 44, 22, 12, 40);
      axes(k, P, { xs: [0, Math.PI / 2, Math.PI], fx: v => v === 0 ? "0" : v < 2 ? "π/2" : "π", ys: [0, E.l2, E.l1, total].map(v => +v.toFixed(2)), fy: v => fmt(v, 2), xl: "angle of w", grid: true });
      const varAt = t => ca * Math.cos(t) ** 2 + 2 * cb * Math.cos(t) * Math.sin(t) + cd * Math.sin(t) ** 2;
      curve(k, P, varAt, 0, Math.PI, C.accent, 2.4);
      curve(k, P, t => total - varAt(t), 0, Math.PI, C.bad, 2.4);
      curve(k, P, () => total, 0, Math.PI, alpha(C.ink, 0.6), 1.2, { dash: [5, 4] });
      const v = varAt(S.th);
      dot(k, P.X(S.th), P.Y(v), 6, C.panel, C.accent, 3); dot(k, P.X(S.th), P.Y(total - v), 6, C.panel, C.bad, 3);
      label(k, "variance along w", P.left + 4, b.y + 12, { size: 11, color: C.accent });
      label(k, "mean squared residual", P.left + 130, b.y + 12, { size: 11, color: C.bad });
      let pc = E.th; if (pc < 0) pc += Math.PI;
      out.innerHTML = `covariance S = [[${fmt(ca, 3)}, ${fmt(cb, 3)}], [${fmt(cb, 3)}, ${fmt(cd, 3)}]] · eigenvalues λ₁ = <b>${fmt(E.l1, 3)}</b>, λ₂ = ${fmt(E.l2, 3)} · PC1 at ${fmt(pc * 180 / Math.PI, 1)}°` +
        `<br>w at ${fmt(S.th * 180 / Math.PI, 1)}°: variance kept wᵀSw = <b>${fmt(v, 3)}</b> + residual <b>${fmt(total - v, 3)}</b> = total ${fmt(total, 3)} (Pythagoras, for every w)` +
        ` · PC1 keeps ${fmt(100 * E.l1 / total, 1)}%`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- conditioning · a small wobble in b, a big wobble in x ----------
  L.register("condition", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ang: 20, eps: 0.12, psi: 0, sweep: true, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { sweep: () => { S.sweep = !S.sweep; } });
    presetsOn(root, S, { square: { ang: 90 }, mild: { ang: 35 }, nasty: { ang: 6 } }, 800);
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.48, narrow: 1.5 });
      const ph = S.ang * Math.PI / 180, M = [1, Math.cos(ph), 0, Math.sin(ph)], det = Math.sin(ph);
      const Mi = [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det], D = svd2(M), kappa = D.s1 / D.s2;
      const bb = [1 + Math.cos(ph), Math.sin(ph)], x = mul(Mi, bb); // x = (1, 1) exactly
      const db = [S.eps * Math.cos(S.psi), S.eps * Math.sin(S.psi)], dx = mul(Mi, db);
      // left pane: b-space, the columns, b and its wobble
      const GB = sqIn(a, 2.3);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip(); grid(k, GB, 2.3);
      arrow(k, GB, [0, 0], [M[0], M[2]], alpha(C.data, 0.8), 2.4); arrow(k, GB, [0, 0], [M[1], M[3]], alpha(C.good, 0.8), 2.4);
      tex(k, "a₁", GB.X(M[0]) + 4, GB.Y(M[2]) + 16, C.data, 13); tex(k, "a₂", GB.X(M[1]) + 6, GB.Y(M[3]) - 4, C.good, 13);
      k.strokeStyle = C.bad; k.fillStyle = alpha(C.bad, 0.15); k.lineWidth = 1.5; k.beginPath(); k.arc(GB.X(bb[0]), GB.Y(bb[1]), S.eps * GB.s, 0, 2 * Math.PI); k.fill(); k.stroke();
      arrow(k, GB, [0, 0], bb, C.ink, 2.8); dot(k, GB.X(bb[0] + db[0]), GB.Y(bb[1] + db[1]), 4.5, C.bad);
      tex(k, "b", GB.X(bb[0]) + 8, GB.Y(bb[1]) - 8, C.ink); k.restore();
      label(k, "data space: b and a disc of errors", a.x + 6, a.y + a.h - 6, { size: 11 });
      // right pane: x-space, the solution and the image of the disc
      let reach = 1.6; for (let i = 0; i < 48; i++) { const s = i / 48 * 2 * Math.PI, p = mul(Mi, [S.eps * Math.cos(s), S.eps * Math.sin(s)]); reach = Math.max(reach, 1.15 + norm(p)); }
      const half = Math.min(14, reach * 1.05), GX = sqIn(b, half);
      k.save(); k.beginPath(); k.rect(b.x, b.y, b.w, b.h); k.clip(); grid(k, GX, Math.min(half, 6));
      k.strokeStyle = C.bad; k.fillStyle = alpha(C.bad, 0.15); k.lineWidth = 1.5; k.beginPath();
      for (let i = 0; i <= 120; i++) { const s = i / 120 * 2 * Math.PI, p = mul(Mi, [S.eps * Math.cos(s), S.eps * Math.sin(s)]); i ? k.lineTo(GX.X(x[0] + p[0]), GX.Y(x[1] + p[1])) : k.moveTo(GX.X(x[0] + p[0]), GX.Y(x[1] + p[1])); }
      k.closePath(); k.fill(); k.stroke();
      arrow(k, GX, [0, 0], x, C.ink, 2.8); dot(k, GX.X(x[0] + dx[0]), GX.Y(x[1] + dx[1]), 4.5, C.bad);
      tex(k, "x = A⁻¹b", GX.X(x[0]) + 8, GX.Y(x[1]) - 8, C.ink, 14); k.restore();
      label(k, "solution space: x and where the errors land", b.x + 6, b.y + b.h - 6, { size: 11 });
      const relIn = S.eps / norm(bb), relOut = norm(dx) / norm(x);
      let worst = 0; for (let i = 0; i < 360; i++) { const s = i / 360 * 2 * Math.PI; worst = Math.max(worst, norm(mul(Mi, [Math.cos(s), Math.sin(s)]))); }
      out.innerHTML = `columns at ${fmt(S.ang, 0)}° · σ₁ = ${fmt(D.s1, 3)}, σ₂ = ${fmt(D.s2, 3)}, <b>κ(A) = ${fmt(kappa, 2)}</b>` +
        ` · this error: relative change in b <b>${fmt(100 * relIn, 2)}%</b> → in x <b>${fmt(100 * relOut, 2)}%</b> (×${fmt(relOut / relIn, 2)})` +
        ` · the worst direction amplifies ‖δx‖ by ‖A⁻¹‖ = 1/σ₂ = ${fmt(worst, 2)}, and the bound ‖δx‖/‖x‖ ≤ κ ‖δb‖/‖b‖ allows ×${fmt(kappa, 2)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (S.sweep && dt) S.psi = (S.psi + dt * 0.0012) % (2 * Math.PI); draw(); } };
  });

  // ---------- conditioning · gradient descent zigzags when κ is large ----------
  L.register("gdkappa", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kappa: 10, eta: 1, pre: 0, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    const K = 40;
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.48, narrow: 1.5 });
      const l1 = 1, l2 = S.kappa, pre = +S.pre === 1;
      // f(x, y) = ½(λ₁x² + λ₂y²). Step size s·2/(λ₁ + λ₂) (s = 1 is the best fixed step); preconditioning divides each coordinate by its curvature.
      const step = pre ? S.eta : S.eta * 2 / (l1 + l2);
      const pts = [[2.4, 1.0]];
      for (let i = 0; i < K; i++) { const [x, y] = pts[i]; pts.push(pre ? [x - step * x, y - step * y] : [x - step * l1 * x, y - step * l2 * y]); }
      const f = ([x, y]) => 0.5 * (l1 * x * x + l2 * y * y);
      const G = sqIn(a, 2.7);
      k.save(); k.beginPath(); k.rect(a.x, a.y, a.w, a.h); k.clip(); grid(k, G, 2.7);
      for (const c of [0.02, 0.1, 0.3, 0.7, 1.4, 2.5, 4, 6, 9]) {
        k.strokeStyle = alpha(C.muted, 0.55); k.lineWidth = 1; k.beginPath();
        for (let i = 0; i <= 100; i++) { const s = i / 100 * 2 * Math.PI, x = Math.sqrt(2 * c / l1) * Math.cos(s), y = Math.sqrt(2 * c / l2) * Math.sin(s); i ? k.lineTo(G.X(x), G.Y(y)) : k.moveTo(G.X(x), G.Y(y)); }
        k.stroke();
      }
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      pts.forEach(([x, y], i) => { const X = G.X(Math.max(-50, Math.min(50, x))), Y = G.Y(Math.max(-50, Math.min(50, y))); i ? k.lineTo(X, Y) : k.moveTo(X, Y); }); k.stroke();
      pts.slice(0, 15).forEach(([x, y]) => dot(k, G.X(x), G.Y(y), 3, C.accent));
      dot(k, G.X(0), G.Y(0), 4.5, C.good); k.restore();
      label(k, `f = ½(x² + ${fmt(l2, 1)} y²) · gradient descent from (2.4, 1)`, a.x + 6, a.y + a.h - 6, { size: 11 });
      const P = boxIn(b, 0, K, -12, 1.5, 44, 22, 12, 40);
      axes(k, P, { xs: [0, 10, 20, 30, 40], ys: [0, -4, -8, -12], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step", grid: true });
      label(k, "f(xₖ) / f(x₀), log scale", P.left + 4, b.y + 12, { size: 11, color: C.ink });
      const f0 = f(pts[0]), rate = pre ? Math.abs(1 - S.eta) : Math.max(Math.abs(1 - step * l1), Math.abs(1 - step * l2));
      path(k, P, pts.map((p, i) => [i, Math.max(-12, Math.min(1.5, Math.log10(f(p) / f0 + 1e-300)))]), C.accent, 2.4);
      if (!pre && Math.abs(S.eta - 1) < 0.02) curve(k, P, t => 2 * t * Math.log10((S.kappa - 1) / (S.kappa + 1) + 1e-300), 0, K, alpha(C.ink, 0.7), 1.4, { dash: [5, 4] });
      out.innerHTML = `κ = λ_max/λ_min = <b>${fmt(S.kappa, 1)}</b> · step ${pre ? `${fmt(S.eta, 2)} after dividing by the curvature (κ becomes 1)` : `${fmt(S.eta, 2)} × 2/(λ₁ + λ₂) = ${fmt(step, 3)}`}` +
        ` · the error shrinks by <b>${fmt(rate, 3)}</b> per step` + (!pre ? ` (best possible (κ−1)/(κ+1) = ${fmt((S.kappa - 1) / (S.kappa + 1), 3)}, dashed)` : "") +
        (rate > 1 ? " · <b style=\"color:var(--bad)\">diverging: the step is longer than 2/λ_max</b>" : "") +
        ` · steps to cut f by 10⁶: ${rate < 1 && rate > 0 ? Math.ceil(Math.log(1e-6) / (2 * Math.log(rate))) : rate === 0 ? 1 : "∞"}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
