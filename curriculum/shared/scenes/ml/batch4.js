// Tour and playground figures for generative classifiers, nearest neighbours, support vector machines,
// Gaussian processes, and clustering with EM. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  const PAL = () => [C.data, C.accent, C.class1 || "#5a9a3c", "#8a5cc2", "#c9a227", "#d35d8a"];
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); if (held !== null) move(held, x, y); });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "crosshair"; });
    const stop = () => { if (!start) return; if (held === null && !moved) tap(...start); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  // A plot box that remembers its data range, so screen points can be mapped back.
  function pbox(x0, x1, y0, y1, l, t, w, h) { const B = box(x0, x1, y0, y1, l, t, w, h); return Object.assign(B, { x0, x1, y0, y1, ix: px => x0 + (px - B.left) / B.width * (x1 - x0), iy: py => y1 - (py - B.top) / B.height * (y1 - y0) }); }
  // Square-ish data box centred in a pane.
  // On narrow screens give the top pane a larger share f of the height.
  function tall(P, f, gap = 26) { if (P.narrow) { const h = (P.H - gap) * f; P.a = { x: 0, y: 0, w: P.W, h }; P.b = { x: 0, y: h + gap, w: P.W, h: P.H - gap - h }; } return P; }
  function squareBox(p, x0, x1, y0, y1, pad = 10) { const s = Math.min(p.w, p.h) - 2 * pad, ox = p.x + (p.w - s) / 2, oy = p.y + (p.h - s) / 2; return pbox(x0, x1, y0, y1, ox, oy, s, s); }
  // Cached low-resolution colour layer, recomputed only when its key changes.
  function layer() {
    let key = null, cv = null;
    return (k, B, newKey, cell, colorAt) => {
      if (newKey !== key || !cv) {
        key = newKey; cv = document.createElement("canvas"); cv.width = Math.ceil(B.width); cv.height = Math.ceil(B.height);
        const g = cv.getContext("2d");
        for (let py = 0; py < B.height; py += cell) for (let px = 0; px < B.width; px += cell) {
          const c = colorAt(B.ix(B.left + px + cell / 2), B.iy(B.top + py + cell / 2)); if (!c) continue;
          g.fillStyle = c; g.fillRect(px, py, cell, cell);
        }
      }
      k.drawImage(cv, B.left, B.top, B.width, B.height);
    };
  }
  function frame(k, B) { k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  function ellipse(k, B, m, S, r, color, lw = 1.6, dash = null) {
    const a = Math.sqrt(Math.max(S[0][0], 1e-12)), b = S[1][0] / a, c = Math.sqrt(Math.max(S[1][1] - b * b, 1e-12));
    k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath();
    for (let i = 0; i <= 64; i++) { const t = 2 * Math.PI * i / 64, u = Math.cos(t), v = Math.sin(t), x = m[0] + r * a * u, y = m[1] + r * (b * u + c * v); i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); }
    k.stroke(); k.setLineDash([]);
  }
  const inv2 = S => { const d = S[0][0] * S[1][1] - S[0][1] * S[1][0]; return [[S[1][1] / d, -S[0][1] / d], [-S[1][0] / d, S[0][0] / d]]; };
  const det2 = S => S[0][0] * S[1][1] - S[0][1] * S[1][0];
  const logN2 = (x, m, S) => { const P = inv2(S), a = x[0] - m[0], b = x[1] - m[1]; return -0.5 * (a * (P[0][0] * a + P[0][1] * b) + b * (P[1][0] * a + P[1][1] * b)) - 0.5 * Math.log(4 * Math.PI * Math.PI * det2(S)); };
  const chol2 = S => { const a = Math.sqrt(S[0][0]), b = S[1][0] / a; return [[a, 0], [b, Math.sqrt(Math.max(S[1][1] - b * b, 1e-12))]]; };
  const sample2 = (r, m, S) => { const Lc = chol2(S), z = [gauss(r), gauss(r)]; return [m[0] + Lc[0][0] * z[0], m[1] + Lc[1][0] * z[0] + Lc[1][1] * z[1]]; };
  // Dense linear algebra helpers for small systems.
  function cholesky(A) {
    const n = A.length, Lm = A.map(r => r.map(() => 0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let q = 0; q < j; q++) s -= Lm[i][q] * Lm[j][q];
      Lm[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / Lm[j][j];
    }
    return Lm;
  }
  const fwd = (Lm, b) => { const n = b.length, x = new Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let q = 0; q < i; q++) s -= Lm[i][q] * x[q]; x[i] = s / Lm[i][i]; } return x; };
  const bwd = (Lm, b) => { const n = b.length, x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let q = i + 1; q < n; q++) s -= Lm[q][i] * x[q]; x[i] = s / Lm[i][i]; } return x; };
  const solveSPD = (A, b) => { const Lm = cholesky(A); return bwd(Lm, fwd(Lm, b)); };

  // ---------- Generative classifiers tour: Gaussian classes, Bayes' rule, linear or quadratic boundary ----------
  L.register("lda-boundary", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cov: "shared", pi: 0.5, m0: [-1, -0.4], m1: [1.1, 0.6], tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => {});
    const S0 = [[1.0, 0.55], [0.55, 0.8]], S1sep = [[0.35, -0.25], [-0.25, 1.6]];
    const r = rng(4), Z = Array.from({ length: 70 }, () => [gauss(r), gauss(r)]);
    const lay = layer(); let B = null;
    drag(cv, {
      hit: (x, y) => { if (!B) return null; for (const [i, m] of [[0, S.m0], [1, S.m1]]) if (Math.hypot(x - B.X(m[0]), y - B.Y(m[1])) < 16) return i; return null; },
      move: (h, x, y) => { const p = [clamp(B.ix(x), -2.8, 2.8), clamp(B.iy(y), -2.8, 2.8)]; if (h === 0) S.m0 = p; else S.m1 = p; },
    });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.5);
      B = nr ? pbox(-3, 3, -3, 3, 10, 10, W - 20, H - 20) : squareBox({ x: 0, y: 0, w: W * 0.62, h: H }, -3, 3, -3, 3, 8);
      const S1 = S.cov === "shared" ? S0 : S1sep, pi = S.pi;
      const post = (x, y) => { const a = Math.log(1 - pi) + logN2([x, y], S.m0, S0), b = Math.log(pi) + logN2([x, y], S.m1, S1); return 1 / (1 + Math.exp(a - b)); };
      lay(k, B, `${S.cov}|${pi}|${S.m0}|${S.m1}|${B.width}`, 5, (x, y) => { const p = post(x, y); return alpha(p > 0.5 ? C.accent : C.data, 0.06 + 0.22 * Math.abs(2 * p - 1)); });
      clip(k, B, () => {
        // boundary: trace p = 1/2 on a fine grid by sign changes
        k.fillStyle = C.ink; const step = 3;
        for (let py = 0; py < B.height; py += step) { let prev = null; for (let px = 0; px <= B.width; px += step) { const s = post(B.ix(B.left + px), B.iy(B.top + py)) > 0.5; if (prev !== null && s !== prev) k.fillRect(B.left + px - 1.5, B.top + py - 1.5, 3, 3); prev = s; } }
        for (let px = 0; px < B.width; px += step) { let prev = null; for (let py = 0; py <= B.height; py += step) { const s = post(B.ix(B.left + px), B.iy(B.top + py)) > 0.5; if (prev !== null && s !== prev) k.fillRect(B.left + px - 1.5, B.top + py - 1.5, 3, 3); prev = s; } }
        [[S.m0, S0, C.data, 0], [S.m1, S1, C.accent, 1]].forEach(([m, Sg, col, c]) => {
          const Lc = chol2(Sg), nn = Math.round(Z.length * (c ? pi : 1 - pi) * 2);
          for (let i = 0; i < Math.min(nn, Z.length); i++) { const z = Z[(i * 7 + c * 31) % Z.length]; dot(k, B.X(m[0] + Lc[0][0] * z[0]), B.Y(m[1] + Lc[1][0] * z[0] + Lc[1][1] * z[1]), 2.6, alpha(col, 0.75)); }
          ellipse(k, B, m, Sg, 1, col, 1.6); ellipse(k, B, m, Sg, 2, col, 1.2, [4, 4]);
        });
      });
      frame(k, B);
      [[S.m0, C.data, "μ₀"], [S.m1, C.accent, "μ₁"]].forEach(([m, col, t]) => { dot(k, B.X(m[0]), B.Y(m[1]), 8, col, C.panel, 2.5); label(k, t, B.X(m[0]) + 11, B.Y(m[1]) - 9, { size: 13, color: C.ink }); });
      const P = inv2(S0), d = [S.m1[0] - S.m0[0], S.m1[1] - S.m0[1]], w = [P[0][0] * d[0] + P[0][1] * d[1], P[1][0] * d[0] + P[1][1] * d[1]];
      if (!nr) {
        const tx = B.left + B.width + 18; let ty = 30;
        const lines = S.cov === "shared"
          ? ["shared covariance Σ", "the quadratic terms cancel:", "the boundary is a LINE", "", "normal  w = Σ⁻¹(μ₁ − μ₀)", `       = (${fmt(w[0], 2)}, ${fmt(w[1], 2)})`, "", "p(y=1 | x) = σ(wᵀx + b),", "exactly logistic regression"]
          : ["separate covariances Σ₀, Σ₁", "xᵀ(Σ₁⁻¹ − Σ₀⁻¹)x survives:", "the boundary is a CONIC", "", "it can curve, or close", "around the narrower class", "", "QDA: twice the covariance", "parameters of LDA"];
        lines.forEach((s, i) => label(k, s, tx, ty + i * 19, { size: 12, color: i === 2 ? C.ink : C.muted }));
      }
      out.innerHTML = `${S.cov === "shared" ? "LDA" : "QDA"} · prior π₁ = <b>${fmt(pi, 2)}</b> · shading is p(y = 1 | x) by Bayes' rule, the dark curve is p = ½ · ellipses are 1σ and 2σ contours of each class · drag μ₀ and μ₁${S.cov === "shared" ? ` · w = Σ⁻¹(μ₁ − μ₀) = (${fmt(w[0], 2)}, ${fmt(w[1], 2)}), not parallel to μ₁ − μ₀ = (${fmt(d[0], 2)}, ${fmt(d[1], 2)})` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Generative classifiers playground: learning curves, LDA vs logistic vs naive Bayes ----------
  L.register("gen-vs-disc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 10, data: "gauss", seed: 1 };
    const show = knobs(root, S, 0);
    const NS = [10, 20, 40, 80, 160, 320, 1280, 5120], REPS = 8, NT = 4000;
    let job = null;
    function draw_t(r, heavy) { const z = gauss(r); return heavy ? z / Math.sqrt(-Math.log(1 - r())) / 2 : z; }
    function sample(r, n, d, heavy) {
      const X = [], y = [], rho = 0.5, sep = 2;
      for (let i = 0; i < n; i++) {
        const c = r() < 0.5 ? 0 : 1, h = heavy && c === 1, g = draw_t(r, h);
        X.push(Array.from({ length: d }, (_, j) => Math.sqrt(1 - rho) * draw_t(r, h) + Math.sqrt(rho) * g + c * sep * (j % 2 ? -1 : 1) / Math.sqrt(d))); y.push(c);
      }
      return { X, y };
    }
    function lda(X, y, d) {
      const n = X.length, cnt = [0, 0], mu = [new Array(d).fill(0), new Array(d).fill(0)];
      X.forEach((x, i) => { cnt[y[i]]++; x.forEach((v, j) => { mu[y[i]][j] += v; }); });
      if (!cnt[0] || !cnt[1]) return null;
      mu.forEach((m, c) => m.forEach((_, j) => { m[j] /= cnt[c]; }));
      const Sg = Array.from({ length: d }, (_, a) => Array.from({ length: d }, (_, b) => (a === b ? 1e-2 : 0)));
      X.forEach((x, i) => { const m = mu[y[i]]; for (let a = 0; a < d; a++) for (let b = 0; b <= a; b++) Sg[a][b] += (x[a] - m[a]) * (x[b] - m[b]) / n; });
      for (let a = 0; a < d; a++) for (let b = 0; b < a; b++) Sg[b][a] = Sg[a][b];
      const dm = mu[1].map((v, j) => v - mu[0][j]), w = solveSPD(Sg, dm);
      const vs = Sg.map((row, j) => row[j]), wnb = dm.map((v, j) => v / vs[j]);
      const mid = mu[0].map((v, j) => (v + mu[1][j]) / 2), lp = Math.log(cnt[1] / cnt[0]);
      return { w, b: lp - w.reduce((s, v, j) => s + v * mid[j], 0), wnb, bnb: lp - wnb.reduce((s, v, j) => s + v * mid[j], 0) };
    }
    function logistic(X, y, d) {
      const D = d + 1, w = new Array(D).fill(0), lam = 1e-2;
      for (let it = 0; it < 12; it++) {
        const H = Array.from({ length: D }, (_, a) => Array.from({ length: D }, (_, b) => (a === b ? lam : 0))), g = w.map(v => lam * v);
        X.forEach((x, i) => { const xb = [...x, 1]; let z = 0; for (let j = 0; j < D; j++) z += w[j] * xb[j]; const p = 1 / (1 + Math.exp(-z)), s = p * (1 - p);
          for (let a = 0; a < D; a++) { g[a] += (p - y[i]) * xb[a]; for (let b = 0; b <= a; b++) H[a][b] += s * xb[a] * xb[b]; } });
        for (let a = 0; a < D; a++) for (let b = 0; b < a; b++) H[b][a] = H[a][b];
        const st = solveSPD(H, g); for (let j = 0; j < D; j++) w[j] -= st[j];
      }
      return w;
    }
    function restart() {
      const d = Math.round(S.d), heavy = S.data === "heavy", r = rng(100 + S.seed * 7 + d);
      job = { d, heavy, r, test: sample(r, NT, d, heavy), i: 0, err: NS.map(() => [0, 0, 0]), cnt: NS.map(() => 0) };
    }
    restart();
    wire(root, S, { rerun: () => { S.seed++; restart(); } }, () => restart());
    root.querySelector("input[data-k=d]")?.addEventListener("change", restart);
    function work() {
      if (!job || job.i >= NS.length * REPS) return;
      const t0 = performance.now();
      while (job.i < NS.length * REPS && performance.now() - t0 < 12) {
        const ni = Math.floor(job.i / REPS), n = NS[ni], { X, y } = sample(job.r, n, job.d, job.heavy);
        const m = lda(X, y, job.d), wl = logistic(X, y, job.d), T = job.test;
        let e = [0, 0, 0];
        T.X.forEach((x, i) => {
          const yt = T.y[i];
          if (m) { let s = m.b, s2 = m.bnb; for (let j = 0; j < job.d; j++) { s += m.w[j] * x[j]; s2 += m.wnb[j] * x[j]; } e[0] += (s > 0 ? 1 : 0) !== yt; e[2] += (s2 > 0 ? 1 : 0) !== yt; } else { e[0] += 0.5; e[2] += 0.5; }
          let z = wl[job.d]; for (let j = 0; j < job.d; j++) z += wl[j] * x[j]; e[1] += (z > 0 ? 1 : 0) !== yt;
        });
        e.forEach((v, q) => { job.err[ni][q] += v / NT; }); job.cnt[ni]++; job.i++;
      }
    }
    function draw() {
      work();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.45);
      const done = job.cnt.map((c, i) => (c ? job.err[i].map(v => v / c) : null));
      const ymax = Math.max(0.15, ...done.filter(Boolean).flat()) * 1.1;
      const B = pbox(Math.log10(8), Math.log10(6400), 0, ymax, 50, 18, W - 70, H - 64);
      axes(k, B, { xs: (nr ? [10, 40, 160, 1280, 5120] : NS).map(v => +Math.log10(v).toFixed(3)), fx: v => String(NS.find(m => Math.abs(Math.log10(m) - v) < 0.01) || Math.round(10 ** v)), ys: [0, 0.1, 0.2, 0.3, 0.4, 0.5].filter(v => v <= ymax), xl: "training examples n (log scale) →", yl: "test error", grid: true });
      const cols = [C.data, C.accent, C.muted], names = cv.clientWidth < 600 ? ["LDA", "logistic", "naive Bayes"] : ["LDA (generative)", "logistic regression (discriminative)", "naive Bayes"];
      [0, 1, 2].forEach(q => {
        const pts = done.map((e, i) => (e ? [Math.log10(NS[i]), e[q]] : null)).filter(Boolean);
        if (pts.length) { path(k, B, pts, cols[q], q === 2 ? 1.6 : 2.4, q === 2 ? [5, 4] : null); pts.forEach(([x, v]) => dot(k, B.X(x), B.Y(v), 3.5, cols[q])); }
        label(k, names[q], B.left + B.width - 6, B.top + 12 + 17 * q, { align: "right", size: 11.5, color: cols[q] });
      });
      const prog = job.i / (NS.length * REPS);
      const last = done[done.length - 1], first = done.find(Boolean);
      out.innerHTML = `d = <b>${job.d}</b> features · class 1 is ${job.heavy ? "<b>heavy-tailed</b> (Student t), so LDA's Gaussian model is wrong" : "<b>Gaussian</b> with the same covariance as class 0, so LDA's model is right"} · each point averages ${REPS} training sets, tested on ${NT} points${prog < 1 ? ` · computing… ${Math.round(100 * prog)}%` : ""}${first && last && prog >= 1 ? ` · at n = 10: LDA ${fmt(first[0], 3)} vs logistic ${fmt(first[1], 3)}; at n = 5120: ${fmt(last[0], 3)} vs ${fmt(last[1], 3)}` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- k-NN tour: drag the query, change k, watch the vote ----------
  function moons(r, n, noise) {
    const X = [], y = [];
    for (let i = 0; i < n; i++) { const t = Math.PI * r(), c = i % 2; const p = c ? [1 - Math.cos(t), 0.5 - Math.sin(t)] : [Math.cos(t), Math.sin(t)]; X.push([p[0] + noise * gauss(r) - 0.5, p[1] + noise * gauss(r) - 0.25]); y.push(c); }
    return { X, y };
  }
  L.register("knn-vote", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 5, q: [0.1, 0.35], seed: 1, tween: null };
    const show = knobs(root, S, 0);
    let D = moons(rng(11), 120, 0.25);
    wire(root, S, { resample: () => { S.seed++; D = moons(rng(11 + S.seed), 120, 0.25); } }, () => {});
    const lay = layer(); let B = null;
    const knn = (x, y, kk) => D.X.map((p, i) => [(p[0] - x) ** 2 + (p[1] - y) ** 2, i]).sort((a, b) => a[0] - b[0]).slice(0, kk);
    drag(cv, { hit: () => 1, move: (_, x, y) => { S.q = [clamp(B.ix(x), B.x0, B.x1), clamp(B.iy(y), B.y0, B.y1)]; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.5), kk = Math.round(S.k);
      const ar = (H - 20) / (W - 20); B = pbox(-1.7, 1.7, -1.7 * ar + 0.0, 1.7 * ar, 10, 10, W - 20, H - 20);
      lay(k, B, `${kk}|${S.seed}|${W}|${H}`, 6, (x, y) => { const nb = knn(x, y, kk), v = nb.reduce((s, [, i]) => s + D.y[i], 0) / kk; return alpha(v > 0.5 ? C.accent : C.data, 0.05 + 0.2 * Math.abs(2 * v - 1)); });
      const nb = knn(S.q[0], S.q[1], kk), rad = Math.sqrt(nb[nb.length - 1][0]), votes = nb.reduce((s, [, i]) => s + D.y[i], 0);
      clip(k, B, () => {
        nb.forEach(([, i]) => { k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.q[0]), B.Y(S.q[1])); k.lineTo(B.X(D.X[i][0]), B.Y(D.X[i][1])); k.stroke(); });
        D.X.forEach((p, i) => dot(k, B.X(p[0]), B.Y(p[1]), 3.6, D.y[i] ? C.accent : C.data));
        nb.forEach(([, i]) => dot(k, B.X(D.X[i][0]), B.Y(D.X[i][1]), 6.5, null, C.ink, 1.5));
        k.strokeStyle = alpha(C.ink, 0.6); k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath(); k.ellipse(B.X(S.q[0]), B.Y(S.q[1]), rad * B.width / (B.x1 - B.x0), rad * B.height / (B.y1 - B.y0), 0, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]);
        const pred = votes / kk > 0.5 ? 1 : votes / kk < 0.5 ? 0 : -1;
        k.save(); k.translate(B.X(S.q[0]), B.Y(S.q[1])); k.rotate(Math.PI / 4); k.fillStyle = pred < 0 ? C.muted : pred ? C.accent : C.data; k.strokeStyle = C.ink; k.lineWidth = 2; k.fillRect(-7, -7, 14, 14); k.strokeRect(-7, -7, 14, 14); k.restore();
      });
      frame(k, B);
      out.innerHTML = `k = <b>${kk}</b> · the query (diamond, drag it anywhere) sees <b>${votes}</b> orange and <b>${kk - votes}</b> teal among its ${kk} nearest neighbours, so it predicts <b>${votes * 2 > kk ? "orange" : votes * 2 < kk ? "teal" : "a tie"}</b> · shading is the k-NN prediction everywhere: jagged for small k, smooth for large k`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- k-NN playground: distances concentrate in high dimensions ----------
  L.register("curse-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ld: 1, seed: 1 };
    const oD = root.querySelector("[data-out=ld]");
    const inp = root.querySelector("input[data-k=ld]"); if (inp) { inp.value = S.ld; inp.addEventListener("input", () => { S.ld = +inp.value; }); }
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    let cache = null;
    function compute(d) {
      const r = rng(5 + S.seed), q = Array.from({ length: d }, () => r()), dist = [];
      for (let i = 0; i < 500; i++) { let s = 0; for (let j = 0; j < d; j++) { const t = r() - q[j]; s += t * t; } dist.push(Math.sqrt(s)); }
      return dist;
    }
    function draw() {
      const d = Math.max(1, Math.round(10 ** S.ld)); if (oD) oD.textContent = String(d);
      if (!cache || cache.d !== d || cache.seed !== S.seed) cache = { d, seed: S.seed, dist: compute(d) };
      const dist = cache.dist, mn = Math.min(...dist), mx = Math.max(...dist);
      const P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.2 }), k = P.k;
      // left: histogram of distance / farthest distance
      const bins = 40, h = new Array(bins).fill(0); dist.forEach(v => { h[Math.min(bins - 1, Math.floor(v / mx * bins))]++; });
      const A = boxIn(P.a, 0, 1, 0, Math.max(...h) * 1.1, 40, 18, 10, 34);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0], xl: "distance ÷ farthest distance →", yl: "how many of 500 points" });
      h.forEach((c, i) => { k.fillStyle = alpha(C.data, 0.75); k.fillRect(A.X(i / bins) + 0.5, A.Y(c), A.X(1 / bins) - A.X(0) - 1, A.Y(0) - A.Y(c)); });
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(mn / mx), A.top + 18); k.lineTo(A.X(mn / mx), A.Y(0)); k.stroke();
      label(k, `nearest = ${fmt(mn / mx, 2)} × farthest`, A.X(mn / mx) + (mn / mx > 0.6 ? -6 : 6), A.top + 30, { size: 11.5, color: C.accent, align: mn / mx > 0.6 ? "right" : "left" });
      // right: edge length of a cube holding 1% of the data, against d
      const Bx = boxIn(P.b, 0, 3, 0, 1.15, 40, 18, 22, 34);
      axes(k, Bx, { xs: [0, 1, 2, 3], fx: v => String(10 ** v), ys: [0, 0.5, 1], xl: "dimension d (log scale) →", yl: "edge of a cube holding 1% of the data", grid: true });
      curve(k, Bx, t => 0.01 ** (1 / 10 ** t), 0, 3, C.accent, 2.4);
      dot(k, Bx.X(Math.log10(d)), Bx.Y(0.01 ** (1 / d)), 5.5, C.accent, C.panel, 2);
      out.innerHTML = `d = <b>${d}</b> · 500 uniform points in the unit cube, distances from one random query · nearest/farthest = <b>${fmt(mn / mx, 3)}</b>${d >= 100 ? ": every point is about equally far away, so “nearest” carries little information" : ""} · a neighbourhood holding 1% of the data has edge <b>${fmt(0.01 ** (1 / d), 3)}</b> of the whole range`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- SVM solver (SMO with maximal violating pairs) ----------
  function smo(K, y, Cc, tol = 1e-5, maxIt = 20000) {
    const n = y.length, a = new Array(n).fill(0), G = new Array(n).fill(-1); let it = 0, vi = 0, vj = 0;
    for (; it < maxIt; it++) {
      let i = -1, j = -1, bi = -Infinity, bj = Infinity;
      for (let t = 0; t < n; t++) { const v = -y[t] * G[t];
        if (((y[t] > 0 && a[t] < Cc) || (y[t] < 0 && a[t] > 0)) && v > bi) { bi = v; i = t; }
        if (((y[t] > 0 && a[t] > 0) || (y[t] < 0 && a[t] < Cc)) && v < bj) { bj = v; j = t; } }
      vi = bi; vj = bj;
      if (i < 0 || j < 0 || bi - bj < tol) break;
      const curv = Math.max(K[i][i] + K[j][j] - 2 * K[i][j], 1e-12);
      let lam = (bi - bj) / curv; lam = Math.min(lam, y[i] > 0 ? Cc - a[i] : a[i], y[j] > 0 ? a[j] : Cc - a[j]);
      a[i] += y[i] * lam; a[j] -= y[j] * lam;
      for (let t = 0; t < n; t++) G[t] += lam * y[t] * (K[t][i] - K[t][j]);
    }
    let bs = 0, nf = 0; for (let t = 0; t < n; t++) if (a[t] > 1e-8 && a[t] < Cc - 1e-8) { bs += -y[t] * G[t]; nf++; }
    return { a, b: nf ? bs / nf : (vi + vj) / 2, it };
  }

  // ---------- SVM tour: the widest margin, decided by a few points ----------
  L.register("margin-drag", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lc: 1, tween: null };
    const show = knobs(root, S, 2);
    const r = rng(21), pts = [];
    for (let i = 0; i < 22; i++) { const c = i % 2; pts.push({ x: [c ? 0.9 + 0.55 * gauss(r) : -0.9 + 0.55 * gauss(r), c ? 0.5 + 0.6 * gauss(r) : -0.5 + 0.6 * gauss(r)], y: c ? 1 : -1 }); }
    let B = null, sol = null, key = "";
    wire(root, S, { reset: () => { const r2 = rng(21); pts.forEach((p, i) => { const c = i % 2; p.x = [c ? 0.9 + 0.55 * gauss(r2) : -0.9 + 0.55 * gauss(r2), c ? 0.5 + 0.6 * gauss(r2) : -0.5 + 0.6 * gauss(r2)]; }); } }, () => {});
    drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 14; pts.forEach((p, i) => { const d = Math.hypot(B.X(p.x[0]) - x, B.Y(p.x[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i].x = [clamp(B.ix(x), B.x0, B.x1), clamp(B.iy(y), B.y0, B.y1)]; },
    });
    function solve() {
      const Cc = 10 ** S.lc, k2 = `${Cc}|${pts.map(p => p.x.map(v => v.toFixed(3))).join()}`;
      if (k2 === key) return; key = k2;
      const K = pts.map(p => pts.map(q => p.x[0] * q.x[0] + p.x[1] * q.x[1])), y = pts.map(p => p.y), s = smo(K, y, Cc);
      const w = [0, 0]; pts.forEach((p, i) => { w[0] += s.a[i] * p.y * p.x[0]; w[1] += s.a[i] * p.y * p.x[1]; });
      sol = { ...s, w, Cc };
    }
    function draw() {
      solve();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.5);
      const ar = (H - 20) / (W - 20); B = pbox(-2.6, 2.6, -2.6 * ar, 2.6 * ar, 10, 10, W - 20, H - 20);
      const { w, b, a } = sol, nw = Math.hypot(w[0], w[1]) || 1e-9;
      const lineAt = c => { // points where w·x + b = c across the box
        const ps = []; if (Math.abs(w[1]) > 1e-9) { [B.x0, B.x1].forEach(x => ps.push([x, (c - b - w[0] * x) / w[1]])); } else { [B.y0, B.y1].forEach(y => ps.push([(c - b) / w[0], y])); } return ps;
      };
      clip(k, B, () => {
        const p1 = lineAt(1), m1 = lineAt(-1);
        k.fillStyle = alpha(C.ink, 0.07); k.beginPath(); k.moveTo(B.X(p1[0][0]), B.Y(p1[0][1])); k.lineTo(B.X(p1[1][0]), B.Y(p1[1][1])); k.lineTo(B.X(m1[1][0]), B.Y(m1[1][1])); k.lineTo(B.X(m1[0][0]), B.Y(m1[0][1])); k.closePath(); k.fill();
        [[0, C.ink, null, 2.2], [1, C.accent, [6, 5], 1.4], [-1, C.data, [6, 5], 1.4]].forEach(([c, col, dash, lw]) => { const ps = lineAt(c); k.strokeStyle = col; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(B.X(ps[0][0]), B.Y(ps[0][1])); k.lineTo(B.X(ps[1][0]), B.Y(ps[1][1])); k.stroke(); k.setLineDash([]); });
        pts.forEach((p, i) => { const sv = a[i] > 1e-6; dot(k, B.X(p.x[0]), B.Y(p.x[1]), 5.5, p.y > 0 ? C.accent : C.data); if (sv) dot(k, B.X(p.x[0]), B.Y(p.x[1]), 10, null, a[i] > sol.Cc - 1e-6 ? (C.bad || "#d33") : C.ink, 2); });
      });
      frame(k, B);
      const nsv = a.filter(v => v > 1e-6).length, nbound = a.filter(v => v > sol.Cc - 1e-6).length;
      const slack = pts.reduce((s, p) => s + Math.max(0, 1 - p.y * (w[0] * p.x[0] + w[1] * p.x[1] + b)), 0);
      out.innerHTML = `C = <b>${fmt(sol.Cc, sol.Cc < 1 ? 3 : 1)}</b> · margin width 2/‖w‖ = <b>${fmt(2 / nw, 3)}</b> · <b>${nsv}</b> support vectors (ringed${nbound ? `; <span style="color:${C.bad || "#d33"}">red</span>: α = C, inside the margin or wrong side` : ""}) · total slack Σξ = ${fmt(slack, 2)} · drag any point: moving a point that isn't ringed changes nothing until it touches the band`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- SVM playground: kernels ----------
  L.register("kernel-svm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { data: "circles", kern: "rbf", lg: 0, lc: 0, seed: 1 };
    const show = knobs(root, S, 2);
    let D = null, sol = null, key = "";
    function gen() {
      const r = rng(40 + S.seed), X = [], y = [], n = 120;
      for (let i = 0; i < n; i++) {
        const c = i % 2;
        if (S.data === "circles") { const t = 2 * Math.PI * r(), rad = (c ? 0.6 : 1.5) + 0.18 * gauss(r); X.push([rad * Math.cos(t), rad * Math.sin(t)]); }
        else if (S.data === "moons") { const t = Math.PI * r(), p = c ? [1 - Math.cos(t), 0.5 - Math.sin(t)] : [Math.cos(t), Math.sin(t)]; X.push([(p[0] - 0.5) * 1.3 + 0.15 * gauss(r), (p[1] - 0.25) * 1.3 + 0.15 * gauss(r)]); }
        else { const u = 2 * r() - 1, v = 2 * r() - 1; X.push([1.6 * u + 0.1 * gauss(r), 1.6 * v + 0.1 * gauss(r)]); y.push(u * v > 0 ? 1 : -1); continue; }
        y.push(c ? 1 : -1);
      }
      D = { X, y };
    }
    gen();
    wire(root, S, { regen: () => { S.seed++; gen(); } }, kk => { if (kk === "data") gen(); });
    const kf = () => { const g = 10 ** S.lg; return S.kern === "linear" ? (p, q) => p[0] * q[0] + p[1] * q[1] : S.kern === "poly" ? (p, q) => (p[0] * q[0] + p[1] * q[1] + 1) ** 3 : (p, q) => Math.exp(-g * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)); };
    const lay = layer();
    function solve() {
      const k2 = `${S.data}|${S.kern}|${S.lg}|${S.lc}|${S.seed}`; if (k2 === key) return; key = k2;
      const f = kf(), K = D.X.map(p => D.X.map(q => f(p, q))), s = smo(K, D.y, 10 ** S.lc, 1e-4, 20000);
      const sv = s.a.map((v, i) => [v, i]).filter(([v]) => v > 1e-7);
      sol = { ...s, sv, f, dec: x => sv.reduce((t, [v, i]) => t + v * D.y[i] * f(D.X[i], x), s.b) };
    }
    function draw() {
      solve();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.5);
      const ar = (H - 20) / (W - 20), B = pbox(-2.3 / Math.min(1, ar) * 1, 2.3 / Math.min(1, ar), -2.3 * Math.max(1, ar) * (ar < 1 ? 1 : 1), 2.3 * Math.max(1, ar), 10, 10, W - 20, H - 20);
      const xr = 2.3 * (W - 20) / Math.min(W - 20, H - 20), yr = 2.3 * (H - 20) / Math.min(W - 20, H - 20);
      const Bq = pbox(-xr, xr, -yr, yr, 10, 10, W - 20, H - 20);
      lay(k, Bq, `${key}|${W}|${H}`, 6, (x, y) => { const v = sol.dec([x, y]); const m = Math.abs(v) < 1; return alpha(v > 0 ? C.accent : C.data, m ? 0.1 : 0.26); });
      clip(k, Bq, () => {
        D.X.forEach((p, i) => dot(k, Bq.X(p[0]), Bq.Y(p[1]), 3.8, D.y[i] > 0 ? C.accent : C.data));
        sol.sv.forEach(([, i]) => dot(k, Bq.X(D.X[i][0]), Bq.Y(D.X[i][1]), 7.5, null, C.ink, 1.4));
      });
      frame(k, Bq);
      const acc = D.X.filter((p, i) => Math.sign(sol.dec(p)) === D.y[i]).length / D.X.length;
      out.innerHTML = `${S.kern === "linear" ? "linear kernel xᵀx′" : S.kern === "poly" ? "cubic kernel (xᵀx′ + 1)³" : `RBF kernel exp(−γ‖x − x′‖²), γ = <b>${fmt(10 ** S.lg, 2)}</b>`} · C = <b>${fmt(10 ** S.lc, 2)}</b> · training accuracy <b>${fmt(100 * acc, 0)}%</b> · <b>${sol.sv.length}</b> support vectors of ${D.X.length} (ringed) · pale band: inside the margin, |f(x)| &lt; 1`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GP helpers ----------
  const kse = (a, b, ell) => Math.exp(-((a - b) ** 2) / (2 * ell * ell));
  function gpFit(xs, ys, ell, noise, grid) {
    const n = xs.length;
    if (!n) return { mean: grid.map(() => 0), sd: grid.map(() => 1), lml: 0 };
    const K = xs.map(a => xs.map(b => kse(a, b, ell))); K.forEach((row, i) => { row[i] += noise * noise + 1e-9; });
    const Lm = cholesky(K), alpha_ = bwd(Lm, fwd(Lm, ys));
    const mean = [], sd = [];
    grid.forEach(g => { const ks = xs.map(a => kse(a, g, ell)); mean.push(ks.reduce((s, v, i) => s + v * alpha_[i], 0)); const v = fwd(Lm, ks); sd.push(Math.sqrt(Math.max(1e-12, 1 - v.reduce((s, t) => s + t * t, 0)))); });
    let lml = -0.5 * ys.reduce((s, v, i) => s + v * alpha_[i], 0) - 0.5 * n * Math.log(2 * Math.PI); Lm.forEach((row, i) => { lml -= Math.log(row[i]); });
    return { mean, sd, lml, Lm, alpha: alpha_ };
  }

  // ---------- GP tour: tap to add data, watch the posterior ----------
  L.register("gp-posterior", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lell: -0.3, noise: 0.1, tween: null };
    const show = knobs(root, S, 2), oE = root.querySelector("[data-out=lell]");
    const start = [[-2.2, 0.4], [-1.4, 1.0], [-0.6, 0.6], [1.3, -0.8], [2.0, -0.3]];
    let pts = start.map(p => p.slice()), B = null, key = "", cache = null;
    wire(root, S, { clear: () => { pts = []; }, reset: () => { pts = start.map(p => p.slice()); } }, () => {});
    drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 12; pts.forEach((p, i) => { const d = Math.hypot(B.X(p[0]) - x, B.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { pts[i] = [clamp(B.ix(x), -3, 3), clamp(B.iy(y), -2.4, 2.4)]; },
      tap: (x, y) => { if (B && x > B.left && x < B.left + B.width && pts.length < 25) pts.push([clamp(B.ix(x), -3, 3), clamp(B.iy(y), -2.4, 2.4)]); },
    });
    const grid = Array.from({ length: 121 }, (_, i) => -3 + 6 * i / 120);
    function compute() {
      const ell = 10 ** S.lell, k2 = `${ell}|${S.noise}|${pts.map(p => p.join(",")).join(";")}`;
      if (k2 === key) return; key = k2;
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), g = gpFit(xs, ys, ell, S.noise, grid);
      // three posterior samples on a coarse grid
      const sg = grid.filter((_, i) => i % 3 === 0), m = sg.length;
      const Kss = sg.map(a => sg.map(b => kse(a, b, ell)));
      let cov = Kss;
      if (xs.length) { const V = sg.map(gx => fwd(g.Lm, xs.map(a => kse(a, gx, ell)))); cov = Kss.map((row, i) => row.map((v, j) => v - V[i].reduce((s, t, q) => s + t * V[j][q], 0))); }
      cov.forEach((row, i) => { row[i] += 1e-6; });
      const Lc = cholesky(cov), mu = sg.map(gx => (xs.length ? xs.reduce((s, a, i) => s + kse(a, gx, ell) * g.alpha[i], 0) : 0));
      const samples = [1, 2, 3].map(sd => { const r = rng(sd * 17); const z = Array.from({ length: m }, () => gauss(r)); return mu.map((v, i) => v + Lc[i].reduce((s, t, q) => s + t * z[q], 0)); });
      cache = { ...g, sg, samples, ell };
    }
    function draw() {
      compute(); if (oE) oE.textContent = fmt(10 ** S.lell, 2);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.45);
      B = pbox(-3, 3, -2.6, 2.6, 40, 12, W - 54, H - 46);
      axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [-2, -1, 0, 1, 2], xl: "x (tap to add a point, drag to move)", grid: true });
      clip(k, B, () => {
        k.fillStyle = alpha(C.accent, 0.16); k.beginPath();
        grid.forEach((x, i) => { const v = cache.mean[i] + 2 * cache.sd[i]; i ? k.lineTo(B.X(x), B.Y(v)) : k.moveTo(B.X(x), B.Y(v)); });
        for (let i = grid.length - 1; i >= 0; i--) k.lineTo(B.X(grid[i]), B.Y(cache.mean[i] - 2 * cache.sd[i]));
        k.closePath(); k.fill();
        cache.samples.forEach(s => path(k, B, cache.sg.map((x, i) => [x, s[i]]), alpha(C.data, 0.55), 1.3));
        path(k, B, grid.map((x, i) => [x, cache.mean[i]]), C.accent, 2.6);
        pts.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 5.5, C.ink, C.panel, 1.5));
      });
      const i0 = 60;
      out.innerHTML = `length-scale ℓ = <b>${fmt(cache.ell, 2)}</b>, noise σ = <b>${fmt(S.noise, 2)}</b> · orange: posterior mean ± 2 sd · teal: three functions drawn from the posterior · ${pts.length} points${pts.length ? ` · log marginal likelihood <b>${fmt(cache.lml, 2)}</b>` : " · with no data this is the prior"} · sd at x = 0: ${fmt(cache.sd[i0], 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GP playground: the marginal likelihood picks the length-scale ----------
  L.register("gp-marginal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ltrue: -0.2, n: 20, lell: -0.6, noise: 0.15, seed: 1, tween: null };
    const show = knobs(root, S, 2), oN = root.querySelector("[data-out=n]");
    let data = null, dkey = "", scan = null, fitc = null, fkey = "";
    const grid = Array.from({ length: 151 }, (_, i) => -3 + 6 * i / 150);
    function makeData() {
      const n = Math.round(S.n), k2 = `${S.ltrue}|${n}|${S.noise}|${S.seed}`; if (k2 === dkey) return; dkey = k2;
      const r = rng(300 + S.seed), ellT = 10 ** S.ltrue, fg = grid.filter((_, i) => i % 2 === 0);
      const Kf = fg.map(a => fg.map(b => kse(a, b, ellT))); Kf.forEach((row, i) => { row[i] += 1e-6; });
      const Lc = cholesky(Kf), z = fg.map(() => gauss(r)), f = Lc.map(row => row.reduce((s, t, q) => s + t * z[q], 0));
      const xs = Array.from({ length: n }, () => -2.9 + 5.8 * r());
      const fAt = x => { const t = (x + 3) / 6 * (fg.length - 1), i = Math.min(fg.length - 2, Math.floor(t)), u = t - i; return f[i] * (1 - u) + f[i + 1] * u; };
      data = { xs, ys: xs.map(x => fAt(x) + S.noise * gauss(r)), fg, f };
      scan = Array.from({ length: 61 }, (_, i) => { const le = -1.5 + 2.5 * i / 60; return [le, gpFit(data.xs, data.ys, 10 ** le, S.noise, []).lml]; });
    }
    wire(root, S, { regen: () => { S.seed++; }, best: () => { const b = scan.reduce((p, q) => (q[1] > p[1] ? q : p)); S.lell = +b[0].toFixed(2); show(); } }, () => {});
    function draw() {
      makeData(); if (oN) oN.textContent = String(Math.round(S.n)); ["ltrue", "lell"].forEach(kk => { const o = root.querySelector(`[data-out="${kk}"]`); if (o) o.textContent = fmt(10 ** S[kk], 2); });
      const fk = `${dkey}|${S.lell}`; if (fk !== fkey) { fkey = fk; fitc = gpFit(data.xs, data.ys, 10 ** S.lell, S.noise, grid); }
      const P = panes(cv, { frac: 0.42, wide: 0.42, narrow: 1.25 }), k = P.k;
      const lmin = Math.min(...scan.map(s => s[1])), lmax = Math.max(...scan.map(s => s[1])), lo = Math.max(lmin, lmax - 60);
      const A = boxIn(P.a, -1.5, 1, lo, lmax + (lmax - lo) * 0.08, 46, 18, 10, 34);
      axes(k, A, { xs: [-1, -0.5, 0, 0.5, 1], fx: v => fmt(10 ** v, v < 0 ? 2 : 1), ys: [], xl: "model length-scale ℓ (log scale) →", yl: "log p(y | ℓ)" });
      clip(k, A, () => path(k, A, scan.map(([x, v]) => [x, Math.max(v, lo)]), C.data, 2.2));
      const best = scan.reduce((p, q) => (q[1] > p[1] ? q : p));
      k.strokeStyle = alpha(C.ink, 0.4); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(A.X(S.ltrue), A.top); k.lineTo(A.X(S.ltrue), A.Y(lo)); k.stroke(); k.setLineDash([]);
      label(k, "true ℓ", A.X(S.ltrue) + 4, A.top + 10, { size: 11 });
      dot(k, A.X(best[0]), A.Y(best[1]), 4.5, C.data);
      dot(k, A.X(S.lell), A.Y(Math.max(lo, fitc.lml)), 6, C.accent, C.panel, 2);
      const Bf = boxIn(P.b, -3, 3, -3, 3, 36, 18, 10, 34);
      axes(k, Bf, { xs: [-3, 0, 3], ys: [-2, 0, 2], xl: "x", grid: true });
      clip(k, Bf, () => {
        k.fillStyle = alpha(C.accent, 0.16); k.beginPath();
        grid.forEach((x, i) => { const v = fitc.mean[i] + 2 * fitc.sd[i]; i ? k.lineTo(Bf.X(x), Bf.Y(v)) : k.moveTo(Bf.X(x), Bf.Y(v)); });
        for (let i = grid.length - 1; i >= 0; i--) k.lineTo(Bf.X(grid[i]), Bf.Y(fitc.mean[i] - 2 * fitc.sd[i]));
        k.closePath(); k.fill();
        path(k, Bf, data.fg.map((x, i) => [x, data.f[i]]), alpha(C.ink, 0.45), 1.6, [5, 4]);
        path(k, Bf, grid.map((x, i) => [x, fitc.mean[i]]), C.accent, 2.4);
        data.xs.forEach((x, i) => dot(k, Bf.X(x), Bf.Y(data.ys[i]), 4, C.ink));
      });
      out.innerHTML = `data drawn from a GP with ℓ = <b>${fmt(10 ** S.ltrue, 2)}</b> (dashed curve), ${data.xs.length} points · model ℓ = <b>${fmt(10 ** S.lell, 2)}</b>: log marginal likelihood <b>${fmt(fitc.lml, 2)}</b> · the maximum is at ℓ = <b>${fmt(10 ** best[0], 2)}</b> (teal dot) · too small ℓ overfits, too large underfits, and the marginal likelihood penalises both`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Clustering tour: k-means, one step at a time ----------
  function blobs(r, n) {
    const M = [[-1.6, -0.9], [1.5, -0.6], [0.1, 1.5], [1.9, 1.7]], Ss = [[[0.35, 0.12], [0.12, 0.2]], [[0.25, 0], [0, 0.35]], [[0.3, -0.1], [-0.1, 0.2]], [[0.08, 0], [0, 0.08]]], w = [0.35, 0.3, 0.25, 0.1];
    return Array.from({ length: n }, () => { let u = r(), c = 0; while (u > w[c] && c < 3) { u -= w[c]; c++; } return sample2(r, M[c], Ss[c]); });
  }
  L.register("kmeans-steps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 3, init: "random", seed: 1, tween: null };
    const show = knobs(root, S, 0);
    const X = blobs(rng(77), 220);
    let Cn = [], lab = null, hist = [], phase = "assign";
    const J = () => X.reduce((s, p, i) => s + (lab ? (p[0] - Cn[lab[i]][0]) ** 2 + (p[1] - Cn[lab[i]][1]) ** 2 : Math.min(...Cn.map(c => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2))), 0);
    function init() {
      const kk = Math.round(S.k), r = rng(900 + S.seed * 13 + kk);
      if (S.init === "random") Cn = Array.from({ length: kk }, () => X[Math.floor(r() * X.length)].slice());
      else { Cn = [X[Math.floor(r() * X.length)].slice()]; while (Cn.length < kk) { const d = X.map(p => Math.min(...Cn.map(c => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2))), tot = d.reduce((a, b) => a + b, 0); let u = r() * tot, i = 0; while (u > d[i] && i < X.length - 1) { u -= d[i]; i++; } Cn.push(X[i].slice()); } }
      lab = null; hist = [J()]; phase = "assign";
    }
    const assign = () => { lab = X.map(p => { let b = 0, bd = Infinity; Cn.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; }); hist.push(J()); phase = "update"; };
    const update = () => { if (!lab) assign(); Cn = Cn.map((c, j) => { const m = X.filter((_, i) => lab[i] === j); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : c; }); hist.push(J()); phase = "assign"; };
    init();
    wire(root, S, { step: () => (phase === "assign" ? assign() : update()), run: () => { for (let i = 0; i < 20; i++) { assign(); update(); } }, reset: () => { S.seed++; init(); } }, () => init());
    root.querySelector("input[data-k=k]")?.addEventListener("input", init);
    const lay = layer();
    function draw() {
      const P = tall(panes(cv, { frac: 0.66, wide: 0.45, narrow: 1.35 }), 0.66), k = P.k, pal = PAL();
      const B = squareBox(P.a, -3, 3.2, -2.6, 3.4, 6);
      lay(k, B, `${Cn.map(c => c.map(v => v.toFixed(3))).join()}|${B.width}`, 6, (x, y) => { let b = 0, bd = Infinity; Cn.forEach((c, j) => { const d = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return alpha(pal[b % pal.length], 0.1); });
      clip(k, B, () => {
        X.forEach((p, i) => dot(k, B.X(p[0]), B.Y(p[1]), 3, lab ? pal[lab[i] % pal.length] : alpha(C.ink, 0.5)));
        Cn.forEach((c, j) => { k.save(); k.translate(B.X(c[0]), B.Y(c[1])); k.strokeStyle = C.panel; k.lineWidth = 5; k.beginPath(); k.moveTo(-8, -8); k.lineTo(8, 8); k.moveTo(8, -8); k.lineTo(-8, 8); k.stroke(); k.strokeStyle = pal[j % pal.length]; k.lineWidth = 3; k.stroke(); k.restore(); });
      });
      frame(k, B);
      const A = boxIn(P.b, 0, Math.max(6, hist.length - 1), 0, Math.max(...hist) * 1.05, 46, 18, 10, 34);
      axes(k, A, { xs: [0, Math.max(6, hist.length - 1)], ys: [0, Math.round(Math.max(...hist) / 2), Math.round(Math.max(...hist))], xl: "half-steps →", yl: "objective J" });
      path(k, A, hist.map((v, i) => [i, v]), C.accent, 2.2); hist.forEach((v, i) => dot(k, A.X(i), A.Y(v), 3, C.accent));
      out.innerHTML = `k = <b>${Cn.length}</b> · next step: <b>${phase === "assign" ? "assign each point to its nearest centre" : "move each centre to the mean of its points"}</b> · J = Σ‖x − μ‖² = <b>${fmt(hist[hist.length - 1], 1)}</b>, never increasing · shading shows which centre is nearest · try "k-means++" seeding and several resets: different starts can end in different local minima`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Clustering playground: EM for a Gaussian mixture ----------
  L.register("em-gmm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 3, data: "blobs", run: false, seed: 1, tween: null };
    const show = knobs(root, S, 0);
    let X = [], M = null, ll = [], last = 0;
    function makeData() {
      const r = rng(500 + S.seed);
      if (S.data === "blobs") X = blobs(r, 300);
      else if (S.data === "stretched") X = Array.from({ length: 300 }, (_, i) => sample2(r, i % 3 === 0 ? [-1.2, 0.3] : i % 3 === 1 ? [1.0, 0.2] : [0.1, -1.2], i % 3 === 0 ? [[0.9, 0.8], [0.8, 0.85]] : i % 3 === 1 ? [[0.9, -0.75], [-0.75, 0.75]] : [[1.2, 0], [0, 0.06]]));
      else X = Array.from({ length: 300 }, (_, i) => { const t = 2 * Math.PI * r(), rad = (i % 2 ? 0.7 : 2.0) + 0.12 * gauss(r); return [rad * Math.cos(t) + 0.1, rad * Math.sin(t) + 0.4]; });
    }
    function init() {
      const kk = Math.round(S.k), r = rng(70 + S.seed * 3 + kk);
      M = { pi: new Array(kk).fill(1 / kk), mu: Array.from({ length: kk }, () => X[Math.floor(r() * X.length)].slice()), S: Array.from({ length: kk }, () => [[0.5, 0], [0, 0.5]]), R: null };
      ll = []; estep();
    }
    function estep() {
      const kk = M.pi.length; let tot = 0;
      M.R = X.map(x => { const lg = M.pi.map((p, j) => Math.log(p) + logN2(x, M.mu[j], M.S[j])), mx = Math.max(...lg), e = lg.map(v => Math.exp(v - mx)), s = e.reduce((a, b) => a + b, 0); tot += mx + Math.log(s); return e.map(v => v / s); });
      ll.push(tot); return kk;
    }
    function mstep() {
      const kk = M.pi.length, n = X.length;
      for (let j = 0; j < kk; j++) {
        const Nj = M.R.reduce((s, r) => s + r[j], 0) + 1e-9;
        const mu = [0, 0]; X.forEach((x, i) => { mu[0] += M.R[i][j] * x[0]; mu[1] += M.R[i][j] * x[1]; }); mu[0] /= Nj; mu[1] /= Nj;
        const Sg = [[1e-3, 0], [0, 1e-3]]; X.forEach((x, i) => { const a = x[0] - mu[0], b = x[1] - mu[1], w = M.R[i][j] / Nj; Sg[0][0] += w * a * a; Sg[0][1] += w * a * b; Sg[1][1] += w * b * b; }); Sg[1][0] = Sg[0][1];
        M.pi[j] = Nj / n; M.mu[j] = mu; M.S[j] = Sg;
      }
    }
    const step = () => { mstep(); estep(); };
    makeData(); init();
    wire(root, S, { step, run: () => { S.run = !S.run; const b = root.querySelector('[data-act="run"]'); if (b) b.textContent = S.run ? "Pause" : "Run"; }, reset: () => { S.seed++; init(); } }, kk => { if (kk === "data") makeData(); init(); });
    root.querySelector("input[data-k=k]")?.addEventListener("input", init);
    function draw() {
      const now = performance.now(); if (S.run && now - last > 180 && ll.length < 300) { last = now; step(); }
      const P = tall(panes(cv, { frac: 0.64, wide: 0.45, narrow: 1.35 }), 0.66), k = P.k, pal = PAL();
      const B = squareBox(P.a, -3, 3.2, -2.6, 3.4, 6);
      clip(k, B, () => {
        X.forEach((x, i) => { const r = M.R[i]; let j = 0; r.forEach((v, q) => { if (v > r[j]) j = q; }); dot(k, B.X(x[0]), B.Y(x[1]), 3, alpha(pal[j % pal.length], 0.25 + 0.7 * r[j])); });
        M.mu.forEach((m, j) => { ellipse(k, B, m, M.S[j], 1, pal[j % pal.length], 2); ellipse(k, B, m, M.S[j], 2, pal[j % pal.length], 1.2, [4, 4]); dot(k, B.X(m[0]), B.Y(m[1]), 4.5, pal[j % pal.length], C.panel, 1.5); });
      });
      frame(k, B);
      const lo = Math.min(...ll), hi = Math.max(...ll), A = boxIn(P.b, 0, Math.max(10, ll.length - 1), lo - (hi - lo) * 0.05 - 1, hi + (hi - lo) * 0.05 + 1, 54, 18, 10, 34);
      axes(k, A, { xs: [0, Math.max(10, ll.length - 1)], ys: [Math.round(lo), Math.round(hi)], xl: "EM iterations →", yl: "log-likelihood" });
      path(k, A, ll.map((v, i) => [i, v]), C.accent, 2.2);
      const mono = ll.every((v, i) => !i || v >= ll[i - 1] - 1e-6);
      out.innerHTML = `${M.pi.length} components · iteration <b>${ll.length - 1}</b> · log-likelihood <b>${fmt(ll[ll.length - 1], 2)}</b> (${mono ? "never decreased" : "decreased!"}) · weights ${M.pi.map(p => fmt(p, 2)).join(", ")} · ellipses: 1σ and 2σ contours; point colour and strength show the largest responsibility${S.data === "rings" ? " · rings: Gaussian blobs can't fit them, see spectral clustering in the text" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
