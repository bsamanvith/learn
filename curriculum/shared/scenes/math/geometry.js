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
})();
