// Live figures for the interpretability chapters (probing, circuits, superposition and SAEs).
// Every figure is computed from a model small enough to state in a few lines, so what it shows
// can be checked against the text.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween } = L;
  function legendDots(k, items, x, y) {
    let cx = x;
    for (const [text, color, ring] of items) {
      k.beginPath(); k.arc(cx + 5, y, 5, 0, 7);
      if (color) { k.fillStyle = color; k.fill(); }
      if (ring) { k.strokeStyle = ring; k.lineWidth = 1.6; k.stroke(); }
      label(k, text, cx + 15, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 15 + k.measureText(text).width + 16;
    }
  }
  function arrow(k, x0, y0, x1, y1, color, w = 2.2) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = 8;
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = w;
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - h * Math.cos(a - 0.4), y1 - h * Math.sin(a - 0.4)); k.lineTo(x1 - h * Math.cos(a + 0.4), y1 - h * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }

  // ---------- Probing · present against used ----------
  // h = a u_a + b u_b + noise in 2-D, a, b = ±1. The model outputs a with readout w ⊥ u_b, so it
  // ignores b. Ablations collapse the difference-of-means direction onto its mean; steering adds
  // alpha (mu_{a=1} - mu_{a=0}) to the a = -1 points.
  L.register("probe-intervene", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "none", alpha: 1, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {});
    const ua = [1.1, 0.35], ub = [-0.45, 1.0], w = [1.0, 0.45], R = rng(3), N = 200;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = R() < 0.5 ? 1 : -1, b = R() < 0.5 ? 1 : -1;
      pts.push({ a, b, x: a * ua[0] + b * ub[0] + 0.42 * gauss(R), y: a * ua[1] + b * ub[1] + 0.42 * gauss(R) });
    }
    pts.forEach(p => { p.dx = p.x; p.dy = p.y; });
    const mean = (f) => { let sx = 0, sy = 0, n = 0; pts.forEach(p => { if (f(p)) { sx += p.x; sy += p.y; n++; } }); return [sx / n, sy / n]; };
    const dm = key => { const m1 = mean(p => p[key] > 0), m0 = mean(p => p[key] < 0); return [m1[0] - m0[0], m1[1] - m0[1]]; };
    const Da = dm("a"), Db = dm("b"), all = mean(() => true);
    const unit = v => { const n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; };
    const c0 = -(w[0] * all[0] + w[1] * all[1]);
    const model = (x, y) => w[0] * x + w[1] * y + c0 > 0 ? 1 : -1;
    function target(p) {
      if (S.mode === "ablate-a" || S.mode === "ablate-b") {
        const u = unit(S.mode === "ablate-a" ? Da : Db), cb = u[0] * all[0] + u[1] * all[1], c = u[0] * p.x + u[1] * p.y - cb;
        return [p.x - c * u[0], p.y - c * u[1]];
      }
      if (S.mode === "steer" && p.a < 0) return [p.x + S.alpha * Da[0], p.y + S.alpha * Da[1]];
      return [p.x, p.y];
    }
    function probeAcc(key) {   // difference-of-means probe, threshold at the midpoint, on the drawn points
      const u = key === "a" ? Da : Db, m = (u[0] * all[0] + u[1] * all[1]);
      let ok = 0; pts.forEach(p => { const s = u[0] * p.dx + u[1] * p.dy - m; ok += Math.abs(s) < 1e-6 ? 0.5 : ((s > 0) === (p[key] > 0)) ? 1 : 0; }); return ok / N;
    }
    function draw(dt) {
      const sp = 1 - Math.exp(-dt * 6);
      pts.forEach(p => { const [tx, ty] = target(p); p.dx += (tx - p.dx) * sp; p.dy += (ty - p.dy) * sp; });
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const side = Math.min(W - 60, H - 70), B = box(-3, 3, -3, 3, (W - side) / 2, 30, side, side);
      axes(k, B, { xs: [-2, 0, 2], ys: [-2, 0, 2] });
      // decision boundary of the model: w·h + c0 = 0
      const yb = x => -(w[0] * x + c0) / w[1];
      path(k, B, [[-3, yb(-3)], [3, yb(3)]].map(([x, y]) => [x, Math.max(-3.4, Math.min(3.4, y))]), alpha(C.ink, 0.55), 1.4, [6, 4]);
      pts.forEach(p => {
        k.beginPath(); k.arc(B.X(p.dx), B.Y(p.dy), 4, 0, 7);
        k.fillStyle = p.a > 0 ? alpha(C.accent, 0.8) : alpha(C.data, 0.7); k.fill();
        if (p.b > 0) { k.strokeStyle = C.ink; k.lineWidth = 1.2; k.stroke(); }
      });
      const o = [B.X(all[0]), B.Y(all[1])];
      arrow(k, o[0], o[1], B.X(all[0] + Da[0] * 0.5), B.Y(all[1] + Da[1] * 0.5), C.accent, 2.6);
      arrow(k, o[0], o[1], B.X(all[0] + Db[0] * 0.5), B.Y(all[1] + Db[1] * 0.5), C.good, 2.6);
      legendDots(k, [["a = 1", alpha(C.accent, 0.8)], ["a = 0", alpha(C.data, 0.7)], ["b = 1", null, C.ink]], B.left, 12);
      let ok = 0; pts.forEach(p => { ok += model(p.dx, p.dy) === p.a ? 1 : 0; });
      const what = { none: "no intervention", "ablate-a": "mean-ablate the a direction", "ablate-b": "mean-ablate the b direction", steer: `add ${fmt(S.alpha, 2)} × (μ<sub>a=1</sub> − μ<sub>a=0</sub>) to the a = 0 points` }[S.mode];
      const flipped = S.mode === "steer" ? ` · a = 0 points now output 1: <b>${fmt(pts.filter(p => p.a < 0 && model(p.dx, p.dy) > 0).length / pts.filter(p => p.a < 0).length, 2)}</b>` : "";
      out.innerHTML = `${what} · model accuracy on a: <b>${fmt(ok / N, 2)}</b>${flipped} · probe accuracy on these points: a <b>${fmt(probeAcc("a"), 2)}</b>, b <b>${fmt(probeAcc("b"), 2)}</b> · arrows: half the difference of means for a (orange) and b (green)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(dt); } };
  });
  // ---------- Superposition · the toy model, trained live ----------
  // n = 5 features in m = 2 dimensions: x' = ReLU(W^T W x + b), loss sum_i I_i (x_i - x'_i)^2,
  // x_i = 0 with probability S, else U[0, 1]; I_i = decay^i. Adam, a few steps per frame.
  L.register("toy-superposition", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { S: 0.9, decay: 0.7, tween: null };
    const show = knobs(root, S, 2);
    const n = 5, m = 2, B = 256, lr = 0.02;
    let R, W, b, mW, vW, mb, vb, t, loss = 0, steps = 0;
    function init(seed) {
      R = rng(seed); W = []; for (let i = 0; i < m * n; i++) W.push(0.3 * gauss(R));
      b = new Array(n).fill(0); mW = new Array(m * n).fill(0); vW = mW.slice(); mb = b.slice(); vb = b.slice(); t = 0; steps = 0;
    }
    let seed = 1; init(seed);
    wire(root, S, { retrain: () => { seed++; init(seed); } });
    const w = (r, i) => W[r * n + i];
    function step() {
      const I = [...Array(n).keys()].map(i => S.decay ** i);
      const gW = new Array(m * n).fill(0), gb = new Array(n).fill(0); let L2 = 0;
      for (let s = 0; s < B; s++) {
        const x = []; for (let i = 0; i < n; i++) x.push(R() < S.S ? 0 : R());
        const h = [0, 0]; for (let r = 0; r < m; r++) for (let i = 0; i < n; i++) h[r] += w(r, i) * x[i];
        const dpre = [];
        for (let i = 0; i < n; i++) {
          let pre = b[i]; for (let r = 0; r < m; r++) pre += w(r, i) * h[r];
          const o = Math.max(pre, 0), e = o - x[i]; L2 += I[i] * e * e;
          dpre.push(pre > 0 ? 2 * I[i] * e / B : 0);
        }
        const dh = [0, 0];
        for (let i = 0; i < n; i++) { gb[i] += dpre[i]; for (let r = 0; r < m; r++) { gW[r * n + i] += h[r] * dpre[i]; dh[r] += w(r, i) * dpre[i]; } }
        for (let r = 0; r < m; r++) for (let i = 0; i < n; i++) gW[r * n + i] += dh[r] * x[i];
      }
      t++;
      const upd = (p, g, mm, vv) => { for (let j = 0; j < p.length; j++) { mm[j] = 0.9 * mm[j] + 0.1 * g[j]; vv[j] = 0.999 * vv[j] + 0.001 * g[j] * g[j]; p[j] -= lr * (mm[j] / (1 - 0.9 ** t)) / (Math.sqrt(vv[j] / (1 - 0.999 ** t)) + 1e-8); } };
      upd(W, gW, mW, vW); upd(b, gb, mb, vb);
      loss = 0.9 * loss + 0.1 * (L2 / B); steps++;
    }
    function draw() {
      for (let s = 0; s < 6; s++) step();
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.4 }), { k } = P;
      const side = Math.min(P.a.w - 20, P.a.h - 30), A = boxIn({ x: P.a.x + (P.a.w - side) / 2, y: P.a.y + 10, w: side, h: side }, -1.4, 1.4, -1.4, 1.4, 0, 0, 0, 0);
      k.strokeStyle = alpha(C.muted, 0.35); k.lineWidth = 1; k.setLineDash([2, 3]);
      k.beginPath(); k.arc(A.X(0), A.Y(0), A.X(1) - A.X(0), 0, 7); k.stroke(); k.setLineDash([]);
      path(k, A, [[-1.4, 0], [1.4, 0]], alpha(C.muted, 0.4), 1); path(k, A, [[0, -1.4], [0, 1.4]], alpha(C.muted, 0.4), 1);
      const norms = [];
      for (let i = 0; i < n; i++) {
        const x = w(0, i), y = w(1, i), nn = Math.hypot(x, y); norms.push(nn);
        const col = alpha(C.accent, 1 - 0.15 * i);
        if (nn > 0.05) arrow(k, A.X(0), A.Y(0), A.X(x), A.Y(y), col, 2.6);
        if (nn > 0.3) label(k, String(i + 1), A.X(x * 1.13), A.Y(y * 1.13), { align: "center", base: "middle", size: 11, color: C.ink });
      }
      // W^T W as a heat map
      const cell = Math.min((P.b.w - 40) / n, (P.b.h - 40) / n), x0 = P.b.x + (P.b.w - cell * n) / 2, y0 = P.b.y + 24;
      label(k, "WᵀW (off-diagonal = interference)", x0, P.b.y + 10, { size: 10, base: "middle" });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const g = w(0, i) * w(0, j) + w(1, i) * w(1, j), a = Math.min(1, Math.abs(g));
        k.fillStyle = g >= 0 ? alpha(C.accent, a) : alpha(C.data, a); k.fillRect(x0 + j * cell + 1, y0 + i * cell + 1, cell - 2, cell - 2);
      }
      for (let i = 0; i < n; i++) {
        label(k, String(i + 1), x0 - 8, y0 + (i + 0.5) * cell, { align: "right", base: "middle", size: 10 });
        label(k, String(i + 1), x0 + (i + 0.5) * cell, y0 + n * cell + 12, { align: "center", base: "middle", size: 10 });
      }
      const rep = norms.filter(v => v > 0.5).length;
      out.innerHTML = `step ${steps} · loss <b>${loss.toFixed(4)}</b> · features represented (|w<sub>i</sub>| &gt; 0.5): <b>${rep}</b> of 5 in 2 dimensions · |w<sub>i</sub>| = ${norms.map(v => v.toFixed(2)).join(", ")}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Circuits · a previous-token head and an induction head, by hand ----------
  // Head 1 scores beta on j = i - 1; head 2 scores beta where the token before j equals the token
  // at i (K-composition through head 1), plus beta / 2 on the BOS sink at j = 0. Causal mask.
  L.register("induction-attn", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { head: 2, ablate: "off", seed: 4 };
    const beta = 12, SEG = 8, GAP = 4;
    let toks = [];
    function make() {
      const R = rng(S.seed), letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]]; }
      const seg = letters.slice(0, SEG), gap = [];
      for (let i = 0; i < GAP; i++) gap.push(letters[SEG + Math.floor(R() * (26 - SEG))]);
      toks = ["⊢", ...seg, ...gap, ...seg];
    }
    make();
    wire(root, S, { shuffle: () => { S.seed++; make(); } });
    function patterns() {
      const T = toks.length, A1 = [], A2 = [];
      const soft = row => { const m = Math.max(...row.filter(v => v > -Infinity)); const e = row.map(v => v === -Infinity ? 0 : Math.exp(v - m)); const z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); };
      for (let i = 0; i < T; i++) {
        A1.push(soft([...Array(T).keys()].map(j => j > i ? -Infinity : (j === i - 1 ? beta : 0))));
        A2.push(soft([...Array(T).keys()].map(j => {
          if (j > i) return -Infinity;
          if (j === 0) return beta / 2;
          const prev = S.ablate === "on" ? null : toks[j - 1];
          return prev !== null && i > 0 && prev === toks[i] ? beta : 0;
        })));
      }
      return { A1, A2 };
    }
    function draw() {
      const { A1, A2 } = patterns(), A = S.head === 1 ? A1 : A2, T = toks.length;
      const { k, W, H } = shape(cv, 0.62, 1.0);
      const cell = Math.floor(Math.min((W - 56) / T, (H - 70) / T)), gx = Math.max(44, Math.round((W - cell * T) / 2) + 8), gy = 30;
      for (let i = 0; i < T; i++) {
        label(k, toks[i], gx - 8, gy + (i + 0.5) * cell, { align: "right", base: "middle", size: Math.min(12, cell - 2), color: C.ink });
        label(k, toks[i], gx + (i + 0.5) * cell, gy - 10, { align: "center", base: "middle", size: Math.min(12, cell - 2), color: C.ink });
        for (let j = 0; j < T; j++) {
          k.fillStyle = j > i ? alpha(C.muted, 0.06) : alpha(C.accent, Math.max(0.04, A[i][j]));
          k.fillRect(gx + j * cell + 0.5, gy + i * cell + 0.5, cell - 1, cell - 1);
        }
      }
      // predictions: head 2's copied token (BOS copies nothing)
      let ok = 0, n = 0; const py = gy + T * cell + 16;
      label(k, "next:", gx - 8, py, { align: "right", base: "middle", size: 10 });
      for (let i = 0; i < T - 1; i++) {
        let best = null, bw = 0; const w = {};
        for (let j = 1; j <= i; j++) { w[toks[j]] = (w[toks[j]] || 0) + A2[i][j]; }
        for (const [tk, v] of Object.entries(w)) if (v > bw) { bw = v; best = tk; }
        const pred = bw > 0.5 ? best : "·", right = pred === toks[i + 1];
        if (i >= 1 + SEG + GAP) { n++; if (right) ok++; }
        label(k, pred, gx + (i + 0.5) * cell, py, { align: "center", base: "middle", size: Math.min(12, cell - 2), color: pred === "·" ? C.muted : right ? C.good : C.bad });
      }
      out.innerHTML = `${S.head === 1 ? "head 1 (previous token): each row attends one step back" : "head 2 (induction): in the repeat, each row attends to the token after its earlier copy"}${S.ablate === "on" ? " · <b>head 1 ablated</b>: head 2 has no previous-token keys to match" : ""} · predictions right in the repeated stretch: <b>${ok} / ${n}</b> · row = query position, column = key position`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
