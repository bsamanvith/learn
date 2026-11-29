// Tour and playground figures for PCA in practice and numerical computing: floating point, linear solvers,
// iterative (Krylov) solvers and eigenvalue algorithms. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tall(P, f, gap = 26) { if (P.narrow) { const h = (P.H - gap) * f; P.a = { x: 0, y: 0, w: P.W, h }; P.b = { x: 0, y: h + gap, w: P.W, h: P.H - gap - h }; } return P; }
  function squareBox(p, x0, x1, y0, y1, pad = 10) { const s = Math.min(p.w, p.h) - 2 * pad, ox = p.x + (p.w - s) / 2, oy = p.y + (p.h - s) / 2; return box(x0, x1, y0, y1, ox, oy, s, s); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  const e10 = v => { const e = Math.round(v); return e === 0 ? "1" : e === 1 ? "10" : `1e${e}`; };
  const lg = v => Math.log10(Math.max(v, 1e-300));
  // small dense linear algebra on arrays of rows
  const matvec = (A, x) => A.map(r => r.reduce((s, v, i) => s + v * x[i], 0));
  const dotv = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const norm = a => Math.sqrt(dotv(a, a));
  function orth(cols) { // modified Gram–Schmidt (twice) on a list of column vectors
    const Q = [];
    for (const c of cols) { let v = c.slice(); for (let pass = 0; pass < 2; pass++) for (const q of Q) { const d = dotv(q, v); for (let i = 0; i < v.length; i++) v[i] -= d * q[i]; } const nv = norm(v); if (nv > 1e-12) Q.push(v.map(x => x / nv)); }
    return Q;
  }
  function jacobiEig(S) { // eigen-decomposition of a small symmetric matrix by cyclic Jacobi rotations
    const n = S.length, A = S.map(r => r.slice()), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
      }
    }
    const idx = A.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
    return { vals: idx.map(i => A[i][i]), vecs: idx.map(i => V.map(r => r[i])) };
  }
  function heat(t) { // 0..1 -> colour between panel and accent
    return alpha(C.accent, 0.08 + 0.8 * clamp(t, 0, 1));
  }

  // ---------- PCA in practice tour: units decide the first component ----------
  L.register("pca-units", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: 0, std: "raw" }; knobs(root, S, 1); wire(root, S, {});
    const r = rng(11), n = 160, pts = [];
    for (let i = 0; i < n; i++) { const h = 1.7 + 0.1 * gauss(r); pts.push([h, 70 + 60 * (h - 1.7) + 8 * gauss(r)]); }
    function pc(X) {
      const mx = X.reduce((s, p) => s + p[0], 0) / n, my = X.reduce((s, p) => s + p[1], 0) / n;
      let a = 0, b = 0, c = 0; X.forEach(p => { const u = p[0] - mx, v = p[1] - my; a += u * u; b += u * v; c += v * v; });
      a /= n - 1; b /= n - 1; c /= n - 1;
      const tr = a + c, det = a * c - b * b, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr - l1;
      let v = Math.abs(b) > 1e-14 ? [l1 - c, b] : a >= c ? [1, 0] : [0, 1]; const nv = Math.hypot(...v); v = v.map(x => x / nv);
      return { mx, my, sx: Math.sqrt(a), sy: Math.sqrt(c), l1, l2, v };
    }
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.5);
      const f = 10 ** S.ls; let X = pts.map(p => [p[0] * f, p[1]]);
      const st = pc(X);
      if (S.std === "std") X = X.map(p => [(p[0] - st.mx) / st.sx, (p[1] - st.my) / st.sy]);
      const P = pc(X), cx = P.mx, cy = P.my;
      let half = 0; X.forEach(p => { half = Math.max(half, Math.abs(p[0] - cx), Math.abs(p[1] - cy)); }); half *= 1.1;
      const pad = 34, s = Math.min(W - 2 * pad, H - 2 * pad - 10), B = box(cx - half, cx + half, cy - half, cy + half, (W - s) / 2, pad - 10, s, s);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      label(k, S.std === "std" ? "height (standardised)" : `height (${unitName(f)})`, B.left + B.width, B.top + B.height + 16, { align: "right", size: 11 });
      label(k, S.std === "std" ? "weight (standardised)" : "weight (kg)", B.left + 6, B.top + 6, { base: "top", size: 11 });
      clip(k, B, () => {
        X.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 3, alpha(C.data, 0.55)));
        const L1 = 2.2 * Math.sqrt(P.l1), L2 = 2.2 * Math.sqrt(Math.max(P.l2, 0));
        k.lineWidth = 3; k.strokeStyle = C.accent; k.beginPath(); k.moveTo(B.X(cx - L1 * P.v[0]), B.Y(cy - L1 * P.v[1])); k.lineTo(B.X(cx + L1 * P.v[0]), B.Y(cy + L1 * P.v[1])); k.stroke();
        k.lineWidth = 2; k.strokeStyle = alpha(C.accent, 0.5); k.beginPath(); k.moveTo(B.X(cx + L2 * P.v[1]), B.Y(cy - L2 * P.v[0])); k.lineTo(B.X(cx - L2 * P.v[1]), B.Y(cy + L2 * P.v[0])); k.stroke();
      });
      const ang = Math.atan2(Math.abs(P.v[1]), Math.abs(P.v[0])) * 180 / Math.PI;
      out.innerHTML = `equal scales on both axes · height measured in <b>${S.std === "std" ? "any unit, then standardised" : unitName(f)}</b> · first component (thick line) is <b>${ang.toFixed(0)}°</b> from the height axis and explains <b>${(100 * P.l1 / (P.l1 + P.l2)).toFixed(0)}%</b> of the variance · ` +
        (S.std === "std" ? "standardised, both variables count equally and the component follows the correlation" : ang > 80 ? "weight's larger numbers dominate: PC1 is just weight" : ang < 10 ? "height's numbers dominate: PC1 is just height" : "both variables contribute");
    }
    function unitName(f) { const m = { "-2": "hectometres", "-1": "dekametres", "0": "metres", "1": "decimetres", "2": "centimetres", "3": "millimetres" }; const key = String(Math.round(S.ls)); return Math.abs(S.ls - Math.round(S.ls)) < 0.05 && m[key] ? m[key] : `units of ${fmt(1 / f, 3)} m`; }
    return { el: root, tick() { draw(); } };
  });

  // ---------- PCA in practice playground: t-SNE, live ----------
  L.register("tsne-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { perp: 30, data: "clusters", seed: 1 }; const show = knobs(root, S, 0);
    let st = null, X = null, grp = null, lastPerp = null;
    wire(root, S, { restart: () => { S.seed++; st = null; } }, () => { st = null; X = null; });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", () => { st = null; }));
    const n = 150;
    function makeData() {
      const r = rng(5 + 7 * S.seed); X = []; grp = [];
      for (let i = 0; i < n; i++) {
        const g = S.data === "clusters" ? Math.floor(i / 50) : 0, v = [];
        for (let d = 0; d < 10; d++) {
          if (S.data === "blob") v.push(gauss(r));
          else if (g === 0) v.push(0.2 * gauss(r)); else if (g === 1) v.push(25 + 3 * gauss(r)); else v.push((d === 0 ? 3 : 0) + 0.2 * gauss(r));
        }
        X.push(v); grp.push(g);
      }
    }
    function init() {
      if (!X) makeData();
      const D = X.map(a => X.map(b => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0)));
      const P = D.map((row, i) => {
        const others = row.filter((_, j) => j !== i), mn = Math.min(...others); let lo = 1e-10, hi = 1e10, p = null;
        for (let it = 0; it < 60; it++) {
          const beta = Math.sqrt(lo * hi); p = row.map((d, j) => (j === i ? 0 : Math.exp(-beta * Math.max(d - mn, 0)))); const z = p.reduce((s, v) => s + v, 0); p = p.map(v => v / z);
          const Hh = -p.reduce((s, v) => s + (v > 0 ? v * Math.log(v) : 0), 0); if (Hh > Math.log(S.perp)) lo = beta; else hi = beta;
        }
        return p;
      });
      const Pj = P.map((row, i) => row.map((v, j) => (v + P[j][i]) / (2 * n)));
      const r = rng(99 + S.seed);
      // PCA of the input, for the left panel
      const mu = X[0].map((_, d) => X.reduce((s, v) => s + v[d], 0) / n), Xc = X.map(v => v.map((x, d) => x - mu[d]));
      const Cv = mu.map((_, a) => mu.map((_, b) => Xc.reduce((s, v) => s + v[a] * v[b], 0) / (n - 1))), E = jacobiEig(Cv);
      const pcs = Xc.map(v => [dotv(v, E.vecs[0]), dotv(v, E.vecs[1])]);
      st = { P: Pj, Y: X.map(() => [1e-4 * gauss(r), 1e-4 * gauss(r)]), V: X.map(() => [0, 0]), it: 0, pcs, D, overlap: null };
      lastPerp = S.perp;
    }
    function step() {
      const { P, Y, V } = st, ex = st.it < 100 ? 12 : 1, W = Y.map(a => Y.map(b => 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)));
      let Z = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) Z += W[i][j];
      const mom = st.it < 250 ? 0.5 : 0.8;
      for (let i = 0; i < n; i++) {
        let gx = 0, gy = 0;
        for (let j = 0; j < n; j++) { if (i === j) continue; const m = (ex * P[i][j] - W[i][j] / Z) * W[i][j]; gx += m * (Y[i][0] - Y[j][0]); gy += m * (Y[i][1] - Y[j][1]); }
        V[i][0] = mom * V[i][0] - 400 * gx; V[i][1] = mom * V[i][1] - 400 * gy;
      }
      for (let i = 0; i < n; i++) { Y[i][0] += V[i][0]; Y[i][1] += V[i][1]; }
      st.it++;
    }
    function overlap() {
      const nn = rows => rows.map((row, i) => row.map((d, j) => [d, j]).filter(e => e[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 10).map(e => e[1]));
      const DY = st.Y.map(a => st.Y.map(b => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)), A = nn(st.D), Bn = nn(DY);
      return A.reduce((s, a, i) => s + a.filter(j => Bn[i].includes(j)).length / 10, 0) / n;
    }
    const cols = () => [C.data, C.accent, C.ink];
    function scatter(k, p, pts, title) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; pts.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, h = Math.max(x1 - x0, y1 - y0, 1e-9) * 0.56;
      const B = squareBox({ x: p.x, y: p.y + 18, w: p.w, h: p.h - 18 }, cx - h, cx + h, cy - h, cy + h, 6);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      label(k, title, B.left, B.top - 6, { size: 11 });
      pts.forEach((q, i) => dot(k, B.X(q[0]), B.Y(q[1]), 3, alpha(cols()[grp[i]], 0.8)));
    }
    let acc = 0;
    function draw(dt) {
      if (!st) init();
      if (st.it < 700) { acc += reduced() ? 50 : 6; while (acc >= 1 && st.it < 700) { step(); acc--; } } else if (st.overlap === null) st.overlap = overlap();
      const P = tall(panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.9 }), 0.5), k = P.k;
      scatter(k, P.a, st.pcs, "input, first two principal components");
      scatter(k, P.b, st.Y, `t-SNE map, perplexity ${lastPerp}, iteration ${st.it}`);
      const spread = (A, g) => { const m = A.filter((_, i) => grp[i] === g); const cx = m.reduce((s, q) => s + q[0], 0) / m.length, cy = m.reduce((s, q) => s + q[1], 0) / m.length; return Math.sqrt(m.reduce((s, q) => s + (q[0] - cx) ** 2 + (q[1] - cy) ** 2, 0) / m.length); };
      out.innerHTML = (S.data === "clusters" ? `three groups in 10-D: tight (teal), wide and far (orange, 15× larger), tight and near the first (dark) · in the t-SNE map the spreads are ${[0, 1, 2].map(g => fmt(spread(st.Y, g), 1)).join(", ")}` : "one Gaussian blob in 10-D, with no clusters at all") +
        ` · ${st.overlap === null ? "optimising…" : `10-nearest-neighbour overlap with the input: <b>${fmt(st.overlap, 2)}</b>`}`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Floating point tour: the representable numbers of a toy format ----------
  L.register("float-line", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 3, x: 5.3 }; knobs(root, S, 2);
    const EMIN = -2, EMAX = 3;
    function values(p) { // normal numbers (1.f)·2^e plus subnormals 0.f·2^EMIN, with p fraction bits
      const v = [0];
      for (let m = 1; m < 2 ** p; m++) v.push(m / 2 ** p * 2 ** EMIN);
      for (let e = EMIN; e <= EMAX; e++) for (let m = 0; m < 2 ** p; m++) v.push((1 + m / 2 ** p) * 2 ** e);
      return v;
    }
    function draw() {
      const p = Math.round(S.p), V = values(p), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.75 : 0.34);
      const top = narrow ? 40 : 46, B = box(0, 16, 0, 1, 18, top, W - 36, H - top - 70);
      const y = B.top + B.height * 0.5;
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, y); k.lineTo(B.left + B.width, y); k.stroke();
      for (let e = EMIN; e <= EMAX + 1; e++) { const xx = B.X(2 ** e); if (2 ** e > 16) break; k.strokeStyle = alpha(C.ink, 0.25); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(xx, y - 34); k.lineTo(xx, y + 22); k.stroke(); k.setLineDash([]); if (2 ** e >= 1) label(k, String(2 ** e), xx, y + 36, { align: "center", size: 11 }); }
      V.forEach(v => { if (v > 16) return; const xx = B.X(v); k.strokeStyle = v < 2 ** EMIN ? alpha(C.data, 0.6) : C.data; k.lineWidth = 1.5; k.beginPath(); k.moveTo(xx, y - 12); k.lineTo(xx, y + 12); k.stroke(); });
      label(k, `${p} fraction bit${p > 1 ? "s" : ""}, exponents ${EMIN}…${EMAX}`, B.left, 18, { size: 11, base: "top" });
      const x = S.x; let best = V[0]; V.forEach(v => { if (Math.abs(v - x) < Math.abs(best - x) || (Math.abs(v - x) === Math.abs(best - x) && v > best)) best = v; });
      const xx = B.X(x), xb = B.X(best);
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(xx, y - 30); k.lineTo(xx, y - 4); k.stroke();
      dot(k, xb, y, 6, C.accent, C.panel, 2);
      label(k, `x = ${x.toFixed(2)}`, xx, y - 36, { align: xx > W - 80 ? "right" : "center", size: 11, color: C.accent });
      const e = Math.floor(Math.log2(Math.max(x, 2 ** EMIN))), gap = 2 ** (e - p), rel = Math.abs(best - x) / x, u = 2 ** -(p + 1);
      out.innerHTML = `x = ${x.toFixed(3)} lies in [${fmt(2 ** e, 2)}, ${fmt(2 ** (e + 1), 2)}), where the numbers are spaced ${fmt(gap, 4)} apart · it rounds to <b>${fmt(best, 4)}</b> · relative error <b>${fmt(rel, 4)}</b>, never more than the unit roundoff u = 2^-(p+1) = ${fmt(u, 4)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Floating point playground: the finite-difference error curve ----------
  L.register("fd-error", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lh: -5, prec: 64 }; knobs(root, S, 1); wire(root, S, {});
    const f = Math.sin, df = Math.cos, x0 = 1;
    const r32 = Math.fround;
    function fwd(h, p) { if (p === 64) return (f(x0 + h) - f(x0)) / h; const xh = r32(r32(x0) + r32(h)); return r32(r32(r32(f(xh)) - r32(f(r32(x0)))) / r32(xh - r32(x0) || h)); }
    function cen(h, p) { if (p === 64) return (f(x0 + h) - f(x0 - h)) / (2 * h); const a = r32(r32(x0) + r32(h)), b = r32(r32(x0) - r32(h)); return r32(r32(r32(f(a)) - r32(f(b))) / r32(a - b || 2 * h)); }
    const cache = {};
    function curves(p) {
      if (cache[p]) return cache[p];
      const F = [], Cn = [];
      for (let e = -16; e <= 0.001; e += 0.05) { const h = 10 ** e; F.push([e, lg(Math.abs(fwd(h, p) - df(x0)) || 1e-17)]); Cn.push([e, lg(Math.abs(cen(h, p) - df(x0)) || 1e-17)]); }
      return (cache[p] = { F, Cn });
    }
    function draw() {
      const p = S.prec, eps = p === 64 ? 2 ** -53 : 2 ** -24, { F, Cn } = curves(p), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.9 : 0.46);
      const B = box(-16, 0, -17, 1, narrow ? 44 : 54, 18, W - (narrow ? 58 : 74), H - 62);
      axes(k, B, { xs: [-16, -12, -8, -4, 0], ys: [-16, -12, -8, -4, 0], fx: v => `1e${v}`, fy: v => (v === 0 ? "1" : `1e${v}`), xl: "step h →", yl: "error in f′(1), log scale", grid: true });
      const ff = 0.5 * Math.abs(Math.sin(x0)), fc = Math.abs(Math.cos(x0)) / 6;
      curve(k, B, e => lg(2 * eps / 10 ** e + ff * 10 ** e), -16, 0, alpha(C.data, 0.8), 1.5, { dash: [5, 4] });
      curve(k, B, e => lg(eps / 10 ** e + fc * 10 ** (2 * e)), -16, 0, alpha(C.accent, 0.8), 1.5, { dash: [5, 4] });
      path(k, B, F, C.data, 2); path(k, B, Cn, C.accent, 2);
      const h = 10 ** S.lh, ef = Math.abs(fwd(h, p) - df(x0)), ec = Math.abs(cen(h, p) - df(x0));
      k.strokeStyle = alpha(C.ink, 0.4); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(S.lh), B.top); k.lineTo(B.X(S.lh), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(S.lh), B.Y(clamp(lg(ef || 1e-17), -17, 1)), 5, C.data, C.panel, 2); dot(k, B.X(S.lh), B.Y(clamp(lg(ec || 1e-17), -17, 1)), 5, C.accent, C.panel, 2);
      const lx = B.left + B.width - 8; label(k, "forward (f(x+h) − f(x))/h", lx, B.top + B.height - 40, { align: "right", size: 11, color: C.data }); label(k, "central (f(x+h) − f(x−h))/2h", lx, B.top + B.height - 24, { align: "right", size: 11, color: C.accent }); label(k, "dashed: rounding/h + truncation", lx, B.top + B.height - 8, { align: "right", size: 11 });
      const hf = Math.sqrt(4 * eps / Math.abs(Math.sin(x0))), hc = Math.cbrt(3 * eps / Math.abs(Math.cos(x0)));
      out.innerHTML = `float${p}, unit roundoff ${eps.toExponential(1)} · h = ${h.toExponential(1)}: forward error <b>${ef.toExponential(1)}</b>, central error <b>${ec.toExponential(1)}</b> · best h ≈ √ε ≈ ${hf.toExponential(0)} (forward) and ∛ε ≈ ${hc.toExponential(0)} (central): smaller steps lose to cancellation`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Linear solvers tour: Gaussian elimination, with and without pivoting, in single precision ----------
  L.register("lu-steps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { step: 0, piv: "yes" }; knobs(root, S, 0); wire(root, S, {});
    const r32 = Math.fround, A0 = [[1e-6, 1, 2, 1], [1, 1, 1, 2], [2, 1, 3, 1], [1, 3, 1, 1]], xt = [1, 1, 1, 1], b0 = A0.map(r => r.reduce((s, v) => s + v, 0));
    function run(pivot, steps) { // elimination on [A | b] in float32; multipliers stored below the diagonal
      const M = A0.map((r, i) => r.concat([b0[i]]).map(r32)), isL = M.map(r => r.map(() => false)); let swapped = null;
      for (let kk = 0; kk < steps; kk++) {
        if (pivot) { let p = kk; for (let i = kk + 1; i < 4; i++) if (Math.abs(M[i][kk]) > Math.abs(M[p][kk])) p = i; if (p !== kk) { [M[p], M[kk]] = [M[kk], M[p]]; [isL[p], isL[kk]] = [isL[kk], isL[p]]; } if (kk === steps - 1) swapped = p !== kk ? [kk, p] : null; }
        for (let i = kk + 1; i < 4; i++) { const l = r32(M[i][kk] / M[kk][kk]); for (let j = kk + 1; j < 5; j++) M[i][j] = r32(M[i][j] - r32(l * M[kk][j])); M[i][kk] = l; isL[i][kk] = true; }
      }
      return { M, isL, swapped };
    }
    function solve(M) { const x = [0, 0, 0, 0]; for (let i = 3; i >= 0; i--) { let s = M[i][4]; for (let j = i + 1; j < 4; j++) s = r32(s - r32(M[i][j] * x[j])); x[i] = r32(s / M[i][i]); } return x; }
    const show = v => { const a = Math.abs(v); if (a === 0) return "0"; if (a >= 1e4 || a < 1e-3) return v.toExponential(1).replace("e+", "e"); return String(+v.toPrecision(4)); };
    function draw() {
      const st = Math.round(S.step), pv = S.piv === "yes", { M, isL, swapped } = run(pv, st), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.78 : 0.4);
      const cw = Math.min((W - 40) / 5.3, narrow ? 70 : 96), ch = Math.min((H - 60) / 4, 46), x0 = (W - cw * 5.3) / 2, y0 = 30;
      let maxA = 0, maxU = 0; A0.forEach(r => r.forEach(v => { maxA = Math.max(maxA, Math.abs(v)); }));
      M.forEach((r, i) => r.slice(0, 4).forEach((v, j) => { if (!isL[i][j]) maxU = Math.max(maxU, Math.abs(v)); }));
      label(k, "A", x0 + 2 * cw, y0 - 10, { align: "center", size: 12 }); label(k, "b", x0 + 4.3 * cw + cw / 2, y0 - 10, { align: "center", size: 12 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
        const xx = x0 + (j === 4 ? 4.3 : j) * cw, yy = y0 + i * ch, v = M[i][j], mul = j < 4 && isL[i][j];
        const t = mul ? 0 : clamp((lg(Math.abs(v)) + 1) / 7, 0, 1);
        k.fillStyle = mul ? alpha(C.muted, 0.1) : heat(t); k.fillRect(xx + 1, yy + 1, cw - 2, ch - 2);
        if (st < 4 && i === st && j === st) { k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(xx + 1, yy + 1, cw - 2, ch - 2); }
        label(k, show(v), xx + cw / 2, yy + ch / 2, { align: "center", base: "middle", size: narrow ? 11 : 13, color: mul ? C.muted : C.ink });
      }
      if (swapped) { const [a, c] = swapped; label(k, `rows ${a + 1} ↔ ${c + 1}`, x0 - 4, y0 + (a + 0.5) * ch, { align: "right", base: "middle", size: 10 }); }
      let msg = `grey: multipliers lᵢⱼ (the L factor) · shading: size of the entry · outlined: next pivot · single precision, ${pv ? "partial pivoting" : "no pivoting"} · after ${st} of 3 elimination steps · largest entry of U so far ${show(maxU)} (growth ${show(maxU / maxA)}×)`;
      if (st === 3) { const x = solve(M), err = Math.max(...x.map((v, i) => Math.abs(v - xt[i]))); msg += ` · back substitution gives x = (${x.map(v => v.toPrecision(4)).join(", ")}), max error <b>${err.toExponential(1)}</b> (true x = 1, 1, 1, 1)`; }
      else msg += ` · the pivot is ${show(M[st][st])}`;
      out.innerHTML = msg;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Linear solvers playground: least squares by normal equations vs QR ----------
  L.register("lsq-cond", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { deg: 8, basis: "mono" }; knobs(root, S, 0); wire(root, S, {}, () => { cache = null; });
    const m = 40, ts = Array.from({ length: m }, (_, i) => i / (m - 1)); let cache = null;
    function leg(x, d) { const u = 2 * x - 1, P = [1, u]; for (let q = 2; q <= d; q++) P.push(((2 * q - 1) * u * P[q - 1] - (q - 1) * P[q - 2]) / q); return P.slice(0, d + 1); }
    const row = (t, d) => (S.basis === "mono" ? Array.from({ length: d + 1 }, (_, j) => t ** j) : leg(t, d));
    function chol(G, rhs) { const n = rhs.length, Lm = G.map(r => r.map(() => 0)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = G[i][j]; for (let q = 0; q < j; q++) s -= Lm[i][q] * Lm[j][q]; if (i === j) { if (s <= 0) return null; Lm[i][i] = Math.sqrt(s); } else Lm[i][j] = s / Lm[j][j]; }
      const z = []; for (let i = 0; i < n; i++) { let s = rhs[i]; for (let q = 0; q < i; q++) s -= Lm[i][q] * z[q]; z.push(s / Lm[i][i]); } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let q = i + 1; q < n; q++) s -= Lm[q][i] * x[q]; x[i] = s / Lm[i][i]; } return x; }
    function qrSolve(A, y) { // Householder QR, applied to y as we go
      const R = A.map(r => r.slice()), c = y.slice(), n = A[0].length;
      for (let kk = 0; kk < n; kk++) { let s = 0; for (let i = kk; i < m; i++) s += R[i][kk] ** 2; const nx = Math.sqrt(s), v = []; for (let i = kk; i < m; i++) v.push(R[i][kk]); v[0] += (v[0] >= 0 ? 1 : -1) * nx; const nv = norm(v); if (nv === 0) continue; for (let i = 0; i < v.length; i++) v[i] /= nv;
        for (let j = kk; j < n; j++) { let d = 0; for (let i = kk; i < m; i++) d += v[i - kk] * R[i][j]; for (let i = kk; i < m; i++) R[i][j] -= 2 * d * v[i - kk]; }
        let d = 0; for (let i = kk; i < m; i++) d += v[i - kk] * c[i]; for (let i = kk; i < m; i++) c[i] -= 2 * d * v[i - kk]; }
      const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = c[i]; for (let j = i + 1; j < n; j++) s -= R[i][j] * x[j]; x[i] = s / R[i][i]; } return x; }
    function solveDeg(d) {
      const A = ts.map(t => row(t, d)), ct = Array(d + 1).fill(1), y = A.map(r => dotv(r, ct));
      const G = A[0].map((_, a) => A[0].map((_, b) => A.reduce((s, r) => s + r[a] * r[b], 0))), rhs = A[0].map((_, a) => A.reduce((s, r, i) => s + r[a] * y[i], 0));
      const cn = chol(G, rhs), cq = qrSolve(A, y), err = c => (c && c.every(isFinite) ? norm(c.map((v, i) => v - 1)) / Math.sqrt(d + 1) : Infinity);
      const E = jacobiEig(G), kap = Math.sqrt(Math.abs(E.vals[0] / E.vals[E.vals.length - 1]));
      return { cn, cq, en: err(cn), eq: err(cq), kap, ct };
    }
    function data() { if (!cache) { cache = []; for (let d = 1; d <= 16; d++) cache.push(solveDeg(d)); } return cache; }
    function draw() {
      const D = data(), d = Math.round(S.deg), cur = D[d - 1], P = tall(panes(cv, { frac: 0.45, wide: 0.44, narrow: 1.4 }), 0.42), k = P.k;
      const A = boxIn(P.a, 0, 1, 0, 1, 44, 18, 10, 34);
      const fx = (c, t) => (c ? dotv(row(t, d), c) : NaN), truth = t => dotv(row(t, d), cur.ct);
      const lo = Math.min(...ts.map(truth)), hi = Math.max(...ts.map(truth)), Bp = boxIn(P.a, 0, 1, lo - 0.1 * (hi - lo + 1), hi + 0.1 * (hi - lo + 1), 44, 18, 10, 34);
      axes(k, Bp, { xs: [0, 0.5, 1], ys: [], xl: "t", yl: `degree ${d} fit, all coefficients 1` });
      ts.forEach(t => dot(k, Bp.X(t), Bp.Y(truth(t)), 3, C.data));
      curve(k, Bp, t => fx(cur.cq, t), 0, 1, C.ink, 2); curve(k, Bp, t => fx(cur.cn, t), 0, 1, C.accent, 2, { dash: [6, 4] });
      const Bx = boxIn(P.b, 1, 16, -17, 2, 48, 18, 10, 34);
      axes(k, Bx, { xs: [1, 4, 8, 12, 16], ys: [-16, -12, -8, -4, 0], fy: v => (v === 0 ? "1" : `1e${v}`), xl: "degree →", yl: "error in the coefficients", grid: true });
      const pl = key => D.map((q, i) => [i + 1, clamp(lg(q[key]), -17, 2)]);
      path(k, Bx, pl("en"), C.accent, 2.2); path(k, Bx, pl("eq"), C.ink, 2.2);
      path(k, Bx, D.map((q, i) => [i + 1, clamp(lg(q.kap * 1.1e-16), -17, 2)]), alpha(C.muted, 0.9), 1.4, [3, 4]);
      path(k, Bx, D.map((q, i) => [i + 1, clamp(lg(q.kap ** 2 * 1.1e-16), -17, 2)]), alpha(C.accent, 0.6), 1.4, [3, 4]);
      dot(k, Bx.X(d), Bx.Y(clamp(lg(cur.en), -17, 2)), 5, C.accent, C.panel, 2); dot(k, Bx.X(d), Bx.Y(clamp(lg(cur.eq), -17, 2)), 5, C.ink, C.panel, 2);
      const lx = Bx.left + Bx.width - 6, ly = Bx.top + Bx.height - 40; label(k, "normal equations", lx, ly, { size: 11, color: C.accent, align: "right" }); label(k, "Householder QR", lx, ly + 15, { size: 11, color: C.ink, align: "right" }); label(k, "dotted: κ·u and κ²·u", lx, ly + 30, { size: 11, align: "right" });
      out.innerHTML = `${S.basis === "mono" ? "monomials 1, t, t², …" : "Legendre polynomials"} on 40 points, degree ${d} · condition number κ(A) = <b>${cur.kap.toExponential(1)}</b> · coefficient error: normal equations <b>${isFinite(cur.en) ? cur.en.toExponential(0) : "failed (Cholesky broke down)"}</b>, QR <b>${cur.eq.toExponential(0)}</b> · forming AᵀA squares κ`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Iterative solvers tour: steepest descent zigzags, conjugate gradients take two steps ----------
  L.register("cg-vs-sd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lk: 1, ang: 30 }; knobs(root, S, 2);
    function setup() {
      const kap = 10 ** S.lk, a = S.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const A = [[c * c + kap * s * s, (1 - kap) * c * s], [(1 - kap) * c * s, s * s + kap * c * c]], xs = [0.3, -0.2], b = matvec(A, xs);
      return { kap, A, b, xs };
    }
    function runs(Q) {
      const x0 = [-2.4, 1.6], sd = [x0.slice()], cg = [x0.slice()];
      let x = x0.slice(); for (let it = 0; it < 4000; it++) { const r = Q.b.map((v, i) => v - matvec(Q.A, x)[i]); if (norm(r) < 1e-8) break; const Ar = matvec(Q.A, r), al = dotv(r, r) / dotv(r, Ar); x = x.map((v, i) => v + al * r[i]); sd.push(x.slice()); }
      x = x0.slice(); let r = Q.b.map((v, i) => v - matvec(Q.A, x)[i]), p = r.slice();
      for (let it = 0; it < 2; it++) { const Ap = matvec(Q.A, p), rr = dotv(r, r), al = rr / dotv(p, Ap); x = x.map((v, i) => v + al * p[i]); r = r.map((v, i) => v - al * Ap[i]); const be = dotv(r, r) / rr; p = r.map((v, i) => v + be * p[i]); cg.push(x.slice()); }
      return { sd, cg };
    }
    function draw() {
      const Q = setup(), R = runs(Q), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.5);
      const B = squareBox({ x: 0, y: 0, w: W, h: H }, -3, 3, -3, 3, 12);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      const fq = (x, y) => { const d = [x - Q.xs[0], y - Q.xs[1]], Ad = matvec(Q.A, d); return 0.5 * dotv(d, Ad); };
      // contours: ellipses around the minimiser, drawn parametrically
      const E = jacobiEig(Q.A);
      clip(k, B, () => {
        for (let lev = 1; lev <= 9; lev++) {
          const c = 0.02 * 2.2 ** lev; k.strokeStyle = alpha(C.muted, 0.35); k.lineWidth = 1; k.beginPath();
          for (let t = 0; t <= 200; t++) { const th = 2 * Math.PI * t / 200, u = Math.sqrt(2 * c / E.vals[0]) * Math.cos(th), v = Math.sqrt(2 * c / E.vals[1]) * Math.sin(th), x = Q.xs[0] + u * E.vecs[0][0] + v * E.vecs[1][0], y = Q.xs[1] + u * E.vecs[0][1] + v * E.vecs[1][1]; t ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); }
          k.stroke();
        }
        const pl = (pts, col, lw) => { k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); pts.forEach((p, i) => (i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1])))); k.stroke(); pts.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 2.5, col)); };
        pl(R.sd.slice(0, 200), C.data, 1.5); pl(R.cg, C.accent, 3);
        dot(k, B.X(Q.xs[0]), B.Y(Q.xs[1]), 5, C.ink, C.panel, 2); dot(k, B.X(-2.4), B.Y(1.6), 5, C.panel, C.ink, 2);
      });
      label(k, "steepest descent", B.left + 8, B.top + 16, { size: 11, color: C.data }); label(k, "conjugate gradients", B.left + 8, B.top + 31, { size: 11, color: C.accent });
      const rate = (Q.kap - 1) / (Q.kap + 1);
      out.innerHTML = `κ = ${fmt(Q.kap, 1)} · steepest descent needs <b>${R.sd.length - 1}</b> steps to reach 1e-8 (each shrinks the error by up to (κ−1)/(κ+1) = ${fmt(rate, 3)}) · conjugate gradients: <b>2</b> steps, exactly, because its second direction is A-conjugate to the first`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Iterative solvers playground: the 2-D Poisson equation ----------
  L.register("poisson-iter", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { meth: "jacobi", it: 0, playing: !reduced() }, m = 24, N = m * m, MAXIT = 600;
    let hist = null;
    const playBtn = root.querySelector("[data-act=play]"), sync = () => { if (playBtn) playBtn.textContent = S.playing ? "Pause" : "Play"; };
    wire(root, S, { play: () => { if (S.it >= MAXIT) S.it = 0; S.playing = !S.playing; sync(); }, reset: () => { S.it = 0; S.playing = true; sync(); } }, () => {}); sync();
    const Ax = x => { const y = new Float64Array(N); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const q = i * m + j; let v = 4 * x[q]; if (i > 0) v -= x[q - m]; if (i < m - 1) v -= x[q + m]; if (j > 0) v -= x[q - 1]; if (j < m - 1) v -= x[q + 1]; y[q] = v; } return y; };
    function build() { // exact solution: a smooth bump plus a wiggle; b = A x*
      const xs = new Float64Array(N); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const u = (i + 1) / (m + 1), v = (j + 1) / (m + 1); xs[i * m + j] = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + 0.3 * Math.sin(5 * Math.PI * u) * Math.sin(3 * Math.PI * v); }
      const b = Ax(xs), nb = Math.hypot(...b), H = {};
      const rec = (x, arr, snaps, it) => { const r = Ax(x); let s = 0; for (let q = 0; q < N; q++) s += (b[q] - r[q]) ** 2; arr.push(Math.sqrt(s) / nb); if (it % 2 === 0) snaps.push(Float64Array.from(x, (v, q) => v - xs[q])); };
      const w = 2 / (1 + Math.sin(Math.PI / (m + 1)));
      for (const meth of ["jacobi", "gs", "sor"]) {
        const x = new Float64Array(N), res = [], snaps = []; rec(x, res, snaps, 0);
        for (let it = 1; it <= MAXIT; it++) {
          if (meth === "jacobi") { const r = Ax(x); for (let q = 0; q < N; q++) x[q] += (b[q] - r[q]) / 4; }
          else for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const q = i * m + j; let s = b[q]; if (i > 0) s += x[q - m]; if (i < m - 1) s += x[q + m]; if (j > 0) s += x[q - 1]; if (j < m - 1) s += x[q + 1]; const g = s / 4; x[q] = meth === "gs" ? g : x[q] + w * (g - x[q]); }
          rec(x, res, snaps, it);
        }
        H[meth] = { res, snaps };
      }
      const x = new Float64Array(N), res = [], snaps = []; rec(x, res, snaps, 0);
      let r = Float64Array.from(b), p = Float64Array.from(b), rr = r.reduce((s, v) => s + v * v, 0);
      for (let it = 1; it <= MAXIT; it++) {
        if (Math.sqrt(rr) / nb > 1e-15) { const Ap = Ax(p); let pAp = 0; for (let q = 0; q < N; q++) pAp += p[q] * Ap[q]; const al = rr / pAp; for (let q = 0; q < N; q++) { x[q] += al * p[q]; r[q] -= al * Ap[q]; } const rn = r.reduce((s, v) => s + v * v, 0); for (let q = 0; q < N; q++) p[q] = r[q] + rn / rr * p[q]; rr = rn; }
        rec(x, res, snaps, it);
      }
      H.cg = { res, snaps }; H.w = w; return H;
    }
    const names = { jacobi: "Jacobi", gs: "Gauss–Seidel", sor: "SOR", cg: "conjugate gradients" };
    let acc = 0;
    function draw(dt) {
      if (!hist) hist = build();
      if (S.playing) { acc += (dt || 0) * 0.06; while (acc >= 1) { S.it = Math.min(MAXIT, S.it + 2); acc--; } if (S.it >= MAXIT) { S.playing = false; sync(); } }
      const it = S.it, P = tall(panes(cv, { frac: 0.42, wide: 0.46, narrow: 1.5 }), 0.5), k = P.k;
      const snap = hist[S.meth].snaps[Math.floor(it / 2)], B = squareBox({ x: P.a.x, y: P.a.y + 18, w: P.a.w, h: P.a.h - 18 }, 0, m, 0, m, 6);
      let mx = 0; for (let q = 0; q < N; q++) mx = Math.max(mx, Math.abs(snap[q]));
      const cs = B.width / m; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const v = snap[i * m + j] / (mx || 1); k.fillStyle = v >= 0 ? alpha(C.accent, clamp(Math.abs(v), 0, 1)) : alpha(C.data, clamp(Math.abs(v), 0, 1)); k.fillRect(B.left + j * cs, B.top + i * cs, cs + 0.5, cs + 0.5); }
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      label(k, `error x − x* after ${it} its (${names[S.meth]}), colour rescaled`, B.left, B.top - 6, { size: 11 });
      const Bx = boxIn(P.b, 0, MAXIT, -12, 0.5, 46, 18, 12, 34);
      axes(k, Bx, { xs: [0, 200, 400, 600], ys: [-12, -9, -6, -3, 0], fy: v => (v === 0 ? "1" : `1e${v}`), xl: "iteration →", yl: "relative residual", grid: true });
      const cols = { jacobi: C.muted, gs: C.data, sor: C.ink, cg: C.accent };
      for (const key of ["jacobi", "gs", "sor", "cg"]) { const R = hist[key].res; path(k, Bx, R.map((v, i) => [i, clamp(lg(v), -12, 0.5)]), cols[key], key === S.meth ? 3 : 1.5); }
      k.strokeStyle = alpha(C.ink, 0.4); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(Bx.X(it), Bx.top); k.lineTo(Bx.X(it), Bx.top + Bx.height); k.stroke(); k.setLineDash([]);
      let ly = Bx.top + Bx.height - 66; for (const key of ["jacobi", "gs", "sor", "cg"]) { label(k, names[key], Bx.left + Bx.width - 6, ly, { align: "right", size: 11, color: cols[key] }); ly += 15; }
      const res = hist[S.meth].res[it];
      out.innerHTML = `${m}×${m} grid, ${N} unknowns · ${names[S.meth]}${S.meth === "sor" ? ` (ω = ${hist.w.toFixed(3)})` : ""}, iteration ${it}: relative residual <b>${res.toExponential(1)}</b>, largest error ${mx.toExponential(1)} · the smooth part of the error is the slowest to die for the stationary methods`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Eigenvalue algorithms tour: power iteration in the plane ----------
  L.register("power-iter", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ratio: 0.6, t: 0, playing: !reduced(), seed: 1 }; knobs(root, S, 2);
    const playBtn = root.querySelector("[data-act=play]"), sync = () => { if (playBtn) playBtn.textContent = S.playing ? "Pause" : "Play"; };
    wire(root, S, { play: () => { S.playing = !S.playing; sync(); }, restart: () => { S.t = 0; S.seed++; S.playing = true; sync(); } }); sync();
    const th = 0.5, v1 = [Math.cos(th), Math.sin(th)], v2 = [-Math.sin(th), Math.cos(th)];
    function iterates(ratio) {
      const A = [[v1[0] * v1[0] + ratio * v2[0] * v2[0], v1[0] * v1[1] + ratio * v2[0] * v2[1]], [v1[0] * v1[1] + ratio * v2[0] * v2[1], v1[1] * v1[1] + ratio * v2[1] * v2[1]]];
      const r = rng(3 + S.seed); let a = Math.PI * (0.55 + 0.35 * r()); let x = [Math.cos(a + th), Math.sin(a + th)]; const xs = [x];
      for (let i = 0; i < 30; i++) { x = matvec(A, x); const nx = norm(x); x = x.map(v => v / nx); xs.push(x); }
      return { A, xs };
    }
    function draw(dt) {
      if (S.playing) { S.t = Math.max(0, S.t + (dt || 0) / 700); if (S.t > 14) S.t = 0; }
      const { A, xs } = iterates(S.ratio), kmax = clamp(Math.floor(S.t), 0, 14), P = tall(panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.6 }), 0.55), k = P.k;
      const B = squareBox(P.a, -1.25, 1.25, -1.25, 1.25, 8);
      k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1; k.beginPath(); for (let i = 0; i <= 100; i++) { const a = 2 * Math.PI * i / 100; i ? k.lineTo(B.X(Math.cos(a)), B.Y(Math.sin(a))) : k.moveTo(B.X(Math.cos(a)), B.Y(Math.sin(a))); } k.stroke();
      k.strokeStyle = alpha(C.data, 0.8); k.lineWidth = 1.5; k.beginPath(); for (let i = 0; i <= 100; i++) { const a = 2 * Math.PI * i / 100, y = matvec(A, [Math.cos(a), Math.sin(a)]); i ? k.lineTo(B.X(y[0]), B.Y(y[1])) : k.moveTo(B.X(y[0]), B.Y(y[1])); } k.stroke();
      k.setLineDash([4, 4]); k.strokeStyle = alpha(C.ink, 0.5); [v1, v2].forEach(v => { k.beginPath(); k.moveTo(B.X(-1.2 * v[0]), B.Y(-1.2 * v[1])); k.lineTo(B.X(1.2 * v[0]), B.Y(1.2 * v[1])); k.stroke(); }); k.setLineDash([]);
      label(k, "v₁ (λ = 1)", B.X(1.05 * v1[0]), B.Y(1.05 * v1[1]) - 6, { size: 11, align: "center" });
      for (let i = 0; i <= kmax; i++) { const x = xs[i], a = i === kmax ? 1 : 0.25 + 0.5 * i / Math.max(kmax, 1); k.strokeStyle = alpha(C.accent, a); k.lineWidth = i === kmax ? 3 : 1.5; k.beginPath(); k.moveTo(B.X(0), B.Y(0)); k.lineTo(B.X(x[0]), B.Y(x[1])); k.stroke(); dot(k, B.X(x[0]), B.Y(x[1]), i === kmax ? 4.5 : 2.5, alpha(C.accent, a)); }
      const ang = xs.map(x => Math.abs(x[0] * v2[0] + x[1] * v2[1]) / Math.abs(x[0] * v1[0] + x[1] * v1[1])), Bx = boxIn(P.b, 0, 14, -10, 1, 46, 18, 12, 34);
      axes(k, Bx, { xs: [0, 2, 4, 6, 8, 10, 12, 14], ys: [-10, -8, -6, -4, -2, 0], fy: e10, xl: "iteration k →", yl: "tan of angle to v₁", grid: true });
      path(k, Bx, ang.slice(0, 15).map((v, i) => [i, clamp(lg(v), -10, 1)]), alpha(C.accent, 0.35), 1.5);
      path(k, Bx, ang.slice(0, kmax + 1).filter((_, i) => i <= 14).map((v, i) => [i, clamp(lg(v), -10, 1)]), C.accent, 2.5);
      curve(k, Bx, t => lg(ang[0]) + t * lg(S.ratio), 0, 14, alpha(C.ink, 0.6), 1.3, { dash: [4, 4] });
      label(k, "dashed: slope log|λ₂/λ₁|", Bx.left + 6, Bx.top + Bx.height - 8, { size: 11 });
      out.innerHTML = `Left: the unit circle, its image under A (teal) and the iterates xₖ · A has eigenvalues 1 and λ₂ = ${S.ratio.toFixed(2)} · step ${kmax}: xₖ = Aᵏx₀/‖Aᵏx₀‖, tan of its angle to v₁ is <b>${ang[kmax].toExponential(1)}</b>, shrinking by |λ₂/λ₁| = ${S.ratio.toFixed(2)} each step` + (S.ratio > 0.9 ? " · close eigenvalues make convergence slow" : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Eigenvalue algorithms playground: randomised SVD ----------
  L.register("rsvd-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alpha: 1, k: 10, seed: 1 }; knobs(root, S, 1);
    const m = 240, n = 100, P0 = 5; let base = null, cache = {};
    wire(root, S, { redraw: () => { S.seed++; cache = {}; } });
    function makeBase() { const r = rng(42); const U = orth(Array.from({ length: n }, () => Array.from({ length: m }, () => gauss(r)))), V = orth(Array.from({ length: n }, () => Array.from({ length: n }, () => gauss(r)))); return { U, V }; }
    function errFor(al, kk, q) {
      const key = `${al.toFixed(2)}|${kk}|${q}|${S.seed}`; if (cache[key]) return cache[key];
      const s = Array.from({ length: n }, (_, j) => (j + 1) ** -al), { U, V } = base;
      const Amul = x => { const t = V.map((v, j) => s[j] * dotv(v, x)); const y = new Array(m).fill(0); U.forEach((u, j) => { for (let i = 0; i < m; i++) y[i] += t[j] * u[i]; }); return y; };
      const Atmul = y => { const t = U.map((u, j) => s[j] * dotv(u, y)); const x = new Array(n).fill(0); V.forEach((v, j) => { for (let i = 0; i < n; i++) x[i] += t[j] * v[i]; }); return x; };
      const r = rng(1000 + S.seed); let Y = Array.from({ length: kk + P0 }, () => Amul(Array.from({ length: n }, () => gauss(r))));
      for (let i = 0; i < q; i++) { Y = orth(Y); Y = Y.map(y => Amul(Atmul(y))); }
      const Q0 = orth(Y);
      // truncate the sketch to rank k: top-k left singular vectors of B = Q0ᵀA via the small Gram matrix B Bᵀ
      const Bt = Q0.map(qv => Atmul(qv)), G = Bt.map(a => Bt.map(b => dotv(a, b))), W = jacobiEig(G).vecs.slice(0, kk);
      const Q = orth(W.map(w => { const y = new Array(m).fill(0); w.forEach((c, j) => { for (let i = 0; i < m; i++) y[i] += c * Q0[j][i]; }); return y; }));
      // spectral norm of (I - QQᵀ)A by power iteration on its Gram matrix
      const resid = x => { const y = Amul(x); Q.forEach(qv => { const d = dotv(qv, y); for (let i = 0; i < m; i++) y[i] -= d * qv[i]; }); return y; };
      const residT = y => { const z = y.slice(); Q.forEach(qv => { const d = dotv(qv, z); for (let i = 0; i < m; i++) z[i] -= d * qv[i]; }); return Atmul(z); };
      let x = Array.from({ length: n }, () => gauss(r)), sig = 0;
      for (let it = 0; it < 200; it++) { const z = residT(resid(x)), nz = norm(z); sig = Math.sqrt(nz / norm(x)); x = z.map(v => v / nz); }
      return (cache[key] = { err: sig, best: s[kk], s });
    }
    function draw() {
      if (!base) base = makeBase();
      const kk = Math.round(S.k), al = S.alpha, R = [0, 1, 2, 3].map(q => errFor(al, kk, q)), sv = R[0].s, best = R[0].best;
      const P = tall(panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.4 }), 0.5), k = P.k;
      const lo = Math.floor(lg(sv[n - 1])) - 0.2, A = boxIn(P.a, 1, n, lo, 0.2, 48, 18, 12, 34);
      const ys = []; for (let e = 0; e >= lo; e -= Math.max(1, Math.round(-lo / 4))) ys.push(e);
      axes(k, A, { xs: [1, 25, 50, 75, 100], ys, fy: e10, xl: "index j →", yl: "singular values σⱼ (log)", grid: true });
      sv.forEach((v, j) => dot(k, A.X(j + 1), A.Y(lg(v)), j < kk ? 3.5 : 2.5, j < kk ? C.accent : alpha(C.data, 0.7)));
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.left, A.Y(lg(best))); k.lineTo(A.left + A.width, A.Y(lg(best))); k.stroke(); k.setLineDash([]);
      label(k, `σ${kk + 1}: the best rank-${kk} error`, A.left + A.width - 4, A.Y(lg(best)) - 6, { align: "right", size: 11 });
      const mx = Math.max(...R.map(x => x.err)) * 1.35, Bx = boxIn(P.b, -0.6, 3.6, 0, mx, 48, 18, 12, 34);
      axes(k, Bx, { xs: [0, 1, 2, 3], ys: [0, +best.toPrecision(2)], fy: v => fmt(v, 3), xl: "power iterations q →", yl: "spectral error ‖A − QQᵀA‖" });
      R.forEach((x, q) => { const bw = Bx.width / 6; k.fillStyle = q === 0 ? alpha(C.accent, 0.5) : C.accent; k.fillRect(Bx.X(q) - bw / 2, Bx.Y(x.err), bw, Bx.Y(0) - Bx.Y(x.err)); label(k, `${(x.err / best).toFixed(2)}×`, Bx.X(q), Bx.Y(x.err) - 6, { align: "center", size: 11 }); });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(best)); k.lineTo(Bx.left + Bx.width, Bx.Y(best)); k.stroke(); k.setLineDash([]);
      out.innerHTML = `${m}×${n} matrix with σⱼ = j^−${al.toFixed(1)} · rank ${kk} from a sketch of ${kk + P0} random columns · best possible error σ${kk + 1} = ${best.toExponential(2)} · randomised SVD error with q = 0, 1, 2, 3 power iterations: <b>${R.map(x => (x.err / best).toFixed(2) + "×").join(", ")}</b> the best` + (al < 0.6 ? " · a slowly decaying spectrum is where power iterations matter" : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
