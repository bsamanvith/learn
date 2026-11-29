// Tour and playground figures for the MLP chapter: ReLU hinges add up to any curve, and deep ReLU nets
// cut the plane into linear pieces. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween } = L;
  const sum = a => a.reduce((s, v) => s + v, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const relu = z => z > 0 ? z : 0;
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgb(color) {
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = "#000"; probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
  }

  // ---------- Tour: a one-hidden-layer ReLU network that interpolates f at N + 1 knots ----------
  // g(x) = f(x_0) + s_0 (x - x_0) + sum_{i>=1} (s_i - s_{i-1}) ReLU(x - x_i): one hidden unit per knot.
  L.register("relu-pieces", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 4, units: "on", target: "wave", tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => {});
    const T = {
      wave: x => Math.sin(2 * Math.PI * x) + 0.5 * x,
      bump: x => Math.exp(-40 * (x - 0.5) ** 2) - 0.3,
      kink: x => Math.abs(x - 0.37) * 2 - 0.4 + 0.25 * Math.sin(9 * x),
    };
    function draw() {
      const f = T[S.target], N = Math.max(1, Math.round(S.n));
      const xs = Array.from({ length: N + 1 }, (_, i) => i / N), fs = xs.map(f);
      const sl = xs.slice(0, -1).map((x, i) => (fs[i + 1] - fs[i]) / (xs[i + 1] - x));
      const c = sl.map((s, i) => i === 0 ? s : s - sl[i - 1]);
      const g = x => fs[0] + sum(c.map((ci, i) => ci * relu(x - xs[i])));
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 1.1 : 0.55);
      const top = S.units === "on" ? 0.64 : 1;
      const A = box(0, 1, -1.4, 1.6, 40, 44, W - 52, (H - 40) * top - 50);
      axes(k, A, { xs: [0, 0.5, 1], ys: [-1, 0, 1], xl: "x →", yl: "y" });
      curve(k, A, f, 0, 1, alpha(C.data, 0.9), 2.2, { n: 300, dash: [6, 5] });
      curve(k, A, g, 0, 1, C.accent, 3, { n: 400 });
      xs.forEach((x, i) => dot(k, A.X(x), A.Y(fs[i]), 4, C.panel, C.accent, 2));
      label(k, "target f (dashed)", 8, 12, { size: 12, color: C.data, base: "middle" });
      label(k, `network: ${N} hidden ReLU units`, 8, 29, { size: 12, color: C.accent, base: "middle" });
      if (S.units === "on") {
        const B = box(0, 1, -1, 1, 40, A.top + A.height + 52, W - 52, (H - 40) * 0.36 - 22);
        const m = Math.max(1e-9, ...c.map((ci, i) => Math.abs(ci) * (1 - xs[i])));
        k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
        label(k, "each unit cᵢ·ReLU(x − xᵢ), rescaled", B.left, B.top - 6, { size: 11 });
        c.forEach((ci, i) => {
          const hue = i % 2 ? C.class1 : C.data;
          curve(k, B, x => ci * relu(x - xs[i]) / m, 0, 1, alpha(hue, 0.75), 1.6, { n: 120 });
        });
      }
      let err = 0; for (let s = 0; s <= 600; s++) { const x = s / 600; err = Math.max(err, Math.abs(f(x) - g(x))); }
      out.innerHTML = `${N} hidden units, ${3 * N + 1} weights · max error |f − g| = <b>${fmt(err, 4)}</b>${N >= 2 ? ` · halve the spacing and the error falls about 4× (it is O(h²) for smooth f)` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Playground: a deep MLP trained live; count its linear pieces ----------
  L.register("mlp-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { set: "moons", width: 8, depth: 2, act: "relu", lr: -1.6, pieces: "off", seed: 1, paused: false, tween: null };
    const show = knobs(root, S, 0), lrOut = root.querySelector("[data-out=lrv]");
    const N = 240;
    function data() {
      const r = rng(31 + ["moons", "circles", "xor", "spiral"].indexOf(S.set)), X = [], Y = [];
      for (let i = 0; i < N; i++) {
        const y = i % 2;
        if (S.set === "moons") { const t = Math.PI * r(); X.push(y ? [1 - Math.cos(t) - 0.5 + 0.1 * gauss(r), 0.5 - Math.sin(t) - 0.25 + 0.1 * gauss(r)] : [Math.cos(t) - 0.5 + 0.1 * gauss(r), Math.sin(t) - 0.25 + 0.1 * gauss(r)]); }
        else if (S.set === "circles") { const rad = y ? 0.35 + 0.25 * r() : 0.95 + 0.35 * r(), t = 2 * Math.PI * r(); X.push([rad * Math.cos(t), rad * Math.sin(t)]); }
        else if (S.set === "xor") { const a = 2.6 * r() - 1.3, b = 2.6 * r() - 1.3; X.push([a + 0.1 * Math.sign(a), b + 0.1 * Math.sign(b)]); Y.push(a * b > 0 ? 1 : 0); continue; }
        else { const s = r(), t = 3.2 * Math.PI * s + y * Math.PI, rad = 0.15 + 1.25 * s; X.push([rad * Math.cos(t) + 0.05 * gauss(r), rad * Math.sin(t) + 0.05 * gauss(r)]); }
        Y.push(y);
      }
      return { X, Y };
    }
    const ACT = { relu: [z => z > 0 ? z : 0, (z, a) => z > 0 ? 1 : 0], tanh: [Math.tanh, (z, a) => 1 - a * a] };
    let D = data(), net, it, hist;
    function init() {
      const r = rng(S.seed * 7919 + 3), w = Math.round(S.width), d = Math.round(S.depth), sizes = [2, ...Array(d).fill(w), 1];
      net = sizes.slice(1).map((m, l) => {
        const n = sizes[l], sc = Math.sqrt((S.act === "relu" ? 2 : 1) / n);
        return { W: Array.from({ length: m }, () => Array.from({ length: n }, () => sc * gauss(r))), b: new Array(m).fill(l < d ? 0.05 : 0) };
      });
      for (const Lr of net) { Lr.mW = Lr.W.map(row => row.map(() => 0)); Lr.vW = Lr.W.map(row => row.map(() => 0)); Lr.mb = Lr.b.map(() => 0); Lr.vb = Lr.b.map(() => 0); }
      it = 0; hist = [];
    }
    init();
    function forward(x, keep) {
      const zs = [], as = [x];
      net.forEach((Lr, l) => {
        const a = as[l], z = Lr.W.map((row, j) => Lr.b[j] + row.reduce((s, w, i) => s + w * a[i], 0));
        zs.push(z); as.push(l === net.length - 1 ? z : z.map(ACT[S.act][0]));
      });
      return keep ? { zs, as } : as[as.length - 1][0];
    }
    function step() {
      const grads = net.map(Lr => ({ W: Lr.W.map(r => r.map(() => 0)), b: Lr.b.map(() => 0) }));
      let loss = 0;
      for (let i = 0; i < D.X.length; i++) {
        const { zs, as } = forward(D.X[i], true), z = as[as.length - 1][0], y = D.Y[i];
        loss += Math.log(1 + Math.exp(-Math.abs(z))) + Math.max(z, 0) - y * z;
        let delta = [1 / (1 + Math.exp(-z)) - y];
        for (let l = net.length - 1; l >= 0; l--) {
          const a = as[l];
          for (let j = 0; j < delta.length; j++) { grads[l].b[j] += delta[j]; for (let q = 0; q < a.length; q++) grads[l].W[j][q] += delta[j] * a[q]; }
          if (l > 0) delta = a.map((av, q) => ACT[S.act][1](zs[l - 1][q], av) * net[l].W.reduce((s, row, j) => s + row[q] * delta[j], 0));
        }
      }
      const n = D.X.length, lr = Math.pow(10, S.lr), b1 = 0.9, b2 = 0.999, t = ++it;
      const upd = (p, g, m, v) => { m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g; return [p - lr * (m / (1 - b1 ** t)) / (Math.sqrt(v / (1 - b2 ** t)) + 1e-8), m, v]; };
      net.forEach((Lr, l) => {
        Lr.W.forEach((row, j) => row.forEach((w, q) => { [Lr.W[j][q], Lr.mW[j][q], Lr.vW[j][q]] = upd(w, grads[l].W[j][q] / n, Lr.mW[j][q], Lr.vW[j][q]); }));
        Lr.b.forEach((bv, j) => { [Lr.b[j], Lr.mb[j], Lr.vb[j]] = upd(bv, grads[l].b[j] / n, Lr.mb[j], Lr.vb[j]); });
      });
      if (it % 5 === 0) hist.push(loss / n);
      if (hist.length > 400) hist.shift();
    }
    // Activation pattern of every hidden ReLU: one linear piece per distinct pattern.
    const pattern = x => { const { zs } = forward(x, true); return zs.slice(0, -1).map(z => z.map(v => v > 0 ? 1 : 0).join("")).join("|"); };
    wire(root, S, { reset: () => { S.seed++; init(); }, pause: e => { S.paused = !S.paused; e.currentTarget.textContent = S.paused ? "Resume" : "Pause"; } }, key => { if (key === "set") D = data(); if (key === "set" || key === "act") init(); });
    root.querySelectorAll("input[data-k=width], input[data-k=depth]").forEach(el => el.addEventListener("change", init));
    let cache = { at: -1 };
    function draw() {
      if (lrOut) lrOut.textContent = Math.pow(10, S.lr).toPrecision(2);
      const P = panes(cv, { frac: 0.62, wide: 0.52, narrow: 1.35 }), k = P.k, side = Math.min(P.a.w, P.a.h), R = 1.75;
      const A = box(-R, R, -R, R, P.a.x, P.a.y, side, side);
      const g = 72, img = probe.createImageData(g, g), c0 = rgb(C.data), c1 = rgb(C.class1), bg = rgb(C.panel);
      const pats = new Map(), grid = [];
      for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) {
        const x = [-R + (i + 0.5) / g * 2 * R, R - (j + 0.5) / g * 2 * R], p = 1 / (1 + Math.exp(-forward(x))), o = 4 * (j * g + i);
        const s = 0.18 + 0.4 * Math.abs(2 * p - 1), col = p > 0.5 ? c1 : c0;
        for (let q = 0; q < 3; q++) img.data[o + q] = bg[q] + s * (col[q] - bg[q]); img.data[o + 3] = 255;
        if (S.act === "relu") { const key = pattern(x); if (!pats.has(key)) pats.set(key, pats.size); grid.push(pats.get(key)); }
      }
      const off = document.createElement("canvas"); off.width = g; off.height = g; off.getContext("2d").putImageData(img, 0, 0);
      k.save(); k.imageSmoothingEnabled = S.pieces !== "on"; k.drawImage(off, A.left, A.top, A.width, A.height); k.restore();
      if (S.pieces === "on" && S.act === "relu") {
        k.strokeStyle = alpha(C.ink, 0.55); k.lineWidth = 1; k.beginPath();
        const cs = A.width / g;
        for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) {
          const v = grid[j * g + i];
          if (i + 1 < g && grid[j * g + i + 1] !== v) { k.moveTo(A.left + (i + 1) * cs, A.top + j * cs); k.lineTo(A.left + (i + 1) * cs, A.top + (j + 1) * cs); }
          if (j + 1 < g && grid[(j + 1) * g + i] !== v) { k.moveTo(A.left + i * cs, A.top + (j + 1) * cs); k.lineTo(A.left + (i + 1) * cs, A.top + (j + 1) * cs); }
        }
        k.stroke();
      }
      D.X.forEach((x, i) => dot(k, A.X(x[0]), A.Y(x[1]), 3.2, D.Y[i] ? C.class1 : C.data, C.panel, 1));
      // right: loss curve and the count of linear pieces
      const B = boxIn(P.b, 0, 400, -3, 0.2, 40, 14, 8, 34);
      axes(k, B, { xs: [], ys: [-3, -2, -1, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "training →", yl: "log-loss", grid: true });
      path(k, B, hist.map((v, i) => [i, Math.log10(Math.max(1e-3, v))]), C.accent, 2);
      let acc = 0; D.X.forEach((x, i) => { acc += (forward(x) > 0) === (D.Y[i] === 1) ? 1 : 0; });
      const params = net.reduce((s, Lr) => s + Lr.W.length * (Lr.W[0].length + 1), 0);
      out.innerHTML = `${Math.round(S.depth)} hidden layer${S.depth > 1 ? "s" : ""} of ${Math.round(S.width)} · <b>${params}</b> parameters · step <b>${it}</b> · loss <b>${fmt(hist[hist.length - 1] ?? NaN, 3)}</b> · accuracy <b>${fmt(100 * acc / D.X.length, 1)}%</b>${S.act === "relu" ? ` · linear pieces in view ≈ <b>${pats.size}</b>` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (!S.paused && !document.hidden) for (let i = 0; i < 3; i++) step(); draw(); } };
  });
})();
