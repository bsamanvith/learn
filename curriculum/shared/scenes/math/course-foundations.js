// Scenes for the course decks C01–C05: vectors, matrices, derivatives, gradients, projection.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, axes, curve, dot, label, knobs, wire, stepTween, tweenTo } = L;
  const deg = r => r * 180 / Math.PI;
  const v2 = (x, y) => `(${fmt(x, 2)}, ${fmt(y, 2)})`;

  // Drag the tips of named vectors held in S (S[name] = [x, y]) on an equal-axes box.
  function tips(cv, S, names, getB, snap = 0.1) {
    L.drag(cv, {
      hit: (x, y) => { const B = getB(); if (!B) return null; let best = null, bd = 20; for (const n of names) { const d = Math.hypot(x - B.X(S[n][0]), y - B.Y(S[n][1])); if (d < bd) { bd = d; best = n; } } return best; },
      move: (n, x, y) => { const B = getB(); let [u, v] = B.inv(x, y); if (snap) { u = Math.round(u / snap) * snap; v = Math.round(v / snap) * snap; } S[n] = [u, v]; S.tween = null; },
    });
  }
  const tipDot = (k, B, p, colr) => dot(k, B.X(p[0]), B.Y(p[1]), 6, C.panel, colr, 2.5);

  // ---------- C01 · linear combinations and span ----------
  L.register("combo", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: [2, 0.6], b: [0.4, 1.6], al: 1.5, be: 1, span: 0, tween: null };
    const show = knobs(root, S, 2); wire(root, S);
    let B = null; tips(cv, S, ["a", "b"], () => B);
    function draw() {
      const { k, W, H } = shape(cv, 0.56, 0.9);
      B = L.squareBox(W, H, 0, 0, 4.2); L.grid(k, B);
      const [a, b] = [S.a, S.b], det = a[0] * b[1] - a[1] * b[0];
      if (S.span) {
        k.lineWidth = 1;
        for (let i = -12; i <= 12; i++) {
          k.strokeStyle = alpha(C.accent, 0.22);
          k.beginPath(); k.moveTo(B.X(i * b[0] - 20 * a[0]), B.Y(i * b[1] - 20 * a[1])); k.lineTo(B.X(i * b[0] + 20 * a[0]), B.Y(i * b[1] + 20 * a[1])); k.stroke();
          k.strokeStyle = alpha(C.data, 0.22);
          k.beginPath(); k.moveTo(B.X(i * a[0] - 20 * b[0]), B.Y(i * a[1] - 20 * b[1])); k.lineTo(B.X(i * a[0] + 20 * b[0]), B.Y(i * a[1] + 20 * b[1])); k.stroke();
        }
      }
      const p = [S.al * a[0], S.al * a[1]], q = [p[0] + S.be * b[0], p[1] + S.be * b[1]];
      L.arrow(k, B.X(0), B.Y(0), B.X(p[0]), B.Y(p[1]), alpha(C.accent, 0.55), 3);
      L.arrow(k, B.X(p[0]), B.Y(p[1]), B.X(q[0]), B.Y(q[1]), alpha(C.data, 0.55), 3);
      L.arrow(k, B.X(0), B.Y(0), B.X(q[0]), B.Y(q[1]), C.ink, 3.2);
      L.arrow(k, B.X(0), B.Y(0), B.X(a[0]), B.Y(a[1]), C.accent, 3); L.arrow(k, B.X(0), B.Y(0), B.X(b[0]), B.Y(b[1]), C.data, 3);
      tipDot(k, B, a, C.accent); tipDot(k, B, b, C.data);
      label(k, "a", B.X(a[0]) + 9, B.Y(a[1]) - 8, { color: C.accent, size: 16, font: C.display });
      label(k, "b", B.X(b[0]) + 9, B.Y(b[1]) - 8, { color: C.data, size: 16, font: C.display });
      label(k, "αa + βb", B.X(q[0]) + 9, B.Y(q[1]) + 4, { color: C.ink, size: 15, font: C.display });
      out.innerHTML = `${fmt(S.al, 2)}·a + ${fmt(S.be, 2)}·b = <b>${v2(q[0], q[1])}</b> · ` + (Math.abs(det) < 0.05 ? "<b>a and b are parallel</b>: their span is only a line" : "a and b point different ways: their span is <b>the whole plane</b>");
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C01 · the dot product, two ways ----------
  L.register("dot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: [2.4, 1.6], b: [3, 0.4] };
    let B = null; tips(cv, S, ["a", "b"], () => B);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.85);
      B = L.squareBox(W, H, 0.8, 0.6, 3.2); L.grid(k, B);
      const [a, b] = [S.a, S.b], d = a[0] * b[0] + a[1] * b[1], na = Math.hypot(...a), nb = Math.hypot(...b);
      const cos = d / (na * nb || 1), th = Math.acos(Math.max(-1, Math.min(1, cos)));
      // the line through b, and the shadow of a on it
      const t = d / (nb * nb || 1), p = [t * b[0], t * b[1]];
      k.strokeStyle = alpha(C.muted, 0.4); k.lineWidth = 1; k.setLineDash([2, 4]);
      k.beginPath(); k.moveTo(B.X(-10 * b[0]), B.Y(-10 * b[1])); k.lineTo(B.X(10 * b[0]), B.Y(10 * b[1])); k.stroke(); k.setLineDash([]);
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(a[0]), B.Y(a[1])); k.lineTo(B.X(p[0]), B.Y(p[1])); k.stroke(); k.setLineDash([]);
      k.strokeStyle = d >= 0 ? C.class1 : C.bad; k.lineWidth = 7; k.globalAlpha = 0.45; k.beginPath(); k.moveTo(B.X(0), B.Y(0)); k.lineTo(B.X(p[0]), B.Y(p[1])); k.stroke(); k.globalAlpha = 1;
      // angle arc
      const a0 = Math.atan2(b[1], b[0]), a1 = Math.atan2(a[1], a[0]);
      let s0 = -a0, s1 = -a1; let diff = s1 - s0; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
      k.strokeStyle = C.muted; k.lineWidth = 1.5; k.beginPath(); k.arc(B.X(0), B.Y(0), 28, s0, s0 + diff, diff < 0); k.stroke();
      label(k, `θ = ${fmt(deg(th), 0)}°`, B.X(0) + 34 * Math.cos(s0 + diff / 2), B.Y(0) + 34 * Math.sin(s0 + diff / 2), { size: 12, color: C.ink, base: "middle" });
      L.arrow(k, B.X(0), B.Y(0), B.X(a[0]), B.Y(a[1]), C.accent, 3); L.arrow(k, B.X(0), B.Y(0), B.X(b[0]), B.Y(b[1]), C.data, 3);
      tipDot(k, B, a, C.accent); tipDot(k, B, b, C.data);
      label(k, "a", B.X(a[0]) + 9, B.Y(a[1]) - 8, { color: C.accent, size: 16, font: C.display });
      label(k, "b", B.X(b[0]) + 9, B.Y(b[1]) - 8, { color: C.data, size: 16, font: C.display });
      const sign = Math.abs(d) < 0.05 ? "≈ 0: <b>perpendicular</b>" : d > 0 ? "&gt; 0: they lean the <b>same</b> way" : "&lt; 0: they lean <b>opposite</b> ways";
      out.innerHTML = `a·b = ${fmt(a[0], 1)}·${fmt(b[0], 1)} + ${fmt(a[1], 1)}·${fmt(b[1], 1)} = <b>${fmt(d, 3)}</b> · ‖a‖‖b‖cos θ = ${fmt(na, 2)}·${fmt(nb, 2)}·${fmt(cos, 3)} = <b>${fmt(na * nb * cos, 3)}</b> · ${sign}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- C01 · projection is the closest point ----------
  L.register("project", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: [1.2, 2.4], b: [2.8, 0.9], t: 0.2, tween: null };
    const show = knobs(root, S, 2);
    const tStar = () => (S.a[0] * S.b[0] + S.a[1] * S.b[1]) / (S.b[0] ** 2 + S.b[1] ** 2);
    root.querySelector('[data-act="drop"]')?.addEventListener("click", () => tweenTo(S, { t: tStar() }));
    let B = null; tips(cv, S, ["a", "b"], () => B);
    function draw() {
      const P = panes(cv, { frac: 0.58, wide: 0.48, narrow: 1.4 }), { k } = P;
      const W = P.a.w, H = P.a.h;
      k.save(); k.translate(P.a.x, P.a.y); k.beginPath(); k.rect(0, 0, P.a.w, P.a.h); k.clip();
      B = L.squareBox(W, H, 0.9, 0.9, 2.6);
      const inv = B.inv; B.inv = (x, y) => inv(x - P.a.x, y - P.a.y);
      L.grid(k, B);
      const [a, b] = [S.a, S.b], p = [S.t * b[0], S.t * b[1]], ts = tStar(), ps = [ts * b[0], ts * b[1]];
      k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1.2; k.beginPath(); k.moveTo(B.X(-10 * b[0]), B.Y(-10 * b[1])); k.lineTo(B.X(10 * b[0]), B.Y(10 * b[1])); k.stroke();
      const dist2 = (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2, best = (a[0] - ps[0]) ** 2 + (a[1] - ps[1]) ** 2;
      const atBest = Math.abs(S.t - ts) < 0.02;
      k.strokeStyle = atBest ? C.class1 : C.bad; k.lineWidth = 2.5; k.setLineDash(atBest ? [] : [5, 4]);
      k.beginPath(); k.moveTo(B.X(a[0]), B.Y(a[1])); k.lineTo(B.X(p[0]), B.Y(p[1])); k.stroke(); k.setLineDash([]);
      if (atBest) { // right-angle mark
        const ub = [b[0] / Math.hypot(...b), b[1] / Math.hypot(...b)], ur = [(a[0] - ps[0]), (a[1] - ps[1])], nr = Math.hypot(...ur) || 1, s = 0.18;
        const c1 = [ps[0] + s * ub[0], ps[1] + s * ub[1]], c2 = [c1[0] + s * ur[0] / nr, c1[1] + s * ur[1] / nr], c3 = [ps[0] + s * ur[0] / nr, ps[1] + s * ur[1] / nr];
        k.strokeStyle = C.class1; k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.X(c1[0]), B.Y(c1[1])); k.lineTo(B.X(c2[0]), B.Y(c2[1])); k.lineTo(B.X(c3[0]), B.Y(c3[1])); k.stroke();
      }
      L.arrow(k, B.X(0), B.Y(0), B.X(b[0]), B.Y(b[1]), C.data, 3); L.arrow(k, B.X(0), B.Y(0), B.X(a[0]), B.Y(a[1]), C.accent, 3);
      dot(k, B.X(p[0]), B.Y(p[1]), 5.5, C.ink);
      tipDot(k, B, a, C.accent); tipDot(k, B, b, C.data);
      label(k, "a", B.X(a[0]) + 9, B.Y(a[1]) - 8, { color: C.accent, size: 16, font: C.display });
      label(k, "b", B.X(b[0]) + 9, B.Y(b[1]) + 14, { color: C.data, size: 16, font: C.display });
      label(k, "t·b", B.X(p[0]) + 8, B.Y(p[1]) + 16, { color: C.ink, size: 14, font: C.display });
      k.restore();
      // distance² as a function of t
      const f = t => (a[0] - t * b[0]) ** 2 + (a[1] - t * b[1]) ** 2;
      const top = Math.max(f(-0.5), f(1.6)) * 1.05;
      const D = boxIn(P.b, -0.5, 1.6, 0, top, 44, 18, 12, 38);
      axes(k, D, { xs: [-0.5, 0, 0.5, 1, 1.5], ys: [0, top / 2, top].map(v => +v.toPrecision(2)), fy: v => fmt(v, 1), fx: v => String(v), xl: "t →", yl: "‖a − t·b‖²" });
      curve(k, D, f, -0.5, 1.6, C.accent, 2.5);
      dot(k, D.X(ts), D.Y(best), 4.5, C.class1);
      dot(k, D.X(S.t), D.Y(dist2), 6.5, C.panel, atBest ? C.class1 : C.bad, 3);
      out.innerHTML = `t = <b>${fmt(S.t, 2)}</b> · squared distance <b>${fmt(dist2, 3)}</b> · smallest at t* = a·b / b·b = <b>${fmt(ts, 3)}</b>, where the gap is <b>perpendicular</b> to b: (a − t*b)·b = <b>${fmt((a[0] - ps[0]) * b[0] + (a[1] - ps[1]) * b[1], 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C02 · a matrix moves the whole plane ----------
  L.register("matrix", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 1, b: 0.6, c: 0.3, d: 1.2, x: [1.5, 1], tween: null };
    const show = knobs(root, S, 2);
    const PRESETS = {
      identity: [1, 0, 0, 1], rotate: [Math.cos(0.6), -Math.sin(0.6), Math.sin(0.6), Math.cos(0.6)], shear: [1, 1, 0, 1],
      stretch: [2, 0, 0, 0.5], reflect: [1, 0, 0, -1], squash: [1, 2, 0.5, 1],
    };
    root.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => { const [a, b, c, d] = PRESETS[btn.dataset.preset]; tweenTo(S, { a, b, c, d }, 900); }));
    let B = null;
    L.drag(cv, {
      hit: (x, y) => B && Math.hypot(x - B.X(S.x[0]), y - B.Y(S.x[1])) < 18 ? "x" : null,
      move: (n, x, y) => { const [u, v] = B.inv(x, y); S.x = [Math.round(u * 10) / 10, Math.round(v * 10) / 10]; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.56, 0.95);
      B = L.squareBox(W, H, 0, 0, 3.6);
      const M = ([u, v]) => [S.a * u + S.b * v, S.c * u + S.d * v];
      // original grid, faint
      k.lineWidth = 1;
      for (let i = -8; i <= 8; i++) { k.strokeStyle = alpha(C.line, 0.55); k.beginPath(); k.moveTo(B.X(i), 0); k.lineTo(B.X(i), H); k.stroke(); k.beginPath(); k.moveTo(0, B.Y(i)); k.lineTo(W, B.Y(i)); k.stroke(); }
      // the grid after the map
      for (let i = -8; i <= 8; i++) {
        for (const [p0, p1, colr] of [[[i, -8], [i, 8], C.accent], [[-8, i], [8, i], C.data]]) {
          const q0 = M(p0), q1 = M(p1);
          k.strokeStyle = alpha(colr, i === 0 ? 0.7 : 0.25); k.lineWidth = i === 0 ? 1.6 : 1;
          k.beginPath(); k.moveTo(B.X(q0[0]), B.Y(q0[1])); k.lineTo(B.X(q1[0]), B.Y(q1[1])); k.stroke();
        }
      }
      const det = S.a * S.d - S.b * S.c;
      const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(M);
      k.fillStyle = alpha(det >= 0 ? C.accent : C.bad, 0.16); k.beginPath(); sq.forEach((p, i) => i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.closePath(); k.fill();
      const e1 = M([1, 0]), e2 = M([0, 1]), x = S.x, y1 = [x[0] * e1[0], x[0] * e1[1]], y = M(x);
      // input x, faint; then Ax = x1·(column 1) + x2·(column 2), tip to tail
      L.arrow(k, B.X(0), B.Y(0), B.X(x[0]), B.Y(x[1]), alpha(C.ink, 0.3), 2);
      dot(k, B.X(x[0]), B.Y(x[1]), 6, C.panel, alpha(C.ink, 0.6), 2);
      label(k, "x", B.X(x[0]) + 9, B.Y(x[1]) - 6, { color: alpha(C.ink, 0.6), size: 15, font: C.display });
      L.arrow(k, B.X(0), B.Y(0), B.X(y1[0]), B.Y(y1[1]), alpha(C.accent, 0.45), 2.5);
      L.arrow(k, B.X(y1[0]), B.Y(y1[1]), B.X(y[0]), B.Y(y[1]), alpha(C.data, 0.45), 2.5);
      L.arrow(k, B.X(0), B.Y(0), B.X(y[0]), B.Y(y[1]), C.ink, 3);
      label(k, "Ax", B.X(y[0]) + 9, B.Y(y[1]) - 6, { color: C.ink, size: 15, font: C.display });
      L.arrow(k, B.X(0), B.Y(0), B.X(e1[0]), B.Y(e1[1]), C.accent, 3.2); L.arrow(k, B.X(0), B.Y(0), B.X(e2[0]), B.Y(e2[1]), C.data, 3.2);
      label(k, "Ae₁", B.X(e1[0]) + 8, B.Y(e1[1]) + 16, { color: C.accent, size: 14, font: C.display });
      label(k, "Ae₂", B.X(e2[0]) + 8, B.Y(e2[1]) - 6, { color: C.data, size: 14, font: C.display });
      out.innerHTML = `A = [[${fmt(S.a, 2)}, ${fmt(S.b, 2)}], [${fmt(S.c, 2)}, ${fmt(S.d, 2)}]] · det A = ad − bc = <b>${fmt(det, 3)}</b> ` +
        (Math.abs(det) < 0.02 ? "(the plane is <b>flattened onto a line</b>: no inverse)" : det < 0 ? "(area scaled by |det|, and the plane is <b>flipped</b>)" : "(every area is multiplied by this)") +
        ` · x = ${v2(...x)} ↦ Ax = <b>${v2(...y)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C03 · from secant to tangent ----------
  const F = x => 0.25 * x ** 3 - x + 1.5, dF = x => 0.75 * x * x - 1;
  L.register("secant", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 0.8, h: 1.6, tween: null };
    const show = knobs(root, S, 3);
    root.querySelector('[data-act="shrink"]')?.addEventListener("click", () => tweenTo(S, { h: 0.001 }, 2600));
    root.querySelector('[data-act="grow"]')?.addEventListener("click", () => tweenTo(S, { h: 1.6 }, 700));
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.85);
      const B = box(-3, 3, -2.5, 5, 40, 14, W - 54, H - 46);
      axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-2, 0, 2, 4], xl: "x →", yl: "f(x)" });
      curve(k, B, F, -3, 3, C.data, 2.5);
      const x0 = S.x, x1 = S.x + S.h, m = (F(x1) - F(x0)) / S.h;
      curve(k, B, x => F(x0) + dF(x0) * (x - x0), -3, 3, alpha(C.ink, 0.45), 1.5, { dash: [5, 5] });
      curve(k, B, x => F(x0) + m * (x - x0), -3, 3, C.accent, 2.5);
      // rise and run
      k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 1.2; k.setLineDash([3, 3]);
      k.beginPath(); k.moveTo(B.X(x0), B.Y(F(x0))); k.lineTo(B.X(x1), B.Y(F(x0))); k.lineTo(B.X(x1), B.Y(F(x1))); k.stroke(); k.setLineDash([]);
      if (S.h > 0.25) { label(k, "h", B.X(x0 + S.h / 2), B.Y(F(x0)) + 16, { align: "center", color: C.accent, size: 14, font: C.display }); label(k, "f(x+h) − f(x)", B.X(x1) + 6, B.Y((F(x0) + F(x1)) / 2), { color: C.accent, size: 12, base: "middle" }); }
      dot(k, B.X(x0), B.Y(F(x0)), 6, C.panel, C.ink, 2.5); dot(k, B.X(x1), B.Y(F(x1)), 5.5, C.accent);
      out.innerHTML = `h = <b>${fmt(S.h, 4)}</b> · secant slope (f(x+h) − f(x))/h = <b>${fmt(m, 5)}</b> · true slope f′(${fmt(x0, 2)}) = <b>${fmt(dF(x0), 5)}</b> · gap <b>${fmt(m - dF(x0), 5)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C03 · zoom in far enough and every smooth curve is a line ----------
  const G = x => Math.sin(2 * x) + 0.3 * x * x, dG = x => 2 * Math.cos(2 * x) + 0.6 * x;
  L.register("zoom", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: 0.6, z: 0, tween: null };
    const show = knobs(root, S, 2);
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.8);
      const zoom = Math.pow(10, S.z), half = 2.5 / zoom, x0 = S.x, y0 = G(x0), ar = (H - 46) / (W - 54);
      const B = box(x0 - half, x0 + half, y0 - half * ar, y0 + half * ar, 40, 14, W - 54, H - 46);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      curve(k, B, x => y0 + dG(x0) * (x - x0), x0 - half, x0 + half, alpha(C.accent, 0.8), 2, { dash: [6, 5] });
      curve(k, B, G, x0 - half, x0 + half, C.data, 3, { n: 400 });
      dot(k, B.X(x0), B.Y(y0), 6, C.panel, C.ink, 2.5);
      label(k, `window width ${fmt(2 * half, 4)}`, B.left + 8, B.top + 16, { size: 12, color: C.ink });
      // the biggest gap between curve and tangent, relative to the window
      let gap = 0; for (let i = 0; i <= 200; i++) { const x = x0 - half + 2 * half * i / 200; gap = Math.max(gap, Math.abs(G(x) - y0 - dG(x0) * (x - x0))); }
      out.innerHTML = `zoom ×<b>${fmt(zoom, zoom < 10 ? 1 : 0)}</b> · largest gap between curve and tangent: <b>${gap.toExponential(2)}</b>, which is <b>${fmt(100 * gap / (2 * half), 3)}%</b> of the window · zoom 10× more and that percentage drops about 10×`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C03 · flat at the bottom: f, f′ and f″ together ----------
  const Hf = x => 0.1 * x ** 4 - 0.8 * x * x + 0.3 * x + 1.6, dH = x => 0.4 * x ** 3 - 1.6 * x + 0.3, ddH = x => 1.2 * x * x - 1.6;
  L.register("critical", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x: -2.4, tween: null };
    const show = knobs(root, S, 2);
    // roots of f′ by bisection on a grid
    const roots = []; for (let i = 0; i < 600; i++) { const a = -3.2 + 6.4 * i / 600, b = a + 6.4 / 600; if (dH(a) * dH(b) <= 0) { let lo = a, hi = b; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; dH(lo) * dH(m) <= 0 ? hi = m : lo = m; } roots.push((lo + hi) / 2); } }
    function draw() {
      const { k, W, H } = shape(cv, 0.62, 1.05);
      const top = box(-3.2, 3.2, -0.6, 4.2, 40, 12, W - 54, H * 0.55 - 30);
      const bot = box(-3.2, 3.2, -4, 4, 40, H * 0.55 + 10, W - 54, H * 0.45 - 40);
      axes(k, top, { ys: [0, 2, 4], yl: "f(x)" });
      axes(k, bot, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-4, 0, 4], xl: "x →", yl: "f′(x), the slope" });
      k.strokeStyle = alpha(C.ink, 0.4); k.lineWidth = 1; k.beginPath(); k.moveTo(bot.left, bot.Y(0)); k.lineTo(bot.left + bot.width, bot.Y(0)); k.stroke();
      curve(k, top, Hf, -3.2, 3.2, C.data, 2.5); curve(k, bot, dH, -3.2, 3.2, C.accent, 2.5);
      for (const r of roots) { dot(k, top.X(r), top.Y(Hf(r)), 5, ddH(r) > 0 ? C.class1 : C.bad); dot(k, bot.X(r), bot.Y(0), 4.5, ddH(r) > 0 ? C.class1 : C.bad); }
      const x = S.x, g = dH(x);
      curve(k, top, t => Hf(x) + g * (t - x), x - 0.9, x + 0.9, Math.abs(g) < 0.08 ? C.class1 : C.ink, 2.5);
      dot(k, top.X(x), top.Y(Hf(x)), 6.5, C.panel, C.ink, 2.5); dot(k, bot.X(x), bot.Y(g), 6, C.panel, C.accent, 2.5);
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(top.X(x), top.Y(Hf(x))); k.lineTo(bot.X(x), bot.Y(g)); k.stroke(); k.setLineDash([]);
      const kind = Math.abs(g) < 0.08 ? (ddH(x) > 0 ? "<b>flat, curving up: a minimum</b>" : "<b>flat, curving down: a maximum</b>") : g < 0 ? "going <b>down</b>: a minimum lies to the right" : "going <b>up</b>: a minimum lies to the left";
      out.innerHTML = `x = <b>${fmt(x, 2)}</b> · f′(x) = <b>${fmt(g, 3)}</b> · f″(x) = <b>${fmt(ddH(x), 3)}</b> · ${kind} · <span class="kt good">●</span> minima, <span class="kt" style="color:var(--bad)">●</span> maxima`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C04 · a stretched bowl: contours, gradient, directional slope ----------
  function bowl(kappa, angle = 0.5, centre = [0.6, 0.3]) {
    const c = Math.cos(angle), s = Math.sin(angle), l1 = 1, l2 = kappa;
    const H = [[l1 * c * c + l2 * s * s, (l1 - l2) * c * s], [(l1 - l2) * c * s, l1 * s * s + l2 * c * c]];
    const J = ([u, v]) => { const a = u - centre[0], b = v - centre[1]; return 0.5 * (H[0][0] * a * a + 2 * H[0][1] * a * b + H[1][1] * b * b); };
    const grad = ([u, v]) => { const a = u - centre[0], b = v - centre[1]; return [H[0][0] * a + H[0][1] * b, H[0][1] * a + H[1][1] * b]; };
    return { H, J, grad, centre, l1, l2 };
  }
  function contours(k, B, f, levels, colr) {
    // marching squares, coarse but smooth enough for ellipses
    const N = 90, xs = i => B.x0 + (B.x1 - B.x0) * i / N, ys = j => B.y0 + (B.y1 - B.y0) * j / N;
    const val = []; for (let i = 0; i <= N; i++) { val.push([]); for (let j = 0; j <= N; j++) val[i].push(f([xs(i), ys(j)])); }
    k.lineWidth = 1;
    levels.forEach((lv, li) => {
      k.strokeStyle = alpha(colr, 0.18 + 0.5 * (1 - li / levels.length)); k.beginPath();
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a = val[i][j], b = val[i + 1][j], c = val[i + 1][j + 1], d = val[i][j + 1];
        const pts = [];
        const e = (p, q, x0, y0, x1, y1) => { if ((p - lv) * (q - lv) < 0) { const t = (lv - p) / (q - p); pts.push([x0 + t * (x1 - x0), y0 + t * (y1 - y0)]); } };
        e(a, b, xs(i), ys(j), xs(i + 1), ys(j)); e(b, c, xs(i + 1), ys(j), xs(i + 1), ys(j + 1)); e(c, d, xs(i + 1), ys(j + 1), xs(i), ys(j + 1)); e(d, a, xs(i), ys(j + 1), xs(i), ys(j));
        if (pts.length >= 2) { k.moveTo(B.X(pts[0][0]), B.Y(pts[0][1])); k.lineTo(B.X(pts[1][0]), B.Y(pts[1][1])); }
        if (pts.length === 4) { k.moveTo(B.X(pts[2][0]), B.Y(pts[2][1])); k.lineTo(B.X(pts[3][0]), B.Y(pts[3][1])); }
      }
      k.stroke();
    });
  }
  L.register("gradient", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: [-1.6, 1.4], phi: 200, tween: null };
    const show = knobs(root, S, 0);
    const Bw = bowl(4);
    root.querySelector('[data-act="steepest"]')?.addEventListener("click", () => { const g = Bw.grad(S.p); tweenTo(S, { phi: ((deg(Math.atan2(g[1], g[0])) % 360) + 360) % 360 }); });
    let B = null; tips(cv, S, ["p"], () => B, 0.02);
    function draw() {
      const P = panes(cv, { frac: 0.6, wide: 0.5, narrow: 1.5 }), { k } = P;
      k.save(); k.translate(P.a.x, P.a.y); k.beginPath(); k.rect(0, 0, P.a.w, P.a.h); k.clip();
      B = L.squareBox(P.a.w, P.a.h, 0, 0.2, 2.6);
      const inv = B.inv; B.inv = (x, y) => inv(x - P.a.x, y - P.a.y);
      contours(k, B, Bw.J, [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 6.4, 8.1, 10], C.data);
      dot(k, B.X(Bw.centre[0]), B.Y(Bw.centre[1]), 4, C.class1);
      const g = Bw.grad(S.p), ng = Math.hypot(...g), sc = 0.55 / Math.max(ng, 0.6);
      const u = [Math.cos(S.phi * Math.PI / 180), Math.sin(S.phi * Math.PI / 180)];
      // tangent to the level set through p
      if (ng > 1e-6) { const t = [-g[1] / ng, g[0] / ng]; k.strokeStyle = alpha(C.ink, 0.45); k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath(); k.moveTo(B.X(S.p[0] - t[0]), B.Y(S.p[1] - t[1])); k.lineTo(B.X(S.p[0] + t[0]), B.Y(S.p[1] + t[1])); k.stroke(); k.setLineDash([]); }
      L.arrow(k, B.X(S.p[0]), B.Y(S.p[1]), B.X(S.p[0] + g[0] * sc), B.Y(S.p[1] + g[1] * sc), C.accent, 3);
      L.arrow(k, B.X(S.p[0]), B.Y(S.p[1]), B.X(S.p[0] - g[0] * sc), B.Y(S.p[1] - g[1] * sc), alpha(C.class1, 0.8), 2.5);
      L.arrow(k, B.X(S.p[0]), B.Y(S.p[1]), B.X(S.p[0] + 0.7 * u[0]), B.Y(S.p[1] + 0.7 * u[1]), C.ink, 2);
      dot(k, B.X(S.p[0]), B.Y(S.p[1]), 6.5, C.panel, C.ink, 2.5);
      label(k, "∇J", B.X(S.p[0] + g[0] * sc) + 6, B.Y(S.p[1] + g[1] * sc) - 6, { color: C.accent, size: 14, font: C.display });
      label(k, "−∇J", B.X(S.p[0] - g[0] * sc) + 6, B.Y(S.p[1] - g[1] * sc) + 14, { color: C.class1, size: 14, font: C.display });
      label(k, "u", B.X(S.p[0] + 0.7 * u[0]) + 6, B.Y(S.p[1] + 0.7 * u[1]) - 6, { color: C.ink, size: 14, font: C.display });
      label(k, "drag the point", 10, P.a.h - 10, { size: 11 });
      k.restore();
      // the slope in direction u, as u turns all the way round
      const Du = phi => g[0] * Math.cos(phi * Math.PI / 180) + g[1] * Math.sin(phi * Math.PI / 180);
      const top = Math.max(ng, 0.5) * 1.15;
      const D = boxIn(P.b, 0, 360, -top, top, 44, 18, 12, 38);
      axes(k, D, { xs: [0, 90, 180, 270, 360], ys: [-top, 0, top].map(v => +v.toPrecision(2)), fx: v => v + "°", fy: v => fmt(v, 1), xl: "direction of u →", yl: "slope along u = ∇J·u" });
      k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1; k.beginPath(); k.moveTo(D.left, D.Y(0)); k.lineTo(D.left + D.width, D.Y(0)); k.stroke();
      curve(k, D, Du, 0, 360, C.accent, 2.5);
      dot(k, D.X(S.phi), D.Y(Du(S.phi)), 6.5, C.panel, C.ink, 2.5);
      out.innerHTML = `‖∇J‖ = <b>${fmt(ng, 3)}</b> · slope along u = ∇J·u = <b>${fmt(Du(S.phi), 3)}</b> · largest (= ‖∇J‖) when u points along ∇J, zero along the dashed contour, most negative along −∇J`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- C04 · gradient descent on a stretched bowl ----------
  L.register("descent", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kappa: 8, eta: 0.9, start: [-2, 1.6], t: 0, tween: null };
    const show = knobs(root, S, 2);
    let B = null, Bw = bowl(S.kappa), path = [], key = "";
    root.querySelector('[data-act="replay"]')?.addEventListener("click", () => { S.t = 0; });
    L.drag(cv, { hit: () => "s", move: (n, x, y) => { if (B) { S.start = B.inv(x, y); S.t = 0; } } });
    function build() {
      Bw = bowl(S.kappa); const lr = S.eta * 2 / Bw.l2; path = [S.start];
      let p = S.start;
      for (let i = 0; i < 80; i++) { const g = Bw.grad(p); p = [p[0] - lr * g[0], p[1] - lr * g[1]]; path.push(p); if (Bw.J(p) < 1e-4 || Bw.J(p) > 1e4) break; }
    }
    function draw() {
      const k2 = `${S.kappa}|${S.eta}|${S.start}`; if (k2 !== key) { key = k2; build(); S.t = Math.min(S.t, 0); }
      const { k, W, H } = shape(cv, 0.5, 0.9);
      B = L.squareBox(W, H, 0, 0.2, 2.6);
      contours(k, B, Bw.J, [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 6.4, 8.1, 10], C.data);
      dot(k, B.X(Bw.centre[0]), B.Y(Bw.centre[1]), 4, C.class1);
      const shown = Math.min(path.length, 1 + Math.floor(S.t / 140));
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      path.slice(0, shown).forEach((p, i) => i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.stroke();
      path.slice(0, shown).forEach((p, i) => dot(k, B.X(p[0]), B.Y(p[1]), i ? 3 : 6, i ? C.accent : C.ink));
      label(k, "drag or click anywhere to start there", 10, H - 10, { size: 11 });
      const last = path[path.length - 1], diverged = Bw.J(last) > 100, conv = Bw.J(last) < 1e-4;
      const lr = S.eta * 2 / Bw.l2;
      out.innerHTML = `curvatures 1 and κ = <b>${fmt(S.kappa, 1)}</b> · step η = ${fmt(S.eta, 2)} × 2/κ = <b>${fmt(lr, 3)}</b> · ` +
        (diverged ? "<b>diverges</b>: the step is too big for the steep direction" : conv ? `reaches the bottom in <b>${path.length - 1}</b> steps` : `after 80 steps still <b>${fmt(Bw.J(last), 4)}</b> above the bottom`);
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); S.t += dt; draw(); } };
  });

  // ---------- C05 · least squares in three dimensions: drop y onto the plane of predictions ----------
  L.register("proj3d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const xs = [1, 2, 3];
    const S = { y1: 1, y2: 3, y3: 2, yaw: -0.9, pitch: 0.45, tween: null };
    const show = knobs(root, S, 2);
    let last = null;
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
    cv.addEventListener("pointermove", e => { if (!last) return; S.yaw += (e.clientX - last[0]) * 0.01; S.pitch = Math.max(-1.2, Math.min(1.4, S.pitch + (e.clientY - last[1]) * 0.01)); last = [e.clientX, e.clientY]; });
    const up = () => { last = null; cv.style.cursor = "grab"; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.style.cursor = "grab";
    const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map(v => v * s), nrm = a => Math.sqrt(dotp(a, a));
    function draw() {
      const { k, W, H } = shape(cv, 0.6, 1);
      const y = [S.y1, S.y2, S.y3], c1 = [1, 1, 1], c2 = xs;
      // Gram–Schmidt basis for the column space, then project
      const u1 = mul(c1, 1 / nrm(c1)), r2 = sub(c2, mul(u1, dotp(c2, u1))), u2 = mul(r2, 1 / nrm(r2));
      const yh = add(mul(u1, dotp(y, u1)), mul(u2, dotp(y, u2))), r = sub(y, yh);
      // fitted line ŷ = b + w x: solve from yh = b·1 + w·x
      const w = (yh[2] - yh[0]) / (xs[2] - xs[0]), b = yh[0] - w * xs[0];
      const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
      const sc = Math.min(W, H) / 7.5, ox = W * 0.42, oy = H * 0.66;
      const P = p => { const x = cy * p[0] - sy * p[1], yy = sy * p[0] + cy * p[1]; return [ox + sc * x, oy - sc * (p[2] * cp - yy * sp)]; };
      const seg = (a, bb, colr, lw = 1, dash = null) => { const A = P(a), Bp = P(bb); k.strokeStyle = colr; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.beginPath(); k.moveTo(...A); k.lineTo(...Bp); k.stroke(); k.setLineDash([]); };
      // axes
      for (const [e, name] of [[[3.6, 0, 0], "ex. 1"], [[0, 3.6, 0], "ex. 2"], [[0, 0, 3.6], "ex. 3"]]) { seg([0, 0, 0], e, alpha(C.muted, 0.6), 1); const q = P(e); label(k, name, q[0] + 4, q[1], { size: 11 }); }
      // the plane: all b·1 + w·x
      const Lp = 3.4, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => add(mul(u1, s * Lp), mul(u2, t * Lp * 0.75)));
      k.fillStyle = alpha(C.data, 0.12); k.beginPath(); corners.forEach((c, i) => { const q = P(c); i ? k.lineTo(...q) : k.moveTo(...q); }); k.closePath(); k.fill();
      for (let i = -4; i <= 4; i++) { seg(add(mul(u1, i * Lp / 4), mul(u2, -Lp * 0.75)), add(mul(u1, i * Lp / 4), mul(u2, Lp * 0.75)), alpha(C.data, 0.18)); seg(add(mul(u1, -Lp), mul(u2, i * Lp * 0.75 / 4)), add(mul(u1, Lp), mul(u2, i * Lp * 0.75 / 4)), alpha(C.data, 0.18)); }
      // the two columns
      const A0 = P([0, 0, 0]);
      for (const [c, name, colr] of [[c1, "1", C.data], [c2, "x", C.class1]]) { const q = P(c); L.arrow(k, ...A0, ...q, colr, 2.2); label(k, name, q[0] + 7, q[1] + 4, { size: 16, color: colr, font: C.display, base: "middle" }); }
      // y, ŷ and the residual
      const Y = P(y), Yh = P(yh);
      L.arrow(k, ...A0, ...Yh, C.ink, 2.5);
      seg(y, yh, C.bad, 2.5, [5, 4]);
      L.arrow(k, ...A0, ...Y, C.accent, 3.2);
      dot(k, ...Y, 5, C.accent); dot(k, ...Yh, 4.5, C.ink);
      { const dx = Y[0] - Yh[0], dy = Y[1] - Yh[1], n = Math.hypot(dx, dy) || 1;
        label(k, "y", Y[0] + 12 * dx / n, Y[1] + 12 * dy / n, { color: C.accent, size: 17, font: C.display, align: "center", base: "middle" });
        label(k, "ŷ", Yh[0] - 12 * dx / n, Yh[1] - 12 * dy / n, { color: C.ink, size: 17, font: C.display, align: "center", base: "middle" }); }
      label(k, "drag to turn the picture", 10, H - 10, { size: 11 });
      const yc = sub(y, mul(c1, (y[0] + y[1] + y[2]) / 3)), yhc = sub(yh, mul(c1, (y[0] + y[1] + y[2]) / 3));
      const cos2 = dotp(yc, yhc) ** 2 / (dotp(yc, yc) * dotp(yhc, yhc) || 1);
      out.innerHTML = `best line ŷ = <b>${fmt(w, 3)}</b>·x ${b < 0 ? "−" : "+"} <b>${fmt(Math.abs(b), 3)}</b> · residual r = y − ŷ = <b>(${r.map(v => fmt(v, 2)).join(", ")})</b> · r·1 = <b>${fmt(dotp(r, c1), 4)}</b>, r·x = <b>${fmt(dotp(r, c2), 4)}</b> (perpendicular to both columns) · ‖y‖² = ${fmt(dotp(y, y), 2)} = ‖ŷ‖² + ‖r‖² = ${fmt(dotp(yh, yh), 2)} + ${fmt(dotp(r, r), 2)} · R² = cos²θ = <b>${fmt(cos2, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
