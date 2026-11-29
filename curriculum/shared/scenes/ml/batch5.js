// Tour and playground figures for learning theory: PAC learning and VC dimension, Rademacher complexity,
// double descent and benign overfitting, and the neural tangent kernel. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); if (held !== null) move(held, x, y); });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "crosshair"; });
    const stop = () => { if (!start) return; if (held === null && !moved) tap(...start); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  function pbox(x0, x1, y0, y1, l, t, w, h) { const B = box(x0, x1, y0, y1, l, t, w, h); return Object.assign(B, { x0, x1, y0, y1, ix: px => x0 + (px - B.left) / B.width * (x1 - x0), iy: py => y1 - (py - B.top) / B.height * (y1 - y0) }); }
  function tall(P, f, gap = 26) { if (P.narrow) { const h = (P.H - gap) * f; P.a = { x: 0, y: 0, w: P.W, h }; P.b = { x: 0, y: h + gap, w: P.W, h: P.H - gap - h }; } return P; }
  function squareBox(p, x0, x1, y0, y1, pad = 10) { const s = Math.min(p.w, p.h) - 2 * pad, ox = p.x + (p.w - s) / 2, oy = p.y + (p.h - s) / 2; return pbox(x0, x1, y0, y1, ox, oy, s, s); }
  function frame(k, B, color = C.line, lw = 1) { k.strokeStyle = color; k.lineWidth = lw; k.strokeRect(B.left, B.top, B.width, B.height); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  // Solve A x = b for a small symmetric positive-definite A (Cholesky), with a jitter on the diagonal.
  function solveSPD(A, b, jit = 1e-10) {
    const n = b.length, M = A.map((r, i) => r.map((v, j) => v + (i === j ? jit : 0))), Lm = M.map(r => r.map(() => 0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = M[i][j]; for (let q = 0; q < j; q++) s -= Lm[i][q] * Lm[j][q]; Lm[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-300)) : s / Lm[j][j]; }
    const z = new Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let q = 0; q < i; q++) s -= Lm[i][q] * z[q]; z[i] = s / Lm[i][i]; }
    const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let q = i + 1; q < n; q++) s -= Lm[q][i] * x[q]; x[i] = s / Lm[i][i]; }
    return x;
  }
  const gram = (A, B) => A.map(r => B.map(s => r.reduce((t, v, i) => t + v * s[i], 0)));     // rows of A dotted with rows of B
  const relu = u => (u > 0 ? u : 0);
  function binom(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }

  // ---------- PAC and VC tour: which labellings can a line realise? ----------
  L.register("shatter-lines", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = {}; wire(root, S, { remove: () => { if (pts.length > 1) pts.pop(); }, reset: () => { pts = start.map(p => p.slice()); } });
    const start = [[-0.55, -0.45], [0.6, -0.5], [0.5, 0.55], [-0.5, 0.45]];
    let pts = start.map(p => p.slice()), B = null, cache = null;
    drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 16; pts.forEach((p, i) => { const d = Math.hypot(B.X(p[0]) - x, B.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i] = [clamp(B.ix(x), -0.95, 0.95), clamp(B.iy(y), -0.95, 0.95)]; },
      tap: (x, y) => { if (B && pts.length < 5 && x > B.left && x < B.left + B.width && y > B.top && y < B.top + B.height) pts.push([B.ix(x), B.iy(y)]); },
    });
    // The perceptron converges exactly when a labelling is linearly separable; it returns the line it found.
    function separate(lab) {
      const w = [0, 0, 0];
      for (let ep = 0; ep < 1500; ep++) {
        let bad = 0;
        pts.forEach((p, i) => { const s = lab[i] ? 1 : -1, v = w[0] * p[0] + w[1] * p[1] + w[2] * 0.5; if (s * v <= 0) { w[0] += s * p[0]; w[1] += s * p[1]; w[2] += s * 0.5; bad++; } });
        if (!bad) return w;
      }
      return null;
    }
    function compute() {
      const key = JSON.stringify(pts.map(p => p.map(v => v.toFixed(3))));
      if (cache && cache.key === key) return cache;
      const n = pts.length, res = [];
      for (let m = 0; m < 2 ** n; m++) { const lab = pts.map((_, i) => (m >> i) & 1); res.push({ lab, w: separate(lab) }); }
      return (cache = { key, res, ok: res.filter(r => r.w).length });
    }
    function draw() {
      const nr = narrowOf(cv), P = tall(panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.45 }), 0.42), k = P.k, c = compute(), n = pts.length;
      B = squareBox(P.a, -1, 1, -1, 1, 8);
      k.fillStyle = alpha(C.ink, 0.03); k.fillRect(B.left, B.top, B.width, B.height); frame(k, B);
      pts.forEach((p, i) => { dot(k, B.X(p[0]), B.Y(p[1]), 9, C.panel, C.ink, 2); label(k, String(i + 1), B.X(p[0]), B.Y(p[1]) + 0.5, { align: "center", base: "middle", size: 11, color: C.ink }); });
      label(k, pts.length < 5 ? "tap to add a point, drag to move" : "drag to move", B.left + 6, B.top + B.height - 8, { size: 11 });
      // thumbnails, one per labelling
      const N = 2 ** n, cols = n <= 2 ? N : n === 3 ? 4 : nr ? (n === 5 ? 6 : 4) : (n === 5 ? 8 : 4), rows = Math.ceil(N / cols);
      const g = 8, tw = Math.min((P.b.w - g * (cols - 1)) / cols, (P.b.h - 6 - g * (rows - 1)) / rows);
      const ox = P.b.x + (P.b.w - (tw * cols + g * (cols - 1))) / 2;
      c.res.forEach((r, m) => {
        const T = pbox(-1, 1, -1, 1, ox + (m % cols) * (tw + g), P.b.y + 3 + Math.floor(m / cols) * (tw + g), tw, tw);
        k.fillStyle = r.w ? alpha(C.good || C.data, 0.06) : alpha(C.bad || C.accent, 0.08); k.fillRect(T.left, T.top, T.width, T.height);
        frame(k, T, r.w ? alpha(C.good || C.data, 0.7) : alpha(C.bad || C.accent, 0.8), 1.2);
        if (r.w) clip(k, T, () => {
          const [a, b, c0] = r.w, cc = c0 * 0.5; k.strokeStyle = alpha(C.ink, 0.55); k.lineWidth = 1.2; k.beginPath();
          if (Math.abs(b) > Math.abs(a)) { k.moveTo(T.X(-1), T.Y((a - cc) / b)); k.lineTo(T.X(1), T.Y((-a - cc) / b)); } else { k.moveTo(T.X((b - cc) / a), T.Y(-1)); k.lineTo(T.X((-b - cc) / a), T.Y(1)); }
          k.stroke();
        });
        pts.forEach((p, i) => dot(k, T.X(p[0]), T.Y(p[1]), Math.max(2.2, tw / 16), r.lab[i] ? C.accent : C.data));
        if (!r.w) { k.strokeStyle = alpha(C.bad || C.accent, 0.8); k.lineWidth = 1.5; const s = tw * 0.1; k.beginPath(); k.moveTo(T.left + 4, T.top + 4); k.lineTo(T.left + 4 + s, T.top + 4 + s); k.moveTo(T.left + 4 + s, T.top + 4); k.lineTo(T.left + 4, T.top + 4 + s); k.stroke(); }
      });
      const sh = c.ok === N;
      out.innerHTML = `${n} point${n > 1 ? "s" : ""} · a line realises <b>${c.ok}</b> of the ${N} labellings (orange = 1, teal = 0; a red cross marks the impossible ones) · ${sh ? "<b>shattered</b>" : "<b>not shattered</b>"}${n === 3 && !sh ? ": three points on a line can't be shattered, but three in general position can" : ""}${n === 4 ? " · no 4 points can be shattered: the VC dimension of lines in the plane is 3" : ""}${n >= 4 ? ` · Cover's count for points in general position: ${2 * [0, 1, 2].reduce((s, i) => s + binom(n - 1, i), 0)}` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- PAC and VC playground: uniform convergence for thresholds ----------
  L.register("uniform-conv", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 1.7, eta: 0.2, seed: 1, play: false };
    knobs(root, S, 2); const oN = root.querySelector("[data-out=ln]");
    let data = null, dkey = "", hist = [];
    wire(root, S, { resample: () => { S.seed++; }, play: () => { S.play = !S.play; const b = root.querySelector('[data-act="play"]'); if (b) b.textContent = S.play ? "Stop" : "Resample continuously"; } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { hist = []; }));
    let last = 0;
    function make() {
      const n = Math.round(10 ** S.ln), key = `${n}|${S.eta}|${S.seed}`; if (key === dkey) return data; dkey = key;
      const r = rng(31 + S.seed * 101 + n), xs = [], ys = [];
      for (let i = 0; i < n; i++) { const x = r(); xs.push(x); ys.push((x >= 0.5) !== (r() < S.eta) ? 1 : 0); }
      const idx = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b]), sx = idx.map(i => xs[i]), sy = idx.map(i => ys[i]);
      // empirical risk of h_t = 1[x >= t] for t just below each sorted point, and above all of them
      const ones = sy.reduce((s, v) => s + v, 0), emp = [], ts = [0];
      let errLeft = 0; emp.push((n - ones) / n);            // t = 0: predict 1 everywhere
      for (let i = 0; i < n; i++) { errLeft += sy[i] ? 1 : -1; ts.push(sx[i] + 1e-9); emp.push(((n - ones) + errLeft) / n); }
      const R = t => S.eta + (1 - 2 * S.eta) * Math.abs(t - 0.5);
      let gap = 0, gt = 0; for (let i = 0; i < ts.length; i++) { const lo = ts[i], hi = i + 1 < ts.length ? ts[i + 1] : 1; for (const t of [lo, hi]) { const g = Math.abs(emp[i] - R(t)); if (g > gap) { gap = g; gt = t; } } }
      let bi = 0; emp.forEach((v, i) => { if (v < emp[bi]) bi = i; });
      const that = ts[bi], bound = Math.sqrt(Math.log(2 * (n + 1) / 0.05) / (2 * n));
      hist.push(gap > bound); if (hist.length > 200) hist.shift();
      return (data = { n, sx, sy, ts, emp, R, gap, gt, that, bound, excess: R(that) - S.eta });
    }
    function draw(dt) {
      if (S.play) { last += dt || 0; if (last > 0.35) { last = 0; S.seed++; } }
      const d = make(), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42);
      const B = pbox(0, 1, 0, 0.7, 46, 16, W - 62, H - 88);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], xl: "threshold t →", yl: "risk of h_t(x) = 1[x ≥ t]", grid: true });
      curve(k, B, d.R, 0, 1, C.data, 2.4);
      const st = []; d.ts.forEach((t, i) => { const nx = i + 1 < d.ts.length ? d.ts[i + 1] : 1; st.push([t, d.emp[i]], [nx, d.emp[i]]); });
      path(k, B, st, C.accent, 1.8);
      k.strokeStyle = C.ink; k.lineWidth = 2; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(d.gt), B.Y(d.R(d.gt))); k.lineTo(B.X(d.gt), B.Y(d.emp[Math.max(0, d.ts.findIndex((t, i) => (i + 1 < d.ts.length ? d.ts[i + 1] : 1.01) > d.gt))])); k.stroke(); k.setLineDash([]);
      dot(k, B.X(d.that), B.Y(d.R(d.that)), 5, C.accent, C.panel, 2);
      label(k, "true risk R(t)", B.X(0.04), B.Y(d.R(0.04)) - 8, { color: C.data, size: 11.5 });
      label(k, "training error R̂(t)", B.X(0.96), B.Y(0.66), { color: C.accent, size: 11.5, align: "right" });
      // the sample, as ticks under the axis
      const ty = B.top + B.height + 36, step = Math.max(1, Math.floor(d.n / 600));
      for (let i = 0; i < d.n; i += step) { k.fillStyle = alpha(d.sy[i] ? C.accent : C.data, 0.7); k.fillRect(B.X(d.sx[i]) - 0.5, ty + (d.sy[i] ? 0 : 9), 1.2, 7); }
      label(k, "sample: orange = label 1, teal = 0", B.left, ty + 28, { size: 11 });
      if (oN) oN.textContent = String(d.n);
      const fails = hist.filter(Boolean).length;
      out.innerHTML = `n = <b>${d.n}</b>, label noise ${fmt(S.eta, 2)} · largest gap sup_t |R(t) − R̂(t)| = <b>${fmt(d.gap, 3)}</b> (dashed) · VC bound with n + 1 behaviours, δ = 0.05: √(log(2(n+1)/δ)/2n) = <b>${fmt(d.bound, 3)}</b> · ERM (dot) picks t = ${fmt(d.that, 3)}, excess risk ${fmt(d.excess, 3)} · gap above the bound in ${fails} of ${hist.length} samples`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Rademacher tour: fitting random signs with k sign changes ----------
  L.register("noise-fit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 3, seed: 1 }; knobs(root, S, 0);
    const n = 40; wire(root, S, { resample: () => { S.seed++; } });
    // best[c][s]: best correlation so far using at most c changes and currently at sign s; keep choices for backtracking
    function dp(sig, K) {
      let best = Array.from({ length: K + 1 }, () => [0, 0]); const ch = [];
      sig.forEach((v, t) => {
        const nb = best.map(r => r.slice()), cc = best.map(() => [0, 0]);
        for (let c = 0; c <= K; c++) for (const s of [0, 1]) {
          const stay = best[c][s], sw = c && t ? best[c - 1][1 - s] : -1e9, val = s ? v : -v;
          if (sw > stay) { nb[c][s] = sw + val; cc[c][s] = 1; } else nb[c][s] = stay + val;
        }
        best = nb; ch.push(cc);
      });
      return { best, ch };
    }
    function bestFn(sig, K) {
      const { best, ch } = dp(sig, K); let c = K, s = best[K][1] >= best[K][0] ? 1 : 0; const val = best[K][s], f = new Array(sig.length);
      for (let t = sig.length - 1; t >= 0; t--) { f[t] = s ? 1 : -1; if (ch[t][c][s]) { s = 1 - s; c--; } }
      return { f, corr: val / sig.length };
    }
    let avg = null;
    function averages() {
      if (avg) return avg; const r = rng(5), D = 300, acc = new Array(n).fill(0);
      for (let d = 0; d < D; d++) { const sig = Array.from({ length: n }, () => (r() < 0.5 ? -1 : 1)), { best } = dp(sig, n - 1); best.forEach((b, c) => { acc[c] += Math.max(b[0], b[1]) / n; }); }
      return (avg = acc.map(v => v / D));
    }
    function draw() {
      const kk = Math.round(S.k), r = rng(900 + S.seed * 7), sig = Array.from({ length: n }, () => (r() < 0.5 ? -1 : 1));
      const { f, corr } = bestFn(sig, kk), av = averages();
      const P = tall(panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.25 }), 0.55), k = P.k;
      const A = boxIn(P.a, -0.5, n - 0.5, -1.4, 1.4, 14, 16, 8, 30);
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      sig.forEach((v, i) => { const ok = v === f[i], col = v > 0 ? C.accent : C.data; k.strokeStyle = alpha(col, ok ? 0.9 : 0.35); k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(i), A.Y(0)); k.lineTo(A.X(i), A.Y(v)); k.stroke(); dot(k, A.X(i), A.Y(v), 3.6, ok ? col : C.panel, col, 1.5); });
      const st = []; f.forEach((v, i) => { st.push([i - 0.5, 0.7 * v], [i + 0.5, 0.7 * v]); }); path(k, A, st, C.ink, 2.2);
      label(k, "random signs σᵢ (hollow = missed) and the best function with ≤ k sign changes (black)", A.left, A.top - 2, { size: 11 });
      const Bx = boxIn(P.b, 0, n - 1, 0, 1.05, 40, 18, 10, 34);
      axes(k, Bx, { xs: [0, 10, 20, 30, 39], ys: [0, 0.5, 1], xl: "sign changes allowed k →", yl: "E[best correlation]", grid: true });
      const mass = av.map((_, c) => { let cnt = 0; for (let i = 0; i <= c; i++) cnt += 2 * binom(n - 1, i); return Math.min(1.05, Math.sqrt(2 * Math.log(cnt) / n)); });
      path(k, Bx, mass.map((v, c) => [c, v]), C.muted, 1.4, [4, 4]);
      path(k, Bx, av.map((v, c) => [c, v]), C.accent, 2.4);
      dot(k, Bx.X(kk), Bx.Y(av[kk]), 5.5, C.accent, C.panel, 2);
      label(k, "dashed: Massart bound", Bx.X(n - 1) - 4, Bx.Y(0.7), { align: "right", size: 11 });
      out.innerHTML = `k = <b>${kk}</b> · this draw: (1/n)Σσᵢf(xᵢ) = <b>${fmt(corr, 3)}</b> (${Math.round((1 + corr) / 2 * n)} of ${n} signs matched) · averaged over 300 draws, the Rademacher complexity of this class is <b>${fmt(av[kk], 3)}</b> · Massart's bound √(2 log|class| / n) = ${fmt(mass[kk], 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Rademacher playground: the margin bound for a linear classifier ----------
  L.register("margin-bound", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ang: 20, gam: 0.2, ln: 3, flip: 0.03, seed: 1 };
    knobs(root, S, 2); const oN = root.querySelector("[data-out=ln]"), oA = root.querySelector("[data-out=ang]");
    wire(root, S, { regen: () => { S.seed++; } });
    const th0 = 35 * Math.PI / 180, w0 = [Math.cos(th0), Math.sin(th0)];
    function gen(r, m) {
      const X = [], y = [];
      for (let i = 0; i < m; i++) {
        const lab = r() < 0.5 ? -1 : 1, u = clamp(gauss(r) * 0.5, -0.95, 0.95), base = 0.3 + 0.25 * Math.abs(gauss(r)), mag = Math.min(base, Math.sqrt(1 - u * u));
        X.push([lab * mag * w0[0] - u * w0[1], lab * mag * w0[1] + u * w0[0]]); y.push(r() < S.flip ? -lab : lab);
      }
      return { X, y };
    }
    let D = null, key = "";
    function data() { const n = Math.round(10 ** S.ln), kk = `${n}|${S.flip}|${S.seed}`; if (kk !== key) { key = kk; const r = rng(7 + S.seed * 13); D = { tr: gen(r, n), te: gen(r, 4000), n }; } return D; }
    let Bp = null;
    drag(cv, { hit: (x, y) => (Bp && Math.hypot(x - Bp.X(0.85 * Math.cos(S.ang * Math.PI / 180)), y - Bp.Y(0.85 * Math.sin(S.ang * Math.PI / 180))) < 18 ? 1 : null), move: (_, x, y) => { S.ang = Math.round(Math.atan2(Bp.iy(y), Bp.ix(x)) * 180 / Math.PI); const el = root.querySelector("input[data-k=ang]"); if (el) el.value = S.ang; } });
    function draw() {
      const d = data(), a = S.ang * Math.PI / 180, w = [Math.cos(a), Math.sin(a)], g = S.gam, n = d.n;
      const mtr = d.tr.X.map((x, i) => d.tr.y[i] * (w[0] * x[0] + w[1] * x[1])), merr = mtr.filter(m => m < g).length / n;
      const terr = d.te.X.filter((x, i) => d.te.y[i] * (w[0] * x[0] + w[1] * x[1]) <= 0).length / d.te.X.length;
      const comp = 2 / (g * Math.sqrt(n)), conf = 3 * Math.sqrt(Math.log(2 / 0.05) / (2 * n)), bound = merr + comp + conf;
      const P = tall(panes(cv, { frac: 0.55, wide: 0.45, narrow: 1.35 }), 0.62), k = P.k;
      const B = (Bp = squareBox(P.a, -1.05, 1.05, -1.05, 1.05, 8));
      clip(k, B, () => {
        const nx = -w[1], ny = w[0], E = 2;
        k.fillStyle = alpha(C.ink, 0.07); k.beginPath(); k.moveTo(B.X(nx * E + w[0] * g), B.Y(ny * E + w[1] * g)); k.lineTo(B.X(-nx * E + w[0] * g), B.Y(-ny * E + w[1] * g)); k.lineTo(B.X(-nx * E - w[0] * g), B.Y(-ny * E - w[1] * g)); k.lineTo(B.X(nx * E - w[0] * g), B.Y(ny * E - w[1] * g)); k.fill();
        k.strokeStyle = C.ink; k.lineWidth = 1.8; k.beginPath(); k.moveTo(B.X(nx * E), B.Y(ny * E)); k.lineTo(B.X(-nx * E), B.Y(-ny * E)); k.stroke();
        const step = Math.max(1, Math.floor(n / 500));
        for (let i = 0; i < n; i += step) { const x = d.tr.X[i], m = mtr[i]; dot(k, B.X(x[0]), B.Y(x[1]), 2.6, alpha(d.tr.y[i] > 0 ? C.accent : C.data, m < g ? 1 : 0.45), m < 0 ? C.ink : null, 1); }
      });
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.arc(B.X(0), B.Y(0), B.width / 2.1, 0, 2 * Math.PI); k.stroke();
      k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(0), B.Y(0)); k.lineTo(B.X(0.85 * w[0]), B.Y(0.85 * w[1])); k.stroke(); dot(k, B.X(0.85 * w[0]), B.Y(0.85 * w[1]), 7, C.panel, C.ink, 2.5);
      label(k, "w (drag)", B.X(0.85 * w[0]) + 10, B.Y(0.85 * w[1]) - 8, { size: 11, color: C.ink });
      // bound terms as a stacked bar, next to the test error
      const A = boxIn(P.b, 0, 2, 0, Math.max(1, bound * 1.05), 46, 18, 12, 34);
      axes(k, A, { ys: [0, 0.25, 0.5, 0.75, 1], yl: "error", grid: true });
      const bw = A.width * 0.3, x1 = A.X(0.55) - bw / 2, x2 = A.X(1.5) - bw / 2; let acc = 0;
      [[merr, C.accent, "margin errors"], [comp, C.data, "2/(γ√n)"], [conf, C.muted, "confidence"]].forEach(([v, col, t]) => { const y0 = A.Y(acc), y1 = A.Y(Math.min(acc + v, A.y1 !== undefined ? 99 : 99)); k.fillStyle = alpha(col, 0.75); k.fillRect(x1, A.Y(acc + v), bw, y0 - A.Y(acc + v)); if (y0 - A.Y(acc + v) > 13) label(k, t, x1 + bw / 2, (y0 + A.Y(acc + v)) / 2, { align: "center", base: "middle", size: 10.5, color: C.panel }); acc += v; });
      k.fillStyle = C.ink; k.fillRect(x2, A.Y(terr), bw, A.Y(0) - A.Y(terr));
      label(k, "bound", x1 + bw / 2, A.top + A.height + 15, { align: "center", size: 11 }); label(k, "test error", x2 + bw / 2, A.top + A.height + 15, { align: "center", size: 11 });
      label(k, fmt(bound, 3), x1 + bw / 2, A.Y(bound) - 6, { align: "center", size: 11, color: C.ink }); label(k, fmt(terr, 3), x2 + bw / 2, A.Y(terr) - 6, { align: "center", size: 11, color: C.ink });
      if (oN) oN.textContent = String(n); if (oA) oA.textContent = S.ang + "°";
      out.innerHTML = `unit-norm w at ${S.ang}° (the data's direction is 35°), all |x| ≤ 1 · γ = <b>${fmt(g, 2)}</b>: ${fmt(100 * merr, 1)}% of training points have margin below γ (solid) · complexity 2/(γ√n) = <b>${fmt(comp, 3)}</b> · bound <b>${fmt(bound, 3)}</b> vs test error <b>${fmt(terr, 3)}</b>${bound >= 1 ? " · the bound is vacuous here" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Double descent tour: Fourier features on 24 points ----------
  L.register("dd-curve", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 12, fit: "minnorm", seed: 1 }; knobs(root, S, 0);
    const n = 24, PMAX = 120, target = x => Math.sin(2.2 * x) + 0.4 * x * x;
    let D = null, dkey = "", curveCache = null;
    wire(root, S, { regen: () => { S.seed++; } }, () => { curveCache = null; });
    // feature j: cos or sin of frequency k = ceil(j/2), period 2.5, scaled by 1/(1 + k)
    const phi = (p, x) => { const f = new Array(p); for (let j = 0; j < p; j++) { const k = (j + 1) >> 1, u = Math.PI * k * x / 1.25; f[j] = (j % 2 ? Math.sin(u) : Math.cos(u)) / (1 + k); } return f; };
    function make() {
      const key = String(S.seed); if (key === dkey) return D; dkey = key; curveCache = null;
      const r = rng(77 + S.seed * 31), xs = Array.from({ length: n }, (_, i) => -1 + 2 * (i + 0.5) / n + 0.3 * (2 / n) * (r() - 0.5)), ys = xs.map(x => target(x) + 0.25 * gauss(r));
      return (D = { xs, ys });
    }
    function solve(p, lam) {
      const F = D.xs.map(x => phi(p, x));
      if (lam === 0 && p < n) { const G = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => F.reduce((s, r) => s + r[a] * r[b], 0))); const rhs = Array.from({ length: p }, (_, a) => F.reduce((s, r, i) => s + r[a] * D.ys[i], 0)); return solveSPD(G, rhs, 1e-12); }
      const K = gram(F, F); K.forEach((row, i) => { row[i] += lam; }); const c = solveSPD(K, D.ys, lam ? 0 : 1e-12);
      return Array.from({ length: p }, (_, j) => F.reduce((s, r, i) => s + r[j] * c[i], 0));
    }
    const grid = Array.from({ length: 201 }, (_, i) => -1 + 2 * i / 200);
    const lamOf = () => (S.fit === "ridge" ? 1e-3 : 0);
    function testErr(p, a) { return grid.reduce((s, x) => { const f = phi(p, x); let v = 0; for (let j = 0; j < p; j++) v += f[j] * a[j]; return s + (v - target(x)) ** 2; }, 0) / grid.length; }
    function curveData() {
      if (curveCache) return curveCache; const lam = lamOf(), errs = [];
      for (let p = 1; p <= PMAX; p++) errs.push([p, testErr(p, solve(p, lam))]);
      return (curveCache = errs);
    }
    function draw() {
      make(); const p = Math.round(S.p), lam = lamOf(), a = solve(p, lam), cd = curveData();
      const fx = x => { const f = phi(p, x); let v = 0; for (let j = 0; j < p; j++) v += f[j] * a[j]; return v; };
      const tr = D.xs.reduce((s, x, i) => s + (fx(x) - D.ys[i]) ** 2, 0) / n, te = cd[p - 1][1], nrm = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
      const P = tall(panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.3 }), 0.5), k = P.k;
      const A = boxIn(P.a, -1, 1, -2.2, 2.2, 34, 16, 8, 30);
      axes(k, A, { xs: [-1, 0, 1], ys: [-2, 0, 2], xl: "x", yl: `fit with p = ${p} features` });
      curve(k, A, target, -1, 1, C.muted, 1.6, { dash: [5, 4] });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      curve(k, A, fx, -1, 1, C.accent, 2.4, { n: 400 }); k.restore();
      D.xs.forEach((x, i) => dot(k, A.X(x), A.Y(D.ys[i]), 3.8, C.data, C.panel, 1.2));
      const lo = 0.01, hi = 100, lg = v => Math.log10(clamp(v, lo, hi));
      const Bx = boxIn(P.b, 1, PMAX, -2, 2, 44, 18, 10, 34);
      axes(k, Bx, { xs: [1, 24, 60, 120], ys: [-2, -1, 0, 1, 2], fy: v => (v < 0 ? String(10 ** v) : String(Math.round(10 ** v))), xl: "features p →", yl: "test error (log scale)", grid: true });
      k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(Bx.X(n), Bx.top); k.lineTo(Bx.X(n), Bx.top + Bx.height); k.stroke(); k.setLineDash([]);
      label(k, "p = n", Bx.X(n) + 4, Bx.top + 26, { size: 11 });
      path(k, Bx, cd.map(([q, e]) => [q, lg(e)]), C.accent, 2.2);
      dot(k, Bx.X(p), Bx.Y(lg(te)), 5.5, C.accent, C.panel, 2);
      out.innerHTML = `p = <b>${p}</b> Fourier features, n = ${n} noisy points · ${lam ? "ridge, λ = 0.001" : p < n ? "least squares" : "minimum-norm interpolation"} · training error <b>${fmt(tr, 3)}</b>, test error <b>${fmt(te, 3)}</b> · coefficient norm ‖a‖ = <b>${fmt(nrm, 1)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Double descent playground: when is interpolation benign? ----------
  L.register("benign-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 5, leps: -2.7, sig: 0.5, seed: 1 }; knobs(root, S, 1); const oE = root.querySelector("[data-out=leps]");
    wire(root, S, { regen: () => { S.seed++; } });
    const n = 50, p = 1000;
    let res = null, rkey = "";
    function compute() {
      const kk = Math.round(S.k), eps = 10 ** S.leps, key = `${kk}|${S.leps}|${S.sig}|${S.seed}`; if (key === rkey) return res; rkey = key;
      const lam = Array.from({ length: p }, (_, i) => (i < kk ? 1 : eps)), r = rng(3 + S.seed * 17); let bias = 0, vari = 0; const REPS = 6;
      for (let rep = 0; rep < REPS; rep++) {
        const X = Array.from({ length: n }, () => lam.map(l => Math.sqrt(l) * gauss(r))), e = Array.from({ length: n }, () => S.sig * gauss(r));
        const G = gram(X, X), x0 = X.map(row => row[0]);                       // θ = e₁, so Xθ is the first column
        const c1 = solveSPD(G, x0, 1e-9), c2 = solveSPD(G, e, 1e-9);
        for (let j = 0; j < p; j++) { let u = 0, v = 0; for (let i = 0; i < n; i++) { u += X[i][j] * c1[i]; v += X[i][j] * c2[i]; } const db = u - (j === 0 ? 1 : 0); bias += lam[j] * db * db; vari += lam[j] * v * v; }
      }
      bias /= REPS; vari /= REPS;
      const tail = (p - kk) * eps, rk = tail / eps, Rk = tail * tail / ((p - kk) * eps * eps);
      return (res = { lam, bias, vari, kk, eps, tail, rk, Rk });
    }
    function draw() {
      const d = compute(); if (oE) oE.textContent = fmt(10 ** S.leps, 4);
      const P = tall(panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.25 }), 0.5), k = P.k;
      const A = boxIn(P.a, 0, Math.log10(p), -4.2, 0.3, 40, 18, 10, 34);
      axes(k, A, { xs: [0, 1, 2, 3], fx: v => String(10 ** v), ys: [-4, -3, -2, -1, 0], fy: v => (v ? `1e${v}` : "1"), xl: "direction i (log scale) →", yl: "eigenvalue λᵢ of the covariance", grid: true });
      path(k, A, d.lam.map((l, i) => [Math.log10(i + 1), Math.log10(l)]), C.data, 2.4);
      k.fillStyle = alpha(C.data, 0.12); k.beginPath(); k.moveTo(A.X(0), A.Y(-4.2)); d.lam.forEach((l, i) => k.lineTo(A.X(Math.log10(i + 1)), A.Y(Math.max(-4.2, Math.log10(l))))); k.lineTo(A.X(3), A.Y(-4.2)); k.fill();
      label(k, `n = ${n} samples, p = ${p} features`, A.X(3) - 4, A.top + 14, { align: "right", size: 11 });
      const tot = d.bias + d.vari, ymax = Math.max(1.2, tot * 1.1, S.sig ** 2 * 1.2);
      const Bx = boxIn(P.b, 0, 3, 0, ymax, 44, 18, 10, 34);
      axes(k, Bx, { ys: [0, 0.5, 1].filter(v => v <= ymax), yl: "excess risk of the interpolant", grid: true });
      const bw = Bx.width * 0.22;
      [[0.5, d.bias, C.data, "bias²"], [1.5, d.vari, C.accent, "variance"], [2.5, tot, C.ink, "total"]].forEach(([x, v, col, t]) => { k.fillStyle = alpha(col, 0.8); k.fillRect(Bx.X(x) - bw / 2, Bx.Y(v), bw, Bx.Y(0) - Bx.Y(v)); label(k, t, Bx.X(x), Bx.top + Bx.height + 15, { align: "center", size: 11 }); label(k, fmt(v, 3), Bx.X(x), Bx.Y(v) - 6, { align: "center", size: 11, color: C.ink }); });
      k.strokeStyle = C.muted; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(1)); k.lineTo(Bx.left + Bx.width, Bx.Y(1)); k.stroke(); k.setLineDash([]);
      label(k, "predict 0: risk 1", Bx.left + Bx.width - 4, Bx.Y(1) - 6, { align: "right", size: 11 });
      const benign = d.kk / n < 0.2 && n / d.Rk < 0.2 && d.rk > n;
      out.innerHTML = `${d.kk} strong direction${d.kk > 1 ? "s" : ""} (λ = 1) and ${p - d.kk} weak ones (λ = ${fmt(d.eps, 4)}), signal in direction 1, noise σ = ${fmt(S.sig, 2)} · the minimum-norm interpolant fits all ${n} noisy labels exactly · tail effective ranks r = ${fmt(d.rk, 0)}, R = ${fmt(d.Rk, 0)}, tail mass Σλ = ${fmt(d.tail, 2)} · excess risk <b>${fmt(d.bias + d.vari, 3)}</b> · ${benign ? "<b>benign</b>: few strong directions, a long weak tail absorbs the noise" : "<b>not benign</b>"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- NTK helpers: a two-layer ReLU net on 1-D inputs u = (x, 1)/√2 ----------
  const NX = Array.from({ length: 8 }, (_, i) => -0.9 + 1.8 * i / 7), NY = NX.map(x => Math.sin(2.6 * x) + 0.3 * x);
  const TX = Array.from({ length: 121 }, (_, i) => -1.2 + 2.4 * i / 120), R2 = Math.SQRT1_2;
  function net(m, seed) { const r = rng(seed), W = [], a = []; for (let j = 0; j < m; j++) { W.push([gauss(r), gauss(r)]); a.push(gauss(r)); } return { W, a, W0: W.map(w => w.slice()), a0: a.slice() }; }
  const pre = (w, x) => (w[0] * x + w[1]) * R2;
  function outs(N, xs, scale) { return xs.map(x => { let s = 0; for (let j = 0; j < N.a.length; j++) s += N.a[j] * relu(pre(N.W[j], x)); return s * scale; }); }
  function empK(N, A, Bv, useInit) {
    const W = useInit ? N.W0 : N.W, a = useInit ? N.a0 : N.a, m = a.length;
    return A.map(x => Bv.map(y => { let s = 0; const dot2 = (x * y + 1) / 2; for (let j = 0; j < m; j++) { const hx = pre(W[j], x), hy = pre(W[j], y); s += relu(hx) * relu(hy) + (hx > 0 && hy > 0 ? a[j] * a[j] * dot2 : 0); } return s / m; }));
  }
  // One full-batch gradient step on ½·mean squared error. scale = 1/√m (NTK) or 1/m (mean field, with the step × m).
  function gdStep(N, scale, lr) {
    const m = N.a.length, n = NX.length, H = NX.map(x => N.W.map(w => pre(w, x)));
    const r = NX.map((x, i) => { let s = 0; for (let j = 0; j < m; j++) s += N.a[j] * relu(H[i][j]); return (s * scale - NY[i]) / n; });
    for (let j = 0; j < m; j++) {
      let ga = 0, g0 = 0, g1 = 0;
      for (let i = 0; i < n; i++) { const h = H[i][j]; if (h > 0) { ga += h * r[i]; const c = N.a[j] * r[i] * R2; g0 += c * NX[i]; g1 += c; } }
      N.a[j] -= lr * ga * scale; N.W[j][0] -= lr * g0 * scale; N.W[j][1] -= lr * g1 * scale;
    }
    return r.reduce((s, v) => s + v * v, 0) * n / 2;
  }
  const relChange = N => { let d = 0, z = 0; N.W.forEach((w, j) => { d += (w[0] - N.W0[j][0]) ** 2 + (w[1] - N.W0[j][1]) ** 2; z += N.W0[j][0] ** 2 + N.W0[j][1] ** 2; }); return Math.sqrt(d / z); };

  // ---------- NTK tour: a wide network trains like kernel regression ----------
  L.register("ntk-train", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lm: 1.3, seed: 1 }; knobs(root, S, 2); const oM = root.querySelector("[data-out=lm]");
    let st = null, skey = "";
    wire(root, S, { train: () => { skey = ""; }, reseed: () => { S.seed++; } });
    const LR = 0.5, STEPS = 2500;
    function reset() {
      const m = Math.round(10 ** S.lm), N = net(m, 11 + S.seed * 7), K0 = empK(N, NX, NX, true), Kt = empK(N, TX, NX, true);
      const f0 = outs(N, NX, 1 / Math.sqrt(m)), ft0 = outs(N, TX, 1 / Math.sqrt(m));
      st = { m, N, K0, Kt, fk: f0.slice(), ftk: ft0.slice(), ft0, step: 0, loss: 0, dK: 0 };
    }
    function advance(budget) {
      const n = NX.length, s = st; let done = 0;
      while (s.step < STEPS && done < budget) {
        s.loss = gdStep(s.N, 1 / Math.sqrt(s.m), LR);
        const r = s.fk.map((v, i) => (v - NY[i]) / n);                       // the kernel model takes the same step
        s.fk = s.fk.map((v, i) => v - LR * s.K0[i].reduce((t, kv, q) => t + kv * r[q], 0));
        s.ftk = s.ftk.map((v, i) => v - LR * s.Kt[i].reduce((t, kv, q) => t + kv * r[q], 0));
        s.step++; done += s.m;
      }
      if (s.step % 25 === 0 || s.step === STEPS) { const K = empK(s.N, NX, NX, false); let d = 0, z = 0; K.forEach((row, i) => row.forEach((v, j) => { d += (v - s.K0[i][j]) ** 2; z += s.K0[i][j] ** 2; })); s.dK = Math.sqrt(d / z); }
    }
    function draw() {
      const key = `${S.lm}|${S.seed}`; if (key !== skey) { skey = key; reset(); }
      advance(60000); const s = st; if (oM) oM.textContent = String(s.m);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.42), A = pbox(-1.2, 1.2, -2, 2, 40, 16, W - 56, H - 50);
      axes(k, A, { xs: [-1, 0, 1], ys: [-2, -1, 0, 1, 2], xl: "x", yl: "f(x)", grid: true });
      const net_t = outs(s.N, TX, 1 / Math.sqrt(s.m));
      path(k, A, TX.map((x, i) => [x, s.ft0[i]]), alpha(C.muted, 0.7), 1.3, [2, 3]);
      path(k, A, TX.map((x, i) => [x, net_t[i]]), C.accent, 3);
      path(k, A, TX.map((x, i) => [x, s.ftk[i]]), C.data, 2, [7, 5]);
      NX.forEach((x, i) => dot(k, A.X(x), A.Y(NY[i]), 5, C.ink, C.panel, 1.5));
      const gap = Math.max(...net_t.map((v, i) => Math.abs(v - s.ftk[i])));
      [[C.accent, "network", []], [C.data, "kernel regression with the initial NTK", [7, 5]], [C.muted, "network at initialisation", [2, 3]]].forEach(([c, t, dsh], q) => { k.strokeStyle = c; k.lineWidth = 2; k.setLineDash(dsh); k.beginPath(); k.moveTo(A.left + 52, A.top + 12 + 17 * q); k.lineTo(A.left + 76, A.top + 12 + 17 * q); k.stroke(); k.setLineDash([]); label(k, t, A.left + 82, A.top + 16 + 17 * q, { size: 11 }); });
      out.innerHTML = `width m = <b>${s.m}</b> · gradient step ${s.step} of ${STEPS}, training loss ${s.loss < 1e-6 ? "&lt; 10⁻⁶" : fmt(s.loss, 4)} · the kernel has moved by <b>${fmt(100 * s.dK, 1)}%</b> · largest gap between network and kernel prediction: <b>${fmt(gap, 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- NTK playground: lazy (NTK) against rich (mean-field) training ----------
  L.register("lazy-rich", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lm: 2, scale: "ntk", seed: 1 }; knobs(root, S, 2); const oM = root.querySelector("[data-out=lm]");
    let st = null, skey = "";
    wire(root, S, { train: () => { skey = ""; }, reseed: () => { S.seed++; } }, () => { skey = ""; });
    const STEPS = 3000;
    function reset() { const m = Math.round(10 ** S.lm); st = { m, N: net(m, 5 + S.seed * 3), step: 0, loss: 0 }; }
    function draw() {
      const key = `${S.lm}|${S.seed}|${S.scale}`; if (key !== skey) { skey = key; reset(); }
      const s = st, mf = S.scale === "mf", scale = mf ? 1 / s.m : 1 / Math.sqrt(s.m), lr = mf ? 0.5 * s.m : 0.5;
      let budget = 80000; while (s.step < STEPS && budget > 0) { s.loss = gdStep(s.N, scale, lr); s.step++; budget -= s.m; }
      if (oM) oM.textContent = String(s.m);
      const P = tall(panes(cv, { frac: 0.5, wide: 0.45, narrow: 1.35 }), 0.55), k = P.k;
      const A = squareBox(P.a, -3.2, 3.2, -3.2, 3.2, 10);
      frame(k, A); k.strokeStyle = alpha(C.line, 0.8); k.beginPath(); k.moveTo(A.X(0), A.top); k.lineTo(A.X(0), A.top + A.height); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      const show = Math.min(s.m, 250);
      clip(k, A, () => {
        for (let j = 0; j < show; j++) { const w = s.N.W[j], w0 = s.N.W0[j], col = s.N.a[j] > 0 ? C.accent : C.data; k.strokeStyle = alpha(col, 0.45); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(w0[0]), A.Y(w0[1])); k.lineTo(A.X(w[0]), A.Y(w[1])); k.stroke(); dot(k, A.X(w[0]), A.Y(w[1]), 2.6, col); }
      });
      label(k, "each neuron's weights (w, bias): tail = where it started", A.left + 6, A.top + 14, { size: 11 });
      const Bx = boxIn(P.b, -1.2, 1.2, -2, 2, 34, 16, 8, 30);
      axes(k, Bx, { xs: [-1, 0, 1], ys: [-2, 0, 2], xl: "x", yl: "f(x)", grid: true });
      path(k, Bx, TX.map((x, i) => [x, outs(s.N, [x], scale)[0]]), C.accent, 2.6);
      NX.forEach((x, i) => dot(k, Bx.X(x), Bx.Y(NY[i]), 5, C.ink, C.panel, 1.5));
      out.innerHTML = `${mf ? "mean-field scaling f = (1/m)Σ aⱼ relu(·), step × m" : "NTK scaling f = (1/√m)Σ aⱼ relu(·)"} · width m = <b>${s.m}</b>${s.m > show ? ` (${show} neurons drawn)` : ""} · step ${s.step} of ${STEPS}, loss ${s.loss < 1e-6 ? "&lt; 10⁻⁶" : fmt(s.loss, 4)} · relative weight change ‖ΔW‖/‖W‖ = <b>${fmt(relChange(s.N), 3)}</b>${mf ? "" : `, about ${fmt(1 / Math.sqrt(s.m), 3)} × const: the features barely move`}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
