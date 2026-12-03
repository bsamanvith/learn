// Scenes for the school geometry chapters: Euclidean geometry, circles, trigonometry, coordinate geometry,
// conic sections and solid geometry. Each scene is an interactive figure: <figure class="plate" data-scene="geo-…">.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, curve, path } = L;

  // ---------- helpers ----------
  const TAU = 2 * Math.PI, DEG = 180 / Math.PI;
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mul = (p, s) => [p[0] * s, p[1] * s];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const unit = v => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
  const cross = (u, v) => u[0] * v[1] - u[1] * v[0], dotp = (u, v) => u[0] * v[0] + u[1] * v[1];
  const ang = (P, Q, R) => { const u = sub(P, Q), v = sub(R, Q); return Math.acos(Math.max(-1, Math.min(1, dotp(u, v) / (Math.hypot(...u) * Math.hypot(...v) || 1)))); };
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const f1 = v => fmt(v, 1), f2 = v => fmt(Math.abs(v) < 0.005 ? 0 : v, 2), dg = r => `${fmt(r * DEG, 1)}°`;
  const tag = (k, text, x, y, color, size = 12, align = "left") => {
    k.font = `${size}px ${C.mono}`; const w = k.measureText(text).width, x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    k.fillStyle = alpha(C.panel, 0.85); k.fillRect(x0 - 3, y - size, w + 6, size + 5); label(k, text, x0, y, { size, color });
  };
  // A box with equal units on both axes, centred on (cx, cy), filling pane p.
  const sq = (p, cx, cy, half, pad = 14) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), ox = p.x + p.w / 2, oy = p.y + p.h / 2;
    const hx = (p.w / 2 - pad) / s, hy = (p.h / 2 - pad) / s;
    return { s, X: x => ox + (x - cx) * s, Y: y => oy - (y - cy) * s, P: q => [ox + (q[0] - cx) * s, oy - (q[1] - cy) * s], inv: (px, py) => [cx + (px - ox) / s, cy - (py - oy) / s], left: ox - hx * s, top: oy - hy * s, width: 2 * hx * s, height: 2 * hy * s, x0: cx - hx, x1: cx + hx, y0: cy - hy, y1: cy + hy };
  };
  const full = cv => { const { k, W, H } = shape(cv, 0.5, 0.95); return { k, W, H, p: { x: 0, y: 0, w: W, h: H } }; };
  const grid = (k, B, step = 1, lab = false) => {
    k.lineWidth = 1;
    for (let x = Math.ceil(B.x0 / step) * step; x <= B.x1 + 1e-9; x += step) { k.strokeStyle = Math.abs(x) < 1e-9 ? alpha(C.ink, 0.5) : alpha(C.line, 0.5); k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); }
    for (let y = Math.ceil(B.y0 / step) * step; y <= B.y1 + 1e-9; y += step) { k.strokeStyle = Math.abs(y) < 1e-9 ? alpha(C.ink, 0.5) : alpha(C.line, 0.5); k.beginPath(); k.moveTo(B.left, B.Y(y)); k.lineTo(B.left + B.width, B.Y(y)); k.stroke(); }
    if (!lab) return;
    const st = step * Math.max(1, Math.round(36 / (B.s * step)));
    for (let x = Math.ceil(B.x0 / st) * st; x <= B.x1; x += st) if (Math.abs(x) > 1e-9 && B.X(x) > B.left + 10 && B.X(x) < B.left + B.width - 10) label(k, String(+x.toFixed(2)), B.X(x), Math.min(B.top + B.height - 4, Math.max(B.top + 12, B.Y(0) + 13)), { align: "center", size: 10 });
    for (let y = Math.ceil(B.y0 / st) * st; y <= B.y1; y += st) if (Math.abs(y) > 1e-9 && B.Y(y) > B.top + 10 && B.Y(y) < B.top + B.height - 10) label(k, String(+y.toFixed(2)), Math.min(B.left + B.width - 4, Math.max(B.left + 18, B.X(0) - 5)), B.Y(y), { align: "right", base: "middle", size: 10 });
  };
  const seg = (k, B, p, q, color, lw = 2, dash) => { k.strokeStyle = color; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.beginPath(); k.moveTo(...B.P(p)); k.lineTo(...B.P(q)); k.stroke(); if (dash) k.setLineDash([]); };
  const poly = (k, B, pts, fill, stroke, lw = 2) => { k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(...B.P(p)) : k.moveTo(...B.P(p))); k.closePath(); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = lw; k.stroke(); } };
  const circ = (k, B, c, r, color, lw = 1.6, dash, fill) => { k.beginPath(); k.arc(B.X(c[0]), B.Y(c[1]), r * B.s, 0, TAU); if (fill) { k.fillStyle = fill; k.fill(); } k.strokeStyle = color; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.stroke(); if (dash) k.setLineDash([]); };
  // The whole line through p and q, clipped to the box.
  const line = (k, B, p, q, color, lw = 1.4, dash) => { const d = unit(sub(q, p)), L2 = 4 * (B.x1 - B.x0 + B.y1 - B.y0); seg(k, B, add(p, mul(d, -L2)), add(p, mul(d, L2)), color, lw, dash); };
  // The arc marking angle PQR at vertex Q (the smaller angle), radius rp pixels.
  const arcAt = (k, B, P, Q, R, rp, color, text, fill = true) => {
    const [qx, qy] = B.P(Q), a1 = Math.atan2(-(P[1] - Q[1]), P[0] - Q[0]), a2 = Math.atan2(-(R[1] - Q[1]), R[0] - Q[0]);
    let d = a2 - a1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    k.beginPath(); k.moveTo(qx, qy); k.arc(qx, qy, rp, a1, a1 + d, d < 0); k.closePath();
    if (fill) { k.fillStyle = alpha(color, 0.28); k.fill(); }
    k.beginPath(); k.arc(qx, qy, rp, a1, a1 + d, d < 0); k.strokeStyle = color; k.lineWidth = 2; k.stroke();
    if (text) { const am = a1 + d / 2, rr = rp + 12; label(k, text, qx + rr * Math.cos(am), qy + rr * Math.sin(am) + 4, { align: "center", size: 11, color }); }
  };
  const rightMark = (k, B, P, Q, R, sz = 10) => { const u = unit(sub(P, Q)), v = unit(sub(R, Q)), s = sz / B.s; poly(k, B, [Q, add(Q, mul(u, s)), add(add(Q, mul(u, s)), mul(v, s)), add(Q, mul(v, s))], null, C.ink, 1.2); };
  const ptLabel = (k, B, p, text, color = C.ink, dx = 8, dy = -8) => label(k, text, B.X(p[0]) + dx, B.Y(p[1]) + dy, { size: 12, color });
  const handle = (k, B, p, color = C.accent) => dot(k, B.X(p[0]), B.Y(p[1]), 6.5, C.panel, color, 2.5);
  // Circle–circle intersections.
  const circInt = (c1, r1, c2, r2) => {
    const d = dist(c1, c2); if (d < 1e-9 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), e = unit(sub(c2, c1)), m = add(c1, mul(e, a));
    return [add(m, [-e[1] * h, e[0] * h]), add(m, [e[1] * h, -e[0] * h])];
  };
  // Draggable points: S.pts is { name: [x, y] }, and the current box comes from getB().
  const dragPts = (cv, S, getB, names, onMove = () => {}, lim = 0.92) => L.drag(cv, {
    hit: (x, y) => { const B = getB(); if (!B) return null; let best = null, bd = 22; for (const n of names()) { const p = S.pts[n], d = Math.hypot(B.X(p[0]) - x, B.Y(p[1]) - y); if (d < bd) { bd = d; best = n; } } return best; },
    move: (n, x, y) => { const B = getB(), [u, v] = B.inv(x, y), mx = (B.x1 - B.x0) / 2, my = (B.y1 - B.y0) / 2, cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2; S.pts[n] = [Math.max(cx - lim * mx, Math.min(cx + lim * mx, u)), Math.max(cy - lim * my, Math.min(cy + lim * my, v))]; onMove(n); },
  });

  // ---------- Euclid · the angle sum of a triangle ----------
  L.register("geo-anglesum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { show: "parallel", pts: { A: [-2.2, -1.3], B: [2.3, -1.3], C: [0.5, 1.6] } };
    wire(root, S, {}, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => ["A", "B", "C"]);
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0.25, 2.5);
      const { A, B: Bv, C: Cv } = S.pts, ar = Math.max(18, Math.min(36, B.s * 0.4));
      const a = ang(Cv, A, Bv), b = ang(A, Bv, Cv), c = ang(A, Cv, Bv);
      if (S.show === "parallel") {
        const u = unit(sub(Bv, A)); line(k, B, Cv, add(Cv, u), alpha(C.ink, 0.6), 1.4, [6, 5]);
        arcAt(k, B, add(Cv, mul(u, -1)), Cv, A, ar, C.data, "α");
        arcAt(k, B, Bv, Cv, add(Cv, u), ar, C.good, "β");
        tag(k, "line through C parallel to AB", Math.max(B.left + 4, B.X(Cv[0]) - 110), B.Y(Cv[1]) - 26, C.muted, 11);
      }
      if (S.show === "exterior") {
        const e = add(Bv, mul(unit(sub(Bv, A)), 1.4)); seg(k, B, Bv, e, alpha(C.ink, 0.6), 1.4, [6, 5]);
        arcAt(k, B, e, Bv, Cv, ar + 8, C.bad, "α + γ");
      }
      poly(k, B, [A, Bv, Cv], alpha(C.data, 0.06), C.ink, 2);
      arcAt(k, B, Bv, A, Cv, ar, C.data, "α"); arcAt(k, B, A, Bv, Cv, ar, C.good, "β"); arcAt(k, B, A, Cv, Bv, ar, C.accent, "γ");
      [["A", A, -16, 16], ["B", Bv, 8, 16], ["C", Cv, 8, -10]].forEach(([n, q, dx, dy]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, dx, dy); });
      out.innerHTML = `α = <b>${dg(a)}</b> · β = <b>${dg(b)}</b> · γ = <b>${dg(c)}</b> · α + β + γ = <b>${dg(a + b + c)}</b>` +
        (S.show === "parallel" ? `<br>the parallel through C makes alternate angles equal to α and β, and with γ they fill a straight line: 180°.`
          : S.show === "exterior" ? `<br>the exterior angle at B is 180° − β = α + γ: the sum of the two opposite interior angles.` : `<br>drag the corners: the angles change, their sum doesn't.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Euclid · Pythagoras by rearrangement ----------
  L.register("geo-pythag", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2.6, arr: "c2", t: 0 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const target = S.arr === "c2" ? 0 : 1; S.t += Math.sign(target - S.t) * Math.min(Math.abs(target - S.t), L.reduced?.() ? 1 : 0.06);
      const { k, W, p } = full(cv), s = 7, a = S.a, b = s - a, t = S.t, B = sq(p, s / 2, s / 2, s / 2 + 0.25);
      // the four triangles: [right angle, end of leg a, end of leg b], in both arrangements (each moves by a translation)
      const T1 = [[0, 0], [a, 0], [0, b]], T2 = [[s, 0], [s, a], [a, 0]], T3 = [[s, s], [b, s], [s, a]], T4 = [[0, s], [0, b], [b, s]];
      const U1 = T1.map(q => add(q, [0, a])), U3 = T3.map(q => add(q, [-b, 0])), U4 = T4.map(q => add(q, [a, a - s]));
      const tris = [[T1, U1], [T2, T2], [T3, U3], [T4, U4]].map(([P, Q]) => P.map((q, i) => lerp2(q, Q[i], t)));
      poly(k, B, [[0, 0], [s, 0], [s, s], [0, s]], alpha(C.accent, 0.22), C.ink, 2);
      tris.forEach(T => poly(k, B, T, alpha(C.data, 0.78), C.panel, 2));
      if (t < 0.02) { tag(k, "c²", B.X(s / 2) - 8, B.Y(s / 2) + 6, C.ink, 16); label(k, "a", B.X(a / 2), B.Y(0) + 16, { align: "center", size: 12 }); label(k, "b", B.X(a + b / 2), B.Y(0) + 16, { align: "center", size: 12 }); }
      if (t > 0.98) { tag(k, "a²", B.X(a / 2) - 8, B.Y(a / 2) + 6, C.ink, 16); tag(k, "b²", B.X(a + b / 2) - 8, B.Y(a + b / 2) + 6, C.ink, 16); }
      const c = Math.hypot(a, b);
      out.innerHTML = `legs a = <b>${f2(a)}</b>, b = <b>${f2(b)}</b>, hypotenuse c = <b>${f2(c)}</b> · a² + b² = ${f2(a * a)} + ${f2(b * b)} = <b>${f2(a * a + b * b)}</b> = c²` +
        `<br>the big square has side a + b either way and the four triangles are the same, so the orange area left over is the same: ${S.arr === "c2" ? "one tilted square c²" : "two squares a² + b²"}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Euclid · ruler-and-compass constructions ----------
  L.register("geo-construct", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { c: "perp", step: 5, pts: { A: [-1.3, -0.6], B: [1.3, -0.4], O: [-1.6, -1.2], P: [1.8, -0.9], Q: [0.2, 1.8], K: [0, 0.2], H: [1.1, 0.5] } };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    let B = null;
    const used = () => S.c === "angle" ? ["O", "P", "Q"] : S.c === "hex" ? ["K", "H"] : ["A", "B"];
    dragPts(cv, S, () => B, used);
    const NOTES = {
      perp: ["Draw the segment AB.", "With the compass at A, draw a circle through B.", "With the compass at B, draw a circle through A.", "The circles cross at two points X and Y.", "The line XY is the perpendicular bisector of AB: X and Y are each equidistant from A and B (radius AB), and so is every point of XY. It cuts AB at its midpoint M at a right angle."],
      angle: ["Two rays from O, through P and Q.", "A circle at O cuts the rays at X and Y, with OX = OY.", "Circles of the same radius at X and at Y…", "…cross at Z inside the angle.", "OZ bisects the angle: triangles OXZ and OYZ have all three sides equal (SSS), so ∠XOZ = ∠YOZ."],
      equi: ["Draw AB.", "Circle at A through B.", "Circle at B through A.", "They meet at C.", "ABC is equilateral: AC = AB (radii of the first circle) and BC = BA (radii of the second). This is Euclid's very first proposition."],
      hex: ["A circle centred at O through A.", "Keep the same radius: a circle at A cuts the first circle at the next vertex.", "Step around: each new point is the centre of the next circle.", "Six steps bring you back to A.", "The six points form a regular hexagon whose side equals the radius: six equilateral triangles meet at O."],
    };
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0.2, 2.6);
      const st = Math.round(S.step), { A, B: Bp, O, P, Q } = S.pts, faint = alpha(C.muted, 0.8), mark = C.accent;
      if (S.c === "perp" || S.c === "equi") {
        const r = dist(A, Bp), X = circInt(A, r, Bp, r);
        if (st >= 1) seg(k, B, A, Bp, C.ink, 2.2);
        if (st >= 2) circ(k, B, A, r, faint, 1.2, [4, 4]);
        if (st >= 3) circ(k, B, Bp, r, faint, 1.2, [4, 4]);
        if (st >= 4 && X.length) { if (S.c === "perp") X.forEach((q, i) => { dot(k, ...B.P(q), 4.5, mark); ptLabel(k, B, q, i ? "Y" : "X", mark); }); else { dot(k, ...B.P(X[0]), 4.5, mark); ptLabel(k, B, X[0], "C", mark); } }
        if (st >= 5 && X.length) {
          if (S.c === "perp") { line(k, B, X[0], X[1], C.data, 2.2); const M = mid(A, Bp); dot(k, ...B.P(M), 4.5, C.data); ptLabel(k, B, M, "M", C.data, 8, 16); rightMark(k, B, Bp, M, X[0]); }
          else poly(k, B, [A, Bp, X[0]], alpha(C.data, 0.15), C.data, 2.4);
        }
        [["A", A], ["B", Bp]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, -14, 18); });
      } else if (S.c === "angle") {
        const u = unit(sub(P, O)), v = unit(sub(Q, O)), r = 1.1, X = add(O, mul(u, r)), Y = add(O, mul(v, r));
        if (st >= 1) { seg(k, B, O, add(O, mul(u, 6)), C.ink, 2); seg(k, B, O, add(O, mul(v, 6)), C.ink, 2); }
        if (st >= 2) { circ(k, B, O, r, faint, 1.2, [4, 4]); [[X, "X"], [Y, "Y"]].forEach(([q, n]) => { dot(k, ...B.P(q), 4.5, mark); ptLabel(k, B, q, n, mark); }); }
        const Z = circInt(X, r, Y, r).sort((p1, p2) => dist(p2, O) - dist(p1, O))[0];
        if (st >= 3) { circ(k, B, X, r, faint, 1.2, [4, 4]); circ(k, B, Y, r, faint, 1.2, [4, 4]); }
        if (st >= 4 && Z) { dot(k, ...B.P(Z), 4.5, mark); ptLabel(k, B, Z, "Z", mark); }
        if (st >= 5 && Z) { seg(k, B, O, add(O, mul(unit(sub(Z, O)), 6)), C.data, 2.4); seg(k, B, X, Z, alpha(C.data, 0.6), 1.2); seg(k, B, Y, Z, alpha(C.data, 0.6), 1.2); }
        [["O", O], ["P", P], ["Q", Q]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, -14, 18); });
      } else {
        const O = S.pts.K, A = S.pts.H, r = dist(O, A), a0 = Math.atan2(A[1] - O[1], A[0] - O[0]), V = Array.from({ length: 6 }, (_, i) => add(O, [r * Math.cos(a0 + i * Math.PI / 3), r * Math.sin(a0 + i * Math.PI / 3)]));
        if (st >= 1) circ(k, B, O, r, C.ink, 1.6);
        const upto = st >= 4 ? 6 : st === 3 ? 4 : st === 2 ? 1 : 0;
        for (let i = 0; i < upto; i++) circ(k, B, V[i], r, faint, 1.1, [4, 4]);
        for (let i = 0; i <= Math.min(5, upto); i++) dot(k, ...B.P(V[i]), 4.5, mark);
        if (st >= 5) { poly(k, B, V, alpha(C.data, 0.15), C.data, 2.4); V.forEach(q => seg(k, B, O, q, alpha(C.data, 0.4), 1)); }
        [["O", O], ["A", A]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, -14, 18); });
      }
      out.innerHTML = `step ${st} of 5: ${NOTES[S.c][st - 1]}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- circles · the inscribed angle theorem ----------
  const onC = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  const mod = t => ((t % TAU) + TAU) % TAU;
  // Draw the arc of radius rp (pixels) around centre c from angle t0 sweeping dt (math angles, CCW positive).
  const sweep = (k, B, c, rp, t0, dt, color, fillA = 0.25, lw = 2) => {
    const [cx, cy] = B.P(c); k.beginPath(); k.moveTo(cx, cy); k.arc(cx, cy, rp, -t0, -(t0 + dt), dt > 0); k.closePath(); k.fillStyle = alpha(color, fillA); k.fill();
    k.beginPath(); k.arc(cx, cy, rp, -t0, -(t0 + dt), dt > 0); k.strokeStyle = color; k.lineWidth = lw; k.stroke();
  };
  L.register("geo-inscribed", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { show: "inscribed", tA: -0.35, tB: 1.35, tP: 3.6, tQ: 0.5 };
    wire(root, S, {}, () => { if (S.show === "semicircle") S.tB = S.tA + Math.PI; });
    let B = null;
    const R = 1.6, names = () => S.show === "cyclic" ? ["tA", "tB", "tP", "tQ"] : ["tA", "tB", "tP"];
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 22; for (const n of names()) { const q = B.P(onC(R, S[n])), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = n; } } return best; },
      move: (n, x, y) => { const [u, v] = B.inv(x, y); S[n] = Math.atan2(v, u); if (S.show === "semicircle") { if (n === "tA") S.tB = S.tA + Math.PI; if (n === "tB") S.tA = S.tB - Math.PI; } },
    });
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0, R + 0.35);
      const O = [0, 0], A = onC(R, S.tA), Bq = onC(R, S.tB), P = onC(R, S.tP), Q = onC(R, S.tQ);
      circ(k, B, O, R, C.ink, 1.8);
      // the arc AB that does not contain P, and the central angle on it
      let t0 = mod(S.tA), d = mod(S.tB - S.tA); if (mod(S.tP - S.tA) < d) { t0 = mod(S.tB); d = TAU - d; }
      const ar = Math.max(20, Math.min(34, B.s * 0.28));
      if (d > 1e-3) sweep(k, B, O, ar, t0, d, C.accent, 0.2);
      k.beginPath(); k.arc(B.X(0), B.Y(0), R * B.s, -t0, -(t0 + d), true); k.strokeStyle = C.accent; k.lineWidth = 4; k.stroke();
      seg(k, B, O, A, alpha(C.accent, 0.9), 1.6); seg(k, B, O, Bq, alpha(C.accent, 0.9), 1.6);
      seg(k, B, P, A, C.data, 2); seg(k, B, P, Bq, C.data, 2);
      const insc = ang(A, P, Bq); arcAt(k, B, A, P, Bq, ar, C.data, "θ");
      tag(k, d > Math.PI ? "2θ (reflex)" : "2θ", B.X(0) + 6, B.Y(0) + 16, C.accent, 11);
      let note = "";
      if (S.show === "cyclic") {
        seg(k, B, Q, A, C.good, 2); seg(k, B, Q, Bq, C.good, 2); const q = ang(A, Q, Bq); arcAt(k, B, A, Q, Bq, ar, C.good, "φ");
        const same = (mod(S.tQ - S.tA) < mod(S.tB - S.tA)) === (mod(S.tP - S.tA) < mod(S.tB - S.tA));
        note = `<br>Q on the ${same ? "same arc as P: φ = θ (angles in the same segment)" : "other arc: APBQ is a cyclic quadrilateral and θ + φ = " + dg(insc + q)}.`;
        handle(k, B, Q, C.good); ptLabel(k, B, Q, "Q", C.good, 8, -8);
      } else if (S.show === "semicircle") note = "<br>AB is a diameter, the central angle is a straight 180°, so the angle at P is always 90° (Thales).";
      else note = "<br>drag P around its arc: θ doesn't change. Drag A or B: θ is always half the central angle on the same arc.";
      dot(k, B.X(0), B.Y(0), 3.5, C.ink); ptLabel(k, B, O, "O", C.ink, -14, -6);
      [["A", A, S.tA], ["B", Bq, S.tB], ["P", P, S.tP]].forEach(([n, q, t]) => { handle(k, B, q); label(k, n, B.X(q[0]) + 16 * Math.cos(t) - 4, B.Y(q[1]) - 16 * Math.sin(t) + 4, { size: 12, color: C.ink }); });
      out.innerHTML = `inscribed angle ∠APB = θ = <b>${dg(insc)}</b> · central angle ∠AOB on the same arc = <b>${dg(d)}</b> = 2θ` + note;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- circles · chords, secants, tangents: the power of a point ----------
  L.register("geo-power", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { phi: 20, pts: { P: [2.6, 0.9] } };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    let B = null;
    const R = 1.5;
    dragPts(cv, S, () => B, () => ["P"]);
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0.4, 0, 2.7);
      const O = [0, 0], P = S.pts.P, u = [Math.cos(S.phi / DEG), Math.sin(S.phi / DEG)];
      const pw = dotp(P, P) - R * R;
      circ(k, B, O, R, C.ink, 1.8); dot(k, B.X(0), B.Y(0), 3.5, C.ink); ptLabel(k, B, O, "O", C.ink, -14, -6);
      line(k, B, P, add(P, u), alpha(C.muted, 0.9), 1.2, [5, 4]);
      // intersections: |P + t u|² = R²  ⇒  t² + 2(P·u)t + pw = 0
      const bq = dotp(P, u), disc = bq * bq - pw;
      let txt;
      if (pw > 0) {
        const tl = Math.sqrt(pw), dd = Math.hypot(...P), al = Math.asin(R / dd), base = Math.atan2(-P[1], -P[0]);
        [1, -1].forEach(sg => { const T = add(P, mul([Math.cos(base + sg * al), Math.sin(base + sg * al)], tl)); seg(k, B, P, T, C.good, 2.2); seg(k, B, O, T, alpha(C.good, 0.6), 1.2, [3, 3]); rightMark(k, B, O, T, P, 8); dot(k, ...B.P(T), 4, C.good); });
        txt = `P is outside: OP² − r² = <b>${f2(pw)}</b>, and each tangent from P has length √${f2(pw)} = <b>${f2(tl)}</b> (green; tangent ⟂ radius).`;
      } else txt = `P is inside: r² − OP² = <b>${f2(-pw)}</b>.`;
      if (disc >= 0) {
        const t1 = -bq - Math.sqrt(disc), t2 = -bq + Math.sqrt(disc), A = add(P, mul(u, t1)), Bp = add(P, mul(u, t2));
        seg(k, B, P, A, C.data, 2.6); seg(k, B, P, Bp, C.accent, 2.6, [7, 4]);
        dot(k, ...B.P(A), 4.5, C.data); dot(k, ...B.P(Bp), 4.5, C.accent);
        ptLabel(k, B, A, "A", C.data); ptLabel(k, B, Bp, "B", C.accent);
        txt += `<br>the line through P: PA = ${f2(Math.abs(t1))}, PB = ${f2(Math.abs(t2))}, PA · PB = <b>${f2(Math.abs(t1 * t2))}</b>, whatever its direction.`;
      } else txt += `<br>this line misses the circle; turn it until it cuts through.`;
      handle(k, B, P); ptLabel(k, B, P, "P", C.ink, 10, -10);
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- circles · Archimedes squeezes π ----------
  L.register("geo-archimedes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 6 };
    wire(root, S, {}, () => {});
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.6 });
      const n = +S.n, h = Math.PI / n, Rc = 1 / Math.cos(h);
      const A = sq(a, 0, 0, Rc * 1.04, 16);
      const ins = Array.from({ length: n }, (_, i) => onC(1, -h + 2 * h * i)), cir = Array.from({ length: n }, (_, i) => onC(Rc, 2 * h * i));
      poly(k, A, cir, alpha(C.accent, 0.12), C.accent, 1.8);
      circ(k, A, [0, 0], 1, C.ink, 1.6);
      poly(k, A, ins, alpha(C.data, 0.15), C.data, 1.8);
      label(k, `n = ${n}`, a.x + 8, a.y + 16, { size: 12, color: C.ink });
      // zoom on one side: the edge of each polygon and the arc between, around angle 0
      const Z = { x: b.x, y: b.y + 22, w: b.w, h: b.h - 22 };
      const xm = (Math.cos(h) + Rc) / 2, sc = Z.w * 0.7 / (Rc - Math.cos(h));
      const Zb = { s: sc, X: x => Z.x + Z.w / 2 + (x - xm) * sc, Y: y => Z.y + Z.h / 2 - y * sc };
      Zb.P = q => [Zb.X(q[0]), Zb.Y(q[1])];
      k.save(); k.beginPath(); k.rect(Z.x, Z.y, Z.w, Z.h); k.clip();
      seg(k, Zb, onC(1, -h), onC(1, h), C.data, 2.4);
      seg(k, Zb, onC(Rc, 0), onC(Rc, 2 * h), C.accent, 2.4); seg(k, Zb, onC(Rc, 0), onC(Rc, -2 * h), C.accent, 2.4);
      k.beginPath(); for (let i = 0; i <= 80; i++) { const t = -h * 1.6 + 3.2 * h * i / 80, q = Zb.P(onC(1, t)); i ? k.lineTo(...q) : k.moveTo(...q); } k.strokeStyle = C.ink; k.lineWidth = 1.8; k.stroke();
      k.restore();
      [[Math.cos(h), "inscribed", C.data], [1, "circle", C.ink], [Rc, "outer", C.accent]].forEach(([x, t, col], i) => tag(k, t, Zb.X(x) + 5, Z.y + Z.h - 6 - 16 * (i % 2), col, 10));
      label(k, narrow ? "one side, magnified" : `one side, magnified ×${fmt(sc / A.s, 0)}`, b.x + 8, b.y + 16, { size: 12, color: C.ink });
      const lo = n * Math.sin(h), hi = n * Math.tan(h);
      out.innerHTML = `half-perimeters: inscribed n·sin(π/n) = <b>${lo.toFixed(6)}</b> &lt; π = 3.141593 &lt; circumscribed n·tan(π/n) = <b>${hi.toFixed(6)}</b> · gap ${ex(hi - lo)}` +
        `<br>${n === 96 ? "Archimedes stopped here, around 250 BC: 3 10/71 &lt; π &lt; 3 1/7." : "each doubling of the sides cuts the gap by about 4; Archimedes doubled from 6 to 96."}`;
    }
    const ex = v => v.toExponential(2);
    return { el: root, tick() { draw(); } };
  });
  // ---------- trigonometry · the unit circle and the graphs ----------
  L.register("geo-unitcircle", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 0.9, fn: "sin" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let A = null;
    L.drag(cv, {
      hit: (x, y) => { if (!A) return null; const q = A.P(onC(1, S.t)); return Math.hypot(q[0] - x, q[1] - y) < 24 ? "t" : null; },
      move: (_, x, y) => { const [u, v] = A.inv(x, y); S.t = mod(Math.atan2(v, u)); show(); },
    });
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.42, wide: 0.46, narrow: 1.5 });
      const t = S.t, c = Math.cos(t), s = Math.sin(t), tn = Math.tan(t), lim = S.fn === "tan" ? 2.4 : 1.25;
      A = sq(a, S.fn === "tan" ? 0.4 : 0, 0, S.fn === "tan" ? 1.9 : 1.25, 12);
      grid(k, A, 0.5); circ(k, A, [0, 0], 1, C.ink, 1.6);
      const Pt = onC(1, t);
      sweep(k, A, [0, 0], Math.max(16, A.s * 0.22), 0, t, C.muted, 0.15, 1.5);
      seg(k, A, [0, 0], Pt, C.ink, 1.6);
      seg(k, A, [0, 0], [c, 0], C.data, 3.2); seg(k, A, [c, 0], Pt, C.accent, 3.2);
      if (S.fn === "tan" && Math.abs(c) > 0.05) { line(k, A, [1, -1], [1, 1], alpha(C.good, 0.5), 1, [4, 4]); seg(k, A, [1, 0], [1, tn], C.good, 3); seg(k, A, [0, 0], [1, tn], alpha(C.good, 0.6), 1.2, [4, 4]); tag(k, "tan", A.X(1) + 5, A.Y(Math.max(-2, Math.min(2, tn / 2))) + 4, C.good, 11); }
      tag(k, "cos", A.X(c / 2) - 10, A.Y(0) + (s >= 0 ? 15 : -6), C.data, 11);
      tag(k, "sin", A.X(c) + (c >= 0 ? 5 : -30), A.Y(s / 2) + 4, C.accent, 11);
      handle(k, A, Pt); label(k, "(cos θ, sin θ)", Math.min(a.x + a.w - 92, Math.max(a.x + 4, A.X(c) + (c >= 0 ? 10 : -100))), A.Y(s) + (s >= 0 ? -10 : 18), { size: 11, color: C.ink });
      // the graph over one turn
      const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[S.fn], col = { sin: C.accent, cos: C.data, tan: C.good }[S.fn];
      const G = boxIn(b, 0, TAU, -lim, lim, 34, 24, 10, 34);
      axes(k, G, { xs: [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2, TAU], fx: v => ["0", "π/2", "π", "3π/2", "2π"][Math.round(v / (Math.PI / 2))], ys: S.fn === "tan" ? [-2, -1, 0, 1, 2] : [-1, 0, 1], fy: String, grid: true, xl: "θ (radians)" });
      label(k, `y = ${S.fn} θ`, G.left + 4, b.y + 15, { size: 12, color: C.ink });
      clip(k, G);
      if (S.fn === "tan") { [[0, Math.PI / 2 - 0.01], [Math.PI / 2 + 0.01, 3 * Math.PI / 2 - 0.01], [3 * Math.PI / 2 + 0.01, TAU]].forEach(([u, v]) => curve(k, G, F, u, v, col, 2.2)); [Math.PI / 2, 3 * Math.PI / 2].forEach(x => { k.strokeStyle = alpha(C.muted, 0.7); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(G.X(x), G.top); k.lineTo(G.X(x), G.top + G.height); k.stroke(); k.setLineDash([]); }); }
      else curve(k, G, F, 0, TAU, col, 2.4);
      k.restore();
      const y = F(t); if (Math.abs(y) <= lim) { k.strokeStyle = alpha(col, 0.6); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(G.X(t), G.Y(0)); k.lineTo(G.X(t), G.Y(y)); k.stroke(); k.setLineDash([]); dot(k, G.X(t), G.Y(y), 5.5, C.panel, col, 2.5); }
      const q = ["I", "II", "III", "IV"][Math.min(3, Math.floor(t / (Math.PI / 2)))];
      out.innerHTML = `θ = <b>${f2(t)}</b> rad = <b>${fmt(t * DEG, 1)}°</b> (quadrant ${q}) · cos θ = <b>${f2(c)}</b> · sin θ = <b>${f2(s)}</b> · tan θ = <b>${Math.abs(c) < 1e-3 ? "undefined" : f2(tn)}</b>` +
        `<br>cos²θ + sin²θ = ${f2(c * c)} + ${f2(s * s)} = <b>1</b>: the point is on the unit circle. Drag it round.`;
    }
    const clip = (k, G) => { k.save(); k.beginPath(); k.rect(G.left, G.top, G.width, G.height); k.clip(); };
    return { el: root, tick() { draw(); } };
  });

  // ---------- trigonometry · the addition formulas, from one picture ----------
  L.register("geo-addition", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { al: 30, be: 35 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, p, W } = full(cv), al = S.al / DEG, be = S.be / DEG, ca = Math.cos(al), sa = Math.sin(al), cb = Math.cos(be), sb = Math.sin(be);
      const O = [0, 0], A = [cb * ca, cb * sa], P = [Math.cos(al + be), Math.sin(al + be)], Fa = [A[0], 0], Fp = [P[0], 0], Q = [A[0], P[1]];
      const xs = [0, A[0], P[0]], B = sq(p, (Math.min(...xs) + Math.max(...xs, 0.6)) / 2, 0.5, 0.62, 18);
      poly(k, B, [O, A, P], alpha(C.data, 0.08), null);
      seg(k, B, [Math.min(0, P[0]) - 0.1, 0], [Math.max(A[0], 0.5) + 0.15, 0], alpha(C.ink, 0.6), 1.2);
      seg(k, B, A, Fa, alpha(C.data, 0.9), 1.6, [5, 4]); seg(k, B, P, Fp, alpha(C.ink, 0.5), 1.2, [3, 4]); seg(k, B, Q, P, alpha(C.accent, 0.9), 1.6, [5, 4]); seg(k, B, Q, A, alpha(C.accent, 0.9), 1.6, [5, 4]);
      seg(k, B, O, A, C.data, 2.8); seg(k, B, A, P, C.accent, 2.8); seg(k, B, O, P, C.ink, 2.4);
      rightMark(k, B, O, A, P, 9); rightMark(k, B, O, Fa, A, 8);
      arcAt(k, B, [1, 0], O, A, 34, C.data, "α", true); arcAt(k, B, A, O, P, 52, C.accent, "β", true);
      const sm = W < 600 ? 10 : 11;
      tag(k, "cos β", B.X(A[0] / 2) - 18, B.Y(A[1] / 2) + 16, C.data, sm);
      tag(k, "sin β", B.X((A[0] + P[0]) / 2) + 6, B.Y((A[1] + P[1]) / 2), C.accent, sm);
      tag(k, "1", B.X(P[0] / 2) - 12, B.Y(P[1] / 2) - 4, C.ink, sm);
      tag(k, "sin α cos β", B.X(A[0]) + 5, B.Y(A[1] / 2) + 4, C.data, sm);
      tag(k, "cos α sin β", B.X(A[0]) + 5, B.Y((A[1] + P[1]) / 2) + 4, C.accent, sm);
      tag(k, "sin α sin β", B.X((A[0] + P[0]) / 2) - 36, B.Y(P[1]) - 6, C.accent, sm);
      tag(k, "cos α cos β", B.X(A[0] / 2) - 34, B.Y(0) + 16, C.data, sm);
      const sab = Math.sin(al + be), cab = Math.cos(al + be);
      out.innerHTML = `sin(α + β) = sin α cos β + cos α sin β = ${f2(sa * cb)} + ${f2(ca * sb)} = <b>${f2(sab)}</b>` +
        `<br>cos(α + β) = cos α cos β − sin α sin β = ${f2(ca * cb)} − ${f2(sa * sb)} = <b>${f2(cab)}</b> · the height and the across of the unit hypotenuse, read off two ways.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- trigonometry · solving triangles: SAS and the ambiguous SSA ----------
  L.register("geo-solve", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "ssa", b: 5, s2: 4, A: 40 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, p } = full(cv), Ar = S.A / DEG, b = S.b, Cp = [b * Math.cos(Ar), b * Math.sin(Ar)], O = [0, 0];
      let tris = [], note = "";
      if (S.mode === "sas") {
        const c = S.s2, Bp = [c, 0], a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(Ar));
        tris.push(Bp);
        const Bang = Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))), Cang = Math.PI - Ar - Bang;
        note = `SAS: b = ${f1(b)}, c = ${f1(c)}, A = ${fmt(S.A, 0)}°. Cosine rule: a² = b² + c² − 2bc cos A, so a = <b>${f2(a)}</b>. Then B = <b>${dg(Bang)}</b>, C = <b>${dg(Cang)}</b>. Always exactly one triangle.`;
      } else {
        const a = S.s2, h = b * Math.sin(Ar), xs = [];
        // B on the x-axis with |BC| = a:  (x − Cx)² + Cy² = a²
        if (a >= h - 1e-9) { const d = Math.sqrt(Math.max(0, a * a - h * h)); [Cp[0] - d, Cp[0] + d].forEach(x => { if (x > 1e-6 && !xs.some(y => Math.abs(y - x) < 1e-6)) xs.push(x); }); }
        tris = xs.map(x => [x, 0]);
        const sinB = b * Math.sin(Ar) / a;
        note = `SSA: b = ${f1(b)}, a = ${f1(a)}, A = ${fmt(S.A, 0)}°. Sine rule: sin B = b sin A / a = <b>${f2(sinB)}</b>. ` +
          (xs.length === 0 ? `That's more than 1: <b>no triangle</b>; side a is too short to reach (the height from C is ${f2(h)}).` : xs.length === 1 ? `<b>One triangle</b>, c = ${f2(xs[0])}.` : `<b>Two triangles</b>: B = ${dg(Math.asin(sinB))} or ${dg(Math.PI - Math.asin(sinB))}, c = ${f2(xs[1])} or ${f2(xs[0])}. The ambiguous case.`);
      }
      const allx = [0, Cp[0], ...tris.map(q => q[0]), S.mode === "ssa" ? Cp[0] + S.s2 : 0], x0 = Math.min(...allx) - 0.6, x1 = Math.max(...allx) + 0.6, top = Math.max(Cp[1], 1) + 0.6;
      const B = sq(p, (x0 + x1) / 2, top / 2 - 0.3, Math.max((x1 - x0) / 2 * (p.h / p.w), top / 2 + 0.4), 16);
      seg(k, B, [B.x0, 0], [B.x1, 0], alpha(C.ink, 0.35), 1);
      if (S.mode === "ssa") circ(k, B, Cp, S.s2, alpha(C.muted, 0.8), 1.1, [4, 4]);
      tris.forEach((Bp, i) => { poly(k, B, [O, Bp, Cp], alpha(i ? C.accent : C.data, 0.12), i ? C.accent : C.data, 2.4); dot(k, ...B.P(Bp), 4.5, i ? C.accent : C.data); ptLabel(k, B, Bp, tris.length > 1 ? `B${i + 1}` : "B", i ? C.accent : C.data, -6, 18); });
      if (!tris.length) { seg(k, B, O, Cp, C.data, 2.4); seg(k, B, Cp, [Cp[0], 0], alpha(C.bad, 0.8), 1.4, [4, 4]); }
      seg(k, B, O, Cp, C.ink, 2.4);
      arcAt(k, B, [1, 0], O, Cp, 30, C.ink, `${fmt(S.A, 0)}°`);
      ptLabel(k, B, O, "A", C.ink, -14, 16); ptLabel(k, B, Cp, "C", C.ink, 6, -8);
      out.innerHTML = note;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- coordinate geometry · lines, slopes, perpendiculars ----------
  const nf = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace(/\.?0+$/, "") || "0";
  const sgnTerm = (v, t) => `${v < 0 ? "−" : "+"} ${nf(Math.abs(v))}${t}`;
  L.register("geo-lines", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pts: { P: [-3, -1], Q: [2, 2], R: [1, -3] } };
    let B = null;
    const snap = () => Object.keys(S.pts).forEach(n => { S.pts[n] = S.pts[n].map(v => Math.round(v * 2) / 2); });
    dragPts(cv, S, () => B, () => ["P", "Q", "R"], snap);
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0, 5.2, 12);
      grid(k, B, 1, true);
      const { P, Q, R } = S.pts, dx = Q[0] - P[0], dy = Q[1] - P[1];
      let txt;
      if (Math.hypot(dx, dy) < 1e-9) { out.innerHTML = "P and Q coincide: drag them apart."; [["P", P], ["Q", Q], ["R", R]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n); }); return; }
      line(k, B, P, Q, C.data, 2.4);
      // the line as ax + by + c = 0 with (a, b) = normal
      const a = dy, b = -dx, c = -(a * P[0] + b * P[1]), n2 = a * a + b * b;
      const t = -(a * R[0] + b * R[1] + c) / n2, F = [R[0] + a * t, R[1] + b * t], dist = Math.abs(a * R[0] + b * R[1] + c) / Math.sqrt(n2);
      line(k, B, R, add(R, [dx, dy]), alpha(C.good, 0.8), 1.6, [6, 5]);
      line(k, B, R, add(R, [a, b]), alpha(C.accent, 0.45), 1.2, [6, 5]);
      seg(k, B, R, F, C.accent, 2.2); rightMark(k, B, R, F, Q, 8); dot(k, ...B.P(F), 4, C.accent);
      if (Math.abs(dx) > 1e-9) { const Cn = [Q[0], P[1]]; seg(k, B, P, Cn, alpha(C.ink, 0.7), 1.4, [3, 3]); seg(k, B, Cn, Q, alpha(C.ink, 0.7), 1.4, [3, 3]); tag(k, `run ${nf(dx)}`, B.X((P[0] + Q[0]) / 2) - 18, B.Y(P[1]) + (dy >= 0 ? 15 : -6), C.ink, 10); if (Math.abs(dy) > 1e-9) tag(k, `rise ${nf(dy)}`, B.X(Q[0]) + 4, B.Y((P[1] + Q[1]) / 2) + 4, C.ink, 10); }
      const M = mid(P, Q); dot(k, ...B.P(M), 3.5, C.data);
      [["P", P], ["Q", Q], ["R", R]].forEach(([n, q]) => { handle(k, B, q, n === "R" ? C.good : C.accent); ptLabel(k, B, q, `${n}(${nf(q[0])}, ${nf(q[1])})`, C.ink); });
      if (Math.abs(dx) < 1e-9) txt = `line PQ is vertical: <b>x = ${nf(P[0])}</b> (undefined slope)`;
      else { const m = dy / dx, ci = P[1] - m * P[0]; txt = `slope m = rise/run = ${nf(dy)}/${nf(dx)} = <b>${nf(m)}</b> · line PQ: <b>y = ${Math.abs(m) < 1e-9 ? nf(ci) : (m === 1 ? "" : m === -1 ? "−" : nf(m)) + "x" + (Math.abs(ci) < 1e-9 ? "" : " " + sgnTerm(ci, ""))}</b>`; }
      txt += ` · |PQ| = √(${nf(dx)}² + ${nf(dy)}²) = <b>${nf(Math.hypot(dx, dy))}</b> · midpoint (${nf(M[0])}, ${nf(M[1])})`;
      const perp = Math.abs(dy) < 1e-9 ? "vertical" : Math.abs(dx) < 1e-9 ? "slope 0" : `slope ${nf(-dx / dy)} (m·m′ = −1)`;
      txt += `<br>through R: the parallel (green, ${Math.abs(dx) < 1e-9 ? "also vertical" : "same slope"}) and the perpendicular (orange, ${perp}). Distance from R to the line = |ax₀ + by₀ + c|/√(a² + b²) = <b>${nf(dist)}</b>.`;
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- coordinate geometry · the circle through three points ----------
  L.register("geo-circle3", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pts: { A: [-3, 0], B: [1, 3], C: [3, -2], T: [4, 3] } };
    let Bx = null;
    const snap = () => Object.keys(S.pts).forEach(n => { S.pts[n] = S.pts[n].map(v => Math.round(v * 2) / 2); });
    dragPts(cv, S, () => Bx, () => ["A", "B", "C", "T"], snap);
    function draw() {
      const { k, p } = full(cv); const B = Bx = sq(p, 0, 0, 5.2, 12);
      grid(k, B, 1, true);
      const { A, B: Bp, C: Cp, T } = S.pts;
      // centre solves 2(B − A)·X = |B|² − |A|², 2(C − A)·X = |C|² − |A|²
      const a11 = 2 * (Bp[0] - A[0]), a12 = 2 * (Bp[1] - A[1]), a21 = 2 * (Cp[0] - A[0]), a22 = 2 * (Cp[1] - A[1]);
      const r1 = dotp(Bp, Bp) - dotp(A, A), r2 = dotp(Cp, Cp) - dotp(A, A), det = a11 * a22 - a12 * a21;
      let txt;
      if (Math.abs(det) < 1e-9) txt = "the three points are on one line: their perpendicular bisectors are parallel and no circle passes through all three.";
      else {
        const O = [(r1 * a22 - a12 * r2) / det, (a11 * r2 - a21 * r1) / det], r = dist(O, A);
        [[A, Bp], [Bp, Cp], [Cp, A]].forEach(([u, v]) => { const m = mid(u, v), d = sub(v, u); line(k, B, m, add(m, [-d[1], d[0]]), alpha(C.muted, 0.7), 1.1, [4, 4]); });
        circ(k, B, O, r, C.data, 2.4);
        dot(k, ...B.P(O), 4.5, C.data); ptLabel(k, B, O, "centre", C.data, 8, 16);
        const D = -2 * O[0], E = -2 * O[1], Fc = dotp(O, O) - r * r, pw = dotp(T, T) + D * T[0] + E * T[1] + Fc;
        txt = `centre (${nf(O[0])}, ${nf(O[1])}), radius ${nf(r)}: <b>(x ${sgnTerm(-O[0], "")})² + (y ${sgnTerm(-O[1], "")})² = ${nf(r * r)}</b>` +
          `<br>expanded: x² + y² ${sgnTerm(D, "x")} ${sgnTerm(E, "y")} ${sgnTerm(Fc, "")} = 0 · at T this is <b>${nf(pw)}</b>: T is ${Math.abs(pw) < 1e-6 ? "on" : pw > 0 ? "outside" : "inside"} the circle (the power of the point).`;
      }
      poly(k, B, [A, Bp, Cp], alpha(C.accent, 0.08), alpha(C.accent, 0.8), 1.4);
      [["A", A], ["B", Bp], ["C", Cp]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n); });
      handle(k, B, T, C.good); ptLabel(k, B, T, "T", C.good);
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- coordinate geometry · proofs by coordinates ----------
  L.register("geo-varignon", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fig: "varignon", pts: { P0: [-3.5, -2], P1: [2.5, -3], P2: [3.5, 2.5], P3: [-1.5, 3] } };
    wire(root, S, {}, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => S.fig === "varignon" ? ["P0", "P1", "P2", "P3"] : ["P0", "P1", "P2"]);
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0, 4.6, 12);
      grid(k, B, 1, false);
      const V = S.fig === "varignon" ? ["P0", "P1", "P2", "P3"].map(n => S.pts[n]) : ["P0", "P1", "P2"].map(n => S.pts[n]);
      const nm = ["A", "B", "C", "D"], co = q => `(${nf(q[0])}, ${nf(q[1])})`;
      poly(k, B, V, alpha(C.data, 0.07), C.ink, 2);
      let txt;
      if (S.fig === "varignon") {
        const M = V.map((q, i) => mid(q, V[(i + 1) % 4]));
        seg(k, B, V[0], V[2], alpha(C.muted, 0.7), 1.2, [4, 4]); seg(k, B, V[1], V[3], alpha(C.muted, 0.7), 1.2, [4, 4]);
        poly(k, B, M, alpha(C.accent, 0.18), C.accent, 2.4);
        M.forEach(q => dot(k, ...B.P(q), 4, C.accent));
        const s01 = sub(M[1], M[0]), s32 = sub(M[2], M[3]), diag = sub(V[2], V[0]);
        txt = `midpoints of the sides form a parallelogram: M₀M₁ = (${nf(s01[0])}, ${nf(s01[1])}) = M₃M₂ = (${nf(s32[0])}, ${nf(s32[1])}) = ½ AC` +
          `<br>proof: M₁ − M₀ = (B + C)/2 − (A + B)/2 = (C − A)/2, and M₂ − M₃ = (C + D)/2 − (D + A)/2 = (C − A)/2. Same vector, so opposite sides are parallel and equal (Varignon).`;
      } else {
        const G = mul(add(add(V[0], V[1]), V[2]), 1 / 3);
        V.forEach((q, i) => { const m = mid(V[(i + 1) % 3], V[(i + 2) % 3]); seg(k, B, q, m, C.accent, 1.8); dot(k, ...B.P(m), 3.5, C.accent); });
        dot(k, ...B.P(G), 5.5, C.panel, C.data, 2.5); ptLabel(k, B, G, `G ${co(G)}`, C.data, 10, 16);
        txt = `the three medians meet at G = (A + B + C)/3 = <b>${co(G)}</b>, two thirds of the way along each` +
          `<br>proof: the point (1/3)A + (2/3)·(B + C)/2 on the median from A equals (A + B + C)/3, which is symmetric in A, B, C, so it lies on all three medians.`;
      }
      V.forEach((q, i) => { handle(k, B, q); ptLabel(k, B, q, nm[i], C.ink, -14, -8); });
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- conic sections · slicing a double cone ----------
  // The cone x² + y² = z² (half-angle 45°) cut by the plane z = 1 + x tan φ. In the plane's own coordinates
  // (u along the slope, v = y) the section is u² cos 2φ − 2u sin φ + v² = 1, with eccentricity √2 sin φ.
  const conicPts = (A, s, cphi, branchSpan = 2.2) => {
    // the section u² A − 2u s + v² = 1 drawn as lists of (u, v) points; A = cos 2φ, s = sin φ
    if (Math.abs(A) < 1e-6) { const p = []; for (let i = 0; i <= 200; i++) { const v = -6 + 12 * i / 200; p.push([(v * v - 1) / (2 * s), v]); } return [p]; }
    const u0 = s / A, a = cphi / Math.abs(A), b = cphi / Math.sqrt(Math.abs(A));
    if (A > 0) { const p = []; for (let i = 0; i <= 240; i++) { const t = TAU * i / 240; p.push([u0 + a * Math.cos(t), b * Math.sin(t)]); } return [p]; }
    return [1, -1].map(sg => { const p = []; for (let i = 0; i <= 200; i++) { const t = -branchSpan + 2 * branchSpan * i / 200; p.push([u0 + sg * a * Math.cosh(t), b * Math.sinh(t)]); } return p; });
  };
  const conicFoci = (A, s, cphi) => {
    if (Math.abs(A) < 1e-6) return [[-1 / (2 * s) + s / 2, 0]]; // vertex −1/(2s) plus the focal length 2s/4
    const u0 = s / A, a = cphi / Math.abs(A), e = Math.sqrt(2) * s;
    return [[u0 - e * a, 0], [u0 + e * a, 0]];
  };
  L.register("geo-coneslice", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { phi: 25 };
    const show = knobs(root, S, 0);
    function draw() {
      show();
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.4 });
      const phi = S.phi / DEG, tp = Math.tan(phi), cp = Math.cos(phi), sp = Math.sin(phi), H = 3.2;
      const yaw = -0.55, el = 0.32, cy = Math.cos(yaw), sy = Math.sin(yaw);
      const B = sq(a, 0, 0, 3.9, 10);
      const pr = (x, y, z) => { const xp = x * cy - y * sy, yp = x * sy + y * cy; return [B.X(xp), B.Y(z * Math.cos(el) + yp * Math.sin(el))]; };
      const strokePts = (pts, color, lw, dash) => { k.strokeStyle = color; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.beginPath(); let on = false; pts.forEach(q => { if (!q) { on = false; return; } on ? k.lineTo(...q) : k.moveTo(...q); on = true; }); k.stroke(); if (dash) k.setLineDash([]); };
      // the cone: two rims and some generators
      for (const z of [H, -H]) { const r = []; for (let i = 0; i <= 96; i++) { const t = TAU * i / 96; r.push(pr(H * Math.cos(t), H * Math.sin(t), z)); } strokePts(r, alpha(C.ink, 0.55), 1.2); }
      for (let i = 0; i < 12; i++) { const t = TAU * i / 12; strokePts([pr(H * Math.cos(t), H * Math.sin(t), H), pr(-H * Math.cos(t), -H * Math.sin(t), -H)], alpha(C.muted, 0.45), 1); }
      // the plane, cut off where it leaves the picture
      const xa = Math.max(-3.6, tp > 1e-6 ? (-H - 0.6 - 1) / tp : -3.6), xb = Math.min(3.6, tp > 1e-6 ? (H + 0.6 - 1) / tp : 3.6), Y = 3.6;
      const corners = [[xa, -Y], [xb, -Y], [xb, Y], [xa, Y]].map(([x, y]) => pr(x, y, 1 + x * tp));
      k.beginPath(); corners.forEach((q, i) => i ? k.lineTo(...q) : k.moveTo(...q)); k.closePath(); k.fillStyle = alpha(C.accent, 0.1); k.fill(); k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 1.2; k.stroke();
      // the section: on the upper nappe r = 1/(1 − tan φ cos t), on the lower r = −1/(1 + tan φ cos t)
      const sec = [];
      for (const nap of [1, -1]) {
        let run = [];
        for (let i = 0; i <= 720; i++) {
          const t = TAU * i / 720, den = nap === 1 ? 1 - tp * Math.cos(t) : 1 + tp * Math.cos(t), r = nap * 1 / den;
          if (r > 0 && r <= H) run.push(pr(r * Math.cos(t), r * Math.sin(t), nap * r)); else if (run.length) { sec.push(run); run = []; }
        }
        if (run.length) sec.push(run);
      }
      sec.forEach(run => strokePts(run, C.data, 3));
      dot(k, ...pr(0, 0, 0), 3.5, C.ink); label(k, "apex", pr(0, 0, 0)[0] + 8, pr(0, 0, 0)[1] + 4, { size: 11, color: C.muted });
      // the true shape, seen square-on in the cutting plane
      const A = Math.cos(2 * phi), e = Math.sqrt(2) * sp, kind = e < 1e-9 ? "circle" : Math.abs(A) < 1e-6 ? "parabola" : A > 0 ? "ellipse" : "hyperbola";
      const Bb = sq(b, 1.5, 0, 4.2, 14);
      seg(k, Bb, [Bb.x0, 0], [Bb.x1, 0], alpha(C.ink, 0.3), 1); seg(k, Bb, [0, Bb.y0], [0, Bb.y1], alpha(C.ink, 0.3), 1);
      k.save(); k.beginPath(); k.rect(Bb.left, Bb.top, Bb.width, Bb.height); k.clip();
      conicPts(A, sp, cp).forEach(p => poly2(k, Bb, p, C.data, 2.6));
      const F = kind === "circle" ? [[0, 0]] : conicFoci(A, sp, cp);
      F.forEach(f => dot(k, ...Bb.P(f), 4.5, C.accent));
      k.restore();
      label(k, "the cut, seen face-on", Bb.left + 4, Bb.top + 12, { size: 11, color: C.muted });
      F.forEach((f, i) => { const [x, y] = Bb.P(f); if (x > Bb.left && x < Bb.left + Bb.width - 20) label(k, F.length > 1 ? `F${i + 1}` : "F", x - 6, y - 9, { size: 11, color: C.accent }); });
      const what = kind === "circle" ? "a horizontal cut: a <b>circle</b> (e = 0)" : kind === "ellipse" ? `tilted less than the cone's sides (45°): an <b>ellipse</b>, a closed curve on one nappe` : kind === "parabola" ? `tilted exactly as steeply as the sides: a <b>parabola</b>, which never closes` : `tilted more steeply than the sides: a <b>hyperbola</b>, one branch on each nappe`;
      out.innerHTML = `plane tilt φ = <b>${S.phi}°</b>: ${what}. Eccentricity e = √2 sin φ = <b>${f2(e)}</b>.` +
        `<br>in the plane's own coordinates the cut is u²·cos 2φ − 2u·sin φ + v² = 1, here <b>${f2(A)}u² − ${f2(2 * sp)}u + v² = 1</b>: the sign of cos 2φ decides the type.`;
    }
    const poly2 = (k, B, pts, color, lw) => { k.strokeStyle = color; k.lineWidth = lw; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(...B.P(p)) : k.moveTo(...B.P(p))); k.stroke(); };
    return { el: root, tick() { draw(); } };
  });

  // ---------- conic sections · two foci: the ellipse and the hyperbola ----------
  L.register("geo-twofoci", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { c: +(root.dataset.c || 2.4), t: +(root.dataset.t || 1.1), show: "def" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    function draw() {
      show();
      const { k, p } = full(cv), B = sq(p, 0, 0, 5.4, 12), a = 3, c = S.c, e = c / a;
      grid(k, B, 1, false);
      const F1 = [-c, 0], F2 = [c, 0];
      let P, Tdir, kind, txt;
      if (Math.abs(c - a) < 0.05) {
        kind = "degenerate";
        seg(k, B, F1, F2, C.data, 3); seg(k, B, F2, [B.x1, 0], alpha(C.good, 0.9), 3, [6, 4]); seg(k, B, F1, [B.x0, 0], alpha(C.good, 0.9), 3, [6, 4]);
        txt = `c = a = 3: the foci are 6 apart, the string's full length. The "ellipse" PF₁ + PF₂ = 6 collapses to the segment F₁F₂ (blue), and the "hyperbola" |PF₁ − PF₂| = 6 to the two rays beyond the foci (green). Move c either way.`;
      } else if (c < a) {
        kind = "ellipse"; const bb = Math.sqrt(a * a - c * c);
        const pts = []; for (let i = 0; i <= 200; i++) { const t = TAU * i / 200; pts.push([a * Math.cos(t), bb * Math.sin(t)]); }
        poly(k, B, pts, alpha(C.data, 0.07), C.data, 2.6);
        seg(k, B, [-a, 0], [a, 0], alpha(C.ink, 0.45), 1.2, [3, 3]); seg(k, B, [0, -bb], [0, bb], alpha(C.ink, 0.45), 1.2, [3, 3]);
        tag(k, "a", B.X(a / 2), B.Y(0) - 6, C.ink, 11, "center"); tag(k, "b", B.X(0) + 5, B.Y(bb / 2), C.ink, 11);
        if (e > 0.05) [a / e, -a / e].forEach(x => { if (x > B.x0 && x < B.x1) { seg(k, B, [x, B.y0], [x, B.y1], alpha(C.muted, 0.7), 1.2, [6, 5]); tag(k, "directrix", B.X(x) + (x > 0 ? -64 : 4), B.top + 14, C.muted, 10); } });
        P = [a * Math.cos(S.t), bb * Math.sin(S.t)]; Tdir = [-a * Math.sin(S.t), bb * Math.cos(S.t)];
        const d1 = dist(P, F1), d2 = dist(P, F2);
        txt = `<b>ellipse</b>: c = ${f2(c)} < a = 3, b = √(a² − c²) = <b>${f2(bb)}</b>, eccentricity e = c/a = <b>${f2(e)}</b> · PF₁ + PF₂ = ${f2(d1)} + ${f2(d2)} = <b>${f2(d1 + d2)}</b> = 2a, wherever P is.`;
      } else {
        kind = "hyperbola"; const bb = Math.sqrt(c * c - a * a), right = S.t < Math.PI, s = ((right ? S.t : S.t - Math.PI) - Math.PI / 2) * 1.3;
        [1, -1].forEach(sg => { const pts = []; for (let i = 0; i <= 120; i++) { const u = -2.6 + 5.2 * i / 120; pts.push([sg * a * Math.cosh(u), bb * Math.sinh(u)]); } path(k, B, pts, C.data, 2.6); });
        [1, -1].forEach(sg => line(k, B, [0, 0], [a, sg * bb], alpha(C.muted, 0.8), 1.2, [6, 5]));
        poly(k, B, [[-a, -bb], [a, -bb], [a, bb], [-a, bb]], null, alpha(C.muted, 0.5), 1);
        tag(k, "asymptote y = (b/a)x", Math.min(B.left + B.width - 150, B.X(4.2)), B.Y(4.2 * bb / a) - 6, C.muted, 10);
        P = [(right ? 1 : -1) * a * Math.cosh(s), bb * Math.sinh(s)]; Tdir = [(right ? 1 : -1) * a * Math.sinh(s), bb * Math.cosh(s)];
        const d1 = dist(P, F1), d2 = dist(P, F2);
        txt = `<b>hyperbola</b>: c = ${f2(c)} > a = 3, b = √(c² − a²) = <b>${f2(bb)}</b>, e = c/a = <b>${f2(e)}</b> · |PF₁ − PF₂| = |${f2(d1)} − ${f2(d2)}| = <b>${f2(Math.abs(d1 - d2))}</b> = 2a. Asymptotes y = ±${f2(bb / a)}x.`;
      }
      if (P) {
        const T = unit(Tdir);
        if (S.show === "def") { seg(k, B, F1, P, C.accent, 2.2); seg(k, B, F2, P, C.good, 2.2); tag(k, f2(dist(P, F1)), ...B.P(mid(F1, P)), C.accent, 11); tag(k, f2(dist(P, F2)), ...B.P(mid(F2, P)), C.good, 11); }
        else {
          line(k, B, P, add(P, T), alpha(C.ink, 0.7), 1.4);
          const arr = (from, to, col) => { const [x0, y0] = B.P(from), [x1, y1] = B.P(to); L.arrow(k, x0, y0, x1, y1, col, 2.2, 9); };
          const d2 = unit(sub(P, F2));
          if (kind === "ellipse") { arr(F1, P, C.accent); arr(P, F2, C.good); }
          else { arr(F1, P, C.accent); arr(P, add(P, mul(d2, 2.5)), C.good); seg(k, B, F2, P, alpha(C.good, 0.6), 1.2, [3, 3]); }
          const u1 = unit(sub(F1, P)), a1 = Math.acos(Math.abs(dotp(u1, T))), a2 = Math.acos(Math.abs(dotp(unit(sub(F2, P)), T)));
          txt += `<br>the tangent at P makes equal angles with the two focal lines (${dg(a1)} and ${dg(a2)}), so ${kind === "ellipse" ? "a ray from F₁ bounces off the curve straight to F₂: the whispering gallery" : "a ray aimed at F₂ from outside bounces off towards F₁, and a ray from F₁ leaves as if it came from F₂"}.`;
        }
        handle(k, B, P); ptLabel(k, B, P, "P", C.ink, 9, -9);
      }
      [F1, F2].forEach((f, i) => { dot(k, ...B.P(f), 5, C.ink); tag(k, i ? "F₂" : "F₁", B.X(f[0]) - 6, B.Y(0) + 18, C.ink, 11); });
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- conic sections · the parabola: focus, directrix, and the dish ----------
  L.register("geo-parabola", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: 1, x: 2.2, show: "def" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    function draw() {
      show();
      const { k, p } = full(cv), B = sq(p, 0, 2.3, 3.6, 12), f = S.f, y = x => x * x / (4 * f), F = [0, f];
      grid(k, B, 1, false);
      seg(k, B, [B.x0, -f], [B.x1, -f], alpha(C.muted, 0.9), 1.4, [6, 5]); tag(k, `directrix y = −${f2(f)}`, B.left + 6, B.Y(-f) - 6, C.muted, 10);
      curve(k, B, y, B.x0, B.x1, C.data, 2.6);
      const P = [S.x, y(S.x)], D = [S.x, -f], slope = S.x / (2 * f);
      if (S.show === "def") {
        seg(k, B, F, P, C.accent, 2.2); seg(k, B, P, D, C.good, 2.2); dot(k, ...B.P(D), 4, C.good);
        tag(k, f2(dist(F, P)), ...B.P(mid(F, P)), C.accent, 11); tag(k, f2(P[1] + f), B.X(S.x) + 5, B.Y((P[1] - f) / 2), C.good, 11);
        out.innerHTML = `y = x²/(4f) with focal length f = <b>${f2(f)}</b> · P = (${f2(P[0])}, ${f2(P[1])}) · distance to the focus PF = <b>${f2(dist(F, P))}</b> = distance to the directrix y + f = <b>${f2(P[1] + f)}</b>. Every point of the curve is equally far from both: that is the definition (e = 1).`;
      } else {
        for (let i = -4; i <= 4; i++) {
          if (!i) continue; const x0 = i * 0.75, Q = [x0, y(x0)];
          if (Q[1] > B.y1) continue;
          seg(k, B, [x0, B.y1], Q, alpha(C.accent, 0.85), 1.6); seg(k, B, Q, F, alpha(C.good, 0.85), 1.6);
        }
        line(k, B, P, [P[0] + 1, P[1] + slope], alpha(C.ink, 0.6), 1.2, [4, 4]);
        const n = unit([-slope, 1]), inc = [0, -1], refl = sub(inc, mul(n, 2 * dotp(inc, n)));
        const hit = refl[0] === 0 ? 0 : -P[0] / refl[0];
        out.innerHTML = `rays coming in parallel to the axis (orange) all reflect through the focus (green). At P = (${f2(P[0])}, ${f2(P[1])}) the tangent has slope x/(2f) = ${f2(slope)}, and the reflected ray crosses the axis at y = <b>${f2(P[1] + refl[1] * hit)}</b> = f. This is why dishes, headlamps and telescope mirrors are paraboloids.`;
      }
      handle(k, B, P); ptLabel(k, B, P, "P", C.ink, 9, -9);
      dot(k, ...B.P(F), 5.5, C.accent); tag(k, "F", B.X(0) + 8, B.Y(f) + 4, C.accent, 12);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- conic sections · Ax² + Bxy + Cy² = 1 and its principal axes ----------
  L.register("geo-quadratic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { A: 1, B: 1, C: 1 };
    const show = knobs(root, S, 1);
    function draw() {
      show();
      const { k, p } = full(cv), Bx = sq(p, 0, 0, 2.6, 12), { A, B, C: Cc } = S;
      grid(k, Bx, 0.5, false);
      const th = 0.5 * Math.atan2(B, A - Cc), R = Math.hypot((A - Cc) / 2, B / 2), l1 = (A + Cc) / 2 + R, l2 = (A + Cc) / 2 - R;
      const e1 = [Math.cos(th), Math.sin(th)], e2 = [-Math.sin(th), Math.cos(th)];
      line(k, Bx, [0, 0], e1, alpha(C.accent, 0.7), 1.3, [6, 5]); line(k, Bx, [0, 0], e2, alpha(C.good, 0.7), 1.3, [6, 5]);
      const at = (X, Yv) => add(mul(e1, X), mul(e2, Yv)), eps = 1e-9, disc = B * B - 4 * A * Cc;
      let kind;
      k.save(); k.beginPath(); k.rect(Bx.left, Bx.top, Bx.width, Bx.height); k.clip();
      const draw1 = pts => path(k, Bx, pts, C.data, 2.8);
      if (l1 > eps && l2 > eps) { kind = "an <b>ellipse</b>"; const pts = []; for (let i = 0; i <= 240; i++) { const t = TAU * i / 240; pts.push(at(Math.cos(t) / Math.sqrt(l1), Math.sin(t) / Math.sqrt(l2))); } draw1(pts); }
      else if (l1 > eps && l2 < -eps) { kind = "a <b>hyperbola</b>"; [1, -1].forEach(sg => { const pts = []; for (let i = 0; i <= 200; i++) { const u = -3.5 + 7 * i / 200; pts.push(at(sg * Math.cosh(u) / Math.sqrt(l1), Math.sinh(u) / Math.sqrt(-l2))); } draw1(pts); }); }
      else if (l1 > eps) { kind = "<b>two parallel lines</b> (a degenerate case)"; [1, -1].forEach(sg => draw1([at(sg / Math.sqrt(l1), -9), at(sg / Math.sqrt(l1), 9)])); }
      else kind = "<b>empty</b>: no real points, since the left side is never positive";
      k.restore();
      tag(k, `λ₁ = ${f2(l1)}`, ...Bx.P(mul(e1, 2.1)), C.accent, 11); tag(k, `λ₂ = ${f2(l2)}`, ...Bx.P(mul(e2, 2.1)), C.good, 11);
      const sd = disc < -1e-9 ? "< 0" : disc > 1e-9 ? "> 0" : "= 0";
      out.innerHTML = `${f1(A)}x² ${B < 0 ? "−" : "+"} ${f1(Math.abs(B))}xy ${Cc < 0 ? "−" : "+"} ${f1(Math.abs(Cc))}y² = 1 is ${kind}. Discriminant B² − 4AC = <b>${f2(disc)}</b> ${sd}.` +
        `<br>turning the axes by θ = ½·atan2(B, A − C) = <b>${dg(th)}</b> removes the xy term: λ₁X² + λ₂Y² = 1 with λ₁ = ${f2(l1)}, λ₂ = ${f2(l2)}, the eigenvalues of [[A, B/2], [B/2, C]], and λ₁λ₂ = AC − B²/4 = ${f2(-disc / 4)}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- conic sections · focus and directrix, polar form, Kepler ----------
  L.register("geo-focusdir", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { e: 0.6, th: 2, run: "still" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    const ell = 2;
    function draw(dt) {
      const r = th => ell / (1 + S.e * Math.cos(th));
      if (S.run === "orbit" && S.e < 1 && !L.reduced?.()) { const rr = r(S.th); S.th = (S.th + 0.0016 * dt * 4 / (rr * rr)) % TAU; }
      show();
      const { k, p } = full(cv), B = sq(p, -1.2, 0, 4.4, 12), e = S.e, d = e > 1e-3 ? ell / e : Infinity;
      grid(k, B, 1, false);
      if (d < B.x1 + 1) { seg(k, B, [d, B.y0], [d, B.y1], alpha(C.muted, 0.9), 1.4, [6, 5]); tag(k, `directrix x = ℓ/e = ${f2(d)}`, B.X(d) - 150, B.top + 14, C.muted, 10); }
      const pts = []; let runs = [];
      for (let i = 0; i <= 720; i++) { const t = TAU * i / 720, den = 1 + e * Math.cos(t); if (den > 0.02) { const rr = ell / den; pts.push([rr * Math.cos(t), rr * Math.sin(t)]); } else if (pts.length) { runs.push(pts.splice(0)); } }
      if (pts.length) runs.push(pts);
      if (runs.length > 1 && e < 1) runs = [runs.flat()];
      runs.forEach(rn => path(k, B, rn, C.data, 2.6));
      const den = 1 + e * Math.cos(S.th), O = [0, 0];
      let txt;
      if (den > 0.02) {
        const rr = ell / den, P = [rr * Math.cos(S.th), rr * Math.sin(S.th)];
        seg(k, B, O, P, C.accent, 2.2); tag(k, `r = ${f2(rr)}`, ...B.P(mul(P, 0.5)), C.accent, 11);
        if (isFinite(d)) { seg(k, B, P, [d, P[1]], C.good, 2.2, [5, 3]); tag(k, f2(d - P[0]), B.X((P[0] + d) / 2), B.Y(P[1]) - 6, C.good, 11); }
        handle(k, B, P); ptLabel(k, B, P, "P", C.ink, 9, -9);
        txt = `r = ℓ/(1 + e cos θ) with ℓ = 2, e = <b>${f2(e)}</b>, θ = ${dg(S.th)}: r = <b>${f2(rr)}</b>` + (isFinite(d) ? `, distance to the directrix <b>${f2(d - P[0])}</b>, ratio r ÷ distance = <b>${f2(rr / (d - P[0]))}</b> = e.` : `: e = 0 is a circle, the directrix has gone off to infinity.`);
      } else txt = `θ = ${dg(S.th)}: here 1 + e cos θ ≤ 0, so no point of this branch lies in that direction. For e ≥ 1 the curve only covers the angles where cos θ > −1/e.`;
      dot(k, ...B.P(O), 6, C.ink); tag(k, "focus", B.X(0) + 8, B.Y(0) + 16, C.ink, 11);
      const kind = e < 1e-3 ? "circle" : e < 1 ? "ellipse" : Math.abs(e - 1) < 1e-3 ? "parabola" : "hyperbola (this branch)";
      out.innerHTML = `${txt}<br>e < 1 closes up into an ellipse, e = 1 is a parabola, e > 1 a hyperbola. Now: <b>${kind}</b>.` + (S.run === "orbit" ? (e < 1 ? " Orbit mode moves P with Kepler's second law: the angle grows like 1/r², fast near the focus, slow far away." : " Orbit mode needs e < 1: an unbound body passes once and leaves.") : "");
    }
    return { el: root, tick(dt = 0) { draw(dt); } };
  });
  // ---------- solid geometry · a small 3D kit ----------
  // view3(B, yaw, pitch) maps (x, y, z), z up, to [screen x, screen y, depth] (larger depth = farther away).
  const view3 = (B, yaw, pitch) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return (x, y, z) => { const xp = x * cy - y * sy, yp = x * sy + y * cy; return [B.X(xp), B.Y(z * cp + yp * sp), yp * cp - z * sp]; };
  };
  const PHI = (1 + Math.sqrt(5)) / 2;
  const cyc = pts => pts.flatMap(([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]]);
  const signs = (pts) => pts.flatMap(p => { let out = [[]]; p.forEach(v => { out = out.flatMap(q => v === 0 ? [[...q, 0]] : [[...q, v], [...q, -v]]); }); return out; });
  const SOLIDS = {
    tetrahedron: { p: 3, q: 3, v: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] },
    cube: { p: 4, q: 3, v: signs([[1, 1, 1]]) },
    octahedron: { p: 3, q: 4, v: cyc(signs([[1, 0, 0]])) },
    dodecahedron: { p: 5, q: 3, v: [...signs([[1, 1, 1]]), ...cyc(signs([[0, 1 / PHI, PHI]]))] },
    icosahedron: { p: 3, q: 5, v: cyc(signs([[0, 1, PHI]])) },
  };
  for (const s of Object.values(SOLIDS)) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    let m = Infinity; s.v.forEach((a, i) => s.v.forEach((b, j) => { if (i < j) m = Math.min(m, d(a, b)); }));
    s.e = []; s.v.forEach((a, i) => s.v.forEach((b, j) => { if (i < j && d(a, b) < m * 1.001) s.e.push([i, j]); }));
    const r = Math.hypot(...s.v[0]); s.v = s.v.map(p => p.map(x => x / r));
    // faces: planes through three vertices with every vertex on one side
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cr3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], seen = new Set(); s.f = [];
    const n = s.v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let l = j + 1; l < n; l++) {
      const nr = cr3(sub3(s.v[j], s.v[i]), sub3(s.v[l], s.v[i])); if (Math.hypot(...nr) < 1e-9) continue;
      const sd = s.v.map(q => dot3(sub3(q, s.v[i]), nr)); if (!(sd.every(x => x < 1e-9) || sd.every(x => x > -1e-9))) continue;
      const on = sd.map((x, t) => (Math.abs(x) < 1e-9 ? t : -1)).filter(t => t >= 0), key = on.join(","); if (seen.has(key)) continue;
      seen.add(key); s.f.push({ on, c: [0, 1, 2].map(t => on.reduce((m, q) => m + s.v[q][t], 0) / on.length) });
    }
  }

  // ---------- solid geometry · the Platonic solids and Euler's formula ----------
  L.register("geo-platonic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { solid: "cube", yaw: 0.5 };
    wire(root, S, {}, () => {});
    function draw(dt) {
      if (!L.reduced?.()) S.yaw += dt * 0.00035;
      const { k, p } = full(cv), B = sq(p, 0, 0, 1.35, 12), P = view3(B, S.yaw, 0.45), s = SOLIDS[S.solid];
      const pts = s.v.map(v => P(...v));
      const vis = s.f.map(f => P(...f.c)[2] < 0);
      const edges = s.e.map(([i, j]) => ({ i, j, front: s.f.some((f, t) => vis[t] && f.on.includes(i) && f.on.includes(j)) })).sort((a, b) => a.front - b.front);
      const vfront = pts.map((_, i) => s.f.some((f, t) => vis[t] && f.on.includes(i)));
      edges.forEach(({ i, j, front }) => { k.strokeStyle = front ? C.data : alpha(C.muted, 0.55); k.lineWidth = front ? 2.6 : 1.3; if (!front) k.setLineDash([4, 4]); k.beginPath(); k.moveTo(pts[i][0], pts[i][1]); k.lineTo(pts[j][0], pts[j][1]); k.stroke(); k.setLineDash([]); });
      pts.forEach((q, i) => dot(k, q[0], q[1], vfront[i] ? 4 : 2.5, vfront[i] ? C.accent : alpha(C.muted, 0.8)));
      const V = s.v.length, E = s.e.length, F = 2 * E / s.p, ang = 180 * (1 - 2 / s.p), defect = 360 - s.q * ang;
      out.innerHTML = `<b>${S.solid}</b>: faces are regular ${s.p}-gons, ${s.q} at each corner · V = <b>${V}</b>, E = <b>${E}</b>, F = 2E/${s.p} = <b>${F}</b>, and V − E + F = <b>${V - E + F}</b>.` +
        `<br>at each corner ${s.q} × ${fmt(ang, 0)}° = ${fmt(s.q * ang, 0)}° < 360°, a defect of ${fmt(defect, 0)}°; over all ${V} corners that's ${fmt(V * defect, 0)}° = 720°, every time (Descartes).`;
    }
    return { el: root, tick(dt = 0) { draw(dt); } };
  });

  // ---------- solid geometry · three pyramids make a cube ----------
  L.register("geo-pyramids", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 0.5 };
    const show = knobs(root, S, 2);
    function draw() {
      show();
      const { k, p } = full(cv), B = sq(p, 0.15, 0.2, 1.5, 12), P = view3(B, -0.6, 0.42);
      const apex = [1, 1, 1], cols = [C.accent, C.data, C.good];
      // the bases are the cube's faces x = 0, y = 0, z = 0; each piece moves out along its base's outward normal
      const bases = [
        [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]],
        [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
        [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]],
      ], normals = [[-1, 0, 0], [0, -1, 0], [0, 0, -1]];
      const faces = [];
      bases.forEach((base, i) => {
        const off = normals[i].map(v => v * S.x * 0.9), sh = q => q.map((v, j) => v + off[j]);
        const quad = base.map(sh), A = sh(apex);
        faces.push({ pts: quad, c: cols[i] });
        quad.forEach((q, j) => faces.push({ pts: [q, quad[(j + 1) % 4], A], c: cols[i] }));
      });
      faces.forEach(f => { const pr = f.pts.map(q => P(...q)); f.pr = pr; f.d = pr.reduce((s, q) => s + q[2], 0) / pr.length; });
      faces.sort((a, b) => b.d - a.d).forEach(f => { k.beginPath(); f.pr.forEach((q, i) => i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1])); k.closePath(); k.fillStyle = alpha(f.c, 0.88); k.fill(); k.strokeStyle = alpha(C.ink, 0.75); k.lineWidth = 1.2; k.stroke(); });
      out.innerHTML = `three pyramids, each with a square face of the unit cube as base and the far corner (1, 1, 1) as apex. They are congruent and fill the cube without overlapping, so each has volume <b>1/3</b> = ⅓ × base × height. Slide them together to check.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- solid geometry · Cavalieri: sheared stacks, and Archimedes' sphere ----------
  L.register("geo-cavalieri", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: root.dataset.mode || "shear", s: 0.8, h: 0.5 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    function draw() {
      show();
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.15 });
      if (S.mode === "shear") {
        const N = 14, R = 1, H = 3;
        [[a, 0, "a straight stack"], [b, S.s, "the same coins, slid sideways"]].forEach(([pp, sh, title]) => {
          const B = sq(pp, 0.6, H / 2, 2.1, 12);
          for (let i = 0; i < N; i++) {
            const y0 = i * H / N, off = sh * (S.mode === "shear" ? Math.sin(1.3 * i / N * Math.PI) * 1.2 : 0);
            poly(k, B, [[-R + off, y0], [R + off, y0], [R + off, y0 + H / N], [-R + off, y0 + H / N]], alpha(i % 2 ? C.data : C.accent, 0.35), alpha(C.ink, 0.6), 1);
          }
          label(k, title, pp.x + 8, pp.y + 16, { size: 11, color: C.muted });
        });
        out.innerHTML = `${N} coins of radius 1 and thickness ${f2(3 / N)}, stacked straight or pushed sideways. At every height both stacks have the same cross-section, a disc of area π, so they have the same volume <b>π × 1² × 3 = ${f2(3 * Math.PI)}</b>. Thinner coins make both into smooth solids: that is Cavalieri's principle, and why an oblique cylinder has volume (base) × (height).`;
      } else {
        const R = 1.5, h = S.h * R, ra = Math.sqrt(R * R - h * h);
        const BA = sq(a, 0, R * 0.45, R * 1.25, 12), BB = sq(b, 0, R * 0.45, R * 1.25, 12);
        // hemisphere (side view) and its slice
        const hemi = []; for (let i = 0; i <= 90; i++) { const t = Math.PI * i / 90; hemi.push([R * Math.cos(t), R * Math.sin(t)]); }
        poly(k, BA, hemi, alpha(C.data, 0.15), C.data, 2.2);
        seg(k, BA, [-ra, h], [ra, h], C.accent, 3.5);
        // cylinder minus cone: apex at the bottom centre, opening up to radius R at height R
        poly(k, BB, [[-R, 0], [R, 0], [R, R], [-R, R]], alpha(C.data, 0.15), C.data, 2.2);
        poly(k, BB, [[0, 0], [R, R], [-R, R]], alpha(C.panel, 1), alpha(C.ink, 0.7), 1.4);
        seg(k, BB, [-R, h], [-h, h], C.accent, 3.5); seg(k, BB, [h, h], [R, h], C.accent, 3.5);
        // top views of the two slices, drawn small below
        const yb = -0.75, sc = 0.32;
        circ(k, BA, [0, yb], ra * sc, C.accent, 1.6, null, alpha(C.accent, 0.35));
        circ(k, BB, [0, yb], R * sc, C.accent, 1.6, null, alpha(C.accent, 0.35)); circ(k, BB, [0, yb], h * sc, C.accent, 1.6, null, C.panel);
        label(k, "hemisphere, radius R", a.x + 8, a.y + 16, { size: 11, color: C.muted });
        label(k, "cylinder minus cone", b.x + 8, b.y + 16, { size: 11, color: C.muted });
        const A1 = Math.PI * (R * R - h * h);
        out.innerHTML = `at height h = ${f2(S.h)}R the hemisphere's slice is a disc of radius √(R² − h²), area <b>π(R² − h²)</b>; the other slice is a ring between radii h and R, area <b>πR² − πh²</b>. Equal at every height (here both ${f2(A1)} for R = 1.5), so equal volumes:` +
          `<br>hemisphere = cylinder − cone = πR³ − ⅓πR³ = <b>⅔πR³</b>, and the whole sphere is <b>⁴⁄₃πR³</b>. Archimedes' argument, made exact by Cavalieri.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- solid geometry · coordinates in space: the box diagonal ----------
  L.register("geo-box3d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 3, b: 2, c: 1.5 };
    const show = knobs(root, S, 1);
    function draw() {
      show();
      const { k, p } = full(cv), { a, b, c } = S, half = Math.max(a, b, c) * 0.85 + 0.4, B = sq(p, a * 0.35, c * 0.35, half, 12), P = view3(B, -0.5, 0.38);
      const V = (x, y, z) => P(x, y, z), ln = (p1, p2, col, lw, dash) => { const [x0, y0] = V(...p1), [x1, y1] = V(...p2); k.strokeStyle = col; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); if (dash) k.setLineDash([]); };
      const corners = []; for (const x of [0, a]) for (const y of [0, b]) for (const z of [0, c]) corners.push([x, y, z]);
      const far = corners.reduce((m, q) => (V(...q)[2] > V(...m)[2] ? q : m), corners[0]), same = (u, v) => u.every((x, t) => x === v[t]);
      corners.forEach((u, i) => corners.forEach((v, j) => { if (i < j && [0, 1, 2].filter(t => u[t] !== v[t]).length === 1) { const hidden = same(u, far) || same(v, far); ln(u, v, hidden ? alpha(C.muted, 0.6) : C.ink, hidden ? 1.1 : 1.6, hidden ? [4, 4] : null); } }));
      ln([0, 0, 0], [a, b, 0], C.good, 2.4, [6, 4]); ln([a, b, 0], [a, b, c], C.accent, 2.4); ln([0, 0, 0], [a, b, c], C.data, 3);
      const O = V(0, 0, 0), T = V(a, b, c); dot(k, O[0], O[1], 5, C.ink); dot(k, T[0], T[1], 5, C.data);
      label(k, "(0, 0, 0)", O[0] - 60, O[1] + 16, { size: 11 }); label(k, `(${f1(a)}, ${f1(b)}, ${f1(c)})`, T[0] + 8, T[1] - 6, { size: 11, color: C.data });
      const d1 = Math.hypot(a, b), d = Math.hypot(a, b, c);
      out.innerHTML = `floor diagonal (green) √(a² + b²) = <b>${f2(d1)}</b>; it and the vertical edge c (orange) make a right angle, so the space diagonal (blue) is √(${f2(d1)}² + ${f1(c)}²) = <b>√(a² + b² + c²) = ${f2(d)}</b>.` +
        `<br>that is the distance formula in 3D: |PQ| = √(Δx² + Δy² + Δz²). The diagonal climbs at ${dg(Math.atan2(c, d1))} above the floor.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ======================= olympiad geometry =======================
  // Points, lines and circles for triangle geometry.
  const lineX = (P1, P2, Q1, Q2) => { const d1 = sub(P2, P1), d2 = sub(Q2, Q1), den = cross(d1, d2); if (Math.abs(den) < 1e-12) return null; const t = cross(sub(Q1, P1), d2) / den; return add(P1, mul(d1, t)); };
  const foot = (P, A, B) => { const d = sub(B, A), t = dotp(sub(P, A), d) / dotp(d, d); return add(A, mul(d, t)); };
  const refl = (P, A, B) => sub(mul(foot(P, A, B), 2), P);
  const circum = (A, B, C) => {
    const a11 = 2 * (B[0] - A[0]), a12 = 2 * (B[1] - A[1]), a21 = 2 * (C[0] - A[0]), a22 = 2 * (C[1] - A[1]);
    const r1 = dotp(B, B) - dotp(A, A), r2 = dotp(C, C) - dotp(A, A), det = a11 * a22 - a12 * a21;
    if (Math.abs(det) < 1e-12) return null;
    const O = [(r1 * a22 - a12 * r2) / det, (a11 * r2 - a21 * r1) / det]; return { O, r: dist(O, A) };
  };
  const wsum = (pts, ws) => { const s = ws.reduce((m, w) => m + w, 0); return pts.reduce((m, p, i) => add(m, mul(p, ws[i] / s)), [0, 0]); };
  const triArea = (A, B, C) => cross(sub(B, A), sub(C, A)) / 2;
  const clipBox = (k, B) => { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); };
  const onCircle = (S, names, O, R) => n => { if (names.includes(n)) { const u = unit(sub(S.pts[n], O)); S.pts[n] = add(O, mul(u, R)); } };

  // ---------- triangle centres: Euler line, nine-point circle, incircle, reflections of H ----------
  L.register("geo-centres", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { show: root.dataset.show || "euler", pts: { A: [-2.4, -1.5], B: [2.9, -1.5], C: [-0.4, 2.3] } };
    wire(root, S, {}, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => ["A", "B", "C"]);
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0.2, 0.3, 3.7, 12);
      const { A, B: Bv, C: Cv } = S.pts, cc = circum(A, Bv, Cv);
      if (!cc || Math.abs(triArea(A, Bv, Cv)) < 0.05) { poly(k, B, [A, Bv, Cv], null, C.ink, 2); [["A", A], ["B", Bv], ["C", Cv]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n); }); out.innerHTML = "The three points are (nearly) on a line: drag them apart."; return; }
      const { O, r: R } = cc, G = wsum([A, Bv, Cv], [1, 1, 1]), H = sub(add(add(A, Bv), Cv), mul(O, 2)), N = mid(O, H);
      const a = dist(Bv, Cv), b = dist(Cv, A), c = dist(A, Bv), s = (a + b + c) / 2, K = Math.abs(triArea(A, Bv, Cv)), I = wsum([A, Bv, Cv], [a, b, c]), rin = K / s;
      const Ma = mid(Bv, Cv), Mb = mid(Cv, A), Mc = mid(A, Bv), Ha = foot(A, Bv, Cv), Hb = foot(Bv, Cv, A), Hc = foot(Cv, A, Bv);
      clipBox(k, B);
      [[A, Bv], [Bv, Cv], [Cv, A]].forEach(([u, v]) => line(k, B, u, v, alpha(C.muted, 0.35), 1, [3, 4]));
      let txt = "";
      if (S.show === "euler") {
        circ(k, B, O, R, alpha(C.muted, 0.7), 1.2);
        [[A, Ma], [Bv, Mb], [Cv, Mc]].forEach(([u, v]) => seg(k, B, u, v, alpha(C.good, 0.6), 1.2));
        [[A, Ha], [Bv, Hb], [Cv, Hc]].forEach(([u, v]) => { seg(k, B, u, v, alpha(C.accent, 0.6), 1.2); seg(k, B, v, H, alpha(C.accent, 0.4), 1, [3, 3]); });
        [[Ma, Bv, Cv], [Mb, Cv, A], [Mc, A, Bv]].forEach(([m, u, v]) => line(k, B, m, add(m, [-(v[1] - u[1]), v[0] - u[0]]), alpha(C.data, 0.35), 1, [5, 4]));
        line(k, B, O, H, C.bad, 2.2);
        txt = `circumcentre O = (${f2(O[0])}, ${f2(O[1])}), centroid G = (${f2(G[0])}, ${f2(G[1])}), orthocentre H = (${f2(H[0])}, ${f2(H[1])}), all on the <b>Euler line</b> (red).` +
          `<br>OG = ${f2(dist(O, G))}, GH = ${f2(dist(G, H))}: GH = <b>${f2(dist(G, H) / Math.max(dist(O, G), 1e-9))}</b> × OG. Blue dashed: perpendicular bisectors; green: medians; orange: altitudes.`;
      } else if (S.show === "nine") {
        circ(k, B, O, R, alpha(C.muted, 0.5), 1);
        circ(k, B, N, R / 2, C.data, 2.4);
        [[A, Ha], [Bv, Hb], [Cv, Hc]].forEach(([u, v]) => seg(k, B, u, H, alpha(C.accent, 0.45), 1.1, [3, 3]));
        line(k, B, O, H, alpha(C.bad, 0.6), 1.2, [6, 4]);
        const nine = [[Ma, C.good], [Mb, C.good], [Mc, C.good], [Ha, C.accent], [Hb, C.accent], [Hc, C.accent], [mid(A, H), C.data], [mid(Bv, H), C.data], [mid(Cv, H), C.data]];
        nine.forEach(([q, col]) => dot(k, ...B.P(q), 4.5, col));
        const ds = nine.map(([q]) => dist(q, N));
        txt = `the <b>nine-point circle</b>: side midpoints (green), feet of the altitudes (orange) and midpoints of AH, BH, CH (blue) all lie on one circle. Its centre N = (${f2(N[0])}, ${f2(N[1])}) is the midpoint of OH, and its radius is R/2 = ${f2(R / 2)}.` +
          `<br>distances from N to the nine points: ${ds.map(f2).join(", ")}.`;
      } else if (S.show === "incircle") {
        circ(k, B, N, R / 2, alpha(C.data, 0.7), 1.4, [5, 4]);
        circ(k, B, I, rin, C.accent, 2.4);
        const ex = [[A, -a, b, c], [Bv, a, -b, c], [Cv, a, b, -c]].map(([, x, y, z]) => wsum([A, Bv, Cv], [x, y, z]));
        const ras = [K / (s - a), K / (s - b), K / (s - c)];
        ex.forEach((J, i) => { circ(k, B, J, ras[i], alpha(C.good, 0.8), 1.4); dot(k, ...B.P(J), 3.5, C.good); });
        [[A, Bv], [Bv, Cv], [Cv, A]].forEach(([u, v]) => dot(k, ...B.P(foot(I, u, v)), 3.5, C.accent));
        txt = `incircle (orange) r = K/s = ${f2(K)}/${f2(s)} = <b>${f2(rin)}</b>; excircles (green) r<sub>a</sub>, r<sub>b</sub>, r<sub>c</sub> = ${ras.map(f2).join(", ")}; circumradius R = abc/(4K) = <b>${f2(R)}</b>.` +
          `<br>Euler: OI² = ${f2(dist(O, I) ** 2)} = R² − 2Rr = ${f2(R * R - 2 * R * rin)}. Feuerbach: the nine-point circle (blue dashed) touches the incircle, NI = ${f2(dist(N, I))} = R/2 − r = ${f2(R / 2 - rin)}.`;
        dot(k, ...B.P(I), 4.5, C.accent); ptLabel(k, B, I, "I", C.accent);
      } else {
        circ(k, B, O, R, C.data, 2.2);
        const rs = [[Bv, Cv], [Cv, A], [A, Bv]].map(([u, v]) => refl(H, u, v));
        rs.forEach(q => { seg(k, B, H, q, alpha(C.accent, 0.6), 1.2, [4, 3]); dot(k, ...B.P(q), 5, C.accent); });
        const ms = [Ma, Mb, Mc].map(m => sub(mul(m, 2), H));
        ms.forEach(q => { seg(k, B, H, q, alpha(C.good, 0.5), 1.1, [2, 3]); dot(k, ...B.P(q), 4.5, C.good); });
        txt = `reflect H in each side (orange) and in each side's midpoint (green): all six images land on the circumcircle. Distances from O: ${[...rs, ...ms].map(q => f2(dist(q, O))).join(", ")}; R = ${f2(R)}.` +
          `<br>the green points are the antipodes of A, B, C, which is another way to see AH = 2·OM<sub>a</sub>.`;
      }
      poly(k, B, [A, Bv, Cv], alpha(C.data, 0.05), C.ink, 2);
      if (S.show !== "incircle") [["O", O, C.data], ["G", G, C.good], ["H", H, C.accent], ...(S.show === "nine" ? [["N", N, C.data]] : [])].forEach(([n, q, col]) => { dot(k, ...B.P(q), 5, col); ptLabel(k, B, q, n, col); });
      k.restore();
      [["A", A], ["B", Bv], ["C", Cv]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, -14, -8); });
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Ceva and Menelaus ----------
  L.register("geo-ceva", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const ds = root.dataset, S = { mode: ds.mode || "ceva", d: +(ds.d || 0.4), e: +(ds.e || 0.55), f: +(ds.f || 0.5), pts: { A: [-0.6, 2.4], B: [-2.8, -1.6], C: [2.9, -1.6], P: [-3.0, 1.4], Q: [2.6, -0.85] } };
    const show = knobs(root, S, 2);
    const concur = () => { const X = (1 - S.d) * (1 - S.e) / (S.d * S.e); S.f = Math.min(0.99, Math.max(0.01, X / (1 + X))); show(); };
    wire(root, S, { concur }, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => (S.mode === "ceva" ? ["A", "B", "C"] : ["A", "B", "C", "P", "Q"]));
    function draw() {
      show();
      const { k, p } = full(cv); B = sq(p, 0, 0.4, 3.6, 12);
      const { A, B: Bv, C: Cv, P, Q } = S.pts;
      clipBox(k, B);
      let txt;
      if (S.mode === "ceva") {
        const D = lerp2(Bv, Cv, S.d), E = lerp2(Cv, A, S.e), F = lerp2(A, Bv, S.f);
        const x = S.d / (1 - S.d), y = S.e / (1 - S.e), z = S.f / (1 - S.f), prod = x * y * z;
        const X1 = lineX(A, D, Bv, E), X2 = lineX(Bv, E, Cv, F), X3 = lineX(Cv, F, A, D);
        poly(k, B, [A, Bv, Cv], alpha(C.data, 0.05), C.ink, 2);
        [[A, D, C.accent], [Bv, E, C.good], [Cv, F, C.data]].forEach(([u, v, col]) => seg(k, B, u, v, col, 2));
        const inner = Math.abs(triArea(X1, X2, X3)) / Math.abs(triArea(A, Bv, Cv));
        if (Math.abs(prod - 1) < 0.01) { dot(k, ...B.P(X1), 6, C.bad); ptLabel(k, B, X1, "concurrent", C.bad, 8, -8); }
        else poly(k, B, [X1, X2, X3], alpha(C.bad, 0.35), C.bad, 1.4);
        [["D", D], ["E", E], ["F", F]].forEach(([n, q]) => { dot(k, ...B.P(q), 4.5, C.ink); ptLabel(k, B, q, n, C.ink, 6, 14); });
        const routh = (x * y * z - 1) ** 2 / ((x * y + y + 1) * (y * z + z + 1) * (z * x + x + 1));
        txt = `(BD/DC)·(CE/EA)·(AF/FB) = ${f2(x)} × ${f2(y)} × ${f2(z)} = <b>${f2(prod)}</b>. ` + (Math.abs(prod - 1) < 0.01 ? `It's 1, so the three cevians <b>meet in one point</b> (Ceva).` : `Not 1, so they don't meet: they cut out the red triangle, ${f2(100 * inner)}% of ABC (Routh's formula gives ${f2(100 * routh)}%). ` + (root.querySelector("[data-act=concur]") ? ` Press "make them meet".` : ""));
      } else {
        [[A, Bv], [Bv, Cv], [Cv, A]].forEach(([u, v]) => line(k, B, u, v, alpha(C.muted, 0.6), 1, [4, 4]));
        poly(k, B, [A, Bv, Cv], alpha(C.data, 0.05), C.ink, 2);
        line(k, B, P, Q, C.accent, 2.2);
        const D = lineX(Bv, Cv, P, Q), E = lineX(Cv, A, P, Q), F = lineX(A, Bv, P, Q);
        if (D && E && F) {
          const sr = (U, X, V) => { const t = dotp(sub(X, U), sub(V, U)) / dotp(sub(V, U), sub(V, U)); return t / (1 - t); };
          const x = sr(Bv, D, Cv), y = sr(Cv, E, A), z = sr(A, F, Bv);
          [["D", D], ["E", E], ["F", F]].forEach(([n, q]) => { dot(k, ...B.P(q), 5, C.accent); ptLabel(k, B, q, n, C.accent, 6, 14); });
          txt = `a line (the transversal, orange) meets the side lines at D, E, F. With signed ratios (negative when the point is outside the side), (BD/DC)·(CE/EA)·(AF/FB) = ${f2(x)} × ${f2(y)} × ${f2(z)} = <b>${f2(x * y * z)}</b>: always −1 (Menelaus). Drag P and Q.`;
        } else txt = "the transversal is parallel to a side: that intersection has gone to infinity.";
        [["P", P], ["Q", Q]].forEach(([n, q]) => { handle(k, B, q, C.accent); ptLabel(k, B, q, n, C.accent); });
      }
      k.restore();
      [["A", A], ["B", Bv], ["C", Cv]].forEach(([n, q]) => { handle(k, B, q); ptLabel(k, B, q, n, C.ink, -14, -8); });
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- cyclic quadrilaterals: Ptolemy, Simson line, Miquel point ----------
  L.register("geo-cyclic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const R = 2.4, on = t => [R * Math.cos(t), R * Math.sin(t)];
    const S = { show: root.dataset.show || "ptolemy", pts: { A: on(2.3), B: on(3.6), C: on(5.3), D: on(0.6), P: on(1.2), E: [0, 0], F: [0, 0], G: [0, 0] } };
    { const { A, B: Bv, C: Cv } = S.pts; S.pts.E = lerp2(Bv, Cv, 0.45); S.pts.F = lerp2(Cv, A, 0.4); S.pts.G = lerp2(A, Bv, 0.55); }
    wire(root, S, {}, () => {});
    let B = null;
    const names = () => (S.show === "ptolemy" ? ["A", "B", "C", "D"] : S.show === "simson" ? ["A", "B", "C", "P"] : ["A", "B", "C", "E", "F", "G"]);
    dragPts(cv, S, () => B, names, n => {
      if (["A", "B", "C"].includes(n) && S.show !== "miquel") onCircle(S, ["A", "B", "C"], [0, 0], R)(n);
      if (n === "P" && Math.abs(Math.hypot(...S.pts.P) - R) < 0.18) onCircle(S, ["P"], [0, 0], R)(n);
      if (n === "D" && Math.abs(Math.hypot(...S.pts.D) - R) < 0.18) onCircle(S, ["D"], [0, 0], R)(n);
    });
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0, 3.4, 12);
      const { A, B: Bv, C: Cv, D, P } = S.pts;
      clipBox(k, B);
      let txt;
      if (S.show === "ptolemy") {
        circ(k, B, [0, 0], R, alpha(C.muted, 0.8), 1.4);
        poly(k, B, [A, Bv, Cv, D], alpha(C.data, 0.08), C.ink, 2);
        seg(k, B, A, Cv, C.accent, 2); seg(k, B, Bv, D, C.accent, 2);
        const lhs = dist(A, Cv) * dist(Bv, D), rhs = dist(A, Bv) * dist(Cv, D) + dist(A, D) * dist(Bv, Cv), off = Math.hypot(...D) - R;
        txt = `diagonals AC·BD = <b>${f2(lhs)}</b> · sides AB·CD + AD·BC = <b>${f2(rhs)}</b>. ` + (Math.abs(lhs - rhs) < 0.01 ? `Equal: ABCD is cyclic (<b>Ptolemy</b>).` : `AC·BD < AB·CD + AD·BC: D is ${f2(Math.abs(off))} ${off > 0 ? "outside" : "inside"} the circle, and equality holds only for cyclic quadrilaterals (Ptolemy's inequality). Drag D back to the circle; it snaps.`);
        ["A", "B", "C", "D"].forEach(n => { handle(k, B, S.pts[n], n === "D" ? C.good : C.accent); ptLabel(k, B, S.pts[n], n, C.ink, 9, -9); });
      } else if (S.show === "simson") {
        circ(k, B, [0, 0], R, alpha(C.muted, 0.8), 1.4);
        [[A, Bv], [Bv, Cv], [Cv, A]].forEach(([u, v]) => line(k, B, u, v, alpha(C.muted, 0.5), 1, [4, 4]));
        poly(k, B, [A, Bv, Cv], alpha(C.data, 0.06), C.ink, 2);
        const fs = [[Bv, Cv], [Cv, A], [A, Bv]].map(([u, v]) => foot(P, u, v));
        fs.forEach(q => { seg(k, B, P, q, alpha(C.accent, 0.7), 1.2, [3, 3]); dot(k, ...B.P(q), 4.5, C.accent); });
        const pa = Math.abs(triArea(...fs)), K = Math.abs(triArea(A, Bv, Cv)), op = Math.hypot(...P);
        if (pa < 1e-3 * K) line(k, B, fs[0], Math.hypot(...sub(fs[1], fs[0])) > 1e-6 ? fs[1] : fs[2], C.good, 2.2);
        else poly(k, B, fs, alpha(C.good, 0.25), C.good, 1.6);
        txt = `the feet of the perpendiculars from P to the three side lines. ` + (pa < 1e-3 * K ? `P is on the circumcircle, so they are <b>collinear</b>: the Simson line (green).` : `P is off the circle, so they form a triangle of area ${f2(pa)}; the formula |R² − OP²|/(4R²)·[ABC] gives ${f2(Math.abs(R * R - op * op) / (4 * R * R) * K)}. Drag P onto the circle; it snaps.`);
        ["A", "B", "C"].forEach(n => { handle(k, B, S.pts[n]); ptLabel(k, B, S.pts[n], n, C.ink, 9, -9); });
        handle(k, B, P, C.good); ptLabel(k, B, P, "P", C.good, 9, -9);
      } else {
        S.pts.E = foot(S.pts.E, Bv, Cv); S.pts.F = foot(S.pts.F, Cv, A); S.pts.G = foot(S.pts.G, A, Bv);
        const { E, F, G } = S.pts, c1 = circum(A, F, G), c2 = circum(Bv, G, E), c3 = circum(Cv, E, F);
        [[A, Bv], [Bv, Cv], [Cv, A]].forEach(([u, v]) => line(k, B, u, v, alpha(C.muted, 0.5), 1, [4, 4]));
        poly(k, B, [A, Bv, Cv], alpha(C.data, 0.06), C.ink, 2);
        [[c1, C.accent], [c2, C.good], [c3, C.data]].forEach(([cc, col]) => cc && circ(k, B, cc.O, cc.r, col, 1.8));
        let M = null;
        if (c1 && c2) { const X = circInt(c1.O, c1.r, c2.O, c2.r); M = X.sort((u, v) => dist(u, G) - dist(v, G))[1] || null; }
        if (M) { dot(k, ...B.P(M), 6, C.bad); ptLabel(k, B, M, "M", C.bad); }
        txt = `points E, F, G on the side lines BC, CA, AB (drag them). The circles AFG, BGE, CEF ` + (M && c3 ? `all pass through <b>M</b>: the Miquel point. Distance from M to the third circle's centre minus its radius: ${f2(Math.abs(dist(M, c3.O) - c3.r))}.` : `are degenerate here.`);
        ["A", "B", "C"].forEach(n => { handle(k, B, S.pts[n]); ptLabel(k, B, S.pts[n], n, C.ink, 9, -9); });
        [["E", E], ["F", F], ["G", G]].forEach(([n, q]) => { handle(k, B, q, C.good); ptLabel(k, B, q, n, C.good, 9, -9); });
      }
      k.restore();
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- power of a point, radical axes, coaxal circles ----------
  L.register("geo-radical", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { show: root.dataset.show || "three", r1: 1.6, r2: 1.2, r3: 1.0, pts: { O1: [-1.8, 0.6], O2: [1.7, 0.9], O3: [0.2, -1.6], P: [3.0, 1.8], Q: [-2.4, -0.6], X: [0.9, 1.3] } };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => (S.show === "three" ? ["O1", "O2", "O3"] : S.show === "power" ? ["O1", "P", "Q"] : ["X"]));
    const pw = (X, O, r) => dotp(sub(X, O), sub(X, O)) - r * r;
    // the radical axis of (O1, r1), (O2, r2): 2(O2 − O1)·X = |O2|² − |O1|² − r2² + r1²
    const axis = (O1, r1, O2, r2) => { const n = mul(sub(O2, O1), 2), c = dotp(O2, O2) - dotp(O1, O1) - r2 * r2 + r1 * r1, P0 = mul(n, c / dotp(n, n)); return [P0, add(P0, [-n[1], n[0]])]; };
    function draw() {
      show();
      const { k, p } = full(cv); B = sq(p, 0, 0.2, 3.8, 12);
      const { O1, O2, O3, P, Q, X } = S.pts;
      clipBox(k, B);
      let txt;
      if (S.show === "three") {
        const cs = [[O1, S.r1, C.accent], [O2, S.r2, C.good], [O3, S.r3, C.data]];
        cs.forEach(([o, r, col]) => { circ(k, B, o, r, col, 2.2); dot(k, ...B.P(o), 3.5, col); });
        const ax = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => axis(cs[i][0], cs[i][1], cs[j][0], cs[j][1]));
        ax.forEach(([u, v]) => line(k, B, u, v, alpha(C.ink, 0.7), 1.4, [6, 4]));
        const Z = lineX(...ax[0], ...ax[1]);
        if (Z && Math.hypot(...Z) > 40) txt = `the centres are nearly collinear, so the three radical axes are nearly parallel. They still meet in one point, but far off the picture, about ${f2(Math.hypot(...Z))} units away; with exactly collinear centres they would be parallel.`;
        else if (Z) {
          const w = pw(Z, O1, S.r1);
          dot(k, ...B.P(Z), 6, C.bad); ptLabel(k, B, Z, "radical centre", C.bad, 8, -8);
          if (w > 0) { circ(k, B, Z, Math.sqrt(w), alpha(C.bad, 0.8), 1.4, [3, 3]); cs.forEach(([o, r]) => { const d = dist(Z, o), t = Math.sqrt(Math.max(0, d * d - r * r)), ang0 = Math.atan2(o[1] - Z[1], o[0] - Z[0]) + Math.asin(Math.min(1, r / d)); seg(k, B, Z, add(Z, [t * Math.cos(ang0), t * Math.sin(ang0)]), alpha(C.bad, 0.8), 1.4); }); }
          txt = `the three radical axes (dashed: where the powers to two circles are equal) <b>meet at one point</b>, the radical centre, whose powers to the circles are ${cs.map(([o, r]) => f2(pw(Z, o, r))).join(", ")}.` + (w > 0 ? ` It's outside all three, so its tangent lengths are equal (√power = ${f2(Math.sqrt(w))}), and the red dotted circle meets all three at right angles.` : ` It's inside the circles (negative power).`);
        } else txt = "the centres are collinear: the radical axes are parallel and meet only at infinity.";
        ["O1", "O2", "O3"].forEach((n, i) => handle(k, B, S.pts[n], cs[i][2]));
      } else if (S.show === "power") {
        const r = S.r1, d = dist(P, O1), w = pw(P, O1, r), u = unit(sub(Q, P));
        circ(k, B, O1, r, C.data, 2.2); dot(k, ...B.P(O1), 3.5, C.data);
        // the line PQ meets the circle at P + t u with t² + 2t u·(P − O) + w = 0
        const bq = dotp(u, sub(P, O1)), disc = bq * bq - w;
        line(k, B, P, Q, alpha(C.accent, 0.8), 1.6);
        let txt1 = "the line PQ misses the circle.";
        if (disc >= 0) { const t1 = -bq - Math.sqrt(disc), t2 = -bq + Math.sqrt(disc), X1 = add(P, mul(u, t1)), X2 = add(P, mul(u, t2)); [X1, X2].forEach(q => dot(k, ...B.P(q), 5, C.accent)); txt1 = `along PQ: PX·PY = ${f2(Math.abs(t1))} × ${f2(Math.abs(t2))} = <b>${f2(Math.abs(t1 * t2))}</b>`; }
        if (w > 0) { const t = Math.sqrt(w), a0 = Math.atan2(O1[1] - P[1], O1[0] - P[0]) + Math.asin(r / d), T = add(P, [t * Math.cos(a0), t * Math.sin(a0)]); seg(k, B, P, T, C.good, 2.2); dot(k, ...B.P(T), 5, C.good); txt1 += `; tangent PT² = ${f2(t)}² = <b>${f2(w)}</b>`; }
        else { const v = [-(O1[1] - P[1]), O1[0] - P[0]], uu = unit(v), h = Math.sqrt(-w); seg(k, B, add(P, mul(uu, h)), add(P, mul(uu, -h)), C.good, 2.2); txt1 += `; the chord through P perpendicular to OP has half-length ${f2(h)}, squared <b>${f2(-w)}</b>`; }
        txt = `${txt1}. All equal |OP|² − r² = ${f2(d * d)} − ${f2(r * r)} = <b>${f2(w)}</b> in size: the <b>power</b> of P (negative inside the circle). Drag P, Q and the centre.`;
        handle(k, B, O1, C.data); handle(k, B, P, C.ink); ptLabel(k, B, P, "P"); handle(k, B, Q, C.accent); ptLabel(k, B, Q, "Q", C.accent);
      } else {
        const U = [-1.5, 0], V = [1.5, 0];
        for (let i = -4; i <= 4; i++) { const cy = i * 0.9, rr = Math.hypot(1.5, cy); circ(k, B, [0, cy], rr, alpha(C.data, 0.35), 1); }
        for (const h of [1.7, 2.1, 2.8, 4.0, 6.0]) for (const sg of [1, -1]) circ(k, B, [sg * h, 0], Math.sqrt(h * h - 2.25), alpha(C.accent, 0.35), 1);
        line(k, B, [0, -1], [0, 1], alpha(C.ink, 0.6), 1.2, [6, 4]);
        const c1 = circum(U, V, X);
        // the Apollonian circle through X: points with XU/XV fixed; centre on the x-axis at h with h² − r² = 2.25
        const h = (dotp(X, X) + 2.25) / (2 * X[0] || 1e-9), ra = Math.sqrt(Math.max(0, h * h - 2.25));
        if (c1) circ(k, B, c1.O, c1.r, C.data, 2.4);
        if (Math.abs(X[0]) > 1e-3) circ(k, B, [h, 0], ra, C.accent, 2.4);
        [U, V].forEach(q => dot(k, ...B.P(q), 5, C.ink));
        const ang = c1 && Math.abs(X[0]) > 1e-3 ? Math.acos(Math.min(1, Math.abs(dotp(unit(sub(X, c1.O)), unit(sub(X, [h, 0])))))) : Math.PI / 2;
        txt = `two coaxal families. Blue: every circle through U and V, with centres on the dashed line and radical axis UV. Orange: the circles of Apollonius {X : XU/XV = k}, with centres on line UV and the dashed line as their radical axis. Through X passes one circle of each family, and they cross at <b>${dg(ang)}</b>: the families are orthogonal. Here XU/XV = ${f2(dist(X, U) / dist(X, V))}.`;
        handle(k, B, X, C.bad); ptLabel(k, B, X, "X", C.bad);
      }
      k.restore();
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- inversion: images of points, lines and circles; Steiner chains ----------
  // image of the circle (c, s) under inversion in (O, r): {O, r} for a circle, {line: [p, q]} if the circle passes through O
  const invCirc = (c, s, O, r) => {
    const d = sub(c, O), q = dotp(d, d) - s * s;
    if (Math.abs(q) < 1e-9) { const u = unit(d), p = add(O, mul(u, r * r / (2 * s))); return { line: [p, add(p, [-u[1], u[0]])] }; }
    return { O: add(O, mul(d, r * r / q)), r: r * r * s / Math.abs(q) };
  };
  // image of the line pq: itself if it passes through O, otherwise a circle through O
  const invLine = (p, q, O, r) => {
    const F = foot(O, p, q), h = dist(O, F);
    if (h < 1e-9) return { line: [p, q] };
    const rr = r * r / (2 * h); return { O: add(O, mul(unit(sub(F, O)), rr)), r: rr };
  };
  const invPt = (P, O, r) => { const d = sub(P, O), q = dotp(d, d); return q < 1e-12 ? null : add(O, mul(d, r * r / q)); };

  L.register("geo-inversion", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { show: root.dataset.show || "map", r: 1.6, s: 0.8, n: 6, t: 0, e: 0.45, pts: { O: [-0.4, 0.1], C: [1.7, 0.9], P: [-2.8, -1.7], Q: [1.2, -2.3], X: [0.7, 0.6] } };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    let B = null;
    dragPts(cv, S, () => B, () => (S.show === "map" ? ["O", "C", "P", "Q", "X"] : []), n => {
      // snap, so the special cases (a line or circle through O) can actually be reached by dragging
      const { O, C: Cc, P, Q } = S.pts, F = foot(O, P, Q), dc = dist(O, Cc);
      if (n === "O" && dist(O, F) < 0.12) S.pts.O = F;
      else if (n === "O" && Math.abs(dc - S.s) < 0.1 && dc > 1e-6) S.pts.O = add(Cc, mul(unit(sub(O, Cc)), S.s));
      else if (n === "C" && Math.abs(dc - S.s) < 0.1 && dc > 1e-6) S.pts.C = add(O, mul(unit(sub(Cc, O)), S.s));
    });
    const drawImg = (k, img, color, lw, dash) => { if (img.line) line(k, B, img.line[0], img.line[1], color, lw, dash); else circ(k, B, img.O, img.r, color, lw, dash); };
    function draw() {
      show(); { const o = root.querySelector('[data-out="n"]'); if (o) o.textContent = Math.round(S.n); }
      const { k, p } = full(cv); B = sq(p, 0, 0, 3.6, 12);
      clipBox(k, B);
      let txt;
      if (S.show === "map") {
        const { O, C: Cc, P, Q, X } = S.pts, r = S.r, s = S.s;
        circ(k, B, O, r, C.ink, 2, null, alpha(C.ink, 0.04));
        // the circle and its image (blue), the line and its image (orange)
        circ(k, B, Cc, s, C.data, 1.6);
        const gi = invCirc(Cc, s, O, r); drawImg(k, gi, C.data, 2.6, [7, 4]);
        line(k, B, P, Q, C.accent, 1.6);
        const li = invLine(P, Q, O, r); drawImg(k, li, C.accent, 2.6, [7, 4]);
        // a point and its inverse
        const Xs = invPt(X, O, r);
        if (Xs) { seg(k, B, O, dist(O, Xs) > dist(O, X) ? Xs : X, alpha(C.good, 0.7), 1.2, [3, 3]); dot(k, ...B.P(Xs), 5, C.good); ptLabel(k, B, Xs, "X*", C.good); }
        const Cs = invPt(Cc, O, r);
        if (Cs && !gi.line) { dot(k, ...B.P(Cs), 3.5, alpha(C.data, 0.7)); }
        k.restore();
        dot(k, ...B.P(O), 4, C.ink); handle(k, B, O, C.ink); ptLabel(k, B, O, "O", C.ink, 9, 14);
        handle(k, B, Cc, C.data); handle(k, B, P, C.accent); handle(k, B, Q, C.accent); handle(k, B, X, C.good); ptLabel(k, B, X, "X", C.good);
        const dX = dist(O, X), orth = Math.abs(dotp(sub(Cc, O), sub(Cc, O)) - r * r - s * s) < 0.08;
        const gtxt = gi.line ? `passes through O, so its image is a <b>line</b>` : orth ? `meets ω at right angles, so it is mapped to <b>itself</b>` : `is mapped to the dashed circle of radius ${f2(gi.r)}; its centre is <b>not</b> the image of the old centre (small blue dot)`;
        const ltxt = li.line ? `passes through O, so it is mapped to <b>itself</b>` : `misses O, so its image is a <b>circle through O</b> (dashed orange)`;
        txt = `inversion in ω (radius ${f1(r)}): OX · OX* = ${f2(dX)} × ${f2(Xs ? dist(O, Xs) : 0)} = <b>${f2(dX * (Xs ? dist(O, Xs) : 0))}</b> = r². The blue circle ${gtxt}. The orange line ${ltxt}. Drag O, X, the blue centre and the two orange points.`;
      } else {
        // Steiner chain: a ring of n equal circles between concentric circles, inverted in a circle centred at K = (k, 0)
        const n = Math.round(S.n), sn = Math.sin(Math.PI / n), a = (1 - sn) / (1 + sn), m = (1 + a) / 2, w = (1 - a) / 2, kk = 1.25 + 3.2 * (1 - S.e), K = [kk, 0];
        const outer = invCirc([0, 0], 1, K, 1), inner = invCirc([0, 0], a, K, 1);
        const sc = 2.9 / outer.r, map = z => mul(sub(z, outer.O), sc);
        circ(k, B, [0, 0], 2.9, C.ink, 2.2, null, alpha(C.data, 0.05));
        const ic = map(inner.O); circ(k, B, ic, inner.r * sc, C.ink, 2.2, null, C.panel);
        const cols = [C.accent, C.good, C.data];
        for (let i = 0; i < n; i++) {
          const th = TAU * (i + S.t) / n, im = invCirc([m * Math.cos(th), m * Math.sin(th)], w, K, 1);
          circ(k, B, map(im.O), im.r * sc, cols[i % (n % 2 ? 3 : 2)], 2, null, alpha(cols[i % (n % 2 ? 3 : 2)], 0.18));
        }
        k.restore();
        txt = `a <b>Steiner chain</b> of ${n} circles, each tangent to both grey circles and to its two neighbours. Slide "rotate": every starting circle closes up into a chain, which is <b>Steiner's porism</b>. The reason: an inversion turns the two grey circles into concentric ones, where the chain is a ring of equal circles that obviously rotates. "Offset" moves the centre of that inversion.`;
      }
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });

  // Barycentric coordinates as signed areas of the three subtriangles.
  L.register("geo-signed-areas", root => {
    const cv = root.querySelector("canvas");
    const horizontal = root.querySelector('[data-position="x"]');
    const vertical = root.querySelector('[data-position="y"]');
    const readout = root.querySelector('[data-role="readout"]');
    const corners = [[-2, -1], [2, -1], [0, 2]];
    const colours = [C.accent, C.data, C.good];
    const total = triArea(...corners);
    function draw() {
      const { k, p } = full(cv);
      const box = sq(p, 0, 0.25, 2.65);
      const point = [horizontal.valueAsNumber, vertical.valueAsNumber];
      const weights = corners.map((_, i) => {
        const b = corners[(i + 1) % 3], c = corners[(i + 2) % 3];
        poly(k, box, [point, b, c], alpha(colours[i], 0.16), colours[i], 1.4);
        return triArea(point, b, c) / total;
      });
      poly(k, box, corners, null, C.ink, 1.8);
      corners.forEach((corner, i) => ptLabel(k, box, corner, ["A", "B", "C"][i], C.ink));
      dot(k, ...box.P(point), 5, C.ink);
      ptLabel(k, box, point, "P", C.ink, -16, -6);
      readout.textContent = "Weights at A, B, C: " + weights.map(f2).join(", ");
    }
    return { el: root, tick: draw };
  });

  // ---------- projective techniques: cross-ratio, poles and polars, Pascal ----------
  // cross-ratio (A, B; C, D) = (CA/CB)/(DA/DB) for four collinear points, with signed lengths
  const crossR = (A, Bp, Cp, D) => { const d = sub(Bp, A), t = X => dotp(sub(X, A), d) / dotp(d, d), a = 0, b = 1, c = t(Cp), e = t(D); return ((c - a) / (c - b)) / ((e - a) / (e - b)); };
  L.register("geo-projective", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const R = 2.2, on = t => [R * Math.cos(t), R * Math.sin(t)];
    const S = { show: root.dataset.show || "cross", pts: {
      A: [-2.6, -2.2], B: [-1.1, -2.2], Cq: [0.4, -2.2], D: [2.5, -2.2], V: [-0.6, 2.5], M1: [-3.2, 0.2], M2: [3.2, -0.9],
      P: [3.0, 1.2], T: [-1.5, -0.3],
      H1: on(2.8), H2: on(5.8), H3: on(0.6), H4: on(1.8), H5: on(5.1), H6: on(3.6) } };
    wire(root, S, {}, () => {});
    let B = null;
    const names = () => (S.show === "cross" ? ["A", "B", "Cq", "D", "V", "M1", "M2"] : S.show === "polar" ? ["P", "T"] : ["H1", "H2", "H3", "H4", "H5", "H6"]);
    dragPts(cv, S, () => B, names, n => {
      if (["A", "B", "Cq", "D"].includes(n)) S.pts[n] = [S.pts[n][0], -2.2];
      if (n[0] === "H" && n.length === 2) onCircle(S, [n], [0, 0], R)(n);
    });
    function draw() {
      const { k, p } = full(cv); B = sq(p, 0, 0, 3.6, 12);
      clipBox(k, B);
      let txt;
      if (S.show === "cross") {
        const { A, B: Bp, Cq, D, V, M1, M2 } = S.pts, ps = [A, Bp, Cq, D], nm = ["A", "B", "C", "D"], cols = [C.accent, C.good, C.data, C.bad];
        line(k, B, A, D, C.ink, 1.6); line(k, B, M1, M2, C.ink, 1.6);
        const im = ps.map(X => lineX(V, X, M1, M2));
        ps.forEach((X, i) => { line(k, B, V, X, alpha(cols[i], 0.55), 1.2); dot(k, ...B.P(X), 5, cols[i]); ptLabel(k, B, X, nm[i], cols[i], -4, 18); if (im[i]) { dot(k, ...B.P(im[i]), 5, cols[i]); ptLabel(k, B, im[i], nm[i] + "′", cols[i], 6, -8); } });
        k.restore();
        handle(k, B, V, C.ink); ptLabel(k, B, V, "V", C.ink); handle(k, B, M1, C.muted); handle(k, B, M2, C.muted);
        ps.forEach((X, i) => handle(k, B, X, cols[i]));
        const c1 = crossR(...ps), c2 = im.every(Boolean) ? crossR(...im) : NaN, harm = Math.abs(c1 + 1) < 0.02;
        txt = `project A, B, C, D from V onto the second line. Lengths and ratios change, but the <b>cross-ratio</b> (A, B; C, D) = (CA/CB)/(DA/DB) does not: ${f2(c1)} before, <b>${isNaN(c2) ? "∞ (a point went to infinity)" : f2(c2)}</b> after.` + (harm ? ` It's −1: the four points are a <b>harmonic</b> range.` : ` Drag D until it reads −1 for a harmonic range.`) + ` Drag V, the points and the grey ends of the second line.`;
      } else if (S.show === "polar") {
        const { P, T } = S.pts, d = Math.hypot(...P);
        circ(k, B, [0, 0], R, C.ink, 2, null, alpha(C.ink, 0.04)); dot(k, ...B.P([0, 0]), 3.5, C.ink);
        if (d < 0.05) { k.restore(); out.innerHTML = "P is at the centre: its polar is the line at infinity. Drag P away."; handle(k, B, P, C.accent); return; }
        const u = mul(P, 1 / d), Ps = mul(u, R * R / d), n = [-u[1], u[0]];
        line(k, B, Ps, add(Ps, n), C.accent, 2.4);
        seg(k, B, [0, 0], d > R * R / d ? P : Ps, alpha(C.muted, 0.8), 1, [3, 3]);
        dot(k, ...B.P(Ps), 4, C.accent); ptLabel(k, B, Ps, "P*", C.accent, 8, 14);
        if (d > R) { const h = Math.sqrt(R * R - (R * R / d) ** 2); [1, -1].forEach(sg => { const Tt = add(Ps, mul(n, sg * h)); seg(k, B, P, Tt, alpha(C.good, 0.9), 1.6); dot(k, ...B.P(Tt), 4.5, C.good); }); }
        // a secant through P and T
        const v = unit(sub(T, P)), bq = dotp(v, P), disc = bq * bq - (d * d - R * R);
        line(k, B, P, T, alpha(C.data, 0.8), 1.4);
        let ctext = "The blue line through P misses the circle; drag T.";
        if (disc > 1e-6) {
          const X = add(P, mul(v, -bq - Math.sqrt(disc))), Y = add(P, mul(v, -bq + Math.sqrt(disc))), Z = lineX(P, T, Ps, add(Ps, n));
          [[X, "X"], [Y, "Y"]].forEach(([q, l]) => { dot(k, ...B.P(q), 5, C.data); ptLabel(k, B, q, l, C.data, -16, -8); });
          if (Z) { dot(k, ...B.P(Z), 5.5, C.bad); ptLabel(k, B, Z, "Z", C.bad); ctext = `The blue line meets the circle at X, Y and the polar at Z, and (X, Y; P, Z) = <b>${f2(crossR(X, Y, P, Z))}</b>: P and Z are <b>harmonic conjugates</b> with respect to X, Y.`; }
          else ctext = "The blue line is parallel to the polar: Z is at infinity, and P is the midpoint of XY.";
        }
        k.restore();
        handle(k, B, P, C.accent); ptLabel(k, B, P, "P", C.accent); handle(k, B, T, C.data); ptLabel(k, B, T, "T", C.data);
        txt = `the <b>polar</b> of P (orange) is the line through the inverse point P* perpendicular to OP. ` + (d > R ? `P is outside, so the polar is the chord joining the two tangent points (green). ` : d < R ? `P is inside, so the polar misses the circle. ` : `P is on the circle, so the polar is the tangent there. `) + ctext;
      } else {
        const { H1, H2, H3, H4, H5, H6 } = S.pts, hs = [H1, H2, H3, H4, H5, H6], nm = ["A", "B", "C", "D", "E", "F"];
        circ(k, B, [0, 0], R, alpha(C.muted, 0.9), 1.4);
        for (let i = 0; i < 6; i++) line(k, B, hs[i], hs[(i + 1) % 6], alpha(C.muted, 0.5), 1, [4, 4]);
        // An inscribed polygon is simple when its labels follow the circle once in either direction.
        const angles = hs.map(([x, y]) => Math.atan2(y, x));
        const descents = angles.filter((angle, i) => angle > angles[(i + 1) % angles.length]).length;
        const inOrder = new Set(angles).size === hs.length && (descents === 1 || descents === hs.length - 1);
        poly(k, B, hs, inOrder ? alpha(C.data, 0.06) : null, C.ink, 1.8);
        const X = lineX(H1, H2, H4, H5), Y = lineX(H2, H3, H5, H6), Z = lineX(H3, H4, H6, H1);
        const pts = [X, Y, Z].filter(Boolean);
        if (pts.length >= 2) line(k, B, pts[0], pts[1], C.bad, 2.4);
        [[X, "AB ∩ DE"], [Y, "BC ∩ EF"], [Z, "CD ∩ FA"]].forEach(([q, l]) => { if (q) { dot(k, ...B.P(q), 5.5, C.bad); ptLabel(k, B, q, l, C.bad); } });
        k.restore();
        hs.forEach((q, i) => { handle(k, B, q, C.accent); ptLabel(k, B, q, nm[i], C.ink, 9, -9); });
        const off = X && Y && Z ? Math.abs(cross(sub(Y, X), sub(Z, X))) / Math.max(1e-9, dist(X, Y)) : NaN;
        txt = `a hexagon ABCDEF inscribed in a circle (its sides may cross). The three intersections of opposite sides, AB ∩ DE, BC ∩ EF and CD ∩ FA, lie on one line, the <b>Pascal line</b> (red): the third point is ${isNaN(off) ? "at infinity here (two opposite sides are parallel)" : `<b>${f2(off)}</b> from the line through the other two`}. Drag the six points round the circle, in any order.`;
      }
      out.innerHTML = txt;
    }
    return { el: root, tick() { draw(); } };
  });
})();
