// Tour and playground figures for the computing-systems chapters: GPUs and memory, roofline analysis,
// GPU kernels, ML hardware and parallel training. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lg = v => Math.log10(Math.max(v, 1e-300));
  const e10 = v => { const e = Math.round(v); return e === 0 ? "1" : e === 1 ? "10" : e === -1 ? "0.1" : `1e${e}`; };
  function tall(P, f, gap = 26) { if (P.narrow) { const h = (P.H - gap) * f; P.a = { x: 0, y: 0, w: P.W, h }; P.b = { x: 0, y: h + gap, w: P.W, h: P.H - gap - h }; } return P; }
  function rect(k, x, y, w, h, fill, stroke, lw = 1) { if (fill) { k.fillStyle = fill; k.fillRect(x, y, w, h); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = lw; k.strokeRect(x, y, w, h); } }
  function arrow(k, x0, y0, x1, y1, color, lw = 1.5) {
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0), s = 6; k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - s * Math.cos(a - 0.4), y1 - s * Math.sin(a - 0.4)); k.lineTo(x1 - s * Math.cos(a + 0.4), y1 - s * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  const si = (v, u) => { const p = [[1e15, "P"], [1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"]]; for (const [d, s] of p) if (Math.abs(v) >= d) return `${(v / d).toPrecision(3)} ${s}${u}`; return `${v.toPrecision(3)} ${u}`; };
  const HW = {
    a100: { name: "A100", peak: 312e12, bw: 2.04e12, cap: 80e9, watts: 400 },
    h100: { name: "H100", peak: 989e12, bw: 3.35e12, cap: 80e9, watts: 700 },
    b200: { name: "B200", peak: 2250e12, bw: 8.0e12, cap: 180e9, watts: 1000 },
  };

  // ---------- GPUs and memory tour: fusing elementwise kernels ----------
  L.register("fusion-traffic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 4, mode: "unfused", t: 0 }; knobs(root, S, 0); wire(root, S, {}, () => { S.t = 0; });
    const bytes = 4096 * 4096 * 2, us = bytes / 3.35e12 * 1e6; // one read or one write of the tensor, in microseconds
    function draw(dt) {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.85 : 0.36), kk = Math.round(S.k);
      const unf = S.mode === "unfused", total = unf ? 2 * kk * us : 2 * us, tmax = 2 * 8 * us;
      S.t = reduced() ? total : (S.t + Math.max(0, dt || 0) / 1000 * 40) % (total + 25);
      const B = box(0, tmax, 0, 3, narrow ? 80 : 92, 30, W - (narrow ? 92 : 110), H - 86);
      const lane = (i, name) => { const y = B.Y(3 - i) + 6, h = B.height / 3 - 12; label(k, name, B.left - 8, y + h / 2, { align: "right", base: "middle", size: 11 }); k.strokeStyle = alpha(C.line, 0.7); k.beginPath(); k.moveTo(B.left, y + h + 6); k.lineTo(B.left + B.width, y + h + 6); k.stroke(); return { y, h }; };
      const rd = lane(0, "read HBM"), cp = lane(1, "compute"), wr = lane(2, "write HBM");
      const bar = (ln, t0, t1, col) => { const x0 = B.X(Math.min(t0, S.t)), x1 = B.X(Math.min(t1, S.t)); if (x1 > x0) rect(k, x0, ln.y, x1 - x0, ln.h, col); rect(k, B.X(t0), ln.y, B.X(t1) - B.X(t0), ln.h, null, alpha(C.ink, 0.25)); };
      if (unf) for (let i = 0; i < kk; i++) { const t0 = 2 * i * us; bar(rd, t0, t0 + us, C.data); bar(cp, t0 + us, t0 + us + 0.15, C.accent); bar(wr, t0 + us + 0.15, t0 + 2 * us, alpha(C.data, 0.6)); }
      else { bar(rd, 0, us, C.data); for (let i = 0; i < kk; i++) bar(cp, us + i * 0.15, us + (i + 1) * 0.15, C.accent); bar(wr, us + kk * 0.15, 2 * us + kk * 0.15, alpha(C.data, 0.6)); }
      axes(k, B, { xs: [0, 40, 80, 120, 160, 200, 240, 280, 320].filter(x => x <= tmax && (!narrow || x % 80 === 0)), xl: "time (µs) →" });
      label(k, unf ? (narrow ? `${kk} kernels, each a full HBM round trip` : `${kk} separate kernels: each reads the tensor from HBM and writes it back`) : (narrow ? `one fused kernel: read once, write once` : `one fused kernel: read once, apply ${kk} ops in registers, write once`), narrow ? 8 : B.left, 16, { size: 11 });
      out.innerHTML = `a 4096×4096 bf16 tensor is ${(bytes / 1e6).toFixed(1)} MB, ${us.toFixed(1)} µs to read or write at 3.35 TB/s · ${kk} elementwise op${kk > 1 ? "s" : ""}, ${unf ? "unfused" : "fused"}: <b>${(unf ? 2 * kk * us : 2 * us).toFixed(0)} µs</b> of memory traffic; the arithmetic itself takes about 0.1 µs per op`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- GPUs and memory playground: tiled matrix multiplication ----------
  L.register("tile-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lt: 3, step: 0, playing: true }; const n = 32; knobs(root, S, 0);
    const sync = () => root.querySelectorAll('[data-act="play"]').forEach(b => { b.textContent = S.playing ? "Pause" : "Play"; });
    wire(root, S, { play: () => { S.playing = !S.playing; sync(); }, reset: () => { S.step = 0; S.playing = true; sync(); } });
    root.querySelectorAll("input[data-k=lt]").forEach(el => el.addEventListener("input", () => { S.step = 0; }));
    function draw(dt) {
      const t = 2 ** Math.round(S.lt), nb = n / t, steps = nb * nb * nb;
      if (S.playing) { S.step += Math.max(0, dt || 0) / 1000 * Math.max(2, steps / 12); if (S.step >= steps) { S.step = steps; S.playing = false; sync(); } }
      if (reduced()) S.step = steps;
      const st = Math.min(Math.floor(S.step), steps - 1), done = Math.floor(S.step);
      const bi = Math.floor(st / (nb * nb)), bj = Math.floor(st / nb) % nb, bk = st % nb;
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 1.05 : 0.5);
      const g = Math.min((W - 40) / 2.25, (H - 60) / 2.25), cell = g / n, ox = (W - 2.25 * g) / 2 + 1.25 * g, oy = 30 + 1.25 * g;
      const mat = (x, y, name) => { rect(k, x, y, g, g, alpha(C.ink, 0.04), C.line); label(k, name, x + g / 2, y + g / 2, { align: "center", base: "middle", size: 14, color: alpha(C.ink, 0.25) }); };
      const Ax = ox - 1.25 * g, Ay = oy, Bx = ox, By = oy - 1.25 * g;
      mat(Ax, Ay, "A"); mat(Bx, By, "B"); mat(ox, oy, "C");
      // finished C tiles
      for (let q = 0; q < Math.floor(done / nb); q++) { const i = Math.floor(q / nb), j = q % nb; rect(k, ox + j * t * cell, oy + i * t * cell, t * cell, t * cell, alpha(C.accent, 0.35)); }
      rect(k, Ax + bk * t * cell, Ay + bi * t * cell, t * cell, t * cell, alpha(C.data, 0.7), C.data, 1.5);
      rect(k, Bx + bj * t * cell, By + bk * t * cell, t * cell, t * cell, alpha(C.data, 0.7), C.data, 1.5);
      rect(k, ox + bj * t * cell, oy + bi * t * cell, t * cell, t * cell, alpha(C.accent, 0.8), C.accent, 1.5);
      label(k, `n = ${n}, tiles ${t}×${t}`, 8, 18, { size: 11 });
      const words = 2 * n ** 3 / t + 2 * n * n, sofar = Math.floor(done / nb) * 2 * t * t + done * 2 * t * t;
      out.innerHTML = `tile ${t}×${t}: fast memory must hold 3 tiles = <b>${3 * t * t}</b> words · step ${Math.min(done, steps)} of ${steps}: output tile (${bi}, ${bj}), k-tile ${bk} · words moved so far ${sofar} of <b>${words}</b> (2n³/t + 2n²) · naive, with no reuse: ${2 * n ** 3 + n * n} · each loaded number is used ${t} times`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Roofline tour: the roofline of an H100 ----------
  L.register("roofline-plot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 0 }; knobs(root, S, 1); wire(root, S, {});
    const H100 = HW.h100, ridge = H100.peak / H100.bw;
    const ops = [["x + y", 1 / 6], ["softmax", 1.25], ["GELU", 2], ["4096³ matmul", 1365.3]];
    const mmI = m => 2 * m * 4096 * 4096 / (2 * (2 * m * 4096 + 4096 * 4096));
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.46);
      const B = box(-1, 4, -1, 3.3, narrow ? 46 : 54, 20, W - (narrow ? 60 : 80), H - 66);
      axes(k, B, { xs: [-1, 0, 1, 2, 3, 4], ys: [-1, 0, 1, 2, 3], fx: e10, fy: e10, xl: "arithmetic intensity (flops per byte) →", yl: "attainable TFLOP/s", grid: true });
      curve(k, B, x => lg(Math.min(H100.peak, H100.bw * 10 ** x) / 1e12), -1, 4, C.ink, 2.5);
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(B.X(lg(ridge)), B.Y(-1)); k.lineTo(B.X(lg(ridge)), B.Y(lg(989))); k.stroke(); k.setLineDash([]);
      label(k, `ridge ${ridge.toFixed(0)}`, B.X(lg(ridge)) + 5, B.Y(-1) - 8, { size: 11 });
      label(k, "memory-bound", B.X(1.25), B.Y(0.75), { size: 11, color: C.data });
      label(k, "compute-bound", B.X(3.95), B.Y(lg(989)) - 8, { size: 11, align: "right", color: C.accent });
      const att = I => Math.min(H100.peak, H100.bw * I) / 1e12;
      ops.forEach(([name, I], i) => { dot(k, B.X(lg(I)), B.Y(lg(att(I))), 4, alpha(C.ink, 0.6)); label(k, name, B.X(lg(I)) + (i === 3 ? -6 : 6), B.Y(lg(att(I))) + (i % 2 ? 14 : -8), { size: 10, align: i === 3 ? "right" : "left" }); });
      const m = Math.round(2 ** S.lb), I = mmI(m);
      dot(k, B.X(lg(I)), B.Y(lg(att(I))), 6, C.accent, C.panel, 2);
      label(k, `batch ${m}`, B.X(lg(I)) - 10, B.Y(lg(att(I))) - 6, { size: 11, align: "right", color: C.accent });
      out.innerHTML = `H100: 989 TFLOP/s bf16 and 3.35 TB/s, ridge at ${ridge.toFixed(0)} flops/byte · a ${m} × 4096 × 4096 matmul (one layer's weights applied to ${m} token${m > 1 ? "s" : ""}) has intensity <b>${I.toFixed(1)}</b>, so it can reach at most <b>${att(I).toFixed(0)} TFLOP/s</b>, ${(100 * att(I) / 989).toFixed(0)}% of peak` + (I < ridge ? " · memory-bound: batch more tokens per weight read" : " · compute-bound");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Roofline playground: batched decoding with a KV cache ----------
  L.register("decode-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 4, ctx: 4096, hw: "h100" }; knobs(root, S, 0); wire(root, S, {});
    const P = 8.03e9, Wb = 2 * P, kvTok = 2 * 32 * 8 * 128 * 2;
    function step(h, Bt, ctx) { const mem = (Wb + Bt * ctx * kvTok) / h.bw, cmp = 2 * P * Bt / h.peak; return { mem, cmp, t: Math.max(mem, cmp) }; }
    function draw() {
      const h = HW[S.hw], Bt = Math.round(2 ** S.lb), ctx = Math.round(S.ctx), maxB = Math.floor((h.cap - Wb) / Math.max(ctx * kvTok, 1));
      const Pn = tall(panes(cv, { frac: 0.4, wide: 0.46, narrow: 1.5 }), 0.4), k = Pn.k;
      const s = step(h, Bt, ctx), wT = Wb / h.bw * 1e3, kT = Bt * ctx * kvTok / h.bw * 1e3, cT = s.cmp * 1e3, mx = Math.max(wT + kT, cT) * 1.2;
      const A = boxIn(Pn.a, 0, 2, 0, mx, 48, 22, 10, 34);
      axes(k, A, { ys: [0, mx / 2.4, mx / 1.2].map(v => +v.toPrecision(2)), fy: v => fmt(v, 2), yl: "ms per decode step" });
      const bw = A.width / 4;
      rect(k, A.X(0.5) - bw / 2, A.Y(wT), bw, A.Y(0) - A.Y(wT), alpha(C.data, 0.85));
      rect(k, A.X(0.5) - bw / 2, A.Y(wT + kT), bw, A.Y(wT) - A.Y(wT + kT), alpha(C.data, 0.45));
      rect(k, A.X(1.5) - bw / 2, A.Y(cT), bw, A.Y(0) - A.Y(cT), alpha(C.accent, 0.8));
      label(k, "memory", A.X(0.5), A.Y(0) + 15, { align: "center", size: 11 }); label(k, "compute", A.X(1.5), A.Y(0) + 15, { align: "center", size: 11 });
      if (wT > mx * 0.08) label(k, "weights", A.X(0.5), A.Y(wT / 2), { align: "center", base: "middle", size: 10, color: C.panel });
      if (kT > mx * 0.08) label(k, "KV cache", A.X(0.5), A.Y(wT + kT / 2), { align: "center", base: "middle", size: 10, color: C.ink });
      const Bx = boxIn(Pn.b, 0, 10, 1, 6, 48, 22, 12, 34), bs = [];
      for (let e = 0; e <= 10; e += 0.05) { const b = 2 ** e; if (b > maxB) break; bs.push([e, lg(b / step(h, b, ctx).t)]); }
      axes(k, Bx, { xs: [0, 2, 4, 6, 8, 10], ys: [1, 2, 3, 4, 5, 6], fx: e => String(2 ** e), fy: e10, xl: "batch (sequences) →", yl: "tokens per second", grid: true });
      path(k, Bx, bs, C.accent, 2.5);
      if (maxB < 1024) { const xw = Bx.X(Math.log2(Math.max(maxB, 1))); k.strokeStyle = alpha(C.ink, 0.6); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(xw, Bx.top); k.lineTo(xw, Bx.top + Bx.height); k.stroke(); k.setLineDash([]); label(k, maxB < 1 ? "nothing fits" : `memory full at ${maxB}`, xw - 4, Bx.top + 30, { align: "right", size: 11 }); }
      if (ctx > 0) { const cap = h.bw / (ctx * kvTok); k.strokeStyle = alpha(C.data, 0.8); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(lg(cap))); k.lineTo(Bx.left + Bx.width, Bx.Y(lg(cap))); k.stroke(); k.setLineDash([]); label(k, "ceiling: bandwidth / KV per sequence", Bx.left + 6, Bx.Y(lg(cap)) + 14, { size: 10 }); }
      const fits = Bt <= maxB;
      if (fits) dot(k, Bx.X(Math.log2(Bt)), Bx.Y(lg(Bt / s.t)), 5.5, C.accent, C.panel, 2);
      out.innerHTML = `${h.name}, an 8B-parameter model in bf16 (${(Wb / 1e9).toFixed(1)} GB) with a KV cache of 128 KiB per token · batch ${Bt}, context ${ctx}: ` + (fits ? `step <b>${(s.t * 1e3).toFixed(2)} ms</b>, <b>${Math.round(Bt / s.t).toLocaleString("en")} tokens/s</b>, ${s.mem > s.cmp ? "memory-bound" : "compute-bound"}` : `<b>does not fit</b>: at most ${Math.max(maxB, 0)} sequences fit in ${h.cap / 1e9} GB`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GPU kernels tour: memory coalescing ----------
  L.register("coalesce", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { stride: 1 }; knobs(root, S, 0); wire(root, S, {});
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.4), st = Math.round(S.stride);
      const per = narrow ? 16 : 32, rows = 128 / per, cw = (W - 24) / per, ch = Math.min(18, cw * 0.9), tw = (W - 24) / 32;
      const top = 30, memTop = narrow ? H - rows * (ch + 6) - 30 : H - rows * (ch + 6) - 26;
      label(k, narrow ? "a warp: 32 threads, one float each" : "a warp: 32 threads, each loading one 4-byte float", 12, 16, { size: 11 });
      const touched = new Set();
      for (let t = 0; t < 32; t++) touched.add(Math.floor(4 * st * t / 32));
      for (let s = 0; s < 128; s++) { const r = Math.floor(s / per), c = s % per, x = 12 + c * cw, y = memTop + r * (ch + 6); rect(k, x + 1, y, cw - 2, ch, touched.has(s) ? alpha(C.accent, 0.75) : alpha(C.ink, 0.06), alpha(C.line, 0.8)); }
      for (let t = 0; t < 32; t++) {
        const x = 12 + (t + 0.5) * tw, s = Math.floor(4 * st * t / 32), r = Math.floor(s / per), c = s % per;
        const xs = 12 + c * cw + cw * ((4 * st * t) % 32 + 2) / 32, ys = memTop + r * (ch + 6);
        k.strokeStyle = alpha(C.data, 0.45); k.lineWidth = 1; k.beginPath(); k.moveTo(x, top + 14); k.lineTo(xs, ys); k.stroke();
        rect(k, x - tw * 0.4, top, tw * 0.8, 14, C.data);
      }
      { const t = "memory, in 32-byte sectors (8 floats each)"; k.font = "11px system-ui, sans-serif"; const w = k.measureText(t).width; rect(k, 8, memTop - 22, w + 10, 16, C.panel); label(k, t, 12, memTop - 8, { size: 11 }); }
      const ns = touched.size;
      out.innerHTML = `stride ${st} (thread t reads float number ${st}·t) · the warp touches <b>${ns}</b> sector${ns > 1 ? "s" : ""}, moving ${32 * ns} bytes to deliver 128 · efficiency <b>${Math.round(100 * 128 / (32 * ns))}%</b>` + (st === 1 ? " · coalesced: neighbouring threads read neighbouring addresses" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- GPU kernels playground: occupancy ----------
  L.register("occupancy-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { th: 256, regs: 64, smem: 48 }; knobs(root, S, 0); wire(root, S, {});
    function draw() {
      const th = Math.round(S.th / 32) * 32 || 32, rg = Math.round(S.regs), sm = Math.round(S.smem);
      const lim = [["threads (2048 per SM)", Math.floor(2048 / th)], ["registers (65,536 per SM)", Math.floor(65536 / (rg * th))], ["shared memory (228 KB per SM)", sm ? Math.floor(228 / sm) : 32], ["blocks (32 per SM)", 32]];
      const blocks = Math.min(...lim.map(l => l[1])), warps = blocks * th / 32;
      const Pn = tall(panes(cv, { frac: 0.52, wide: 0.44, narrow: 1.3 }), 0.5), k = Pn.k;
      const A = boxIn(Pn.a, 0, 16, 0, 4, Pn.narrow ? 8 : 196, 36, 14, 30);
      lim.forEach(([name, v], i) => {
        const y = A.Y(4 - i) + 6, h = A.height / 4 - 14, bound = v === blocks;
        const cap = Pn.narrow ? 14 : 16;
        rect(k, A.left, y, A.X(Math.min(v, cap)) - A.left, h, bound ? C.accent : alpha(C.data, 0.55));
        label(k, `${v}${v > cap ? " →" : ""}`, A.X(Math.min(v, cap)) + 5, y + h / 2, { base: "middle", size: 11, color: bound ? C.accent : C.muted });
        if (Pn.narrow) label(k, name, A.left, y - 3, { size: 10 }); else label(k, name, A.left - 8, y + h / 2, { align: "right", base: "middle", size: 10 });
      });
      label(k, "blocks per SM allowed by each limit", A.left, 12, { size: 11 });
      const Bb = Pn.b, cols = 16, cw = (Bb.w - 20) / cols, chh = Math.min(cw, (Bb.h - 40) / 4);
      label(k, `the SM's 64 warp slots: ${warps} filled`, Bb.x + 10, Bb.y + 12, { size: 11 });
      for (let w = 0; w < 64; w++) { const r = Math.floor(w / cols), c = w % cols; rect(k, Bb.x + 10 + c * cw + 1, Bb.y + 24 + r * chh + 1, cw - 2, chh - 2, w < warps ? alpha(C.accent, 0.3 + 0.5 * ((Math.floor(w / (th / 32))) % 2)) : alpha(C.ink, 0.06), alpha(C.line, 0.7)); }
      out.innerHTML = `${th} threads per block, ${rg} registers per thread, ${sm} KB shared memory per block → <b>${blocks} block${blocks === 1 ? "" : "s"}</b> per SM, ${warps} of 64 warps: occupancy <b>${Math.round(100 * warps / 64)}%</b> · limited by ${lim.filter(l => l[1] === blocks).map(l => l[0].split(" (")[0]).join(" and ")}` + (blocks === 0 ? " · this block cannot run at all" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- ML hardware tour: a systolic array ----------
  L.register("systolic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const n = 4, T = 3 * n - 2, S = { step: 0, playing: true, acc: 0 };
    const sync = () => root.querySelectorAll('[data-act="play"]').forEach(b => { b.textContent = S.playing ? "Pause" : "Play"; });
    wire(root, S, { play: () => { S.playing = !S.playing; sync(); } });
    root.querySelectorAll("input[data-k=step]").forEach(el => el.addEventListener("input", () => { S.playing = false; sync(); }));
    const show = knobs(root, S, 0);
    function draw(dt) {
      if (S.playing && !reduced()) { S.acc += Math.max(0, dt || 0); if (S.acc > 900) { S.acc = 0; S.step = S.step >= T ? 0 : S.step + 1; show(); } }
      const t = Math.round(S.step), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 1.0 : 0.5);
      const g = Math.min((W - 60) / (n + 2.2), (H - 50) / (n + 2.2)), ox = (W - (n + 2) * g) / 2 + 1.6 * g, oy = 26 + 1.6 * g;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const kk = t - 1 - i - j, active = kk >= 0 && kk < n, doneK = clamp(t - i - j, 0, n), x = ox + j * g, y = oy + i * g;
        rect(k, x + 3, y + 3, g - 6, g - 6, alpha(C.accent, 0.08 + 0.6 * doneK / n), active ? C.accent : C.line, active ? 2 : 1);
        label(k, `${doneK}/${n}`, x + g / 2, y + g / 2 - 2, { align: "center", size: Math.max(10, g * 0.2), color: C.ink });
        if (active && g >= 64) label(k, `a${i}${kk}·b${kk}${j}`, x + g / 2, y + g - 8, { align: "center", size: Math.max(9, Math.min(13, g * 0.13)), color: C.accent });
      }
      // incoming skewed operands at the edges for the next step
      for (let i = 0; i < n; i++) { const kk = t - i; if (kk >= 0 && kk < n) { label(k, `a${i}${kk}`, ox - 10, oy + i * g + g / 2 + 4, { align: "right", size: Math.max(10, g * 0.17), color: C.data }); arrow(k, ox - 8, oy + i * g + g / 2 + 10, ox + 2, oy + i * g + g / 2 + 10, C.data, 1); } }
      for (let j = 0; j < n; j++) { const kk = t - j; if (kk >= 0 && kk < n) { label(k, `b${kk}${j}`, ox + j * g + g / 2, oy - 12, { align: "center", size: Math.max(10, g * 0.17), color: C.data }); arrow(k, ox + j * g + g / 2 + 14, oy - 22, ox + j * g + g / 2 + 14, oy - 2, C.data, 1); } }
      let macs = 0, act = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { macs += clamp(t - i - j, 0, n); const kk = t - 1 - i - j; if (kk >= 0 && kk < n) act++; }
      out.innerHTML = `step ${t} of ${T}: ${act} of ${n * n} cells multiplying (outlined) · ${macs} of ${n ** 3} multiply-adds done · A enters from the left and B from the top, each row and column delayed one step more than the last, so cell (i, j) meets a<sub>ik</sub> and b<sub>kj</sub> at step i + j + k + 1`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- ML hardware playground: what a training run costs ----------
  L.register("train-cost", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lp: 9.9, lt: 12.3, lg: 10, mfu: 0.4, hw: "h100" }; knobs(root, S, 2); wire(root, S, {});
    function draw() {
      const h = HW[S.hw], N = 10 ** S.lp, D = 10 ** S.lt, G = Math.round(2 ** S.lg), F = 6 * N * D;
      const days = g => F / (g * h.peak * S.mfu) / 86400;
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.44);
      const B = box(0, 17, -3, 5, narrow ? 46 : 56, 22, W - (narrow ? 60 : 80), H - 66);
      axes(k, B, { xs: [0, 4, 8, 12, 16], ys: [-3, -2, -1, 0, 1, 2, 3, 4, 5].filter(v => !narrow || v % 2 !== 0 || v === 0), fx: e => (2 ** e).toLocaleString("en"), fy: e10, xl: "number of GPUs →", yl: "days of training", grid: true });
      [[1, "1 day"], [7, "1 week"], [30, "1 month"], [365, "1 year"]].forEach(([d, s]) => { const y = B.Y(lg(d)); k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.left, y); k.lineTo(B.left + B.width, y); k.stroke(); k.setLineDash([]); label(k, s, B.left + B.width - 4, y - 4, { align: "right", size: 10 }); });
      curve(k, B, e => lg(days(2 ** e)), 0, 17, C.accent, 2.5);
      const dG = days(G); if (lg(dG) <= 5 && lg(dG) >= -3) dot(k, B.X(Math.log2(G)), B.Y(lg(dG)), 6, C.accent, C.panel, 2);
      const gh = G * dG * 24, mwh = gh * h.watts / 1e6;
      out.innerHTML = `${si(N, "")}parameters × ${si(D, "")}tokens × 6 = <b>${F.toExponential(1)} flops</b> · on ${G.toLocaleString("en")} ${h.name}s at ${Math.round(100 * S.mfu)}% MFU: <b>${dG < 1 ? (dG * 24).toFixed(1) + " hours" : dG.toFixed(1) + " days"}</b> · ${si(gh, "GPU-hours")}, about $${si(gh * 2, "")} at $2 per GPU-hour, ${mwh < 1000 ? mwh.toFixed(0) + " MWh" : (mwh / 1000).toFixed(1) + " GWh"} for the GPUs alone`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Parallelism tour: ring all-reduce ----------
  L.register("ring-allreduce", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const p = 4, T = 2 * (p - 1), S = { step: 0, playing: true, acc: 0 };
    const sync = () => root.querySelectorAll('[data-act="play"]').forEach(b => { b.textContent = S.playing ? "Pause" : "Play"; });
    const show = knobs(root, S, 0);
    wire(root, S, { play: () => { S.playing = !S.playing; sync(); } });
    root.querySelectorAll("input[data-k=step]").forEach(el => el.addEventListener("input", () => { S.playing = false; sync(); }));
    function state(t) { // contributions held in chunk c of worker r, after t steps
      const st = Array.from({ length: p }, (_, r) => Array.from({ length: p }, () => new Set([r])));
      let msgs = [];
      for (let s = 0; s < t; s++) {
        msgs = [];
        if (s < p - 1) { for (let r = 0; r < p; r++) msgs.push([r, (r - s + p * 4) % p]); msgs.map(([r, c]) => [r, c, new Set(st[r][c])]).forEach(([r, c, d]) => d.forEach(v => st[(r + 1) % p][c].add(v))); }
        else { const s2 = s - (p - 1); for (let r = 0; r < p; r++) msgs.push([r, (r + 1 - s2 + p * 4) % p]); msgs.map(([r, c]) => [r, c, new Set(st[r][c])]).forEach(([r, c, d]) => { st[(r + 1) % p][c] = d; }); }
      }
      return { st, msgs };
    }
    function draw(dt) {
      if (S.playing && !reduced()) { S.acc += Math.max(0, dt || 0); if (S.acc > 1300) { S.acc = 0; S.step = S.step >= T ? 0 : S.step + 1; show(); } }
      const t = Math.round(S.step), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 1.0 : 0.5);
      const { st, msgs } = state(t), cx = W / 2, cy = H / 2 + 4, R = Math.min(W, H) * 0.3, cw = Math.min(26, R * 0.3), chh = cw * 0.9;
      const pos = r => { const a = -Math.PI / 2 + 2 * Math.PI * r / p; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      msgs.forEach(([r]) => { const a0 = -Math.PI / 2 + 2 * Math.PI * (r + 0.28) / p, a1 = -Math.PI / 2 + 2 * Math.PI * (r + 0.72) / p; k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.arc(cx, cy, R, a0, a1); k.stroke(); const [x1, y1] = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)]; arrow(k, cx + R * Math.cos(a1 - 0.08), cy + R * Math.sin(a1 - 0.08), x1, y1, C.accent, 3); });
      for (let r = 0; r < p; r++) {
        const [x, y] = pos(r), x0 = x - p * cw / 2, y0 = y - chh / 2;
        rect(k, x0 - 8, y0 - 22, p * cw + 16, chh + 30, C.panel, C.line);
        label(k, `GPU ${r}`, x, y0 - 8, { align: "center", size: 11, color: C.ink });
        for (let c = 0; c < p; c++) { const nC = st[r][c].size; rect(k, x0 + c * cw + 1, y0, cw - 2, chh, alpha(C.data, 0.15 + 0.75 * (nC - 1) / (p - 1)), C.line); label(k, String(nC), x0 + c * cw + cw / 2, y0 + chh / 2 + 4, { align: "center", size: 10, color: nC === p ? C.panel : C.ink }); }
      }
      const phase = t === 0 ? "start: each GPU holds only its own gradient (1 contribution in every chunk)" : t <= p - 1 ? `reduce-scatter step ${t}: each GPU passes one chunk to its right neighbour, which adds it in` : `all-gather step ${t - (p - 1)}: the finished chunks travel round the ring`;
      out.innerHTML = `${phase} · numbers show how many GPUs' gradients each chunk sums · after ${T} steps every GPU has the full sum, having sent 2(p − 1)/p = ${(2 * (p - 1) / p).toFixed(2)} times the gradient size`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Parallelism playground: pipeline schedules ----------
  L.register("pipeline-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 4, m: 8, sched: "1f1b" }; knobs(root, S, 0); wire(root, S, {});
    function simulate(p, m, schedule) {
      const orders = [];
      for (let s = 0; s < p; s++) {
        if (schedule === "gpipe") orders.push([...Array(m).keys()].map(i => ["F", i]).concat([...Array(m).keys()].map(i => ["B", i])));
        else { const w = Math.min(p - s - 1, m), o = []; for (let i = 0; i < w; i++) o.push(["F", i]); let f = w, b = 0; while (b < m) { if (f < m) o.push(["F", f++]); o.push(["B", b++]); } orders.push(o); }
      }
      const done = {}, free = Array(p).fill(0), pos = Array(p).fill(0), live = Array(p).fill(0), peak = Array(p).fill(0), boxes = [];
      let guard = 0;
      while (orders.some((o, s) => pos[s] < o.length) && guard++ < 100000) {
        for (let s = 0; s < p; s++) {
          if (pos[s] === orders[s].length) continue;
          const [kind, i] = orders[s][pos[s]];
          let dep = kind === "F" && s > 0 ? [`F${s - 1}_${i}`] : [];
          if (kind === "B") dep = [`F${s}_${i}`].concat(s < p - 1 ? [`B${s + 1}_${i}`] : []);
          if (dep.every(d => d in done)) {
            const start = Math.max(free[s], ...dep.map(d => done[d])), end = start + (kind === "F" ? 1 : 2);
            free[s] = done[`${kind}${s}_${i}`] = end; boxes.push({ s, kind, i, start, end });
            live[s] += kind === "F" ? 1 : -1; peak[s] = Math.max(peak[s], live[s]); pos[s]++;
          }
        }
      }
      return { T: Math.max(...free), boxes, peak: Math.max(...peak) };
    }
    function draw() {
      const p = Math.round(S.p), m = Math.round(S.m), r = simulate(p, m, S.sched), narrow = cv.clientWidth < 600;
      const { k, W, H } = fit(cv, narrow ? 0.9 : 0.42), B = box(0, r.T, 0, p, narrow ? 54 : 70, 16, W - (narrow ? 66 : 90), H - 56);
      for (let s = 0; s < p; s++) label(k, `stage ${s}`, B.left - 8, B.Y(p - s - 0.5), { align: "right", base: "middle", size: 11 });
      const rh = B.height / p;
      r.boxes.forEach(b => { const x0 = B.X(b.start), x1 = B.X(b.end), y = B.Y(p - b.s) + 3; rect(k, x0 + 0.5, y, x1 - x0 - 1, rh - 6, b.kind === "F" ? alpha(C.data, 0.8) : alpha(C.accent, 0.8)); if (x1 - x0 > 14) label(k, String(b.i), (x0 + x1) / 2, y + (rh - 6) / 2, { align: "center", base: "middle", size: 10, color: C.panel }); });
      for (let s = 0; s <= p; s++) { k.strokeStyle = alpha(C.line, 0.6); k.beginPath(); k.moveTo(B.left, B.Y(s)); k.lineTo(B.left + B.width, B.Y(s)); k.stroke(); }
      const step = r.T > 60 ? 20 : r.T > 24 ? 10 : 4;
      axes(k, B, { xs: [...Array(Math.floor(r.T / step) + 1).keys()].map(i => i * step), xl: "time (a forward pass of one micro-batch = 1) →" });
      const bubble = 1 - 3 * m / r.T;
      out.innerHTML = `${p} stages, ${m} micro-batches, ${S.sched === "gpipe" ? "GPipe (all forwards, then all backwards)" : "1F1B (one forward, one backward)"} · teal: forward, orange: backward (twice as long) · time <b>${r.T}</b>, idle fraction (bubble) <b>${(100 * bubble).toFixed(1)}%</b> = (p − 1)/(m + p − 1) · a stage holds activations for up to <b>${r.peak}</b> micro-batches at once`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
