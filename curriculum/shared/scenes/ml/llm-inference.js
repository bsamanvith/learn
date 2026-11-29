// Live figures for the "Inference and efficiency" stream (ml/llm/inference/*) and the claimed
// ml/llm chapters it builds on. Every number a figure shows comes from the same cost model as the
// chapter's code/*.py: a step takes max(FLOPs / peak, bytes / bandwidth), for a Llama-3-8B-shaped
// model (32 layers, 32 query and 8 key-value heads of 128, 7.5B parameters in matmuls) on an H100.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 18, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 24, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 24 + k.measureText(text).width + 16;
    }
  }
  function ints(root, S, keys, digits = 0) {
    const show = knobs(root, S, digits);
    const all = () => { show(); for (const key of keys) { const o = root.querySelector(`[data-out="${key}"]`); if (o && S[key + "Fmt"]) o.textContent = S[key + "Fmt"](S[key]); } };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", all));
    all(); return all;
  }
  const ms = s => s === 0 ? "0" : s < 1e-3 ? `${fmt(s * 1e6, 0)} µs` : s < 1 ? `${fmt(s * 1e3, s < 0.01 ? 2 : 1)} ms` : `${fmt(s, 2)} s`;

  // ---- the shared cost model (same constants as inference-pipeline.py) ----
  const M8 = { L: 32, H: 32, HKV: 8, DH: 128, Nm: 7.505e9 };
  const CHIPS = { h100: { peak: 989e12, bw: 3.35e12, name: "H100" }, a100: { peak: 312e12, bw: 2.039e12, name: "A100" } };
  const kvTok = (m, bytes = 2) => 2 * m.L * m.HKV * m.DH * bytes;
  // One forward pass: B sequences, each adding `chunk` tokens on top of context t.
  function step(m, chip, B, t, bits, chunk = 1) {
    const fl = B * chunk * 2 * m.Nm + B * 4 * m.L * m.H * m.DH * (chunk * t + chunk * (chunk - 1) / 2);
    const by = m.Nm * bits / 8 + B * (t + chunk) * kvTok(m);
    return { fl, by, tc: fl / chip.peak, tm: by / chip.bw, t: Math.max(fl / chip.peak, by / chip.bw), I: fl / by };
  }
  L.inferenceModel = { M8, CHIPS, step, kvTok };

  // ---------- Inference pipeline · a request's timeline: one prefill, then n decode steps ----------
  L.register("pipeline-timeline", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lp: 11, lo: 8, lb: 0, bits: 16, tween: null,
      lpFmt: v => (2 ** v).toLocaleString(), loFmt: v => (2 ** v).toLocaleString(), lbFmt: v => String(2 ** v) };
    const show = ints(root, S, ["lp", "lo", "lb"]);
    wire(root, S, {});
    function draw() {
      const P = 2 ** S.lp, n = 2 ** S.lo, B = 2 ** S.lb, chip = CHIPS.h100;
      const pre = step(M8, chip, B, 0, S.bits, P);
      const mid = step(M8, chip, B, P + n / 2, S.bits);     // a decode step at the average context
      const first = step(M8, chip, B, P, S.bits), last = step(M8, chip, B, P + n - 1, S.bits);
      const ttft = pre.t, tpot = mid.t, e2e = ttft + (n - 1) * tpot;
      const Pn = panes(cv, { frac: 0.6, wide: 0.4, narrow: 1.5 }), { k } = Pn;
      // panel a: the timeline
      const A = boxIn(Pn.a, 0, e2e, 0, 1, 12, 34, 14, 40);
      label(k, "one request, start to finish", A.left, Pn.a.y + 12, { size: 11, base: "middle", color: C.ink });
      k.fillStyle = alpha(C.accent, 0.85); k.fillRect(A.X(0), A.Y(0.85), Math.max(2, A.X(ttft) - A.X(0)), A.Y(0.45) - A.Y(0.85));
      const stepsShown = (A.X(ttft + tpot) - A.X(ttft)) >= 4 ? n - 1 : 0;
      for (let i = 0; i < stepsShown; i++) {
        const x0 = A.X(ttft + i * tpot), w = A.X(ttft + (i + 1) * tpot) - x0;
        k.fillStyle = alpha(C.data, i % 2 ? 0.55 : 0.85); k.fillRect(x0, A.Y(0.85), Math.max(0.6, w - (w > 3 ? 1 : 0)), A.Y(0.45) - A.Y(0.85));
      }
      if (stepsShown < n - 1) { k.fillStyle = alpha(C.data, 0.8); k.fillRect(A.X(ttft + stepsShown * tpot), A.Y(0.85), A.X(e2e) - A.X(ttft + stepsShown * tpot), A.Y(0.45) - A.Y(0.85)); }
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0.3)); k.lineTo(A.left + A.width, A.Y(0.3)); k.stroke();
      const tick = [0, 0.25, 0.5, 0.75, 1].map(f => f * e2e);
      for (const x of tick) label(k, ms(x), A.X(x), A.Y(0.3) + 14, { align: x === 0 ? "left" : x === e2e ? "right" : "center", size: 10 });
      legend(k, [["prefill", C.accent], ["decode steps", C.data]], A.left, A.Y(0.3) + 32);
      // panel b: what bounds each phase
      const Bb = boxIn(Pn.b, 0, 1, 0, 4, 12, 34, 14, 22);
      label(k, "what each phase waits for", Bb.left, Pn.b.y + 12, { size: 11, base: "middle", color: C.ink });
      const rows = [["prefill · arithmetic", pre.tc, pre.t], ["prefill · reading memory", pre.tm, pre.t], ["decode step · arithmetic", mid.tc, mid.t], ["decode step · reading memory", mid.tm, mid.t]];
      rows.forEach(([name, v, tot], i) => {
        const y0 = Bb.Y(4 - i) + 4, h = (Bb.Y(3) - Bb.Y(4)) - 8, f = v / tot;
        const by = y0 + Math.max(16, h * 0.42), bh = Math.max(10, h - (by - y0));
        k.fillStyle = alpha(C.line, 0.35); k.fillRect(Bb.left, by, Bb.width, bh);
        k.fillStyle = f > 0.999 ? (i < 2 ? C.accent : C.data) : alpha(i < 2 ? C.accent : C.data, 0.4);
        k.fillRect(Bb.left, by, Math.max(2, Bb.width * f), bh);
        label(k, name, Bb.left, by - 4, { size: 11, color: f > 0.999 ? C.ink : C.muted });
        label(k, ms(v), Bb.left + Bb.width, by - 4, { size: 11, align: "right", color: f > 0.999 ? C.ink : C.muted });
        if (f > 0.999 && bh >= 13) label(k, "the limit", Bb.left + 6, by + bh / 2, { size: 11, base: "middle", color: C.panel });
      });
      out.innerHTML = `8B model, ${S.bits}-bit weights, H100, batch ${B}, prompt ${P.toLocaleString()}, ${n.toLocaleString()} output tokens<br><b>Time to first token ${ms(ttft)}</b>: ${pre.tc >= pre.tm ? "compute" : "bandwidth"} bound, ${fmt(pre.I, 0)} FLOP/B<br><b>Time per output token ${ms(tpot)}</b>: ${mid.tc >= mid.tm ? "compute" : "bandwidth"} bound, ${fmt(mid.I, 1)} FLOP/B, ${ms(first.t)} → ${ms(last.t)} as the cache grows<br><b>End to end ${ms(e2e)}</b> · ${fmt(B / tpot, 0)} tokens/s in total, ${fmt(1 / tpot, 0)} per user`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Inference pipeline playground · prefill and decode on the roofline ----------
  L.register("roofline-points", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lp: 11, lb: 0, lt: 11, bits: 16, chip: "h100", tween: null,
      lpFmt: v => (2 ** v).toLocaleString(), lbFmt: v => String(2 ** v), ltFmt: v => (2 ** v).toLocaleString() };
    const show = ints(root, S, ["lp", "lb", "lt"]);
    wire(root, S, {});
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95), chip = CHIPS[S.chip];
      const B = box(-1, 4.3, 10.5, 15.3, 54, 26, W - 70, H - 72);
      axes(k, B, { xs: [-1, 0, 1, 2, 3, 4], ys: [11, 12, 13, 14, 15], fx: x => x < 0 ? "0.1" : String(10 ** x), fy: y => `1e${y}`, xl: "arithmetic intensity, FLOP per byte (log)", yl: "achieved FLOP/s (log)", grid: true });
      const ridge = Math.log10(chip.peak / chip.bw);
      curve(k, B, x => Math.log10(Math.min(chip.peak, chip.bw * 10 ** x)), -1, 4.3, C.ink, 2.2);
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.muted, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(ridge), B.top); k.lineTo(B.X(ridge), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, `ridge ${fmt(chip.peak / chip.bw, 0)}`, B.X(ridge) + 5, B.top + 10, { size: 11 });
      const P = 2 ** S.lp, Bt = 2 ** S.lb, t = 2 ** S.lt;
      const pre = step(M8, chip, 1, 0, S.bits, P), dec = step(M8, chip, Bt, t, S.bits);
      const pt = (s, color, name) => {
        const x = clamp(Math.log10(s.I), -1, 4.3), y = Math.log10(s.fl / s.t);
        dot(k, B.X(x), B.Y(y), 7, color, C.panel, 2);
        label(k, name, B.X(x) + (x > 3.4 ? -10 : 10), B.Y(y) + 16, { size: 11, color: C.ink, align: x > 3.4 ? "right" : "left" });
      };
      pt(pre, C.accent, "prefill"); pt(dec, C.data, `decode, batch ${Bt}`);
      const eff = s => `${fmt(100 * s.fl / s.t / chip.peak, 1)}% of peak`;
      out.innerHTML = `${chip.name}, ${S.bits}-bit weights · <b>prefill</b> of ${P.toLocaleString()} tokens: intensity <b>${fmt(pre.I, 0)}</b> FLOP/B, ${ms(pre.t)}, ${eff(pre)} · <b>decode</b> step for ${Bt} sequence${Bt > 1 ? "s" : ""} at context ${t.toLocaleString()}: intensity <b>${fmt(dec.I, 1)}</b>, ${ms(dec.t)}, ${eff(dec)}; weights ${fmt(M8.Nm * S.bits / 8e9, 1)} GB, KV cache read ${fmt(Bt * t * kvTok(M8) / 1e9, 2)} GB`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- KV cache · query heads sharing key-value heads, and what the cache costs ----------
  L.register("kv-grouping", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lg: 2, kind: "gqa", lc: 13, lb: 5, tween: null,
      lgFmt: v => String(2 ** v), lcFmt: v => (2 ** v).toLocaleString(), lbFmt: v => String(2 ** v) };
    const show = ints(root, S, ["lg", "lc", "lb"]);
    wire(root, S, {});
    function draw() {
      const nh = 32, g = 2 ** S.lg, nkv = nh / g, mla = S.kind === "mla";
      const per = mla ? 32 * (512 + 64) * 2 : 2 * 32 * nkv * 128 * 2, ctx = 2 ** S.lc, B = 2 ** S.lb;
      const cache = per * ctx * B, wts = 16.06e9, cap = 80e9;
      const Pn = panes(cv, { frac: 0.55, wide: 0.34, narrow: 1.2 }), { k } = Pn;
      // panel a: heads
      const a = Pn.a, x0 = a.x + 16, x1 = a.x + a.w - 16, yq = a.y + 40, yk = a.y + a.h - 46;
      label(k, "32 query heads", x0, a.y + 16, { size: 11, base: "middle", color: C.ink });
      label(k, mla ? "one shared latent per token (512 + 64 numbers)" : `${nkv} key–value head${nkv > 1 ? "s" : ""}, cached`, x0, a.y + a.h - 16, { size: 11, base: "middle", color: C.ink });
      const qx = i => x0 + (x1 - x0) * (i + 0.5) / nh;
      const kx = j => mla ? (x0 + x1) / 2 : x0 + (x1 - x0) * (j + 0.5) / nkv;
      k.lineWidth = 1;
      for (let i = 0; i < nh; i++) { const j = Math.floor(i / g); k.strokeStyle = alpha(C.accent, 0.45); k.beginPath(); k.moveTo(qx(i), yq + 6); k.lineTo(kx(j), yk - 8); k.stroke(); }
      for (let i = 0; i < nh; i++) dot(k, qx(i), yq, Math.min(5, (x1 - x0) / nh / 2.4), C.accent, null);
      if (mla) { const w = (x1 - x0) * 0.5; k.fillStyle = alpha(C.data, 0.85); k.fillRect((x0 + x1) / 2 - w / 2, yk - 8, w, 16); }
      else for (let j = 0; j < nkv; j++) { const w = Math.max(4, Math.min(26, (x1 - x0) / nkv - 4)); k.fillStyle = alpha(C.data, 0.85); k.fillRect(kx(j) - w / 2, yk - 8, w, 16); }
      // panel b: memory bar
      const b = Pn.b, top = Math.max(cap, wts + cache) * 1.08;
      const Bx = boxIn(b, 0, top / 1e9, 0, 1, 12, 40, 16, 44);
      label(k, `GPU memory, ${B} users × ${ctx.toLocaleString()} tokens`, Bx.left, b.y + 16, { size: 11, base: "middle", color: C.ink });
      const yb = Bx.Y(0.75), hb = Bx.Y(0.25) - Bx.Y(0.75);
      k.fillStyle = alpha(C.ink, 0.45); k.fillRect(Bx.X(0), yb, Bx.X(wts / 1e9) - Bx.X(0), hb);
      k.fillStyle = cache + wts > cap ? alpha(C.bad, 0.75) : alpha(C.data, 0.85); k.fillRect(Bx.X(wts / 1e9), yb, Bx.X((wts + cache) / 1e9) - Bx.X(wts / 1e9), hb);
      k.strokeStyle = C.ink; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(Bx.X(80), Bx.top); k.lineTo(Bx.X(80), Bx.top + Bx.height); k.stroke(); k.setLineDash([]);
      label(k, "80 GB", Bx.X(80) - 4, Bx.top + 8, { size: 11, align: "right" });
      const stp = top / 1e9 > 160 ? 40 : 20, uniq = []; for (let t = 0; t <= top / 1e9; t += stp) uniq.push(t);
      uniq.forEach((t, i) => label(k, `${t}`, Bx.X(t), Bx.top + Bx.height + 14, { align: i === 0 ? "left" : i === uniq.length - 1 ? "right" : "center", size: 10 }));
      legend(k, [["weights", alpha(C.ink, 0.45)], ["KV cache", C.data]], Bx.left, Bx.top + Bx.height + 32);
      const name = mla ? "latent attention" : g === 1 ? "multi-head" : g === 32 ? "multi-query" : `grouped-query, groups of ${g}`;
      out.innerHTML = `8B-shaped model, ${name} · cache <b>${fmt(per / 1024, mla ? 1 : 0)} KiB</b> per token · ${B} × ${ctx.toLocaleString()} tokens = <b>${fmt(cache / 1e9, 1)} GB</b> on top of 16.1 GB of weights · ${cache + wts > cap ? "<b>does not fit</b> on one 80 GB GPU" : "fits on one 80 GB GPU"} · attention at decode does <b>${mla ? 242 : g}</b> FLOPs per cached byte`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- KV cache playground · a cache budget for real model shapes ----------
  L.register("kv-budget", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const MODELS = {
      l2: { name: "Llama 2 7B (multi-head)", W: 6.74e9 * 2, per: 2 * 32 * 32 * 128 * 2, win: 0 },
      l3: { name: "Llama 3 8B (GQA, 8 KV heads)", W: 8.03e9 * 2, per: 2 * 32 * 8 * 128 * 2, win: 0 },
      mis: { name: "Mistral 7B (GQA + 4k window)", W: 7.24e9 * 2, per: 2 * 32 * 8 * 128 * 2, win: 4096 },
      l70: { name: "Llama 3 70B (GQA, 8 KV heads)", W: 70.6e9 * 2, per: 2 * 80 * 8 * 128 * 2, win: 0 },
      ds: { name: "DeepSeek-V3 671B (latent attention, FP8 weights)", W: 671e9, per: 61 * (512 + 64) * 2, win: 0 },
    };
    const S = { model: "l3", lc: 13, lb: 4, cbits: 16, gpus: 1, tween: null,
      lcFmt: v => (2 ** v).toLocaleString(), lbFmt: v => String(2 ** v) };
    const show = ints(root, S, ["lc", "lb"]);
    wire(root, S, {});
    function draw() {
      const m = MODELS[S.model], B = 2 ** S.lb, per = m.per * S.cbits / 16, cap = 80e9 * S.gpus;
      const mem = c => m.W + B * per * (m.win ? Math.min(c, m.win) : c);
      const { k, W, H } = shape(cv, 0.48, 0.95);
      const ymax = Math.max(cap * 1.15, mem(2 ** 17) * 1.02, m.W * 1.3) / 1e9;
      const Bx = box(10, 17, 0, ymax, 58, 26, W - 76, H - 72);
      const raw = ymax / 4, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map(m => m * mag).find(v => v >= raw);
      const ys = []; for (let y = 0; y <= ymax; y += st) ys.push(y);
      axes(k, Bx, { xs: [10, 11, 12, 13, 14, 15, 16, 17], ys, fx: x => x >= 10 ? `${2 ** (x - 10)}k` : String(2 ** x), fy: y => `${y}`, xl: "context length (tokens, log scale)", yl: "", grid: true });
      label(k, "GB", Bx.left - 7, Bx.top - 12, { size: 11, align: "right" });
      k.fillStyle = alpha(C.bad, 0.06); k.fillRect(Bx.left, Bx.top, Bx.width, Bx.Y(cap / 1e9) - Bx.top);
      k.strokeStyle = C.bad; k.lineWidth = 1.5; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Bx.left, Bx.Y(cap / 1e9)); k.lineTo(Bx.left + Bx.width, Bx.Y(cap / 1e9)); k.stroke(); k.setLineDash([]);
      label(k, `${S.gpus} × 80 GB`, Bx.left + 6, Bx.Y(cap / 1e9) + 14, { size: 11, color: C.bad });
      if (Bx.Y(cap / 1e9) - Bx.top > 30) label(k, "over GPU memory", Bx.left + Bx.width - 6, Bx.top + 14, { size: 11, color: C.bad, align: "right" });
      curve(k, Bx, x => m.W / 1e9, 10, 17, alpha(C.muted, 0.8), 1.6, { dash: [3, 4] });
      curve(k, Bx, x => mem(2 ** x) / 1e9, 10, 17, C.data, 2.6);
      const c = 2 ** S.lc, tot = mem(c);
      dot(k, Bx.X(S.lc), Bx.Y(Math.min(ymax, tot / 1e9)), 6, C.panel, C.accent, 3);
      legend(k, [["weights + cache", C.data], ["weights", alpha(C.muted, 0.8), [3, 4]]], Bx.left + 6, 12);
      const fitB = Math.max(0, Math.floor((cap - m.W - 5e9 * S.gpus) / (per * (m.win ? Math.min(c, m.win) : c))));
      out.innerHTML = `${m.name} · cache <b>${fmt(per / 1024, 1)} KiB</b>/token at ${S.cbits} bits${m.win ? ` (at most ${m.win.toLocaleString()} tokens kept)` : ""} · ${B} users × ${c.toLocaleString()} tokens: <b>${fmt((tot - m.W) / 1e9, 1)} GB</b> of cache + ${fmt(m.W / 1e9, 0)}&nbsp;GB of weights = <b>${fmt(tot / 1e9, 0)}&nbsp;GB</b> · ${tot <= cap ? "fits" : "<b>does not fit</b>"} on ${S.gpus} GPU${S.gpus > 1 ? "s" : ""} · largest batch that fits at this context (5 GB per GPU reserved): <b>${fitB}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Decoding · temperature and truncation on a ten-token distribution ----------
  // The logits are the chapter's z = (3, 2.5, 2, 1, 0.5, 0, -0.5, -1, -2, -3).
  L.register("temperature-truncation", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const WORDS = ["time", "day", "night", "morning", "hill", "star", "river", "dream", "cat", "spoon"];
    const Z = [3, 2.5, 2, 1, 0.5, 0, -0.5, -1, -2, -3];
    const S = { T: 1, mode: "none", k: 3, tp: 0.9, mp: 0.1, tween: null, kFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["k"], 2);
    wire(root, S, {});
    const H2 = p => -p.reduce((s, v) => s + (v > 0 ? v * Math.log2(v) : 0), 0);
    function draw() {
      const m = Math.max(...Z), e = Z.map(z => Math.exp((z - m) / S.T)), sm = e.reduce((a, b) => a + b, 0), p = e.map(v => v / sm);
      let keep = p.map(() => true);
      if (S.mode === "topk") keep = p.map((_, i) => i < Math.round(S.k));
      if (S.mode === "topp") { let c = 0; keep = p.map(v => { const k = c < S.tp; c += v; return k; }); }
      if (S.mode === "minp") keep = p.map(v => v >= S.mp * p[0]);
      const mass = p.reduce((s, v, i) => s + (keep[i] ? v : 0), 0), q = p.map((v, i) => keep[i] ? v / mass : 0);
      const { k, W, H } = shape(cv, 0.42, 1.0), narrow = W < 600;
      const top = Math.max(0.2, Math.ceil(Math.max(...p, ...q) * 1.1 * 10) / 10);
      const B = box(0, 10, 0, top, 44, 30, W - 58, H - (narrow ? 104 : 80));
      const ys = []; for (let y = 0; y <= top + 1e-9; y += top > 0.6 ? 0.2 : 0.1) ys.push(Math.round(y * 10) / 10);
      axes(k, B, { ys, fy: v => v.toFixed(1), grid: true });
      for (let i = 0; i < 10; i++) {
        const x0 = B.X(i + 0.12), w = B.X(i + 0.88) - x0;
        k.fillStyle = alpha(C.muted, 0.3); k.fillRect(x0, B.Y(p[i]), w * 0.45, B.Y(0) - B.Y(p[i]));
        k.fillStyle = keep[i] ? C.accent : alpha(C.bad, 0.25); k.fillRect(x0 + w * 0.5, B.Y(q[i]), w * 0.5, B.Y(0) - B.Y(q[i]));
        k.save(); k.translate(B.X(i + 0.5), B.Y(0) + 10); if (narrow) k.rotate(-1.0);
        label(k, WORDS[i], 0, 0, { align: narrow ? "right" : "center", base: narrow ? "middle" : "top", size: 11, color: keep[i] ? C.ink : C.muted }); k.restore();
      }
      legend(k, [["at temperature T", alpha(C.muted, 0.6)], ["truncated", C.accent]], B.left + 6, 12);
      const tail = q.slice(4).reduce((a, b) => a + b, 0);
      out.innerHTML = `"Once upon a …" · T = <b>${fmt(S.T, 2)}</b> · ${S.mode === "none" ? "no truncation" : S.mode === "topk" ? `top-k, k = ${Math.round(S.k)}` : S.mode === "topp" ? `top-p (nucleus), p = ${fmt(S.tp, 2)}` : `min-p = ${fmt(S.mp, 2)} × the top probability`} · keeps <b>${keep.filter(Boolean).length}</b> tokens holding ${fmt(100 * mass, 1)}% of the mass · entropy <b>${fmt(H2(q), 2)}</b> bits (${fmt(H2(p), 2)} before truncation) · chance of a word ranked 5th or lower: <b>${fmt(100 * tail, 1)}%</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Decoding playground · greedy, beam and MAP on a tree language model ----------
  // The same table as decoding-and-sampling.py: vocabulary a, b and end ($), length at most 3.
  L.register("beam-tree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const TABLE = { "": [0.40, 0.25, 0.35], a: [0.30, 0.30, 0.40], b: [0.80, 0.15, 0.05], aa: [0.34, 0.33, 0.33], ab: [0.34, 0.33, 0.33], ba: [0.05, 0.05, 0.90], bb: [0.4, 0.4, 0.2] };
    const nxt = pre => pre.length >= 3 ? [0, 0, 1] : TABLE[pre] || [0, 0, 1];
    const S = { k: 1, al: 0, tween: null, kFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["k"], 1);
    wire(root, S, {});
    // tree nodes: prefixes and finished sequences (ending in $)
    const nodes = [], leafY = {};
    (function walk(pre) { nodes.push(pre); if (pre.endsWith("$")) return; ["a", "b", "$"].forEach((ch, i) => { if (nxt(pre)[i] > 0) walk(pre + ch); }); })("");
    const leaves = nodes.filter(n => n.endsWith("$")); leaves.forEach((l, i) => leafY[l] = i);
    const yOf = n => n.endsWith("$") ? leafY[n] : (() => { const ys = leaves.filter(l => l.startsWith(n)).map(l => leafY[l]); return (Math.min(...ys) + Math.max(...ys)) / 2; })();
    const lp = seq => { let s = 0, pre = ""; for (const ch of seq) { s += Math.log(nxt(pre)["ab$".indexOf(ch)]); pre += ch; } return s; };
    function beam(k, al) {
      let live = [[0, ""]]; const done = [], seen = new Set([""]);
      while (live.length) {
        const cand = [];
        for (const [l, pre] of live) nxt(pre).forEach((q, i) => { if (q > 0) cand.push([l + Math.log(q), pre + "ab$"[i]]); });
        cand.sort((x, y) => y[0] - x[0]);
        const top = cand.slice(0, k); top.forEach(c => seen.add(c[1]));
        done.push(...top.filter(c => c[1].endsWith("$"))); live = top.filter(c => !c[1].endsWith("$"));
      }
      const score = c => c[0] / Math.pow(c[1].length, al);
      return { best: done.reduce((a, c) => score(c) > score(a) ? c : a), seen };
    }
    function draw() {
      const kk = Math.round(S.k), { best, seen } = beam(kk, S.al), greedy = beam(1, 0).best;
      const map = leaves.reduce((a, l) => lp(l) > lp(a) ? l : a);
      const { k, W, H } = shape(cv, 0.55, 1.75);
      const Bx = box(0, 4, -0.6, leaves.length - 0.4, 24, 16, W - 120, H - 30);
      const onPath = (n, seq) => seq.startsWith(n);
      for (const n of nodes) if (n) {
        const par = n.slice(0, -1), x0 = Bx.X(par.length), y0 = Bx.Y(leaves.length - 1 - yOf(par)), x1 = Bx.X(n.length), y1 = Bx.Y(leaves.length - 1 - yOf(n));
        const q = nxt(par)["ab$".indexOf(n.slice(-1))];
        let col = alpha(C.ink, 0.35), lw = 1.4;
        if (onPath(n, map)) { col = C.good; lw = 3; }
        if (onPath(n, best[1])) { col = C.accent; lw = 3.5; }
        k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
        if (q < 1) { const f = W < 600 ? 0.5 : 0.72, lx = x0 + (x1 - x0) * f, ly = y0 + (y1 - y0) * f; k.fillStyle = C.panel; k.fillRect(lx - 14, ly - 7, 28, 13); label(k, q.toFixed(2), lx, ly, { align: "center", base: "middle", size: 10 }); }
      }
      for (const n of nodes) {
        const x = Bx.X(n.length), y = Bx.Y(leaves.length - 1 - yOf(n));
        dot(k, x, y, n.endsWith("$") ? 4 : 5, seen.has(n) ? C.data : C.panel, C.data, 1.5);
        if (n.endsWith("$")) label(k, `${n.replace("$", "") || "(empty)"}  ${Math.exp(lp(n)).toFixed(3)}`, x + 9, y, { base: "middle", size: 11, color: n === map ? C.good : n === best[1] ? C.accent : C.muted });
      }
      out.innerHTML = `beam width <b>${kk}</b>${kk === 1 ? " (greedy)" : ""}, length normalisation α = <b>${fmt(S.al, 1)}</b> · returns <b>${best[1].replace("$", "") || "the empty sequence"}</b> (p = ${fmt(Math.exp(best[0]), 3)}) · greedy returns ${greedy[1].replace("$", "")} (p = ${fmt(Math.exp(greedy[0]), 3)}) · the most likely sequence is <b>${map.replace("$", "") || "the empty sequence"}</b> (p = ${fmt(Math.exp(lp(map)), 3)}) · filled dots: hypotheses the beam kept`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
