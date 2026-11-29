// Tour and playground figures for learning theory: implicit bias, loss landscapes, PAC-Bayes and later
// theory chapters. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); if (held !== null) { e.preventDefault(); move(held, x, y); } });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "default"; });
    const stop = () => { if (!start) return; if (held === null && !moved) tap(...start); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  function pbox(x0, x1, y0, y1, l, t, w, h) { const B = box(x0, x1, y0, y1, l, t, w, h); return Object.assign(B, { x0, x1, y0, y1, ix: px => x0 + (px - B.left) / B.width * (x1 - x0), iy: py => y1 - (py - B.top) / B.height * (y1 - y0) }); }
  function squareBox(p, x0, x1, y0, y1, pad = 10) { const s = Math.min(p.w, p.h) - 2 * pad, ox = p.x + (p.w - s) / 2, oy = p.y + (p.h - s) / 2; return pbox(x0, x1, y0, y1, ox, oy, s, s); }
  function frame(k, B, color = C.line, lw = 1) { k.strokeStyle = color; k.lineWidth = lw; k.strokeRect(B.left, B.top, B.width, B.height); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  function arrow(k, x0, y0, x1, y1, color, lw = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = 8;
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - h * Math.cos(a - 0.4), y1 - h * Math.sin(a - 0.4)); k.lineTo(x1 - h * Math.cos(a + 0.4), y1 - h * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  const npdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

  // ---------- Implicit bias tour: which interpolant does gradient descent pick? ----------
  L.register("ib-minnorm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { la: -2, mode: "plain" }; knobs(root, S, 1); wire(root, S, { reset: () => { w0 = [-1, -0.6]; } });
    const x = [1, 0.5], y = 1, xx = x[0] * x[0] + x[1] * x[1];
    let w0 = [-1, -0.6], B = null, cache = { key: "", pts: [] };
    drag(cv, { hit: (px, py) => B && S.mode === "plain" && Math.hypot(B.X(w0[0]) - px, B.Y(w0[1]) - py) < 26 ? 0 : null, move: (_, px, py) => { w0 = [clamp(B.ix(px), -1.4, 1.9), clamp(B.iy(py), -1.4, 1.9)]; } });
    function runPlain() { const r = (x[0] * w0[0] + x[1] * w0[1] - y) / xx; return [w0, [w0[0] - r * x[0], w0[1] - r * x[1]]]; }
    function runDiag(a) {
      const key = a.toFixed(3); if (cache.key === key) return cache.pts;
      let u = [a, a], v = [a, a]; const pts = [[0, 0]]; let last = [0, 0];
      for (let i = 0; i < 400000; i++) {
        const w = [u[0] * u[0] - v[0] * v[0], u[1] * u[1] - v[1] * v[1]], r = x[0] * w[0] + x[1] * w[1] - y;
        if (Math.abs(r) < 1e-6) { pts.push(w); break; }
        const eta = 0.02 / Math.max(1e-9, Math.max(u[0] * u[0] + v[0] * v[0], u[1] * u[1] + v[1] * v[1], 0.05));
        for (let j = 0; j < 2; j++) { const g = x[j] * r; u[j] -= eta * 2 * u[j] * g; v[j] += eta * 2 * v[j] * g; }
        if (Math.hypot(w[0] - last[0], w[1] - last[1]) > 0.01) { pts.push(w); last = w; }
      }
      cache = { key, pts }; return pts;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.5);
      const s = Math.min(nr ? W - 20 : W * 0.56, H - 20); B = pbox(-1.5, 2, -1.5, 2, 10, 10, s, s);
      clip(k, B, () => {
        k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(0), B.top); k.lineTo(B.X(0), B.top + B.height); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
        // L1 and L2 balls touching the line
        const r2 = y / Math.sqrt(xx); k.strokeStyle = alpha(C.data, 0.6); k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath(); k.arc(B.X(0), B.Y(0), r2 / 3.5 * B.width, 0, 2 * Math.PI); k.stroke();
        k.strokeStyle = alpha(C.accent, 0.6); k.beginPath(); [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b], i) => i ? k.lineTo(B.X(a), B.Y(b)) : k.moveTo(B.X(a), B.Y(b))); k.closePath(); k.stroke(); k.setLineDash([]);
        // the interpolating line x . w = y
        k.strokeStyle = C.ink; k.lineWidth = 2.2; k.beginPath(); k.moveTo(B.X(-1.5), B.Y((y - x[0] * -1.5) / x[1])); k.lineTo(B.X(2), B.Y((y - x[0] * 2) / x[1])); k.stroke();
      });
      frame(k, B);
      label(k, "w₁", B.left + B.width - 16, B.Y(0) - 6, { size: 12 }); label(k, "w₂", B.X(0) + 6, B.top + 14, { size: 12 });
      label(k, "all interpolants: w₁ + 0.5 w₂ = 1", B.X(-1.45), B.Y(-1.4), { size: 11.5, color: C.ink });
      const l2 = [x[0] * y / xx, x[1] * y / xx], l1 = [1, 0];
      let pts, end;
      if (S.mode === "plain") { pts = runPlain(); end = pts[1]; arrow(k, B.X(pts[0][0]), B.Y(pts[0][1]), B.X(end[0]), B.Y(end[1]), C.data, 2.4); dot(k, B.X(w0[0]), B.Y(w0[1]), 8, C.data, C.panel, 2); label(k, "start w₀ (drag)", B.X(w0[0]) + 12, B.Y(w0[1]) - 8, { size: 11, color: C.ink }); }
      else { pts = runDiag(Math.pow(10, S.la)); end = pts[pts.length - 1]; path(k, B, pts, C.accent, 2.6); dot(k, B.X(0), B.Y(0), 5, C.accent, null); }
      dot(k, B.X(l2[0]), B.Y(l2[1]), 5, null, C.data, 2); dot(k, B.X(l1[0]), B.Y(l1[1]), 5, null, C.accent, 2);
      dot(k, B.X(end[0]), B.Y(end[1]), 6, C.ink, C.panel, 1.5);
      // side legend
      const lx = nr ? 14 : B.left + B.width + 24, ly = nr ? B.top + B.height + 22 : 30;
      const lines = S.mode === "plain"
        ? [["Gradient descent on w moves only along x = (1, 0.5),", C.ink], ["so it lands on the interpolant closest to w₀.", C.ink], ["Drag w₀ onto the origin: it lands on the", C.ink], ["minimum-L2 point (blue ring).", C.data]]
        : [["w = u⊙u − v⊙v, started at u = v = α.", C.ink], ["Large α: the minimum-L2 point (blue ring).", C.data], ["Small α: the minimum-L1 point (orange ring),", C.accent], ["which is sparse: w₂ = 0.", C.accent]];
      if (!nr || H > B.height + 80) lines.forEach(([t, c], i) => label(k, t, lx, ly + i * 18, { size: 11.5, color: c }));
      out.innerHTML = `end point w = (${fmt(end[0], 3)}, ${fmt(end[1], 3)}) · ‖w‖₂ = <b>${fmt(Math.hypot(end[0], end[1]), 3)}</b> · ‖w‖₁ = <b>${fmt(Math.abs(end[0]) + Math.abs(end[1]), 3)}</b> · minimum ‖w‖₂ = ${fmt(Math.hypot(...l2), 3)}, minimum ‖w‖₁ = 1.000` + (S.mode === "diag" ? ` · α = ${fmt(Math.pow(10, S.la), 4)}` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Implicit bias playground: logistic regression converges to the max-margin direction ----------
  L.register("margin-direction", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { speed: 1 }; knobs(root, S, 1);
    let R = rng(7), P = [], w = [0, 0], t = 0, hist = [], B = null, svm = null;
    function sample() {
      P = []; const ws = [Math.cos(0.5), Math.sin(0.5)];
      while (P.length < 14) { const p = [R() * 2 - 1, R() * 2 - 1], s = p[0] * ws[0] + p[1] * ws[1]; if (Math.abs(s) < 0.12) continue; P.push({ x: p, y: s > 0 ? 1 : -1 }); }
      restart();
    }
    function restart() { w = [0, 0]; t = 0; hist = []; svm = solveSvm(); }
    function solveSvm() {
      let best = -Infinity, ba = 0;
      for (let pass = 0, lo = 0, hi = 2 * Math.PI, n = 720; pass < 3; pass++) {
        for (let i = 0; i <= n; i++) { const a = lo + (hi - lo) * i / n, m = Math.min(...P.map(q => q.y * (q.x[0] * Math.cos(a) + q.x[1] * Math.sin(a)))); if (m > best) { best = m; ba = a; } }
        const h = (hi - lo) / n * 2; lo = ba - h; hi = ba + h; n = 200;
      }
      return { a: ba, m: best };
    }
    function step() {
      let g0 = 0, g1 = 0;
      for (const q of P) { const m = q.y * (w[0] * q.x[0] + w[1] * q.x[1]), c = q.y / (1 + Math.exp(m)); g0 -= c * q.x[0]; g1 -= c * q.x[1]; }
      w[0] -= 2 * g0 / P.length; w[1] -= 2 * g1 / P.length; t++;
    }
    const angle = () => { const a = Math.atan2(w[1], w[0]); let d = Math.abs(a - svm.a) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; return d * 180 / Math.PI; };
    drag(cv, { hit: (px, py) => { if (!B) return null; let bi = null, bd = 24; P.forEach((q, i) => { const d = Math.hypot(B.X(q.x[0]) - px, B.Y(q.x[1]) - py); if (d < bd) { bd = d; bi = i; } }); return bi; }, move: (i, px, py) => { P[i].x = [clamp(B.ix(px), -1.1, 1.1), clamp(B.iy(py), -1.1, 1.1)]; restart(); } });
    wire(root, S, { restart, fresh: () => { R = rng(Math.floor(Math.random() * 1e6)); sample(); } });
    sample();
    function draw() {
      const target = Math.min(2e6, Math.max(t + 1, Math.ceil(t * (1 + 0.03 * S.speed)))); let n = 0;
      while (t < target && n < 4000) { step(); n++; }
      if (t > 1 && (hist.length === 0 || Math.log10(t) - hist[hist.length - 1][0] > 0.02)) hist.push([Math.log10(t), angle()]);
      const nr = narrowOf(cv), Pn = panes(cv, { frac: 0.48, wide: 0.44, narrow: 1.7 }), k = Pn.k;
      B = squareBox(Pn.a, -1.2, 1.2, -1.2, 1.2, 8);
      const sep = svm.m > 0, nw = Math.hypot(...w) || 1, ud = [w[0] / nw, w[1] / nw], us = [Math.cos(svm.a), Math.sin(svm.a)];
      clip(k, B, () => {
        if (sep) { k.fillStyle = alpha(C.ink, 0.06); k.beginPath(); const tt = [-us[1], us[0]], m = svm.m; [[-3, m], [3, m], [3, -m], [-3, -m]].forEach(([a, b], i) => { const X = a * tt[0] + b * us[0], Y = a * tt[1] + b * us[1]; i ? k.lineTo(B.X(X), B.Y(Y)) : k.moveTo(B.X(X), B.Y(Y)); }); k.closePath(); k.fill(); }
        const line = (u, col, lw, dash) => { k.strokeStyle = col; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(B.X(-3 * u[1]), B.Y(3 * u[0])); k.lineTo(B.X(3 * u[1]), B.Y(-3 * u[0])); k.stroke(); k.setLineDash([]); };
        if (sep) line(us, C.muted, 1.6, [6, 4]);
        if (t > 0) line(ud, C.accent, 2.4);
      });
      frame(k, B);
      P.forEach(q => { const onM = sep && Math.abs(q.y * (q.x[0] * us[0] + q.x[1] * us[1]) - svm.m) < 1e-3; dot(k, B.X(q.x[0]), B.Y(q.x[1]), onM ? 8 : 6.5, q.y > 0 ? C.accent : C.data, onM ? C.ink : C.panel, onM ? 2 : 1.5); });
      label(k, nr ? "orange: GD · dashed: SVM" : "orange: GD direction · dashed: SVM · ringed: support vectors", B.left + 4, B.top + 14, { size: 11, color: C.ink });
      const amax = Math.max(0, ...hist.map(h => h[1])), ytop = [1, 2, 5, 10, 20, 45, 90, 180].find(v => v >= amax) || 180;
      const Q = Pn.b, A = pbox(0, 6.4, 0, ytop, Q.x + 44, Q.y + 26, Q.w - 54, Q.h - 62);
      axes(k, A, { xs: [0, 1, 2, 3, 4, 5, 6], ys: [0, ytop / 4, ytop / 2, 3 * ytop / 4, ytop], fy: v => fmt(v, ytop < 4 ? 2 : 1), fx: v => v ? `10${"⁰¹²³⁴⁵⁶"[v]}` : "1", grid: true });
      label(k, nr ? "angle to SVM direction (°)" : "angle between GD direction and SVM direction (degrees)", A.left, A.top - 10, { size: 11, color: C.ink });
      label(k, "step t (log scale)", A.left + A.width, A.top + A.height + 30, { align: "right", size: 11 });
      if (sep) path(k, A, hist, C.accent, 2.2);
      const marg = P.length ? Math.min(...P.map(q => q.y * (q.x[0] * ud[0] + q.x[1] * ud[1]))) : 0;
      out.innerHTML = sep
        ? `t = ${t.toLocaleString()} · ‖w‖ = <b>${fmt(Math.hypot(...w), 2)}</b> (grows like log t) · angle to SVM <b>${fmt(angle(), 3)}°</b> · margin of w/‖w‖ <b>${fmt(marg, 4)}</b> vs maximum ${fmt(svm.m, 4)}`
        : `t = ${t.toLocaleString()} · <b>not separable through the origin</b>: the logistic loss now has a finite minimiser, ‖w‖ = ${fmt(Math.hypot(...w), 2)} stops growing, and there is no margin to maximise`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Loss landscapes tour: two minima joined by a curved valley ----------
  L.register("mode-path", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = {}; wire(root, S, { straight: () => { c = [0, 0]; }, best: () => { c = [0, 2.2]; } });
    const R0 = 1.2045, cy = -0.1045, A = [-1.2, 0], Bm = [1.2, 0];
    const f = (x, y) => { const r = Math.hypot(x, y - cy), th = Math.atan2(y - cy, x); return 3 * (r - R0) ** 2 + 0.05 * (Math.sin(th) - Math.sin(Math.atan2(-cy, 1.2))) ** 2 * 2 + 1.5 * Math.exp(-(x * x + (y + 1.3) ** 2) / 0.3); };
    let c = [0, 1.2], B = null, img = null;
    drag(cv, { hit: (px, py) => B && Math.hypot(B.X(c[0]) - px, B.Y(c[1]) - py) < 26 ? 0 : null, move: (_, px, py) => { c = [clamp(B.ix(px), -2, 2), clamp(B.iy(py), -1.9, 2.4)]; } });
    const bez = (t, q) => [(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * q[0] + t * t * Bm[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * q[1] + t * t * Bm[1]];
    function heat(k) {
      const key = `${B.width}x${B.height}:${C.ink}`; if (img && img.key === key) { k.drawImage(img.cv, B.left, B.top); return; }
      const oc = document.createElement("canvas"), dpr = window.devicePixelRatio || 1; oc.width = Math.round(B.width * dpr); oc.height = Math.round(B.height * dpr);
      const o = oc.getContext("2d"), n = 2; o.scale(dpr, dpr);
      for (let px = 0; px < B.width; px += n) for (let py = 0; py < B.height; py += n) {
        const v = f(B.ix(B.left + px), B.iy(B.top + py)), u = Math.min(1, Math.log1p(4 * v) / Math.log1p(8));
        o.fillStyle = alpha(u < 0.5 ? C.data : C.accent, u < 0.5 ? 0.42 * (1 - 2 * u) + 0.03 : 0.5 * (2 * u - 1) + 0.03); o.fillRect(px, py, n, n);
      }
      img = { key, cv: oc }; k.drawImage(oc, B.left, B.top, B.width, B.height);
    }
    function draw() {
      const nr = narrowOf(cv), Pn = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.6 }), k = Pn.k;
      B = squareBox(Pn.a, -2, 2, -1.9, 2.1, 6);
      heat(k); frame(k, B);
      const T = Array.from({ length: 101 }, (_, i) => i / 100), sl = T.map(t => [A[0] + t * (Bm[0] - A[0]), 0]), cu = T.map(t => bez(t, c));
      path(k, B, sl, C.ink, 2, [6, 4]); path(k, B, cu, C.accent, 2.6);
      k.strokeStyle = alpha(C.ink, 0.4); k.lineWidth = 1; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(A[0]), B.Y(A[1])); k.lineTo(B.X(c[0]), B.Y(c[1])); k.lineTo(B.X(Bm[0]), B.Y(Bm[1])); k.stroke(); k.setLineDash([]);
      dot(k, B.X(A[0]), B.Y(A[1]), 7, C.ink, C.panel, 2); dot(k, B.X(Bm[0]), B.Y(Bm[1]), 7, C.ink, C.panel, 2);
      label(k, "A", B.X(A[0]) - 4, B.Y(A[1]) + 22, { size: 13, color: C.ink }); label(k, "B", B.X(Bm[0]) - 4, B.Y(Bm[1]) + 22, { size: 13, color: C.ink });
      dot(k, B.X(c[0]), B.Y(c[1]), 8, C.accent, C.panel, 2); label(k, "control point (drag)", B.X(c[0]) + 12, B.Y(c[1]) + 4, { size: 11, color: C.ink });
      const Q = Pn.b, G = pbox(0, 1, 0, 4, Q.x + 40, Q.y + 26, Q.w - 50, Q.h - 62);
      axes(k, G, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 1, 2, 3, 4], grid: true });
      const ls = T.map((t, i) => [t, f(...sl[i])]), lc = T.map((t, i) => [t, f(...cu[i])]);
      path(k, G, ls.map(([a, b]) => [a, Math.min(b, 4)]), C.ink, 2, [6, 4]); path(k, G, lc.map(([a, b]) => [a, Math.min(b, 4)]), C.accent, 2.6);
      label(k, "loss along the path", G.left, G.top - 10, { size: 11.5, color: C.ink });
      label(k, "t (A at 0, B at 1)", G.left + G.width, G.top + G.height + 30, { align: "right", size: 11 });
      const ms = Math.max(...ls.map(p => p[1])), mc = Math.max(...lc.map(p => p[1]));
      out.innerHTML = `highest loss on the straight line (dashed) <b>${fmt(ms, 3)}</b> · on the curve (orange) <b>${fmt(mc, 3)}</b> · both minima have loss ${fmt(f(...A), 3)}` + (mc < 0.2 ? " · <b>connected at low loss</b>" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Loss landscapes playground: GD on (ab - 1)^2 / 2 and the edge of stability ----------
  L.register("edge-of-stability", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: 0.3 }; const show = knobs(root, S, 2);
    let st = [3, 0.15], cur, t, hist, pts, B = null, lastEta = null;
    const lmax = (a, b) => (a * a + b * b) / 2 + Math.sqrt(((a * a - b * b) / 2) ** 2 + (2 * a * b - 1) ** 2);
    const loss = (a, b) => 0.5 * (a * b - 1) ** 2;
    function restart() { cur = [...st]; t = 0; hist = [[0, lmax(...cur), loss(...cur)]]; pts = [[...cur]]; lastEta = S.eta; }
    restart();
    drag(cv, { hit: (px, py) => B && Math.hypot(B.X(st[0]) - px, B.Y(st[1]) - py) < 26 ? 0 : null, move: (_, px, py) => { st = [clamp(B.ix(px), -0.4, 3.9), clamp(B.iy(py), -0.4, 3.9)]; restart(); } });
    wire(root, S, { restart, flat: () => { S.eta = 0.6; show(); restart(); }, small: () => { S.eta = 0.05; show(); restart(); } });
    function draw() {
      if (S.eta !== lastEta) restart();
      for (let i = 0; i < 3 && t < 400; i++) {
        const [a, b] = cur, r = a * b - 1; if (!isFinite(r) || Math.abs(a) > 1e3) break;
        cur = [a - S.eta * r * b, b - S.eta * r * a]; t++; pts.push([...cur]); hist.push([t, lmax(...cur), loss(...cur)]);
      }
      const nr = narrowOf(cv), Pn = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.7 }), k = Pn.k;
      B = squareBox(Pn.a, -0.5, 4, -0.5, 4, 6);
      clip(k, B, () => {
        k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(0), B.top); k.lineTo(B.X(0), B.top + B.height); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
        // the hyperbola of minima, coloured by sharpness a^2 + b^2; the stable part (sharpness < 2/eta) is thick
        for (let i = 0; i < 300; i++) {
          const a0 = 0.22 + i * 0.013, a1 = a0 + 0.013, s0 = a0 * a0 + 1 / (a0 * a0), stable = s0 < 2 / S.eta;
          k.strokeStyle = stable ? C.data : alpha(C.accent, 0.55); k.lineWidth = stable ? 5 : 2;
          k.beginPath(); k.moveTo(B.X(a0), B.Y(1 / a0)); k.lineTo(B.X(a1), B.Y(1 / a1)); k.stroke();
        }
        path(k, B, pts.filter(p => Math.abs(p[0]) < 50 && Math.abs(p[1]) < 50), C.ink, 1.4);
        pts.forEach((p, i) => { if (i % 2 === 0 && Math.abs(p[0]) < 50) dot(k, B.X(p[0]), B.Y(p[1]), 2, C.ink, null); });
      });
      frame(k, B);
      dot(k, B.X(st[0]), B.Y(st[1]), 8, C.accent, C.panel, 2);
      if (isFinite(cur[0]) && Math.abs(cur[0]) < 50) dot(k, B.X(cur[0]), B.Y(cur[1]), 6, C.ink, C.panel, 1.5);
      label(k, nr ? "minima ab = 1 (thick: stable)" : "minima ab = 1 · thick blue: sharpness below 2/η", B.left + 6, B.top + 16, { size: 11, color: C.ink });
      label(k, "a", B.left + B.width - 12, B.Y(0) - 6, { size: 12 }); label(k, "b", B.X(0) + 6, B.top + 44, { size: 12 });
      const Q = Pn.b, smax = Math.max(4, Math.min(30, Math.max(2.4 / S.eta, ...hist.map(h => isFinite(h[1]) ? h[1] * 1.1 : 0)))), G = pbox(0, 400, 0, smax, Q.x + 40, Q.y + 26, Q.w - 50, Q.h - 62);
      axes(k, G, { xs: [0, 100, 200, 300, 400], ys: [0, smax / 2, smax].map(v => +v.toFixed(1)), grid: true });
      k.strokeStyle = C.accent; k.setLineDash([6, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(G.left, G.Y(Math.min(2 / S.eta, smax))); k.lineTo(G.left + G.width, G.Y(Math.min(2 / S.eta, smax))); k.stroke(); k.setLineDash([]);
      label(k, `2/η = ${fmt(2 / S.eta, 2)}`, G.left + G.width - 4, G.Y(Math.min(2 / S.eta, smax)) - 6, { align: "right", size: 11, color: C.accent });
      path(k, G, hist.filter(h => isFinite(h[1])).map(h => [h[0], Math.min(h[1], smax)]), C.data, 2.2);
      label(k, "sharpness λmax of the Hessian at the iterate", G.left, G.top - 10, { size: 11, color: C.ink });
      label(k, "step", G.left + G.width, G.top + G.height + 30, { align: "right", size: 11 });
      const [a, b] = cur, ok = isFinite(a) && Math.abs(a) < 1e3;
      out.innerHTML = ok
        ? `step ${t} · (a, b) = (${fmt(a, 3)}, ${fmt(b, 3)}) · loss ${fmt(loss(a, b), 5)} · sharpness <b>${fmt(lmax(a, b), 3)}</b> vs 2/η = ${fmt(2 / S.eta, 2)} · flattest minimum (a = b = 1) has sharpness 2`
        : `step ${t} · <b>diverged</b>: 2/η = ${fmt(2 / S.eta, 2)} leaves no reachable stable minimum from this start`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- PAC-Bayes helpers ----------
  function Phi(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2); return x >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
  function klb(q, p) { q = clamp(q, 1e-12, 1 - 1e-12); p = clamp(p, 1e-12, 1 - 1e-12); return q * Math.log(q / p) + (1 - q) * Math.log((1 - q) / (1 - p)); }
  function klInv(q, c) { let lo = q, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (klb(q, m) > c) hi = m; else lo = m; } return lo; }
  function bars(k, x, y, w, items, max) {
    // horizontal labelled bars: items = [[label, value, colour]]
    items.forEach(([t, v, col], i) => { const yy = y + i * 30; label(k, t, x, yy + 12, { size: 11.5, color: C.ink }); k.fillStyle = alpha(C.ink, 0.07); k.fillRect(x, yy + 17, w, 9); k.fillStyle = col; k.fillRect(x, yy + 17, w * clamp(v / max, 0, 1), 9); label(k, fmt(v, 3), x + w, yy + 12, { align: "right", size: 11.5, color: C.ink }); });
  }

  // ---------- PAC-Bayes tour: Occam versus Gibbs posteriors on a finite class ----------
  L.register("occam-gibbs", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 2 }; knobs(root, S, 1);
    const R = rng(3), n = 200, K = 101, xs = [], ys = [];
    for (let i = 0; i < n; i++) { const x = R(); let y = x > 0.37 ? 1 : -1; if (R() < 0.1) y = -y; xs.push(x); ys.push(y); }
    const ts = Array.from({ length: K }, (_, i) => i / (K - 1)), emp = ts.map(t => xs.reduce((a, x, i) => a + ((x > t ? 1 : -1) !== ys[i] ? 1 : 0), 0) / n);
    const delta = 0.05, cst = Math.log(2 * Math.sqrt(n) / delta), emin = Math.min(...emp);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.4 : 0.42);
      const beta = Math.pow(10, S.lb), w = emp.map(e => Math.exp(-beta * (e - emin))), Z = w.reduce((a, b) => a + b, 0), Q = w.map(v => v / Z);
      const KL = Q.reduce((a, q) => a + (q > 0 ? q * Math.log(q * K) : 0), 0), eq = Q.reduce((a, q, i) => a + q * emp[i], 0), bound = klInv(eq, (KL + cst) / n);
      const bi = emp.indexOf(emin), occ = klInv(emin, (Math.log(K) + cst) / n);
      const gw = nr ? W - 20 : W * 0.62, top = 30, gh = nr ? H * 0.55 - 40 : H - 70;
      const Bt = pbox(0, 1, 0, 0.6, 46, top, gw - 56, gh * 0.45), Bq = pbox(0, 1, 0, Math.max(0.05, Math.max(...Q)) * 1.1, 46, top + gh * 0.45 + 44, gw - 56, gh * 0.55 - 44);
      axes(k, Bt, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.2, 0.4, 0.6], grid: true });
      path(k, Bt, ts.map((t, i) => [t, emp[i]]), C.data, 2);
      label(k, nr ? "training error at threshold t" : "training error of the threshold classifier at t", Bt.left, Bt.top - 10, { size: 11, color: C.ink });
      axes(k, Bq, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [] });
      const bw = Bq.width / K; ts.forEach((t, i) => { k.fillStyle = alpha(C.muted, 0.35); const hp = (1 / K) / Bq.y1 * Bq.height; k.fillRect(Bq.X(t) - bw / 2, Bq.Y(0) - hp, Math.max(1, bw - 0.5), hp); k.fillStyle = C.accent; const hq = Q[i] / Bq.y1 * Bq.height; k.fillRect(Bq.X(t) - bw / 2, Bq.Y(0) - hq, Math.max(1, bw - 0.5), hq); });
      label(k, nr ? "P grey, Q ∝ P·e^(−β r̂) orange" : "prior P (grey, uniform) and posterior Q ∝ P·e^(−β r̂) (orange)", Bq.left, Bq.top - 10, { size: 11, color: C.ink });
      label(k, "threshold t", Bq.left + Bq.width, Bq.top + Bq.height + 28, { align: "right", size: 11 });
      const bx = nr ? 14 : gw + 16, by = nr ? top + gh + 46 : 30, bwid = nr ? W - 40 : W - gw - 36;
      bars(k, bx, by, bwid, [["Gibbs training error r̂(Q)", eq, C.data], ["KL(Q ‖ P) / n", KL / n, C.accent], ["bound on r(Q)", bound, C.ink], ["Occam bound, best single t", occ, C.muted]], 0.4);
      out.innerHTML = `β = ${fmt(beta, 1)} · KL(Q‖P) = <b>${fmt(KL, 3)}</b> nats (at most ln 101 = 4.615) · Gibbs training error <b>${fmt(eq, 3)}</b> · PAC-Bayes-kl bound <b>${fmt(bound, 3)}</b> (δ = 0.05, n = ${n}) · best single threshold t = ${fmt(ts[bi], 2)}, Occam bound ${fmt(occ, 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- PAC-Bayes playground: a Gaussian posterior over linear classifiers ----------
  L.register("kl-tradeoff", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: -0.7, sp: 1 }; knobs(root, S, 2);
    const R = rng(11), n = 300, X = [], Y = [], wt = [Math.cos(0.6), Math.sin(0.6)];
    for (let i = 0; i < n; i++) { const g = gauss(R), h = gauss(R), x = [g, h]; let y = x[0] * wt[0] + x[1] * wt[1] > 0 ? 1 : -1; if (R() < 0.08) y = -y; X.push(x); Y.push(y); }
    let mu = [1.2, 0.6], Bw = null, Bd = null; const delta = 0.05, cst = Math.log(2 * Math.sqrt(n) / delta);
    const samples = Array.from({ length: 24 }, () => [gauss(R), gauss(R)]);
    drag(cv, { hit: (px, py) => Bw && Math.hypot(Bw.X(mu[0]) - px, Bw.Y(mu[1]) - py) < 26 ? 0 : null, move: (_, px, py) => { mu = [clamp(Bw.ix(px), -3.4, 3.4), clamp(Bw.iy(py), -3.4, 3.4)]; } });
    wire(root, S, { reset: () => { mu = [1.2, 0.6]; } });
    function draw() {
      const s = Math.pow(10, S.ls), sp = S.sp, nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.36);
      const side = nr ? (W - 18) / 2 : Math.min(H - 12, (W * 0.64 - 24) / 2);
      const gib = X.reduce((a, x, i) => a + Phi(-Y[i] * (mu[0] * x[0] + mu[1] * x[1]) / (s * Math.hypot(...x))), 0) / n;
      const KL = 0.5 * (2 * s * s / (sp * sp) + (mu[0] ** 2 + mu[1] ** 2) / (sp * sp) - 2 + 2 * Math.log(sp * sp / (s * s)));
      const bound = klInv(gib, (KL + cst) / n), sq = gib + Math.sqrt((KL + cst) / (2 * n));
      // weight space
      Bw = pbox(-3.5, 3.5, -3.5, 3.5, 6, 6, side, side);
      clip(k, Bw, () => {
        k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(Bw.X(0), Bw.top); k.lineTo(Bw.X(0), Bw.top + Bw.height); k.moveTo(Bw.left, Bw.Y(0)); k.lineTo(Bw.left + Bw.width, Bw.Y(0)); k.stroke();
        for (const r of [1, 2]) { k.strokeStyle = alpha(C.muted, 0.6); k.setLineDash([3, 3]); k.beginPath(); k.ellipse(Bw.X(0), Bw.Y(0), r * sp / 7 * Bw.width, r * sp / 7 * Bw.width, 0, 0, 2 * Math.PI); k.stroke(); }
        k.setLineDash([]);
        for (const r of [1, 2]) { k.strokeStyle = C.accent; k.lineWidth = 1.6; k.beginPath(); k.ellipse(Bw.X(mu[0]), Bw.Y(mu[1]), r * s / 7 * Bw.width, r * s / 7 * Bw.width, 0, 0, 2 * Math.PI); k.stroke(); }
      });
      frame(k, Bw); dot(k, Bw.X(mu[0]), Bw.Y(mu[1]), 7, C.accent, C.panel, 2);
      label(k, nr ? "weights (drag Q)" : "weights: P grey, Q orange (drag)", Bw.left + 4, Bw.top + 14, { size: 10.5, color: C.ink });
      // data space with sampled classifiers
      Bd = pbox(-3, 3, -3, 3, side + 12, 6, side, side);
      clip(k, Bd, () => {
        samples.forEach(z => { const w = [mu[0] + s * z[0], mu[1] + s * z[1]], nw = Math.hypot(...w) || 1; k.strokeStyle = alpha(C.accent, 0.25); k.lineWidth = 1; k.beginPath(); k.moveTo(Bd.X(-4 * w[1] / nw), Bd.Y(4 * w[0] / nw)); k.lineTo(Bd.X(4 * w[1] / nw), Bd.Y(-4 * w[0] / nw)); k.stroke(); });
        X.forEach((x, i) => dot(k, Bd.X(x[0]), Bd.Y(x[1]), 2.6, Y[i] > 0 ? C.accent : C.data, null));
      });
      frame(k, Bd); label(k, nr ? "draws from Q" : "data + draws from Q", Bd.left + 4, Bd.top + 14, { size: 10.5, color: C.ink });
      const bx = nr ? 10 : 2 * side + 40, by = nr ? side + 28 : 14;
      bars(k, bx, by, nr ? W - 24 : W - bx - 12, [["Gibbs training error r̂(Q)", gib, C.data], [`KL(Q ‖ P) = ${fmt(KL, 2)} nats, ÷ n`, KL / n, C.accent], ["kl bound on r(Q)", bound, C.ink], ["square-root bound", sq, C.muted]], 0.6);
      out.innerHTML = `posterior N(μ, σ²I) with μ = (${fmt(mu[0], 2)}, ${fmt(mu[1], 2)}), σ = ${fmt(s, 3)}; prior N(0, ${fmt(sp, 2)}²I) · Gibbs training error <b>${fmt(gib, 3)}</b> · KL <b>${fmt(KL, 2)}</b> · bound <b>${fmt(bound, 3)}</b> (n = ${n}, δ = 0.05; label noise 8%)`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Grokking tour: recorded training curves for (a + b) mod 47, by weight decay ----------
  // Rows are [step, train accuracy, test accuracy, weight norm, median top-frequency share], recorded by
  // curriculum/chapters/ml/theory/grokking-and-emergence/code/grokking-and-emergence.py --dump.
  const GROK = {"0.0":[[250,0.028460543337645538,0.021,54.99,0.159],[500,0.06338939197930142,0.019,46.26,0.155],[750,0.5200517464424321,0.016,40.34,0.152],[1000,0.9948253557567918,0.015,38.73,0.156],[1250,0.9974126778783958,0.01,39.11,0.161],[1500,1.0,0.013,39.12,0.167],[1750,1.0,0.01,39.09,0.166],[2000,1.0,0.011,39.04,0.166],[2250,1.0,0.013,38.98,0.168],[2500,1.0,0.015,38.93,0.171],[2750,1.0,0.017,38.86,0.172],[3000,1.0,0.018,38.82,0.179],[3250,1.0,0.022,38.8,0.178],[3500,1.0,0.025,38.78,0.184],[3750,1.0,0.024,38.75,0.185],[4000,1.0,0.02,38.74,0.18],[4250,1.0,0.023,38.77,0.181],[4500,1.0,0.022,38.79,0.181],[4750,1.0,0.022,38.81,0.186],[5000,1.0,0.023,38.81,0.192],[5250,1.0,0.026,38.79,0.19],[5500,1.0,0.031,38.76,0.193],[5750,1.0,0.033,38.74,0.191],[6000,1.0,0.032,38.76,0.191],[6250,1.0,0.032,38.8,0.196],[6500,1.0,0.032,38.84,0.197],[6750,1.0,0.032,38.85,0.199],[7000,1.0,0.035,38.87,0.197],[7250,1.0,0.034,38.91,0.199],[7500,1.0,0.036,38.92,0.2],[7750,1.0,0.038,38.93,0.198],[8000,1.0,0.042,38.97,0.2],[8250,1.0,0.047,39.05,0.197],[8500,1.0,0.052,39.12,0.196],[8750,1.0,0.054,39.2,0.196],[9000,1.0,0.058,39.29,0.201],[9250,1.0,0.061,39.38,0.202],[9500,1.0,0.067,39.46,0.206],[9750,1.0,0.065,39.52,0.214],[10000,1.0,0.071,39.57,0.214],[10250,1.0,0.08,39.64,0.208],[10500,1.0,0.09,39.73,0.209],[10750,1.0,0.105,39.83,0.211],[11000,1.0,0.122,39.96,0.21],[11250,1.0,0.139,40.13,0.203],[11500,1.0,0.159,40.35,0.205],[11750,1.0,0.186,40.56,0.206],[12000,1.0,0.2,40.77,0.211],[12250,1.0,0.214,40.96,0.206],[12500,1.0,0.243,41.13,0.207],[12750,1.0,0.265,41.29,0.208],[13000,1.0,0.283,41.5,0.21],[13250,1.0,0.296,41.76,0.212],[13500,1.0,0.314,42.04,0.216],[13750,1.0,0.345,42.32,0.22],[14000,1.0,0.364,42.6,0.222],[14250,1.0,0.391,42.86,0.221],[14500,1.0,0.412,43.1,0.223],[14750,1.0,0.446,43.32,0.222],[15000,1.0,0.471,43.54,0.223],[15250,1.0,0.492,43.75,0.227],[15500,1.0,0.516,43.94,0.235],[15750,1.0,0.53,44.15,0.243],[16000,1.0,0.546,44.36,0.246]],"0.03":[[250,0.028460543337645538,0.021,54.61,0.159],[500,0.06597671410090557,0.019,45.64,0.155],[750,0.5510996119016818,0.016,39.54,0.152],[1000,0.9948253557567918,0.015,37.83,0.157],[1250,0.9987063389391979,0.013,38.02,0.163],[1500,1.0,0.01,37.86,0.165],[1750,1.0,0.01,37.65,0.168],[2000,1.0,0.013,37.44,0.162],[2250,1.0,0.015,37.29,0.173],[2500,1.0,0.017,37.13,0.18],[2750,1.0,0.017,36.98,0.182],[3000,1.0,0.018,36.86,0.177],[3250,1.0,0.015,36.84,0.18],[3500,1.0,0.017,36.83,0.178],[3750,1.0,0.017,36.79,0.177],[4000,1.0,0.019,36.7,0.181],[4250,1.0,0.022,36.56,0.183],[4500,1.0,0.029,36.41,0.18],[4750,1.0,0.033,36.34,0.179],[5000,1.0,0.047,36.36,0.184],[5250,1.0,0.058,36.38,0.193],[5500,1.0,0.062,36.38,0.19],[5750,1.0,0.073,36.42,0.188],[6000,1.0,0.079,36.47,0.192],[6250,1.0,0.094,36.5,0.189],[6500,1.0,0.127,36.55,0.187],[6750,1.0,0.161,36.65,0.197],[7000,1.0,0.215,36.81,0.195],[7250,1.0,0.258,37.12,0.198],[7500,1.0,0.316,37.54,0.204],[7750,1.0,0.377,37.99,0.204],[8000,1.0,0.435,38.43,0.211],[8250,1.0,0.472,38.83,0.214],[8500,1.0,0.514,39.19,0.224],[8750,1.0,0.56,39.57,0.231],[9000,1.0,0.608,39.97,0.243],[9250,1.0,0.653,40.35,0.261],[9500,1.0,0.689,40.72,0.257],[9750,1.0,0.725,41.1,0.272],[10000,1.0,0.76,41.49,0.281],[10250,1.0,0.789,41.87,0.293],[10500,1.0,0.806,42.21,0.293],[10750,1.0,0.833,42.53,0.311],[11000,1.0,0.844,42.82,0.308],[11250,1.0,0.855,43.07,0.312],[11500,1.0,0.869,43.29,0.323],[11750,1.0,0.882,43.5,0.346],[12000,1.0,0.896,43.69,0.368],[12250,1.0,0.897,43.87,0.393],[12500,1.0,0.903,44.02,0.41],[12750,1.0,0.909,44.16,0.423],[13000,1.0,0.911,44.3,0.437],[13250,1.0,0.918,44.43,0.468],[13500,1.0,0.923,44.54,0.502],[13750,1.0,0.927,44.63,0.525],[14000,1.0,0.928,44.72,0.551],[14250,1.0,0.93,44.78,0.578],[14500,1.0,0.932,44.84,0.605],[14750,1.0,0.935,44.88,0.631],[15000,1.0,0.937,44.91,0.648],[15250,1.0,0.942,44.93,0.655],[15500,1.0,0.944,44.95,0.661],[15750,1.0,0.948,44.95,0.662],[16000,1.0,0.949,44.96,0.653]],"0.1":[[250,0.028460543337645538,0.022,53.74,0.159],[500,0.07373868046571798,0.019,44.22,0.154],[750,0.6209573091849935,0.015,37.75,0.152],[1000,0.9961190168175937,0.013,35.89,0.158],[1250,0.9987063389391979,0.009,35.7,0.166],[1500,1.0,0.013,35.35,0.165],[1750,1.0,0.011,35.03,0.173],[2000,1.0,0.014,34.84,0.181],[2250,1.0,0.018,34.84,0.19],[2500,1.0,0.018,34.96,0.197],[2750,1.0,0.021,34.97,0.201],[3000,1.0,0.036,35.01,0.195],[3250,1.0,0.071,35.06,0.196],[3500,1.0,0.122,35.39,0.205],[3750,1.0,0.206,35.9,0.205],[4000,1.0,0.263,36.33,0.212],[4250,1.0,0.334,36.73,0.231],[4500,1.0,0.437,37.09,0.245],[4750,1.0,0.541,37.48,0.242],[5000,1.0,0.627,37.89,0.263],[5250,1.0,0.681,38.36,0.267],[5500,1.0,0.719,38.83,0.28],[5750,1.0,0.757,39.27,0.282],[6000,1.0,0.787,39.69,0.294],[6250,1.0,0.819,40.06,0.326],[6500,1.0,0.843,40.4,0.369],[6750,1.0,0.87,40.7,0.384],[7000,1.0,0.889,40.97,0.39],[7250,1.0,0.9,41.19,0.399],[7500,1.0,0.913,41.34,0.409],[7750,1.0,0.933,41.46,0.469],[8000,1.0,0.939,41.56,0.52],[8250,1.0,0.944,41.63,0.578],[8500,1.0,0.953,41.69,0.618],[8750,1.0,0.964,41.72,0.655],[9000,1.0,0.965,41.73,0.699],[9250,1.0,0.971,41.73,0.743],[9500,1.0,0.974,41.71,0.777],[9750,1.0,0.976,41.66,0.804],[10000,1.0,0.979,41.59,0.83],[10250,1.0,0.983,41.49,0.868],[10500,1.0,0.986,41.37,0.909],[10750,1.0,0.99,41.23,0.932],[11000,1.0,0.99,41.08,0.947],[11250,1.0,0.993,40.92,0.954],[11500,1.0,0.994,40.74,0.962],[11750,1.0,0.996,40.56,0.969],[12000,1.0,0.997,40.39,0.974],[12250,1.0,0.998,40.2,0.977],[12500,1.0,0.998,40.02,0.98],[12750,1.0,0.998,39.83,0.984],[13000,1.0,0.999,39.65,0.986],[13250,1.0,0.999,39.45,0.991],[13500,1.0,0.999,39.25,0.993],[13750,1.0,0.999,39.05,0.995],[14000,1.0,0.999,38.86,0.996],[14250,1.0,0.999,38.67,0.997],[14500,1.0,0.999,38.49,0.997],[14750,1.0,0.999,38.31,0.997],[15000,1.0,0.999,38.15,0.998],[15250,1.0,0.999,38.0,0.999],[15500,1.0,0.999,37.86,0.999],[15750,1.0,0.999,37.72,0.999],[16000,1.0,0.999,37.6,0.999]],"0.3":[[250,0.028460543337645538,0.022,51.32,0.159],[500,0.09961190168175937,0.018,40.47,0.154],[750,0.7943078913324709,0.013,33.29,0.155],[1000,0.9961190168175937,0.011,31.58,0.16],[1250,0.9987063389391979,0.015,31.36,0.17],[1500,1.0,0.021,31.56,0.18],[1750,1.0,0.021,31.86,0.183],[2000,1.0,0.026,32.26,0.186],[2250,1.0,0.033,32.62,0.189],[2500,1.0,0.048,33.04,0.201],[2750,1.0,0.081,33.35,0.198],[3000,1.0,0.141,33.6,0.209],[3250,1.0,0.219,33.77,0.217],[3500,1.0,0.301,33.97,0.222],[3750,1.0,0.397,34.14,0.25],[4000,1.0,0.562,34.29,0.281],[4250,1.0,0.732,34.65,0.314],[4500,1.0,0.842,35.19,0.338],[4750,1.0,0.919,35.82,0.337],[5000,1.0,0.955,36.4,0.37],[5250,1.0,0.981,36.92,0.481],[5500,1.0,0.988,37.32,0.585],[5750,1.0,0.992,37.5,0.733],[6000,1.0,0.997,37.57,0.797],[6250,1.0,0.998,37.52,0.889],[6500,1.0,0.998,37.43,0.939],[6750,1.0,0.998,37.3,0.977],[7000,1.0,0.998,37.14,0.991],[7250,1.0,0.998,36.97,0.995],[7500,1.0,0.998,36.81,0.998],[7750,1.0,0.999,36.69,0.999],[8000,1.0,0.999,36.6,0.999],[8250,1.0,0.999,36.56,0.999],[8500,1.0,0.999,36.55,0.999],[8750,1.0,0.999,36.57,0.999],[9000,1.0,0.999,36.62,0.999],[9250,1.0,1.0,36.66,0.999],[9500,1.0,0.999,36.71,1.0],[9750,1.0,0.999,36.77,1.0],[10000,1.0,0.999,36.83,1.0],[10250,1.0,0.999,36.89,1.0],[10500,1.0,0.999,36.95,1.0],[10750,1.0,0.999,37.0,1.0],[11000,1.0,1.0,37.04,1.0],[11250,1.0,1.0,37.08,1.0],[11500,1.0,1.0,37.12,1.0],[11750,1.0,1.0,37.15,1.0],[12000,1.0,1.0,37.19,1.0],[12250,1.0,1.0,37.2,1.0],[12500,1.0,1.0,37.23,1.0],[12750,1.0,1.0,37.26,1.0],[13000,1.0,1.0,37.28,1.0],[13250,1.0,1.0,37.31,1.0],[13500,1.0,1.0,37.33,1.0],[13750,1.0,1.0,37.35,1.0],[14000,1.0,1.0,37.37,1.0],[14250,1.0,1.0,37.39,1.0],[14500,1.0,1.0,37.41,1.0],[14750,1.0,1.0,37.42,1.0],[15000,1.0,1.0,37.43,1.0],[15250,1.0,1.0,37.45,1.0],[15500,1.0,1.0,37.45,1.0],[15750,1.0,1.0,37.45,1.0],[16000,1.0,1.0,37.47,1.0]]};
  L.register("grok-curves", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { wd: "0.1" }; let t0 = performance.now();
    wire(root, S, { replay: () => { t0 = performance.now(); } }, () => { t0 = performance.now(); });
    function draw() {
      const run = GROK[S.wd], T = 16000, nr = narrowOf(cv), P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.5 }), k = P.k;
      const frac = Math.min(1, (performance.now() - t0) / 6000), shown = run.filter(r => r[0] <= T * frac + 1), cur = shown[shown.length - 1] || run[0];
      const lx = s => Math.log10(s);
      const A = pbox(lx(250), lx(T), 0, 1.02, P.a.x + 44, P.a.y + 24, P.a.w - 58, P.a.h - 62);
      axes(k, A, { xs: [lx(250), 3, lx(4000), 4], ys: [0, 0.5, 1], fx: v => String(Math.round(Math.pow(10, v))), grid: true });
      label(k, "accuracy", A.left, A.top - 10, { size: 11, color: C.ink });
      label(k, "training step (log)", A.left + A.width, A.top + A.height + 30, { align: "right", size: 11 });
      path(k, A, shown.map(r => [lx(r[0]), r[1]]), C.accent, 2.4); path(k, A, shown.map(r => [lx(r[0]), r[2]]), C.data, 2.4);
      label(k, "train", A.left + 8, A.top + 16, { size: 11.5, color: C.accent }); label(k, "held out", A.left + 60, A.top + 16, { size: 11.5, color: C.data });
      const B = pbox(lx(250), lx(T), 0, 1.02, P.b.x + 44, P.b.y + 24, P.b.w - 58, P.b.h - 62);
      axes(k, B, { xs: [lx(250), 3, 4], ys: [0, 0.5, 1], fx: v => String(Math.round(Math.pow(10, v))), grid: true });
      label(k, nr ? "Fourier sparsity of the weights" : "how Fourier-sparse each unit's weights are", B.left, B.top - 10, { size: 11, color: C.ink });
      path(k, B, shown.map(r => [lx(r[0]), r[4]]), C.good, 2.4);
      label(k, "step", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      out.innerHTML = `weight decay ${S.wd} · step ${cur[0]} · train accuracy <b>${fmt(cur[1], 3)}</b> · held-out accuracy <b>${fmt(cur[2], 3)}</b> · weight norm ${fmt(cur[3], 1)} · median share of a hidden unit's weight power in its strongest frequency <b>${fmt(cur[4], 2)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Emergence playground: a smooth per-token improvement seen through different metrics ----------
  L.register("mirage", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { len: 30, b: 0.3, metric: "exact", pts: 5 }; knobs(root, S, 2); wire(root, S);
    const q = (lN, b) => clamp(1 - 0.6 * Math.pow(10, -(lN - 6) * b), 0, 1);
    function draw() {
      const L_ = Math.round(S.len), m = S.metric, nr = narrowOf(cv), { k: g, W, H } = fit(cv, nr ? 0.95 : 0.42);
      const on = root.querySelector('[data-out=len]'); if (on) on.textContent = L_; const op = root.querySelector('[data-out=pts]'); if (op) op.textContent = Math.round(S.pts);
      const f = lN => { const p = q(lN, S.b); return m === "token" ? p : m === "exact" ? Math.pow(p, L_) : Math.log(Math.max(p, 1e-9)) * L_; };
      const logm = m === "logprob", y0 = logm ? -L_ * 1.0 : 0, y1 = logm ? 0 : 1.02;
      const B = pbox(6, 12, y0, y1, 54, 26, W - 74, H - 72);
      axes(g, B, { xs: [6, 7, 8, 9, 10, 11, 12], ys: logm ? [y0, y0 / 2, 0] : [0, 0.5, 1], fx: v => `1e${v}`, fy: v => fmt(v, logm ? 1 : 1), grid: true });
      label(g, m === "token" ? "per-token accuracy" : m === "exact" ? `exact match on a ${L_}-token answer` : `log-probability of the right ${L_}-token answer`, B.left, B.top - 10, { size: 11, color: C.ink });
      label(g, "model size N (log scale)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      curve(g, B, f, 6, 12, alpha(C.data, 0.35), 1.6, { dash: [5, 4] });
      const n = Math.round(S.pts), xs = Array.from({ length: n }, (_, i) => 6.5 + 5 * i / (n - 1));
      path(g, B, xs.map(x => [x, f(x)]), C.accent, 2.2);
      xs.forEach(x => dot(g, B.X(x), B.Y(f(x)), 5, C.accent, C.panel, 1.5));
      const jumps = xs.slice(1).map((x, i) => f(x) - f(xs[i])), big = Math.max(...jumps), at = xs[1 + jumps.indexOf(big)];
      out.innerHTML = `the per-token accuracy improves smoothly in every case: 1 − 0.6 (N/10⁶)^(−${fmt(S.b, 2)}) · measured at ${n} model sizes, the largest jump between neighbours is <b>${fmt(big, 3)}</b>, ending at N = 1e${fmt(at, 1)}` + (m === "exact" ? ` · exact match multiplies ${L_} per-token accuracies, so it stays near zero and then shoots up` : m === "logprob" ? " · the log-probability, a continuous metric, rises steadily" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- muP tour: final loss against learning rate at three widths, standard parameterisation vs muP ----------
  // From curriculum/chapters/ml/theory/infinite-width-and-mup/code/infinite-width-and-mup.py (null = diverged).
  const LRT = {
    lrs: [-4, -3, -2, -1, 0, 1, 2, 3],
    SP: { 64: [0.0113, 0.0089, 0.0066, 0.0046, 0.0071, null, null, null], 256: [0.0066, 0.0042, 0.0030, null, null, null, null, null], 1024: [0.0020, null, null, null, null, null, null, null] },
    muP: { 64: [0.0096, 0.0085, 0.0071, 0.0055, 0.0036, null, null, null], 256: [0.0070, 0.0061, 0.0046, 0.0027, 0.0040, null, null, null], 1024: [0.0062, 0.0054, 0.0039, 0.0019, 0.0013, null, null, null] },
  };
  L.register("lr-transfer", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "SP" }; wire(root, S);
    const cols = { 64: C.good, 256: C.data, 1024: C.accent };
    function draw() {
      const nr = narrowOf(cv), { k: g, W, H } = fit(cv, nr ? 0.95 : 0.42), D = LRT[S.mode];
      const B = pbox(-4.4, 3.4, Math.log10(0.001), Math.log10(0.015), 58, 26, W - 78, H - 72);
      axes(g, B, { xs: [-4, -2, 0, 2], ys: [-3, Math.log10(0.003), -2], fx: v => v === 0 ? "1" : `2^${v}`, fy: v => fmt(Math.pow(10, v), 3), grid: true });
      label(g, "final training loss (log)", B.left, B.top - 10, { size: 11, color: C.ink });
      label(g, "learning rate", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const parts = [];
      for (const w of [64, 256, 1024]) {
        const pts = LRT.lrs.map((x, i) => [x, D[w][i]]).filter(p => p[1] !== null).map(([x, v]) => [x, Math.log10(v)]);
        path(g, B, pts, cols[w], 2.4); pts.forEach(([x, v]) => dot(g, B.X(x), B.Y(v), 3.5, cols[w], C.panel, 1.2));
        const dead = LRT.lrs.find((x, i) => D[w][i] === null); if (dead !== undefined) label(g, "✕", B.X(dead), B.Y(Math.log10(0.0125)) + (w === 64 ? 0 : w === 256 ? 14 : 28), { align: "center", size: 12, color: cols[w] });
        const bi = D[w].reduce((b, v, i) => v !== null && (b < 0 || v < D[w][b]) ? i : b, -1);
        g.strokeStyle = cols[w]; g.lineWidth = 2; g.beginPath(); g.arc(B.X(LRT.lrs[bi]), B.Y(Math.log10(D[w][bi])), 8, 0, 2 * Math.PI); g.stroke();
        parts.push(`width ${w}: best 2^${LRT.lrs[bi]}`);
      }
      [64, 256, 1024].forEach((w, i) => { const lx = B.left + B.width - 112, ly = B.top + B.height - 70 + i * 18; g.fillStyle = cols[w]; g.fillRect(lx, ly - 4, 16, 3); label(g, `width ${w}`, lx + 22, ly, { size: 11, color: C.ink }); });
      label(g, "✕ diverged", B.left + B.width - 112, B.top + B.height - 16, { size: 11, color: C.muted });
      out.innerHTML = `${S.mode === "SP" ? "standard parameterisation" : "μP"} · circles mark each width's best learning rate: ${parts.join(", ")}` + (S.mode === "SP" ? " · the optimum moves left as the network widens, and the old one diverges" : " · the optimum stays put, and wider is better at every learning rate that trains");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Infinite-width playground: neurons as particles, lazy (NTK) versus rich (mean-field) scaling ----------
  L.register("particles", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lw: 8, mode: "mf", eta: 0.5 }; knobs(root, S, 2);
    const nd = 96, R = rng(3), xs = [], ys = [];
    for (let i = 0; i < nd; i++) { const x = [gauss(R), gauss(R)]; xs.push(x); ys.push(Math.tanh(2 * x[0]) * 0.6 - 0.4 * Math.tanh(1.5 * x[1])); }
    let st, key = "";
    function reset() {
      const n = Math.round(Math.pow(2, S.lw)), r = rng(7), a = S.mode === "ntk" ? 0.5 : 1;
      const w = Array.from({ length: n }, () => [gauss(r) / Math.SQRT2, gauss(r) / Math.SQRT2]), c = Array.from({ length: n }, () => gauss(r));
      st = { n, a, w, w0: w.map(v => v.slice()), c, t: 0, hist: [], lr: S.eta * Math.pow(n, 2 * a - 1) };
    }
    wire(root, S, { restart: () => { key = ""; } }, () => { key = ""; });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { key = ""; }));
    function step() {
      const { n, a, w, c } = st, sc = Math.pow(n, -a), gw = w.map(() => [0, 0]), gc = new Float64Array(n); let L2 = 0;
      for (let k = 0; k < nd; k++) {
        const x = xs[k]; let f = 0; const hs = new Float64Array(n);
        for (let i = 0; i < n; i++) { hs[i] = Math.tanh(w[i][0] * x[0] + w[i][1] * x[1]); f += c[i] * hs[i]; }
        f *= sc; const e = (f - ys[k]) / nd; L2 += 0.5 * (f - ys[k]) ** 2 / nd;
        for (let i = 0; i < n; i++) { gc[i] += sc * e * hs[i]; const q = sc * e * c[i] * (1 - hs[i] * hs[i]); gw[i][0] += q * x[0]; gw[i][1] += q * x[1]; }
      }
      for (let i = 0; i < n; i++) { c[i] -= st.lr * gc[i]; w[i][0] -= st.lr * gw[i][0]; w[i][1] -= st.lr * gw[i][1]; }
      st.t++; st.hist.push([st.t, Math.log10(Math.max(L2, 1e-4))]);
    }
    function draw() {
      const kk = `${Math.round(S.lw)}:${S.mode}:${S.eta}`; if (kk !== key) { key = kk; reset(); }
      const ol = root.querySelector('[data-out=lw]'); if (ol) ol.textContent = Math.round(S.lw);
      const per = Math.max(1, Math.round(4096 / st.n)); for (let s = 0; s < per && st.t < 400; s++) step();
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.7 }), k = P.k;
      const A = squareBox({ x: P.a.x, y: P.a.y + 18, w: P.a.w, h: P.a.h - 18 }, -3, 3, -3, 3, 8); frame(k, A);
      label(k, nr ? "each dot is one neuron's weights w_i" : "each dot is one hidden neuron's input weights w_i (grey: at initialisation)", A.left, A.top - 6, { size: 11, color: C.ink });
      clip(k, A, () => {
        const show = Math.min(st.n, 400);
        for (let i = 0; i < show; i++) { const p = st.w0[i]; k.fillStyle = alpha(C.muted, 0.35); k.fillRect(A.X(p[0]) - 1.5, A.Y(p[1]) - 1.5, 3, 3); }
        for (let i = 0; i < show; i++) { const p = st.w0[i], q = st.w[i]; k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(p[0]), A.Y(p[1])); k.lineTo(A.X(q[0]), A.Y(q[1])); k.stroke(); dot(k, A.X(q[0]), A.Y(q[1]), 2.4, C.accent, C.accent, 0); }
      });
      const B = pbox(0, 400, -4, 0, P.b.x + 46, P.b.y + 24, P.b.w - 60, P.b.h - 62);
      axes(k, B, { xs: [0, 100, 200, 300, 400], ys: [-4, -3, -2, -1, 0], fy: v => `1e${v}`, grid: true });
      label(k, "training loss (log)", B.left, B.top - 10, { size: 11, color: C.ink }); label(k, "step", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      path(k, B, st.hist, C.data, 2.2);
      let mv = 0, nw = 0; for (let i = 0; i < st.n; i++) { mv += (st.w[i][0] - st.w0[i][0]) ** 2 + (st.w[i][1] - st.w0[i][1]) ** 2; nw += st.w0[i][0] ** 2 + st.w0[i][1] ** 2; }
      out.innerHTML = `${S.mode === "ntk" ? "NTK scaling f = n^(−1/2) Σ cᵢ tanh(wᵢ·x)" : "mean-field scaling f = n^(−1) Σ cᵢ tanh(wᵢ·x)"}, width n = ${st.n}, step ${st.t} · learning rate ${fmt(S.eta, 2)} × n^${S.mode === "ntk" ? "0" : "1"} · relative weight movement ‖W − W₀‖/‖W₀‖ = <b>${fmt(Math.sqrt(mv / nw), 3)}</b>` + (st.n > 400 ? " · showing 400 of the neurons" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Scaling-law tour: Zipf-distributed quanta, the learned ones shaded, and the loss they leave ----------
  L.register("quanta", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.5, ln: 1.5, mode: "n" }; knobs(root, S, 2); wire(root, S);
    const K = 100000; let cache = { a: null };
    function dist(a) {
      if (cache.a === a) return cache;
      // ranks beyond K are summed in closed form, Σ_{k>K} k^-(a+1) ≈ (K + 1/2)^-a / a, so the tail never truncates
      const p = new Float64Array(K), far = Math.pow(K + 0.5, -a) / a; let z = far; for (let k = 0; k < K; k++) { p[k] = Math.pow(k + 1, -(a + 1)); z += p[k]; }
      const tail = new Float64Array(K + 1); tail[K] = far / z; for (let k = K - 1; k >= 0; k--) { p[k] /= z; tail[k] = tail[k + 1] + p[k]; }
      cache = { a, p, tail, z }; return cache;
    }
    const learnedAt = (c, D) => { let n = 0; while (n < K && D * c.p[n] >= 5) n++; return n < K ? n : Math.floor(Math.pow(D / (5 * c.z), 1 / (c.a + 1))); };
    const tailAt = (c, n) => n < K ? c.tail[n] : Math.pow(n + 0.5, -c.a) / (c.a * c.z);
    function draw() {
      const c = dist(S.a), { p } = c, dm = S.mode === "D", nr = narrowOf(cv);
      const xlo = dm ? 2 : 0, xhi = dm ? 9 : 4.5, D = Math.pow(10, S.ln * 7 / 4.5 + 2);
      const n = dm ? learnedAt(c, D) : Math.round(Math.pow(10, S.ln));
      const ol = root.querySelector('[data-out=ln]'); if (ol) ol.textContent = dm ? `D = ${D.toExponential(1).replace("e+", "e")}` : `n = ${n}`;
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 }), k = P.k, nb = 40;
      const A = pbox(0, nb, 0, p[0] * 1.08, P.a.x + 14, P.a.y + 24, P.a.w - 24, P.a.h - 56);
      label(k, nr ? "use frequency of each quantum" : "how often each quantum is needed (Zipf, k^−(a+1))", A.left, A.top - 8, { size: 11, color: C.ink });
      const bw = A.width / nb;
      for (let i = 0; i < nb; i++) { const h = A.Y(0) - A.Y(p[i]); k.fillStyle = i < n ? C.accent : alpha(C.muted, 0.45); k.fillRect(A.left + i * bw + 1, A.Y(p[i]), Math.max(1, bw - 2), h); }
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      label(k, `rank 1 … ${nb}` + (n > nb ? ` (and ${n - nb} more learned)` : ""), A.left, A.Y(0) + 18, { size: 11 });
      label(k, "learned", A.left + A.width - 4, A.top + 14, { align: "right", size: 11.5, color: C.accent });
      label(k, "not yet", A.left + A.width - 4, A.top + 30, { align: "right", size: 11.5, color: C.muted });
      const loss = x => tailAt(c, dm ? learnedAt(c, Math.pow(10, x)) : Math.round(Math.pow(10, x)));
      const ylo = Math.log10(Math.max(1e-6, loss(xhi))) - 0.2, yhi = 0.1;
      const B = pbox(xlo, xhi, ylo, yhi, P.b.x + 50, P.b.y + 24, P.b.w - 64, P.b.h - 62);
      const ys = []; for (let v = Math.ceil(ylo); v <= 0; v++) ys.push(v);
      axes(k, B, { xs: dm ? [2, 4, 6, 8] : [0, 1, 2, 3, 4], ys, fx: v => `1e${v}`, fy: v => `1e${v}`, grid: true });
      label(k, nr ? "unlearned share (log)" : "loss = share of uses not covered (log)", B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, dm ? "training samples D (log)" : "quanta learned n (log)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const pts = []; for (let i = 0; i <= 160; i++) { const x = xlo + (xhi - xlo) * i / 160, l = loss(x); if (l > 0) pts.push([x, Math.log10(l)]); }
      path(k, B, pts, C.data, 2.4);
      const ex = dm ? S.a / (S.a + 1) : S.a, x0 = dm ? 4 : 1.5, y0 = Math.log10(loss(x0)) + 0.35;
      curve(k, B, x => y0 - ex * (x - x0), xlo, xhi, alpha(C.ink, 0.5), 1.2, { dash: [5, 4] });
      const cx = dm ? Math.log10(D) : Math.log10(Math.max(1, n)), cl = tailAt(c, n);
      dot(k, B.X(cx), B.Y(Math.log10(cl)), 6, C.accent, C.panel, 2);
      out.innerHTML = `${n} quanta learned · loss ${fmt(cl, 4)}` + (dm ? ` · with D samples, a quantum is learned once it appears at least 5 times, i.e. when D·p_k ≥ 5 · slope −a/(a+1) = <b>−${fmt(ex, 3)}</b>` : ` · the loss is the frequency mass of the unlearned tail, Σ_{k>n} p_k · slope −a = <b>−${fmt(ex, 2)}</b>`) + " (dashed line)";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Scaling-law playground: Chinchilla's parametric loss along fixed-compute curves ----------
  L.register("compute-optimal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lc: 23, al: 0.34, be: 0.28, data: "fresh", lu: 12 }; knobs(root, S, 2); wire(root, S);
    const E = 1.69, A0 = 406.4, B0 = 410.7, Rs = 15.4;
    const eff = D => { if (S.data === "fresh") return D; const U = Math.pow(10, S.lu); if (D <= U) return D; const R = D / U - 1; return U * (1 + Rs * (1 - Math.exp(-R / Rs))); };
    const loss = (lN, lC) => { const N = Math.pow(10, lN), D = Math.pow(10, lC) / (6 * N); return E + A0 / Math.pow(N, S.al) + B0 / Math.pow(eff(D), S.be); };
    function best(lC) { let bx = 7, bl = Infinity; for (let i = 0; i <= 1200; i++) { const x = 6 + 8 * i / 1200, l = loss(x, lC); if (l < bl) { bl = l; bx = x; } } return [bx, bl]; }
    function draw() {
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.6 }), k = P.k;
      const ou = root.querySelector('[data-out=lu]'); if (ou) ou.textContent = `1e${Math.round(S.lu * 10) / 10}`;
      const oc = root.querySelector('[data-out=lc]'); if (oc) oc.textContent = `1e${Math.round(S.lc * 10) / 10}`;
      const cs = [-2, -1, 0, 1, 2].map(d => S.lc + d), opt = cs.map(best);
      const ymin = Math.min(...opt.map(o => o[1])) - 0.08, ymax = Math.max(...opt.map(o => o[1])) + 0.9;
      const A = pbox(6, 14, ymin, ymax, P.a.x + 46, P.a.y + 24, P.a.w - 60, P.a.h - 62);
      const step = ymax - ymin > 2 ? 0.5 : 0.25, ys = []; for (let v = Math.ceil(ymin / step) * step; v <= ymax; v += step) ys.push(v);
      axes(k, A, { xs: [6, 8, 10, 12, 14], ys, fx: v => `1e${v}`, fy: v => fmt(v, 2), grid: true });
      label(k, nr ? "loss at fixed compute" : "loss of each model size at fixed compute C = 6ND", A.left, A.top - 10, { size: 11, color: C.ink });
      label(k, "parameters N (log)", A.left + A.width, A.top + A.height + 30, { align: "right", size: 11 });
      clip(k, A, () => cs.forEach((c, i) => { const cur = i === 2; curve(k, A, x => loss(x, c), 6, 14, cur ? C.data : alpha(C.data, 0.3), cur ? 2.6 : 1.4); dot(k, A.X(opt[i][0]), A.Y(opt[i][1]), cur ? 6 : 3.5, cur ? C.accent : alpha(C.accent, 0.5), C.panel, cur ? 2 : 1); }));
      path(k, A, opt.map(o => [o[0], o[1]]), alpha(C.accent, 0.6), 1.2);
      label(k, nr ? `bold: C = 1e${fmt(S.lc, 1)}` : `bold: C = 1e${fmt(S.lc, 1)} · faint: ±1 and ±2 decades`, A.left + A.width - 8, A.top + 16, { align: "right", size: 11, color: C.ink });
      const xs = []; for (let c = 19; c <= 27.001; c += 0.25) xs.push([c, best(c)[0]]);
      const B = pbox(19, 27, 6, 15, P.b.x + 46, P.b.y + 24, P.b.w - 60, P.b.h - 62);
      axes(k, B, { xs: [19, 21, 23, 25, 27], ys: [6, 9, 12, 15], fx: v => `1e${v}`, fy: v => `1e${v}`, grid: true });
      label(k, "best N* and its D* = C/6N*", B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, "compute C in FLOPs (log)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      path(k, B, xs, C.data, 2.4); path(k, B, xs.map(([c, n]) => [c, c - Math.log10(6) - n]), C.accent, 2.4);
      if (S.data === "repeat") { k.setLineDash([5, 4]); k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.2; k.beginPath(); k.moveTo(B.left, B.Y(S.lu)); k.lineTo(B.left + B.width, B.Y(S.lu)); k.stroke(); k.setLineDash([]); label(k, "unique tokens U", B.left + 6, B.Y(S.lu) - 6, { size: 11, color: C.muted }); }
      const [nx, nl] = opt[2], dx = S.lc - Math.log10(6) - nx;
      dot(k, B.X(S.lc), B.Y(nx), 5, C.data, C.panel, 2); dot(k, B.X(S.lc), B.Y(dx), 5, C.accent, C.panel, 2);
      label(k, "N*", B.left + B.width - 6, B.Y(xs[xs.length - 1][1]) + 16, { align: "right", size: 11.5, color: C.data });
      label(k, "D*", B.left + B.width - 6, B.Y(27 - Math.log10(6) - xs[xs.length - 1][1]) - 8, { align: "right", size: 11.5, color: C.accent });
      const ep = Math.pow(10, dx - S.lu);
      out.innerHTML = `C = 1e${fmt(S.lc, 1)} FLOPs · best N* = <b>${Math.pow(10, nx).toExponential(2)}</b> parameters, D* = ${Math.pow(10, dx).toExponential(2)} tokens, <b>${fmt(Math.pow(10, dx - nx), 1)} tokens per parameter</b>, loss ${fmt(nl, 3)} · fresh data: N* ∝ C^(β/(α+β)) = C^${fmt(S.be / (S.al + S.be), 3)}` + (S.data === "repeat" ? ` · the best run sees the ${fmt(Math.pow(10, S.lu) / 1e12, 2)}T unique tokens ${fmt(Math.max(1, ep), 1)} times` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Transformer expressivity tour: majority and parity from one uniform-attention head at b bits ----------
  L.register("precision", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 2.5, b: 10, task: "par" }; knobs(root, S, 2); wire(root, S);
    const rnd = (m, b) => Math.round(m * 2 ** b) / 2 ** b;
    const isRight = (k, n, b, task) => { const m = rnd(k / n, b); return task === "maj" ? (m > 0.5) === (k > n / 2) : (Math.cos(Math.PI * n * m) < 0) === (k % 2 === 1); };
    let acc = { b: null };
    function curves(b) {
      if (acc.b === b) return acc;
      const xs = [], par = [], maj = [];
      for (let x = 1; x <= 5.0001; x += 0.05) {
        const n = Math.round(Math.pow(10, x)); let cp = 0, cm = 0;
        for (let k = 0; k <= n; k++) { if (isRight(k, n, b, "par")) cp++; if (isRight(k, n, b, "maj")) cm++; }
        xs.push(x); par.push(cp / (n + 1)); maj.push(cm / (n + 1));
      }
      acc = { b, xs, par, maj }; return acc;
    }
    function draw() {
      const b = Math.round(S.b), n = Math.round(Math.pow(10, S.ln)), par = S.task === "par", nr = narrowOf(cv);
      const on = root.querySelector('[data-out=ln]'); if (on) on.textContent = `n = ${n}`; const ob = root.querySelector('[data-out=b]'); if (ob) ob.textContent = `${b} bits`;
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.5 }), k = P.k;
      // left: a window of k/n values around 1/2, the readout function, exact and rounded inputs
      const k0 = Math.floor(n / 2) - 3, k1 = k0 + 7, m0 = (k0 - 0.5) / n, m1 = (k1 + 0.5) / n;
      const A = pbox(m0, m1, -1.3, 1.3, P.a.x + 14, P.a.y + 24, P.a.w - 24, P.a.h - 64);
      label(k, par ? "parity readout cos(π n m), near m = 1/2" : "majority readout: is m > 1/2?", A.left, A.top - 8, { size: 11, color: C.ink });
      frame(k, A, alpha(C.line, 0.6));
      clip(k, A, () => {
        const step = 2 ** -b; if ((m1 - m0) / step < 120) { k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1; for (let g = Math.ceil(m0 / step) * step; g < m1; g += step) { k.beginPath(); k.moveTo(A.X(g), A.Y(-1.3)); k.lineTo(A.X(g), A.Y(-1.12)); k.stroke(); } }
        k.strokeStyle = alpha(C.ink, 0.25); k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
        if (par) curve(k, A, m => Math.cos(Math.PI * n * m), m0, m1, C.data, 2);
        else path(k, A, [[m0, -1], [0.5, -1], [0.5, 1], [m1, 1]], C.data, 2);
        for (let kk = k0; kk <= k1; kk++) {
          const m = kk / n, mr = rnd(m, b), f = x => par ? Math.cos(Math.PI * n * x) : (x > 0.5 ? 1 : -1), ok = isRight(kk, n, b, S.task);
          dot(k, A.X(m), A.Y(f(m)), 4, null, alpha(C.ink, 0.6), 1.5);
          dot(k, A.X(mr), A.Y(f(mr)), 6, ok ? C.good : C.bad, C.panel, 1.5);
          label(k, String(kk % 2 ? "odd" : "even"), A.X(m), A.Y(0) + (kk % 2 ? -10 : 18), { align: "center", size: 10, color: C.muted });
        }
      });
      label(k, nr ? "rings: exact k/n · dots: rounded" : "rings: exact k/n · dots: rounded (green right, red wrong)", A.left, A.top + A.height + 18, { size: 11 });
      // right: accuracy against n at this precision
      const c = curves(b), B = pbox(1, 5, 0, 1.05, P.b.x + 44, P.b.y + 24, P.b.w - 58, P.b.h - 62);
      axes(k, B, { xs: [1, 2, 3, 4, 5], ys: [0, 0.25, 0.5, 0.75, 1], fx: v => `1e${v}`, fy: v => fmt(v, 2), grid: true });
      label(k, `accuracy over all k at ${b} bits`, B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, "length n (log)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      path(k, B, c.xs.map((x, i) => [x, c.maj[i]]), C.data, 2.2); path(k, B, c.xs.map((x, i) => [x, c.par[i]]), C.accent, 2.2);
      label(k, "majority", B.left + 8, B.Y(0.12), { size: 11.5, color: C.data }); label(k, "parity", B.left + 80, B.Y(0.12), { size: 11.5, color: C.accent });
      const i = Math.round((Math.log10(n) - 1) / 0.05), cur = par ? c.par : c.maj; if (i >= 0 && i < c.xs.length) dot(k, B.X(c.xs[i]), B.Y(cur[i]), 6, C.accent, C.panel, 2);
      let right = 0; for (let kk = 0; kk <= n; kk++) if (isRight(kk, n, b, S.task)) right++;
      out.innerHTML = `${par ? "parity" : "majority"} at length ${n} with the head's output rounded to ${b} bits · correct for <b>${right} of ${n + 1}</b> values of k (${fmt(right / (n + 1), 3)})` + (par ? ` · neighbouring k/n are 1/n = ${(1 / n).toExponential(1)} apart, the precision is 2^−${b} = ${(2 ** -b).toExponential(1)}` : " · a threshold only fails right next to the tie");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Transformer expressivity playground: flip one token and watch every position's representation move ----------
  L.register("sensitivity", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lg: 7, j: 0.3, attn: "soft", seed: 1 }; knobs(root, S, 2);
    const d = 16, Ly = 3; let model = null, key = "", res = null;
    wire(root, S, { reseed: () => { S.seed++; key = ""; model = null; } }, () => { key = ""; });
    function build(seed) {
      const r = rng(seed), M = (a, b, s) => Array.from({ length: a }, () => Array.from({ length: b }, () => gauss(r) * s));
      return { emb: M(2, d, 1), layers: Array.from({ length: Ly }, () => ({ Q: M(d, d, 1 / Math.sqrt(d)), K: M(d, d, 1 / Math.sqrt(d)), V: M(d, d, 1 / Math.sqrt(d)), W1: M(d, 2 * d, 1 / Math.sqrt(d)), W2: M(2 * d, d, 1 / Math.sqrt(2 * d)) })), bits: Array.from({ length: 6 }, () => Array.from({ length: 512 }, () => r() < 0.5 ? 1 : 0)) };
    }
    const mv = (x, W) => { const o = new Float64Array(W[0].length); for (let a = 0; a < x.length; a++) { const xa = x[a], Wa = W[a]; for (let b = 0; b < o.length; b++) o[b] += xa * Wa[b]; } return o; };
    const lnorm = x => { let m = 0; for (const v of x) m += v; m /= x.length; let s = 0; for (const v of x) s += (v - m) ** 2; s = Math.sqrt(s / x.length) + 1e-6; return x.map(v => (v - m) / s); };
    function forward(bits, hard) {
      const n = bits.length, hs = [];
      let h = bits.map((b, i) => lnorm(Float64Array.from(model.emb[b], (v, c) => v + 0.8 * (c % 2 ? Math.cos : Math.sin)(i / Math.pow(64, Math.floor(c / 2) / (d / 2))))));
      hs.push(h);
      for (const P of model.layers) {
        const q = h.map(x => mv(x, P.Q)), kk = h.map(x => mv(x, P.K)), v = h.map(x => mv(x, P.V)), nh = [];
        for (let i = 0; i < n; i++) {
          const s = new Float64Array(i + 1); let mx = -Infinity, am = 0;
          for (let t = 0; t <= i; t++) { let z = 0; for (let c = 0; c < d; c++) z += q[i][c] * kk[t][c]; s[t] = z / Math.sqrt(d); if (s[t] > mx) { mx = s[t]; am = t; } }
          const o = new Float64Array(d);
          if (hard) { for (let c = 0; c < d; c++) o[c] = v[am][c]; }
          else { let Z = 0; for (let t = 0; t <= i; t++) { s[t] = Math.exp(s[t] - mx); Z += s[t]; } for (let t = 0; t <= i; t++) { const w = s[t] / Z; for (let c = 0; c < d; c++) o[c] += w * v[t][c]; } }
          let x = lnorm(h[i].map((y, c) => y + o[c]));
          const u = mv(x, P.W1).map(z => Math.max(z, 0)), w2 = mv(u, P.W2); x = lnorm(x.map((y, c) => y + w2[c]));
          nh.push(x);
        }
        h = nh; hs.push(h);
      }
      return hs;
    }
    const run = (n, j, hard, t = 0) => { const bits = model.bits[t].slice(0, n), flip = bits.slice(); flip[j] ^= 1; const A = forward(bits, hard), B = forward(flip, hard); return A.map((h, l) => h.map((x, i) => { let z = 0; for (let c = 0; c < d; c++) z += (x[c] - B[l][i][c]) ** 2; return Math.sqrt(z); })); };
    const posOf = n => Math.min(n - 2, Math.floor(S.j * n));
    let skey = "", series = [];
    function compute() {
      if (!model) model = build(S.seed);
      const n = 2 ** Math.round(S.lg), j = posOf(n), hard = S.attn === "hard";
      const sk = `${S.j}:${S.attn}:${S.seed}`;
      if (sk !== skey) { skey = sk; series = []; for (let lg = 4; lg <= 9; lg++) { const m = 2 ** lg, Ds = model.bits.map((_, t) => run(m, posOf(m), hard, t)); series.push([lg, Ds.reduce((a, D) => a + D[Ly][m - 1], 0) / Ds.length, Ds[0]]); } }
      res = { n, j, D: series[Math.round(S.lg) - 4][2] };
    }
    function draw() {
      compute();
      const { n, j, D } = res, nr = narrowOf(cv), P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.5 }), k = P.k;
      const ol = root.querySelector('[data-out=lg]'); if (ol) ol.textContent = `n = ${n}`; const oj = root.querySelector('[data-out=j]'); if (oj) oj.textContent = `${Math.round(S.j * 100)}% in (${j})`;
      // left: heat strip, rows = layers, columns = positions
      const A = pbox(0, n, -0.5, Ly + 0.5, P.a.x + 64, P.a.y + 24, P.a.w - 74, P.a.h - 64), rh = A.height / (Ly + 1), cw = A.width / n;
      label(k, nr ? "how far each position moved" : "how far each position's representation moved (log colour)", A.left - 60, A.top - 8, { size: 11, color: C.ink });
      for (let l = 0; l <= Ly; l++) {
        label(k, l ? `layer ${l}` : "input", A.left - 8, A.top + (Ly - l) * rh + rh / 2 + 4, { align: "right", size: 11 });
        for (let i = 0; i < n; i++) { const v = D[l][i]; const t = v <= 1e-9 ? 0 : clamp((Math.log10(v) + 4) / 4.5, 0.03, 1); k.fillStyle = t ? alpha(C.accent, t) : alpha(C.muted, 0.08); k.fillRect(A.left + i * cw, A.top + (Ly - l) * rh + 2, Math.max(cw, 1) + 0.3, rh - 4); }
      }
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.strokeRect(A.left + j * cw - 1, A.top, Math.max(cw, 1) + 2, A.height);
      label(k, nr ? `flipped at ${j}; earlier positions can't see it` : `flipped token at ${j}; the causal mask keeps earlier positions fixed`, A.left - 60, A.top + A.height + 18, { size: 11 });
      // right: movement of the last position against the length, log-log, with a slope -1 guide
      const B = pbox(3.7, 9.3, -4, 1, P.b.x + 46, P.b.y + 24, P.b.w - 60, P.b.h - 62);
      axes(k, B, { xs: [4, 5, 6, 7, 8, 9], ys: [-4, -3, -2, -1, 0], fx: v => String(2 ** v), fy: v => `1e${v}`, grid: true });
      label(k, nr ? "last position's movement" : "last position's movement, mean of 6 inputs (log-log)", B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, "length n", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const ly = v => Math.log10(Math.max(v, 1e-6)), pts = series.map(([lg, v]) => [lg, ly(v)]);
      const cur = series[Math.round(S.lg) - 4];
      if (S.attn === "soft") curve(k, B, x => ly(cur[1]) - (x - cur[0]) * Math.LOG10E * Math.LN2, 3.7, 9.3, alpha(C.ink, 0.5), 1.2, { dash: [5, 4] });
      clip(k, B, () => { path(k, B, pts, C.accent, 2.2); pts.forEach(([x, y]) => dot(k, B.X(x), B.Y(y), 4, C.accent, C.panel, 1.5)); dot(k, B.X(cur[0]), B.Y(ly(cur[1])), 7, C.accent, C.panel, 2.5); });
      if (S.attn === "hard") label(k, "points below the axis: no movement at all", B.left + 8, B.top + B.height - 8, { size: 11, color: C.muted });
      const last = cur[1], sl = (ly(series[5][1]) - ly(series[0][1])) / (5 * Math.log10(2));
      out.innerHTML = `${S.attn} attention, length ${n}, flipping the token at position ${j} · averaged over 6 random inputs, the last position's representation moves by <b>${last.toExponential(2)}</b>` + (S.attn === "soft" ? ` · n × movement = <b>${fmt(n * last, 2)}</b> · fitted slope from 16 to 512: <b>${fmt(sl, 2)}</b> (dashed: slope −1)` : " · hard attention either ignores the token or copies it whole, so movements are zero or of order one");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Generalisation tour: the same network fits true, noisy and random labels ----------
  // Rows are [step, train accuracy, test accuracy], recorded by
  // curriculum/chapters/frontier/open-problems/why-deep-learning-generalises/code/why-deep-learning-generalises.py --dump.
  const RANDLAB = {"true":[[1,0.49,0.562],[2,0.615,0.606],[5,0.878,0.78],[10,0.958,0.84],[20,1.0,0.898],[30,1.0,0.883],[40,1.0,0.884],[50,1.0,0.888],[60,1.0,0.887],[70,1.0,0.886],[80,1.0,0.886],[90,1.0,0.886],[100,1.0,0.885],[150,1.0,0.884],[200,1.0,0.885],[250,1.0,0.884],[300,1.0,0.884],[350,1.0,0.883],[400,1.0,0.882],[450,1.0,0.882],[500,1.0,0.881],[550,1.0,0.88],[600,1.0,0.88],[650,1.0,0.88],[700,1.0,0.88],[750,1.0,0.88],[800,1.0,0.88],[850,1.0,0.88],[900,1.0,0.881],[950,1.0,0.881],[1000,1.0,0.881],[1050,1.0,0.881],[1100,1.0,0.881],[1150,1.0,0.881],[1200,1.0,0.881],[1250,1.0,0.88],[1300,1.0,0.88],[1350,1.0,0.88],[1400,1.0,0.88],[1450,1.0,0.881],[1500,1.0,0.88],[1550,1.0,0.88],[1600,1.0,0.88],[1650,1.0,0.88],[1700,1.0,0.88],[1750,1.0,0.88],[1800,1.0,0.88],[1850,1.0,0.881],[1900,1.0,0.881],[1950,1.0,0.882],[2000,1.0,0.88],[2050,1.0,0.88],[2100,1.0,0.88],[2150,1.0,0.88],[2200,1.0,0.88],[2250,1.0,0.88],[2300,1.0,0.88],[2350,1.0,0.88],[2400,1.0,0.88],[2450,1.0,0.879],[2500,1.0,0.879],[2550,1.0,0.878],[2600,1.0,0.878],[2650,1.0,0.878],[2700,1.0,0.878],[2750,1.0,0.878],[2800,1.0,0.878],[2850,1.0,0.878],[2900,1.0,0.877],[2950,1.0,0.877],[3000,1.0,0.877]],"20% noise":[[1,0.468,0.534],[2,0.572,0.56],[5,0.795,0.74],[10,0.855,0.772],[20,0.93,0.784],[30,0.988,0.734],[40,1.0,0.72],[50,1.0,0.712],[60,1.0,0.706],[70,1.0,0.704],[80,1.0,0.706],[90,1.0,0.702],[100,1.0,0.702],[150,1.0,0.7],[200,1.0,0.7],[250,1.0,0.698],[300,1.0,0.697],[350,1.0,0.695],[400,1.0,0.694],[450,1.0,0.694],[500,1.0,0.694],[550,1.0,0.693],[600,1.0,0.692],[650,1.0,0.693],[700,1.0,0.692],[750,1.0,0.693],[800,1.0,0.693],[850,1.0,0.692],[900,1.0,0.692],[950,1.0,0.69],[1000,1.0,0.692],[1050,1.0,0.691],[1100,1.0,0.691],[1150,1.0,0.692],[1200,1.0,0.692],[1250,1.0,0.692],[1300,1.0,0.692],[1350,1.0,0.693],[1400,1.0,0.693],[1450,1.0,0.693],[1500,1.0,0.693],[1550,1.0,0.693],[1600,1.0,0.693],[1650,1.0,0.692],[1700,1.0,0.692],[1750,1.0,0.692],[1800,1.0,0.692],[1850,1.0,0.692],[1900,1.0,0.692],[1950,1.0,0.692],[2000,1.0,0.692],[2050,1.0,0.692],[2100,1.0,0.692],[2150,1.0,0.692],[2200,1.0,0.692],[2250,1.0,0.692],[2300,1.0,0.692],[2350,1.0,0.691],[2400,1.0,0.692],[2450,1.0,0.692],[2500,1.0,0.692],[2550,1.0,0.692],[2600,1.0,0.692],[2650,1.0,0.691],[2700,1.0,0.691],[2750,1.0,0.691],[2800,1.0,0.691],[2850,1.0,0.691],[2900,1.0,0.691],[2950,1.0,0.691],[3000,1.0,0.691]],"40% noise":[[1,0.44,0.528],[2,0.578,0.536],[5,0.722,0.643],[10,0.765,0.635],[20,0.938,0.615],[30,0.992,0.602],[40,0.998,0.596],[50,1.0,0.594],[60,1.0,0.592],[70,1.0,0.592],[80,1.0,0.59],[90,1.0,0.593],[100,1.0,0.594],[150,1.0,0.59],[200,1.0,0.589],[250,1.0,0.59],[300,1.0,0.589],[350,1.0,0.588],[400,1.0,0.588],[450,1.0,0.588],[500,1.0,0.588],[550,1.0,0.588],[600,1.0,0.588],[650,1.0,0.588],[700,1.0,0.586],[750,1.0,0.586],[800,1.0,0.586],[850,1.0,0.586],[900,1.0,0.586],[950,1.0,0.586],[1000,1.0,0.587],[1050,1.0,0.588],[1100,1.0,0.588],[1150,1.0,0.588],[1200,1.0,0.588],[1250,1.0,0.588],[1300,1.0,0.588],[1350,1.0,0.588],[1400,1.0,0.587],[1450,1.0,0.586],[1500,1.0,0.588],[1550,1.0,0.588],[1600,1.0,0.588],[1650,1.0,0.588],[1700,1.0,0.588],[1750,1.0,0.588],[1800,1.0,0.587],[1850,1.0,0.587],[1900,1.0,0.587],[1950,1.0,0.587],[2000,1.0,0.587],[2050,1.0,0.587],[2100,1.0,0.587],[2150,1.0,0.587],[2200,1.0,0.586],[2250,1.0,0.586],[2300,1.0,0.586],[2350,1.0,0.586],[2400,1.0,0.586],[2450,1.0,0.586],[2500,1.0,0.586],[2550,1.0,0.586],[2600,1.0,0.586],[2650,1.0,0.586],[2700,1.0,0.586],[2750,1.0,0.586],[2800,1.0,0.586],[2850,1.0,0.586],[2900,1.0,0.586],[2950,1.0,0.586],[3000,1.0,0.586]],"random":[[1,0.502,0.491],[2,0.512,0.498],[5,0.698,0.501],[10,0.835,0.5],[20,0.97,0.508],[30,0.998,0.508],[40,1.0,0.514],[50,1.0,0.512],[60,1.0,0.513],[70,1.0,0.516],[80,1.0,0.514],[90,1.0,0.515],[100,1.0,0.514],[150,1.0,0.511],[200,1.0,0.509],[250,1.0,0.509],[300,1.0,0.507],[350,1.0,0.507],[400,1.0,0.506],[450,1.0,0.507],[500,1.0,0.507],[550,1.0,0.508],[600,1.0,0.509],[650,1.0,0.509],[700,1.0,0.508],[750,1.0,0.508],[800,1.0,0.506],[850,1.0,0.506],[900,1.0,0.505],[950,1.0,0.506],[1000,1.0,0.506],[1050,1.0,0.506],[1100,1.0,0.506],[1150,1.0,0.507],[1200,1.0,0.506],[1250,1.0,0.507],[1300,1.0,0.507],[1350,1.0,0.507],[1400,1.0,0.507],[1450,1.0,0.507],[1500,1.0,0.507],[1550,1.0,0.506],[1600,1.0,0.506],[1650,1.0,0.505],[1700,1.0,0.505],[1750,1.0,0.505],[1800,1.0,0.505],[1850,1.0,0.505],[1900,1.0,0.505],[1950,1.0,0.505],[2000,1.0,0.505],[2050,1.0,0.505],[2100,1.0,0.505],[2150,1.0,0.504],[2200,1.0,0.504],[2250,1.0,0.504],[2300,1.0,0.504],[2350,1.0,0.504],[2400,1.0,0.504],[2450,1.0,0.504],[2500,1.0,0.504],[2550,1.0,0.504],[2600,1.0,0.504],[2650,1.0,0.504],[2700,1.0,0.504],[2750,1.0,0.504],[2800,1.0,0.505],[2850,1.0,0.504],[2900,1.0,0.504],[2950,1.0,0.504],[3000,1.0,0.504]]};
  const RANDFIT = { "true": 16, "20% noise": 38, "40% noise": 41, "random": 33 };
  L.register("random-labels", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { run: "true" }; wire(root, S);
    const names = { "true": "true labels", "20% noise": "20% of labels flipped", "40% noise": "40% of labels flipped", "random": "random labels" };
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42), run = RANDLAB[S.run], lx = Math.log10;
      const B = pbox(0, lx(3000), 0.4, 1.02, 50, 26, W - 70, H - 72);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], fx: v => String(Math.round(Math.pow(10, v))), fy: v => fmt(v, 1), grid: true });
      label(k, "accuracy", B.left, B.top - 10, { size: 11, color: C.ink });
      label(k, "training step (log)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      k.setLineDash([5, 4]); k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1.2; k.beginPath(); k.moveTo(B.left, B.Y(0.5)); k.lineTo(B.left + B.width, B.Y(0.5)); k.stroke(); k.setLineDash([]);
      label(k, "chance", B.left + B.width - 6, B.Y(0.5) - 6, { align: "right", size: 11, color: C.muted });
      for (const nm of Object.keys(RANDLAB)) if (nm !== S.run) path(k, B, RANDLAB[nm].map(r => [lx(r[0]), r[2]]), alpha(C.data, 0.22), 1.4);
      path(k, B, run.map(r => [lx(r[0]), r[1]]), C.accent, 2.6); path(k, B, run.map(r => [lx(r[0]), r[2]]), C.data, 2.6);
      const ly = B.Y(0.43); label(k, "train", B.left + B.width - (nr ? 90 : 380), ly, { size: 11.5, color: C.accent }); label(k, "test", B.left + B.width - (nr ? 40 : 330), ly, { size: 11.5, color: C.data });
      if (!nr) label(k, "faint: test accuracy of the other runs", B.left + B.width - 6, ly, { align: "right", size: 11, color: C.muted });
      const fitAt = RANDFIT[S.run], last = run[run.length - 1];
      out.innerHTML = `${names[S.run]} · 400 training points, a width-256 ReLU network, Adam · training accuracy first reaches <b>100%</b> at step ${fitAt} · test accuracy after 3000 steps <b>${fmt(last[2], 3)}</b>` + (S.run === "random" ? " · it memorised: nothing about the labels carries over" : S.run === "true" ? " · the same capacity, used to generalise" : " · it fits the flipped labels too, and pays for it on test data");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Generalisation playground: benign overfitting of the minimum-norm interpolant ----------
  L.register("benign", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 5, lt: 0.7, sig: 0.5, lp: 3 }; knobs(root, S, 2);
    const n = 100, grid = []; for (let x = 1.1; x <= 4.51; x += 0.1) { const p = Math.round(Math.pow(10, x)); if (Math.abs(p - n) >= 4) grid.push(p); }
    let key = "", res = [], R = rng(11);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { if (el.dataset.k !== "lp") key = ""; }));
    function chol(A, m) { const Lm = new Float64Array(m * m); for (let i = 0; i < m; i++) for (let j = 0; j <= i; j++) { let s = A[i * m + j]; for (let t = 0; t < j; t++) s -= Lm[i * m + t] * Lm[j * m + t]; Lm[i * m + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / Lm[j * m + j]; } return Lm; }
    function solve(Lm, b, m) { const z = new Float64Array(m); for (let i = 0; i < m; i++) { let s = b[i]; for (let t = 0; t < i; t++) s -= Lm[i * m + t] * z[t]; z[i] = s / Lm[i * m + i]; } for (let i = m - 1; i >= 0; i--) { let s = z[i]; for (let t = i + 1; t < m; t++) s -= Lm[t * m + i] * z[t]; z[i] = s / Lm[i * m + i]; } return z; }
    const chi2 = df => { if (df > 60) { const c = 2 / (9 * df); return df * Math.pow(Math.max(0, 1 - c + gauss(R) * Math.sqrt(c)), 3); } let s = 0; for (let i = 0; i < df; i++) s += gauss(R) ** 2; return s; }; // Wilson-Hilferty for large df
    function risk(p) {
      const k = Math.round(S.k), tail = Math.pow(10, S.lt), eps = tail / (p - k), m = p - k, sw = 1 / Math.sqrt(k);
      if (m <= 0) return null;
      const Zs = Array.from({ length: n }, () => Float64Array.from({ length: k }, () => gauss(R)));
      const y = Zs.map(r => r.reduce((a, v) => a + v * sw, 0) + S.sig * gauss(R));
      if (p < n) { // least squares in p dimensions: explicit tail features
        const Zt = Array.from({ length: n }, () => Float64Array.from({ length: m }, () => gauss(R) * Math.sqrt(eps))), Z = Zs.map((r, i) => [...r, ...Zt[i]]);
        const G = new Float64Array(p * p), b = new Float64Array(p);
        for (let i = 0; i < n; i++) for (let a = 0; a < p; a++) { b[a] += Z[i][a] * y[i]; for (let c = 0; c <= a; c++) G[a * p + c] += Z[i][a] * Z[i][c]; }
        for (let a = 0; a < p; a++) for (let c = 0; c < a; c++) G[c * p + a] = G[a * p + c];
        const w = solve(chol(G, p), b, p); let r = 0; for (let a = 0; a < k; a++) r += (w[a] - sw) ** 2; for (let a = k; a < p; a++) r += eps * w[a] ** 2; return r;
      }
      // p > n: kernel form. The tail Gram matrix eps * G G^T is Wishart; sample it by Bartlett's decomposition when m >= n.
      const T = new Float64Array(n * n);
      if (m >= n) { const A = new Float64Array(n * n); for (let i = 0; i < n; i++) { A[i * n + i] = Math.sqrt(chi2(m - i)); for (let j = 0; j < i; j++) A[i * n + j] = gauss(R); } for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let t = 0; t <= j; t++) s += A[i * n + t] * A[j * n + t]; T[i * n + j] = T[j * n + i] = eps * s; } }
      else { const Gt = Array.from({ length: n }, () => Float64Array.from({ length: m }, () => gauss(R))); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let t = 0; t < m; t++) s += Gt[i][t] * Gt[j][t]; T[i * n + j] = T[j * n + i] = eps * s; } }
      const K = Float64Array.from(T); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = 0; for (let t = 0; t < k; t++) s += Zs[i][t] * Zs[j][t]; K[i * n + j] += s; }
      const al = solve(chol(K, n), y, n); let r = 0;
      for (let t = 0; t < k; t++) { let s = 0; for (let i = 0; i < n; i++) s += Zs[i][t] * al[i]; r += (s - sw) ** 2; }
      let q = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += T[i * n + j] * al[j]; q += al[i] * s; } return r + eps * q;
    }
    function draw() {
      const kk = `${Math.round(S.k)}:${S.lt}:${S.sig}`; if (kk !== key) { key = kk; res = []; R = rng(11); }
      const t0 = performance.now(); while (res.length < grid.length && performance.now() - t0 < 30) { const p = grid[res.length], v = [0, 1, 2, 3].map(() => risk(p)).filter(x => x !== null); res.push(v.length ? [p, v.reduce((a, b) => a + b, 0) / v.length] : null); }
      const k = Math.round(S.k), tail = Math.pow(10, S.lt), pc = Math.round(Math.pow(10, S.lp)), nr = narrowOf(cv), P = panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.5 }), g = P.k;
      const ok = root.querySelector('[data-out=k]'); if (ok) ok.textContent = k; const ot = root.querySelector('[data-out=lt]'); if (ot) ot.textContent = fmt(tail, 2); const op = root.querySelector('[data-out=lp]'); if (op) op.textContent = `p = ${pc}`;
      // left: the spectrum at the chosen p
      const eps = tail / Math.max(1, pc - k), A = pbox(0, 1, -6, 0.6, P.a.x + 44, P.a.y + 24, P.a.w - 56, P.a.h - 62);
      axes(g, A, { xs: [], ys: [-6, -4, -2, 0], fy: v => `1e${v}`, grid: true });
      label(g, `covariance eigenvalues at p = ${pc}`, A.left, A.top - 10, { size: 11, color: C.ink });
      const sw = A.width * 0.3; g.fillStyle = C.accent; for (let i = 0; i < k; i++) g.fillRect(A.left + 4 + i * (sw / k), A.Y(0), Math.max(2, sw / k - 3), A.Y(-6) - A.Y(0));
      g.fillStyle = alpha(C.data, 0.55); g.fillRect(A.left + sw + 10, A.Y(Math.log10(Math.max(eps, 1e-6))), A.width - sw - 14, A.Y(-6) - A.Y(Math.log10(Math.max(eps, 1e-6))));
      label(g, `${k} signal`, A.left + 4, A.Y(0) - 6, { size: 11, color: C.accent }); label(g, `${pc - k} tail, each ${eps.toExponential(1)}`, A.left + sw + 12, A.Y(Math.log10(Math.max(eps, 1e-6))) - 6, { size: 11, color: C.data });
      // right: excess risk against p
      const B = pbox(1.1, 4.5, -3, 1.5, P.b.x + 46, P.b.y + 24, P.b.w - 60, P.b.h - 62);
      axes(g, B, { xs: [2, 3, 4], ys: [-3, -2, -1, 0, 1], fx: v => `1e${v}`, fy: v => `1e${v}`, grid: true });
      label(g, nr ? `excess test risk, n = ${n} (log)` : `excess test risk of the minimum-norm fit, n = ${n} (log)`, B.left, B.top - 10, { size: 11, color: C.ink });
      label(g, "number of features p (log)", B.left + B.width, B.top + B.height + 30, { align: "right", size: 11 });
      const hl = (v, c, t, dy) => { g.setLineDash([5, 4]); g.strokeStyle = c; g.lineWidth = 1.2; g.beginPath(); g.moveTo(B.left, B.Y(v)); g.lineTo(B.left + B.width, B.Y(v)); g.stroke(); g.setLineDash([]); label(g, t, B.left + B.width - 6, B.Y(v) + dy, { align: "right", size: 11, color: c }); };
      hl(0, alpha(C.ink, 0.55), "predict 0: risk 1", -6); if (S.sig > 0.03) hl(Math.log10(S.sig ** 2), alpha(C.bad, 0.7), "noise variance σ²", 14);
      g.strokeStyle = alpha(C.muted, 0.6); g.beginPath(); g.moveTo(B.X(2), B.top); g.lineTo(B.X(2), B.top + B.height); g.stroke(); label(g, "p = n", B.X(2) + 4, B.top + 12, { size: 11, color: C.muted });
      const pts = res.filter(Boolean).map(([p, r]) => [Math.log10(p), Math.log10(Math.max(r, 1e-3))]);
      clip(g, B, () => { path(g, B, pts.filter(q => q[0] < 2), C.accent, 2.4); path(g, B, pts.filter(q => q[0] > 2), C.accent, 2.4); pts.forEach(([x, y]) => dot(g, B.X(x), B.Y(y), 3, C.accent, C.panel, 1)); });
      let near = null; res.forEach(r => { if (r && (!near || Math.abs(Math.log10(r[0]) - S.lp) < Math.abs(Math.log10(near[0]) - S.lp))) near = r; });
      if (near) dot(g, B.X(Math.log10(near[0])), B.Y(Math.log10(Math.max(near[1], 1e-3))), 7, C.accent, C.panel, 2.5);
      out.innerHTML = (res.length < grid.length ? `computing… ${res.length} of ${grid.length} sizes · ` : "") + (near ? `p = ${near[0]}: excess risk <b>${fmt(near[1], 3)}</b> (average of 4 draws)` : "") + ` · ${k} signal directions with eigenvalue 1 and the truth spread over them; ${Math.max(0, pc - k)} tail directions sharing total variance ${fmt(tail, 2)} · noise variance ${fmt(S.sig ** 2, 2)}` + (near && near[0] > 5 * n && near[1] < 0.25 * S.sig ** 2 ? " · <b>benign</b>: it fits every noisy label and still predicts well" : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
