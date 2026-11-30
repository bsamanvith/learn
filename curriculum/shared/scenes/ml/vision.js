// Tour and playground figures for convolutional networks, residual networks, vision transformers and CLIP,
// image classification and object detection. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  const pal = () => [C.data, C.accent, C.class1 || C.good || C.ink];
  // Diverging colour for a value in [-1, 1]: teal for negative, orange for positive, panel for zero.
  function div(v) { const a = clamp(Math.abs(v), 0, 1); return alpha(v < 0 ? C.data : C.accent, 0.08 + 0.92 * a); }
  function seq(v) { return alpha(C.ink, 0.04 + 0.9 * clamp(v, 0, 1)); }
  function pointer(cv, { down = () => {}, move = () => {}, up = () => {}, hover = null }) {
    cv.style.touchAction = "none";
    let on = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { on = true; cv.setPointerCapture(e.pointerId); e.preventDefault(); down(...at(e)); });
    cv.addEventListener("pointermove", e => { if (on) move(...at(e)); else if (hover) cv.style.cursor = hover(...at(e)) || "default"; });
    const stop = () => { if (on) { on = false; up(); } };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", stop);
  }
  function grid(k, M, x, y, cell, color, { stroke = true } = {}) {
    for (let i = 0; i < M.length; i++) for (let j = 0; j < M[0].length; j++) { k.fillStyle = color(M[i][j], i, j); k.fillRect(x + j * cell, y + i * cell, cell, cell); }
    if (stroke) { k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 1; k.strokeRect(x, y, M[0].length * cell, M.length * cell); }
  }

  // ======================================================================================
  // Convolutional networks
  // ======================================================================================

  // Tour: the receptive field of one top unit, traced down a 1-D stack of convolutions. Inputs are
  // shaded by the number of paths that reach them, which is the effective receptive field when all
  // weights are equal.
  L.register("rf-stack", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { layers: 3, mode: "plain", pick: null };
    knobs(root, S, 0);
    wire(root, S, {}, () => { S.pick = null; });
    const N = 48;
    function spec(mode, l) {           // kernel, stride, dilation of layer l (1-based)
      if (mode === "plain") return { k: 3, s: 1, d: 1, name: "3-tap conv" };
      if (mode === "wide") return { k: 5, s: 1, d: 1, name: "5-tap conv" };
      if (mode === "stride") return { k: 3, s: 2, d: 1, name: "3-tap conv, stride 2" };
      if (mode === "dilate") return { k: 3, s: 1, d: 2 ** (l - 1), name: `3-tap conv, dilation ${2 ** (l - 1)}` };
      return l % 2 ? { k: 3, s: 1, d: 1, name: "3-tap conv" } : { k: 2, s: 2, d: 1, name: "2-wide pool, stride 2", pool: true };
    }
    let hitTop = null;
    pointer(cv, { down: x => { if (hitTop) { const j = hitTop(x); if (j !== null) S.pick = j; } }, move: x => { if (hitTop) { const j = hitTop(x); if (j !== null) S.pick = j; } } });
    function draw() {
      const nL = Math.round(S.layers), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42);
      // positions of each layer's units in input coordinates
      const pos = [Array.from({ length: N }, (_, i) => i)], specs = [null];
      for (let l = 1; l <= nL; l++) {
        const sp = spec(S.mode, l), prev = pos[l - 1], n = Math.ceil(prev.length / sp.s), p = [];
        for (let j = 0; j < n; j++) {
          const c0 = Math.min(sp.s * j, prev.length - 1); p.push(sp.pool ? (prev[c0] + prev[Math.min(c0 + 1, prev.length - 1)]) / 2 : prev[c0]);
        }
        pos.push(p); specs.push(sp);
      }
      const top = pos[nL]; if (S.pick === null || S.pick >= top.length) S.pick = Math.floor((top.length - 1) / 2);
      // count paths from the picked top unit down to every unit
      const cnt = pos.map(p => p.map(() => 0)); cnt[nL][S.pick] = 1;
      const used = [];
      for (let l = nL; l >= 1; l--) {
        const sp = specs[l];
        cnt[l].forEach((c, j) => { if (!c) return; for (let u = 0; u < sp.k; u++) { const off = sp.pool ? u : sp.d * (u - (sp.k - 1) / 2), i = sp.s * j + off; if (i >= 0 && i < pos[l - 1].length) { cnt[l - 1][i] += c; used.push([l, j, i]); } } });
      }
      const padL = 14, padR = 14, top0 = 18, bottom = H - (nr ? 56 : 46), rowH = (bottom - top0) / Math.max(nL, 1);
      const X = x => padL + (x + 0.5) / N * (W - padL - padR), Y = l => bottom - l * rowH, cell = (W - padL - padR) / N;
      hitTop = x => { let b = null, bd = Infinity; top.forEach((p, j) => { const d = Math.abs(X(p) - x); if (d < bd) { bd = d; b = j; } }); return bd < Math.max(12, cell * (N / top.length) / 2 + 2) ? b : null; };
      // edges actually used
      k.lineWidth = 1;
      used.forEach(([l, j, i]) => { k.strokeStyle = alpha(C.accent, 0.35); k.beginPath(); k.moveTo(X(pos[l][j]), Y(l) + 5); k.lineTo(X(pos[l - 1][i]), Y(l - 1) - 5); k.stroke(); });
      // units
      for (let l = 0; l <= nL; l++) {
        const mx = Math.max(...cnt[l]) || 1;
        pos[l].forEach((p, j) => {
          const c = cnt[l][j], r = l === 0 ? Math.min(cell * 0.42, 6) : Math.min(5.5, Math.max(3, cell * 0.4));
          if (l === 0) { k.fillStyle = c ? alpha(C.accent, 0.18 + 0.82 * c / mx) : alpha(C.ink, 0.06); k.fillRect(X(p) - cell / 2 + 0.5, Y(0) - 7, cell - 1, 14); }
          else dot(k, X(p), Y(l), r, c ? (l === nL && j === S.pick ? C.accent : alpha(C.accent, 0.35 + 0.65 * c / mx)) : C.panel, c ? C.accent : alpha(C.ink, 0.35), 1.2);
        });
        label(k, l === 0 ? "input" : nr ? `L${l}` : `layer ${l}`, 2, Y(l) - (l === 0 ? 12 : 9), { size: 10.5 });
      }
      const covered = cnt[0].map((c, i) => c ? i : -1).filter(i => i >= 0), r = covered.length ? covered[covered.length - 1] - covered[0] + 1 : 0;
      let formula = 1, prod = 1; for (let l = 1; l <= nL; l++) { const sp = specs[l]; formula += (sp.d * (sp.k - 1)) * prod; prod *= sp.s; }
      const total = cnt[0].reduce((s, v) => s + v, 0), centre = covered.length ? cnt[0].slice(covered[0], covered[0] + r) : [];
      const mid = centre.length ? Math.max(...centre) : 0, edge = centre.length ? centre[0] : 0;
      label(k, "shade = number of paths from the orange unit", W - padR, H - 8, { size: 10.5, align: "right" });
      out.innerHTML = `${nL} layer${nL > 1 ? "s" : ""} of ${S.mode === "pool" ? "conv and pool, alternating" : specs[1].name.replace(/dilation \d+/, "dilation 1, 2, 4, …")} · receptive field <b>${r}</b> inputs (formula 1 + Σ d(k−1)·∏ earlier strides = ${formula}${formula > N ? ", clipped by the edge" : ""}) · ${total} paths reach the input; the busiest input gets ${mid}, the edge ${edge}${S.mode === "dilate" ? " · dilation grows the field exponentially with no extra weights, though some inputs are reached by several paths" : mid > edge * 3 ? " · influence is concentrated in the centre: the effective field is smaller than the formula" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: design a 3x3 filter, apply it to an image, then ReLU and max pool.
  L.register("filter-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { img: "shapes", pad: "valid", stride: 1, relu: 0, pool: 0, kern: "vertical" };
    const PRE = {
      vertical: [[1, 0, -1], [2, 0, -2], [1, 0, -1]], horizontal: [[1, 2, 1], [0, 0, 0], [-1, -2, -1]],
      diagonal: [[0, 1, 2], [-1, 0, 1], [-2, -1, 0]], blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      sharpen: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], laplace: [[0, 1, 0], [1, -4, 1], [0, 1, 0]],
    };
    let K = PRE.vertical.map(r => r.slice());
    wire(root, S, { shift: () => { shift = (shift + 3) % 9; } }, key => { if (key === "kern") K = PRE[S.kern].map(r => r.slice()); });
    let shift = 0, kb = null;
    const n = 20;
    function image() {
      const M = Array.from({ length: n }, () => Array(n).fill(0)), set = (i, j, v = 1) => { i -= 0; j -= shift; if (i >= 0 && j >= 0 && i < n && j < n) M[i][j] = v; };
      if (S.img === "shapes") {
        for (let i = 3; i < 9; i++) for (let j = 3; j < 9; j++) set(i, j + 0);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(i - 13.5, j - 6.5); if (d < 4) set(i, j + 0); }
        for (let t = 0; t < 7; t++) { set(4 + t, 12 + t); set(4 + t, 13 + t); }
      } else if (S.img === "letter") {
        for (let i = 3; i < 17; i++) { set(i, 5 + 0); set(i, 6); set(i, 12); set(i, 13); }
        for (let j = 5; j < 14; j++) { set(9, j); set(10, j); }
      } else if (S.img === "stripes") {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (((j + shift) >> 1) % 2 === 0 && i < 10) M[i][j] = 1; else if (i >= 10 && ((i >> 1) % 2 === 0)) M[i][j] = 1;
      } else {
        const r = rng(5); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M[i][j] = r() < 0.12 ? 1 : 0;
        for (let i = 4; i < 16; i++) set(i, 9), set(i, 10);
      }
      return M;
    }
    function conv(M) {
      const p = S.pad === "same" ? 1 : 0, s = S.stride, Ho = Math.floor((n + 2 * p - 3) / s) + 1, Y = [];
      for (let i = 0; i < Ho; i++) { const row = []; for (let j = 0; j < Ho; j++) { let t = 0; for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) { const a = i * s + u - p, b = j * s + v - p; if (a >= 0 && b >= 0 && a < n && b < n) t += K[u][v] * M[a][b]; } row.push(t); } Y.push(row); }
      return Y;
    }
    pointer(cv, { down: (x, y) => { if (!kb) return; const j = Math.floor((x - kb.x) / kb.c), i = Math.floor((y - kb.y) / kb.c); if (i >= 0 && j >= 0 && i < 3 && j < 3) { const order = [-2, -1, 0, 1, 2]; K[i][j] = order[(order.indexOf(clamp(Math.round(K[i][j]), -2, 2)) + 1) % 5]; S.kern = ""; root.querySelectorAll('[data-opt="kern"] button').forEach(b => b.setAttribute("aria-pressed", "false")); } } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.25 : 0.4), M = image();
      let Y = conv(M); const raw = Y.map(r => r.slice());
      if (S.relu) Y = Y.map(r => r.map(v => Math.max(0, v)));
      let P = Y; if (S.pool) { const m = Math.floor(Y.length / 2); P = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => Math.max(Y[2 * i][2 * j], Y[2 * i][2 * j + 1], Y[2 * i + 1][2 * j], Y[2 * i + 1][2 * j + 1]))); }
      const scale = Math.max(1e-9, ...raw.flat().map(Math.abs));
      // layout: input | kernel | output (| pooled)
      const blocks = S.pool ? 4 : 3;
      let cellIn, cellOut, x0, y0, kx, ky, ox, oy, px, py, kc;
      if (!nr) {
        const g = 30, avail = W - 2 * g * (blocks - 1) / 2 - 20; cellIn = Math.min((H - 40) / n, avail * 0.36 / n); kc = Math.min(30, cellIn * 2.2);
        cellOut = Math.min((H - 40) / Y.length, (W - 20 - n * cellIn - 3 * kc - g * (blocks - 1)) / (S.pool ? Y.length + P.length * 2 : Y.length));
        x0 = 10; y0 = 22; kx = x0 + n * cellIn + g; ky = y0 + (n * cellIn - 3 * kc) / 2; ox = kx + 3 * kc + g; oy = y0; px = ox + Y.length * cellOut + g; py = y0;
      } else {
        cellIn = Math.min((W - 20) * 0.62 / n, H * 0.42 / n); kc = Math.min(30, (W - 30 - n * cellIn) / 3);
        x0 = 10; y0 = 22; kx = x0 + n * cellIn + 14; ky = y0 + (n * cellIn - 3 * kc) / 2;
        const rowY = y0 + n * cellIn + 34, half = (W - 30) / (S.pool ? 2 : 1);
        cellOut = Math.min(half / Y.length, (H - rowY - 10) / Y.length); ox = 10; oy = rowY; px = ox + Y.length * cellOut + 14; py = rowY;
      }
      grid(k, M, x0, y0, cellIn, v => v ? C.ink : alpha(C.ink, 0.05));
      label(k, `input ${n}×${n}`, x0, y0 - 7, { size: 11 });
      const km = Math.max(1, ...K.flat().map(Math.abs));
      grid(k, K, kx, ky, kc, v => div(v / km));
      K.forEach((r, i) => r.forEach((v, j) => label(k, String(v), kx + (j + 0.5) * kc, ky + (i + 0.5) * kc + 0.5, { align: "center", base: "middle", size: 11, color: C.ink })));
      label(k, "kernel (tap)", kx, ky - 7, { size: 11 });
      kb = { x: kx, y: ky, c: kc };
      grid(k, Y, ox, oy, cellOut, v => div(v / scale));
      label(k, `${S.relu ? "ReLU(conv)" : "conv"} ${Y.length}×${Y.length}`, ox, oy - 7, { size: 11 });
      if (S.pool) { grid(k, P, px, py, cellOut * 2, v => div(v / scale)); label(k, `max pool ${P.length}×${P.length}`, px, py - 7, { size: 11 }); }
      const p = S.pad === "same" ? 1 : 0, sum = K.flat().reduce((a, b) => a + b, 0);
      out.innerHTML = `output size ⌊(${n} + 2·${p} − 3)/${S.stride}⌋ + 1 = <b>${Y.length}</b>${S.pool ? `, pooled to ${P.length}` : ""} · kernel weights sum to ${sum}${sum === 0 ? ": flat regions give 0, only changes respond (an edge or texture detector)" : sum > 0 ? ": flat regions pass through (a smoothing or sharpening filter)" : ""} · orange = positive, teal = negative${S.relu ? " · ReLU keeps one sign only, so a second filter is needed for the opposite edge" : ""} · press <i>Shift</i> and the output moves with the image`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Residual networks
  // ======================================================================================

  // Tour: the unrolled view. A residual stack of L blocks is a sum over 2^L paths; a path through m
  // blocks is scaled by about rho^m, so the gradient is a binomial mixture over path lengths.
  L.register("res-paths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { L: 54, rho: 0.25 }; knobs(root, S, 2); const oL = root.querySelector("[data-out=L]");
    const lgam = x => { // log Gamma via Lanczos
      const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
      if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgam(1 - x);
      x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
      return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
    };
    const lchoose = (n, m) => lgam(n + 1) - lgam(m + 1) - lgam(n - m + 1);
    function draw() {
      const n = Math.round(S.L), rho = S.rho; if (oL) oL.textContent = String(n);
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.5, wide: 0.4, narrow: 1.2 }), k = P.k;
      const cntLog = [], gLog = [];
      for (let m = 0; m <= n; m++) { cntLog.push(lchoose(n, m)); gLog.push(lchoose(n, m) + (rho > 0 ? m * Math.log(rho) : (m ? -Infinity : 0))); }
      const mx1 = Math.max(...cntLog), mx2 = Math.max(...gLog.filter(isFinite));
      const cnt = cntLog.map(v => Math.exp(v - mx1)), g = gLog.map(v => Math.exp(v - mx2)), gs = g.reduce((a, b) => a + b, 0), gn = g.map(v => v / gs);
      const A = boxIn(P.a, 0, n, 0, 1.08, 30, 24, 10, 36), B = boxIn(P.b, 0, n, 0, Math.max(...gn) * 1.12, 30, 24, 10, 36);
      const ticks = [0, Math.round(n / 4), Math.round(n / 2), Math.round(3 * n / 4), n];
      axes(k, A, { xs: ticks, ys: [], xl: "path length m (blocks used)" }); axes(k, B, { xs: ticks, ys: [], xl: "path length m" });
      const bw = Math.max(1, A.width / (n + 1) - 1);
      cnt.forEach((v, m) => { k.fillStyle = alpha(C.data, 0.75); k.fillRect(A.X(m) - bw / 2, A.Y(v), bw, A.Y(0) - A.Y(v)); });
      gn.forEach((v, m) => { k.fillStyle = alpha(C.accent, 0.85); k.fillRect(B.X(m) - bw / 2, B.Y(v), bw, B.Y(0) - B.Y(v)); });
      label(k, `how many of the 2^${n} paths have length m`, A.left + 2, A.top - 8, { size: 11 });
      label(k, `share of the gradient carried by length m`, B.left + 2, B.top - 8, { size: 11 });
      let mean = 0; gn.forEach((v, m) => { mean += m * v; });
      let c90 = 0, acc = 0; for (let m = 0; m <= n; m++) { acc += gn[m]; if (acc >= 0.9) { c90 = m; break; } }
      const plain = n * Math.log10(Math.max(rho, 1e-12)), res = n * Math.log10(1 + rho);
      out.innerHTML = `${n} blocks, each branch scales the gradient by about ρ = ${fmt(rho, 2)} · typical path uses <b>${fmt(n / 2, 0)}</b> blocks, but the gradient comes from paths of mean length <b>${fmt(mean, 1)}</b> (90% from length ≤ ${c90}) · total gradient ∝ (1 + ρ)^L = 10^${fmt(res, 1)}, while a plain net's only path gives ρ^L = 10^${fmt(plain, 1)}${rho < 1 ? ": the plain gradient vanishes, the residual one is carried by short paths" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Small dense linear algebra for the Jacobian-product lab.
  const matmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, q) => s + v * B[q][j], 0)));
  function symEig(M) {                 // cyclic Jacobi on a small symmetric matrix; returns eigenvalues
    const n = M.length, A = M.map(r => r.slice());
    for (let sweep = 0; sweep < 40; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < n; r++) { const a = A[r][p], b = A[r][q]; A[r][p] = c * a - s * b; A[r][q] = s * a + c * b; }
        for (let r = 0; r < n; r++) { const a = A[p][r], b = A[q][r]; A[p][r] = c * a - s * b; A[q][r] = s * a + c * b; }
      }
    }
    return A.map((r, i) => r[i]);
  }
  function svals(M) { const T = M[0].map((_, j) => M.map(r => r[j])); return symEig(matmul(T, M)).map(v => Math.sqrt(Math.max(v, 0))).sort((a, b) => b - a); }

  // Playground: singular values of a product of Jacobians, plain versus residual.
  L.register("jac-product-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { depth: 60, sigma: 1, scaled: 1, seed: 1 }; knobs(root, S, 2); const oD = root.querySelector("[data-out=depth]");
    wire(root, S, { regen: () => { S.seed++; key = ""; } }, () => { key = ""; });
    const n = 8; let key = "", res = null;
    function compute() {
      const D = Math.round(S.depth), kk = `${D}|${S.sigma}|${S.scaled}|${S.seed}`; if (kk === key) return res; key = kk;
      const r = rng(7 + S.seed * 31), I = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
      // The plain product's singular values spread over hundreds of decades, beyond double precision, so it is
      // tracked in log space by repeated QR (the standard way to compute Lyapunov exponents): push an orthonormal
      // frame through each layer, re-orthonormalise, and add up the logs of R's diagonal. The residual product
      // stays well conditioned, so its singular values are computed exactly.
      let Q = I.map(x => x.slice()), Pr = I.map(x => x.slice()); const acc = new Array(n).fill(0), hist = [];
      const branch = S.scaled ? S.sigma / Math.sqrt(D) : S.sigma * 0.3;
      for (let l = 1; l <= D; l++) {
        const G = Array.from({ length: n }, () => Array.from({ length: n }, () => gauss(r) / Math.sqrt(n)));
        // plain layer: a random Gaussian Jacobian with gain sigma (He-style: E|Jx|² = σ²|x|²)
        const A = matmul(G.map(row => row.map(v => v * S.sigma)), Q);
        for (let j = 0; j < n; j++) {          // modified Gram-Schmidt on the columns of A, twice for stability
          for (let pass = 0; pass < 2; pass++) for (let i = 0; i < j; i++) { let d = 0; for (let q = 0; q < n; q++) d += A[q][i] * A[q][j]; for (let q = 0; q < n; q++) A[q][j] -= d * A[q][i]; }
          let nn = 0; for (let q = 0; q < n; q++) nn += A[q][j] * A[q][j]; nn = Math.sqrt(nn) || 1e-300;
          acc[j] += Math.log10(nn); for (let q = 0; q < n; q++) A[q][j] /= nn;
        }
        Q = A;
        Pr = matmul(I.map((row, i) => row.map((v, j) => v + branch * G[i][j])), Pr);
        const sr = svals(Pr); hist.push({ l, lpmax: Math.max(...acc), lpmin: Math.min(...acc), rmax: sr[0], rmin: sr[n - 1] });
      }
      return (res = { D, hist, branch });
    }
    function draw() {
      const R = compute(), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42); if (oD) oD.textContent = String(R.D);
      const all = R.hist.flatMap(h => [h.lpmax, h.lpmin, Math.log10(h.rmax), Math.log10(h.rmin)]).filter(isFinite);
      const lo = Math.floor(Math.min(...all, -1)), hi = Math.ceil(Math.max(...all, 1)), step = Math.max(1, Math.ceil((hi - lo) / (nr ? 5 : 7)));
      const B = box(0, R.D, lo, hi, 52, 46, W - 68, H - 92), ys = []; for (let v = 0; v >= lo; v -= step) ys.unshift(v); for (let v = step; v <= hi; v += step) ys.push(v);
      axes(k, B, { xs: [0, Math.round(R.D / 2), R.D], ys, fy: v => v === 0 ? "1" : `10^${v}`, xl: "depth", grid: true });
      const band = (f1, f2, col) => { k.fillStyle = alpha(col, 0.18); k.beginPath(); R.hist.forEach((h, i) => { const x = B.X(h.l), y = B.Y(f1(h)); i ? k.lineTo(x, y) : k.moveTo(x, y); }); for (let i = R.hist.length - 1; i >= 0; i--) { const h = R.hist[i]; k.lineTo(B.X(h.l), B.Y(f2(h))); } k.closePath(); k.fill(); };
      band(h => h.lpmax, h => h.lpmin, C.data); band(h => Math.log10(h.rmax), h => Math.log10(h.rmin), C.accent);
      path(k, B, R.hist.map(h => [h.l, h.lpmax]), C.data, 1.6); path(k, B, R.hist.map(h => [h.l, h.lpmin]), C.data, 1.6, [4, 3]);
      path(k, B, R.hist.map(h => [h.l, Math.log10(h.rmax)]), C.accent, 1.8); path(k, B, R.hist.map(h => [h.l, Math.log10(h.rmin)]), C.accent, 1.8, [4, 3]);
      label(k, nr ? "solid: largest σ, dashed: smallest σ" : "largest (solid) and smallest (dashed) singular value of the product", 8, 14, { size: 11 });
      label(k, "plain ∏ Jᵢ", 8, 32, { color: C.data, size: 11.5 }); label(k, "residual ∏ (I + Jᵢ)", 100, 32, { color: C.accent, size: 11.5 });
      const h = R.hist[R.hist.length - 1], condP = h.lpmax - h.lpmin, condR = Math.log10(h.rmax / h.rmin);
      out.innerHTML = `width 8, depth ${R.D} · plain: largest/smallest singular value 10^${fmt(h.lpmax, 1)} / 10^${fmt(h.lpmin, 1)}, condition number <b>10^${fmt(condP, 1)}</b> · residual (branch scale ${fmt(R.branch, 3)}): ${fmt(h.rmax, 2)} / ${fmt(h.rmin, 2)}, condition number <b>${fmt(10 ** condR, 1)}</b>${S.scaled ? " · with branches scaled by 1/√depth the residual product stays well conditioned at any depth" : ""} · the plain values come from repeated QR, as Lyapunov exponents are computed`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Vision transformers and CLIP
  // ======================================================================================

  // A small procedural picture, drawn into a 224x224 offscreen canvas and reused by several scenes.
  function picture(which = "boat") {
    const c = document.createElement("canvas"); c.width = c.height = 224; const k = c.getContext("2d");
    if (which === "boat") {
      const sky = k.createLinearGradient(0, 0, 0, 140); sky.addColorStop(0, "#7db7e8"); sky.addColorStop(1, "#d8ecf8"); k.fillStyle = sky; k.fillRect(0, 0, 224, 140);
      k.fillStyle = "#f4c542"; k.beginPath(); k.arc(178, 44, 20, 0, 7); k.fill();
      k.fillStyle = "#2f6d9e"; k.fillRect(0, 140, 224, 84);
      k.strokeStyle = "#7fb0d6"; k.lineWidth = 2; for (let y = 152; y < 224; y += 14) { k.beginPath(); for (let x = 0; x <= 224; x += 8) k.lineTo(x, y + 3 * Math.sin(x / 9 + y)); k.stroke(); }
      k.fillStyle = "#8a4b2a"; k.beginPath(); k.moveTo(46, 132); k.lineTo(156, 132); k.lineTo(140, 154); k.lineTo(62, 154); k.closePath(); k.fill();
      k.fillStyle = "#5b3a24"; k.fillRect(98, 52, 5, 80);
      k.fillStyle = "#fafafa"; k.beginPath(); k.moveTo(104, 56); k.lineTo(150, 124); k.lineTo(104, 124); k.closePath(); k.fill();
      k.fillStyle = "#e05a3a"; k.beginPath(); k.moveTo(96, 62); k.lineTo(60, 124); k.lineTo(96, 124); k.closePath(); k.fill();
    } else {
      k.fillStyle = "#cfe6c6"; k.fillRect(0, 0, 224, 224);
      k.fillStyle = "#6aa84f"; k.fillRect(0, 160, 224, 64);
      k.fillStyle = "#e8d8b0"; k.fillRect(52, 92, 120, 72);
      k.fillStyle = "#b03a2e"; k.beginPath(); k.moveTo(40, 96); k.lineTo(112, 40); k.lineTo(184, 96); k.closePath(); k.fill();
      k.fillStyle = "#6b4226"; k.fillRect(100, 122, 26, 42);
      k.fillStyle = "#7db7e8"; k.fillRect(66, 108, 22, 20); k.fillRect(140, 108, 22, 20);
      k.fillStyle = "#555"; k.fillRect(148, 52, 12, 26);
    }
    return c;
  }

  // Tour: cut the image into P x P patches and count the tokens and the attention cost.
  L.register("patchify", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { P: 16, pick: 0 }; wire(root, S);
    const img = picture("boat"); let geo = null;
    pointer(cv, { down: (x, y) => { if (!geo) return; const { ix, iy, s } = geo, P = S.P, j = Math.floor((x - ix) / s / P), i = Math.floor((y - iy) / s / P), n = 224 / P; if (i >= 0 && j >= 0 && i < n && j < n) S.pick = i * n + j; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.5 : 0.44), P = S.P, n = 224 / P, N = n * n;
      if (S.pick >= N) S.pick = 0;
      const side = nr ? Math.min(W - 20, H * 0.52) : Math.min(H - 30, W * 0.42), s = side / 224, ix = 10, iy = 20;
      geo = { ix, iy, s };
      k.imageSmoothingEnabled = true; k.drawImage(img, ix, iy, side, side);
      k.strokeStyle = "rgba(255,255,255,0.85)"; k.lineWidth = 1;
      for (let t = 0; t <= n; t++) { k.beginPath(); k.moveTo(ix + t * P * s, iy); k.lineTo(ix + t * P * s, iy + side); k.stroke(); k.beginPath(); k.moveTo(ix, iy + t * P * s); k.lineTo(ix + side, iy + t * P * s); k.stroke(); }
      const pi = Math.floor(S.pick / n), pj = S.pick % n;
      k.strokeStyle = C.accent; k.lineWidth = 3; k.strokeRect(ix + pj * P * s, iy + pi * P * s, P * s, P * s);
      label(k, `224×224 image, ${n}×${n} patches of ${P}×${P}`, ix, iy - 7, { size: 11 });
      // the token sequence: the first patches laid out in a row, then the picked one flattened
      const sx = nr ? 10 : ix + side + 28, sy = nr ? iy + side + 34 : iy, sw = W - sx - 10;
      label(k, `the sequence: ${N} tokens (+1 class token)`, sx, sy - 7, { size: 11 });
      const show = Math.min(N, nr ? 12 : 16), tw = Math.min(34, (sw - (show - 1) * 4 - 40) / show);
      for (let t = 0; t < show; t++) {
        const a = Math.floor(t / n), b = t % n, x = sx + t * (tw + 4);
        k.drawImage(img, b * P, a * P, P, P, x, sy, tw, tw);
        if (t === S.pick) { k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(x, sy, tw, tw); }
      }
      if (N > show) label(k, "…", sx + show * (tw + 4) + 4, sy + tw / 2, { base: "middle", size: 14, color: C.ink });
      // the flattened picked patch, as a long strip of P*P*3 numbers (shown as colours, downsampled)
      const fy = sy + tw + 30; label(k, nr ? `token ${S.pick + 1}: ${P * P * 3} numbers → E → d = 768` : `token ${S.pick + 1} flattened: ${P}·${P}·3 = ${P * P * 3} numbers → E → d = 768`, sx, fy - 7, { size: 11 });
      const tmp = document.createElement("canvas"); tmp.width = P; tmp.height = P; const tk = tmp.getContext("2d"); tk.drawImage(img, pj * P, pi * P, P, P, 0, 0, P, P);
      const data = tk.getImageData(0, 0, P, P).data, cells = Math.min(P * P, 96), cw = sw / cells;
      for (let c = 0; c < cells; c++) { const idx = Math.floor(c * P * P / cells) * 4; k.fillStyle = `rgb(${data[idx]},${data[idx + 1]},${data[idx + 2]})`; k.fillRect(sx + c * cw, fy, Math.ceil(cw), 16); }
      // cost bars: attention N^2 vs MLP N
      const d = 768, attn = N * N * d * 2, proj = N * d * d * 12, by = fy + 44, bw = sw;
      const mx = Math.max(attn, proj, 197 * 197 * d * 2, 197 * d * d * 12);
      label(k, "FLOPs per layer, d = 768", sx, by - 7, { size: 11 });
      [["attention scores N²d", attn, C.accent], ["projections and MLP Nd²", proj, C.data]].forEach(([nm, v, col], r) => { const y = by + r * 24; k.fillStyle = alpha(col, 0.8); k.fillRect(sx, y, Math.max(2, bw * Math.min(1, v / (4 * mx)) ), 16); label(k, `${nm}: ${fmt(v / 1e9, 2)} GFLOP`, sx + 4, y + 12, { size: 10.5, color: C.ink }); });
      out.innerHTML = `patch ${P} → <b>N = (224/${P})² = ${N}</b> tokens · attention matrix ${N}² = ${N * N >= 1e6 ? fmt(N * N / 1e6, 1) + " million" : (N * N).toLocaleString()} entries per head · halving the patch size multiplies N by 4 and the attention cost by 16${P <= 8 ? " · at this size attention dominates: why ViTs use big patches, or local windows (Swin)" : ""} · tap a patch to pick it`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Embeddings on the unit circle for N pairs; returns the InfoNCE loss both ways.
  function infonce(u, v, tau) {
    const N = u.length, s = u.map(a => v.map(b => (a[0] * b[0] + a[1] * b[1]) / tau));
    let li = 0, lt = 0;
    for (let i = 0; i < N; i++) { const m = Math.max(...s[i]); li += -(s[i][i] - m - Math.log(s[i].reduce((t, x) => t + Math.exp(x - m), 0))); }
    for (let j = 0; j < N; j++) { const col = s.map(r => r[j]), m = Math.max(...col); lt += -(s[j][j] - m - Math.log(col.reduce((t, x) => t + Math.exp(x - m), 0))); }
    return { s, loss: (li + lt) / (2 * N), li: li / N, lt: lt / N };
  }
  function pairs(N, spread, seed) {
    const r = rng(seed), u = [], v = [];
    for (let i = 0; i < N; i++) { const a = 2 * Math.PI * (i + 0.3 * r()) / N, b = a + spread * gauss(r); u.push([Math.cos(a), Math.sin(a)]); v.push([Math.cos(b), Math.sin(b)]); }
    return { u, v };
  }

  // Tour: the similarity matrix of a batch, its row softmax, and the loss, as temperature and training change.
  L.register("clip-matrix", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { tau: 0.3, train: 0.6 }; knobs(root, S, 2);
    const N = 8;
    function draw() {
      const spread = 1.6 * (1 - S.train) + 0.05, { u, v } = pairs(N, spread, 3), R = infonce(u, v, S.tau);
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.42, wide: 0.42, narrow: 1.45 }), k = P.k;
      // left: the circle
      const cx = P.a.x + P.a.w / 2, cy = P.a.y + P.a.h / 2 + 6, rad = Math.min(P.a.w, P.a.h) / 2 - 26;
      k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, rad, 0, 7); k.stroke();
      u.forEach((a, i) => { k.strokeStyle = alpha(C.ink, 0.25); k.beginPath(); k.moveTo(cx + rad * a[0], cy - rad * a[1]); k.lineTo(cx + rad * v[i][0], cy - rad * v[i][1]); k.stroke(); });
      u.forEach((a, i) => { dot(k, cx + rad * a[0], cy - rad * a[1], 7, C.data); label(k, String(i + 1), cx + rad * a[0], cy - rad * a[1] + 0.5, { align: "center", base: "middle", size: 9.5, color: C.panel }); });
      v.forEach((b, i) => { k.fillStyle = C.accent; k.fillRect(cx + rad * b[0] - 6, cy - rad * b[1] - 6, 12, 12); label(k, String(i + 1), cx + rad * b[0], cy - rad * b[1] + 0.5, { align: "center", base: "middle", size: 9.5, color: C.panel }); });
      label(k, "images ● and captions ■ on the unit circle", P.a.x + 4, P.a.y + 12, { size: 11 });
      // right: softmax over captions for each image
      const sm = R.s.map(r => { const m = Math.max(...r), e = r.map(x => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0); return e.map(x => x / z); });
      const side = Math.min(P.b.w - 40, P.b.h - 50), cell = side / N, gx = P.b.x + 30 + (P.b.w - 40 - side) / 2, gy = P.b.y + 30;
      grid(k, sm, gx, gy, cell, v => seq(v));
      for (let i = 0; i < N; i++) { k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(gx + i * cell + 1, gy + i * cell + 1, cell - 2, cell - 2); label(k, String(i + 1), gx - 8, gy + (i + 0.5) * cell, { align: "right", base: "middle", size: 10 }); label(k, String(i + 1), gx + (i + 0.5) * cell, gy - 6, { align: "center", size: 10 }); }
      label(k, P.b.w < 420 ? "softmax over captions, row per image" : "softmaxⱼ(uᵢ·vⱼ/τ): rows images, columns captions", P.b.x + 4, P.b.y + 12, { size: 11 });
      const diag = sm.reduce((t, r, i) => t + r[i], 0) / N;
      out.innerHTML = `batch N = ${N}, τ = ${fmt(S.tau, 2)} · InfoNCE loss <b>${fmt(R.loss, 3)}</b> nats (image→text ${fmt(R.li, 2)}, text→image ${fmt(R.lt, 2)}) · mean probability on the right caption ${fmt(diag, 2)} · mutual-information bound log N − L = <b>${fmt(Math.log(N) - R.loss, 2)}</b> ≤ log 8 = 2.08${S.tau > 0.7 ? " · with τ this large even perfect alignment can't make the softmax confident" : S.tau < 0.06 ? " · τ this small: each row is decided by its single hardest negative" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: loss as a function of temperature and batch size, with the log N ceiling.
  L.register("clip-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lN: 5, spread: 0.15, ltau: -1.15, seed: 1 }; knobs(root, S, 2);
    const oN = root.querySelector("[data-out=lN]"), oT = root.querySelector("[data-out=ltau]");
    wire(root, S, { regen: () => { S.seed++; } });
    function draw() {
      const N = Math.round(2 ** S.lN), tau = 10 ** S.ltau; if (oN) oN.textContent = String(N); if (oT) oT.textContent = fmt(tau, 3);
      const { u, v } = pairs(N, S.spread, 11 + S.seed);
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.4 }), k = P.k;
      const cx = P.a.x + P.a.w / 2, cy = P.a.y + P.a.h / 2, rad = Math.min(P.a.w, P.a.h) / 2 - 18;
      k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, rad, 0, 7); k.stroke();
      u.forEach((a, i) => { k.strokeStyle = alpha(C.ink, 0.3); k.beginPath(); k.moveTo(cx + rad * a[0], cy - rad * a[1]); k.lineTo(cx + rad * v[i][0], cy - rad * v[i][1]); k.stroke(); dot(k, cx + rad * a[0], cy - rad * a[1], N > 32 ? 2.5 : 4, C.data); k.fillStyle = C.accent; const q = N > 32 ? 2.5 : 4; k.fillRect(cx + rad * v[i][0] - q, cy - rad * v[i][1] - q, 2 * q, 2 * q); });
      const B = boxIn(P.b, -2, 0, 0, Math.log(256) * 1.15, 42, 22, 12, 38);
      axes(k, B, { xs: [-2, -1.5, -1, -0.5, 0], fx: x => fmt(10 ** x, x < -1.4 ? 2 : 2), ys: [0, 1, 2, 3, 4, 5, 6], xl: "temperature τ (log scale)", yl: "nats", grid: true });
      const f = lt => infonce(u, v, 10 ** lt).loss;
      curve(k, B, f, -2, 0, C.accent, 2.2, { n: 90 });
      curve(k, B, lt => Math.log(N) - f(lt), -2, 0, C.data, 2, { n: 90 });
      curve(k, B, () => Math.log(N), -2, 0, alpha(C.ink, 0.6), 1, { dash: [4, 4] });
      const Lc = f(S.ltau); dot(k, B.X(S.ltau), B.Y(Lc), 5, C.accent, C.panel, 2); dot(k, B.X(S.ltau), B.Y(Math.log(N) - Lc), 5, C.data, C.panel, 2);
      label(k, "loss L(τ)", B.X(-1.98), B.Y(Math.min(f(-1.98), Math.log(256) * 1.1)) - 6, { color: C.accent, size: 11 });
      label(k, `log N = ${fmt(Math.log(N), 2)}`, B.left + B.width - 4, B.Y(Math.log(N)) - 5, { align: "right", size: 11 });
      label(k, "bound log N − L", B.left + B.width - 4, B.Y(Math.log(N) - f(0)) + 14, { align: "right", color: C.data, size: 11 });
      let best = -2, bl = Infinity; for (let lt = -2; lt <= 0; lt += 0.02) { const x = f(lt); if (x < bl) { bl = x; best = lt; } }
      out.innerHTML = `N = <b>${N}</b> pairs, misalignment ${fmt(S.spread, 2)} rad, τ = ${fmt(tau, 3)} · loss ${fmt(Lc, 3)}, bound on I(image; caption) ≥ <b>${fmt(Math.log(N) - Lc, 2)}</b> nats, never above log N = ${fmt(Math.log(N), 2)} · best τ for this batch ≈ ${fmt(10 ** best, 3)}${S.spread > 2 * Math.PI / N ? " · neighbours on the circle are closer than a pair's misalignment, so they act as false negatives" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Image classification
  // ======================================================================================

  // Tour: what the standard augmentations do to one picture and to its label.
  L.register("augment", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { aug: "crop", seed: 1 }; wire(root, S, { again: () => { S.seed++; } });
    const A = picture("boat"), Bp = picture("house"), tmp = document.createElement("canvas"); tmp.width = tmp.height = 224;
    function render() {
      const r = rng(17 + S.seed * 13), t = tmp.getContext("2d"); t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.clearRect(0, 0, 224, 224);
      let lab = [1, 0], note = "";
      if (S.aug === "none") { t.drawImage(A, 0, 0); note = "the original"; }
      else if (S.aug === "crop") { const sc = 0.35 + 0.65 * r(), ar = Math.exp((r() - 0.5) * 0.6), w = 224 * Math.sqrt(sc * ar), h = 224 * Math.sqrt(sc / ar), x = r() * Math.max(0, 224 - w), y = r() * Math.max(0, 224 - h); t.drawImage(A, x, y, Math.min(w, 224), Math.min(h, 224), 0, 0, 224, 224); note = `random resized crop: ${fmt(100 * sc, 0)}% of the area, aspect ${fmt(ar, 2)}, resized back to 224`; }
      else if (S.aug === "flip") { t.translate(224, 0); t.scale(-1, 1); t.drawImage(A, 0, 0); t.setTransform(1, 0, 0, 1, 0, 0); note = "horizontal flip: a boat facing left is still a boat (a vertical flip usually isn't a natural image)"; }
      else if (S.aug === "jitter") {
        t.drawImage(A, 0, 0); const d = t.getImageData(0, 0, 224, 224), p = d.data, br = 0.6 + 0.8 * r(), co = 0.6 + 0.8 * r(), sa = 0.2 + 1.4 * r(), hue = (r() - 0.5) * 0.3;
        for (let i = 0; i < p.length; i += 4) { let [R, G, Bb] = [p[i], p[i + 1], p[i + 2]].map(x => x / 255); const g = 0.299 * R + 0.587 * G + 0.114 * Bb; [R, G, Bb] = [R, G, Bb].map(x => g + sa * (x - g)); [R, G, Bb] = [R, G, Bb].map(x => 0.5 + co * (br * x - 0.5)); const R2 = R + hue, B2 = Bb - hue; p[i] = clamp(R2 * 255, 0, 255); p[i + 1] = clamp(G * 255, 0, 255); p[i + 2] = clamp(B2 * 255, 0, 255); }
        t.putImageData(d, 0, 0); note = `colour jitter: brightness ×${fmt(br, 2)}, contrast ×${fmt(co, 2)}, saturation ×${fmt(sa, 2)}, a small hue shift`;
      } else if (S.aug === "cutout") { t.drawImage(A, 0, 0); const s = 56 + 40 * r(), x = r() * (224 - s), y = r() * (224 - s); t.fillStyle = "#808080"; t.fillRect(x, y, s, s); note = "cutout / random erasing: hide a patch so the model can't rely on one part"; }
      else if (S.aug === "mixup") { const lam = 0.25 + 0.5 * r(); t.drawImage(A, 0, 0); t.globalAlpha = 1 - lam; t.drawImage(Bp, 0, 0); t.globalAlpha = 1; lab = [lam, 1 - lam]; note = `mixup: x = λ·boat + (1 − λ)·house with λ = ${fmt(lam, 2)}, and the label is mixed the same way`; }
      else if (S.aug === "cutmix") { t.drawImage(A, 0, 0); const s = 70 + 70 * r(), x = r() * (224 - s), y = r() * (224 - s); t.drawImage(Bp, x, y, s, s, x, y, s, s); const lam = 1 - s * s / 224 / 224; lab = [lam, 1 - lam]; note = `cutmix: paste a ${fmt(s, 0)}-pixel square of the house; label weights = area fractions`; }
      return { lab, note };
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.15 : 0.42), { lab, note } = render();
      const side = nr ? Math.min(W * 0.46, H * 0.4) : Math.min(H - 40, W * 0.3), y0 = 24;
      k.drawImage(A, 10, y0, side, side); label(k, "original · label boat", 10, y0 - 8, { size: 11 });
      const x1 = nr ? W - side - 10 : 10 + side + 30;
      k.drawImage(tmp, x1, y0, side, side); label(k, "what the network sees", x1, y0 - 8, { size: 11 });
      k.strokeStyle = C.line; k.strokeRect(10, y0, side, side); k.strokeRect(x1, y0, side, side);
      const lx = nr ? 10 : x1 + side + 34, ly = nr ? y0 + side + 36 : y0 + 10, lw = nr ? W - 20 : W - lx - 10;
      label(k, "target label", lx, ly - 8, { size: 11 });
      [["boat", lab[0], C.accent], ["house", lab[1], C.data]].forEach(([nm, v, col], i) => { const y = ly + i * 30; k.fillStyle = alpha(C.ink, 0.06); k.fillRect(lx, y, lw, 20); k.fillStyle = alpha(col, 0.85); k.fillRect(lx, y, lw * v, 20); label(k, `${nm} ${fmt(v, 2)}`, lx + 6, y + 14, { size: 11, color: C.ink }); });
      out.innerHTML = `${note} · press <i>Again</i> for another random draw: every epoch the network sees a new version of every image`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: a random-feature classifier trained live on two moons, with mixup or label smoothing.
  L.register("mixup-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { reg: "none", alpha: 0.4, eps: 0.1, seed: 1, noise: 0.22 }; knobs(root, S, 2);
    let st = null;
    const reset = () => { st = null; };
    wire(root, S, { restart: reset, regen: () => { S.seed++; reset(); } }, reset);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    const D = 160;
    function moons(n, r) { const X = [], y = []; for (let i = 0; i < n; i++) { const c = i % 2, t = Math.PI * r(); const x = c ? [1 - Math.cos(t), 0.5 - Math.sin(t)] : [Math.cos(t), Math.sin(t)]; X.push([x[0] - 0.5 + S.noise * gauss(r), x[1] - 0.25 + S.noise * gauss(r)]); y.push(c); } return { X, y }; }
    function init() {
      const r = rng(3 + 17 * S.seed), tr = moons(60, r), te = moons(600, r), Wf = [], bf = [];
      for (let j = 0; j < D; j++) { Wf.push([2.2 * gauss(r), 2.2 * gauss(r)]); bf.push(2 * Math.PI * r()); }
      const feat = x => Wf.map((w, j) => Math.SQRT2 * Math.cos(w[0] * x[0] + w[1] * x[1] + bf[j]) / Math.sqrt(D) * 4);
      st = { r, tr, te, feat, w: new Array(D).fill(0), b: 0, step: 0, Ftr: tr.X.map(feat), Fte: te.X.map(feat) };
    }
    const sig = z => 1 / (1 + Math.exp(-z));
    function train(iters) {
      const { tr, w } = st, n = tr.X.length, lr = 0.5;
      for (let it = 0; it < iters; it++) {
        const g = new Array(D).fill(0); let gb = 0;
        for (let i = 0; i < n; i++) {
          let f = st.Ftr[i], t = tr.y[i];
          if (S.reg === "mixup") { const j = Math.floor(st.r() * n), lam = betaSample(st.r, S.alpha); const xm = [lam * tr.X[i][0] + (1 - lam) * tr.X[j][0], lam * tr.X[i][1] + (1 - lam) * tr.X[j][1]]; f = st.feat(xm); t = lam * t + (1 - lam) * tr.y[j]; }
          else if (S.reg === "smooth") t = t * (1 - S.eps) + S.eps / 2;
          const p = sig(f.reduce((s, v, q) => s + v * w[q], st.b)), e = p - t;
          for (let q = 0; q < D; q++) g[q] += e * f[q]; gb += e;
        }
        for (let q = 0; q < D; q++) w[q] -= lr * g[q] / n; st.b -= lr * gb / n; st.step++;
      }
    }
    function betaSample(r, a) { const ga = x => { // Marsaglia-Tsang for shape x (with the x<1 boost)
        if (x < 1) return ga(1 + x) * Math.pow(r(), 1 / x);
        const d = x - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let z, v; do { z = gauss(r); v = 1 + c * z; } while (v <= 0); v = v * v * v; const u = r(); if (u < 1 - 0.0331 * z ** 4 || Math.log(u) < 0.5 * z * z + d * (1 - v + Math.log(v))) return d * v; } };
      const x = ga(a), y = ga(a); return x / (x + y); }
    function draw() {
      if (!st) init();
      if (st.step < 3000) train(6);
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.5 }), k = P.k;
      const B = boxIn(P.a, -1.8, 2.8, -1.4, 1.6, 10, 10, 10, 10), res = nr ? 6 : 5, w = st.w;
      for (let px = B.left; px < B.left + B.width; px += res) for (let py = B.top; py < B.top + B.height; py += res) {
        const x = [-1.8 + (px - B.left) / B.width * 4.6, 1.6 - (py - B.top) / B.height * 3], p = sig(st.feat(x).reduce((s, v, q) => s + v * w[q], st.b));
        k.fillStyle = alpha(p > 0.5 ? C.accent : C.data, Math.abs(p - 0.5) * 0.9); k.fillRect(px, py, res, res);
      }
      st.tr.X.forEach((x, i) => dot(k, B.X(x[0]), B.Y(x[1]), 4, st.tr.y[i] ? C.accent : C.data, C.panel, 1.2));
      // calibration on the test set
      const pr = st.Fte.map(f => sig(f.reduce((s, v, q) => s + v * w[q], st.b))), yt = st.te.y;
      const acc = pr.filter((p, i) => (p > 0.5) === !!yt[i]).length / pr.length, conf = pr.reduce((s, p) => s + Math.max(p, 1 - p), 0) / pr.length;
      const bins = Array.from({ length: 5 }, () => ({ n: 0, c: 0, a: 0 }));
      pr.forEach((p, i) => { const c = Math.max(p, 1 - p), bI = Math.min(4, Math.floor((c - 0.5) / 0.1)); bins[bI].n++; bins[bI].c += c; bins[bI].a += (p > 0.5) === !!yt[i] ? 1 : 0; });
      const ece = bins.reduce((s, b) => s + (b.n ? Math.abs(b.a - b.c) : 0), 0) / pr.length;
      const R = boxIn(P.b, 0.5, 1, 0, 1, 40, 22, 12, 38);
      axes(k, R, { xs: [0.5, 0.75, 1], ys: [0, 0.5, 1], xl: "confidence", yl: "test accuracy in each bin", grid: true });
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(R.X(0.5), R.Y(0.5)); k.lineTo(R.X(1), R.Y(1)); k.stroke(); k.setLineDash([]);
      bins.forEach((b, i) => { if (!b.n) return; const a = b.a / b.n, x0 = R.X(0.5 + 0.1 * i) + 2, x1 = R.X(0.6 + 0.1 * i) - 2; k.fillStyle = alpha(C.data, 0.7); k.fillRect(x0, R.Y(a), x1 - x0, R.Y(0) - R.Y(a)); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(x0, R.Y(b.c / b.n)); k.lineTo(x1, R.Y(b.c / b.n)); k.stroke(); });
      label(k, "bars: accuracy · orange ticks: mean confidence", R.left, R.top - 8, { size: 10.5 });
      const trAcc = st.Ftr.filter((f, i) => (sig(f.reduce((s, v, q) => s + v * w[q], st.b)) > 0.5) === !!st.tr.y[i]).length / st.tr.X.length;
      out.innerHTML = `${S.reg === "none" ? "plain cross-entropy" : S.reg === "mixup" ? `mixup, λ ~ Beta(${fmt(S.alpha, 2)}, ${fmt(S.alpha, 2)})` : `label smoothing ε = ${fmt(S.eps, 2)}`} · step ${st.step} · train accuracy ${fmt(100 * trAcc, 0)}%, test <b>${fmt(100 * acc, 1)}%</b> · mean confidence ${fmt(100 * conf, 1)}% · calibration error (ECE) <b>${fmt(100 * ece, 1)}%</b>${S.reg === "none" && st.step > 1500 ? " · 60 points, 160 features: plain training becomes overconfident" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Object detection
  // ======================================================================================

  const iou = (a, b) => { const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), I = ix * iy, U = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - I; return U > 0 ? I / U : 0; };
  const giou = (a, b) => { const c = (Math.max(a[2], b[2]) - Math.min(a[0], b[0])) * (Math.max(a[3], b[3]) - Math.min(a[1], b[1])), ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), I = ix * iy, U = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - I; return I / U - (c - U) / c; };

  // Tour: drag two boxes; intersection, union, IoU and GIoU.
  L.register("iou-drag", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const boxes = [[0.12, 0.2, 0.52, 0.7], [0.36, 0.34, 0.8, 0.86]]; let B = null, held = null;
    wire(root, {}, { reset: () => { boxes[0] = [0.12, 0.2, 0.52, 0.7]; boxes[1] = [0.36, 0.34, 0.8, 0.86]; } });
    const toU = (x, y) => [(x - B.left) / B.width, (y - B.top) / B.height];
    pointer(cv, {
      down: (x, y) => { if (!B) return; const [u, v] = toU(x, y); held = null;
        for (let i = 1; i >= 0 && !held; i--) { const b = boxes[i]; if (Math.hypot((b[2] - u) * B.width, (b[3] - v) * B.height) < 16) held = { i, mode: "corner" }; else if (u > b[0] && u < b[2] && v > b[1] && v < b[3]) held = { i, mode: "move", du: u - b[0], dv: v - b[1] }; } },
      move: (x, y) => { if (!held) return; const [u, v] = toU(x, y), b = boxes[held.i];
        if (held.mode === "corner") { b[2] = clamp(u, b[0] + 0.05, 1); b[3] = clamp(v, b[1] + 0.05, 1); }
        else { const w = b[2] - b[0], h = b[3] - b[1]; b[0] = clamp(u - held.du, 0, 1 - w); b[1] = clamp(v - held.dv, 0, 1 - h); b[2] = b[0] + w; b[3] = b[1] + h; } },
      up: () => { held = null; },
      hover: (x, y) => { if (!B) return null; const [u, v] = toU(x, y); for (const b of boxes) { if (Math.hypot((b[2] - u) * B.width, (b[3] - v) * B.height) < 16) return "nwse-resize"; if (u > b[0] && u < b[2] && v > b[1] && v < b[3]) return "grab"; } return null; },
    });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.42), s = Math.min(W - 20, (H - 20) * 1.4);
      B = { left: (W - s) / 2, top: 10, width: s, height: H - 20 };
      k.fillStyle = alpha(C.ink, 0.03); k.fillRect(B.left, B.top, B.width, B.height); k.strokeStyle = C.line; k.strokeRect(B.left, B.top, B.width, B.height);
      const px = b => [B.left + b[0] * B.width, B.top + b[1] * B.height, (b[2] - b[0]) * B.width, (b[3] - b[1]) * B.height];
      const [a, b] = boxes, enc = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 1; k.strokeRect(...px(enc)); k.setLineDash([]);
      [[a, C.data], [b, C.accent]].forEach(([bb, col]) => { k.fillStyle = alpha(col, 0.18); k.fillRect(...px(bb)); k.strokeStyle = col; k.lineWidth = 2.5; k.strokeRect(...px(bb)); const p = px(bb); dot(k, p[0] + p[2], p[1] + p[3], 6, col, C.panel, 2); });
      const I = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
      if (I[2] > I[0] && I[3] > I[1]) { k.fillStyle = alpha(C.ink, 0.35); k.fillRect(...px(I)); }
      label(k, "ground truth", px(a)[0] + 4, px(a)[1] + 14, { size: 11, color: C.data }); label(k, "prediction", px(b)[0] + 4, px(b)[1] + 14, { size: 11, color: C.accent });
      const v = iou(a, b), g = giou(a, b);
      out.innerHTML = `IoU = |A ∩ B| / |A ∪ B| = <b>${fmt(v, 3)}</b> ${v >= 0.5 ? "(counts as a hit at the usual 0.5 threshold)" : "(a miss at 0.5)"} · GIoU = IoU − |C \\ (A ∪ B)|/|C| = <b>${fmt(g, 3)}</b>, with C the dashed enclosing box${v === 0 ? " · with no overlap IoU is 0 however far apart the boxes are, so it gives no gradient; GIoU still does" : ""} · drag a box to move it, its corner dot to resize`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Synthetic detections around a few objects, with scores.
  function candidates(seed, objs) {
    const r = rng(seed), cand = [];
    objs.forEach((o, oi) => { for (let t = 0; t < 6; t++) { const w = o[2] - o[0], h = o[3] - o[1], j = 0.14 * (t ? 1 : 0.3); const dx = j * w * gauss(r), dy = j * h * gauss(r), sw = 1 + j * gauss(r), sh = 1 + j * gauss(r); const cx = (o[0] + o[2]) / 2 + dx, cy = (o[1] + o[3]) / 2 + dy; const b = [cx - w * sw / 2, cy - h * sh / 2, cx + w * sw / 2, cy + h * sh / 2]; cand.push({ b, s: clamp(0.35 + 0.6 * iou(b, o) + 0.08 * gauss(r), 0.05, 0.99), obj: oi }); } });
    for (let t = 0; t < 3; t++) { const x = 0.05 + 0.8 * r(), y = 0.05 + 0.8 * r(), w = 0.08 + 0.12 * r(); cand.push({ b: [x, y, x + w, y + w * 1.2], s: 0.2 + 0.35 * r(), obj: -1 }); }
    return cand.sort((p, q) => q.s - p.s);
  }

  // Tour: greedy non-maximum suppression, one step at a time.
  L.register("nms-steps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { thr: 0.5, steps: 0 }; knobs(root, S, 2);
    const objs = [[0.08, 0.18, 0.36, 0.78], [0.3, 0.3, 0.56, 0.86], [0.66, 0.12, 0.92, 0.6]], cand = candidates(9, objs);
    const oS = root.querySelector("[data-out=steps]");
    wire(root, S, { step: () => { S.steps = Math.min(S.steps + 1, 20); sync(); }, run: () => { S.steps = 20; sync(); }, reset: () => { S.steps = 0; sync(); } });
    const sl = root.querySelector("input[data-k=steps]"); const sync = () => { if (sl) sl.value = S.steps; };
    function nms(thr, steps) {
      const state = cand.map(() => "open"), kept = [];
      for (let s = 0; s < steps; s++) {
        const i = state.indexOf("open"); if (i < 0) break;
        state[i] = "kept"; kept.push(i);
        cand.forEach((c, j) => { if (state[j] === "open" && iou(c.b, cand[i].b) > thr) state[j] = "gone"; });
      }
      return { state, kept, done: state.indexOf("open") < 0 };
    }
    function draw() {
      const steps = Math.round(S.steps); if (oS) oS.textContent = String(steps);
      const R = nms(S.thr, steps), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.42), s = Math.min(W - 20, (H - 20) * 1.5);
      const B = { left: (W - s) / 2, top: 10, width: s, height: H - 20 }, px = b => [B.left + b[0] * B.width, B.top + b[1] * B.height, (b[2] - b[0]) * B.width, (b[3] - b[1]) * B.height];
      k.fillStyle = alpha(C.ink, 0.03); k.fillRect(B.left, B.top, B.width, B.height); k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      const last = R.kept[R.kept.length - 1];
      cand.forEach((c, i) => {
        const st = R.state[i];
        if (st === "gone") { k.setLineDash([3, 4]); k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 1; k.strokeRect(...px(c.b)); k.setLineDash([]); return; }
        if (st === "open") { k.strokeStyle = alpha(C.data, 0.35 + 0.6 * c.s); k.lineWidth = 1.2; k.strokeRect(...px(c.b)); return; }
        k.strokeStyle = C.accent; k.lineWidth = i === last ? 3.5 : 2.5; k.strokeRect(...px(c.b));
        const p = px(c.b); k.fillStyle = C.accent; k.fillRect(p[0], p[1] - 15, 40, 15); label(k, fmt(c.s, 2), p[0] + 4, p[1] - 4, { size: 10.5, color: C.panel });
      });
      const open = R.state.filter(x => x === "open").length, gone = R.state.filter(x => x === "gone").length;
      out.innerHTML = `${cand.length} raw detections for 3 objects · step ${steps}: kept <b>${R.kept.length}</b> (orange), suppressed ${gone} (dashed), still to visit ${open} (teal, darker = higher score)${R.done ? ` · done: ${R.kept.length === 3 ? "one box per object" : R.kept.length > 3 ? "duplicates survive: the IoU threshold is too high" : "an object was lost: the threshold is too low, so a neighbour's box suppressed it"}` : " · each step keeps the highest-scoring open box and removes every open box overlapping it by more than the threshold"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: precision-recall and average precision on a synthetic test set.
  L.register("ap-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { thr: 0.5, loc: 0.1, fp: 0.4, seed: 1 }; knobs(root, S, 2);
    wire(root, S, { regen: () => { S.seed++; key = ""; } });
    root.querySelectorAll("input[data-k=loc], input[data-k=fp]").forEach(el => el.addEventListener("input", () => { key = ""; }));
    let key = "", data = null;
    function make() {
      const kk = `${S.loc}|${S.fp}|${S.seed}`; if (kk === key) return data; key = kk;
      const r = rng(41 + 7 * S.seed), gts = [], dets = [];
      for (let im = 0; im < 30; im++) { const m = 1 + Math.floor(3 * r()); for (let q = 0; q < m; q++) { const w = 0.1 + 0.25 * r(), h = 0.1 + 0.25 * r(), x = r() * (1 - w), y = r() * (1 - h); gts.push({ im, b: [x, y, x + w, y + h] }); } }
      gts.forEach(g => { if (r() < 0.9) { const w = g.b[2] - g.b[0], h = g.b[3] - g.b[1], e = S.loc * (0.3 + 1.7 * r()); const b = [g.b[0] + e * w * gauss(r), g.b[1] + e * h * gauss(r), g.b[2] + e * w * gauss(r), g.b[3] + e * h * gauss(r)]; dets.push({ im: g.im, b, s: clamp(0.3 + 0.6 * iou(b, g.b) + 0.15 * gauss(r), 0.01, 0.999) }); } });
      const nfp = Math.round(S.fp * gts.length); for (let q = 0; q < nfp; q++) { const im = Math.floor(30 * r()), w = 0.1 + 0.2 * r(), x = r() * (1 - w), y = r() * (1 - w); dets.push({ im, b: [x, y, x + w, y + w], s: clamp(0.15 + 0.5 * r() + 0.1 * gauss(r), 0.01, 0.99) }); }
      dets.sort((a, b) => b.s - a.s);
      return (data = { gts, dets });
    }
    function ap(thr) {
      const { gts, dets } = make(), used = new Set(), pr = []; let tp = 0, fp = 0;
      dets.forEach(d => { let best = -1, bi = -1; gts.forEach((g, gi) => { if (g.im !== d.im || used.has(gi)) return; const v = iou(d.b, g.b); if (v > best) { best = v; bi = gi; } }); if (best >= thr) { used.add(bi); tp++; } else fp++; pr.push([tp / gts.length, tp / (tp + fp)]); });
      // interpolated precision: the best precision at any recall at least this large
      const interp = pr.map(p => p.slice()); for (let i = interp.length - 2; i >= 0; i--) interp[i][1] = Math.max(interp[i][1], interp[i + 1][1]);
      let area = 0, prevR = 0; interp.forEach(([rc, p]) => { area += (rc - prevR) * p; prevR = rc; });
      return { pr, interp, ap: area };
    }
    function draw() {
      const R = ap(S.thr), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42);
      const B = box(0, 1, 0, 1.02, 46, 34, W - 62, H - 78);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.25, 0.5, 0.75, 1], xl: "recall", grid: true });
      k.fillStyle = alpha(C.accent, 0.15); k.beginPath(); k.moveTo(B.X(0), B.Y(0)); let pr0 = 0; R.interp.forEach(([rc, p]) => { k.lineTo(B.X(pr0), B.Y(p)); k.lineTo(B.X(rc), B.Y(p)); pr0 = rc; }); k.lineTo(B.X(pr0), B.Y(0)); k.closePath(); k.fill();
      path(k, B, R.pr, alpha(C.data, 0.9), 1.4);
      const st = []; let r0 = 0; R.interp.forEach(([rc, p]) => { st.push([r0, p], [rc, p]); r0 = rc; }); path(k, B, st, C.accent, 2);
      let m = 0; const ts = []; for (let t = 0.5; t < 0.96; t += 0.05) { const a = ap(t).ap; ts.push(a); m += a; } m /= ts.length;
      label(k, nr ? "teal: raw · orange: interpolated" : "precision: raw (teal), interpolated (orange)", 8, 16, { size: 11 });
      out.innerHTML = `${make().gts.length} objects in 30 images, ${make().dets.length} detections · IoU threshold ${fmt(S.thr, 2)} · <b>AP = ${fmt(R.ap, 3)}</b> (area under the orange curve) · AP50 = ${fmt(ts[0], 3)}, AP75 = ${fmt(ts[5], 3)}, COCO-style AP@[.5:.95] = <b>${fmt(m, 3)}</b>${S.loc > 0.2 ? " · sloppy boxes still pass at 0.5 but fail at 0.75: the strict thresholds reward localisation" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Segmentation
  // ======================================================================================

  // A fixed noisy image: background noise (class 0), one rectangle of horizontal stripes (class 1) and one of
  // vertical stripes (class 2). Every stripe pixel is ±1.5, so brightness alone can't name the class.
  function stripesImage(Wd, Ht, seed) {
    const r = rng(seed), X = [], Y = [];
    const R1 = [3, 4, 11, 13], R2 = [Wd - 15, Ht - 13, 11, 10];   // x, y, w, h
    for (let i = 0; i < Ht; i++) {
      X.push([]); Y.push([]);
      for (let j = 0; j < Wd; j++) {
        let v = 0.5 * gauss(r), c = 0;
        if (j >= R1[0] && j < R1[0] + R1[2] && i >= R1[1] && i < R1[1] + R1[3]) { c = 1; v += i % 2 ? -1.5 : 1.5; }
        if (j >= R2[0] && j < R2[0] + R2[2] && i >= R2[1] && i < R2[1] + R2[3]) { c = 2; v += j % 2 ? -1.5 : 1.5; }
        X[i].push(v); Y[i].push(c);
      }
    }
    return { X, Y };
  }
  const segColor = c => c === 1 ? C.data : c === 2 ? C.accent : alpha(C.ink, 0.06);
  function segScores(P, Y, K = 3) {
    const n = Array.from({ length: K }, () => [0, 0, 0]);   // [intersection, predicted, true]
    let ok = 0, tot = 0;
    for (let i = 0; i < Y.length; i++) for (let j = 0; j < Y[0].length; j++) { const p = P[i][j], y = Y[i][j]; n[p][1]++; n[y][2]++; if (p === y) { n[p][0]++; ok++; } tot++; }
    const iou = n.map(([a, b, c]) => b + c - a ? a / (b + c - a) : 1), dice = n.map(([a, b, c]) => b + c ? 2 * a / (b + c) : 1);
    return { iou, dice, acc: ok / tot, miou: iou.reduce((a, b) => a + b, 0) / K };
  }
  // Draws the boundary between cells of different class in M as lines.
  function outline(k, M, x, y, cell, color, lw = 1.5) {
    k.strokeStyle = color; k.lineWidth = lw; k.beginPath();
    for (let i = 0; i < M.length; i++) for (let j = 0; j < M[0].length; j++) {
      if (j + 1 < M[0].length && M[i][j] !== M[i][j + 1]) { k.moveTo(x + (j + 1) * cell, y + i * cell); k.lineTo(x + (j + 1) * cell, y + (i + 1) * cell); }
      if (i + 1 < M.length && M[i][j] !== M[i + 1][j]) { k.moveTo(x + j * cell, y + (i + 1) * cell); k.lineTo(x + (j + 1) * cell, y + (i + 1) * cell); }
    }
    k.stroke();
  }

  // Tour: label each pixel from a k×k window around it. With k = 1 the class is invisible; with larger k it
  // appears, and the boundaries blur.
  L.register("rf-seg", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 3 }; knobs(root, S, 0);
    const Wd = 34, Ht = 24, { X, Y } = stripesImage(Wd, Ht, 11);
    function predict(k) {
      const h = Math.floor(k / 2), P = [];
      for (let i = 0; i < Ht; i++) {
        P.push([]);
        for (let j = 0; j < Wd; j++) {
          if (k === 1) { P[i].push(Math.abs(X[i][j]) > 1 ? 1 : 0); continue; }   // brightness only: can't tell 1 from 2
          let dv = 0, nv = 0, dh = 0, nh = 0;
          for (let a = Math.max(0, i - h); a <= Math.min(Ht - 1, i + h); a++) for (let b = Math.max(0, j - h); b <= Math.min(Wd - 1, j + h); b++) {
            if (a + 1 <= Math.min(Ht - 1, i + h)) { dv += (X[a + 1][b] - X[a][b]) ** 2; nv++; }
            if (b + 1 <= Math.min(Wd - 1, j + h)) { dh += (X[a][b + 1] - X[a][b]) ** 2; nh++; }
          }
          dv /= nv || 1; dh /= nh || 1;
          P[i].push(Math.max(dv, dh) < 2.5 ? 0 : dv > dh ? 1 : 2);
        }
      }
      return P;
    }
    function draw() {
      const k0 = Math.round(S.k) | 1, P = predict(k0), nr = narrowOf(cv), pn = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.5 }), k = pn.k;
      const cell = Math.floor(Math.min((pn.a.w - 8) / Wd, (pn.a.h - 28) / Ht)), ox = Math.round(pn.a.x + (pn.a.w - cell * Wd) / 2), oy = Math.round(pn.a.y + 24);
      grid(k, X, ox, oy, cell, v => div(v / 2.2));
      outline(k, Y, ox, oy, cell, C.ink, 1.2);
      // the window around one pixel on the edge of the striped rectangle
      const pi = 9, pj = 13, h = Math.floor(k0 / 2);
      k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(ox + (pj - h) * cell, oy + (pi - h) * cell, k0 * cell, k0 * cell);
      label(k, "input, true regions outlined", pn.a.x + 4, pn.a.y + 14, { size: 11 });
      const ox2 = Math.round(pn.b.x + (pn.b.w - cell * Wd) / 2), oy2 = Math.round(pn.b.y + 24);
      grid(k, P, ox2, oy2, cell, c => segColor(c));
      outline(k, Y, ox2, oy2, cell, C.ink, 1.2);
      label(k, nr ? `prediction from a ${k0}×${k0} window` : `each pixel labelled from its ${k0}×${k0} window`, pn.b.x + 4, pn.b.y + 14, { size: 11 });
      const R = segScores(P, Y);
      out.innerHTML = `window ${k0}×${k0} · pixel accuracy ${fmt(R.acc, 3)} · IoU background ${fmt(R.iou[0], 2)}, <span style="color:${C.data}">horizontal stripes</span> ${fmt(R.iou[1], 2)}, <span style="color:${C.accent}">vertical stripes</span> ${fmt(R.iou[2], 2)} · <b>mIoU ${fmt(R.miou, 3)}</b>` +
        (k0 === 1 ? " · one pixel can say \"stripe\" but not which kind" : k0 >= 7 ? " · the class is clear, but windows that straddle a boundary smear it" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: expected Dice and IoU of the mask {p ≥ t} for a calibrated probability map, and the theorem that
  // both are best where Dice = 2t.
  L.register("dice-threshold", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 0.5, blur: 1.6 }; knobs(root, S, 2);
    const Wd = 40, Ht = 26, sg = z => 1 / (1 + Math.exp(-z));
    function pmap() {
      const M = [];
      for (let i = 0; i < Ht; i++) { M.push([]); for (let j = 0; j < Wd; j++) {
        const d1 = Math.hypot((j - 14) / 1.3, i - 12) - 7, d2 = Math.hypot(j - 31, i - 8) - 3;
        M[i].push(Math.max(sg(-d1 / S.blur), 0.9 * sg(-d2 / S.blur)));
      } }
      return M;
    }
    function draw() {
      const M = pmap(), ps = M.flat(), Pos = ps.reduce((a, b) => a + b, 0);
      const stats = t => { let tp = 0, fp = 0; ps.forEach(p => { if (p >= t) { tp += p; fp += 1 - p; } }); return { d: 2 * tp / (tp + fp + Pos), j: tp / (fp + Pos) }; };
      const ts = Array.from({ length: 99 }, (_, i) => (i + 1) / 100), cur = ts.map(stats);
      let bi = 0; cur.forEach((c, i) => { if (c.d > cur[bi].d) bi = i; });
      const nr = narrowOf(cv), pn = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.4 }), k = pn.k;
      const cell = Math.floor(Math.min((pn.a.w - 8) / Wd, (pn.a.h - 28) / Ht)), ox = Math.round(pn.a.x + (pn.a.w - cell * Wd) / 2), oy = Math.round(pn.a.y + 24);
      grid(k, M, ox, oy, cell, p => alpha(C.accent, 0.04 + 0.9 * p));
      outline(k, M.map(r => r.map(p => p >= S.t ? 1 : 0)), ox, oy, cell, C.ink, 2);
      label(k, nr ? "P(pixel in object); line: mask at t" : "probability of each pixel; outlined: the mask p ≥ t", pn.a.x + 4, pn.a.y + 14, { size: 11 });
      const B = boxIn(pn.b, 0, 1, 0, 1, 36, 26, 14, 36);
      axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], xl: "threshold t", grid: true });
      label(k, nr ? "expected Dice, IoU" : "expected Dice (orange) and IoU (teal) of the mask", pn.b.x + 4, pn.b.y + 14, { size: 11 });
      path(k, B, [[0, 0], [0.5, 1]], C.muted, 1.2, [5, 4]); label(k, "Dice = 2t", B.X(0.36), B.Y(0.86), { size: 10.5, align: "right" });
      path(k, B, ts.map((t, i) => [t, cur[i].d]), C.accent, 2.2); path(k, B, ts.map((t, i) => [t, cur[i].j]), C.data, 2.2);
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.t), B.top); k.lineTo(B.X(S.t), B.top + B.height); k.stroke();
      dot(k, B.X(ts[bi]), B.Y(cur[bi].d), 5, C.accent, C.ink, 1.5);
      const c = stats(S.t), h = stats(0.5);
      out.innerHTML = `t = ${fmt(S.t, 2)}: Dice <b>${fmt(c.d, 3)}</b>, IoU <b>${fmt(c.j, 3)}</b> · best t* = ${fmt(ts[bi], 2)} with Dice* = ${fmt(cur[bi].d, 3)}, and Dice*/2 = ${fmt(cur[bi].d / 2, 3)} · at t = 0.5: Dice ${fmt(h.d, 3)}` + (S.blur > 2.5 ? " · the blurrier the map, the lower Dice*, and the further below 0.5 the best threshold" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: paint a predicted mask and watch pixel accuracy, IoU, Dice and boundary F-score respond.
  L.register("mask-metrics-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { brush: 2, cls: 1 }; knobs(root, S, 0);
    const Wd = 48, Ht = 32;
    const GT = Array.from({ length: Ht }, (_, i) => Array.from({ length: Wd }, (_, j) => {
      if (j >= 33 && j < 35 && i >= 4 && i < 25) return 2;                    // a thin pole
      if (j >= 30 && j < 38 && i >= 3 && i < 8) return 2;                     // its sign
      if (i >= 20 && Math.abs(j - 18) < 4 + (i - 20) * 1.3) return 1;         // a road, wider near the camera
      return 0;
    }));
    let Pm = GT.map(r => r.slice());
    let geom = null;
    const paint = (x, y) => {
      if (!geom) return; const j = Math.floor((x - geom.ox) / geom.cell), i = Math.floor((y - geom.oy) / geom.cell), r = Math.round(S.brush) - 1;
      for (let a = i - r; a <= i + r; a++) for (let b = j - r; b <= j + r; b++) if (a >= 0 && a < Ht && b >= 0 && b < Wd) Pm[a][b] = S.cls;
    };
    pointer(cv, { down: paint, move: paint });
    const shift = (di, dj) => { Pm = Pm.map((r, i) => r.map((_, j) => { const a = i - di, b = j - dj; return a >= 0 && a < Ht && b >= 0 && b < Wd ? Pm[a][b] : 0; })); };
    const morph = grow => { const Q = Pm.map(r => r.slice()); for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) {
      const nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && a < Ht && b >= 0 && b < Wd).map(([a, b]) => Pm[a][b]);
      if (grow && Pm[i][j] === 0) { const f = nb.find(v => v); if (f) Q[i][j] = f; }
      if (!grow && Pm[i][j] && nb.some(v => v !== Pm[i][j])) Q[i][j] = 0;
    } Pm = Q; };
    wire(root, S, { truth: () => { Pm = GT.map(r => r.slice()); }, empty: () => { Pm = GT.map(r => r.map(() => 0)); }, shift: () => shift(0, 2), grow: () => morph(true), shrink: () => morph(false) });
    // boundary F-score for class c with a tolerance of one pixel (Chebyshev distance)
    function bf(c) {
      const edge = M => { const E = []; for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) if (M[i][j] === c && [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].some(([a, b]) => a < 0 || a >= Ht || b < 0 || b >= Wd || M[a][b] !== c)) E.push([i, j]); return E; };
      const Ep = edge(Pm), Eg = edge(GT);
      if (!Ep.length || !Eg.length) return Ep.length === Eg.length ? 1 : 0;
      const near = (E, F) => { const set = new Set(F.map(([i, j]) => i * Wd + j)); return E.filter(([i, j]) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (set.has((i + a) * Wd + j + b)) return true; return false; }).length / E.length; };
      const pr = near(Ep, Eg), rc = near(Eg, Ep); return pr + rc ? 2 * pr * rc / (pr + rc) : 0;
    }
    function draw() {
      const nr = narrowOf(cv), pn = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.25 }), k = pn.k;
      const cell = Math.floor(Math.min((pn.a.w - 8) / Wd, (pn.a.h - 28) / Ht)), ox = Math.round(pn.a.x + (pn.a.w - cell * Wd) / 2), oy = Math.round(pn.a.y + 24);
      geom = { ox, oy, cell };
      grid(k, Pm, ox, oy, cell, c => c ? alpha(c === 1 ? C.data : C.accent, 0.75) : alpha(C.ink, 0.05));
      outline(k, GT, ox, oy, cell, C.ink, 1.6);
      label(k, nr ? "your mask; lines: the truth" : "your predicted mask (paint on it); lines: the true regions", pn.a.x + 4, pn.a.y + 14, { size: 11 });
      const R = segScores(Pm, GT), bfs = [0, 1, 2].map(bf);
      // right: grouped bars per class, IoU / Dice / boundary F
      const B = boxIn(pn.b, 0, 3, 0, 1, 34, 26, 8, 36);
      axes(k, B, { xs: [], ys: [0, 0.5, 1], grid: true });
      label(k, "IoU, Dice, boundary F per class", pn.b.x + 4, pn.b.y + 14, { size: 11 });
      const names = ["background", "road", "pole + sign"], cols = [alpha(C.ink, 0.45), C.data, C.accent];
      for (let c = 0; c < 3; c++) {
        [R.iou[c], R.dice[c], bfs[c]].forEach((v, m) => {
          const x0 = B.X(c + 0.12 + m * 0.26), w = B.X(0.24) - B.X(0);
          k.fillStyle = alpha(cols[c], [1, 0.6, 0.3][m]); k.fillRect(x0, B.Y(v), w, B.Y(0) - B.Y(v));
        });
        label(k, nr ? names[c].split(" ")[0] : names[c], B.X(c + 0.5), B.top + B.height + 16, { size: 10.5, align: "center" });
      }
      out.innerHTML = `pixel accuracy <b>${fmt(R.acc, 3)}</b> · mIoU <b>${fmt(R.miou, 3)}</b> · IoU: road ${fmt(R.iou[1], 2)}, pole ${fmt(R.iou[2], 2)} · Dice: road ${fmt(R.dice[1], 2)}, pole ${fmt(R.dice[2], 2)} · boundary F: road ${fmt(bfs[1], 2)}, pole ${fmt(bfs[2], 2)} <span class="muted">(bars in each group: IoU, Dice, boundary F)</span>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: the input pixels that reach one output through L layers of 3×3 convolutions, ordinary or dilated.
  L.register("dilation-rf", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { L: 3, mode: "dilated" }; knobs(root, S, 0); wire(root, S, {}, () => {});
    const N = 33, c0 = 16;
    function counts(L, dil) {
      let M = Array.from({ length: N }, () => new Float64Array(N)); M[c0][c0] = 1;
      for (let l = 0; l < L; l++) {
        const r = dil ? 2 ** l : 1, Q = Array.from({ length: N }, () => new Float64Array(N));
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (M[i][j]) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = i + a * r, v = j + b * r; if (u >= 0 && u < N && v >= 0 && v < N) Q[u][v] += M[i][j]; }
        M = Q;
      }
      return M;
    }
    function draw() {
      const L0 = Math.round(S.L), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.1 : 0.42);
      const sg = root.querySelector("[data-opt=mode]"); if (sg) sg.style.display = nr ? "" : "none";
      const both = !nr, cell = Math.floor(Math.min((both ? W / 2 - 24 : W - 16) / N, (H - 34) / N));
      const draws = both ? [["plain", false], ["dilated", true]] : [[S.mode, S.mode === "dilated"]];
      draws.forEach(([name, dil], q) => {
        const M = counts(L0, dil), mx = Math.max(...M.map(r => Math.max(...r)));
        const ox = Math.round(both ? q * W / 2 + (W / 2 - cell * N) / 2 : (W - cell * N) / 2), oy = 26;
        grid(k, M.map(r => Array.from(r)), ox, oy, cell, v => v ? alpha(dil ? C.accent : C.data, 0.15 + 0.85 * v / mx) : alpha(C.ink, 0.03));
        k.strokeStyle = C.ink; k.lineWidth = 1.5; k.strokeRect(ox + c0 * cell, oy + c0 * cell, cell, cell);
        const side = dil ? 2 ** (L0 + 1) - 1 : 2 * L0 + 1;
        label(k, `${dil ? "dilations 1, 2, 4, …" : "ordinary 3×3"}: ${side}×${side}`, ox, 16, { size: 11 });
      });
      const sp = 2 * L0 + 1, sd = 2 ** (L0 + 1) - 1;
      out.innerHTML = `${L0} layer${L0 > 1 ? "s" : ""} of 3×3 convolutions, 9 weights per channel pair each · receptive field <span style="color:${C.data}">${sp}×${sp}</span> ordinary, <span style="color:${C.accent}">${sd}×${sd}</span> with doubling dilations` + (nr ? ` · showing: ${S.mode === "dilated" ? "dilated" : "ordinary"}` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Efficient CNNs
  // ======================================================================================

  // Tour: a standard convolution's kernel as a C_out × C_in grid of k×k tiles, against the depthwise k×k tiles
  // and the pointwise C_out × C_in matrix that replace it.
  L.register("sep-factor", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cin: 4, cout: 6, k: 3 }; knobs(root, S, 0);
    const r = rng(4), noise = Array.from({ length: 12 * 12 * 49 }, () => gauss(r));
    function draw() {
      const ci = Math.round(S.cin), co = Math.round(S.cout), kk = Math.round(S.k), nr = narrowOf(cv);
      const { k, W, H } = fit(cv, nr ? 1.25 : 0.46);
      const val = (o, i, a, b) => noise[((o * 12 + i) * 49 + a * 7 + b) % noise.length];
      // left: the full kernel
      const leftW = nr ? W : W * 0.5, tile = Math.max(3, Math.floor(Math.min((leftW - 30) / ci, (nr ? H * 0.45 : H - 40) / co) / (kk + 1)));
      const ts = tile * (kk + 1), ox = Math.round((leftW - ts * ci) / 2), oy = 28;
      label(k, nr ? `standard: ${co}×${ci} filters of ${kk}×${kk}` : `standard conv: ${co} × ${ci} tiles of ${kk}×${kk} weights`, 6, 14, { size: 11 });
      for (let o = 0; o < co; o++) for (let i = 0; i < ci; i++) for (let a = 0; a < kk; a++) for (let b = 0; b < kk; b++) {
        k.fillStyle = div(val(o, i, a, b) / 2); k.fillRect(ox + i * ts + b * tile, oy + o * ts + a * tile, tile, tile);
      }
      // right (or below): depthwise row and pointwise matrix
      const bx = nr ? 0 : W * 0.5, by = nr ? oy + co * ts + 30 : 0, bw = nr ? W : W * 0.5;
      label(k, nr ? "separable: depthwise, then 1×1" : "separable: depthwise row, then a 1×1 matrix", bx + 6, by + 14, { size: 11 });
      const ox2 = Math.round(bx + (bw - ts * ci) / 2), oy2 = by + 28;
      for (let i = 0; i < ci; i++) for (let a = 0; a < kk; a++) for (let b = 0; b < kk; b++) { k.fillStyle = div(val(0, i, a, b) / 2); k.fillRect(ox2 + i * ts + b * tile, oy2 + a * tile, tile, tile); }
      const oy3 = oy2 + ts + 14, cell = Math.max(3, Math.min(ts, Math.floor((bw - 40) / ci), Math.floor((H - oy3 - 6) / co))), ox3 = Math.round(bx + (bw - cell * ci) / 2);
      for (let o = 0; o < co; o++) for (let i = 0; i < ci; i++) { k.fillStyle = div(val(o, i, 3, 3) / 2); k.fillRect(ox3 + i * cell, oy3 + o * cell, cell - 1, cell - 1); }
      const std = kk * kk * ci * co, sep = kk * kk * ci + ci * co;
      out.innerHTML = `weights (and multiply-adds per pixel): standard <b>${std}</b> = ${kk}²·${ci}·${co}, separable <b>${sep}</b> = ${kk}²·${ci} + ${ci}·${co} · ratio ${fmt(sep / std, 3)} = 1/${co} + 1/${kk * kk} · at 256 channels the ratio would be ${fmt(1 / 256 + 1 / (kk * kk), 3)}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: ImageNet top-1 accuracy against FLOPs for EfficientNet-B0…B7 and some earlier networks, as reported by
  // Tan & Le (2019), with the FLOPs that compound scaling predicts.
  L.register("efficientnet-frontier", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { phi: 3 }; knobs(root, S, 0);
    const EN = [[0.39, 77.1, 1.0, 1.0, 224], [0.70, 79.1, 1.0, 1.1, 240], [1.0, 80.1, 1.1, 1.2, 260], [1.8, 81.6, 1.2, 1.4, 300], [4.2, 82.9, 1.4, 1.8, 380], [9.9, 83.6, 1.6, 2.2, 456], [19, 84.0, 1.8, 2.6, 528], [37, 84.3, 2.0, 3.1, 600]];
    const OTHERS = [["ResNet-50", 4.1, 76.0], ["ResNet-152", 11, 77.8], ["Inception-v4", 13, 80.0], ["SENet", 42, 82.7], ["GPipe", 0, 0]].filter(o => o[1]);
    function draw() {
      const ph = Math.round(S.phi), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.46);
      const B = box(Math.log10(0.25), Math.log10(60), 74, 86, 44, 28, W - 60, H - 66);
      axes(k, B, { xs: [-0.5, 0, 0.5, 1, 1.5].map(v => v), ys: [75, 80, 85], fx: v => `${fmt(10 ** v, v < 0 ? 1 : 0)}`, xl: "billions of FLOPs (log scale)", grid: true });
      label(k, "ImageNet top-1 accuracy (%), as reported by Tan & Le (2019)", 6, 14, { size: 11 });
      path(k, B, EN.map(e => [Math.log10(e[0]), e[1]]), C.accent, 2);
      EN.forEach((e, i) => { dot(k, B.X(Math.log10(e[0])), B.Y(e[1]), i === ph ? 6 : 3.5, C.accent, i === ph ? C.ink : null, 1.5); if (!nr || i % 2 === 0 || i === ph) label(k, `B${i}`, B.X(Math.log10(e[0])) - 4, B.Y(e[1]) - 9, { size: 10.5, color: C.accent, align: "right" }); });
      OTHERS.forEach(([n, f, a]) => { dot(k, B.X(Math.log10(f)), B.Y(a), 3.5, C.data); label(k, n, B.X(Math.log10(f)) + 6, B.Y(a) + 4, { size: 10.5, color: C.data }); });
      // predicted FLOPs for the highlighted model
      const pred = 0.39 * 1.92 ** ph, e = EN[ph];
      k.strokeStyle = C.muted; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(Math.log10(pred)), B.top); k.lineTo(B.X(Math.log10(pred)), B.top + B.height); k.stroke(); k.setLineDash([]);
      out.innerHTML = `EfficientNet-B${ph}: width ×${fmt(e[2], 1)}, depth ×${fmt(e[3], 1)}, resolution ${e[4]} px · ${e[0]}B FLOPs, ${e[1]}% top-1 · compound scaling with φ = ${ph} predicts 0.39 × 1.92^${ph} = <b>${fmt(pred, pred < 10 ? 2 : 1)}B</b> FLOPs (dashed line)` + (ph >= 4 ? ` · ResNet-152 needs ${fmt(11 / e[0], 1)}× ${e[0] < 11 ? "more" : "fewer"} FLOPs than B${ph} for ${fmt(e[1] - 77.8, 1)} points less` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: the roofline. Attainable FLOP rate = min(peak, bandwidth × intensity), with three layers placed by
  // their arithmetic intensity (from the chapter's code: a 56×56 map, 128 channels, 3×3 kernels).
  L.register("roofline-ops", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bw: 1000, peak: 60 }; knobs(root, S, 0);
    const OPS = [["depthwise 3×3", 2.2], ["pointwise 1×1", 31.4], ["standard 3×3", 243]];
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.42);
      const B = box(-0.5, 3.5, -1, 3, 52, 28, W - 70, H - 66);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [-1, 0, 1, 2], fx: v => String(10 ** v), fy: v => String(10 ** v), xl: "arithmetic intensity, FLOPs per byte (log)", grid: true });
      label(k, "attainable TFLOP/s (log)", 6, 14, { size: 11 });
      const roof = x => Math.min(S.peak, S.bw / 1000 * 10 ** x);   // TFLOP/s; bw in GB/s
      const pts = []; for (let x = -0.5; x <= 3.5; x += 0.02) pts.push([x, Math.log10(roof(x))]);
      path(k, B, pts, C.ink, 2);
      const ridge = S.peak / (S.bw / 1000);
      OPS.forEach(([n, I], i) => {
        const x = Math.log10(I), y = Math.log10(roof(x));
        dot(k, B.X(x), B.Y(y), 5, i ? C.data : C.accent);
        label(k, n, B.X(x) + (i === 2 ? -8 : 8), B.Y(y) + (i === 1 ? 16 : -8), { size: 10.5, color: i ? C.data : C.accent, align: i === 2 ? "right" : "left" });
      });
      const f = I => Math.min(1, S.bw / 1000 * I / S.peak);
      out.innerHTML = `peak ${S.peak} TFLOP/s, memory bandwidth ${S.bw} GB/s: the ridge is at ${fmt(ridge, 0)} FLOPs/byte · the depthwise conv can reach at most <b>${fmt(100 * f(2.2), 1)}%</b> of peak, the pointwise ${fmt(100 * f(31.4), 0)}%, the standard ${fmt(100 * f(243), 0)}% · depthwise layers do few FLOPs but spend their time waiting for memory`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Jacobi eigen-decomposition of a small symmetric matrix: returns eigenvalues and eigenvectors (columns).
  function jacobiEig(A0) {
    const n = A0.length, A = A0.map(r => r.slice()), V = A.map((_, i) => A.map((_, j) => +(i === j)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
      if (off < 1e-20) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-15) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
        for (let r = 0; r < n; r++) { const a = A[r][p], b = A[r][q]; A[r][p] = c * a - sn * b; A[r][q] = sn * a + c * b; }
        for (let r = 0; r < n; r++) { const a = A[p][r], b = A[q][r]; A[p][r] = c * a - sn * b; A[q][r] = sn * a + c * b; }
        for (let r = 0; r < n; r++) { const a = V[r][p], b = V[r][q]; V[r][p] = c * a - sn * b; V[r][q] = sn * a + c * b; }
      }
    }
    return { vals: A.map((r, i) => r[i]), vecs: V };
  }

  // Playground: six hand-made 3×3 filters on an RGB image, and their best depthwise-separable approximation with
  // channel multiplier t (the truncated SVD of each input channel's slice of the kernel).
  L.register("separable-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 2, o: 0 }; knobs(root, S, 0); wire(root, S, {}, () => {});
    const Wd = 72, Ht = 48, img = [0, 1, 2].map(() => Array.from({ length: Ht }, () => new Float64Array(Wd)));
    for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) {
      let rgb = [0.25 + 0.4 * j / Wd, 0.3 + 0.3 * i / Ht, 0.55];
      if (Math.hypot(j - 18, i - 24) < 12) rgb = [0.9, 0.25, 0.2];
      if (j >= 38 && j < 58 && i >= 8 && i < 26) rgb = [0.2, 0.35, 0.85];
      if (Math.abs((j - 40) - (i - 30)) < 3 && i > 28) rgb = [0.25, 0.8, 0.3];
      if (j >= 60 && i >= 30 && (Math.floor(i / 3) + Math.floor(j / 3)) % 2) rgb = [0.95, 0.95, 0.9];
      rgb.forEach((v, c) => { img[c][i][j] = v; });
    }
    const lum = [0.3, 0.6, 0.1], Sx = [-1, 0, 1, -2, 0, 2, -1, 0, 1], Sy = [-1, -2, -1, 0, 0, 0, 1, 2, 1], Bl = [1, 2, 1, 2, 4, 2, 1, 2, 1].map(v => v / 16), Lp = [0, 1, 0, 1, -4, 1, 0, 1, 0], Dg = [0, 1, 2, -1, 0, 1, -2, -1, 0], Dl = [0, 0, 0, 0, 1, 0, 0, 0, 0];
    const NAMES = ["vertical edges", "horizontal edges", "blur", "red–green edges", "blue channel", "diagonal edges"];
    // K[o][i] is a length-9 array
    const K = [
      lum.map(l => Sx.map(v => l * v)), lum.map(l => Sy.map(v => l * v)), lum.map(l => Bl.map(v => l * v)),
      [Lp, Lp.map(v => -v), Lp.map(() => 0)], [Dl.map(() => 0), Dl.map(() => 0), Dl], lum.map(l => Dg.map(v => l * v))];
    const Co = K.length;
    function approx(t) {
      // for each input channel, the Co×9 slice M; best rank-t approximation via eigenvectors of M Mᵀ
      const Ka = K.map(r => r.map(() => new Array(9).fill(0)));
      for (let i = 0; i < 3; i++) {
        const M = K.map(r => r[i]), G = M.map(a => M.map(b => a.reduce((s, v, q) => s + v * b[q], 0)));
        const { vals, vecs } = jacobiEig(G), ord = vals.map((v, q) => q).sort((a, b) => vals[b] - vals[a]).slice(0, t);
        // projection onto the top-t left singular vectors: U_t U_tᵀ M
        for (let o = 0; o < Co; o++) for (let q = 0; q < 9; q++) { let v = 0; for (const e of ord) { let u = 0; for (let o2 = 0; o2 < Co; o2++) u += vecs[o2][e] * M[o2][q]; v += vecs[o][e] * u; } Ka[o][i][q] = v; }
      }
      return Ka;
    }
    const conv = (KK, o) => { const Y = Array.from({ length: Ht - 2 }, () => new Float64Array(Wd - 2)); for (let i = 0; i < 3; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const w = KK[o][i][a * 3 + b]; if (!w) continue; for (let y = 0; y < Ht - 2; y++) for (let x = 0; x < Wd - 2; x++) Y[y][x] += w * img[i][y + a][x + b]; } return Y; };
    function draw() {
      const t = Math.round(S.t), o = +S.o, Ka = approx(t), nr = narrowOf(cv), Wc = cv.clientWidth || 300, cN = Math.min(4, (Wc - 16) / Wd);
      const { k, W, H } = fit(cv, nr ? (20 + 3 * (cN * Ht + 26) + 92) / Wc : 0.38);
      const cols = nr ? 1 : 3, pw = (W - (cols - 1) * 14) / cols, cell = nr ? cN : Math.max(1, Math.floor(Math.min(pw / Wd, (H - 120) / Ht)));
      const pos = q => nr ? [Math.round((W - cell * Wd) / 2), Math.round(20 + q * (cell * Ht + 26))] : [Math.round(q * (pw + 14) + (pw - cell * Wd) / 2), 22];
      // the input image
      let [x0, y0] = pos(0);
      for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) { k.fillStyle = `rgb(${img.map(c => Math.round(255 * c[i][j])).join(",")})`; k.fillRect(x0 + j * cell, y0 + i * cell, cell + 0.6, cell + 0.6); }
      label(k, "input (RGB)", x0, y0 - 6, { size: 11 });
      const Yf = conv(K, o), Ya = conv(Ka, o), mags = []; Yf.forEach(r => r.forEach(v => mags.push(Math.abs(v)))); mags.sort((a, b) => a - b); const mx = Math.max(1e-9, mags[Math.floor(mags.length * 0.97)]);
      [[Yf, `${NAMES[o]}: exact`], [Ya, `separable, t = ${t}`]].forEach(([Y, name], q) => {
        const [x, y] = pos(q + 1);
        for (let i = 0; i < Ht - 2; i++) for (let j = 0; j < Wd - 2; j++) { k.fillStyle = div(Y[i][j] / mx); k.fillRect(x + (j + 1) * cell, y + (i + 1) * cell, cell + 0.6, cell + 0.6); }
        label(k, name, x, y - 6, { size: 11 });
      });
      // relative error of every output filter
      const errs = K.map((_, oo) => { let a = 0, b = 0; for (let i = 0; i < 3; i++) for (let q = 0; q < 9; q++) { a += (K[oo][i][q] - Ka[oo][i][q]) ** 2; b += K[oo][i][q] ** 2; } return Math.sqrt(a / b); });
      const by = nr ? pos(3)[1] - 6 : 22 + cell * Ht + 26, bw = (W - 20) / Co;
      label(k, nr ? "kernel error per filter" : "kernel error ‖K − K_t‖ / ‖K‖ for each filter", 6, by, { size: 11 });
      errs.forEach((e, oo) => { const h = 50 * Math.min(1, e); k.fillStyle = alpha(oo === o ? C.accent : C.data, 0.85); k.fillRect(10 + oo * bw, by + 62 - h, bw - 10, h); label(k, nr ? ["vert", "horiz", "blur", "r–g", "blue", "diag"][oo] : NAMES[oo], 10 + oo * bw + (bw - 10) / 2, by + 76, { size: 10, align: "center" }); label(k, fmt(e, 2), 10 + oo * bw + (bw - 10) / 2, by + 58 - h, { size: 10, align: "center" }); });
      const macsF = 9 * 3 * Co, macsS = 9 * 3 * t + 3 * t * Co;
      out.innerHTML = `channel multiplier t = ${t}: each of the 3 input channels gets ${t} depthwise filter${t > 1 ? "s" : ""}, then a 1×1 conv mixes the ${3 * t} maps into ${Co} outputs · multiply-adds per pixel: exact ${macsF}, separable ${macsS}${macsS >= macsF ? " (no saving: with so few channels, factorising doesn't pay)" : ""} · the luminance filters use 4 spatial patterns per input channel, the red–green and blue filters one more each, so t = 5 is exact`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Self-supervised vision
  // ======================================================================================

  // A procedural RGB picture (sky, sun, hills, a house) for masking demos; values in [0, 1].
  function scenePicture(Wd, Ht) {
    const img = [0, 1, 2].map(() => Array.from({ length: Ht }, () => new Float64Array(Wd)));
    for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) {
      const y = i / Ht, x = j / Wd;
      let c = [0.45 + 0.3 * y, 0.65 + 0.2 * y, 0.95 - 0.1 * y];                                   // sky
      if (Math.hypot(x - 0.8, y - 0.2) < 0.09) c = [1, 0.85, 0.3];                                 // sun
      if (y > 0.62 + 0.08 * Math.sin(x * 7)) c = [0.3 + 0.2 * x, 0.6 - 0.1 * y, 0.25];             // hills
      if (x > 0.22 && x < 0.42 && y > 0.45 && y < 0.75) c = [0.85, 0.75, 0.6];                       // house
      if (y > 0.3 && y <= 0.45 && Math.abs(x - 0.32) < (y - 0.3) * 0.75) c = [0.7, 0.25, 0.2];      // roof
      if (x > 0.3 && x < 0.35 && y > 0.6 && y < 0.75) c = [0.4, 0.25, 0.15];                         // door
      c.forEach((v, q) => { img[q][i][j] = v; });
    }
    return img;
  }
  const rgbAt = (img, i, j) => `rgb(${img.map(c => Math.round(255 * clamp(c[i][j], 0, 1))).join(",")})`;

  // Tour: mask most of the patches, then fill them in by normalised Gaussian interpolation from the visible ones.
  L.register("mae-mask", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ratio: 0.75, seed: 1 }; knobs(root, S, 2);
    const Wd = 96, Ht = 64, P = 8, img = scenePicture(Wd, Ht), np_ = (Wd / P) * (Ht / P);
    wire(root, S, { resample: () => { S.seed++; } });
    function blur(A, sg) {   // separable Gaussian blur of a Ht×Wd array
      const r = Math.ceil(3 * sg), w = Array.from({ length: 2 * r + 1 }, (_, q) => Math.exp(-((q - r) ** 2) / (2 * sg * sg)));
      const T = A.map(row => Float64Array.from(row, (_, j) => { let s2 = 0; for (let q = -r; q <= r; q++) { const jj = j + q; if (jj >= 0 && jj < Wd) s2 += w[q + r] * row[jj]; } return s2; }));
      return T.map((row, i) => Float64Array.from(row, (_, j) => { let s2 = 0; for (let q = -r; q <= r; q++) { const ii = i + q; if (ii >= 0 && ii < Ht) s2 += w[q + r] * T[ii][j]; } return s2; }));
    }
    let cache = null;
    function compute() {
      const key = `${S.ratio}|${S.seed}`; if (cache && cache.key === key) return cache;
      const r = rng(S.seed * 97 + 3), ids = Array.from({ length: np_ }, (_, q) => q).sort(() => r() - 0.5), nm = Math.round(S.ratio * np_), masked = new Set(ids.slice(0, nm));
      const M = Array.from({ length: Ht }, (_, i) => Float64Array.from({ length: Wd }, (_, j) => masked.has(Math.floor(i / P) * (Wd / P) + Math.floor(j / P)) ? 0 : 1));
      // normalised convolution at three scales: use the finest whose weight of visible pixels is large enough
      const sigs = [2.5, 6, 16], dens = sigs.map(sg => blur(M, sg)), nums = img.map(ch => sigs.map(sg => blur(ch.map((row, i) => row.map((v, j) => v * M[i][j])), sg)));
      const rec = img.map((ch, q) => ch.map((row, i) => row.map((v, j) => { if (M[i][j]) return v; for (let a = 0; a < 3; a++) if (dens[a][i][j] > 0.08 || a === 2) return nums[q][a][i][j] / Math.max(dens[a][i][j], 1e-9); })));
      let e = 0, e0 = 0, n = 0; const mean = img.map(ch => ch.reduce((a, row) => a + row.reduce((b, v) => b + v, 0), 0) / (Wd * Ht));
      for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) if (!M[i][j]) { for (let q = 0; q < 3; q++) { e += (rec[q][i][j] - img[q][i][j]) ** 2; e0 += (mean[q] - img[q][i][j]) ** 2; } n++; }
      cache = { key, M, rec, mse: n ? e / (3 * n) : 0, mse0: n ? e0 / (3 * n) : 0, nm };
      return cache;
    }
    function draw() {
      const R = compute(), nr = narrowOf(cv), Wc = cv.clientWidth || 300, cols = nr ? 1 : 3;
      const cell = Math.min(4, ((Wc - (cols - 1) * 12) / cols) / Wd), { k, W } = fit(cv, nr ? (3 * (cell * Ht + 24) + 8) / Wc : (cell * Ht + 30) / Wc);
      const pos = q => nr ? [Math.round((W - cell * Wd) / 2), 20 + q * (cell * Ht + 24)] : [Math.round(q * (W / 3) + (W / 3 - cell * Wd) / 2), 22];
      const panels = [["original", (i, j) => rgbAt(img, i, j)], [`${Math.round(100 * S.ratio)}% of patches masked`, (i, j) => R.M[i][j] ? rgbAt(img, i, j) : null], ["filled in by interpolation", (i, j) => rgbAt(R.rec, i, j)]];
      panels.forEach(([name, col], q) => {
        const [x0, y0] = pos(q);
        k.fillStyle = alpha(C.ink, 0.12); k.fillRect(x0, y0, Wd * cell, Ht * cell);
        for (let i = 0; i < Ht; i++) for (let j = 0; j < Wd; j++) { const f = col(i, j); if (!f) continue; k.fillStyle = f; k.fillRect(x0 + j * cell, y0 + i * cell, cell + 0.6, cell + 0.6); }
        label(k, name, x0, y0 - 6, { size: 11 });
      });
      out.innerHTML = `${np_ - R.nm} of ${np_} patches visible · error on the masked pixels: <b>${fmt(R.mse, 4)}</b> by interpolation, ${fmt(R.mse0, 4)} by guessing the mean colour · no learning here: images are so redundant that blurring the visible quarter recovers the layout. MAE's network must learn more than that: the shapes interpolation smears`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: error of the best (conditional-mean) predictor of masked pixels from visible ones, against the masking
  // ratio, for a 1-D Gaussian process whose correlation length l sets how redundant the signal is.
  L.register("mask-ratio-mse", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { l: 2 }; knobs(root, S, 1);
    const n = 32, ratios = Array.from({ length: 17 }, (_, q) => 0.05 + 0.05 * q);
    function solve(A, B) {   // A X = B by Gaussian elimination with partial pivoting; B has several columns
      const m = A.length, M = A.map((r, i) => [...r, ...B[i]]), c = B[0].length;
      for (let i = 0; i < m; i++) {
        let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
        [M[i], M[p]] = [M[p], M[i]];
        for (let r = i + 1; r < m; r++) { const f = M[r][i] / M[i][i]; for (let q = i; q < m + c; q++) M[r][q] -= f * M[i][q]; }
      }
      const X = Array.from({ length: m }, () => new Array(c).fill(0));
      for (let i = m - 1; i >= 0; i--) for (let q = 0; q < c; q++) { let v = M[i][m + q]; for (let r = i + 1; r < m; r++) v -= M[i][r] * X[r][q]; X[i][q] = v / M[i][i]; }
      return X;
    }
    const memo = new Map();
    function curve(l) {
      const key = l.toFixed(1); if (memo.has(key)) return memo.get(key);
      const Sig = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Math.exp(-((i - j) ** 2) / (2 * l * l)) + (i === j ? 1e-6 : 0)));
      const r = rng(5), res = ratios.map(ratio => {
        let tot = 0, cnt = 0;
        for (let trial = 0; trial < 24; trial++) {
          const m = [], v = []; for (let i = 0; i < n; i++) (r() < ratio ? m : v).push(i);
          if (!m.length || !v.length) continue;
          const Svv = v.map(a => v.map(b => Sig[a][b])), Svm = v.map(a => m.map(b => Sig[a][b])), X = solve(Svv, Svm);
          let tr = 0; m.forEach((a, qa) => { let s2 = Sig[a][a]; v.forEach((b, qb) => { s2 -= Sig[a][b] * X[qb][qa]; }); tr += s2; });
          tot += tr / m.length; cnt++;
        }
        return tot / Math.max(cnt, 1);
      });
      memo.set(key, res); return res;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.4), B = box(0, 1, 0, 1, 44, 28, W - 60, H - 66);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], xl: "fraction of pixels masked", grid: true });
      label(k, "error of the best predictor of a masked pixel (1 = know nothing)", 6, 14, { size: 11 });
      [0.3, 1, 3, 6].forEach(l => path(k, B, ratios.map((x, q) => [x, curve(l)[q]]), alpha(C.data, 0.3), 1.2));
      const cur = curve(S.l); path(k, B, ratios.map((x, q) => [x, cur[q]]), C.accent, 2.4);
      [0.15, 0.75].forEach(x => { k.strokeStyle = C.muted; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); k.setLineDash([]); label(k, x === 0.15 ? "BERT 15%" : "MAE 75%", B.X(x) + 4, B.top + 12, { size: 10.5 }); });
      const at = x => cur[Math.round((x - 0.05) / 0.05)];
      out.innerHTML = `correlation length l = ${fmt(S.l, 1)} pixels (faint: l = 0.3, 1, 3, 6) · error at 15% masked: <b>${fmt(at(0.15), 3)}</b>, at 75%: <b>${fmt(at(0.75), 3)}</b> · ${S.l < 0.8 ? "nearly independent pixels: nothing to predict from, at any ratio" : S.l > 2.5 ? "a smooth signal: even 75% masking leaves the task easy for a predictor that only interpolates, so the ratio must be high to force understanding" : "in between"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: DINO on 2-D toy data. Student and teacher are linear maps to K prototype logits; the teacher is a
  // moving average of the student, centred and sharpened.
  L.register("dino-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { tt: 0.04, mom: 0.99, nc: 4, center: 1, playing: 1 }; knobs(root, S, 2);
    const K = 8, ts = 0.1, lr = 0.05, N = 128;
    let r, Ws, Wt, c, step, hist, centers;
    const reset = () => {
      r = rng(11); const nc = Math.round(S.nc); centers = Array.from({ length: nc }, (_, q) => [2 * Math.cos(2 * Math.PI * q / nc), 2 * Math.sin(2 * Math.PI * q / nc)]);
      Ws = Array.from({ length: 3 }, () => Array.from({ length: K }, () => 0.1 * gauss(r))); Wt = Ws.map(row => row.slice()); c = new Array(K).fill(0); step = 0; hist = [];
    };
    wire(root, S, { reset, play: () => { S.playing = S.playing ? 0 : 1; root.querySelector("[data-act=play]").textContent = S.playing ? "Pause" : "Train"; } }, () => reset());
    root.querySelectorAll("input[data-k=nc]").forEach(el => el.addEventListener("change", reset));
    reset();
    const point = () => { const q = centers[Math.floor(r() * centers.length)]; return [q[0] + 0.3 * gauss(r), q[1] + 0.3 * gauss(r)]; };
    const logits = (W, x) => Array.from({ length: K }, (_, q) => W[0][q] * x[0] + W[1][q] * x[1] + W[2][q]);
    const soft = (z, t, sub) => { const a = z.map((v, q) => (v - (sub ? sub[q] : 0)) / t), m = Math.max(...a), e = a.map(v => Math.exp(v - m)), s2 = e.reduce((u, v) => u + v, 0); return e.map(v => v / s2); };
    const H = p => -p.reduce((s2, v) => s2 + (v > 1e-12 ? v * Math.log(v) : 0), 0);
    function train(m) {
      for (let it = 0; it < m; it++) {
        const G = Ws.map(row => row.map(() => 0)), zm = new Array(K).fill(0);
        for (let b = 0; b < N; b++) {
          const x = point(), va = [x[0] + 0.2 * gauss(r), x[1] + 0.2 * gauss(r)], vb = [x[0] + 0.2 * gauss(r), x[1] + 0.2 * gauss(r)];
          const zt = logits(Wt, va), pt = soft(zt, S.tt, S.center ? c : null), ps = soft(logits(Ws, vb), ts);
          const f = [vb[0], vb[1], 1];
          for (let q = 0; q < K; q++) { const g = (ps[q] - pt[q]) / (ts * N); for (let d = 0; d < 3; d++) G[d][q] += f[d] * g; zm[q] += zt[q] / N; }
        }
        for (let d = 0; d < 3; d++) for (let q = 0; q < K; q++) { Ws[d][q] -= lr * G[d][q]; Wt[d][q] = S.mom * Wt[d][q] + (1 - S.mom) * Ws[d][q]; }
        if (S.center) for (let q = 0; q < K; q++) c[q] = 0.9 * c[q] + 0.1 * zm[q];
        step++;
      }
    }
    function stats() {
      const rr = rng(3), pm = new Array(K).fill(0); let he = 0; const used = new Set(), M = 400;
      for (let q = 0; q < M; q++) { const cc = centers[q % centers.length], x = [cc[0] + 0.3 * gauss(rr), cc[1] + 0.3 * gauss(rr)], p = soft(logits(Ws, x), ts); he += H(p) / M; p.forEach((v, d) => { pm[d] += v / M; }); used.add(p.indexOf(Math.max(...p))); }
      return { he, hm: H(pm), used: used.size };
    }
    const PCOL = q => [C.accent, C.data, C.ink, C.muted][q % 4];
    function draw() {
      if (S.playing && step < 3000) { train(10); if (step % 50 === 0) hist.push(stats()); }
      const ncOut = root.querySelector("[data-out=nc]"); if (ncOut) ncOut.textContent = Math.round(S.nc);
      const st = stats(), pn = panes(cv, { frac: 0.45, wide: 0.42, narrow: 1.3 }), k = pn.k, nr = pn.narrow;
      // left: the plane coloured by the student's top prototype
      const g = 40, side = g * Math.floor(Math.min(pn.a.w - 10, pn.a.h - 28) / g), A = box(-3.2, 3.2, -3.2, 3.2, Math.round(pn.a.x + (pn.a.w - side) / 2), Math.round(pn.a.y + 22), side, side);
      for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
        const x = [-3.2 + 6.4 * (j + 0.5) / g, 3.2 - 6.4 * (i + 0.5) / g], p = soft(logits(Ws, x), ts), q = p.indexOf(Math.max(...p));
        k.fillStyle = alpha(PCOL(q), 0.12 + 0.35 * (q >= 4) + 0.25 * Math.max(...p)); k.fillRect(A.left + j * side / g, A.top + i * side / g, side / g, side / g);
      }
      const rr = rng(9); centers.forEach(cc => { for (let q = 0; q < 25; q++) dot(k, A.X(cc[0] + 0.3 * gauss(rr)), A.Y(cc[1] + 0.3 * gauss(rr)), 2.2, C.ink); });
      label(k, nr ? "regions: student's top prototype" : "the plane, shaded by the student's top prototype", pn.a.x + 4, pn.a.y + 14, { size: 11 });
      // right: the two entropies over training
      const B = boxIn(pn.b, 0, 3000, 0, Math.log(K) * 1.05, 40, 26, 14, 36);
      axes(k, B, { xs: [0, 1500, 3000], ys: [0, 1, 2], xl: "training step", grid: true });
      label(k, nr ? "entropies (nats)" : "entropy per point (teal) and of the mean (orange)", pn.b.x + 4, pn.b.y + 14, { size: 11 });
      [[Math.log(K), `log ${K}`], [Math.log(centers.length), `log ${centers.length}`]].forEach(([v, t]) => { path(k, B, [[0, v], [3000, v]], C.muted, 1, [4, 4]); label(k, t, B.X(3000) - 4, B.Y(v) - 4, { size: 10, align: "right" }); });
      if (hist.length > 1) { path(k, B, hist.map((h, q) => [50 * (q + 1), h.he]), C.data, 2); path(k, B, hist.map((h, q) => [50 * (q + 1), h.hm]), C.accent, 2); }
      const verdict = st.he > 0.7 * Math.log(K) ? "uniform collapse: every point gets a flat distribution" : st.hm < 0.25 ? "complete collapse: every point goes to one prototype" : st.used < centers.length ? `partial collapse: ${centers.length} clusters share ${st.used} prototypes` : "healthy: confident per point, and the clusters use different prototypes";
      out.innerHTML = `step ${step} · entropy per point <b>${fmt(st.he, 2)}</b>, entropy of the mean <b>${fmt(st.hm, 2)}</b> (log ${centers.length} = ${fmt(Math.log(centers.length), 2)}) · prototypes in use ${st.used} · ${verdict}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Video understanding
  // ======================================================================================

  // Tour: the aperture problem. A grating moves with velocity v; through a circular aperture only the component
  // of v along the grating's normal is visible, and every velocity on the constraint line looks the same.
  L.register("aperture", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { dir: 60, pattern: "edge" }; knobs(root, S, 0); wire(root, S, {}, () => {});
    let t = 0;
    const phi = 20 * Math.PI / 180, n = [Math.cos(phi), Math.sin(phi)], speed = 26;
    function draw(dt) {
      t += (dt || 16) / 1000;
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.5 : 0.46);
      const th = S.dir * Math.PI / 180, v = [speed * Math.cos(th), -speed * Math.sin(th)];
      const cx = nr ? W / 2 : W * 0.3, cy = nr ? H * 0.27 : H / 2, R = Math.min(nr ? W * 0.38 : W * 0.26, (nr ? H * 0.2 : H * 0.42));
      const off = [v[0] * t, v[1] * t], sp = 22;
      k.save(); k.beginPath(); k.arc(cx, cy, R, 0, 7); k.clip();
      k.fillStyle = alpha(C.ink, 0.05); k.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      k.strokeStyle = C.ink; k.lineWidth = 6;
      const grating = (nn, o) => { const d0 = (o[0] * nn[0] + o[1] * nn[1]) % sp; for (let q = -20; q <= 20; q++) { const d = q * sp + d0, px = cx + nn[0] * d, py = cy + nn[1] * d; k.beginPath(); k.moveTo(px - nn[1] * 3 * R, py + nn[0] * 3 * R); k.lineTo(px + nn[1] * 3 * R, py - nn[0] * 3 * R); k.stroke(); } };
      const nv = [n[0], -n[1]];
      grating(nv, off);
      if (S.pattern === "plaid") { k.strokeStyle = alpha(C.accent, 0.8); grating([nv[1], -nv[0]], off); }
      k.restore();
      k.strokeStyle = C.line; k.lineWidth = 2; k.beginPath(); k.arc(cx, cy, R, 0, 7); k.stroke();
      label(k, S.pattern === "plaid" ? "two gratings: the motion is determined" : "a moving grating seen through a hole", nr ? 8 : cx - R, 16, { size: 11 });
      // velocity space
      const vx = nr ? W / 2 : W * 0.75, vy = nr ? H * 0.72 : H / 2, sc = nr ? H * 0.2 / 40 : Math.min(W * 0.4, H) * 0.014;
      k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 1; k.beginPath(); k.moveTo(vx - 40 * sc, vy); k.lineTo(vx + 40 * sc, vy); k.moveTo(vx, vy - 40 * sc); k.lineTo(vx, vy + 40 * sc); k.stroke();
      label(k, nr ? "velocity space" : "velocity space: true (orange) and normal (teal)", nr ? 8 : Math.round(W * 0.55), nr ? Math.round(H * 0.52) - 6 : 16, { size: 11 });
      const vn = v[0] * nv[0] + v[1] * nv[1], tip = [vx + sc * vn * nv[0], vy + sc * vn * nv[1]];
      const arrow = (x1, y1, x2, y2, col, w = 2.2) => { k.strokeStyle = col; k.fillStyle = col; k.lineWidth = w; k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); k.beginPath(); k.moveTo(x2, y2); k.lineTo(x2 - 8 * Math.cos(a - 0.4), y2 - 8 * Math.sin(a - 0.4)); k.lineTo(x2 - 8 * Math.cos(a + 0.4), y2 - 8 * Math.sin(a + 0.4)); k.closePath(); k.fill(); };
      if (S.pattern === "edge") { k.strokeStyle = C.muted; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(tip[0] - nv[1] * 45 * sc, tip[1] + nv[0] * 45 * sc); k.lineTo(tip[0] + nv[1] * 45 * sc, tip[1] - nv[0] * 45 * sc); k.stroke(); k.setLineDash([]); }
      arrow(vx, vy, vx + sc * v[0], vy + sc * v[1], C.accent);
      arrow(vx, vy, tip[0], tip[1], C.data);
      out.innerHTML = `true velocity (orange) at ${Math.round(S.dir)}° · normal component (teal): ${fmt(vn, 1)} px/s` + (S.pattern === "edge" ? " · every velocity on the dashed constraint line produces exactly the same image in the hole: turn the direction slider and watch the stripes, which barely change" : " · with two orientations the two constraint lines cross at a single point: the motion is determined");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // Text: Lucas–Kanade flow on two synthetic frames (a textured blob and a straight edge), in a grid of windows,
  // coloured by the smaller eigenvalue of each window's structure tensor.
  L.register("lk-flow", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { u: 0.6, v: -0.4, noise: 0.002, solve: "minnorm" }; knobs(root, S, 3); wire(root, S, {}, () => {});
    const N = 64;
    const scene = (dx, dy, r) => Array.from({ length: N }, (_, i) => Float64Array.from({ length: N }, (_, j) => {
      const x = j - dx, y = i - dy;
      return Math.exp(-((x - 20) ** 2 + (y - 20) ** 2) / 30) + 1 / (1 + Math.exp(-(x + 0.5 * y - 70) / 1.5)) + (r ? S.noise * gauss(r) : 0);
    }));
    function draw() {
      const r = rng(4), I1 = scene(0, 0, r), I2 = scene(S.u, S.v, r);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.05 : 0.5), cell = Math.floor(Math.min(W - 16, H - 30) / N), ox = Math.round((W - cell * N) / 2), oy = 24;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { k.fillStyle = alpha(C.ink, 0.05 + 0.5 * clamp(I1[i][j], 0, 1)); k.fillRect(ox + j * cell, oy + i * cell, cell, cell); }
      label(k, nr ? "Lucas–Kanade flow per 9×9 window (×10)" : "frame 1, with the Lucas–Kanade flow of each 9×9 window (×10)", nr ? 8 : ox, 16, { size: 11 });
      const g = (A, i, j) => A[clamp(i, 0, N - 1)][clamp(j, 0, N - 1)];
      let worst = 0, nGood = 0, nEdge = 0;
      for (let cy = 6; cy < N - 4; cy += 6) for (let cx = 6; cx < N - 4; cx += 6) {
        let a = 0, b = 0, c = 0, p = 0, q = 0;
        for (let i = cy - 4; i <= cy + 4; i++) for (let j = cx - 4; j <= cx + 4; j++) {
          const ix = (g(I1, i, j + 1) - g(I1, i, j - 1) + g(I2, i, j + 1) - g(I2, i, j - 1)) / 4, iy = (g(I1, i + 1, j) - g(I1, i - 1, j) + g(I2, i + 1, j) - g(I2, i - 1, j)) / 4, it = I2[i][j] - I1[i][j];
          a += ix * ix; b += ix * iy; c += iy * iy; p -= ix * it; q -= iy * it;
        }
        // eigen-decomposition of [[a, b], [b, c]]
        const tr = a + c, det = a * c - b * b, disc = Math.sqrt(Math.max(tr * tr / 4 - det, 0)), l1 = tr / 2 + disc, l2 = tr / 2 - disc;
        if (l1 < 1e-3) continue;
        const e1 = Math.abs(b) > 1e-12 ? [l1 - c, b] : (a >= c ? [1, 0] : [0, 1]), nn = Math.hypot(...e1), u1 = [e1[0] / nn, e1[1] / nn], u2 = [-u1[1], u1[0]];
        let f = [0, 0];
        const add = (uu, l) => { const s2 = (uu[0] * p + uu[1] * q) / l; f = [f[0] + s2 * uu[0], f[1] + s2 * uu[1]]; };
        add(u1, l1); if (S.solve === "full" ? l2 > 1e-12 : l2 > 1e-3) add(u2, l2);
        const conf = clamp(Math.log10(l2 / 1e-5) / 5, 0, 1), col = l2 > 1e-3 ? C.accent : C.data;
        if (l2 > 1e-3) nGood++; else nEdge++;
        worst = Math.max(worst, Math.hypot(f[0], f[1]));
        const x0 = ox + (cx + 0.5) * cell, y0 = oy + (cy + 0.5) * cell, x1 = x0 + 10 * f[0] * cell, y1 = y0 + 10 * f[1] * cell;
        k.strokeStyle = alpha(col, 0.35 + 0.65 * conf); k.lineWidth = 2; k.beginPath(); k.moveTo(x0, y0); k.lineTo(clamp(x1, 0, W), clamp(y1, 0, H)); k.stroke(); dot(k, x0, y0, 1.8, col);
      }
      out.innerHTML = `true flow (${fmt(S.u, 2)}, ${fmt(S.v, 2)}) · <span style="color:${C.accent}">orange</span>: both eigenvalues large (${nGood} windows), full flow recovered · <span style="color:${C.data}">teal</span>: one eigenvalue near 0 (${nEdge} windows on the edge), ` + (S.solve === "full" ? `inverted anyway: with noise ${fmt(S.noise, 3)} the longest arrow is ${fmt(worst, 1)} px, nonsense along the edge` : "only the normal flow is recovered: arrows point across the edge, whatever the true direction") + " · flat windows get no arrow";
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: two trackers on the same noisy, unlabelled detections of objects that cross. A: each track takes
  // the detection nearest its last position. B: constant-velocity Kalman prediction plus best assignment.
  L.register("tracker-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { noise: 0.15, miss: 0.15, speed: 1, playing: 1 }; knobs(root, S, 2);
    const NO = 3, BOX = 10;
    let r, objs, trA, trB, step, swA, swB, ownA, ownB, trailsA, trailsB, dets;
    const reset = () => {
      r = rng(21); step = 0; swA = swB = 0;
      objs = [[1, 2, 0.22, 0.13], [9, 3, -0.2, 0.1], [5, 9, 0.05, -0.24]];
      const init = () => objs.map(o => ({ x: [o[0], o[1], o[2], o[3]], P: [[0.1, 0, 0, 0], [0, 0.1, 0, 0], [0, 0, 0.1, 0], [0, 0, 0, 0.1]] }));
      trA = init(); trB = init(); ownA = [0, 1, 2]; ownB = [0, 1, 2]; trailsA = [[], [], []]; trailsB = [[], [], []]; dets = [];
    };
    wire(root, S, { reset, play: () => { S.playing = S.playing ? 0 : 1; root.querySelector("[data-act=play]").textContent = S.playing ? "Pause" : "Run"; } });
    reset();
    const mm = (A, B) => A.map(row => B[0].map((_, j) => row.reduce((s2, v, q) => s2 + v * B[q][j], 0)));
    const T_ = A => A[0].map((_, j) => A.map(row => row[j]));
    const F = [[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]];
    const perms = n => n <= 1 ? [[0]] : perms(n - 1).flatMap(p => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
    function assign(pred, d) {   // tracks -> detection index (or -1), minimising total distance, with a gate
      let best = Infinity, bestA = pred.map(() => -1);
      const nd = d.length;
      // try every injective map from tracks to detections-or-none
      const rec = (i, used, cost, cur) => {
        if (cost >= best) return;
        if (i === pred.length) { best = cost; bestA = cur.slice(); return; }
        for (let j = -1; j < nd; j++) {
          if (j >= 0 && used.has(j)) continue;
          const c = j < 0 ? 1.5 : Math.hypot(pred[i][0] - d[j][0], pred[i][1] - d[j][1]);
          if (j >= 0 && c > 2.5) continue;
          if (j >= 0) used.add(j); cur[i] = j; rec(i + 1, used, cost + c, cur); if (j >= 0) used.delete(j);
        }
      };
      rec(0, new Set(), 0, new Array(pred.length).fill(-1));
      return bestA;
    }
    function tick1() {
      // move the objects, bouncing off the walls
      objs.forEach(o => { o[0] += o[2] * S.speed; o[1] += o[3] * S.speed; if (o[0] < 0 || o[0] > BOX) o[2] *= -1; if (o[1] < 0 || o[1] > BOX) o[3] *= -1; });
      dets = objs.filter(() => r() > S.miss).map(o => [o[0] + S.noise * gauss(r), o[1] + S.noise * gauss(r)]);
      dets.sort(() => r() - 0.5);
      // A: nearest detection to the last position
      const aA = assign(trA.map(t => t.x), dets); trA.forEach((t, i) => { if (aA[i] >= 0) t.x = [dets[aA[i]][0], dets[aA[i]][1], 0, 0]; });
      // B: Kalman predict, assign, update
      trB.forEach(t => { t.x = F.map(row => row.reduce((s2, v, q) => s2 + v * t.x[q], 0)); t.P = mm(mm(F, t.P), T_(F)).map((row, i) => row.map((v, j) => v + (i === j ? 0.002 : 0))); });
      const aB = assign(trB.map(t => t.x), dets);
      trB.forEach((t, i) => {
        if (aB[i] < 0) return;
        const z = dets[aB[i]], Rn = S.noise * S.noise + 1e-4, Sm = [[t.P[0][0] + Rn, t.P[0][1]], [t.P[1][0], t.P[1][1] + Rn]], dt = Sm[0][0] * Sm[1][1] - Sm[0][1] * Sm[1][0];
        const Si = [[Sm[1][1] / dt, -Sm[0][1] / dt], [-Sm[1][0] / dt, Sm[0][0] / dt]], K = t.P.map(row => [row[0] * Si[0][0] + row[1] * Si[1][0], row[0] * Si[0][1] + row[1] * Si[1][1]]);
        const y = [z[0] - t.x[0], z[1] - t.x[1]]; t.x = t.x.map((v, q) => v + K[q][0] * y[0] + K[q][1] * y[1]);
        t.P = t.P.map((row, a) => row.map((v, b) => v - K[a][0] * t.P[0][b] - K[a][1] * t.P[1][b]));
      });
      // identity bookkeeping: which true object is each track on?
      const own = tr => tr.map(t => { let bi = 0, bd = Infinity; objs.forEach((o, q) => { const d = Math.hypot(o[0] - t.x[0], o[1] - t.x[1]); if (d < bd) { bd = d; bi = q; } }); return bi; });
      const oA = own(trA), oB = own(trB);
      oA.forEach((v, i) => { if (v !== ownA[i]) swA++; }); oB.forEach((v, i) => { if (v !== ownB[i]) swB++; }); ownA = oA; ownB = oB;
      trA.forEach((t, i) => { trailsA[i].push([t.x[0], t.x[1]]); if (trailsA[i].length > 40) trailsA[i].shift(); });
      trB.forEach((t, i) => { trailsB[i].push([t.x[0], t.x[1]]); if (trailsB[i].length > 40) trailsB[i].shift(); });
      step++;
    }
    let acc = 0;
    function draw(dt) {
      if (S.playing) { acc += dt || 16; while (acc > 60) { tick1(); acc -= 60; } }
      const pn = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9 }), k = pn.k;
      const TC = [C.accent, C.data, C.ink];
      [[pn.a, trailsA, trA, "A: nearest detection", swA], [pn.b, trailsB, trB, narrowOf(cv) ? "B: Kalman + assignment" : "B: Kalman prediction + assignment", swB]].forEach(([P, trails, tr, name, sw]) => {
        const side = Math.min(P.w - 10, P.h - 30), B = box(-0.5, BOX + 0.5, -0.5, BOX + 0.5, P.x + (P.w - side) / 2, P.y + 24, side, side);
        k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
        label(k, `${name} · ${sw} switches`, P.x + 4, P.y + 14, { size: 11 });
        dets.forEach(d => dot(k, B.X(d[0]), B.Y(d[1]), 3, alpha(C.ink, 0.35)));
        objs.forEach(o => { k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1; k.beginPath(); k.arc(B.X(o[0]), B.Y(o[1]), 7, 0, 7); k.stroke(); });
        trails.forEach((tl, i) => { if (tl.length > 1) path(k, B, tl, alpha(TC[i], 0.7), 2); });
        tr.forEach((t, i) => dot(k, B.X(t.x[0]), B.Y(t.x[1]), 4.5, TC[i]));
      });
      out.innerHTML = `step ${step} · identity switches (a track jumping to a different object): <b>A ${swA}</b>, <b>B ${swB}</b> · circles: true objects; grey dots: this step's detections (unlabelled, noise ${fmt(S.noise, 2)}, ${Math.round(100 * S.miss)}% missed); coloured: the three tracks and their trails`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ======================================================================================
  // Neural fields and 3D
  // ======================================================================================
  // A flatland scene in [-1, 1]^2 (y up): two discs and a bar, density 8 inside, each with its own grey level.
  function nfTrue(x, y) {
    const d1 = (x + 0.35) ** 2 + (y - 0.3) ** 2 < 0.0625, d2 = (x - 0.4) ** 2 + (y + 0.2) ** 2 < 0.09, bar = Math.abs(x - 0.1) < 0.5 && Math.abs(y - 0.55) < 0.08;
    return [d1 || d2 || bar ? 8 : 0, d1 ? 0.9 : d2 ? 0.35 : 0.65];
  }
  const grey = v => { const g = Math.round(255 * clamp(v, 0, 1)); return `rgb(${g},${g},${g})`; };
  // A flatland camera at angle a on the circle of radius 2.5, looking at the origin: NP unit ray directions.
  function nfCam(a, NP, fov = 0.45) {
    const o = [2.5 * Math.cos(a), 2.5 * Math.sin(a)], f = [-Math.cos(a), -Math.sin(a)], sd = [-f[1], f[0]];
    const dirs = Array.from({ length: NP }, (_, p) => { const s = -fov + 2 * fov * p / (NP - 1), d = [f[0] + s * sd[0], f[1] + s * sd[1]], n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; });
    return { o, dirs };
  }
  // NeRF's quadrature along one ray, NS samples on t in [1, 4]; field(x, y) -> [sigma, colour]. Background is black.
  function nfRay(o, d, field, NS = 96) {
    let T = 1, Cc = 0; const dt = 3 / NS;
    for (let i = 0; i < NS; i++) { const t = 1 + (i + 0.5) * dt, f = field(o[0] + t * d[0], o[1] + t * d[1]), a = 1 - Math.exp(-f[0] * dt); Cc += T * a * f[1]; T *= 1 - a; }
    return Cc;
  }
  // Draws the true scene into a pixel square (x0, y0, side) covering [-r, r]^2, as cells.
  function nfDrawScene(k, x0, y0, side, r, field, n = 64) {
    const cell = side / n;
    k.fillStyle = "#0d0d0d"; k.fillRect(x0, y0, side, side);   // black, like the renderer's background
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = -r + (j + 0.5) * 2 * r / n, y = r - (i + 0.5) * 2 * r / n, f = field(x, y), op = 1 - Math.exp(-f[0] * 0.3);
      if (op < 0.02) continue;
      k.globalAlpha = op; k.fillStyle = grey(f[1]); k.fillRect(Math.floor(x0 + j * cell), Math.floor(y0 + i * cell), Math.ceil(cell) + 1, Math.ceil(cell) + 1);
    }
    k.globalAlpha = 1; k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x0, y0, side, side);
  }
  function nfStrip(k, vals, x0, y0, w, h) {
    const cw = w / vals.length;
    vals.forEach((v, p) => { k.fillStyle = grey(v); k.fillRect(Math.floor(x0 + p * cw), y0, Math.ceil(cw) + 1, h); });
    k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x0, y0, w, h);
  }

  // Tour: a ring of flatland cameras around the scene. Each photo is a 1-D strip, one pixel per ray; the stack of
  // all 24 strips is the whole training set of a radiance field.
  L.register("nf-cameras", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { angle: 30 }; knobs(root, S, 0);
    const NP = 48, NV = 24, strips = Array.from({ length: NV }, (_, v) => { const c = nfCam(2 * Math.PI * v / NV, NP); return c.dirs.map(d => nfRay(c.o, d, nfTrue)); });
    function draw() {
      const pn = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.75 }), k = pn.k, P = pn.a, Q = pn.b;
      const side = Math.floor(Math.min(P.w - 8, P.h - 24)), x0 = Math.round(P.x + (P.w - side) / 2), y0 = P.y + 20, R = 2.8;
      const B = box(-R, R, -R, R, x0, y0, side, side);
      nfDrawScene(k, x0, y0, side, R, nfTrue, 96);
      label(k, "the scene and one camera", P.x + 4, P.y + 12, { size: 11 });
      const a = S.angle * Math.PI / 180, cam = nfCam(a, NP), vals = cam.dirs.map(d => nfRay(cam.o, d, nfTrue));
      for (let v = 0; v < NV; v++) { const b = 2 * Math.PI * v / NV; dot(k, B.X(2.5 * Math.cos(b)), B.Y(2.5 * Math.sin(b)), 2, "#9a9a9a"); }
      k.lineWidth = 1;
      cam.dirs.forEach((d, p) => { if (p % 3) return; k.strokeStyle = alpha(C.accent, 0.35); k.beginPath(); k.moveTo(B.X(cam.o[0]), B.Y(cam.o[1])); k.lineTo(B.X(cam.o[0] + 4 * d[0]), B.Y(cam.o[1] + 4 * d[1])); k.stroke(); });
      dot(k, B.X(cam.o[0]), B.Y(cam.o[1]), 5, C.accent);
      // right: this camera's photo, then the stack of all 24
      const w = Math.floor(Math.min(Q.w - 70, 420)), sx = Math.round(Q.x + 60);
      label(k, "this camera's photo (1-D)", sx, Q.y + 12, { size: 11 });
      nfStrip(k, vals, sx, Q.y + 18, w, 22);
      label(k, pn.narrow ? "all 24 photos, one per row" : "all 24 training photos, one per row", sx, Q.y + 64, { size: 11 });
      const rh = Math.max(3, Math.floor((Q.h - 80) / NV));
      strips.forEach((st, v) => { nfStrip(k, st, sx, Q.y + 70 + v * rh, w, rh); if (v % 6 === 0) label(k, `${v * 15}°`, sx - 6, Q.y + 70 + v * rh + rh - 1, { size: 10, align: "right" }); });
      const near = Math.round((((S.angle % 360) + 360) % 360) / 15) % NV;
      k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(sx - 1, Q.y + 70 + near * rh - 1, w + 2, rh + 2);
      out.innerHTML = `camera at ${Math.round(S.angle)}° · each pixel is the colour accumulated along one ray (orange) · a radiance field is fitted so that rendering it reproduces every row of the stack, then rendered from angles in between`;
    }
    wire(root, S, {}, () => {});
    return { el: root, tick() { draw(); } };
  });

  // Text: regression with random Fourier features gamma(x) = (sin 2 pi b x, cos 2 pi b x), b ~ N(0, s^2), fitted to
  // 64 samples. Small s blurs; large s fits the samples and puts noise between them.
  L.register("fourier-features", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: 4, m: 64 }; knobs(root, S, 1); wire(root, S, {}, () => {});
    const f = x => Math.sin(2 * Math.PI * x) + 0.5 * Math.sin(12 * Math.PI * x + 1);
    const xs = Array.from({ length: 64 }, (_, i) => -1 + (i + 0.5) / 32), ys = xs.map(f);
    let key = "", model = null;
    function solve() {
      const r = rng(7), m = S.m, b = Array.from({ length: m }, () => S.s * gauss(r));
      const feat = x => { const v = []; b.forEach(bb => { v.push(Math.sin(2 * Math.PI * bb * x), Math.cos(2 * Math.PI * bb * x)); }); return v; };
      const Phi = xs.map(feat), n = xs.length, K = Phi.map(p => Phi.map(q => p.reduce((s2, v, i) => s2 + v * q[i], 0)));
      for (let i = 0; i < n; i++) K[i][i] += 1e-3;
      // solve K alpha = y by Gaussian elimination with partial pivoting
      const A = K.map((row, i) => [...row, ys[i]]);
      for (let c = 0; c < n; c++) {
        let piv = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
        [A[c], A[piv]] = [A[piv], A[c]];
        for (let i = c + 1; i < n; i++) { const t = A[i][c] / A[c][c]; for (let j = c; j <= n; j++) A[i][j] -= t * A[c][j]; }
      }
      const al = new Array(n).fill(0);
      for (let i = n - 1; i >= 0; i--) { let s2 = A[i][n]; for (let j = i + 1; j < n; j++) s2 -= A[i][j] * al[j]; al[i] = s2 / A[i][i]; }
      const w = new Array(2 * m).fill(0); Phi.forEach((p, i) => p.forEach((v, j) => { w[j] += al[i] * v; }));
      const g = x => feat(x).reduce((s2, v, j) => s2 + v * w[j], 0);
      let tr = 0, te = 0; xs.forEach((x, i) => { tr += (g(x) - ys[i]) ** 2; });
      const N = 600; for (let i = 0; i < N; i++) { const x = -1 + 2 * i / (N - 1); te += (g(x) - f(x)) ** 2; }
      model = { g, tr: tr / n, te: te / N };
    }
    function draw() {
      const kk = `${S.s}|${S.m}`; if (kk !== key) { key = kk; solve(); }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.42), B = box(-1, 1, -2, 2, 40, 18, W - 54, H - 54);
      axes(k, B, { xs: [-1, -0.5, 0, 0.5, 1], ys: [-1.5, 0, 1.5], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "x", grid: true });
      curve(k, B, f, -1, 1, alpha(C.ink, 0.35), 1.5, { n: 600 });
      curve(k, B, model.g, -1, 1, C.accent, 2, { n: 800 });
      xs.forEach((x, i) => dot(k, B.X(x), B.Y(ys[i]), 2.6, C.data));
      label(k, `${S.m} random frequencies, scale s = ${fmt(S.s, 1)}`, B.left + 6, 14, { size: 11 });
      const verdict = model.te > 5 * model.tr + 0.02 ? (model.tr < 0.01 ? "fits the samples but not the gaps: frequencies above the sampling rate" : "underfits") : model.te > 0.05 ? "too smooth: the fine wiggle is missing" : "good fit everywhere";
      out.innerHTML = `grey: true signal · teal: the 64 samples · orange: fit · MSE on the samples ${fmt(model.tr, 4)}, between them ${fmt(model.te, 4)} · ${verdict}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text (rigour): density, transmittance and weights along one ray, with the quadrature's sample count.
  L.register("ray-weights", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { angle: 200, pix: 4, n: 24 }; knobs(root, S, 0); wire(root, S, {}, () => {});
    function draw() {
      const pn = panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.6 }), k = pn.k, P = pn.a, Q = pn.b;
      const a = S.angle * Math.PI / 180, o = [2.5 * Math.cos(a), 2.5 * Math.sin(a)], fw = [-Math.cos(a), -Math.sin(a)], sd = [-fw[1], fw[0]];
      const ps = S.pix * 0.45 / 24; let d = [fw[0] + ps * sd[0], fw[1] + ps * sd[1]]; const nn = Math.hypot(d[0], d[1]); d = [d[0] / nn, d[1] / nn];
      const N = Math.round(S.n), dt = 3 / N, samp = [];
      let T = 1, Cc = 0;
      for (let i = 0; i < N; i++) { const t = 1 + (i + 0.5) * dt, f = nfTrue(o[0] + t * d[0], o[1] + t * d[1]), al = 1 - Math.exp(-f[0] * dt), w = T * al; samp.push({ t, T, w, s: f[0] }); Cc += w * f[1]; T *= 1 - al; }
      const exact = nfRay(o, d, nfTrue, 6000);
      const side = Math.floor(Math.min(P.w - 8, P.h - 24)), x0 = Math.round(P.x + (P.w - side) / 2), y0 = P.y + 20, R = 2.7, B = box(-R, R, -R, R, x0, y0, side, side);
      nfDrawScene(k, x0, y0, side, R, nfTrue, 80);
      label(k, "one ray through the scene", P.x + 4, P.y + 12, { size: 11 });
      k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.X(o[0]), B.Y(o[1])); k.lineTo(B.X(o[0] + 4 * d[0]), B.Y(o[1] + 4 * d[1])); k.stroke();
      dot(k, B.X(o[0]), B.Y(o[1]), 4.5, C.accent);
      const wmax = Math.max(1e-9, ...samp.map(q => q.w));
      samp.forEach(q => dot(k, B.X(o[0] + q.t * d[0]), B.Y(o[1] + q.t * d[1]), 1.5 + 3.5 * q.w / wmax, q.w > 0.01 ? C.data : alpha(C.muted, 0.7)));
      const Bp = boxIn(Q, 1, 4, 0, 1.05, 40, 22, 14, 40);
      axes(k, Bp, { xs: [1, 2, 3, 4], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "distance t along the ray", grid: true });
      // density (scaled), transmittance (step), weights (bars)
      k.fillStyle = alpha(C.ink, 0.12);
      for (let i = 0; i < 400; i++) { const t = 1 + 3 * i / 400, f = nfTrue(o[0] + t * d[0], o[1] + t * d[1]); if (f[0] > 0) k.fillRect(Bp.X(t), Bp.Y(1), Bp.width / 400 + 0.6, Bp.Y(0) - Bp.Y(1)); }
      const bw = Math.max(1, Bp.width / N * 0.7);
      samp.forEach(q => { k.fillStyle = C.data; const h = Bp.Y(0) - Bp.Y(q.w); k.fillRect(Bp.X(q.t) - bw / 2, Bp.Y(q.w), bw, h); });
      const Tp = []; samp.forEach(q => { Tp.push([q.t - dt / 2, q.T], [q.t + dt / 2, q.T]); });
      path(k, Bp, Tp, C.accent, 2);
      label(k, narrowOf(cv) ? "grey: object · orange: T · teal: w" : "grey: inside an object · orange: transmittance T · teal: weights w", Bp.left, Q.y + 12, { size: 11 });
      const sumw = samp.reduce((s2, q) => s2 + q.w, 0);
      out.innerHTML = `${N} samples · rendered colour ${fmt(Cc, 4)}, exact ${fmt(exact, 4)} (error ${fmt(Math.abs(Cc - exact), 4)}) · weights sum to ${fmt(sumw, 4)}, light reaching the background ${fmt(T, 4)}, total ${fmt(sumw + T, 6)} · the weights are a distribution over where the ray stops`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: fit a flatland radiance field (a G x G grid of density and colour, bilinear) to V photos by gradient
  // descent through the volume renderer, and watch new viewpoints.
  L.register("radiance-field-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { views: 8, grid: 32, test: 100, playing: 1 }; knobs(root, S, 0);
    const NP = 40, NS = 64, dt = 3 / NS;
    let G, A, Bc, mA, vA, mB, vB, step, data, hist, tests;
    const sp = z => z > 20 ? z : Math.log1p(Math.exp(z)), sg = z => 1 / (1 + Math.exp(-z));
    function prep(angle) {   // bilinear indices and weights of every sample of every ray, and the true photo
      const cam = nfCam(angle, NP), idx = new Int32Array(NP * NS * 4), wt = new Float64Array(NP * NS * 4), target = new Float64Array(NP);
      cam.dirs.forEach((d, p) => {
        target[p] = nfRay(cam.o, d, nfTrue);
        for (let i = 0; i < NS; i++) {
          const t = 1 + (i + 0.5) * dt, x = cam.o[0] + t * d[0], y = cam.o[1] + t * d[1];
          const u = clamp((x + 1) / 2 * (G - 1), 0, G - 1 - 1e-9), v = clamp((1 - y) / 2 * (G - 1), 0, G - 1 - 1e-9), j0 = Math.floor(u), i0 = Math.floor(v), fu = u - j0, fv = v - i0, q = (p * NS + i) * 4;
          const out2 = x < -1 || x > 1 || y < -1 || y > 1;
          idx[q] = i0 * G + j0; idx[q + 1] = i0 * G + j0 + 1; idx[q + 2] = (i0 + 1) * G + j0; idx[q + 3] = (i0 + 1) * G + j0 + 1;
          const m = out2 ? 0 : 1; wt[q] = m * (1 - fu) * (1 - fv); wt[q + 1] = m * fu * (1 - fv); wt[q + 2] = m * (1 - fu) * fv; wt[q + 3] = m * fu * fv;
        }
      });
      return { idx, wt, target };
    }
    const reset = () => {
      G = S.grid; A = new Float64Array(G * G).fill(-2); Bc = new Float64Array(G * G); mA = new Float64Array(G * G); vA = new Float64Array(G * G); mB = new Float64Array(G * G); vB = new Float64Array(G * G);
      step = 0; hist = [];
      data = Array.from({ length: S.views }, (_, v) => prep(2 * Math.PI * v / S.views));
      tests = Array.from({ length: 8 }, (_, v) => prep(2 * Math.PI * (v + 0.37) / 8));
    };
    wire(root, S, { reset, play: () => { S.playing = S.playing ? 0 : 1; root.querySelector("[data-act=play]").textContent = S.playing ? "Pause" : "Train"; } }, reset);
    root.querySelectorAll("input[data-k=views], input[data-k=grid]").forEach(el => el.addEventListener("change", reset));
    reset();
    // forward (and optionally backward) for one view; returns the rendered photo
    const gA = () => new Float64Array(G * G);
    function render(D, grads) {
      const img = new Float64Array(NP), sig = new Float64Array(NS), col = new Float64Array(NS), Ts = new Float64Array(NS), al = new Float64Array(NS), za = new Float64Array(NS);
      let loss = 0;
      for (let p = 0; p < NP; p++) {
        let T = 1, Cc = 0;
        for (let i = 0; i < NS; i++) {
          const q = (p * NS + i) * 4; let a = 0, b = 0;
          for (let c = 0; c < 4; c++) { const w = D.wt[q + c]; if (w) { a += w * A[D.idx[q + c]]; b += w * Bc[D.idx[q + c]]; } }
          const ws = D.wt[q] + D.wt[q + 1] + D.wt[q + 2] + D.wt[q + 3];
          sig[i] = ws ? sp(a) : 0; col[i] = sg(b); za[i] = a; al[i] = 1 - Math.exp(-sig[i] * dt); Ts[i] = T; Cc += T * al[i] * col[i]; T *= 1 - al[i];
        }
        img[p] = Cc; const e = Cc - D.target[p]; loss += e * e;
        if (!grads) continue;
        const dC = 2 * e / (NP * data.length);
        let after = 0;
        for (let i = NS - 1; i >= 0; i--) {
          const w = Ts[i] * al[i], dsig = dC * dt * (Ts[i] * (1 - al[i]) * col[i] - after), dcol = dC * w;
          after += w * col[i];
          const da = dsig * sg(za[i]), db = dcol * col[i] * (1 - col[i]), q = (p * NS + i) * 4;
          for (let c = 0; c < 4; c++) { const ww = D.wt[q + c]; if (ww) { grads[0][D.idx[q + c]] += ww * da; grads[1][D.idx[q + c]] += ww * db; } }
        }
      }
      return { img, mse: loss / NP };
    }
    function train() {
      const g = [gA(), gA()]; data.forEach(D => render(D, g)); step++;
      [[A, g[0], mA, vA], [Bc, g[1], mB, vB]].forEach(([P, gg, m, v]) => { for (let i = 0; i < P.length; i++) { m[i] = 0.9 * m[i] + 0.1 * gg[i]; v[i] = 0.999 * v[i] + 0.001 * gg[i] * gg[i]; P[i] -= 0.05 * m[i] / (1 - 0.9 ** step) / (Math.sqrt(v[i] / (1 - 0.999 ** step)) + 1e-8); } });
      if (step % 10 === 1) {
        const psnr = m => 10 * Math.log10(1 / Math.max(m, 1e-10));
        const tr = data.reduce((s2, D) => s2 + render(D).mse, 0) / data.length, te = tests.reduce((s2, D) => s2 + render(D).mse, 0) / tests.length;
        hist.push([step, psnr(tr), psnr(te)]);
      }
    }
    function draw() {
      if (S.playing && step < 1500) { const t0 = performance.now(); do train(); while (performance.now() - t0 < 12 && step < 1500); }
      const nr = narrowOf(cv), cw = cv.clientWidth || 300, sideN = Math.floor((cw - 16) / 2);
      const pn = nr ? (() => { const { k, W, H } = fit(cv, (sideN + 30 + 24 + 250) / cw); return { k, a: { x: 0, y: 0, w: W, h: sideN + 30 }, b: { x: 0, y: sideN + 54, w: W, h: 250 } }; })() : panes(cv, { frac: 0.52, wide: 0.5 }), k = pn.k, P = pn.a, Q = pn.b;
      const side = Math.floor(Math.min((P.w - 16) / 2, P.h - 30)), y0 = P.y + 22, xa = Math.round(P.x), xb = Math.round(P.x + side + 16);
      nfDrawScene(k, xa, y0, side, 1, nfTrue, 64);
      label(k, nr ? `true · ${S.views} cameras` : `true scene · ${S.views} cameras`, xa, P.y + 12, { size: 11 });
      for (let v = 0; v < S.views; v++) { const b = 2 * Math.PI * v / S.views; dot(k, xa + side / 2 + side * 0.48 * Math.cos(b), y0 + side / 2 - side * 0.48 * Math.sin(b), 2.5, C.accent); }
      const learned = (x, y) => { const u = clamp((x + 1) / 2 * (G - 1), 0, G - 1 - 1e-9), v = clamp((1 - y) / 2 * (G - 1), 0, G - 1 - 1e-9), j = Math.round(u), i = Math.round(v); return [sp(A[i * G + j]), sg(Bc[i * G + j])]; };
      nfDrawScene(k, xb, y0, side, 1, learned, G);
      label(k, nr ? `learned · step ${step}` : `learned ${G}×${G} grid · step ${step}`, xb, P.y + 12, { size: 11 });
      // right: a new viewpoint, true vs rendered, and the PSNR history
      const ta = S.test * Math.PI / 180, D = prep(ta), r = render(D), w = Math.floor(Q.w - 70), sx = Math.round(Q.x + 62);
      label(k, `new viewpoint at ${Math.round(S.test)}°`, sx, Q.y + 12, { size: 11 });
      label(k, "true", sx - 6, Q.y + 34, { size: 10, align: "right" }); nfStrip(k, D.target, sx, Q.y + 20, w, 20);
      label(k, "render", sx - 6, Q.y + 60, { size: 10, align: "right" }); nfStrip(k, r.img, sx, Q.y + 46, w, 20);
      const Bh = box(0, 1500, 5, 50, sx, Q.y + 104, w, Q.h - 142);
      axes(k, Bh, { xs: [0, 500, 1000, 1500], ys: [10, 20, 30, 40, 50], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "step", yl: "PSNR (dB)", grid: true });
      if (hist.length > 1) { path(k, Bh, hist.map(h => [h[0], h[1]]), C.accent, 2); path(k, Bh, hist.map(h => [h[0], h[2]]), C.data, 2); }
      const last = hist[hist.length - 1] || [0, 0, 0];
      out.innerHTML = `PSNR on the <span style="color:${C.accent}">${S.views} training views ${fmt(last[1], 1)} dB</span>, on <span style="color:${C.data}">8 new viewpoints ${fmt(last[2], 1)} dB</span> · this view's MSE ${fmt(r.mse, 4)}` + (step >= 1500 ? " · finished: press Reset to train again" : "");
    }
    return { el: root, tick() { draw(); } };
  });
  L.register("ocr-runs", root => {
    const select = root.querySelector("select"), out = root.querySelector("[data-role=readout]");
    function update() {
      const chars = [...select.value], path = [];
      chars.forEach((ch, i) => {
        if (i && ch === chars[i - 1]) path.push("blank");
        path.push(ch);
      });
      out.textContent = path.join(" · ") + " → " + select.value +
        ". Minimum frames: " + path.length + " (" + chars.length + " letters, " + (path.length - chars.length) + " separating blanks).";
    }
    select.addEventListener("change", update);
    update();
    return { el: root, tick() {} };
  });

})();
