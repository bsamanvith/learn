// Tour and playground figures for backpropagation, stochastic optimisation, training deep networks,
// attention and the Transformer. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, tweenTo, stepTween, sigmoid } = L;
  const sum = a => a.reduce((s, v) => s + v, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const lg = v => Math.log10(Math.max(1e-300, v));
  const sci = v => { if (!isFinite(v)) return "—"; if (v === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(v))); return Math.abs(e) < 4 ? fmt(v, Math.max(0, 2 - e)) : `${(v / 10 ** e).toFixed(1)}e${e}`; };
  const human = v => v >= 1e12 ? `${fmt(v / 1e12, 2)} T` : v >= 1e9 ? `${fmt(v / 1e9, 2)} B` : v >= 1e6 ? `${fmt(v / 1e6, 1)} M` : v >= 1e3 ? `${fmt(v / 1e3, 1)} k` : fmt(v, 0);
  function drag(cv, { hit, move, tap = () => {} }) {
    cv.style.touchAction = "none";
    let held = null, start = null, moved = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = at(e); held = hit(x, y); start = [x, y]; moved = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); if (held !== null) move(held, x, y); });
    cv.addEventListener("pointermove", e => { const [x, y] = at(e); if (start && Math.hypot(x - start[0], y - start[1]) > 3) moved = true; if (held !== null && start) move(held, x, y); else if (!start) cv.style.cursor = hit(x, y) !== null ? "grab" : "crosshair"; });
    const stop = e => { if (!start) return; const [x, y] = at(e); if (held === null && !moved) tap(x, y); held = null; start = null; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", () => { held = null; start = null; });
  }
  function bars(k, B, vals, colors, { labels = [], fmtv = v => fmt(v, 2), gap = 0.25 } = {}) {
    const n = vals.length, bw = B.width / n;
    vals.forEach((v, i) => {
      const x = B.left + i * bw + bw * gap / 2, w = bw * (1 - gap), y0 = B.Y(Math.max(B.lo ?? 0, 0)), y1 = B.Y(v);
      k.fillStyle = colors[i % colors.length]; k.fillRect(x, Math.min(y0, y1), w, Math.abs(y1 - y0));
      if (labels[i]) label(k, labels[i], x + w / 2, B.top + B.height + 15, { align: "center", size: 11.5 });
      label(k, fmtv(v), x + w / 2, y1 - 6, { align: "center", size: 11, color: C.ink });
    });
  }
  function wrapText(k, text, x, y, w, lh = 17, color = C.muted, size = 12) {
    k.font = `${size}px ${C.body}`; k.fillStyle = color; k.textBaseline = "top"; k.textAlign = "left";
    let line = "";
    for (const word of text.split(" ")) { const t = line ? line + " " + word : word; if (k.measureText(t).width > w && line) { k.fillText(line, x, y); y += lh; line = word; } else line = t; }
    if (line) k.fillText(line, x, y);
    return y + lh;
  }

  // ---------- a small dense network with backprop, SGD/momentum/Adam ----------
  function makeNet(sizes, seed, act = "tanh") {
    const r = rng(seed);
    const layers = sizes.slice(1).map((m, l) => {
      const n = sizes[l], sc = Math.sqrt((act === "relu" ? 2 : 1) / n);
      return { W: Array.from({ length: m }, () => Array.from({ length: n }, () => sc * gauss(r))), b: new Array(m).fill(0) };
    });
    return { layers, act };
  }
  const ACT = { tanh: [Math.tanh, (z, a) => 1 - a * a], relu: [z => z > 0 ? z : 0, z => z > 0 ? 1 : 0] };
  function forward(net, x) {
    const zs = [], as = [x], last = net.layers.length - 1;
    net.layers.forEach((Lr, l) => {
      const a = as[l], z = Lr.W.map((row, j) => { let s = Lr.b[j]; for (let i = 0; i < a.length; i++) s += row[i] * a[i]; return s; });
      zs.push(z); as.push(l === last ? z : z.map(ACT[net.act][0]));
    });
    return { zs, as };
  }
  // Mean logistic loss over (X, Y) and its gradient; bug = drop the activation derivative.
  function lossGrad(net, X, Y, { bug = false, wantGrad = true, round = v => v } = {}) {
    const G = net.layers.map(Lr => ({ W: Lr.W.map(r => r.map(() => 0)), b: Lr.b.map(() => 0) }));
    let loss = 0;
    for (let i = 0; i < X.length; i++) {
      const { zs, as } = forward(net, X[i]), z = round(as[as.length - 1][0]), y = Y[i];
      loss = round(loss + round(Math.max(z, 0) - y * z + Math.log1p(Math.exp(-Math.abs(z)))));
      if (!wantGrad) continue;
      let d = [sigmoid(z) - y];
      for (let l = net.layers.length - 1; l >= 0; l--) {
        const a = as[l];
        for (let j = 0; j < d.length; j++) { G[l].b[j] += d[j]; for (let q = 0; q < a.length; q++) G[l].W[j][q] += d[j] * a[q]; }
        if (l > 0) d = a.map((av, q) => (bug ? 1 : ACT[net.act][1](zs[l - 1][q], av)) * net.layers[l].W.reduce((s, row, j) => s + row[q] * d[j], 0));
      }
    }
    const n = X.length;
    G.forEach(g => { g.b = g.b.map(v => v / n); g.W = g.W.map(r => r.map(v => v / n)); });
    return { loss: loss / n, G };
  }
  function optimiser(net, kind) {
    const st = net.layers.map(Lr => ({ mW: Lr.W.map(r => r.map(() => 0)), vW: Lr.W.map(r => r.map(() => 0)), mb: Lr.b.map(() => 0), vb: Lr.b.map(() => 0) }));
    let t = 0;
    return (G, lr) => {
      t++;
      net.layers.forEach((Lr, l) => {
        const s = st[l], g = G[l];
        const upd = (p, gv, m, v) => {
          if (kind === "sgd") return [p - lr * gv, m, v];
          if (kind === "momentum") { m = 0.9 * m + gv; return [p - lr * m, m, v]; }
          m = 0.9 * m + 0.1 * gv; v = 0.999 * v + 0.001 * gv * gv;
          return [p - lr * (m / (1 - 0.9 ** t)) / (Math.sqrt(v / (1 - 0.999 ** t)) + 1e-8), m, v];
        };
        Lr.W.forEach((row, j) => row.forEach((w, q) => { [Lr.W[j][q], s.mW[j][q], s.vW[j][q]] = upd(w, g.W[j][q], s.mW[j][q], s.vW[j][q]); }));
        Lr.b.forEach((bv, j) => { [Lr.b[j], s.mb[j], s.vb[j]] = upd(bv, g.b[j], s.mb[j], s.vb[j]); });
      });
    };
  }
  function moons(seed, n = 160, noise = 0.12) {
    const r = rng(seed), X = [], Y = [];
    for (let i = 0; i < n; i++) { const y = i % 2, t = Math.PI * r(); X.push(y ? [1 - Math.cos(t) - 0.5 + noise * gauss(r), 0.25 - Math.sin(t) + noise * gauss(r)] : [Math.cos(t) - 0.5 + noise * gauss(r), Math.sin(t) - 0.25 + noise * gauss(r)]); Y.push(y); }
    return { X, Y };
  }

  // ---------- Backprop tour: what forward and reverse mode cost ----------
  L.register("bp-modes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 6, w: 512, depth: 24, tween: null };
    const show = knobs(root, S, 0), nOut = root.querySelector("[data-out=n]");
    function draw() {
      const n = Math.round(10 ** S.ln), w = Math.round(S.w), Lh = Math.round(S.depth);
      if (nOut) nOut.textContent = human(n);
      // chain: theta (n) -> h1 (w) -> ... -> h_L (w) -> loss (1). Jacobians: J1 is w x n, middle ones w x w, last 1 x w.
      const reverse = w + (Lh - 1) * w * w + w * n;                    // vector-Jacobian products, left to right
      const forwardM = w * n * 1 + (Lh - 1) * w * w * n + w * n;        // Jacobian-matrix products, right to left
      const fd = (n + 1) * (Lh * w * w + w * n);                         // one forward pass per parameter
      const onePass = Lh * w * w + w * n;
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.8 : 0.42);
      const top = Math.max(lg(fd), lg(forwardM)) + 0.6, bot = Math.max(0, lg(onePass) - 1.2);
      const B = box(0, 4, bot, top, 52, 22, W - 66, H - 58); B.lo = bot;
      axes(k, B, { ys: [...Array(Math.floor(top) - Math.ceil(bot) + 1)].map((_, i) => Math.ceil(bot) + i).filter((v, i, a) => a.length < 9 || i % 2 === 0), fy: v => `1e${v}`, yl: "multiply-adds (log scale)", grid: true });
      bars(k, B, [lg(onePass), lg(reverse), lg(forwardM), lg(fd)], [alpha(C.muted, 0.5), C.class1, C.accent, C.data],
        { labels: W < 560 ? ["forward", "reverse", "fwd mode", "fin. diff."] : ["one forward pass", "reverse mode", "forward mode", "finite differences"], fmtv: v => human(10 ** v) });
      out.innerHTML = `${human(n)} parameters, ${Lh} layers of ${w} · reverse mode costs <b>${fmt(reverse / onePass, 2)}×</b> a forward pass · forward mode <b>${human(forwardM / onePass)}×</b> · finite differences <b>${human(fd / onePass)}×</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Backprop playground: check a gradient with finite differences ----------
  L.register("gradcheck-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 3, prec: "64", bug: "off", seed: 1, tween: null };
    const show = knobs(root, S, 0);
    let net, D = moons(5, 12, 0.15), curves = null;
    const params = () => { const ps = []; net.layers.forEach((Lr, l) => { Lr.W.forEach((r, j) => r.forEach((_, q) => ps.push([l, "W", j, q]))); Lr.b.forEach((_, j) => ps.push([l, "b", j])); }); return ps; };
    const get = (p) => p[1] === "W" ? net.layers[p[0]].W[p[2]][p[3]] : net.layers[p[0]].b[p[2]];
    const set = (p, v) => { if (p[1] === "W") net.layers[p[0]].W[p[2]][p[3]] = v; else net.layers[p[0]].b[p[2]] = v; };
    function compute() {
      net = makeNet([2, 4, 1], 11 + S.seed, "tanh");
      const ps = params(), p = ps[Math.round(S.p) % ps.length];
      const round = S.prec === "32" ? Math.fround : v => v;
      const { G } = lossGrad(net, D.X, D.Y, { bug: S.bug === "on" });
      const g = p[1] === "W" ? G[p[0]].W[p[2]][p[3]] : G[p[0]].b[p[2]];
      const { G: Gt } = lossGrad(net, D.X, D.Y);
      const gTrue = p[1] === "W" ? Gt[p[0]].W[p[2]][p[3]] : Gt[p[0]].b[p[2]];
      const f = () => lossGrad(net, D.X, D.Y, { wantGrad: false, round }).loss;
      const v0 = get(p), f0 = f(), hs = [], fwd = [], ctr = [];
      for (let e = -1; e >= -14; e -= 0.25) {
        const h = 10 ** e; hs.push(e);
        set(p, round(v0 + h)); const fp = f(); set(p, round(v0 - h)); const fm = f(); set(p, v0);
        const rel = est => Math.abs(est - g) / Math.max(1e-12, Math.abs(g) + Math.abs(est));
        fwd.push(rel((fp - f0) / h)); ctr.push(rel((fp - fm) / (2 * h)));
      }
      curves = { hs, fwd, ctr, g, gTrue, name: p[1] === "W" ? `W${p[0] + 1}[${p[2] + 1},${p[3] + 1}]` : `b${p[0] + 1}[${p[2] + 1}]`, count: ps.length };
    }
    wire(root, S, { other: () => { S.seed++; compute(); } }, () => compute());
    root.querySelector("input[data-k=p]")?.addEventListener("input", compute);
    compute();
    function draw() {
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.85 : 0.45);
      const B = box(-14, -1, -16, 0.5, 52, 16, W - 66, H - 52);
      axes(k, B, { xs: [-14, -12, -10, -8, -6, -4, -2], fx: v => `1e${v}`, ys: [-16, -12, -8, -4, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step h →", yl: "relative error vs backprop", grid: true });
      const c = curves;
      path(k, B, c.hs.map((h, i) => [h, clamp(lg(c.fwd[i]), -16, 0.5)]), C.accent, 2.2);
      path(k, B, c.hs.map((h, i) => [h, clamp(lg(c.ctr[i]), -16, 0.5)]), C.data, 2.2);
      label(k, "forward difference (f(θ+h) − f(θ))/h", B.left + B.width - 6, B.top + 8, { align: "right", size: 12, color: C.accent, base: "top" });
      label(k, "centred difference (f(θ+h) − f(θ−h))/2h", B.left + B.width - 6, B.top + 26, { align: "right", size: 12, color: C.data, base: "top" });
      const bf = Math.min(...c.fwd), bc = Math.min(...c.ctr);
      out.innerHTML = `parameter <b>${c.name}</b> of ${c.count} · backprop says <b>${fmt(c.g, 6)}</b>${S.bug === "on" ? ` (true value ${fmt(c.gTrue, 6)})` : ""} · best agreement: forward <b>${sci(bf)}</b>, centred <b>${sci(bc)}</b> · ${bc < 1e-6 ? "gradient checks out" : "<b>mismatch: suspect the backward pass</b>"}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- SGD tour: 400 walkers on one curvature, and the noise floor ----------
  L.register("sgd-floor", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: 0.3, lb: 0, tween: null };
    const show = knobs(root, S, 2), bOut = root.querySelector("[data-out=B]");
    const N = 400, h = 1, s = 1;
    let r = rng(3), e, t, hist;
    const reset = () => { e = new Float64Array(N).fill(3); t = 0; hist = []; };
    reset();
    wire(root, S, { restart: reset });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    function step() {
      const B = Math.round(2 ** S.lb), sd = Math.sqrt(s / B);
      for (let i = 0; i < N; i++) e[i] = (1 - S.eta * h) * e[i] - S.eta * sd * gauss(r);
      t++; let m2 = 0; for (let i = 0; i < N; i++) m2 += e[i] * e[i]; hist.push(m2 / N);
    }
    function draw() {
      const B = Math.round(2 ** S.lb); if (bOut) bOut.textContent = String(B);
      const Vstar = S.eta * s / (B * h * (2 - S.eta * h));
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.1 }), k = P.k;
      const A = boxIn(P.a, -3.5, 3.5, 0, 1.25, 14, 16, 10, 30);
      axes(k, A, { xs: [-3, 0, 3], xl: "error e = w − w*" });
      const nb = 56, cnt = new Array(nb).fill(0);
      for (let i = 0; i < N; i++) { const b = Math.floor((e[i] + 3.5) / 7 * nb); if (b >= 0 && b < nb) cnt[b]++; }
      const peak = 1 / Math.sqrt(2 * Math.PI * Vstar), scale = 1.1 / Math.max(peak, 0.4);
      cnt.forEach((c, i) => { const d = c / (N * 7 / nb) * scale; k.fillStyle = alpha(C.accent, 0.55); k.fillRect(A.X(-3.5 + i * 7 / nb) + 0.5, A.Y(d), A.width / nb - 1, A.Y(0) - A.Y(d)); });
      if (isFinite(Vstar) && Vstar > 0) curve(k, A, x => scale * Math.exp(-x * x / (2 * Vstar)) / Math.sqrt(2 * Math.PI * Vstar), -3.5, 3.5, C.data, 2, { n: 300 });
      label(k, P.narrow ? "walkers; teal: predicted" : "walkers now; teal: predicted stationary density", A.left + 4, A.top - 4, { size: 11, base: "middle" });
      const Bx = boxIn(P.b, 0, 120, -4, 1.2, 40, 16, 10, 34);
      axes(k, Bx, { xs: [0, 40, 80, 120], ys: [-4, -2, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step t →", yl: "mean e² over walkers", grid: true });
      path(k, Bx, hist.slice(0, 121).map((v, i) => [i + 1, clamp(lg(v), -4.3, 1.3)]), C.accent, 2);
      if (Vstar > 0 && isFinite(Vstar)) path(k, Bx, [[0, lg(Vstar)], [120, lg(Vstar)]], C.data, 1.5, [5, 4]);
      const meas = hist.length > 60 ? sum(hist.slice(-30)) / 30 : NaN;
      out.innerHTML = `η = <b>${fmt(S.eta, 2)}</b>, batch B = <b>${B}</b> · predicted floor ηs / (Bh(2 − ηh)) = <b>${sci(Vstar)}</b> · measured <b>${isNaN(meas) ? "…" : sci(meas)}</b> · halve η or double B to halve it`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); if (t < 120) step(); else if (t < 400) step(); draw(); } };
  });

  // ---------- SGD playground: race SGD, momentum and Adam ----------
  L.register("optimiser-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "ravine", le: -1.3, la: -1.3, noise: 0, tween: null };
    const show = knobs(root, S, 1), eOut = root.querySelector("[data-out=ev]"), aOut = root.querySelector("[data-out=av]");
    const F = {
      ravine: { f: (x, y) => { const u = 0.8 * x + 0.6 * y, v = -0.6 * x + 0.8 * y; return 0.5 * (25 * u * u + v * v); }, g: (x, y) => { const u = 0.8 * x + 0.6 * y, v = -0.6 * x + 0.8 * y; return [0.8 * 25 * u - 0.6 * v, 0.6 * 25 * u + 0.8 * v]; }, start: [-2.2, 2.1], min: [0, 0], box: [-3, 3, -3, 3] },
      rosenbrock: { f: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)], start: [-1.6, 2.2], min: [1, 1], box: [-2.2, 2, -1, 3.2] },
      scales: { f: (x, y) => 0.5 * (40 * x * x) + Math.log(Math.cosh(y)), g: (x, y) => [40 * x, Math.tanh(y)], start: [-1.2, 2.6], min: [0, 0], box: [-3, 3, -3, 3] },
    };
    let start = null, runs = null, t = 0, A = null;
    const methods = [["SGD", () => C.data], ["momentum β = 0.9", () => C.class1], ["Adam", () => C.accent]];
    function run() {
      const P = F[S.fn], st = start || P.start, r = rng(17), eta = 10 ** S.le, al = 10 ** S.la, out = [];
      for (let mi = 0; mi < 3; mi++) {
        let p = st.slice(), m = [0, 0], v = [0, 0]; const pts = [p.slice()], fs = [P.f(...p)];
        const rr = rng(17);
        for (let i = 1; i <= 300; i++) {
          let g = P.g(...p); g = [g[0] + S.noise * gauss(rr), g[1] + S.noise * gauss(rr)];
          if (mi === 0) p = [p[0] - eta * g[0], p[1] - eta * g[1]];
          else if (mi === 1) { m = [0.9 * m[0] + g[0], 0.9 * m[1] + g[1]]; p = [p[0] - eta * m[0], p[1] - eta * m[1]]; }
          else { m = m.map((mv, j) => 0.9 * mv + 0.1 * g[j]); v = v.map((vv, j) => 0.999 * vv + 0.001 * g[j] * g[j]); p = p.map((pv, j) => pv - al * (m[j] / (1 - 0.9 ** i)) / (Math.sqrt(v[j] / (1 - 0.999 ** i)) + 1e-8)); }
          if (!isFinite(p[0]) || Math.abs(p[0]) > 1e3 || Math.abs(p[1]) > 1e3) break;
          pts.push(p.slice()); fs.push(P.f(...p));
        }
        out.push({ pts, fs });
      }
      runs = out; t = 0;
    }
    run();
    wire(root, S, { replay: () => { t = 0; }, restart: () => { start = null; run(); } }, () => { start = null; run(); });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", run));
    drag(cv, { hit: () => null, move: () => {}, tap: (x, y) => { if (!A || x > A.left + A.width) return; start = [A.x0 + (x - A.left) / A.width * (A.x1 - A.x0), A.y1 - (y - A.top) / A.height * (A.y1 - A.y0)]; run(); } });
    function draw() {
      if (eOut) eOut.textContent = sci(10 ** S.le); if (aOut) aOut.textContent = sci(10 ** S.la);
      const P = F[S.fn], [x0, x1, y0, y1] = P.box;
      const Pn = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.3 }), k = Pn.k, side = Math.min(Pn.a.w, Pn.a.h);
      A = box(x0, x1, y0, y1, Pn.a.x, Pn.a.y, side, side); Object.assign(A, { x0, x1, y0, y1 });
      // contour shading by log f
      const g = 64, img = k.createImageData(g, g), lo = [rgbOf(C.panel), rgbOf(alpha(C.data, 1))];
      for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) {
        const v = Math.log10(P.f(x0 + (i + 0.5) / g * (x1 - x0), y1 - (j + 0.5) / g * (y1 - y0)) + 1e-3), f = clamp((v + 1) / 4, 0, 1), band = (Math.floor(v * 3) % 2 === 0) ? 0.06 : 0, o = 4 * (j * g + i);
        for (let c = 0; c < 3; c++) img.data[o + c] = lo[0][c] + (0.35 * f + band) * (lo[1][c] - lo[0][c]); img.data[o + 3] = 255;
      }
      const off = document.createElement("canvas"); off.width = g; off.height = g; off.getContext("2d").putImageData(img, 0, 0);
      k.save(); k.imageSmoothingEnabled = true; k.drawImage(off, A.left, A.top, A.width, A.height); k.restore();
      const n = Math.min(300, Math.floor(t / 25));
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      runs.forEach((R, mi) => {
        k.strokeStyle = methods[mi][1](); k.lineWidth = 2; k.beginPath();
        R.pts.slice(0, n + 1).forEach(([x, y], i) => i ? k.lineTo(A.X(x), A.Y(y)) : k.moveTo(A.X(x), A.Y(y))); k.stroke();
        const q = R.pts[Math.min(n, R.pts.length - 1)]; dot(k, A.X(q[0]), A.Y(q[1]), 5, methods[mi][1](), C.panel, 1.5);
      });
      k.restore();
      dot(k, A.X(P.min[0]), A.Y(P.min[1]), 4, C.ink);
      const Bx = boxIn(Pn.b, 0, 300, -6, 2, 40, 16, 10, 34);
      axes(k, Bx, { xs: [0, 100, 200, 300], ys: [-6, -4, -2, 0, 2], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step →", yl: "loss − min", grid: true });
      runs.forEach((R, mi) => path(k, Bx, R.fs.slice(0, n + 1).map((v, i) => [i, clamp(lg(v + 1e-9), -6.3, 2.3)]), methods[mi][1](), 2));
      methods.forEach(([nm, c], mi) => label(k, nm, Bx.left + Bx.width - 4, Bx.top + 6 + 16 * mi, { align: "right", size: 12, color: c(), base: "top" }));
      const fin = runs.map(R => R.pts.length < 301 ? "diverged" : sci(R.fs[R.fs.length - 1]));
      out.innerHTML = `after 300 steps: SGD <b>${fin[0]}</b> · momentum <b>${fin[1]}</b> · Adam <b>${fin[2]}</b> · click the map to start somewhere else`;
    }
    function rgbOf(c) { const p = document.createElement("canvas").getContext("2d"); p.fillStyle = c; p.fillRect(0, 0, 1, 1); return [...p.getImageData(0, 0, 1, 1).data].slice(0, 3); }
    return { el: root, tick(dt) { stepTween(S, dt, show); t += dt; draw(); } };
  });

  // ---------- Training deep nets tour: activation histograms through 20 layers ----------
  L.register("act-hist", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { act: "tanh", init: "xavier" };
    const width = 128, depth = 20, batch = 128, show = [1, 5, 10, 20];
    let hists = null, stds = null;
    function compute() {
      const r = rng(5), gain = { std: 1, xavier: Math.sqrt(1 / width), he: Math.sqrt(2 / width), small: 0.5 * Math.sqrt(1 / width) }[S.init];
      let H = Array.from({ length: batch }, () => Float64Array.from({ length: width }, () => gauss(r)));
      hists = {}; stds = [];
      for (let l = 1; l <= depth; l++) {
        const Wm = Array.from({ length: width }, () => Float64Array.from({ length: width }, () => gain * gauss(r)));
        H = H.map(h => { const o = new Float64Array(width); for (let j = 0; j < width; j++) { let s = 0; const row = Wm[j]; for (let i = 0; i < width; i++) s += row[i] * h[i]; o[j] = S.act === "tanh" ? Math.tanh(s) : Math.max(0, s); } return o; });
        let m2 = 0; H.forEach(h => h.forEach(v => { m2 += v * v; })); stds.push(Math.sqrt(m2 / (batch * width)));
        if (show.includes(l)) { const vals = []; H.forEach(h => h.forEach(v => vals.push(v))); hists[l] = vals; }
      }
    }
    compute();
    wire(root, S, {}, compute);
    function draw() {
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 1.0 : 0.38), n = cv.clientWidth < 600 ? 2 : 4, cw = (W - 10) / n, rows = 4 / n, ch = (H - 10) / rows;
      show.forEach((l, i) => {
        const cx = 5 + (i % n) * cw, cy = 5 + Math.floor(i / n) * ch, vals = hists[l];
        const lim = S.act === "tanh" ? 1.05 : Math.max(1e-6, 3 * stds[l - 1]);
        const lo = S.act === "tanh" ? -lim : 0, nb = 40, cnt = new Array(nb).fill(0);
        vals.forEach(v => { const b = Math.floor((v - lo) / (lim - lo) * nb); cnt[clamp(b, 0, nb - 1)]++; });
        const B = box(lo, lim, 0, Math.max(...cnt) * 1.1, cx + 10, cy + 22, cw - 24, ch - 48);
        k.strokeStyle = C.line; k.strokeRect(B.left, B.top, B.width, B.height);
        cnt.forEach((c, j) => { k.fillStyle = alpha(C.accent, 0.7); const x = B.left + j * B.width / nb; k.fillRect(x + 0.5, B.Y(c), B.width / nb - 1, B.Y(0) - B.Y(c)); });
        label(k, `layer ${l}`, B.left, cy + 12, { size: 12, color: C.ink, base: "middle" });
        label(k, `σ ${sci(stds[l - 1])}`, B.left + B.width, cy + 12, { size: 11.5, align: "right", base: "middle" });
        label(k, S.act === "tanh" ? "−1" : "0", B.left, B.top + B.height + 13, { size: 10.5, align: "center" });
        label(k, S.act === "tanh" ? "1" : sci(lim), B.left + B.width, B.top + B.height + 13, { size: 10.5, align: "center" });
      });
      const verdict = stds[depth - 1] < 0.02 ? "signals have <b>vanished</b>" : stds[depth - 1] > 20 ? "signals have <b>exploded</b>" : S.act === "tanh" && hists[depth].filter(v => Math.abs(v) > 0.98).length > 0.4 * hists[depth].length ? "units are <b>saturated</b> at ±1" : "the scale <b>holds</b> through 20 layers";
      out.innerHTML = `${S.act}, ${{ std: "N(0, 1) weights", xavier: "Xavier: Var = 1/n", he: "He: Var = 2/n", small: "half of Xavier" }[S.init]} · ${verdict}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Training deep nets playground: learning-rate range test and schedules ----------
  L.register("lr-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { opt: "adam", sched: "cosine", seed: 1, mode: "range", paused: false };
    const D = moons(13, 160, 0.15);
    let net, step, it, rangeRec, suggested, runs;
    const sizes = [2, 24, 24, 1];
    const lrAt = i => 1e-5 * Math.pow(1e6, i / 250);
    function startRange() { net = makeNet(sizes, S.seed, "relu"); step = optimiser(net, S.opt); it = 0; rangeRec = []; suggested = null; runs = null; S.mode = "range"; }
    function startTrain() {
      const base = suggested ?? (S.opt === "sgd" ? 0.3 : 0.01);
      runs = [base / 10, base, base * 10].map((lr, i) => { const n = makeNet(sizes, S.seed, "relu"); return { lr, net: n, step: optimiser(n, S.opt), losses: [], color: [C.data, C.accent, css("--event-both") || C.class1][i], name: ["÷10", "suggested", "×10"][i] }; });
      it = 0; S.mode = "train";
    }
    startRange();
    wire(root, S, { range: startRange, train: () => { if (S.mode === "range" && !suggested) return; startTrain(); }, seed: () => { S.seed++; startRange(); } }, () => startRange());
    const sched = (base, i, T = 400) => {
      const warm = 20;
      if (S.sched === "constant") return base;
      if (i < warm) return base * (i + 1) / warm;
      return S.sched === "cosine" ? base * 0.5 * (1 + Math.cos(Math.PI * (i - warm) / (T - warm))) : base;
    };
    function advance() {
      if (S.mode === "range") {
        if (it >= 250) return;
        const lr = lrAt(it), { loss, G } = lossGrad(net, D.X, D.Y);
        const sm = rangeRec.length ? 0.85 * rangeRec[rangeRec.length - 1][2] + 0.15 * loss : loss;
        rangeRec.push([lr, loss, sm]); step(G, lr); it++;
        if (!isFinite(loss) || (rangeRec.length > 10 && sm > 4 * Math.min(...rangeRec.map(r => r[2])))) it = 250;
        if (it >= 250) {
          let best = 0, bi = 0; const s = rangeRec;
          for (let i = 5; i < s.length - 2; i++) { const d = (s[i - 5][2] - s[i][2]); if (d > best) { best = d; bi = i; } }
          const minI = s.reduce((a, r, i) => r[2] < s[a][2] ? i : a, 0);
          suggested = Math.min(s[bi][0], s[minI][0] / 10);
        }
      } else if (it < 400) {
        runs.forEach(R => { const { loss, G } = lossGrad(R.net, D.X, D.Y); R.losses.push(loss); if (isFinite(loss)) R.step(G, sched(R.lr, it)); }); it++;
      }
    }
    function draw() {
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.85 : 0.42);
      if (S.mode === "range") {
        const B = box(-5, 1, -0.3, 1.2, 52, 16, W - 66, H - 52);
        axes(k, B, { xs: [-5, -4, -3, -2, -1, 0, 1], fx: v => `1e${v}`, ys: [0, 0.5, 1], xl: "learning rate (log scale) →", yl: "training loss (smoothed)", grid: true });
        path(k, B, rangeRec.map(r => [lg(r[0]), clamp(r[1], -0.3, 1.25)]), alpha(C.muted, 0.35), 1);
        path(k, B, rangeRec.map(r => [lg(r[0]), clamp(r[2], -0.3, 1.25)]), C.accent, 2.4);
        if (suggested) { k.strokeStyle = C.class1; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.X(lg(suggested)), B.top); k.lineTo(B.X(lg(suggested)), B.top + B.height); k.stroke(); k.setLineDash([]); label(k, `suggested ${sci(suggested)}`, B.X(lg(suggested)) + 6, B.top + 10, { size: 12, color: C.class1, base: "middle" }); }
        out.innerHTML = `Range test: raise the learning rate ×1.057 per step from 1e-5 and watch the loss. ${suggested ? `Steepest fall near <b>${sci(suggested)}</b>. Now press <b>Train three runs</b>.` : `step <b>${it}</b>, learning rate <b>${sci(lrAt(it))}</b>`}`;
      } else {
        const B = box(0, 400, -3, 0.5, 52, 16, W - 66, H - 52);
        axes(k, B, { xs: [0, 100, 200, 300, 400], ys: [-3, -2, -1, 0], fy: v => v === 0 ? "1" : `1e${v}`, xl: "step →", yl: "training loss", grid: true });
        runs.forEach((R, i) => { path(k, B, R.losses.map((v, j) => [j, clamp(lg(v), -3.2, 0.6)]), R.color, 2.2); label(k, `${R.name}: lr ${sci(R.lr)}`, B.left + B.width - 4, B.top + 6 + 16 * i, { align: "right", size: 12, color: R.color, base: "top" }); });
        const last = runs.map(R => R.losses[R.losses.length - 1]);
        out.innerHTML = `${S.opt === "adam" ? "Adam" : S.opt === "momentum" ? "SGD + momentum" : "SGD"}, schedule <b>${S.sched === "cosine" ? "warm-up + cosine" : S.sched === "warmup" ? "warm-up, then constant" : "constant"}</b> · step <b>${it}</b> · final losses ${runs.map((R, i) => `${R.name} <b>${isFinite(last[i]) ? sci(last[i]) : "diverged"}</b>`).join(" · ")}`;
      }
    }
    return { el: root, tick() { if (!document.hidden) for (let i = 0; i < 3; i++) advance(); draw(); } };
  });

  // ---------- Attention tour: why divide by √d ----------
  L.register("attn-temp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ld: 6, scaled: "yes", seed: 1, tween: null };
    const show = knobs(root, S, 0), dOut = root.querySelector("[data-out=d]");
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function draw() {
      const d = 2 ** Math.round(S.ld); if (dOut) dOut.textContent = String(d);
      const r = rng(41 + S.seed), n = 8, q = Array.from({ length: d }, () => gauss(r));
      const s = Array.from({ length: n }, () => { let v = 0; for (let j = 0; j < d; j++) v += q[j] * gauss(r); return S.scaled === "yes" ? v / Math.sqrt(d) : v; });
      const m = Math.max(...s), e = s.map(v => Math.exp(v - m)), Z = sum(e), p = e.map(v => v / Z);
      const P = panes(cv, { frac: 0.5, wide: 0.4, narrow: 1.05 }), k = P.k;
      const lim = Math.max(4, ...s.map(Math.abs)) * 1.1;
      const A = boxIn(P.a, 0, n, -lim, lim, 40, 18, 8, 26); A.lo = 0;
      axes(k, A, { ys: [-Math.round(lim * 0.8), 0, Math.round(lim * 0.8)], yl: "scores qᵀk" + (S.scaled === "yes" ? " / √d" : "") });
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      s.forEach((v, i) => { const bw = A.width / n, x = A.left + i * bw + bw * 0.18; k.fillStyle = alpha(C.data, 0.7); k.fillRect(x, Math.min(A.Y(v), A.Y(0)), bw * 0.64, Math.abs(A.Y(v) - A.Y(0))); });
      const Bx = boxIn(P.b, 0, n, 0, 1, 40, 18, 8, 26);
      axes(k, Bx, { ys: [0, 0.5, 1], yl: "attention weights a = softmax(scores)" });
      bars(k, Bx, p, [C.accent], { fmtv: v => v > 0.005 ? fmt(v, 2) : "" });
      const H = -sum(p.map(v => v > 0 ? v * Math.log(v) : 0)), jac = Math.max(...p.map(v => v * (1 - v)));
      const sd = Math.sqrt(sum(s.map(v => v * v)) / n);
      out.innerHTML = `d = <b>${d}</b> · score spread <b>${fmt(sd, 1)}</b> · largest weight <b>${fmt(Math.max(...p), 3)}</b> · entropy <b>${fmt(H, 2)}</b> of max ${fmt(Math.log(n), 2)} nats · largest softmax slope p(1 − p) = <b>${sci(jac)}</b>${jac < 1e-3 ? " · <b>saturated: gradients vanish</b>" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Attention playground: attention as a kernel smoother ----------
  L.register("smoother-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lt: -1, q: 0.35, score: "gauss", tween: null };
    const show = knobs(root, S, 2), tOut = root.querySelector("[data-out=tau]");
    const r0 = rng(8);
    let pts = Array.from({ length: 24 }, () => { const x = r0(); return [x, Math.sin(2 * Math.PI * x) + 0.25 * gauss(r0)]; });
    let A = null;
    wire(root, S, { reset: () => { const r = rng(Math.floor(Math.random() * 1e6)); pts = Array.from({ length: 24 }, () => { const x = r(); return [x, Math.sin(2 * Math.PI * x) + 0.25 * gauss(r)]; }); }, clear: () => { pts = []; } }, () => {});
    drag(cv, {
      hit: (x, y) => { if (!A) return null; if (Math.abs(x - A.X(S.q)) < 10) return "q"; let best = null, bd = 12; pts.forEach((p, i) => { const d = Math.hypot(A.X(p[0]) - x, A.Y(p[1]) - y); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (h, x, y) => { const px = clamp((x - A.left) / A.width, 0, 1), py = clamp(A.y1 - (y - A.top) / A.height * (A.y1 - A.y0), A.y0, A.y1); if (h === "q") { S.q = px; S.tween = null; show(); } else pts[h] = [px, py]; },
      tap: (x, y) => { if (A && x >= A.left && x <= A.left + A.width && y >= A.top && y <= A.top + A.height) pts.push([(x - A.left) / A.width, A.y1 - (y - A.top) / A.height * (A.y1 - A.y0)]); },
    });
    function weights(q) {
      const tau = 10 ** S.lt;
      const s = pts.map(([x]) => S.score === "gauss" ? -((q - x) ** 2) / (2 * tau * tau) : (q * x) / (tau * tau) * 0.5);
      const m = Math.max(...s), e = s.map(v => Math.exp(v - m)), Z = sum(e); return e.map(v => v / Z);
    }
    function draw() {
      const tau = 10 ** S.lt; if (tOut) tOut.textContent = fmt(tau, 3);
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.95 : 0.5);
      A = box(0, 1, -2, 2, 34, 22, W - 46, H - 54); Object.assign(A, { y0: -2, y1: 2 });
      axes(k, A, { xs: [0, 0.5, 1], ys: [-2, -1, 0, 1, 2], xl: "key / query position x →", yl: "value y" });
      curve(k, A, x => Math.sin(2 * Math.PI * x), 0, 1, alpha(C.muted, 0.5), 1.5, { dash: [5, 5] });
      if (pts.length) curve(k, A, q => { const a = weights(q); return sum(a.map((w, i) => w * pts[i][1])); }, 0, 1, C.accent, 2.6, { n: 240 });
      const a = pts.length ? weights(S.q) : [], amax = Math.max(1e-9, ...a);
      pts.forEach(([x, y], i) => dot(k, A.X(x), A.Y(y), 2.5 + 9 * Math.sqrt(a[i] / amax), alpha(C.data, 0.25 + 0.75 * a[i] / amax), C.panel, 1));
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(S.q), A.top); k.lineTo(A.X(S.q), A.top + A.height); k.stroke(); k.setLineDash([]);
      const yq = pts.length ? sum(a.map((w, i) => w * pts[i][1])) : 0;
      if (pts.length) dot(k, A.X(S.q), A.Y(yq), 6.5, C.accent, C.panel, 2);
      label(k, "query (drag)", A.X(S.q) + 5, A.top + 8, { size: 11.5, color: C.ink, base: "middle" });
      const ess = pts.length ? 1 / sum(a.map(w => w * w)) : 0;
      out.innerHTML = `${pts.length} key–value pairs · bandwidth τ = <b>${fmt(tau, 3)}</b> · output at the query <b>${fmt(yq, 3)}</b> · effective number of keys used 1/Σa² = <b>${fmt(ess, 1)}</b>${S.score === "dot" ? " · plain dot-product scores favour large keys, not near ones" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Transformer tour: attention patterns and the causal mask ----------
  L.register("causal-mask", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const toks = ["The", "cat", "sat", ".", "The", "cat", "slept", "because", "the", "cat"];
    const S = { pat: "prev", mask: "on", row: 9 };
    let B = null;
    wire(root, S, {}, () => {});
    drag(cv, { hit: (x, y) => { if (!B) return null; const r = Math.floor((y - B.top) / (B.height / toks.length)); return r >= 0 && r < toks.length && x >= B.left - 60 && x <= B.left + B.width ? r : null; }, move: (r, x, y) => { S.row = clamp(Math.floor((y - B.top) / (B.height / toks.length)), 0, toks.length - 1); } });
    function scores(t) {
      const T = toks.length;
      return Array.from({ length: T }, (_, s) => {
        const w = toks.map(x => x.toLowerCase());
        if (S.pat === "prev") return s === t - 1 ? 4 : 0;
        if (S.pat === "first") return s === 0 ? 3 : 0;
        if (S.pat === "same") return s !== t && w[s] === w[t] ? 4 : 0;
        if (S.pat === "induction") return s > 0 && s - 1 !== t && w[s - 1] === w[t] && s <= t ? 4 : 0;
        return 0;
      });
    }
    function attn(t) {
      const sc = scores(t).map((v, s) => S.mask === "on" && s > t ? -Infinity : v);
      const m = Math.max(...sc), e = sc.map(v => v === -Infinity ? 0 : Math.exp(v - m)), Z = sum(e); return e.map(v => v / Z);
    }
    function draw() {
      const T = toks.length, { k, W, H } = fit(cv, cv.clientWidth < 600 ? 1.05 : 0.55);
      const side = Math.min(W - 90, H - 80), cs = side / T;
      B = box(0, T, 0, T, 72, 18, side, side);
      const acc = css("--accent") || C.accent;
      for (let t = 0; t < T; t++) {
        const a = attn(t);
        for (let s = 0; s < T; s++) {
          const x = B.left + s * cs, y = B.top + t * cs;
          if (S.mask === "on" && s > t) { k.fillStyle = alpha(C.muted, 0.12); k.fillRect(x + 1, y + 1, cs - 2, cs - 2); continue; }
          k.fillStyle = alpha(acc, 0.06 + 0.9 * a[s]); k.fillRect(x + 1, y + 1, cs - 2, cs - 2);
        }
        label(k, toks[t], B.left - 6, B.top + (t + 0.5) * cs, { align: "right", base: "middle", size: 11.5, color: t === S.row ? C.ink : C.muted });
      }
      k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(B.left, B.top + S.row * cs, side, cs);
      toks.forEach((w, s) => { k.save(); k.translate(B.left + (s + 0.5) * cs, B.top + side + 6); k.rotate(Math.PI / 4); label(k, w, 0, 0, { size: 11, base: "middle" }); k.restore(); });
      label(k, W < 560 ? "rows: queries · columns: keys" : "rows: the query position · columns: the key position it reads", B.left, 8, { size: 11, base: "middle" });
      // right: the chosen row as words with weights
      const rx = B.left + side + 18, a = attn(S.row);
      const wide = W - rx > 120;
      if (wide) {
        label(k, `"${toks[S.row]}" (position ${S.row + 1}) reads:`, rx, B.top + 6, { size: 12, color: C.ink, base: "top" });
        a.map((v, s) => [v, s]).filter(([v]) => v > 0.02).sort((p, q) => q[0] - p[0]).slice(0, 6).forEach(([v, s], j) => label(k, `${fmt(v, 2)}  ${toks[s]} (${s + 1})`, rx, B.top + 28 + 18 * j, { size: 12, base: "top" }));
      }
      const leak = S.mask === "off" ? a.slice(S.row + 1).reduce((x, y) => x + y, 0) : 0;
      out.innerHTML = `${{ prev: "previous-token head", first: "attend-to-first (an 'attention sink')", same: "same-word head", induction: "induction head: find the earlier copy of this word, read the word after it", uniform: "uniform: an average of the past" }[S.pat]} · ${S.mask === "on" ? "causal mask on: each row sees only itself and the past" : `<b>mask off: row ${S.row + 1} puts ${fmt(100 * leak, 0)}% of its weight on the future</b>`}${wide ? "" : ` · "${toks[S.row]}" reads ` + a.map((v, s) => [v, s]).filter(([v]) => v > 0.02).sort((p, q) => q[0] - p[0]).slice(0, 4).map(([v, s]) => `${toks[s]} (${s + 1}) <b>${fmt(v, 2)}</b>`).join(", ")} · tap a row to inspect it`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Transformer tour: RoPE makes scores depend only on the offset ----------
  L.register("rope", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 5, n: 2, shift: 0, th: 0.35, tween: null };
    const show0 = knobs(root, S, 0), thOut = root.querySelector("[data-out=th]");
    const show = () => { show0(); if (thOut) thOut.textContent = fmt(S.th, 2); };
    show();
    const q = [1.0, 0.35], kv = [0.6, 0.9];
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    function draw() {
      const m = Math.round(S.m) + Math.round(S.shift), n = Math.round(S.n) + Math.round(S.shift);
      const qr = rot(q, m * S.th), kr = rot(kv, n * S.th), dotv = qr[0] * kr[0] + qr[1] * kr[1];
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 1.45 : 0.45);
      const side = narrow ? Math.min(W - 20, H * 0.5) : Math.min(W * 0.55, H - 44), Bq = L.box(-1.4, 1.4, -1.4, 1.4, narrow ? (W - side) / 2 : 10, 4, side, side);
      k.strokeStyle = C.line; k.beginPath(); k.arc(Bq.X(0), Bq.Y(0), Bq.X(1) - Bq.X(0), 0, 2 * Math.PI); k.stroke();
      k.beginPath(); k.moveTo(Bq.X(-1.4), Bq.Y(0)); k.lineTo(Bq.X(1.4), Bq.Y(0)); k.moveTo(Bq.X(0), Bq.Y(-1.4)); k.lineTo(Bq.X(0), Bq.Y(1.4)); k.stroke();
      const arr = (v, c, lw) => { k.strokeStyle = c; k.lineWidth = lw; k.beginPath(); k.moveTo(Bq.X(0), Bq.Y(0)); k.lineTo(Bq.X(v[0]), Bq.Y(v[1])); k.stroke(); dot(k, Bq.X(v[0]), Bq.Y(v[1]), 4.5, c); };
      arr(q, alpha(C.accent, 0.3), 1.5); arr(kv, alpha(C.data, 0.3), 1.5);
      arr(qr, C.accent, 3); arr(kr, C.data, 3);
      label(k, `q rotated by m·θ (m = ${m})`, Bq.left, Bq.top + side + 2, { size: 11.5, color: C.accent, base: "top" });
      label(k, `k rotated by n·θ (n = ${n})`, Bq.left, Bq.top + side + 18, { size: 11.5, color: C.data, base: "top" });
      label(k, "q", Bq.X(qr[0] * 1.12), Bq.Y(qr[1] * 1.12), { size: 12, color: C.accent, align: "center", base: "middle" });
      label(k, "k", Bq.X(kr[0] * 1.12), Bq.Y(kr[1] * 1.12), { size: 12, color: C.data, align: "center", base: "middle" });
      // right: the score as a function of the offset
      const R = narrow ? box(-12, 12, -1.3, 1.3, 40, side + 62, W - 52, H - side - 96) : box(-12, 12, -1.3, 1.3, Bq.left + side + 50, 20, W - (Bq.left + side + 64), H - 54);
      axes(k, R, { xs: [-10, -5, 0, 5, 10], ys: [-1, 0, 1], xl: "offset m − n →", yl: "score qᵀRₘᵀRₙk" });
      const f = off => { const a = rot(q, off * S.th); return a[0] * kv[0] + a[1] * kv[1]; };
      curve(k, R, f, -12, 12, alpha(C.ink, 0.5), 1.5, { n: 300 });
      dot(k, R.X(m - n), R.Y(dotv), 6, C.accent, C.panel, 2.5);
      out.innerHTML = `positions m = <b>${m}</b>, n = <b>${n}</b> · score = <b>${fmt(dotv, 4)}</b> · shift both positions and the score doesn't move: it depends only on m − n = <b>${m - n}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Transformer playground: count parameters, compute and memory ----------
  L.register("transformer-count", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { layers: 12, ld: Math.log2(768), lv: Math.log2(50257), lt: Math.log2(1024), tween: null };
    const show = knobs(root, S, 1), oD = root.querySelector("[data-out=dv]"), oV = root.querySelector("[data-out=vv]"), oT = root.querySelector("[data-out=tv]");
    const PRESETS = { gpt2: [12, 768, 50257, 1024], gpt2xl: [48, 1600, 50257, 1024], gpt3: [96, 12288, 50257, 2048], llama7: [32, 4096, 32000, 4096] };
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => { const [l, d, v, t] = PRESETS[b.dataset.preset]; tweenTo(S, { layers: l, ld: Math.log2(d), lv: Math.log2(v), lt: Math.log2(t) }); }));
    function draw() {
      const Lh = Math.round(S.layers), d = Math.round(2 ** S.ld / 64) * 64 || 64, V = Math.round(2 ** S.lv), T = Math.round(2 ** S.lt);
      if (oD) oD.textContent = String(d); if (oV) oV.textContent = human(V); if (oT) oT.textContent = human(T);
      const attnP = 4 * d * d * Lh, mlpP = 8 * d * d * Lh, embP = V * d, posP = T * d, N = attnP + mlpP + embP;
      const flopTok = 6 * (attnP + mlpP) + 6 * 2 * Lh * T * d / 2;       // weights + attention scores (average context T/2), training
      const kv = 2 * Lh * d * T * 2;                                       // bytes, fp16 keys and values for one full-length sequence
      const D = 20 * N, Ctrain = 6 * N * D;
      const { k, W, H } = fit(cv, cv.clientWidth < 600 ? 0.9 : 0.36);
      const B = box(0, 1, 0, 1, 16, 30, W - 32, 40);
      const parts = [["attention 4d² per layer", attnP, C.data], ["MLP 8d² per layer", mlpP, C.accent], ["embedding V·d", embP, css("--event-both") || C.class1]];
      let x = 0;
      label(k, `parameters: ${human(N)} (weights in fp16: ${human(2 * N)}B)`, B.left, 14, { size: 13, color: C.ink, base: "middle" });
      parts.forEach(([nm, v, c]) => { const w = v / N * B.width; k.fillStyle = c; k.fillRect(B.left + x, B.top, Math.max(1, w - 2), B.height); if (w > 90) label(k, `${fmt(100 * v / N, 0)}%`, B.left + x + 6, B.top + B.height / 2, { size: 12, color: C.panel, base: "middle" }); x += w; });
      parts.forEach(([nm, v, c], i) => { dot(k, B.left + 6 + i * Math.min(260, B.width / 3), B.top + B.height + 18, 5, c); label(k, `${nm}: ${human(v)}`, B.left + 16 + i * Math.min(260, B.width / 3), B.top + B.height + 18, { size: 11.5, base: "middle" }); });
      const rows = [
        ["training FLOPs per token ≈ 6N (+ attention)", `${human(flopTok)}FLOP`],
        ["attention share of those FLOPs at this context", `${fmt(100 * (6 * Lh * T * d) / flopTok, 1)}%`],
        ["KV cache for one sequence of T tokens (fp16)", `${human(kv)}B`],
        ["compute-optimal training tokens D ≈ 20N", human(D)],
        ["training compute C ≈ 6ND", `${sci(Ctrain)} FLOP`],
      ];
      rows.forEach(([a, b], i) => { const y = B.top + B.height + 46 + 21 * i; label(k, a, B.left, y, { size: 12.5, base: "middle" }); label(k, b, B.left + B.width, y, { size: 13, base: "middle", align: "right", color: C.ink }); });
      out.innerHTML = `L = <b>${Lh}</b>, d = <b>${d}</b>, V = <b>${human(V)}</b>, context T = <b>${human(T)}</b> · 12Ld² = <b>${human(12 * Lh * d * d)}</b> in the blocks${posP && T > 0 ? ` (learned positions would add ${human(posP)})` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
