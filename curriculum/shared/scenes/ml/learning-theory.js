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
})();
