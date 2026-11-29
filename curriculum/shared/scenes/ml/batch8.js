// Tour and playground figures for the second computing-systems batch: mixed precision, sharded training,
// IO-aware algorithms and serving. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const e10 = v => { const e = Math.round(v); return e === 0 ? "1" : e === 1 ? "10" : e === -1 ? "0.1" : `1e${e}`; };
  function rect(k, x, y, w, h, fill, stroke, lw = 1) { if (fill) { k.fillStyle = fill; k.fillRect(x, y, w, h); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = lw; k.strokeRect(x, y, w, h); } }
  // Standard normal CDF (Abramowitz and Stegun 7.1.26), accurate to about 1e-7.
  function Phi(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2); return x >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
  // A small seeded generator so figures are reproducible.
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const expo = (r, rate) => -Math.log(1 - r()) / rate;

  // bfloat16 rounding of a JavaScript number: round to fp32, then to the top 16 bits (nearest, ties to even, or stochastic).
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  function bf16(x) { f32[0] = x; const b = u32[0]; u32[0] = ((b + 0x7FFF + ((b >>> 16) & 1)) >>> 0) & 0xFFFF0000; return f32[0]; }
  function bf16sr(x, r) { f32[0] = x; const b = u32[0]; u32[0] = ((b + Math.floor(r() * 65536)) >>> 0) & 0xFFFF0000; return f32[0]; }
  const fr = x => { f32[0] = x; return f32[0]; };

  // ---------- Mixed precision tour: the range of the formats and loss scaling ----------
  L.register("format-range", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: 0 }; knobs(root, S, 0); wire(root, S, {});
    const fmts = [["fp32", -44.85, 38.53, 7.2], ["bf16", -40.04, 38.53, 2.4], ["fp16", -7.22, 4.82, 3.3]];
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.42), s = Math.round(S.ls);
      const B = box(-46, 40, 0, 1, narrow ? 44 : 56, 34, W - (narrow ? 58 : 76), H - 76);
      const zoom = true; // show the part of the axis that matters; fp32 and bf16 run far off both ends
      const x0 = -14, x1 = 10, Bz = box(x0, x1, 0, 1, B.left, B.top, B.width, B.height);
      const rowH = Bz.height * 0.13;
      fmts.forEach(([name, lo, hi], i) => {
        const y = Bz.top + 8 + i * (rowH + 8), a = Bz.X(Math.max(lo, x0)), b = Bz.X(Math.min(hi, x1));
        rect(k, a, y, b - a, rowH, alpha(i === 2 ? C.accent : C.data, 0.22), alpha(i === 2 ? C.accent : C.data, 0.8));
        label(k, name, Bz.left - 6, y + rowH / 2, { align: "right", base: "middle", size: 11 });
        if (lo < x0) label(k, "← to " + e10(lo), a + 4, y + rowH / 2, { base: "middle", size: 10 });
        if (hi > x1) label(k, "to " + e10(hi) + " →", b - 4, y + rowH / 2, { align: "right", base: "middle", size: 10 });
      });
      // gradient magnitudes: log10|g| ~ N(-6 + s log10 2, 1.5)
      const mu = -6 + s * Math.LOG10E * Math.LN2, sd = 1.5, base = Bz.top + Bz.height, top = Bz.top + 3 * (rowH + 8) + 16, hgt = base - top;
      const lo16 = Math.log10(2 ** -25), hi16 = Math.log10(65504);
      k.beginPath(); const n = 240;
      for (let i = 0; i <= n; i++) { const x = mu - 4.5 * sd + 9 * sd * i / n, y = Math.exp(-((x - mu) ** 2) / (2 * sd * sd)); const X = Bz.X(clamp(x, x0, x1)), Y = base - hgt * y; i ? k.lineTo(X, Y) : k.moveTo(X, Y); }
      k.strokeStyle = C.ink; k.lineWidth = 2; k.stroke();
      const shade = (a, b, col) => { k.beginPath(); k.moveTo(Bz.X(clamp(a, x0, x1)), base); for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80, y = Math.exp(-((x - mu) ** 2) / (2 * sd * sd)); k.lineTo(Bz.X(clamp(x, x0, x1)), base - hgt * y); } k.lineTo(Bz.X(clamp(b, x0, x1)), base); k.closePath(); k.fillStyle = col; k.fill(); };
      shade(mu - 6 * sd, lo16, alpha(C.accent, 0.55)); shade(hi16, mu + 6 * sd, alpha(C.bad || C.accent, 0.8));
      for (const v of [lo16, hi16]) { k.setLineDash([3, 4]); k.strokeStyle = alpha(C.accent, 0.7); k.beginPath(); k.moveTo(Bz.X(v), top); k.lineTo(Bz.X(v), base); k.stroke(); k.setLineDash([]); }
      label(k, "gradients × scale", Bz.X(clamp(mu + 1.6 * sd, x0, x1 - 4)), top + 22, { size: 11 });
      const ticks = []; for (let e = Math.ceil(x0 / 5) * 5; e <= x1; e += 5) ticks.push(e);
      axes(k, Bz, { xs: ticks, fx: e10, xl: "magnitude (log scale) →" });
      const under = Phi((lo16 - mu) / sd), over = 1 - Phi((hi16 - mu) / sd);
      label(k, narrow ? `scale 2^${s}: ${(100 * under).toFixed(1)}% → 0, ${(100 * over).toFixed(2)}% → ∞` : `loss scale 2^${s}: in fp16, ${(100 * under).toFixed(1)}% of gradients become 0 and ${(100 * over).toFixed(2)}% overflow`, narrow ? 8 : Bz.left, 16, { size: 11 });
      out.innerHTML = `bars: the magnitudes each format can store, from its smallest subnormal to its largest number · curve: gradient magnitudes spread around 10<sup>−6</sup>, multiplied by the loss scale · shaded: the part that underflows to 0 or overflows to ∞ in fp16 · underflow <b>${(100 * under).toFixed(1)}%</b>, overflow <b>${(100 * over).toFixed(2)}%</b>` + (s === 0 ? " · in bf16 nothing underflows: its range is fp32's" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Mixed precision playground: swamping and its remedies ----------
  L.register("swamping-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ld: -4, w0: 1, seed: 1 }; const show = knobs(root, S, 2); wire(root, S, { reseed: () => { S.seed++; } });
    function run(delta, w0, steps, seed) {
      const r = rng(seed), lines = { fp32: [], near: [], sr: [], master: [], kahan: [] };
      let a = fr(w0), b = bf16(w0), c = bf16(w0), m = fr(w0), ks = bf16(w0), kc = 0;
      for (let t = 0; t <= steps; t++) {
        lines.fp32.push(a); lines.near.push(b); lines.sr.push(c); lines.master.push(bf16(m)); lines.kahan.push(ks);
        a = fr(a + delta); b = bf16(b + delta); c = bf16sr(c + delta, r); m = fr(m + bf16(delta));
        const y = bf16(delta - kc), tt = bf16(ks + y); kc = bf16(bf16(tt - ks) - y); ks = tt;
      }
      return lines;
    }
    function draw() {
      const delta = 10 ** S.ld, w0 = S.w0, steps = 1000, ln = run(delta, w0, steps, S.seed), narrow = cv.clientWidth < 600;
      const { k, W, H } = fit(cv, narrow ? 0.95 : 0.45);
      const all = Object.values(ln).flat(), lo = Math.min(...all), hi = Math.max(...all, w0 + steps * delta), pad = (hi - lo) * 0.08 || 1e-3;
      const B = box(0, steps, lo - pad, hi + pad, narrow ? 58 : 70, 24, W - (narrow ? 70 : 300), H - 70);
      const ys = []; const span = hi - lo + 2 * pad, st = 10 ** Math.floor(Math.log10(span / 3)); for (let v = Math.ceil((lo - pad) / st) * st; v <= hi + pad; v += st) ys.push(+v.toPrecision(6));
      axes(k, B, { xs: [0, 250, 500, 750, 1000], ys: ys.length > 7 ? ys.filter((_, i) => i % 2 === 0) : ys, fy: v => v.toPrecision(5), xl: "update step →", yl: "weight", grid: true });
      path(k, B, [[0, w0], [steps, w0 + steps * delta]], alpha(C.ink, 0.35), 1.5, [4, 4]);
      const cols = { fp32: C.ink, near: C.accent, sr: C.data, master: alpha(C.data, 0.55), kahan: C.muted };
      const names = { fp32: "fp32", near: "bf16, round to nearest", sr: "bf16, stochastic rounding", master: "fp32 master (bf16 copy)", kahan: "bf16 + Kahan correction" };
      for (const key of ["master", "kahan", "sr", "fp32", "near"]) path(k, B, ln[key].map((v, i) => [i, v]), cols[key], key === "near" ? 3 : 2);
      if (!narrow) Object.keys(names).forEach((key, i) => { const y = B.top + 10 + i * 20; k.fillStyle = cols[key]; k.fillRect(B.left + B.width + 18, y - 4, 16, 4); label(k, names[key], B.left + B.width + 40, y, { size: 10 }); });
      const end = key => ln[key][steps];
      f32[0] = w0; const e = Math.floor(Math.log2(Math.abs(bf16(w0)))), gap = 2 ** (e - 7);
      out.innerHTML = `1,000 updates of +${delta.toExponential(1)} to w = ${bf16(w0)} (dashed: the exact path) · bf16 spacing near w: ${gap.toExponential(2)}, so updates below ${(gap / 2).toExponential(2)} round away · final: fp32 <b>${end("fp32").toPrecision(6)}</b>, bf16 nearest <b>${end("near").toPrecision(6)}</b>, stochastic <b>${end("sr").toPrecision(6)}</b>, fp32 master <b>${end("master").toPrecision(6)}</b>, Kahan <b>${end("kahan").toPrecision(6)}</b>` + (narrow ? " · lines: black fp32, orange bf16 nearest, teal stochastic, pale teal master, grey Kahan" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Sharded training tour: per-GPU memory for each ZeRO stage ----------
  L.register("zero-memory", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lp: Math.log10(70), lg: 6 }; knobs(root, S, 2); wire(root, S, {});
    function draw() {
      const P = 10 ** S.lp * 1e9, N = 2 ** Math.round(S.lg), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.42);
      const parts = st => [["bf16 weights", 2 * P / (st >= 3 ? N : 1)], ["bf16 grads", 2 * P / (st >= 2 ? N : 1)], ["fp32 master + Adam", 12 * P / (st >= 1 ? N : 1)]];
      const tot = st => parts(st).reduce((a, p) => a + p[1], 0) / 1e9, mx = Math.max(tot(0), 100) * 1.08;
      const lgmax = Math.log10(mx), lgmin = -1;
      const B = box(0, 4, lgmin, lgmax, narrow ? 50 : 64, 30, W - (narrow ? 62 : 84), H - 74);
      const Y = gb => B.Y(Math.log10(Math.max(gb, 10 ** lgmin)));
      const ys = []; for (let e = -1; e <= lgmax; e++) ys.push(e);
      axes(k, B, { ys, fy: v => `${10 ** v >= 1 ? (10 ** v).toFixed(0) : (10 ** v).toFixed(1)} GB`, grid: true });
      const cols = [C.data, alpha(C.data, 0.55), C.accent];
      for (let st = 0; st < 4; st++) {
        let acc = 0; const x0 = B.X(st + 0.18), w = B.X(st + 0.82) - x0;
        const T = tot(st), full = Y(10 ** lgmin) - Y(T); parts(st).forEach(([, b], i) => { const h = full * b / 1e9 / T, y = Y(T) + full * acc / 1e9 / T; acc += b; rect(k, x0, y, w, h, cols[i]); });
        label(k, st === 0 ? "DP" : `stage ${st}`, B.X(st + 0.5), B.top + B.height + 16, { align: "center", size: 11 });
        label(k, `${tot(st) >= 100 ? tot(st).toFixed(0) : tot(st).toFixed(1)} GB`, B.X(st + 0.5), Y(tot(st)) - 6, { align: "center", size: 11, color: C.ink });
      }
      k.setLineDash([5, 4]); k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.left, B.Y(Math.log10(80))); k.lineTo(B.left + B.width, B.Y(Math.log10(80))); k.stroke(); k.setLineDash([]);
      label(k, "80 GB", B.left + B.width - 4, B.Y(Math.log10(80)) - 5, { align: "right", size: 10, color: C.ink });
      const legend = narrow ? "teal: w · pale: grad · orange: Adam" : "teal: bf16 weights · pale teal: bf16 gradients · orange: fp32 master weights and Adam moments";
      label(k, legend, B.left, 16, { size: 11 });
      const fits = [0, 1, 2, 3].filter(st => tot(st) < 80);
      out.innerHTML = `a ${(P / 1e9).toPrecision(3)}B-parameter model on ${N} GPU${N > 1 ? "s" : ""}: model state per GPU <b>${tot(0).toFixed(0)}</b> GB with plain data parallelism, <b>${tot(1).toFixed(1)}</b>, <b>${tot(2).toFixed(1)}</b> and <b>${tot(3).toFixed(1)}</b> GB with ZeRO stages 1–3 (bar height on a log scale; colours show each part's share) · ` + (fits.length ? `fits under 80 GB, before activations, from ${fits[0] === 0 ? "plain DP" : "stage " + fits[0]}` : "no stage fits in 80 GB: add GPUs");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Sharded training playground: an FSDP step on two streams ----------
  L.register("fsdp-timeline", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { U: 8, cf: 2, ag: 1.5, rs: 1.5, pf: "on" }; knobs(root, S, 1); wire(root, S, {});
    function sim(U, cf, ag, rs, prefetch) {
      let comm = 0, comp = 0; const boxes = [];
      const runComm = (issue, dur, kind, u) => { const s = Math.max(comm, issue); comm = s + dur; boxes.push({ lane: 1, s, e: comm, kind, u }); return comm; };
      for (const [phase, work] of [["F", cf], ["B", 2 * cf]]) {
        const order = phase === "F" ? [...Array(U).keys()] : [...Array(U).keys()].reverse();
        let ready = runComm(comp, ag, "AG", order[0]);
        order.forEach((u, idx) => {
          const start = Math.max(comp, ready);
          if (prefetch && idx + 1 < U) ready = runComm(start, ag, "AG", order[idx + 1]);
          comp = start + work; boxes.push({ lane: 0, s: start, e: comp, kind: phase, u });
          if (phase === "B") runComm(comp, rs, "RS", u);
          if (!prefetch && idx + 1 < U) ready = runComm(comp, ag, "AG", order[idx + 1]);
        });
      }
      return { T: Math.max(comm, comp), boxes };
    }
    function draw() {
      const U = Math.round(S.U), r = sim(U, S.cf, S.ag, S.rs, S.pf === "on"), narrow = cv.clientWidth < 600;
      const { k, W, H } = fit(cv, narrow ? 0.8 : 0.32), B = box(0, r.T, 0, 2, narrow ? 76 : 96, 26, W - (narrow ? 88 : 116), H - 66);
      const rh = B.height / 2;
      ["compute", narrow ? "comm." : "communication"].forEach((n, i) => label(k, n, B.left - 8, B.Y(2 - i - 0.5), { align: "right", base: "middle", size: 11 }));
      const col = { F: alpha(C.data, 0.85), B: alpha(C.data, 0.5), AG: alpha(C.accent, 0.85), RS: alpha(C.accent, 0.45) };
      r.boxes.forEach(b => { const x0 = B.X(b.s), x1 = B.X(b.e), y = B.Y(2 - b.lane) + 4; rect(k, x0 + 0.5, y, Math.max(1, x1 - x0 - 1), rh - 8, col[b.kind]); if (x1 - x0 > 22) label(k, `${b.kind}${b.u}`, (x0 + x1) / 2, y + (rh - 8) / 2, { align: "center", base: "middle", size: 9, color: C.ink }); });
      const base = 3 * U * S.cf, step = r.T > 200 ? 50 : r.T > 80 ? 20 : r.T > 30 ? 10 : 5;
      axes(k, B, { xs: [...Array(Math.floor(r.T / step) + 1).keys()].map(i => i * step), xl: "time (ms) →" });
      label(k, narrow ? "teal: compute · orange: gather, pale: reduce-scatter" : "teal: forward (dark) and backward (pale) compute · orange: all-gather (dark) and reduce-scatter (pale)", narrow ? 8 : B.left, 14, { size: 11 });
      const fwdOK = S.ag <= S.cf, bwdOK = S.ag + S.rs <= 2 * S.cf;
      out.innerHTML = `${U} units, forward ${S.cf} ms each (backward twice that), all-gather ${S.ag} ms, reduce-scatter ${S.rs} ms, prefetch ${S.pf} · step <b>${r.T.toFixed(1)} ms</b> against ${base.toFixed(0)} ms of compute: <b>${(100 * (r.T - base) / r.T).toFixed(1)}%</b> exposed communication` + (S.pf === "on" ? ` · forward ${fwdOK ? "hides" : "cannot hide"} its gathers (${S.ag} ${fwdOK ? "≤" : ">"} ${S.cf}), backward ${bwdOK ? "hides" : "cannot hide"} gather + reduce-scatter (${(S.ag + S.rs).toFixed(1)} ${bwdOK ? "≤" : ">"} ${2 * S.cf})` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- IO-aware tour: HBM traffic of attention, naive and fused ----------
  L.register("attn-traffic", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 12 }; knobs(root, S, 0); wire(root, S, {});
    const PEAK = 989e12, BW = 3.35e12, d = 128;
    function draw() {
      const n = 2 ** Math.round(S.ln), narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.4);
      const flops = 4 * n * n * d, io = 2 * 4 * n * d, sc = 2 * n * n;
      const naive = [["Q, K, V, O", io], ["write S", sc], ["read S", sc], ["write P", sc], ["read P", sc]];
      const fused = [["Q, K, V, O", io]];
      const tN = Math.max(flops / PEAK, (io + 4 * sc) / BW), tF = Math.max(flops / PEAK, io / BW), tC = flops / PEAK;
      const mx = tN * 1.12, B = box(0, mx * 1e6, 0, 3, narrow ? 64 : 120, 30, W - (narrow ? 76 : 150), H - 72);
      const rowY = i => B.Y(3 - i) + 10, rh = B.height / 3 - 20;
      const bar = (i, segs, name) => {
        label(k, name, B.left - 8, rowY(i) + rh / 2, { align: "right", base: "middle", size: 11 });
        let t = 0; segs.forEach(([nm, b], j) => { const dt = b / BW * 1e6, x0 = B.X(t), x1 = B.X(t + dt); rect(k, x0, rowY(i), x1 - x0, rh, j === 0 ? C.data : alpha(C.accent, j % 2 ? 0.85 : 0.6), alpha(C.panel, 0.9)); if (x1 - x0 > 46) label(k, nm, (x0 + x1) / 2, rowY(i) + rh / 2, { align: "center", base: "middle", size: 10, color: C.panel }); t += dt; });
      };
      bar(0, naive, narrow ? "naive" : "naive memory");
      bar(1, fused, narrow ? "fused" : "fused memory");
      label(k, narrow ? "compute" : "arithmetic", B.left - 8, rowY(2) + rh / 2, { align: "right", base: "middle", size: 11 });
      rect(k, B.X(0), rowY(2), B.X(tC * 1e6) - B.X(0), rh, alpha(C.ink, 0.55));
      const step = 10 ** Math.floor(Math.log10(mx * 1e6 / 4)); const xs = []; for (let v = 0; v <= mx * 1e6; v += step) xs.push(+v.toPrecision(3));
      axes(k, B, { xs: xs.length > 7 ? xs.filter((_, i) => i % 2 === 0) : xs, xl: "time on an H100 (µs) →" });
      label(k, narrow ? `n = ${n.toLocaleString("en")}, d = 128, H100 time` : `one head, n = ${n.toLocaleString("en")}, d = 128, bf16: memory time if each byte moves at 3.35 TB/s`, narrow ? 8 : B.left, 16, { size: 11 });
      out.innerHTML = `naive attention moves <b>${((io + 4 * sc) / 1e6).toFixed(1)} MB</b>, of which ${(4 * sc / 1e6).toFixed(1)} MB is the n × n scores and probabilities written and read back; fused moves <b>${(io / 1e6).toFixed(1)} MB</b> (inputs read once, K and V reused from cache) · time is the larger of memory and arithmetic: naive <b>${(tN * 1e6).toFixed(1)} µs</b>, fused <b>${(tF * 1e6).toFixed(1)} µs</b> (${(tN / tF).toFixed(1)}× faster)` + (tF === tC ? " · fused is now compute-bound" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- IO-aware playground: streaming and splitting a log-sum-exp ----------
  L.register("stream-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 2, step: 0, mode: "stream", seed: 3, scale: 4 };
    const show = knobs(root, S, 0);
    let z = [];
    const regen = () => { const r = rng(S.seed); z = Array.from({ length: 32 }, () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * S.scale * 1.4; }); };
    wire(root, S, { next: () => { S.step++; show(); }, reset: () => { S.step = 0; show(); }, reseed: () => { S.seed++; S.step = 0; regen(); show(); } }, () => { S.step = 0; show(); });
    root.querySelectorAll("input[data-k=scale],input[data-k=lb]").forEach(el => el.addEventListener("input", () => { S.step = 0; regen(); show(); }));
    regen();
    const summ = arr => { const m = Math.max(...arr); return { m, l: arr.reduce((a, v) => a + Math.exp(v - m), 0) }; };
    const merge = (a, b) => { const m = Math.max(a.m, b.m); return { m, l: a.l * Math.exp(a.m - m) + b.l * Math.exp(b.m - m) }; };
    function plan(bs, mode) {
      const blocks = []; for (let i = 0; i < 32; i += bs) blocks.push({ lo: i, hi: i + bs, s: summ(z.slice(i, i + bs)) });
      const levels = [blocks.map(b => ({ ...b }))];
      if (mode === "stream") { let acc = blocks[0]; const seq = [acc]; for (let i = 1; i < blocks.length; i++) { acc = { lo: 0, hi: blocks[i].hi, s: merge(acc.s, blocks[i].s) }; seq.push(acc); } return { blocks, seq, steps: blocks.length - 1 }; }
      let cur = blocks; while (cur.length > 1) { const nx = []; for (let i = 0; i < cur.length; i += 2) nx.push({ lo: cur[i].lo, hi: cur[i + 1].hi, s: merge(cur[i].s, cur[i + 1].s) }); levels.push(nx); cur = nx; }
      return { blocks, levels, steps: levels.length - 1 };
    }
    function draw() {
      const bs = 2 ** Math.round(S.lb), P = plan(bs, S.mode), st = clamp(Math.round(S.step), 0, P.steps), narrow = cv.clientWidth < 600;
      const { k, W, H } = fit(cv, narrow ? 1.2 : 0.44);
      const left = 12, right = W - 12, cw = (right - left) / 32, mx = Math.max(...z), mn = Math.min(...z), span = Math.max(mx - mn, 1);
      const barTop = 34, barH = H * (narrow ? 0.22 : 0.3), zero = barTop + barH * (mx / span);
      label(k, narrow ? `32 logits, blocks of ${bs}` : `32 logits, blocks of ${bs}; each block's summary is (m = max, ℓ = Σ e^(z − m))`, left, 16, { size: 11 });
      z.forEach((v, i) => { const x = left + i * cw, y0 = barTop + barH * ((mx - Math.max(v, 0)) / span), h = barH * Math.abs(v) / span; rect(k, x + 1, v >= 0 ? y0 : zero, cw - 2, Math.max(1, h), v === mx ? C.accent : alpha(C.data, 0.7)); });
      k.strokeStyle = alpha(C.line, 0.9); k.beginPath(); k.moveTo(left, zero); k.lineTo(right, zero); k.stroke();
      const rowY = j => barTop + barH + 24 + j * (narrow ? 50 : 56), bh = narrow ? 30 : 34;
      const node = (n, j, on) => { const x0 = left + n.lo * cw + 2, x1 = left + n.hi * cw - 2; rect(k, x0, rowY(j), x1 - x0, bh, on ? alpha(C.accent, 0.16) : alpha(C.ink, 0.04), on ? C.accent : C.line, on ? 2 : 1); const txt = (x1 - x0) > 92 ? `m ${n.s.m.toFixed(1)}, ℓ ${n.s.l.toFixed(2)}` : (x1 - x0) > 44 ? `${n.s.m.toFixed(1)} | ${n.s.l.toFixed(1)}` : ""; if (txt) label(k, txt, (x0 + x1) / 2, rowY(j) + bh / 2, { align: "center", base: "middle", size: 10, color: C.ink }); };
      P.blocks.forEach(b => node(b, 0, false));
      let res;
      if (S.mode === "stream") { for (let i = 1; i <= st; i++) node(P.seq[i], 1, i === st); res = P.seq[st]; label(k, "running summary", left, rowY(1) - 5, { size: 10 }); }
      else { for (let j = 1; j <= st; j++) P.levels[j].forEach(n => node(n, j, j === st)); res = st ? P.levels[st][0] : P.blocks[0]; }
      const exact = (() => { const m = Math.max(...z); return m + Math.log(z.reduce((a, v) => a + Math.exp(v - m), 0)); })();
      const done = st === P.steps, cover = S.mode === "stream" ? res.hi : (st ? P.levels[st][0].hi : bs);
      out.innerHTML = `${S.mode === "stream" ? "streaming left to right" : "merging a balanced tree (as when blocks run on different processors)"} · merge rule: m = max(m₁, m₂), ℓ = ℓ₁e^(m₁ − m) + ℓ₂e^(m₂ − m) · step ${st} of ${P.steps}` + (done ? ` · result m + log ℓ = <b>${(res.m + Math.log(res.l)).toFixed(6)}</b>, exact log-sum-exp <b>${exact.toFixed(6)}</b>` : ` · ${S.mode === "stream" ? `the running summary covers logits 0–${cover - 1}` : "highlighted: the summaries just merged"}`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Serving tour: random routing versus two choices ----------
  L.register("two-choices", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 0.9, pol: "two" }; knobs(root, S, 2);
    const n = 24, r = rng(7);
    let q, t, nextArr, deps, area, served, sumT, maxSeen, arrivals;
    const reset = () => { q = Array.from({ length: n }, () => []); t = 0; nextArr = expo(r, S.lam * n); deps = Array(n).fill(Infinity); area = 0; served = 0; sumT = 0; maxSeen = 0; arrivals = 0; };
    reset();
    wire(root, S, { reset }, () => reset());
    root.querySelectorAll("input[data-k=lam]").forEach(el => el.addEventListener("input", reset));
    function advance(T) {
      while (true) {
        let j = 0; for (let i = 1; i < n; i++) if (deps[i] < deps[j]) j = i;
        const tn = Math.min(nextArr, deps[j]); if (tn > T) { area += q.reduce((a, x) => a + x.length, 0) * (T - t); t = T; return; }
        area += q.reduce((a, x) => a + x.length, 0) * (tn - t); t = tn;
        if (nextArr <= deps[j]) {
          let s;
          if (S.pol === "random") s = Math.floor(r() * n);
          else if (S.pol === "two") { const a = Math.floor(r() * n), b = Math.floor(r() * n); s = q[a].length <= q[b].length ? a : b; }
          else { s = 0; for (let i = 1; i < n; i++) if (q[i].length < q[s].length) s = i; }
          q[s].push(t); if (q[s].length === 1) deps[s] = t + expo(r, 1); maxSeen = Math.max(maxSeen, q[s].length); arrivals++;
          nextArr = t + expo(r, S.lam * n);
        } else { const a = q[j].shift(); sumT += t - a; served++; deps[j] = q[j].length ? t + expo(r, 1) : Infinity; }
      }
    }
    function draw(dt) {
      advance(t + (reduced() ? 2 : Math.min(0.1, Math.max(0, dt || 0) / 1000) * 6));
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 0.95 : 0.36), cap = 14;
      const B = box(0, n, 0, cap, narrow ? 30 : 40, 30, W - (narrow ? 42 : 56), H - 70);
      const cw = B.width / n, ch = B.height / cap;
      for (let i = 0; i < n; i++) { const len = q[i].length; for (let j = 0; j < Math.min(len, cap); j++) rect(k, B.X(i) + 2, B.Y(j + 1) + 1, cw - 4, ch - 2, j === 0 ? C.data : alpha(C.accent, 0.75)); if (len > cap) label(k, `+${len - cap}`, B.X(i + 0.5), B.top - 4, { align: "center", size: 9, color: C.accent }); }
      k.strokeStyle = alpha(C.line, 0.9); k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
      axes(k, B, { ys: [0, 5, 10], xl: narrow ? `${n} servers →` : `${n} servers (teal: in service, orange: waiting) →` });
      const names = { random: "random server", two: "better of two random servers", jsq: "shortest queue" };
      label(k, narrow ? `load ${Math.round(S.lam * 100)}%, ${S.pol === "two" ? "two choices" : names[S.pol]}` : `arrivals at ${Math.round(S.lam * 100)}% of capacity, sent to the ${names[S.pol]}`, narrow ? 8 : B.left, 16, { size: 11 });
      const theory = S.pol === "random" ? 1 / (1 - S.lam) : S.pol === "two" ? Array.from({ length: 12 }, (_, i) => S.lam ** (2 ** (i + 1) - 2)).reduce((a, b) => a + b, 0) : null;
      out.innerHTML = `simulated time ${t.toFixed(0)} service times, ${served.toLocaleString("en")} requests served · mean time in system <b>${served ? (sumT / served).toFixed(2) : "—"}</b> service times` + (theory ? ` (large-n theory ${theory.toFixed(2)})` : "") + ` · longest queue so far <b>${maxSeen}</b>`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- Serving playground: dynamic batching ----------
  L.register("batching-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 800, a: 5, b: 0.5, bmax: 32 }; knobs(root, S, 1); wire(root, S, {});
    function simulate(lam, a, b, Bmax, seed = 11) {
      const r = rng(seed), n = 6000, arr = []; let t = 0; for (let i = 0; i < n; i++) { t += expo(r, lam); arr.push(t); }
      const lat = [], batches = []; let free = 0, i = 0;
      while (i < n) {
        const start = Math.max(free, arr[i]); let j = i; while (j < n && arr[j] <= start && j - i < Bmax) j++;
        free = start + a + b * (j - i); batches.push([start, j - i]);
        for (let q = i; q < j; q++) lat.push(free - arr[q]); i = j;
        if (free - arr[Math.min(i, n - 1)] > 5) return { unstable: true };
      }
      const L2 = lat.slice(n / 10).sort((x, y) => x - y), pc = p => L2[Math.floor(p * (L2.length - 1))];
      return { lat: L2, mean: L2.reduce((x, y) => x + y, 0) / L2.length, p50: pc(0.5), p99: pc(0.99), batches, mb: batches.slice(batches.length / 10).reduce((x, y) => x + y[1], 0) / (batches.length * 0.9) };
    }
    function draw() {
      const lam = S.lam, a = S.a / 1000, b = S.b / 1000, Bmax = Math.round(S.bmax), cap = Bmax / (a + b * Bmax);
      const Pn = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.3 }), k = Pn.k;
      if (lam >= cap) { label(k, `unstable: ${lam} req/s exceeds the capacity ${cap.toFixed(0)} req/s of batches of ${Bmax}`, 12, 24, { size: 12, color: C.accent }); out.innerHTML = `capacity with batches of at most ${Bmax}: Bmax / (a + b·Bmax) = <b>${cap.toFixed(0)} req/s</b>; the queue grows without bound`; return; }
      const s = simulate(lam, a, b, Bmax);
      if (s.unstable) { label(k, "the queue is still growing at this load", 12, 24, { size: 12, color: C.accent }); out.innerHTML = `capacity ${cap.toFixed(0)} req/s; too close to it to settle in the simulated window`; return; }
      // left: batch sizes over a window of time
      const win = s.batches.slice(200, 200 + 120), t0 = win[0][0], t1 = win[win.length - 1][0];
      const A = boxIn(Pn.a, 0, (t1 - t0) * 1e3, 0, Bmax, 40, 24, 12, 34);
      win.forEach(([st, sz]) => { const x = A.X((st - t0) * 1e3); rect(k, x, A.Y(sz), Math.max(1.5, A.X((st - t0) * 1e3 + (a + b * sz) * 1e3) - x - 1), A.Y(0) - A.Y(sz), alpha(C.data, 0.75)); });
      const fp = lam * a / (1 - lam * b);
      if (fp <= Bmax) { k.setLineDash([4, 4]); k.strokeStyle = C.accent; k.beginPath(); k.moveTo(A.left, A.Y(fp)); k.lineTo(A.left + A.width, A.Y(fp)); k.stroke(); k.setLineDash([]); }
      const tsp = (t1 - t0) * 1e3, tst = tsp > 400 ? 100 : tsp > 160 ? 50 : tsp > 60 ? 20 : 10;
      axes(k, A, { xs: [...Array(Math.floor(tsp / tst) + 1).keys()].map(i => i * tst), ys: [0, Math.round(Bmax / 2), Bmax], xl: "time (ms) →" });
      label(k, "batch sizes (dashed: λa/(1 − λb))", A.left, Pn.a.y + 12, { size: 11 });
      // right: latency distribution
      const hi = s.lat[s.lat.length - 1] * 1e3, bins = 30, h = Array(bins).fill(0); s.lat.forEach(v => h[Math.min(bins - 1, Math.floor(v * 1e3 / hi * bins))]++);
      const Bx = boxIn(Pn.b, 0, hi, 0, Math.max(...h) * 1.1, 14, 24, 12, 34);
      h.forEach((c, i) => rect(k, Bx.X(i * hi / bins) + 0.5, Bx.Y(c), Bx.X(hi / bins) - Bx.X(0) - 1, Bx.Y(0) - Bx.Y(c), alpha(C.accent, 0.7)));
      [["p50", s.p50], ["p99", s.p99]].forEach(([nm, v]) => { const x = Bx.X(v * 1e3); k.strokeStyle = C.ink; k.beginPath(); k.moveTo(x, Bx.top); k.lineTo(x, Bx.Y(0)); k.stroke(); label(k, nm, x + 3, Bx.top + 10, { size: 10, color: C.ink }); });
      const step = hi > 200 ? 100 : hi > 80 ? 20 : hi > 30 ? 10 : 5;
      axes(k, Bx, { xs: [...Array(Math.floor(hi / step) + 1).keys()].map(i => i * step), xl: "latency (ms) →" });
      label(k, "latency distribution", Bx.left, Pn.b.y + 12, { size: 11 });
      out.innerHTML = `${lam} req/s, batch time ${S.a} + ${S.b}·B ms, at most ${Bmax} per batch (capacity ${cap.toFixed(0)} req/s, one at a time ${(1 / (a + b)).toFixed(0)}) · mean batch <b>${s.mb.toFixed(1)}</b>${lam * a > 1 && fp <= Bmax ? ` (fixed point ${fp.toFixed(1)})` : ""} · latency mean <b>${(s.mean * 1e3).toFixed(1)} ms</b>, p50 ${(s.p50 * 1e3).toFixed(1)} ms, p99 <b>${(s.p99 * 1e3).toFixed(1)} ms</b>` + (lam * a > 1 && fp <= Bmax ? ` · predicted mean ≈ 1.5 a/(1 − λb) = ${(1.5 * a / (1 - lam * b) * 1e3).toFixed(1)} ms` : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
