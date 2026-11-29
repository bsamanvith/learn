// Tour and playground figures for stage 1 (linear regression, gradient descent, logistic and softmax regression).
// Each registers with learn.js. Tours use the small scenes; the chapters' Playground pages mount the "-lab" ones.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, tweenTo, stepTween, reduced, sigmoid } = L;
  const sum = a => a.reduce((s, v) => s + v, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgb(color) {
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = "#000"; probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
  }
  // Pointer dragging on a canvas: hit(x, y) -> thing or null; move(thing, x, y); tap(x, y) when nothing was hit.
  function drag(cv, { hit, move, tap = () => {}, end = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, moved = false, start = null;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => {
      const [x, y] = at(e); held = hit(x, y); moved = false; start = [x, y];
      cv.setPointerCapture(e.pointerId); e.preventDefault();
      if (held !== null) cv.style.cursor = "grabbing";
    });
    cv.addEventListener("pointermove", e => {
      const [x, y] = at(e);
      if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true;
      if (held !== null) { move(held, x, y); return; }
      if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "crosshair";
    });
    const stop = e => {
      if (!start) return;
      const [x, y] = at(e);
      if (held === null && !moved) tap(x, y);
      if (held !== null) end(held);
      held = null; start = null; cv.style.cursor = "";
    };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  const arrow = (k, x0, y0, x1, y1, color, lw = 2.5, head = 9) => {
    const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const h = Math.min(head, len * 0.45);
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.lineCap = "round";
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1 - h * 0.7 * Math.cos(a), y1 - h * 0.7 * Math.sin(a)); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - h * Math.cos(a - 0.42), y1 - h * Math.sin(a - 0.42)); k.lineTo(x1 - h * Math.cos(a + 0.42), y1 - h * Math.sin(a + 0.42)); k.closePath(); k.fill();
  };
  // Paint a field f(x, y) -> [weights per colour] as a low-resolution image under box B.
  function field(k, B, x0, x1, y0, y1, f, colors, { res = 4, strength = 0.42 } = {}) {
    const w = Math.max(1, Math.ceil(B.width / res)), h = Math.max(1, Math.ceil(B.height / res));
    const img = probe.createImageData(w, h), bg = rgb(C.panel), cs = colors.map(rgb);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + (i + 0.5) / w * (x1 - x0), y = y1 - (j + 0.5) / h * (y1 - y0);
      const ws = f(x, y); let r = 0, g = 0, b = 0;
      ws.forEach((p, c) => { r += p * cs[c][0]; g += p * cs[c][1]; b += p * cs[c][2]; });
      const s = strength, o = 4 * (j * w + i);
      img.data[o] = bg[0] + s * (r - bg[0]); img.data[o + 1] = bg[1] + s * (g - bg[1]); img.data[o + 2] = bg[2] + s * (b - bg[2]); img.data[o + 3] = 255;
    }
    const off = document.createElement("canvas"); off.width = w; off.height = h; off.getContext("2d").putImageData(img, 0, 0);
    k.save(); k.imageSmoothingEnabled = true; k.drawImage(off, B.left, B.top, B.width, B.height); k.restore();
  }
  // Marching squares for one level of f on a grid, stroked inside B.
  function contour(k, B, x0, x1, y0, y1, f, level, color, lw = 2, dash = null, n = 60) {
    const g = [];
    for (let j = 0; j <= n; j++) { g.push([]); for (let i = 0; i <= n; i++) g[j].push(f(x0 + i / n * (x1 - x0), y0 + j / n * (y1 - y0)) - level); }
    const P = (i, j) => [x0 + i / n * (x1 - x0), y0 + j / n * (y1 - y0)];
    const lerpP = (a, b, va, vb) => { const t = va / (va - vb); return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
    k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
    k.strokeStyle = color; k.lineWidth = lw; if (dash) k.setLineDash(dash); k.beginPath();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => g[b][a]), pts = [];
      for (let e = 0; e < 4; e++) { const a = e, b = (e + 1) % 4; if (isNaN(v[a]) || isNaN(v[b])) continue; if ((v[a] > 0) !== (v[b] > 0)) pts.push(lerpP(P(...c[a]), P(...c[b]), v[a], v[b])); }
      for (let p = 0; p + 1 < pts.length; p += 2) { k.moveTo(B.X(pts[p][0]), B.Y(pts[p][1])); k.lineTo(B.X(pts[p + 1][0]), B.Y(pts[p + 1][1])); }
    }
    k.stroke(); k.restore();
  }

  // ---------- least squares helpers ----------
  // Weighted least squares for a line: minimise sum c_i (w x_i + b - y_i)^2.
  function wls(xs, ys, c = xs.map(() => 1)) {
    const S = sum(c), mx = sum(xs.map((x, i) => c[i] * x)) / S, my = sum(ys.map((y, i) => c[i] * y)) / S;
    const sxx = sum(xs.map((x, i) => c[i] * (x - mx) ** 2)), sxy = sum(xs.map((x, i) => c[i] * (x - mx) * (ys[i] - my)));
    const w = sxx > 1e-12 ? sxy / sxx : 0;
    return { w, b: my - w * mx, mx, my };
  }
  // Fit under squared, absolute or Huber loss (the last two by iteratively reweighted least squares).
  function fitLine(xs, ys, loss, delta = 1) {
    let f = wls(xs, ys);
    if (loss === "squared" || xs.length < 2) return f;
    for (let it = 0; it < 80; it++) {
      const r = xs.map((x, i) => f.w * x + f.b - ys[i]);
      const c = r.map(v => loss === "absolute" ? 1 / Math.max(Math.abs(v), 1e-4) : Math.abs(v) <= delta ? 1 : delta / Math.abs(v));
      f = wls(xs, ys, c);
    }
    return f;
  }
  const START = [[1, 2.2], [2, 2.6], [3, 4.1], [4, 4.0], [5, 5.6], [6, 5.7], [7, 7.3], [8, 7.6], [9, 8.4]];

  // ---------- Linear regression tour: drag the points, the best line follows ----------
  L.register("lsq-drag", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    let pts = START.map(p => p.slice());
    let B = null;
    drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 16; pts.forEach((p, i) => { const d = Math.hypot(B.X(p[0]) - x, B.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i] = [clamp(B.x0 + (x - B.left) / B.width * 10, 0, 10), clamp(10 - (y - B.top) / B.height * 10, 0, 10)]; },
    });
    wire(root, {}, {
      outlier: () => { if (pts.length < 12) pts.push([8.5, 1.0]); },
      reset: () => { pts = START.map(p => p.slice()); },
    });
    function draw() {
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.85 : 0.5);
      B = box(0, 10, 0, 10, 36, 12, W - 48, H - 42); B.x0 = 0;
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 2, 4, 6, 8, 10], xl: "x →", yl: "y" });
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), f = wls(xs, ys);
      const r = xs.map((x, i) => f.w * x + f.b - ys[i]);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      // residual squares, drawn on the side away from the line's slope
      pts.forEach(([x, y], i) => {
        const side = Math.abs(B.Y(y) - B.Y(y + r[i]));
        k.fillStyle = alpha(C.accent, 0.13); k.strokeStyle = alpha(C.accent, 0.5); k.lineWidth = 1;
        const top = Math.min(B.Y(y), B.Y(y + r[i]));
        k.fillRect(B.X(x), top, side, side); k.strokeRect(B.X(x), top, side, side);
      });
      k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(B.X(0), B.Y(f.b)); k.lineTo(B.X(10), B.Y(10 * f.w + f.b)); k.stroke();
      k.restore();
      // the point of means
      k.strokeStyle = C.ink; k.lineWidth = 1.5; const mx = B.X(f.mx), my = B.Y(f.my);
      k.beginPath(); k.moveTo(mx - 7, my); k.lineTo(mx + 7, my); k.moveTo(mx, my - 7); k.lineTo(mx, my + 7); k.stroke();
      label(k, "(x̄, ȳ)", mx + 9, my + 18, { color: C.ink, size: 12 });
      pts.forEach(([x, y]) => dot(k, B.X(x), B.Y(y), 6, C.data, C.panel, 2));
      const mse = sum(r.map(v => v * v)) / r.length, my2 = sum(ys) / ys.length, vy = sum(ys.map(y => (y - my2) ** 2)) / ys.length;
      out.innerHTML = `ŷ = <b>${fmt(f.w, 2)}</b>·x ${f.b < 0 ? "−" : "+"} <b>${fmt(Math.abs(f.b), 2)}</b> · Σ residuals = <b>${fmt(Math.abs(sum(r)) < 5e-9 ? 0 : sum(r), 3)}</b> · MSE <b>${fmt(mse, 3)}</b> · R² <b>${fmt(vy > 1e-12 ? 1 - mse / vy : 1, 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Linear regression playground: three losses, and the noise each one assumes ----------
  L.register("lsq-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { loss: "squared", show: "all" };
    let pts = START.map(p => p.slice()), A = null;
    const toData = (x, y) => [clamp((x - A.left) / A.width * 10, 0, 10), clamp(10 - (y - A.top) / A.height * 10, 0, 10)];
    drag(cv, {
      hit: (x, y) => { if (!A) return null; let best = null, bd = 14; pts.forEach((p, i) => { const d = Math.hypot(A.X(p[0]) - x, A.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i] = toData(x, y); },
      tap: (x, y) => { if (A && x >= A.left && x <= A.left + A.width && y >= A.top && y <= A.top + A.height && pts.length < 60) pts.push(toData(x, y)); },
    });
    wire(root, S, {
      outlier: () => { const r = Math.random; pts.push([7 + 2.5 * r(), 0.3 + 1.2 * r()]); },
      undo: () => { if (pts.length > 2) pts.pop(); },
      clear: () => { pts = [[2, 3], [8, 7]]; },
      reset: () => { pts = START.map(p => p.slice()); },
      noisy: () => { const r = rng(Math.floor(Math.random() * 1e6)); pts = Array.from({ length: 30 }, () => { const x = 0.5 + 9 * r(); return [x, clamp(1 + 0.8 * x + 0.9 * gauss(r), 0, 10)]; }); },
    });
    const COL = { squared: () => C.accent, absolute: () => C.data, huber: () => css("--event-both") || C.class1 };
    function draw() {
      const P = panes(cv, { frac: 0.6, wide: 0.48, narrow: 1.25 }), k = P.k;
      A = boxIn(P.a, 0, 10, 0, 10, 30, 10, 8, 30);
      axes(k, A, { xs: [0, 5, 10], ys: [0, 5, 10], xl: "x →", yl: "y" });
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const fits = Object.fromEntries(["squared", "absolute", "huber"].map(l => [l, fitLine(xs, ys, l)]));
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      for (const l of ["squared", "absolute", "huber"]) {
        if (S.show !== "all" && l !== S.loss) continue;
        const f = fits[l], on = l === S.loss;
        k.strokeStyle = on ? COL[l]() : alpha(COL[l](), 0.55); k.lineWidth = on ? 3.2 : 1.8; k.setLineDash(on ? [] : [6, 5]);
        k.beginPath(); k.moveTo(A.X(0), A.Y(f.b)); k.lineTo(A.X(10), A.Y(10 * f.w + f.b)); k.stroke(); k.setLineDash([]);
      }
      const f = fits[S.loss];
      pts.forEach(([x, y]) => { k.strokeStyle = alpha(COL[S.loss](), 0.4); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(x), A.Y(y)); k.lineTo(A.X(x), A.Y(f.w * x + f.b)); k.stroke(); });
      k.restore();
      pts.forEach(([x, y]) => dot(k, A.X(x), A.Y(y), 5, C.data, C.panel, 1.5));
      if (S.show === "all") ["squared", "absolute", "huber"].forEach((l, i) => label(k, (l === S.loss ? "● " : "○ ") + l, A.left + 10, A.top + 26 + 16 * i, { color: COL[l](), size: 12, base: "middle" }));
      // right: residual histogram and the noise density this loss is the maximum likelihood for
      const r = xs.map((x, i) => ys[i] - (f.w * x + f.b));
      const span = Math.max(2, ...r.map(Math.abs)) * 1.1, bins = 15, h = new Array(bins).fill(0);
      r.forEach(v => { const b = Math.floor((v + span) / (2 * span) * bins); if (b >= 0 && b < bins) h[b]++; });
      const dens = h.map(c => c / (r.length * 2 * span / bins));
      const s2 = sum(r.map(v => v * v)) / r.length, bl = sum(r.map(Math.abs)) / r.length;
      const gaussD = v => Math.exp(-v * v / (2 * s2)) / Math.sqrt(2 * Math.PI * s2), lapD = v => Math.exp(-Math.abs(v) / bl) / (2 * bl);
      const top = Math.max(0.05, ...dens, gaussD(0), lapD(0)) * 1.1;
      const R = boxIn(P.b, -span, span, 0, top, 34, 16, 8, 34);
      axes(k, R, { xs: [-Math.round(span), 0, Math.round(span)], ys: [], xl: "residual y − ŷ", yl: "density" });
      dens.forEach((d, i) => { const x0 = -span + i * 2 * span / bins; k.fillStyle = alpha(C.data, 0.35); k.fillRect(R.X(x0) + 1, R.Y(d), R.X(x0 + 2 * span / bins) - R.X(x0) - 2, R.Y(0) - R.Y(d)); });
      if (S.loss === "squared") curve(k, R, gaussD, -span, span, C.accent, 2.5);
      else if (S.loss === "absolute") curve(k, R, lapD, -span, span, C.data, 2.5);
      else { curve(k, R, gaussD, -span, span, alpha(C.accent, 0.6), 1.5, { dash: [4, 4] }); curve(k, R, lapD, -span, span, alpha(C.data, 0.6), 1.5, { dash: [4, 4] }); }
      label(k, S.loss === "squared" ? "Gaussian, σ² = MSE" : S.loss === "absolute" ? "Laplace, b = mean |r|" : "Huber: Gaussian centre, Laplace tails", R.left + 4, R.top + 18, { base: "top", size: 11, color: C.ink });
      const loss = S.loss === "squared" ? s2 : S.loss === "absolute" ? bl : sum(r.map(v => Math.abs(v) <= 1 ? v * v / 2 : Math.abs(v) - 0.5)) / r.length;
      out.innerHTML = `${pts.length} points · ${S.loss} fit: ŷ = <b>${fmt(f.w, 2)}</b>·x ${f.b < 0 ? "−" : "+"} <b>${fmt(Math.abs(f.b), 2)}</b> · mean loss <b>${fmt(loss, 3)}</b> · median residual <b>${fmt([...r].sort((a, b) => a - b)[Math.floor(r.length / 2)], 2)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Gradient descent tour: one curvature, one step size, three behaviours ----------
  L.register("gd-1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { r: 0.4, t: 0, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { r05: () => tweenTo(S, { r: 0.5 }), r1: () => tweenTo(S, { r: 1 }), r15: () => tweenTo(S, { r: 1.5 }), r21: () => tweenTo(S, { r: 2.05 }) });
    const w0 = -2.4, K = 14;
    function draw() {
      const P = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.15 }), k = P.k;
      const q = 1 - S.r, ws = [w0]; for (let i = 0; i < K; i++) ws.push(q * ws[i]);
      const A = boxIn(P.a, -3.2, 3.2, -0.3, 5.6, 14, 14, 10, 28);
      curve(k, A, w => w * w / 2, -3.2, 3.2, C.data, 2.5);
      label(k, "J(w) = ½λw²", A.left + 6, A.top + 6, { base: "top", size: 12, color: C.data });
      const shownSteps = Math.min(K, Math.floor(S.t / 520));
      for (let i = 0; i < shownSteps; i++) {
        const a = ws[i], b = ws[i + 1]; if (Math.abs(b) > 3.3 || Math.abs(a) > 3.3) break;
        arrow(k, A.X(a), A.Y(a * a / 2), A.X(b), A.Y(b * b / 2), alpha(C.accent, 0.4 + 0.6 * (i + 1) / (shownSteps + 1)), 2, 8);
      }
      for (let i = 0; i <= shownSteps; i++) if (Math.abs(ws[i]) <= 3.3) dot(k, A.X(ws[i]), A.Y(ws[i] ** 2 / 2), i === shownSteps ? 6 : 3.5, i === shownSteps ? C.accent : C.panel, C.accent, 2);
      k.strokeStyle = alpha(C.muted, 0.6); k.setLineDash([3, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(0), A.top); k.lineTo(A.X(0), A.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "w*", A.X(0) + 4, A.Y(0) + 14, { size: 11 });
      // right: distance to the minimum on a log scale
      const B = boxIn(P.b, 0, K, -6, 2, 40, 14, 10, 34);
      axes(k, B, { xs: [0, 5, 10], ys: [-6, -4, -2, 0, 2], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step k →", yl: "|w_k − w*|", grid: true });
      const lg = v => Math.log10(Math.max(1e-7, Math.abs(v)));
      path(k, B, ws.map((w, i) => [i, clamp(lg(w), -6.5, 2.5)]), alpha(C.accent, 0.35), 1.5, [3, 4]);
      ws.slice(0, shownSteps + 1).forEach((w, i) => dot(k, B.X(i), B.Y(clamp(lg(w), -6.5, 2.5)), 3.5, C.accent));
      const regime = S.r < 0.98 ? "creeps in from one side" : S.r <= 1.02 ? "lands on the minimum in one step" : S.r < 2 ? "overshoots, flips sides, still converges" : S.r <= 2.0001 ? "bounces forever" : "overshoots more each time: diverges";
      out.innerHTML = `η·λ = <b>${fmt(S.r, 2)}</b> · each step multiplies the error by 1 − ηλ = <b>${fmt(q, 2)}</b> · ${regime}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); S.t = (S.t + dt) % (520 * (K + 4)); if (S.tween) S.t = 0; draw(); } };
  });

  // ---------- Gradient descent playground: condition number, step size, momentum, and the rate ----------
  L.register("gd-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lk: 1, f: 0.5, beta: 0, tween: null };
    const show = knobs(root, S, 2);
    const kOut = root.querySelector("[data-out=kappa]");
    let start = [-2.6, 1.8], A = null, t = 0;
    const th = Math.PI / 6, c = Math.cos(th), s = Math.sin(th);
    const lam = () => { const kap = Math.pow(10, S.lk); return [1, 1 / kap]; }; // lambda_max = 1
    const J = (x, y, l) => { const u = c * x + s * y, v = -s * x + c * y; return 0.5 * (l[0] * u * u + l[1] * v * v); };
    const grad = (x, y, l) => { const u = c * x + s * y, v = -s * x + c * y, gu = l[0] * u, gv = l[1] * v; return [c * gu - s * gv, s * gu + c * gv]; };
    drag(cv, { hit: () => null, move: () => {}, tap: (x, y) => { if (A && x < A.left + A.width) { start = [clamp(A.x0 + (x - A.left) / A.width * (A.x1 - A.x0), -3, 3), clamp(A.y1 - (y - A.top) / A.height * (A.y1 - A.y0), -3, 3)]; t = 0; } } });
    wire(root, S, {
      best: () => { const l = lam(); tweenTo(S, { f: (2 / (l[0] + l[1])) / 2, beta: 0 }); t = 0; },
      heavy: () => { const kap = Math.pow(10, S.lk), sq = Math.sqrt(kap); const b = ((sq - 1) / (sq + 1)) ** 2, eta = (2 / (1 + 1 / sq)) ** 2; tweenTo(S, { f: eta / 2, beta: b }); t = 0; },
      replay: () => { t = 0; },
    });
    function run(l) {
      const eta = 2 * S.f, pts = [start.slice()], Js = [J(...start, l)]; let v = [0, 0], p = start.slice();
      for (let i = 0; i < 400; i++) {
        const g = grad(p[0], p[1], l);
        v = [S.beta * v[0] - eta * g[0], S.beta * v[1] - eta * g[1]];
        p = [p[0] + v[0], p[1] + v[1]]; pts.push(p.slice()); Js.push(J(p[0], p[1], l));
        if (!isFinite(Js[Js.length - 1]) || Js[Js.length - 1] > 1e6) break;
      }
      return { pts, Js };
    }
    function draw() {
      const l = lam(), kap = 1 / l[1], R = run(l), eta = 2 * S.f;
      if (kOut) kOut.textContent = fmt(kap, kap < 10 ? 1 : 0);
      const P = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.3 }), k = P.k;
      const side = Math.min(P.a.w, P.a.h);
      A = box(-3, 3, -3, 3, P.a.x + (P.a.w - side) / 2, P.a.y, side, side); A.x0 = -3; A.x1 = 3; A.y0 = -3; A.y1 = 3;
      k.fillStyle = C.panel; k.fillRect(A.left, A.top, A.width, A.height);
      const J0 = J(...start, l);
      for (let e = -3; e <= 1; e += 0.5) contour(k, A, -3, 3, -3, 3, (x, y) => Math.log10(J(x, y, l) + 1e-9), Math.log10(J0) + e, alpha(C.muted, 0.35), 1, null, 70);
      // eigen-directions
      k.strokeStyle = alpha(C.ink, 0.25); k.setLineDash([4, 5]); k.lineWidth = 1;
      k.beginPath(); k.moveTo(A.X(-3 * c), A.Y(-3 * s)); k.lineTo(A.X(3 * c), A.Y(3 * s)); k.moveTo(A.X(3 * s), A.Y(-3 * c)); k.lineTo(A.X(-3 * s), A.Y(3 * c)); k.stroke(); k.setLineDash([]);
      label(k, "steep (λ = 1)", A.X(2.6 * c), A.Y(2.6 * s) - 8, { size: 11, align: "center" });
      label(k, `flat (λ = 1/κ)`, A.X(-2.5 * s), A.Y(2.5 * c) - 6, { size: 11, align: "center" });
      const n = Math.min(R.pts.length, 1 + Math.floor(t / 60));
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      R.pts.slice(0, n).forEach(([x, y], i) => i ? k.lineTo(A.X(x), A.Y(y)) : k.moveTo(A.X(x), A.Y(y))); k.stroke();
      R.pts.slice(0, Math.min(n, 40)).forEach(([x, y]) => dot(k, A.X(x), A.Y(y), 2.5, C.accent));
      k.restore();
      dot(k, A.X(start[0]), A.Y(start[1]), 6, C.panel, C.accent, 2.5);
      dot(k, A.X(0), A.Y(0), 4, C.ink);
      // right: log J against step, with the theoretical rate for plain gradient descent
      const B = boxIn(P.b, 0, 200, -12, 1, 40, 14, 10, 34);
      axes(k, B, { xs: [0, 50, 100, 150, 200], ys: [-12, -8, -4, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step k →", yl: "J(w_k) / J(w_0)", grid: true });
      const lg = v => clamp(Math.log10(Math.max(1e-13, v / J0)), -12.5, 1.5);
      path(k, B, R.Js.slice(0, Math.min(n, 201)).map((v, i) => [i, lg(v)]), C.accent, 2.2);
      const rho = Math.max(Math.abs(1 - eta * l[0]), Math.abs(1 - eta * l[1]));
      if (S.beta === 0 && rho < 1) { const kEnd = rho < 1e-6 ? 1 : Math.min(200, -12.5 / (2 * Math.log10(rho))); path(k, B, [[0, 0], [kEnd, 2 * kEnd * Math.log10(Math.max(rho, 1e-7))]], alpha(C.ink, 0.5), 1.2, [5, 4]); }
      label(k, S.beta === 0 ? "dashed: ρ^(2k), ρ = max |1 − ηλ|" : "momentum on: no simple dashed bound", B.left + B.width, B.top + 4, { align: "right", base: "top", size: 11 });
      const hit = R.Js.findIndex(v => v / J0 < 1e-6);
      const diverged = !isFinite(R.Js[R.Js.length - 1]) || R.Js[R.Js.length - 1] > J0 * 10;
      out.innerHTML = `κ = <b>${fmt(kap, 1)}</b> · η = <b>${fmt(eta, 2)}</b> (stable below 2/λ_max = 2) · β = <b>${fmt(S.beta, 2)}</b> · ${diverged ? "<b>diverges</b>" : hit < 0 ? "not at 10⁻⁶ after 400 steps" : `J down by 10⁻⁶ after <b>${hit}</b> steps`}${S.beta === 0 && !diverged ? ` · ρ = <b>${fmt(rho, 3)}</b>` : ""}`;
    }
    return { el: root, tick(dt) { if (S.tween) t = 0; stepTween(S, dt, show); t += dt; draw(); } };
  });

  // ---------- Logistic regression tour: separable data and weights that never stop growing ----------
  L.register("logit-sep", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 0, overlap: false };
    const base = [[-2.6, 0], [-1.9, 0], [-1.3, 0], [-0.7, 0], [-0.35, 0], [0.4, 1], [0.8, 1], [1.4, 1], [2.1, 1], [2.7, 1]];
    let st;
    const reset = () => { st = { w: 0.2, b: 0, it: 0, hist: [] }; };
    reset();
    const data = () => S.overlap ? base.map((p, i) => i === 4 ? [0.9, 0] : p) : base;
    wire(root, S, { restart: reset }, () => reset());
    root.querySelector("[data-act=overlap]")?.addEventListener("click", e => { S.overlap = !S.overlap; e.currentTarget.setAttribute("aria-pressed", String(S.overlap)); reset(); });
    function step() {
      const D = data(); let gw = 0, gb = 0;
      for (const [x, y] of D) { const p = sigmoid(st.w * x + st.b); gw += (p - y) * x; gb += p - y; }
      gw = gw / D.length + S.lam * st.w; gb /= D.length;
      st.w -= 1.0 * gw; st.b -= 1.0 * gb; st.it++;
      if (st.it % 4 === 0) st.hist.push([Math.log10(st.it), Math.abs(st.w)]);
    }
    function loss() { const D = data(); return sum(D.map(([x, y]) => { const z = st.w * x + st.b; return Math.log(1 + Math.exp(-Math.abs(z))) + Math.max(z, 0) - y * z; })) / D.length + S.lam / 2 * st.w * st.w; }
    function draw() {
      const P = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.15 }), k = P.k, D = data();
      const A = boxIn(P.a, -3, 3, -0.1, 1.1, 30, 12, 8, 30);
      axes(k, A, { xs: [-2, 0, 2], ys: [0, 0.5, 1], xl: "x →", yl: "p(y = 1 | x)" });
      curve(k, A, x => sigmoid(st.w * x + st.b), -3, 3, C.accent, 3, { n: 300 });
      D.forEach(([x, y]) => dot(k, A.X(x), A.Y(y), 6, y ? C.class1 : C.data, C.panel, 2));
      const B = boxIn(P.b, 0, 4, 0, 14, 34, 12, 8, 34);
      axes(k, B, { xs: [0, 1, 2, 3, 4], fx: v => `10${"⁰¹²³⁴"[v]}`, ys: [0, 5, 10], xl: "iteration (log scale) →", yl: "|w|", grid: true });
      path(k, B, st.hist.map(([a, b]) => [a, Math.min(b, 14)]), C.accent, 2.2);
      const sep = !S.overlap;
      out.innerHTML = `iteration <b>${st.it}</b> · w = <b>${fmt(st.w, 2)}</b> · loss <b>${fmt(loss(), 4)}</b> · ${sep && S.lam === 0 ? "separable, no penalty: |w| grows like log t, forever" : S.lam > 0 ? "the penalty λ|w|²/2 caps the weight" : "overlapping classes: a finite best w exists"}`;
    }
    return { el: root, tick(dt) { const n = st.it < 200 ? 2 : st.it < 2000 ? 12 : st.it < 9000 ? 40 : 0; for (let i = 0; i < n; i++) step(); draw(); } };
  });

  // ---------- 2D classifier datasets ----------
  function blobs(seed, centres, n, spread) {
    const r = rng(seed), X = [], Y = [];
    centres.forEach((c, k) => { for (let i = 0; i < n; i++) { X.push([c[0] + spread * gauss(r), c[1] + spread * gauss(r)]); Y.push(k); } });
    return { X, Y };
  }
  const SETS2 = {
    blobs: () => blobs(3, [[-1, -0.6], [1, 0.7]], 30, 0.6),
    overlap: () => blobs(5, [[-0.5, -0.3], [0.5, 0.4]], 40, 0.75),
    separable: () => blobs(8, [[-1.3, -0.4], [1.3, 0.5]], 25, 0.35),
    xor: () => { const r = rng(9), X = [], Y = []; for (let i = 0; i < 80; i++) { const a = 3.4 * r() - 1.7, b = 3.4 * r() - 1.7; X.push([a, b]); Y.push(a * b > 0 ? 1 : 0); } return { X, Y }; },
  };
  const SETS3 = {
    three: () => blobs(4, [[-1.2, -0.8], [1.2, -0.7], [0, 1.2]], 25, 0.5),
    tight: () => blobs(6, [[-0.6, -0.4], [0.6, -0.4], [0, 0.5]], 30, 0.45),
    line: () => blobs(7, [[-1.5, 0], [0, 0], [1.5, 0]], 22, 0.38),
  };

  // ---------- Logistic regression playground ----------
  L.register("logreg-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { set: "blobs", cls: 1, ll: -4, paused: false, tween: null };
    const show = knobs(root, S, 1), lamOut = root.querySelector("[data-out=lam]");
    let D, m, it, A;
    const load = () => { D = SETS2[S.set](); m = { w: [0, 0], b: 0 }; it = 0; };
    load();
    wire(root, S, { reset: () => { m = { w: [0, 0], b: 0 }; it = 0; }, pause: e => { S.paused = !S.paused; e.currentTarget.textContent = S.paused ? "Resume" : "Pause"; } }, key => { if (key === "set") load(); });
    drag(cv, {
      hit: (x, y) => { if (!A) return null; let best = null, bd = 12; D.X.forEach((p, i) => { const d = Math.hypot(A.X(p[0]) - x, A.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { D.X[i] = [clamp(-2.5 + (x - A.left) / A.width * 5, -2.5, 2.5), clamp(2.5 - (y - A.top) / A.height * 5, -2.5, 2.5)]; },
      tap: (x, y) => { if (A && x >= A.left && x <= A.left + A.width && y <= A.top + A.height) { D.X.push([-2.5 + (x - A.left) / A.width * 5, 2.5 - (y - A.top) / A.height * 5]); D.Y.push(S.cls); } },
    });
    const lam = () => S.ll <= -4 ? 0 : Math.pow(10, S.ll);
    function step(lr = 0.8) {
      const n = D.X.length; let g0 = 0, g1 = 0, gb = 0;
      D.X.forEach((x, i) => { const p = sigmoid(m.w[0] * x[0] + m.w[1] * x[1] + m.b) - D.Y[i]; g0 += p * x[0]; g1 += p * x[1]; gb += p; });
      const l = lam();
      m.w[0] -= lr * (g0 / n + l * m.w[0]); m.w[1] -= lr * (g1 / n + l * m.w[1]); m.b -= lr * gb / n; it++;
    }
    const prob = (x, y) => sigmoid(m.w[0] * x + m.w[1] * y + m.b);
    function draw() {
      if (lamOut) lamOut.textContent = lam() === 0 ? "0" : lam().toExponential(0);
      const P = panes(cv, { frac: 0.62, wide: 0.5, narrow: 1.3 }), k = P.k;
      const side = Math.min(P.a.w, P.a.h);
      A = box(-2.5, 2.5, -2.5, 2.5, P.a.x, P.a.y, side, side);
      field(k, A, -2.5, 2.5, -2.5, 2.5, (x, y) => { const p = prob(x, y); return [1 - p, p]; }, [C.data, C.class1]);
      contour(k, A, -2.5, 2.5, -2.5, 2.5, prob, 0.5, C.ink, 2);
      contour(k, A, -2.5, 2.5, -2.5, 2.5, prob, 0.1, alpha(C.ink, 0.45), 1, [4, 4]);
      contour(k, A, -2.5, 2.5, -2.5, 2.5, prob, 0.9, alpha(C.ink, 0.45), 1, [4, 4]);
      D.X.forEach((p, i) => { const cl = D.Y[i]; if (cl) dot(k, A.X(p[0]), A.Y(p[1]), 5, C.class1, C.panel, 1.5); else { k.fillStyle = C.data; k.strokeStyle = C.panel; k.lineWidth = 1.5; k.fillRect(A.X(p[0]) - 4.5, A.Y(p[1]) - 4.5, 9, 9); k.strokeRect(A.X(p[0]) - 4.5, A.Y(p[1]) - 4.5, 9, 9); } });
      // right: what the model is, in numbers
      const n = D.X.length; let ll = 0, acc = 0;
      D.X.forEach((x, i) => { const p = clamp(prob(...x), 1e-12, 1 - 1e-12); ll -= D.Y[i] ? Math.log(p) : Math.log(1 - p); acc += (p > 0.5) === (D.Y[i] === 1) ? 1 : 0; });
      const norm = Math.hypot(...m.w), bx = P.b.x + 8, by = P.b.y + 10;
      const lines = [["iterations", String(it)], ["w₁, w₂", `${fmt(m.w[0], 2)}, ${fmt(m.w[1], 2)}`], ["b", fmt(m.b, 2)], ["|w|", fmt(norm, 2)], ["log-loss", fmt(ll / n, 4)], ["accuracy", `${fmt(100 * acc / n, 1)}%`], ["margin width", norm > 1e-6 ? `${fmt(2 * Math.log(9) / norm, 2)} (p from 0.1 to 0.9)` : "—"]];
      lines.forEach(([a, b], j) => { label(k, a, bx, by + 22 * j, { size: 12, base: "top" }); label(k, b, bx + 110, by + 22 * j, { size: 12.5, base: "top", color: C.ink }); });
      const note = S.set === "xor" ? "A line cannot split XOR: the best it can do is p ≈ ½ everywhere. Hidden layers fix this (the MLP chapter)." : lam() === 0 && acc === n && norm > 6 ? "Every point is right and λ = 0, so log-loss keeps falling by making w longer: the 0.1–0.9 band shrinks to a line." : lam() > 0 ? "The penalty λ|w|²/2 holds |w| finite, so probabilities stay honest." : "";
      if (note) { k.font = `12px ${C.body}`; wrap(k, note, bx, by + 22 * lines.length + 12, P.b.w - 16, 17, C.muted); }
      out.innerHTML = `Click to add a point of the chosen class; drag a point to move it. Solid line p = 0.5, dashed p = 0.1 and 0.9.`;
    }
    function wrap(k, text, x, y, w, lh, color) { k.fillStyle = color; k.textBaseline = "top"; let line = ""; for (const word of text.split(" ")) { const t = line ? line + " " + word : word; if (k.measureText(t).width > w && line) { k.fillText(line, x, y); y += lh; line = word; } else line = t; } if (line) k.fillText(line, x, y); }
    return { el: root, tick() { if (!S.paused && !document.hidden) for (let i = 0; i < 6; i++) step(); draw(); } };
  });

  // ---------- Softmax tour: drag the logits, watch probabilities, loss and the p − y gradient ----------
  L.register("ce-grad", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const names = ["cat", "dog", "fox", "owl"];
    const S = { z: [2.0, 1.0, 0.2, -1.0], y: 1, T: 1, tween: null };
    const show = knobs(root, S, 2);
    let A = null;
    const softmax = (z, T) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = sum(e); return e.map(v => v / s); };
    wire(root, S, { shift: () => { S.z = S.z.map(v => clamp(v + 1, -4, 4)); }, unshift: () => { S.z = S.z.map(v => clamp(v - 1, -4, 4)); }, step: () => { const p = softmax(S.z, S.T); S.z = S.z.map((v, i) => clamp(v - 1.5 * (p[i] - (i === S.y ? 1 : 0)) / S.T, -4, 4)); } }, () => {});
    drag(cv, {
      hit: (x, y) => { if (!A) return null; const i = Math.floor((x - A.left) / (A.width / 4)); return i >= 0 && i < 4 && y >= A.top - 10 && y <= A.top + A.height + 10 ? i : null; },
      move: (i, x, y) => { S.z[i] = clamp(4 - (y - A.top) / A.height * 8, -4, 4); },
      tap: (x, y) => {},
    });
    root.querySelectorAll("[data-target]").forEach(b => b.addEventListener("click", () => { S.y = +b.dataset.target; paintT(); }));
    const paintT = () => root.querySelectorAll("[data-target]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.target === S.y)));
    paintT();
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.2 }), k = P.k, p = softmax(S.z, S.T);
      A = boxIn(P.a, 0, 4, -4, 4, 30, 22, 8, 32);
      axes(k, A, { ys: [-4, -2, 0, 2, 4], yl: "logit z (drag)" });
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      const bw = A.width / 4;
      S.z.forEach((z, i) => {
        const x = A.left + i * bw + bw * 0.22, w = bw * 0.56;
        k.fillStyle = alpha(i === S.y ? C.class1 : C.data, 0.55); k.fillRect(x, Math.min(A.Y(z), A.Y(0)), w, Math.abs(A.Y(z) - A.Y(0)));
        k.fillStyle = C.ink; k.fillRect(x - 3, A.Y(z) - 2, w + 6, 4);
        const g = (p[i] - (i === S.y ? 1 : 0)) / S.T; // dL/dz_i
        if (Math.abs(g) > 0.01) arrow(k, x + w + 10, A.Y(z), x + w + 10, A.Y(clamp(z - 1.6 * g, -4.4, 4.4)), C.accent, 2.5, 8);
        label(k, names[i], x + w / 2, A.top + A.height + 16, { align: "center", size: 12, color: i === S.y ? C.class1 : C.muted });
      });
      label(k, "arrows: −∂L/∂z = y − p", A.left + 50, A.top - 12, { size: 11, color: C.accent, base: "middle" });
      const B = boxIn(P.b, 0, 4, 0, 1, 30, 22, 8, 32);
      axes(k, B, { ys: [0, 0.5, 1], yl: "probability p = softmax(z / T)" });
      p.forEach((v, i) => {
        const x = B.left + i * bw * B.width / A.width + B.width / 4 * 0.22, w = B.width / 4 * 0.56;
        k.fillStyle = i === S.y ? C.class1 : alpha(C.data, 0.7); k.fillRect(x, B.Y(v), w, B.Y(0) - B.Y(v));
        label(k, fmt(v, 2), x + w / 2, B.Y(v) - 6, { align: "center", size: 11.5, color: C.ink });
        label(k, names[i], x + w / 2, B.top + B.height + 16, { align: "center", size: 12, color: i === S.y ? C.class1 : C.muted });
      });
      out.innerHTML = `true class <b>${names[S.y]}</b> · loss −log p<sub>y</sub> = <b>${fmt(-Math.log(p[S.y]), 3)}</b> · Σp = <b>${fmt(sum(p), 3)}</b> · T = <b>${fmt(S.T, 2)}</b> · entropy <b>${fmt(-sum(p.map(v => v > 0 ? v * Math.log(v) : 0)), 3)}</b> nats`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Softmax playground: three classes, live training, temperature and label smoothing ----------
  L.register("softmax-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { set: "three", cls: 0, T: 1, eps: 0, paused: false, tween: null };
    const show = knobs(root, S, 2);
    let D, Wm, it, A;
    const reset = () => { Wm = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; it = 0; };
    const load = () => { D = SETS3[S.set](); reset(); };
    load();
    wire(root, S, { reset, pause: e => { S.paused = !S.paused; e.currentTarget.textContent = S.paused ? "Resume" : "Pause"; } }, key => { if (key === "set") load(); });
    drag(cv, {
      hit: (x, y) => { if (!A) return null; let best = null, bd = 12; D.X.forEach((p, i) => { const d = Math.hypot(A.X(p[0]) - x, A.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { D.X[i] = [clamp(-2.5 + (x - A.left) / A.width * 5, -2.5, 2.5), clamp(2.5 - (y - A.top) / A.height * 5, -2.5, 2.5)]; },
      tap: (x, y) => { if (A && x >= A.left && x <= A.left + A.width && y <= A.top + A.height) { D.X.push([-2.5 + (x - A.left) / A.width * 5, 2.5 - (y - A.top) / A.height * 5]); D.Y.push(S.cls); } },
    });
    const logits = (x, y) => Wm.map(w => w[0] * x + w[1] * y + w[2]);
    const sm = (z, T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = sum(e); return e.map(v => v / s); };
    function step(lr = 0.5) {
      const n = D.X.length, G = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      D.X.forEach((x, i) => {
        const p = sm(logits(...x));
        for (let c = 0; c < 3; c++) { const t = (c === D.Y[i] ? 1 - S.eps : 0) + S.eps / 3, g = p[c] - t; G[c][0] += g * x[0]; G[c][1] += g * x[1]; G[c][2] += g; }
      });
      for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) Wm[c][j] -= lr * (G[c][j] / n + (j < 2 ? 1e-4 * Wm[c][j] : 0));
      it++;
    }
    function draw() {
      const cols = [C.data, C.class1, css("--event-both") || C.accent];
      const P = panes(cv, { frac: 0.62, wide: 0.5, narrow: 1.3 }), k = P.k;
      const side = Math.min(P.a.w, P.a.h);
      A = box(-2.5, 2.5, -2.5, 2.5, P.a.x, P.a.y, side, side);
      field(k, A, -2.5, 2.5, -2.5, 2.5, (x, y) => { const p = sm(logits(x, y), S.T), m = Math.max(...p); return p.map(v => v === m ? 0.25 + 0.75 * (3 * m - 1) / 2 : 0); }, cols, { strength: 0.55 });
      // pairwise boundaries: where two logits tie and beat the third
      for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
        const c3 = 3 - a - b;
        contour(k, A, -2.5, 2.5, -2.5, 2.5, (x, y) => { const z = logits(x, y); return Math.max(z[a], z[b]) >= z[c3] ? z[a] - z[b] : NaN; }, 0, alpha(C.ink, 0.8), 1.8, null, 80);
      }
      const shapes = [(x, y) => { k.fillRect(x - 4.5, y - 4.5, 9, 9); k.strokeRect(x - 4.5, y - 4.5, 9, 9); }, (x, y) => { k.beginPath(); k.arc(x, y, 5, 0, 7); k.fill(); k.stroke(); }, (x, y) => { k.beginPath(); k.moveTo(x, y - 6); k.lineTo(x + 5.5, y + 4); k.lineTo(x - 5.5, y + 4); k.closePath(); k.fill(); k.stroke(); }];
      D.X.forEach((p, i) => { k.fillStyle = cols[D.Y[i]]; k.strokeStyle = C.panel; k.lineWidth = 1.5; shapes[D.Y[i]](A.X(p[0]), A.Y(p[1])); });
      const n = D.X.length; let ce = 0, acc = 0, conf = 0;
      D.X.forEach((x, i) => { const p = sm(logits(...x), S.T); ce -= Math.log(Math.max(1e-12, p[D.Y[i]])); const m = Math.max(...p); conf += m; acc += p.indexOf(m) === D.Y[i] ? 1 : 0; });
      const bx = P.b.x + 8, by = P.b.y + 10;
      [["iterations", String(it)], ["cross-entropy", fmt(ce / n, 4)], ["accuracy", `${fmt(100 * acc / n, 1)}%`], ["mean confidence", fmt(conf / n, 3)], ["temperature T", fmt(S.T, 2)], ["label smoothing ε", fmt(S.eps, 2)]]
        .forEach(([a, b], j) => { label(k, a, bx, by + 22 * j, { size: 12, base: "top" }); label(k, b, bx + 130, by + 22 * j, { size: 12.5, base: "top", color: C.ink }); });
      k.font = `12px ${C.body}`; k.fillStyle = C.muted; k.textBaseline = "top";
      const note = "Region colour is the argmax; paler means less confident. Raise T to soften every prediction without moving a boundary. Smoothing ε stops the weights growing, because the target is never exactly one-hot.";
      let line = "", y = by + 22 * 6 + 12; for (const w of note.split(" ")) { const t = line ? line + " " + w : w; if (k.measureText(t).width > P.b.w - 16 && line) { k.fillText(line, bx, y); y += 17; line = w; } else line = t; } k.fillText(line, bx, y);
      out.innerHTML = `Click to add a point of the chosen class; drag points to move them. The three boundaries are where two logits tie, so they are straight and meet at one point.`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (!S.paused && !document.hidden) for (let i = 0; i < 5; i++) step(); draw(); } };
  });
})();
