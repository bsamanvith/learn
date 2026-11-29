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
  // ---------- Batching · static versus continuous batching on 8 slots ----------
  L.register("batch-lanes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "static", seed: 3, mean: 30, tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, { regen: () => { S.seed++; } });
    const LANES = 8, T = 240;
    function lengths() { const r = L.rng(S.seed * 7919 + Math.round(S.mean)); return Array.from({ length: 400 }, () => 1 + Math.floor(-Math.log(1 - r()) * S.mean)); }
    function schedule() {
      const Ls = lengths(), segs = []; let next = 0, done = 0, busy = 0;
      if (S.mode === "static") {
        let t = 0;
        while (t < T) {
          const grp = Ls.slice(next, next + LANES); next += LANES; const len = Math.max(...grp) + 1;
          grp.forEach((l, i) => { segs.push({ lane: i, t0: t, pre: 1, len: l, idle: len - 1 - l, id: next - LANES + i }); });
          grp.forEach(l => { if (t + 1 + l <= T) done++; busy += Math.max(0, Math.min(T, t + 1 + l) - t); });
          t += len;
        }
      } else {
        const free = Array(LANES).fill(0);
        for (;;) {
          let lane = 0; for (let i = 1; i < LANES; i++) if (free[i] < free[lane]) lane = i;
          const t0 = free[lane]; if (t0 >= T) break;
          const l = Ls[next++]; segs.push({ lane, t0, pre: 1, len: l, idle: 0, id: next - 1 });
          if (t0 + 1 + l <= T) done++; busy += Math.max(0, Math.min(T, t0 + 1 + l) - t0); free[lane] = t0 + 1 + l;
        }
      }
      return { segs, done, util: busy / (T * LANES) };
    }
    function draw() {
      const { segs, done, util } = schedule();
      const { k, W, H } = shape(cv, 0.36, 0.85);
      const Bx = box(0, T, 0, LANES, 58, 22, W - 72, H - 64), lh = (Bx.Y(0) - Bx.Y(1));
      for (let i = 0; i < LANES; i++) label(k, `slot ${i + 1}`, Bx.left - 8, Bx.Y(LANES - i - 0.5), { align: "right", base: "middle", size: 11 });
      k.fillStyle = alpha(C.line, 0.25); k.fillRect(Bx.left, Bx.top, Bx.width, Bx.height);
      for (const g of segs) {
        if (g.t0 >= T) continue;
        const y = Bx.Y(LANES - g.lane) + 2, h = lh - 4, x = t => Bx.X(Math.min(T, t));
        k.fillStyle = C.accent; k.fillRect(x(g.t0), y, Math.max(1, x(g.t0 + 1) - x(g.t0)), h);
        k.fillStyle = alpha(C.data, g.id % 2 ? 0.75 : 0.95); k.fillRect(x(g.t0 + 1), y, x(g.t0 + 1 + g.len) - x(g.t0 + 1), h);
        if (g.idle > 0) { k.fillStyle = alpha(C.bad, 0.18); k.fillRect(x(g.t0 + 1 + g.len), y, x(g.t0 + 1 + g.len + g.idle) - x(g.t0 + 1 + g.len), h); }
        k.strokeStyle = C.panel; k.lineWidth = 1; k.strokeRect(x(g.t0), y, x(g.t0 + 1 + g.len) - x(g.t0), h);
      }
      const narrowL = W < 600;
      for (const t of narrowL ? [0, 240] : [0, 60, 120, 180, 240]) label(k, String(t), Bx.X(t), Bx.Y(0) + 15, { align: t === 0 ? "left" : t === T ? "right" : "center", size: 11 });
      label(k, "decode steps", Bx.left + Bx.width / 2, Bx.Y(0) + (narrowL ? 15 : 32), { align: "center", size: 11 });
      legend(k, [["prefill", C.accent], ["decoding", C.data], [narrowL ? "idle" : "idle, waiting for the batch", alpha(C.bad, 0.5)]], narrowL ? 4 : Bx.left, 10);
      out.innerHTML = `${S.mode === "static" ? "Static batching: a batch starts together and ends when its longest request ends" : "Continuous batching: a slot takes the next request as soon as it frees"} · output lengths exponential, mean <b>${S.mean}</b> steps · busy <b>${fmt(100 * util, 0)}%</b> of slot-steps · <b>${done}</b> requests finished in ${T} steps`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Batching playground · load against latency for a continuous-batching server ----------
  // A discrete-event simulation of the 8B model on one H100: Poisson arrivals, prefill-priority
  // continuous batching with a slot cap, step time max(FLOPs / peak, bytes / bandwidth).
  L.register("load-latency", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cap: 64, lp: 10, mo: 200, chunk: "off", tween: null, lpFmt: v => (2 ** v).toLocaleString(), capFmt: v => String(Math.round(v)), moFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["cap", "lp", "mo"]);
    let cache = null, key = "";
    wire(root, S, {});
    const chip = CHIPS.h100, NM = M8.Nm, KV = kvTok(M8), WB = 2 * NM, FREE = 80e9 - 16.06e9 - 5e9;
    // The same random stream at every rate (common random numbers), so the curve is not noisy between rates.
    function sim(rate, cap, P, mo, chunk, Tend = 60) {
      const r = L.rng(cap * 7919 + P * 13 + mo); let t = 0, nx = -Math.log(1 - r()) / rate; const q = [], run = [], ttft = [];
      let toks = 0;
      while (t < Tend) {
        while (nx <= t) { { const left = 1 + Math.floor(-Math.log(1 - r()) * mo); q.push({ a: nx, ctx: 0, P, left, need: P + left, first: false }); } nx += -Math.log(1 - r()) / rate; }
        let mem = run.reduce((s, x) => s + x.need, 0) * KV;
        while (q.length && run.length < cap && mem + q[0].need * KV < FREE) { const x = q.shift(); x.pre = x.P; mem += x.need * KV; run.push(x); }
        if (!run.length) { t = nx; continue; }
        let budget = chunk === "on" ? 256 : Infinity, preTok = 0, decTok = 0, ctxTok = 0;
        for (const x of run) {
          x.emit = false;
          if (x.pre > 0) { if (budget <= 0) continue; const c = Math.min(x.pre, budget); budget -= c; x.pre -= c; preTok += c; ctxTok += x.ctx; x.ctx += c; if (x.pre === 0) { x.emit = true; x.first = true; } }
          else { decTok++; ctxTok += x.ctx; x.emit = true; }
        }
        const fl = 2 * NM * (preTok + decTok), by = WB + (ctxTok + preTok) * KV;
        t += Math.max(fl / chip.peak, by / chip.bw);
        for (const x of run) if (x.emit) { if (x.first) { x.first = false; ttft.push(t - x.a); } x.left--; x.ctx++; toks++; }
        for (let i = run.length - 1; i >= 0; i--) if (run[i].left <= 0) run.splice(i, 1);
      }
      ttft.sort((a, b) => a - b);
      const mean = ttft.reduce((a, b) => a + b, 0) / Math.max(1, ttft.length), p90 = ttft[Math.floor(0.9 * (ttft.length - 1))] || 0;
      return { mean, p90, thr: toks / t, backlog: q.length };
    }
    const RATES = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40];
    function draw() {
      const k2 = `${Math.round(S.cap)}|${S.lp}|${Math.round(S.mo)}|${S.chunk}`;
      if (k2 !== key) { key = k2; cache = RATES.map(rt => ({ rt, ...sim(rt, Math.round(S.cap), 2 ** S.lp, Math.round(S.mo), S.chunk) })); }
      const { k, W, H } = shape(cv, 0.46, 0.95);
      const Bx = box(0, 40, -2, 1.5, 58, 26, W - 74, H - 72);
      axes(k, Bx, { xs: [0, 10, 20, 30, 40], ys: [-2, -1, 0, 1], fy: y => y === -2 ? "10 ms" : y === -1 ? "100 ms" : y === 0 ? "1 s" : "10 s", xl: "arrival rate, requests per second", yl: "time to first token (log)", grid: true });
      const lg = v => Math.log10(Math.max(0.01, v));
      path(k, Bx, cache.map(c => [c.rt, Math.min(1.5, lg(c.mean))]), C.accent, 2.6);
      path(k, Bx, cache.map(c => [c.rt, Math.min(1.5, lg(c.p90))]), C.data, 2, [6, 4]);
      cache.forEach(c => dot(k, Bx.X(c.rt), Bx.Y(Math.min(1.5, lg(c.mean))), 3, C.accent, null));
      legend(k, [["mean", C.accent], ["90th percentile", C.data, [6, 4]]], Bx.left + 6, 12);
      const ki = cache.findIndex(c => c.mean > 0.2), knee = ki >= 0 ? cache[ki] : null;
      const best = ki < 0 ? cache[cache.length - 1] : ki > 0 ? cache[ki - 1] : null;
      out.innerHTML = `8B model, H100, prompt ${(2 ** S.lp).toLocaleString()} tokens, mean answer ${Math.round(S.mo)} tokens, up to ${Math.round(S.cap)} requests in a batch, chunked prefill ${S.chunk} · 60 simulated seconds per point · ${best ? `highest rate with mean TTFT under 200 ms: <b>${best.rt} req/s</b>, serving <b>${fmt(best.thr, 0)}</b> tokens/s` : "even 1 req/s overloads this setup"}${knee ? ` · by ${knee.rt} req/s the mean wait has passed 200 ms` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Paged attention · memory maps of the KV cache ----------
  // A memory of `cells` cells, each holding 8 tokens of cache, drawn as a grid. own[i] is the
  // sequence id in cell i (-1 free, -2 the shared prefix); st[i] is 1 for tokens, 2 for reserved or slack.
  const SEQ = () => [C.data, C.accent, C.class1, C.good];
  function swatches(k, items, x, y, W) {   // returns the y below the last row
    let lx = x, ly = y;
    for (const [t, c] of items) {
      k.font = `11px ${C.mono}`; const w = 17 + k.measureText(t).width + 16;
      if (lx > x && lx + w > x + W) { lx = x; ly += 18; }
      k.fillStyle = c; k.fillRect(lx, ly - 6, 12, 12); label(k, t, lx + 17, ly, { base: "middle", size: 11 }); lx += w;
    }
    return ly + 14;
  }
  function memMap(k, x, y, w, h, cols, own, st, blk) {
    const n = own.length, rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows, pal = SEQ();
    for (let i = 0; i < n; i++) {
      const cx = x + (i % cols) * cw, cy = y + Math.floor(i / cols) * ch, o = own[i];
      k.fillStyle = o === -1 ? alpha(C.line, 0.35) : o === -2 ? alpha(C.ink, st[i] === 1 ? 0.62 : 0.2) : alpha(pal[o % 4], st[i] === 1 ? 0.92 : 0.2);
      k.fillRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);
    }
    if (blk > 1) {
      k.strokeStyle = C.panel; k.lineWidth = 2;
      for (let i = 0; i < n; i += blk) {
        const r = Math.floor(i / cols), c0 = i % cols;   // cols is a multiple of blk, so a block never wraps
        k.strokeRect(x + c0 * cw, y + r * ch, blk * cw, ch);
      }
    }
  }
  L.register("kv-pages", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "contiguous", lb: 4, seed: 2, tween: null, lbFmt: v => String(2 ** Math.round(v)) };
    const show = ints(root, S, ["lb"]);
    wire(root, S, { regen: () => { S.seed++; } });
    const CELLS = 768, TOK = 8, MAXLEN = 1024, SYS = 256;
    function layout() {
      const r = L.rng(S.seed * 104729), b = 2 ** Math.round(S.lb), bc = Math.max(1, b / TOK);
      const reqs = Array.from({ length: 60 }, () => { const own = 8 + Math.floor(r() * 240) + Math.floor(-Math.log(1 - r()) * 120); return Math.min(MAXLEN, SYS + own); });
      const own = new Array(CELLS).fill(-1), st = new Array(CELLS).fill(0);
      let fit = 0, used = 0;
      if (S.mode === "contiguous") {
        const per = MAXLEN / TOK;
        for (let j = 0; j + 1 <= CELLS / per && j < reqs.length; j++) {
          const n = Math.ceil(reqs[j] / TOK);
          for (let c = 0; c < per; c++) { own[j * per + c] = j; st[j * per + c] = c < n ? 1 : 2; }
          fit++; used += reqs[j];
        }
        return { own, st, fit, used, b: per, bc: 1 };
      }
      const nblk = CELLS / bc, order = Array.from({ length: nblk }, (_, i) => i);
      for (let i = nblk - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      let next = 0;
      const put = (id, tokens) => { const nb = Math.ceil(tokens / b); if (next + nb > nblk) return false;
        let left = tokens;
        for (let q = 0; q < nb; q++) { const base = order[next++] * bc; for (let c = 0; c < bc; c++) { own[base + c] = id; st[base + c] = left > c * TOK ? 1 : 2; } left -= b; }
        return true; };
      if (S.mode === "shared") { put(-2, SYS); used += SYS; }
      for (let j = 0; j < reqs.length; j++) {
        if (!put(j, S.mode === "shared" ? reqs[j] - SYS : reqs[j])) break;
        fit++; used += S.mode === "shared" ? reqs[j] - SYS : reqs[j];
      }
      return { own, st, fit, used, b, bc };
    }
    function draw() {
      const { own, st, fit, used, b, bc } = layout();
      const narrow = cv.clientWidth < 600, cols = narrow ? 32 : 64;
      const { k, W, H } = shape(cv, 0.29, 1.0);
      const items = [["tokens", C.data], [S.mode === "contiguous" ? "reserved, empty" : "slack in a last block", alpha(C.data, 0.35)], ["free", alpha(C.line, 0.9)], ["one request, outlined", C.ink]];
      if (S.mode === "shared") items.splice(1, 0, ["shared system prompt", alpha(C.ink, 0.62)]);
      const top = swatches(k, items, 0, 12, W) + 2, hh = H - top - 6;
      memMap(k, 0, top, W, hh, cols, own, st, S.mode === "contiguous" ? 1 : bc);
      const rows = Math.ceil(CELLS / cols), cw = W / cols, ch = hh / rows;   // outline request 0 so its scattered blocks can be followed
      k.strokeStyle = C.ink; k.lineWidth = 1.5;
      for (let i = 0; i < CELLS; i++) if (own[i] === 0) k.strokeRect((i % cols) * cw + 1, top + Math.floor(i / cols) * ch + 1, cw - 2, ch - 2);
      const mem = CELLS * TOK;
      out.innerHTML = `${S.mode === "contiguous" ? `Each request reserves its maximum length, ${MAXLEN} tokens, in one piece` : `Blocks of <b>${b}</b> tokens, allocated as needed, scattered anywhere`}${S.mode === "shared" ? ", with the 256-token system prompt stored once" : ""} · <b>${fit}</b> requests fit in ${mem.toLocaleString()} tokens of memory · <b>${fmt(100 * used / mem, 0)}%</b> of it holds tokens`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Paged attention playground · a live allocator under load ----------
  L.register("paging-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "paged", lb: 4, rate: 0.12, mo: 200, tween: null, lbFmt: v => String(2 ** Math.round(v)), moFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["lb", "mo"], 2);
    const CELLS = 1024, TOK = 8, MAXLEN = 1024;
    let sim = null, keyNow = "";
    function reset() {
      const b = 2 ** Math.round(S.lb);
      sim = { r: L.rng(11), b, bc: Math.max(1, b / TOK), own: new Array(CELLS).fill(-1), st: new Array(CELLS).fill(0), q: [], run: [], id: 0, step: 0, done: 0, pre: 0, hist: [], acc: 0 };
      sim.nblk = CELLS / sim.bc; sim.freeB = Array.from({ length: sim.nblk }, (_, i) => i);
      for (let i = sim.nblk - 1; i > 0; i--) { const j = Math.floor(sim.r() * (i + 1)); [sim.freeB[i], sim.freeB[j]] = [sim.freeB[j], sim.freeB[i]]; }
    }
    wire(root, S, { reset }, () => reset());
    const paint = (x) => {
      const { own, st, bc, b } = sim;
      if (S.mode === "contiguous") { const per = MAXLEN / TOK; for (let c = 0; c < per; c++) { own[x.slot * per + c] = x.id; st[x.slot * per + c] = c * TOK < x.len ? 1 : 2; } return; }
      x.blocks.forEach((B, q) => { for (let c = 0; c < bc; c++) { own[B * bc + c] = x.id; st[B * bc + c] = q * b + c * TOK < x.len ? 1 : 2; } });
    };
    const release = x => {
      const { own, st, bc } = sim;
      if (S.mode === "contiguous") { const per = MAXLEN / TOK; for (let c = 0; c < per; c++) { own[x.slot * per + c] = -1; st[x.slot * per + c] = 0; } }
      else { for (const B of x.blocks) { for (let c = 0; c < bc; c++) { own[B * bc + c] = -1; st[B * bc + c] = 0; } sim.freeB.push(B); } x.blocks = []; }
    };
    function advance() {
      const s = sim, r = s.r; s.step++;
      if (r() < S.rate) { const P = 32 + Math.floor(r() * 480); s.q.push({ id: s.id++, P, len: 0, out: Math.max(1, Math.min(MAXLEN - P, Math.round(-Math.log(1 - r()) * S.mo))), blocks: [] }); }
      if (S.mode === "contiguous") {
        const per = MAXLEN / TOK, slots = CELLS / per, used = new Set(s.run.map(x => x.slot));
        while (s.q.length && s.run.length < slots) { const x = s.q.shift(); for (let j = 0; j < slots; j++) if (!used.has(j)) { x.slot = j; used.add(j); break; } x.len = x.P; s.run.push(x); paint(x); }
      } else {
        while (s.q.length && s.freeB.length >= Math.ceil(s.q[0].P / s.b) + 1) { const x = s.q.shift(); x.len = x.P; const nb = Math.ceil(x.P / s.b); x.blocks = s.freeB.splice(0, nb); s.run.push(x); paint(x); }
      }
      let toks = 0;
      for (let i = 0; i < s.run.length; i++) {
        const x = s.run[i];
        if (S.mode !== "contiguous" && x.len % s.b === 0) {
          if (!s.freeB.length) {   // out of blocks: preempt the newest sequence and recompute it later
            const v = s.run.pop(); release(v); v.P = v.len; v.len = 0; s.q.unshift(v); s.pre++; if (v === x) break; i--; continue;
          }
          x.blocks.push(s.freeB.shift());
        }
        x.len++; x.out--; toks++; paint(x);
      }
      for (let i = s.run.length - 1; i >= 0; i--) if (s.run[i].out <= 0) { release(s.run[i]); s.run.splice(i, 1); s.done++; }
      s.hist.push(toks); if (s.hist.length > 300) s.hist.shift();
    }
    function draw() {
      const k2 = `${S.mode}|${Math.round(S.lb)}`; if (k2 !== keyNow) { keyNow = k2; reset(); }
      const narrow = cv.clientWidth < 600, cols = narrow ? 32 : 64;
      const { k, W, H } = shape(cv, 0.3, 1.1);
      const top = swatches(k, [["tokens", C.data], [S.mode === "contiguous" ? "reserved, empty" : "slack in a last block", alpha(C.data, 0.35)], ["free", alpha(C.line, 0.9)]], 0, 12, W) + 2;
      memMap(k, 0, top, W, H - top - 6, cols, sim.own, sim.st, S.mode === "contiguous" ? 1 : sim.bc);
      const held = sim.st.filter(v => v === 1).length / CELLS, thr = sim.hist.reduce((a, b) => a + b, 0) / Math.max(1, sim.hist.length);
      out.innerHTML = `${S.mode === "contiguous" ? `contiguous, ${MAXLEN}-token reservations` : `paged, blocks of ${sim.b} tokens`} · step ${sim.step} · <b>${sim.run.length}</b> running, ${sim.q.length} waiting · <b>${fmt(100 * held, 0)}%</b> of memory holds tokens · <b>${fmt(thr, 1)}</b> tokens per step (last 300) · ${sim.done} finished${S.mode !== "contiguous" ? ` · ${sim.pre} preempted` : ""}`;
    }
    reset();
    return { el: root, tick(dt) { stepTween(S, dt, show); sim.acc += Math.min(100, Math.max(0, dt)) / 1000 * (L.reduced() ? 8 : 30); while (sim.acc >= 1) { advance(); sim.acc--; } draw(); } };
  });

  // ---------- FlashAttention · tiles of the score matrix and the HBM traffic they cause ----------
  L.register("tiling-io", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "flash", causal: "on", ln: 13, clock: 0, tween: null, lnFmt: v => (2 ** Math.round(v)).toLocaleString() };
    const show = ints(root, S, ["ln"]);
    wire(root, S, {}, () => { S.clock = 0; });
    const T = 8, H = 32, D = 128, BY = 2, BR = 128, chip = CHIPS.h100;
    function traffic(N, causal) {
      const f = causal ? 0.5 : 1, fl = 4 * N * N * D * H * f;
      const std = H * BY * (4 * N * D + 4 * N * N * f);
      const waves = Math.ceil(N / BR / 132), fa = H * BY * (2 * N * D + 2 * N * D * waves);
      return { fl, std, fa };
    }
    function draw() {
      const N = 2 ** Math.round(S.ln), causal = S.causal === "on";
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.55, gap: 30 }), k = P.k;
      // left: the score matrix as T x T tiles, swept row by row
      const a = P.a, side = Math.min(a.w - 70, a.h - 60), x0 = a.x + 54, y0 = a.y + 34, ts = side / T;
      const live = []; for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) if (!causal || j <= i) live.push([i, j]);
      const n = live.length, pos = Math.floor(S.clock) % (n + 6), cur = pos < n ? live[pos] : null;
      label(k, "keys and values, in blocks →", x0, y0 - 20, { size: 11 });
      label(k, "queries", a.x + 4, y0 + side / 2, { size: 11, base: "middle" });
      for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) {
        const idx = live.findIndex(([p, q]) => p === i && q === j), done = idx >= 0 && (pos >= n || idx < pos), now = cur && cur[0] === i && cur[1] === j;
        let fill = alpha(C.line, 0.3);
        if (idx < 0) fill = alpha(C.line, 0.12);
        else if (now) fill = C.accent;
        else if (done) fill = S.mode === "standard" ? alpha(C.bad, 0.55) : alpha(C.data, 0.18);
        k.fillStyle = fill; k.fillRect(x0 + j * ts + 1, y0 + i * ts + 1, ts - 2, ts - 2);
      }
      // the output column: a row of O is written once its row of tiles is done
      for (let i = 0; i < T; i++) {
        const rowDone = live.filter(([p]) => p === i).every(([p, q]) => live.findIndex(([u, v]) => u === p && v === q) < (pos >= n ? n : pos));
        k.fillStyle = rowDone ? C.data : alpha(C.line, 0.3); k.fillRect(x0 + side + 10, y0 + i * ts + 1, Math.max(8, ts * 0.45), ts - 2);
      }
      label(k, "O", x0 + side + 10, y0 - 6, { size: 11 });
      if (cur) { k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(x0 - 8, y0 + cur[0] * ts, 5, ts); k.strokeRect(x0 + cur[1] * ts, y0 - 8, ts, 5); }
      const key = S.mode === "standard" ? [["tile computed now", C.accent], ["scores written to HBM", alpha(C.bad, 0.55)]] : [["tile computed now, in SRAM", C.accent], ["used and discarded", alpha(C.data, 0.3)]];
      let ly = y0 + side + 18; for (const [t, c] of key) { k.fillStyle = c; k.fillRect(x0, ly - 6, 12, 12); label(k, t, x0 + 18, ly, { base: "middle", size: 11 }); ly += 18; }
      // right: bytes moved and time, standard against tiled
      const tr = traffic(N, causal), b = P.b;
      const Bx = boxIn(b, 0, 3, 0, 1, 12, 52, 12, 46);
      const tStd = Math.max(tr.std / chip.bw, tr.fl / chip.peak), tFa = Math.max(tr.fa / chip.bw, tr.fl / chip.peak), tFl = tr.fl / chip.peak, top = Math.max(tStd, tFa) * 1.15;
      const bars = [["standard", tStd, alpha(C.bad, 0.75), `${fmt(tr.std / 1e9, 1)} GB`], ["tiled", tFa, C.data, `${fmt(tr.fa / 1e9, 2)} GB`]];
      label(k, "time for one layer's attention on an H100", Bx.left, b.y + 14, { size: 11 });
      bars.forEach(([nm, t, c, gb], i) => {
        const xl = Bx.X(0.35 + i * 1.3), xr = Bx.X(1.35 + i * 1.3), yt = Bx.top + Bx.height * (1 - t / top);
        k.fillStyle = c; k.fillRect(xl, yt, xr - xl, Bx.top + Bx.height - yt);
        const tl = ms(t); k.font = `11px ${C.mono}`; const tw = k.measureText(tl).width + 8;
        k.fillStyle = C.panel; k.fillRect((xl + xr) / 2 - tw / 2, yt - 19, tw, 15);
        label(k, tl, (xl + xr) / 2, yt - 7, { align: "center", size: 11, color: C.ink });
        label(k, nm, (xl + xr) / 2, Bx.top + Bx.height + 16, { align: "center", size: 11 });
        label(k, gb, (xl + xr) / 2, Bx.top + Bx.height + 31, { align: "center", size: 10 });
      });
      const yf = Bx.top + Bx.height * (1 - tFl / top);
      k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(Bx.left, yf); k.lineTo(Bx.left + Bx.width, yf); k.stroke(); k.setLineDash([]);
      k.beginPath(); k.moveTo(Bx.left, b.y + 30); k.lineTo(Bx.left + 18, b.y + 30); k.setLineDash([5, 4]); k.stroke(); k.setLineDash([]);
      label(k, `arithmetic alone, ${ms(tFl)}`, Bx.left + 24, b.y + 30, { base: "middle", size: 11 });
      out.innerHTML = `N = <b>${N.toLocaleString()}</b> tokens, 32 heads of 128, 16-bit, ${causal ? "causal" : "no mask"} · the score matrix alone would be <b>${fmt(H * N * N * BY * (causal ? 0.5 : 1) / 1e9, 2)} GB</b> · standard attention moves ${fmt(tr.std / 1e9, 1)} GB (${ms(tStd)}); tiled attention ${fmt(tr.fa / 1e9, 2)} GB, so its time is set by arithmetic: <b>${ms(tFa)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); S.clock += Math.max(0, Math.min(100, dt)) / 1000 * (L.reduced() ? 0 : 2.5); draw(); } };
  });

  // ---------- FlashAttention playground · the online softmax, one block at a time ----------
  L.register("softmax-merge", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { nb: 4, spread: 1.5, seed: 1, done: 0, tween: null, nbFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["nb"], 1);
    const NK = 24;
    let data = null, dkey = "";
    function make() {
      const r = L.rng(S.seed * 7717 + Math.round(S.spread * 100));
      const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      const s = Array.from({ length: NK }, () => g() * S.spread), v = Array.from({ length: NK }, () => [g(), g()]);
      data = { s, v };
    }
    wire(root, S, { step: () => { S.done = Math.min(Math.round(S.nb), S.done + 1); }, reset: () => { S.done = 0; }, regen: () => { S.seed++; S.done = 0; } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.done = 0; }));
    function run(upto, nb) {
      const { s, v } = data, size = Math.ceil(NK / nb), hist = [];
      let m = -Infinity, l = 0, a = [0, 0];
      for (let b = 0; b < upto; b++) {
        const idx = []; for (let j = b * size; j < Math.min(NK, (b + 1) * size); j++) idx.push(j);
        const mb = Math.max(m, ...idx.map(j => s[j])), sc = Math.exp(m - mb);
        l *= sc; a = [a[0] * sc, a[1] * sc];
        for (const j of idx) { const w = Math.exp(s[j] - mb); l += w; a[0] += w * v[j][0]; a[1] += w * v[j][1]; }
        m = mb; hist.push({ m, l, o: [a[0] / l, a[1] / l], sc });
      }
      return { size, hist };
    }
    function draw() {
      const k2 = `${S.seed}|${S.spread}`; if (k2 !== dkey) { dkey = k2; make(); }
      const nb = Math.round(S.nb), { size, hist } = run(S.done, nb), { s, v } = data;
      const smax = Math.max(...s), ex = s.map(x => Math.exp(x - smax)), Z = ex.reduce((p, q) => p + q, 0);
      const exact = [ex.reduce((p, w, j) => p + w * v[j][0], 0) / Z, ex.reduce((p, w, j) => p + w * v[j][1], 0) / Z];
      const P = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.35, gap: 30 }), k = P.k;
      const lo = Math.min(...s, -1) - 0.3, hi = Math.max(...s, 1) + 0.3;
      const A = boxIn(P.a, 0, NK, lo, hi, 40, 26, 10, 36);
      axes(k, A, { xs: [], ys: [Math.ceil(lo), 0, Math.floor(hi)], grid: true });
      for (let j = 0; j < NK; j++) {
        const blk = Math.floor(j / size), seen = blk < S.done;
        k.fillStyle = seen ? (blk % 2 ? C.data : alpha(C.data, 0.65)) : alpha(C.line, 0.7);
        const y1 = A.Y(Math.max(0, s[j])), y2 = A.Y(Math.min(0, s[j]));
        k.fillRect(A.X(j + 0.12), y1, A.X(j + 0.88) - A.X(j + 0.12), Math.max(1, y2 - y1));
      }
      for (let b = 1; b < nb; b++) { const x = A.X(b * size); if (b * size >= NK) break; k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(x, A.top); k.lineTo(x, A.top + A.height); k.stroke(); k.setLineDash([]); }
      if (hist.length) { const m = hist[hist.length - 1].m, y = A.Y(m); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.left, y); k.lineTo(A.left + A.width, y); k.stroke(); label(k, "running max m", A.left + A.width - 4, y + 14, { size: 11, color: C.accent, align: "right" }); }
      label(k, `scores sⱼ = q·kⱼ/√d · ${nb} block${nb > 1 ? "s" : ""} of ${size}`, A.left, P.a.y + 12, { size: 11 });
      // right: the value plane
      const lim = 2.8, Bp = boxIn(P.b, -lim, lim, -lim, lim, 30, 26, 10, 30);
      axes(k, Bp, { xs: [-2, 0, 2], ys: [-2, 0, 2], grid: true });
      label(k, "values vⱼ and the output", Bp.left, P.b.y + 12, { size: 11 });
      for (let j = 0; j < NK; j++) dot(k, Bp.X(clamp(v[j][0], -lim, lim)), Bp.Y(clamp(v[j][1], -lim, lim)), 2 + 6 * ex[j] / Z * 3, alpha(C.data, Math.floor(j / size) < S.done ? 0.75 : 0.25), null);
      k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.arc(Bp.X(exact[0]), Bp.Y(exact[1]), 9, 0, 2 * Math.PI); k.stroke();
      if (hist.length) {
        path(k, Bp, hist.map(h => h.o), C.accent, 2);
        hist.forEach((h, i) => dot(k, Bp.X(h.o[0]), Bp.Y(h.o[1]), i === hist.length - 1 ? 6 : 3.5, C.accent, null));
      }
      const h = hist[hist.length - 1];
      const err = h ? Math.hypot(h.o[0] - exact[0], h.o[1] - exact[1]) : null;
      out.innerHTML = h ? `after block ${hist.length} of ${nb}: m = <b>${fmt(h.m, 2)}</b>, ℓ = <b>${fmt(h.l, 3)}</b>, old sums rescaled by e^(m_old − m) = <b>${fmt(h.sc, 3)}</b> · distance of the running output a/ℓ from exact attention (ring): <b>${err < 5e-12 ? "0 (exact)" : fmt(err, 3)}</b>` : `Press <b>Next block</b> to read the first block of keys. The ring is the exact softmax-weighted average of the values; dot size shows each value's weight.`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Speculative decoding · plain decoding against draft-and-verify, on a time axis ----------
  L.register("spec-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.8, g: 4, c: 0.05, seed: 1, tween: null, gFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["g"], 2);
    wire(root, S, { regen: () => { S.seed++; } });
    const TMAX = 14;   // in units of one target forward pass
    function run() {
      const r = L.rng(S.seed * 31337), g = Math.round(S.g), segs = []; let t = 0, toks = 0, passes = 0;
      while (t < TMAX) {
        const d0 = t; t += g * S.c;                       // drafting
        let k = 0; while (k < g && r() < S.a) k++;        // accepted drafts
        segs.push({ d0, v0: t, v1: t + 1, k, g, rej: k < g }); t += 1; passes++;
        toks += k + 1;
      }
      return { segs, toks, passes };
    }
    function draw() {
      const { segs } = run(), g = Math.round(S.g);
      const { k, W, H } = shape(cv, 0.34, 0.95), narrow = W < 600;
      const Bx = box(0, TMAX, 0, 2, narrow ? 8 : 92, 34, W - (narrow ? 16 : 104), H - 76);
      const laneH = Bx.height / 2 - 14, y1 = Bx.top + 4, y2 = Bx.top + Bx.height / 2 + 10;
      label(k, "plain decoding: one token per pass", narrow ? Bx.left : Bx.left, y1 - 8, { size: 11 });
      label(k, "speculative: draft, then verify in one pass", Bx.left, y2 - 8, { size: 11 });
      let plain = 0;
      for (let i = 0; i < TMAX; i++) { k.fillStyle = alpha(C.data, 0.85); k.fillRect(Bx.X(i) + 1, y1, Bx.X(i + 1) - Bx.X(i) - 2, laneH); plain++;
        label(k, "1", (Bx.X(i) + Bx.X(i + 1)) / 2, y1 + laneH / 2, { align: "center", base: "middle", size: 11, color: C.panel }); }
      let spec = 0;
      for (const sg of segs) {
        if (sg.d0 >= TMAX) break;
        if (sg.v0 > sg.d0) { k.fillStyle = alpha(C.ink, 0.25); k.fillRect(Bx.X(sg.d0), y2, Math.max(1, Bx.X(Math.min(TMAX, sg.v0)) - Bx.X(sg.d0)), laneH); }
        if (sg.v0 >= TMAX) break;
        const x0 = Bx.X(sg.v0) + 1, x1 = Bx.X(Math.min(TMAX, sg.v1)) - 1, w = (x1 - x0) / (sg.g + 1);
        for (let j = 0; j <= sg.g; j++) {
          const col = j < sg.k ? C.good : j === sg.k ? C.accent : alpha(C.bad, 0.25);
          k.fillStyle = col; k.fillRect(x0 + j * w + 0.5, y2, Math.max(1, w - 1), laneH);
        }
        if (sg.v1 <= TMAX) spec += sg.k + 1;
        if (!narrow || sg.g <= 4) label(k, String(sg.k + 1), (x0 + x1) / 2, y2 + laneH + 12, { align: "center", size: 10 });
      }
      for (let i = 0; i <= TMAX; i += 2) label(k, String(i), Bx.X(i), Bx.top + Bx.height + 14, { align: i === 0 ? "left" : i === TMAX ? "right" : "center", size: 11 });
      label(k, "time, in target forward passes", Bx.left + Bx.width / 2, Bx.top + Bx.height + 30, { align: "center", size: 11 });
      if (!narrow) { label(k, "plain", Bx.left - 10, y1 + laneH / 2, { align: "right", base: "middle", size: 11 }); label(k, "speculative", Bx.left - 10, y2 + laneH / 2, { align: "right", base: "middle", size: 11 }); }
      const E = (1 - S.a ** (g + 1)) / (1 - S.a), sp = E / (1 + g * S.c);
      out.innerHTML = `acceptance rate α = <b>${fmt(S.a, 2)}</b>, γ = <b>${g}</b> drafted tokens, draft cost ${fmt(S.c, 2)} of a target pass each · <span style="color:${C.good}">■</span> accepted <span style="color:${C.accent}">■</span> the target's own token (correction or bonus) · grey: drafting · in this run: <b>${plain}</b> tokens plain, <b>${spec}</b> speculative · expected tokens per pass (1 − α^(γ+1))/(1 − α) = <b>${fmt(E, 2)}</b>, speed-up <b>${fmt(sp, 2)}×</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Speculative decoding playground · the acceptance rule on one token ----------
  L.register("accept-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 0.5, seed: 4, tween: null };
    const show = knobs(root, S, 2);
    const V = 10; let hist = new Array(V).fill(0), n = 0, acc = 0, key = "";
    const reset = () => { hist = new Array(V).fill(0); n = 0; acc = 0; };
    function dists() {
      const r = L.rng(S.seed * 2654435761 % 1e9);
      const z = Array.from({ length: V }, (_, i) => 2.2 - 0.45 * i + 0.5 * (r() - 0.5)), e = z.map(Math.exp), Z = e.reduce((a, b) => a + b, 0);
      const p = e.map(x => x / Z);
      const zq = z.map(x => x + 2.2 * (r() - 0.5)), eq = zq.map(Math.exp), Zq = eq.reduce((a, b) => a + b, 0), qd = eq.map(x => x / Zq);
      const q = p.map((pi, i) => S.lam * pi + (1 - S.lam) * qd[i]);
      return { p, q };
    }
    function sample(m) {
      const { p, q } = dists(), r = L.rng(Math.floor(Math.random() * 1e9));
      const pick = w => { let u = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { u -= w[i]; if (u <= 0) return i; } return w.length - 1; };
      const res = p.map((pi, i) => Math.max(0, pi - q[i]));
      for (let j = 0; j < m; j++) {
        const x = pick(q);
        if (r() < Math.min(1, p[x] / q[x])) { hist[x]++; acc++; } else hist[pick(res)]++;
        n++;
      }
    }
    wire(root, S, { s100: () => sample(100), s10k: () => sample(10000), reset, regen: () => { S.seed++; reset(); } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    function draw() {
      const { p, q } = dists(), a = p.reduce((s, pi, i) => s + Math.min(pi, q[i]), 0);
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.3, gap: 30 }), k = P.k;
      const top = Math.max(...p, ...q) * 1.12;
      const A = boxIn(P.a, 0, V, 0, top, 40, 30, 8, 30);
      axes(k, A, { ys: [0, 0.1, 0.2, 0.3, 0.4].filter(y => y <= top), fy: y => fmt(y, 1), grid: true });
      for (let i = 0; i < V; i++) {
        const x0 = A.X(i + 0.1), x1 = A.X(i + 0.9), m = Math.min(p[i], q[i]);
        k.fillStyle = alpha(C.good, 0.75); k.fillRect(x0, A.Y(m), x1 - x0, A.Y(0) - A.Y(m));
        if (p[i] > q[i]) { k.fillStyle = alpha(C.accent, 0.8); k.fillRect(x0, A.Y(p[i]), x1 - x0, A.Y(m) - A.Y(p[i])); }
        if (q[i] > p[i]) { k.fillStyle = alpha(C.bad, 0.3); k.fillRect(x0, A.Y(q[i]), x1 - x0, A.Y(m) - A.Y(q[i])); }
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(x0, A.Y(p[i])); k.lineTo(x1, A.Y(p[i])); k.stroke();
      }
      swatches(k, [["min(p, q): accepted", alpha(C.good, 0.75)], ["(p − q)₊: resampled", alpha(C.accent, 0.8)], ["(q − p)₊: rejected", alpha(C.bad, 0.3)]], P.a.x, P.a.y + 8, P.a.w);
      const B = boxIn(P.b, 0, V, 0, top, 40, 30, 8, 30);
      axes(k, B, { ys: [0, 0.1, 0.2, 0.3, 0.4].filter(y => y <= top), fy: y => fmt(y, 1), grid: true });
      for (let i = 0; i < V; i++) {
        const f = n ? hist[i] / n : 0, x0 = B.X(i + 0.15), x1 = B.X(i + 0.85);
        k.fillStyle = alpha(C.data, 0.8); k.fillRect(x0, B.Y(f), x1 - x0, B.Y(0) - B.Y(f));
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(x0 - 2, B.Y(p[i])); k.lineTo(x1 + 2, B.Y(p[i])); k.stroke();
      }
      label(k, `output frequencies after ${n.toLocaleString()} samples; black ticks: p`, B.left, P.b.y + 12, { size: 11 });
      const tv = n ? 0.5 * p.reduce((s, pi, i) => s + Math.abs(pi - hist[i] / n), 0) : null;
      out.innerHTML = `target p (black lines) and draft q · acceptance rate α = Σ min(p, q) = <b>${fmt(a, 3)}</b> = 1 − TV(p, q) · ${n ? `accepted ${fmt(100 * acc / n, 1)}% of draws · distance of the output frequencies from p: TV = <b>${fmt(tv, 4)}</b>${n >= 10000 ? ` (pure sampling noise at this size is about ${fmt(0.5 * p.reduce((s, pi) => s + Math.sqrt(2 * pi * (1 - pi) / (Math.PI * n)), 0), 4)})` : ""}` : "draw some samples"}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Number formats · where a 4-bit format puts its 16 values, and what clipping costs ----------
  // Same grids as number-formats.py: symmetric INT4 (−7…7), NF4 (normal quantiles), FP4 E2M1 (±{0, ½, 1, 1½, 2, 3, 4, 6}).
  const NF4L = [-1, -0.6962, -0.5251, -0.3949, -0.2844, -0.1848, -0.0910, 0, 0.0796, 0.1609, 0.2461, 0.3379, 0.4407, 0.5626, 0.7230, 1];
  const FP4L = [0, 0.5, 1, 1.5, 2, 3, 4, 6].flatMap(v => v ? [-v / 6, v / 6] : [0]).sort((a, b) => a - b);
  const INT4L = Array.from({ length: 15 }, (_, i) => (i - 7) / 7);
  const QLEV = { int4: INT4L, nf4: NF4L, fp4: FP4L };
  const nearest = (lv, u) => { let b = lv[0], d = Math.abs(u - b); for (const v of lv) { const e = Math.abs(u - v); if (e < d) { d = e; b = v; } } return b; };
  const DENS = { gauss: x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), laplace: x => Math.exp(-Math.SQRT2 * Math.abs(x)) / Math.SQRT2 };
  // Mean squared error of quantising unit-variance data with clip c, split into rounding (|x| ≤ c) and clipping parts.
  function qmse(lv, dens, c) {
    let r = 0, cl = 0; const n = 3000, a = 10, h = 2 * a / n;
    for (let i = 0; i < n; i++) {
      const x = -a + (i + 0.5) * h, f = dens(x) * h, e = x - c * nearest(lv, clamp(x / c, -1, 1));
      if (Math.abs(x) <= c) r += f * e * e; else cl += f * e * e;
    }
    return { r, cl, t: r + cl };
  }
  L.register("quant-grid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "int4", d: "gauss", c: 3, tween: null }, cache = {};
    const show = knobs(root, S, 2);
    const curveOf = () => { const key = S.f + S.d; if (!cache[key]) { const pts = []; for (let c = 1; c <= 8.001; c += 0.05) pts.push([c, qmse(QLEV[S.f], DENS[S.d], c).t]); cache[key] = pts; } return cache[key]; };
    const best = () => curveOf().reduce((m, p) => p[1] < m[1] ? p : m);
    wire(root, S, { best: () => { S.tween = { from: { c: S.c }, to: { c: best()[0] }, t: 0, ms: 600 }; } });
    function draw() {
      const P = panes(cv, { frac: 0.58, wide: 0.4, narrow: 1.25, gap: 30 }), k = P.k, lv = QLEV[S.f], dens = DENS[S.d];
      const A = boxIn(P.a, -6, 6, 0, 0.75, 34, 36, 10, 34);
      axes(k, A, { xs: [-6, -4, -2, 0, 2, 4, 6], fx: x => x ? `${x}σ` : "0" });
      // density, with the clipped tails shaded
      for (const [lo, hi, col] of [[-6, -S.c, alpha(C.bad, 0.35)], [-S.c, S.c, alpha(C.data, 0.22)], [S.c, 6, alpha(C.bad, 0.35)]]) {
        if (hi <= lo) continue;
        k.fillStyle = col; k.beginPath(); k.moveTo(A.X(lo), A.Y(0));
        for (let i = 0; i <= 120; i++) { const x = lo + (hi - lo) * i / 120; k.lineTo(A.X(x), A.Y(dens(x))); }
        k.lineTo(A.X(hi), A.Y(0)); k.closePath(); k.fill();
      }
      curve(k, A, dens, -6, 6, C.data, 2);
      // the 15 or 16 representable values
      k.strokeStyle = C.accent; k.lineWidth = 2;
      for (const v of lv) { const x = A.X(S.c * v); if (x < A.left - 1 || x > A.left + A.width + 1) continue; k.beginPath(); k.moveTo(x, A.Y(0) + 6); k.lineTo(x, A.Y(0.62)); k.stroke(); }
      k.strokeStyle = C.bad; k.setLineDash([4, 3]); k.lineWidth = 1.5;
      for (const x of [-S.c, S.c]) if (Math.abs(x) <= 6) { k.beginPath(); k.moveTo(A.X(x), A.Y(0)); k.lineTo(A.X(x), A.Y(0.7)); k.stroke(); }
      k.setLineDash([]);
      swatches(k, [["representable value", C.accent], ["clipped tail", alpha(C.bad, 0.5)]], P.a.x + 4, P.a.y + 10, P.a.w);
      // MSE against the clip
      const pts = curveOf(), b = best(), top = Math.min(0.2, 4 * b[1]);
      const B = boxIn(P.b, 1, 8, 0, top, 44, 36, 12, 34);
      axes(k, B, { xs: [1, 2, 4, 6, 8], fx: x => `${x}σ`, ys: [0, top / 2, top], fy: y => fmt(y, 3), grid: true });
      path(k, B, pts.map(([c, m]) => [c, Math.min(m, top)]), C.ink, 2);
      const cur = qmse(lv, dens, S.c);
      dot(k, B.X(b[0]), B.Y(b[1]), 4, C.good); dot(k, B.X(S.c), B.Y(Math.min(cur.t, top)), 5, C.accent);
      label(k, "error (MSE) against the clip c", B.left, P.b.y + 12, { size: 11 });
      const db = v => fmt(10 * Math.log10(1 / v), 1);
      const name = { int4: "INT4 (15 evenly spaced values)", nf4: "NF4 (16 normal quantiles)", fp4: "FP4 E2M1 (15 values, denser near 0)" }[S.f];
      out.innerHTML = `${name} on ${S.d === "gauss" ? "Gaussian" : "Laplace (heavier-tailed)"} data with unit variance, clipped at c = <b>${fmt(S.c, 2)}σ</b> · MSE <b>${cur.t.toExponential(2)}</b> = rounding ${cur.r.toExponential(2)} + clipping ${cur.cl.toExponential(2)} · SQNR <b>${db(cur.t)} dB</b> · <span style="color:${C.good}">●</span> best clip ${fmt(b[0], 2)}σ, SQNR ${db(b[1])} dB`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Number formats playground · one scale per tensor, per row or per group, on weights with outlier columns ----------
  L.register("granularity-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bits: 4, o: 20, lg: 4, mode: "group", seed: 2, tween: null, lgFmt: v => String(2 ** Math.round(v)), bitsFmt: v => String(Math.round(v)), oFmt: v => `${Math.round(v)}×` };
    const show = ints(root, S, ["lg", "bits", "o"], 1);
    wire(root, S, { regen: () => { S.seed++; } });
    const R = 24, N = 64;
    function weights() {
      const r = L.rng(S.seed * 7919), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
      const W = Array.from({ length: R }, () => Array.from({ length: N }, g));
      const cols = [Math.floor(r() * N), Math.floor(r() * N)];
      for (const row of W) for (const c of cols) row[c] *= S.o;
      return { W, cols };
    }
    function quant(W, bits, G) {   // G: group size along the row (N = per output channel, 0 = per tensor)
      const qm = 2 ** (bits - 1) - 1, all = Math.max(...W.flat().map(Math.abs));
      return W.map(row => row.map((w, j) => {
        let m = all;
        if (G) { const j0 = Math.floor(j / G) * G; m = 0; for (let i = j0; i < j0 + G; i++) m = Math.max(m, Math.abs(row[i])); }
        const s = m / qm; return clamp(Math.round(w / s), -qm, qm) * s;
      }));
    }
    const relmse = (W, Q) => { let e = 0, p = 0, eo = 0; W.forEach((row, i) => row.forEach((w, j) => { e += (w - Q[i][j]) ** 2; p += w * w; })); return e / p; };
    const relNormal = (W, Q, cols) => { let e = 0, p = 0; W.forEach((row, i) => row.forEach((w, j) => { if (!cols.includes(j)) { e += (w - Q[i][j]) ** 2; p += w * w; } })); return e / p; };
    function heat(k, x, y, w, h, M, f, G) {
      const cw = w / N, ch = h / R;
      M.forEach((row, i) => row.forEach((v, j) => { const [col, a] = f(v); k.fillStyle = alpha(col, a); k.fillRect(x + j * cw, y + i * ch, cw + 0.3, ch + 0.3); }));
      k.strokeStyle = C.ink; k.lineWidth = 1; k.strokeRect(x, y, w, h);
      if (G && G < N) { k.strokeStyle = alpha(C.ink, 0.55); for (let j = G; j < N; j += G) { k.beginPath(); k.moveTo(x + j * cw, y); k.lineTo(x + j * cw, y + h); k.stroke(); } }
    }
    function draw() {
      const bits = Math.round(S.bits), G = 2 ** Math.round(S.lg), { W, cols } = weights();
      const Gm = S.mode === "tensor" ? 0 : S.mode === "row" ? N : G, Q = quant(W, bits, Gm);
      const P = panes(cv, { frac: 0.5, wide: 0.36, narrow: 0.95, gap: 24 }), k = P.k;
      const pad = 22;
      label(k, `weights (${R} output rows × ${N} input columns)`, P.a.x, P.a.y + 12, { size: 11 });
      heat(k, P.a.x, P.a.y + pad, P.a.w, P.a.h - pad - 4, W, v => [v >= 0 ? C.data : C.accent, Math.min(1, Math.sqrt(Math.abs(v) / (3 * S.o)) * 1.1 + 0.05)], Gm);
      label(k, "rounding error |w − Q(w)|, darker is worse", P.b.x, P.b.y + 12, { size: 11 });
      heat(k, P.b.x, P.b.y + pad, P.b.w, P.b.h - pad - 4, W.map((row, i) => row.map((w, j) => Math.abs(w - Q[i][j]))), v => [C.bad, Math.min(1, v / 1.2)], Gm);
      const opts = [["per tensor", 0, 0], ["per row", N, 16 / N], [`groups of ${G}`, G, 16 / G]];
      const cells = opts.map(([nm, g, extra]) => {
        const q = quant(W, bits, g), on = g === Gm;
        return `${on ? "<b>" : ""}${nm}: ${fmt(100 * relmse(W, q), 2)}% of the weights' energy, ${fmt(100 * relNormal(W, q, cols), 1)}% on ordinary columns, ${fmt(bits + extra, 2)} bits/weight${on ? "</b>" : ""}`;
      });
      out.innerHTML = `${bits}-bit symmetric integers, absmax scales, two input columns ${fmt(S.o, 0)}× larger than the rest · relative error: ${cells.join(" · ")}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Weight quantisation · two weights, an elliptical loss, and why the nearest grid point is not the best ----------
  // Loss (w − w*)ᵀ H (w − w*) with H = [[1, ρ], [ρ, 1]] (two correlated inputs of equal size); grid step 1.
  L.register("obs-grid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.8, seed: 0, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { regen: () => { S.seed++; } });
    function draw() {
      const r = L.rng(S.seed * 7717), ws = S.seed ? [r() * 2 - 1, r() * 2 - 1] : [0.4, 0.3], rho = S.rho;   // seed 0: the text's worked example
      const loss = (a, b) => { const d1 = a - ws[0], d2 = b - ws[1]; return d1 * d1 + 2 * rho * d1 * d2 + d2 * d2; };
      const rtn = [Math.round(ws[0]), Math.round(ws[1])];
      const q1 = Math.round(ws[0]), w2 = ws[1] + rho * (ws[0] - q1), gp = [q1, Math.round(w2)];
      let best = rtn; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (loss(i, j) < loss(...best)) best = [i, j];
      const { k, W, H } = shape(cv, 0.5, 1.25), narrow = W < 600, side = Math.min(W - (narrow ? 20 : 300), H - (narrow ? 70 : 40));
      const B = box(-2, 2, -2, 2, narrow ? (W - side) / 2 : 24, 20, side, side);
      // loss contours: ellipses x² + 2ρxy + y² = c, drawn parametrically along the eigenvectors (1,1)/√2 and (1,−1)/√2
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      for (const c of [0.25, 1, 2.25, 4, 6.25, 9]) {
        k.strokeStyle = alpha(C.data, 0.45); k.lineWidth = 1.2; k.beginPath();
        for (let t = 0; t <= 64; t++) {
          const th = 2 * Math.PI * t / 64, u = Math.sqrt(c / (1 + rho)) * Math.cos(th), v = Math.sqrt(c / (1 - rho)) * Math.sin(th);
          const x = ws[0] + (u + v) / Math.SQRT2, y = ws[1] + (u - v) / Math.SQRT2;
          t ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y));
        }
        k.stroke();
      }
      k.restore();
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) dot(k, B.X(i), B.Y(j), 3, alpha(C.ink, 0.5));
      k.strokeStyle = C.ink; k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      // GPTQ path: round w1, move w2 to its best value given w1, round w2
      path(k, B, [ws, [q1, w2], gp], C.good, 2, [5, 4]);
      dot(k, B.X(q1), B.Y(w2), 3.5, C.good);
      k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.arc(B.X(best[0]), B.Y(best[1]), 10, 0, 2 * Math.PI); k.stroke();
      dot(k, B.X(rtn[0]) - 3, B.Y(rtn[1]), 6, C.accent); dot(k, B.X(gp[0]) + 3, B.Y(gp[1]), 6, C.good);
      dot(k, B.X(ws[0]), B.Y(ws[1]), 5, C.ink);
      label(k, "w₁", B.left + B.width - 4, B.top + B.height + 14, { align: "right", size: 11 });
      label(k, "w₂", narrow ? B.left + 6 : B.left - 6, B.top + (narrow ? 14 : 8), { align: narrow ? "left" : "right", size: 11 });
      if (!narrow) swatches(k, [["w*: the trained weights", C.ink], ["round to nearest", C.accent], ["GPTQ: round w₁, adjust w₂, round w₂", C.good]], B.left + B.width + 24, B.top + 10, W - B.left - B.width - 30);
      else swatches(k, [["w*", C.ink], ["nearest", C.accent], ["GPTQ", C.good]], B.left, B.top + B.height + 28, B.width);
      if (!narrow) label(k, "black ring: the best grid point", B.left + B.width + 24, B.top + 70, { size: 11 });
      out.innerHTML = `inputs correlated with ρ = <b>${fmt(rho, 2)}</b> · ellipses: equal output error (w − w*)ᵀH(w − w*) · output error: round to nearest <b style="color:${C.accent}">${fmt(loss(...rtn), 3)}</b>, GPTQ <b style="color:${C.good}">${fmt(loss(...gp), 3)}</b>, best grid point (ring) <b>${fmt(loss(...best), 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Weight quantisation playground · one small layer, five ways to round it ----------
  // Same recipe as weight-quantisation.py, scaled down: 64 inputs (groups of 16), 24 outputs, 512 calibration tokens.
  L.register("layer-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bits: 3, ao: 20, wo: 1, basis: "orig", seed: 1, tween: null, bitsFmt: v => String(Math.round(v)), aoFmt: v => `${Math.round(v)}×`, woFmt: v => `${Math.round(v)}×` };
    const show = ints(root, S, ["bits", "ao", "wo"], 1);
    wire(root, S, { regen: () => { S.seed++; } });
    const D = 64, M = 24, N = 512, G = 16;
    const zeros = (r, c) => Array.from({ length: r }, () => new Float64Array(c));
    const mul = (A, B) => { const C2 = zeros(A.length, B[0].length); for (let i = 0; i < A.length; i++) for (let k2 = 0; k2 < B.length; k2++) { const a = A[i][k2]; if (a) for (let j = 0; j < B[0].length; j++) C2[i][j] += a * B[k2][j]; } return C2; };
    const T = A => { const R2 = zeros(A[0].length, A.length); A.forEach((r, i) => r.forEach((v, j) => { R2[j][i] = v; })); return R2; };
    function inv(A) {     // Gauss–Jordan with partial pivoting
      const n2 = A.length, a = A.map((r, i) => { const x = new Float64Array(2 * n2); x.set(r); x[n2 + i] = 1; return x; });
      for (let c = 0; c < n2; c++) {
        let p = c; for (let r = c + 1; r < n2; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
        [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; for (let j = 0; j < 2 * n2; j++) a[c][j] /= d;
        for (let r = 0; r < n2; r++) if (r !== c) { const f = a[r][c]; if (f) for (let j = 0; j < 2 * n2; j++) a[r][j] -= f * a[c][j]; }
      }
      return a.map(r => r.slice(n2));
    }
    function cholU(A) {   // upper U with A = UᵀU
      const n2 = A.length, Lw = zeros(n2, n2);
      for (let i = 0; i < n2; i++) for (let j = 0; j <= i; j++) {
        let sum = A[i][j]; for (let k2 = 0; k2 < j; k2++) sum -= Lw[i][k2] * Lw[j][k2];
        Lw[i][j] = i === j ? Math.sqrt(Math.max(sum, 1e-12)) : sum / Lw[j][j];
      }
      return T(Lw);
    }
    const qm = b => 2 ** (b - 1) - 1;
    function rtn(W, b) { return W.map(r => { const o = new Float64Array(D); for (let g0 = 0; g0 < D; g0 += G) { let m = 0; for (let j = g0; j < g0 + G; j++) m = Math.max(m, Math.abs(r[j])); const s = m / qm(b) || 1; for (let j = g0; j < g0 + G; j++) o[j] = clamp(Math.round(r[j] / s), -qm(b), qm(b)) * s; } return o; }); }
    function gptq(W0, H, b, order) {
      const perm = order || [...Array(D).keys()], tr = H.reduce((a, r, i) => a + r[i], 0) / D;
      const Hp = perm.map(i => perm.map(j => H[i][j] + (i === j ? 0.01 * tr : 0)));
      const U = cholU(inv(Hp)), W = W0.map(r => Float64Array.from(perm.map(j => r[j]))), Q = zeros(M, D);
      for (let i = 0; i < M; i++) {
        let s = 1;
        for (let j = 0; j < D; j++) {
          if (j % G === 0) { let m = 0; for (let t = j; t < j + G; t++) m = Math.max(m, Math.abs(W[i][t])); s = m / qm(b) || 1; }
          const q = clamp(Math.round(W[i][j] / s), -qm(b), qm(b)) * s, e = (W[i][j] - q) / U[j][j];
          Q[i][j] = q; for (let t = j + 1; t < D; t++) W[i][t] -= e * U[j][t];
        }
      }
      return Q.map(r => { const o = new Float64Array(D); perm.forEach((p, j) => { o[p] = r[j]; }); return o; });
    }
    let cache = {};
    function compute() {
      const b = Math.round(S.bits), key = [b, Math.round(S.ao), Math.round(S.wo), S.seed].join();
      if (cache[key]) return cache[key];
      const r = L.rng(S.seed * 104729), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
      const A = zeros(D, 8).map(row => row.map(() => g() / Math.sqrt(8))), Z = zeros(8, N).map(row => row.map(g));
      const X = mul(A, Z); X.forEach(row => { for (let t = 0; t < N; t++) row[t] += 0.5 * g(); });
      const aout = [5, 37], wout = [12, 50];
      for (const c of aout) for (let t = 0; t < N; t++) X[c][t] *= S.ao;
      const W = zeros(M, D).map(row => row.map(() => g() / 8));
      for (const row of W) for (const c of wout) row[c] *= S.wo;
      const H = mul(X, T(X)).map(row => row.map(v => v / N));
      const err = Q => { let e = 0, y = 0; for (let i = 0; i < M; i++) { const d = W[i].map((w, j) => w - Q[i][j]); for (let j = 0; j < D; j++) for (let k2 = 0; k2 < D; k2++) { e += d[j] * H[j][k2] * d[k2]; y += W[i][j] * H[j][k2] * W[i][k2]; } } return e / y; };
      // random-sign Hadamard rotation R (orthogonal), W X = (W R)(Rᵀ X)
      let Hd = [[1]]; while (Hd.length < D) Hd = [...Hd.map(row => [...row, ...row]), ...Hd.map(row => [...row, ...row.map(v => -v)])];
      const sg = Array.from({ length: D }, () => r() < 0.5 ? -1 : 1), R = Hd.map((row, i) => Float64Array.from(row.map((v, j) => v * sg[j] / Math.sqrt(D))));
      const Wr = mul(W, R), Hr = mul(mul(T(R), H), R), back = Q => mul(Q, T(R));
      const diag = H.map((row, i) => row[i]), order = [...Array(D).keys()].sort((a, c) => diag[c] - diag[a]);
      const mag = X.map(row => row.reduce((a, v) => a + Math.abs(v), 0) / N);
      let awq = Infinity, alphaBest = 0;
      for (let a = 0; a <= 1.0001; a += 0.1) {
        const sc = mag.map(m => m ** a), mx = Math.max(...sc), mn = Math.min(...sc), nz = Math.sqrt(mx * mn), s2 = sc.map(v => v / nz);
        const Q = rtn(W.map(row => row.map((w, j) => w * s2[j])), b).map(row => row.map((q, j) => q / s2[j]));
        const e = err(Q); if (e < awq) { awq = e; alphaBest = a; }
      }
      const res = [
        ["round to nearest", err(rtn(W, b))],
        ["AWQ (α = " + fmt(alphaBest, 1) + ")", awq],
        ["GPTQ", err(gptq(W, H, b))],
        ["GPTQ, act-order", err(gptq(W, H, b, order))],
        ["rotate, then round", err(back(rtn(Wr, b)))],
        ["rotate, then GPTQ", err(back(gptq(Wr, Hr, b)))],
      ];
      const rms = M2 => M2.map(row => Math.sqrt(row.reduce((a, v) => a + v * v, 0) / row.length));
      const Xr = mul(T(R), X);
      cache = { [key]: { res, xr: rms(X), xrr: rms(Xr), wc: rms(T(W)), wcr: rms(T(Wr)), b } };
      return cache[key];
    }
    function draw() {
      const c = compute(), P = panes(cv, { frac: 0.45, wide: 0.42, narrow: 1.2, gap: 30 }), k = P.k;
      const rot = S.basis === "rot", xs = rot ? c.xrr : c.xr, wsr = rot ? c.wcr : c.wc;
      const nx = xs.map(v => v / Math.max(...c.xr)), nw = wsr.map(v => v / Math.max(...c.wc));
      const A = boxIn(P.a, 0, D, -1, 1, 8, 36, 8, 22);
      label(k, P.narrow ? `channels${rot ? ", rotated" : ""}: activation ↑, weight ↓` : `input channels${rot ? " after rotation" : ""}: activation size ↑, weight column size ↓`, P.a.x, P.a.y + 12, { size: 11 });
      for (let j = 0; j < D; j++) {
        const x0 = A.X(j) + 0.5, w = A.X(j + 1) - A.X(j) - 1;
        k.fillStyle = alpha(C.data, 0.85); k.fillRect(x0, A.Y(nx[j]), w, A.Y(0) - A.Y(nx[j]));
        k.fillStyle = alpha(C.accent, 0.85); k.fillRect(x0, A.Y(0), w, A.Y(-nw[j]) - A.Y(0));
      }
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      const top = Math.max(...c.res.map(x => x[1])) * 1.1, lw = P.narrow ? 132 : 150;
      const B = boxIn(P.b, 0, top, 0, c.res.length, lw, 36, 56, 22);
      label(k, `relative output error at ${c.b} bits, groups of ${G}`, P.b.x, P.b.y + 12, { size: 11 });
      c.res.forEach(([nm, e], i) => {
        const y0 = B.top + i * B.height / c.res.length, h = B.height / c.res.length - 6;
        k.fillStyle = alpha(i === 0 ? C.accent : i < 4 ? C.data : C.good, 0.85); k.fillRect(B.left, y0, B.X(e) - B.left, h);
        label(k, nm, B.left - 8, y0 + h / 2, { align: "right", base: "middle", size: 11 });
        label(k, fmt(100 * e, e < 0.01 ? 2 : 1) + "%", B.X(e) + 6, y0 + h / 2, { base: "middle", size: 11, color: C.ink });
      });
      const best = c.res.slice(1).reduce((m, x) => x[1] < m[1] ? x : m);
      out.innerHTML = `relative output error ‖(W − Q)X‖² / ‖WX‖² on 512 calibration tokens: ${c.res.map(([nm, e]) => `${nm} ${fmt(100 * e, 2)}%`).join(", ")} · best here: <b>${best[0]}</b>, ${fmt(c.res[0][1] / best[1], 1)}× less error than round to nearest · activation outliers in channels 5 and 37, weight outliers in channels 12 and 50`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Activation quantisation · SmoothQuant moves an activation outlier's size into the weights ----------
  // A small layer like activation-and-kv-quantisation.py: 256 tokens × 48 channels, 3 outlier channels; Y = X W.
  const gauss = r => () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
  function quantRows(M2, bits) {      // symmetric absmax, one scale per row
    const qm = 2 ** (bits - 1) - 1;
    return M2.map(row => { const s = Math.max(...row.map(Math.abs)) / qm || 1; return row.map(v => clamp(Math.round(v / s), -qm, qm) * s); });
  }
  const tr2 = A => A[0].map((_, j) => A.map(r => r[j]));
  const mm = (A, B) => A.map(r => B[0].map((_, j) => { let s = 0; for (let k2 = 0; k2 < r.length; k2++) s += r[k2] * B[k2][j]; return s; }));
  L.register("smooth-migrate", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.5, bits: 8, tween: null, bitsFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["bits"], 2);
    const r = L.rng(4242), g = gauss(r), N = 256, D = 48, M = 32, outc = [7, 23, 38];
    const X = Array.from({ length: N }, () => Array.from({ length: D }, g));
    const mag = outc.map(() => 25 + 25 * r());
    for (const row of X) outc.forEach((c, i) => { row[c] = row[c] * 3 + mag[i]; });
    const W = Array.from({ length: D }, () => Array.from({ length: M }, () => g() / Math.sqrt(D)));
    const Y = mm(X, W), ax = tr2(X).map(c => Math.max(...c.map(Math.abs))), aw = W.map(r2 => Math.max(...r2.map(Math.abs)));
    const cache = {};
    function err(a, bits) {
      const key = (a === null ? "none" : fmt(a, 2)) + "/" + bits; if (key in cache) return cache[key];
      const s = a === null ? ax.map(() => 1) : ax.map((x, j) => x ** a / aw[j] ** (1 - a));   // a = null: no smoothing
      const Xq = quantRows(X.map(row => row.map((v, j) => v / s[j])), bits);
      const Wq = tr2(quantRows(tr2(W.map((row, j) => row.map(v => v * s[j]))), bits));
      const Yq = mm(Xq, Wq); let e = 0, p = 0;
      Y.forEach((row, i) => row.forEach((v, j) => { e += (v - Yq[i][j]) ** 2; p += v * v; }));
      return (cache[key] = e / p);
    }
    function draw() {
      const bits = Math.round(S.bits), s = ax.map((x, j) => x ** S.a / aw[j] ** (1 - S.a));
      const xs = ax.map((x, j) => x / s[j]), ws = aw.map((w, j) => w * s[j]);
      const P = panes(cv, { frac: 0.6, wide: 0.4, narrow: 1.25, gap: 30 }), k = P.k;
      const tx = Math.max(...xs), tw = Math.max(...ws);
      const A = boxIn(P.a, 0, D, -1, 1, 8, 34, 8, 20);
      label(k, P.narrow ? "per channel: max |x| ↑, max |w| ↓" : "per input channel: max |activation| ↑, max |weight| ↓", P.a.x, P.a.y + 12, { size: 11 });
      for (let j = 0; j < D; j++) {
        const x0 = A.X(j) + 0.5, w = A.X(j + 1) - A.X(j) - 1;
        k.fillStyle = alpha(C.data, 0.85); k.fillRect(x0, A.Y(xs[j] / tx), w, A.Y(0) - A.Y(xs[j] / tx));
        k.fillStyle = alpha(C.accent, 0.85); k.fillRect(x0, A.Y(0), w, A.Y(-ws[j] / tw) - A.Y(0));
      }
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      const pts = []; for (let a = 0; a <= 1.0001; a += 0.05) pts.push([a, Math.log10(err(a, bits))]);
      const none = Math.log10(err(null, bits)), lo = Math.floor(Math.min(...pts.map(p => p[1]))), hi = Math.ceil(Math.max(none, ...pts.map(p => p[1])));
      const B = boxIn(P.b, 0, 1, lo, hi, 48, 34, 12, 34);
      axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], fx: x => fmt(x, 2), ys: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), fy: y => `1e${y}`, grid: true });
      path(k, B, [[0, none], [1, none]], C.bad, 1.5, [5, 4]);
      label(k, "no smoothing", B.left + B.width - 4, B.Y(none) - 6, { align: "right", size: 11, color: C.bad });
      path(k, B, pts, C.ink, 2);
      const e = err(Math.round(S.a * 20) / 20, bits);
      dot(k, B.X(S.a), B.Y(Math.log10(e)), 5, C.accent);
      label(k, `W${bits}A${bits} output error against α`, B.left, P.b.y + 12, { size: 11 });
      const ratio = v => fmt(Math.max(...v) / [...v].sort((p, q2) => p - q2)[v.length >> 1], 0);
      out.innerHTML = `α = <b>${fmt(S.a, 2)}</b>: scales s_j = max|X_j|^α / max|W_j|^(1−α), activations divided by s, weights multiplied · largest/median channel: activations <b>${ratio(xs)}×</b>, weights <b>${ratio(ws)}×</b> · ${bits}-bit per-token activations and per-channel weights: relative output error <b>${e.toExponential(1)}</b>, against ${err(null, bits).toExponential(1)} with no smoothing`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- KV-cache quantisation playground · keys have outlier channels, values don't ----------
  L.register("kv-quant-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bits: 2, kmode: "token", vmode: "token", seed: 1, tween: null, bitsFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["bits"], 1);
    wire(root, S, { regen: () => { S.seed++; } });
    const T2 = 96, DH = 32, G = 16, NQ = 8;
    function data() {
      const r = L.rng(S.seed * 9973), g = gauss(r);
      const K = Array.from({ length: T2 }, () => Array.from({ length: DH }, g)), kc = [3, 17, 26];
      const off = kc.map(() => 6 + 6 * r());
      for (const row of K) kc.forEach((c, i) => { row[c] = row[c] * 2 + off[i]; });
      const V = Array.from({ length: T2 }, () => Array.from({ length: DH }, g));
      const Q = Array.from({ length: NQ }, () => { const t = Math.floor(r() * T2); return K[t].map(v => 0.6 * v + g()); });
      return { K, V, Q };
    }
    function qa(M2, bits, byToken) {     // asymmetric min/max; groups of G along channels (per token) or along tokens (per channel)
      const L2 = 2 ** bits - 1, R2 = M2.map(r => r.slice());
      if (byToken) for (const row of R2) for (let c0 = 0; c0 < DH; c0 += G) { const seg = row.slice(c0, c0 + G), lo = Math.min(...seg), hi = Math.max(...seg), s = (hi - lo) / L2 || 1; for (let c = c0; c < c0 + G; c++) row[c] = Math.round((row[c] - lo) / s) * s + lo; }
      else for (let c = 0; c < DH; c++) for (let t0 = 0; t0 < T2; t0 += G) { let lo = Infinity, hi = -Infinity; for (let t = t0; t < t0 + G; t++) { lo = Math.min(lo, M2[t][c]); hi = Math.max(hi, M2[t][c]); } const s = (hi - lo) / L2 || 1; for (let t = t0; t < t0 + G; t++) R2[t][c] = Math.round((M2[t][c] - lo) / s) * s + lo; }
      return R2;
    }
    function attn(Q, K, V) {
      return Q.map(q2 => { const sc = K.map(k2 => k2.reduce((a, v, i) => a + v * q2[i], 0) / Math.sqrt(DH)), mx = Math.max(...sc), e = sc.map(v => Math.exp(v - mx)), Z = e.reduce((a, b) => a + b, 0);
        return V[0].map((_, j) => V.reduce((a, row, t) => a + e[t] / Z * row[j], 0)); });
    }
    let cache = {};
    function compute() {
      const bits = Math.round(S.bits), key = [bits, S.kmode, S.vmode, S.seed].join();
      if (cache[key]) return cache[key];
      const { K, V, Q } = data(), Kq = qa(K, bits, S.kmode === "token"), Vq = qa(V, bits, S.vmode === "token");
      const O = attn(Q, K, V), Oq = attn(Q, Kq, Vq);
      let e = 0, p = 0; O.forEach((row, i) => row.forEach((v, j) => { e += (v - Oq[i][j]) ** 2; p += v * v; }));
      const rel = M2 => { let a = 0, b = 0; return (Mq) => { M2.forEach((row, i) => row.forEach((v, j) => { a += (v - Mq[i][j]) ** 2; b += v * v; })); return a / b; }; };
      cache = { [key]: { K, V, Kq, Vq, err: e / p, ek: rel(K)(Kq), ev: rel(V)(Vq), bits } };
      return cache[key];
    }
    function heat(k, x, y, w, h, M2, f) {
      const cw = w / M2[0].length, ch = h / M2.length;
      M2.forEach((row, i) => row.forEach((v, j) => { const [col, a] = f(v); k.fillStyle = alpha(col, a); k.fillRect(x + j * cw, y + i * ch, cw + 0.3, ch + 0.3); }));
      k.strokeStyle = C.ink; k.lineWidth = 1; k.strokeRect(x, y, w, h);
    }
    function draw() {
      const c = compute(), P = panes(cv, { frac: 0.5, wide: 0.4, narrow: 1.3, gap: 26 }), k = P.k;
      const half = (p, i) => ({ x: p.x + i * (p.w / 2 + 4), y: p.y, w: p.w / 2 - 4, h: p.h });
      const kmax = Math.max(...c.K.flat().map(Math.abs));
      const top = 22;
      for (const [p, M2, Mq, nm] of [[P.a, c.K, c.Kq, "keys"], [P.b, c.V, c.Vq, "values"]]) {
        const a1 = half(p, 0), a2 = half(p, 1), sc = nm === "keys" ? kmax : 3;
        label(k, P.narrow ? nm : `${nm}: tokens ↓ × channels →`, a1.x, a1.y + 12, { size: 11 });
        label(k, P.narrow ? "its error" : "error after quantising", a2.x, a2.y + 12, { size: 11 });
        heat(k, a1.x, a1.y + top, a1.w, a1.h - top - 2, M2, v => [v >= 0 ? C.data : C.accent, Math.min(1, Math.sqrt(Math.abs(v) / sc)) * 0.95 + 0.03]);
        heat(k, a2.x, a2.y + top, a2.w, a2.h - top - 2, M2.map((row, i) => row.map((v, j) => Math.abs(v - Mq[i][j]))), v => [C.bad, Math.min(1, v / 1.5)]);
      }
      const bpv = c.bits + 32 / G, kib = 131072 * bpv / 16 / 1024;
      out.innerHTML = `${c.bits}-bit min/max quantisation in groups of ${G} · keys ${S.kmode === "token" ? "per token" : "per channel"}: error ${fmt(100 * c.ek, 1)}% · values ${S.vmode === "token" ? "per token" : "per channel"}: error ${fmt(100 * c.ev, 1)}% · <b>attention output error ${fmt(100 * c.err, 1)}%</b> · with a 16-bit scale and zero point per group: ${fmt(bpv, 2)} bits per number, ${fmt(kib, 0)} KiB of cache per token for the 8B model (16-bit: 128 KiB)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Quantisation-aware training · the straight-through estimator on one weight ----------
  // Loss (Q(w) − t)² on a grid of step 0.25. The true gradient in w is zero almost everywhere; the STE uses 2(Q(w) − t).
  L.register("ste-oscillation", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 0.37, lr: 0.05, tween: null };
    const show = knobs(root, S, 2);
    const STEP = 0.25, Q = w => clamp(Math.round(w / STEP), -4, 4) * STEP;
    let hist = [], w = -0.6, acc = 0;
    const reset = () => { hist = [w = -0.6]; acc = 0; };
    reset();
    wire(root, S, { restart: reset });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    function draw() {
      const P = panes(cv, { frac: 0.42, wide: 0.4, narrow: 1.2, gap: 30 }), k = P.k;
      const A = boxIn(P.a, -1.1, 1.1, -1.1, 1.1, 40, 30, 10, 30);
      axes(k, A, { xs: [-1, 0, 1], ys: [-1, 0, 1], grid: true });
      path(k, A, [[-1.1, -1.1], [1.1, 1.1]], alpha(C.ink, 0.4), 1.5, [5, 4]);
      const pts = []; for (let i = 0; i <= 440; i++) { const x = -1.1 + 2.2 * i / 440; pts.push([x, Q(x)]); }
      path(k, A, pts, C.accent, 2.5);
      path(k, A, [[-1.1, S.t], [1.1, S.t]], C.good, 1.5, [3, 3]);
      dot(k, A.X(w), A.Y(Q(w)), 5, C.ink);
      label(k, "Q(w): forward pass uses the staircase", A.left, P.a.y + 12, { size: 11 });
      label(k, "target t", A.left + 4, A.Y(S.t) - 6, { size: 11, color: C.good });
      const n = 120, B = boxIn(P.b, 0, n, -0.7, 0.8, 40, 30, 10, 30);
      axes(k, B, { xs: [0, 40, 80, 120], ys: [-0.5, 0, 0.5], grid: true });
      for (let g2 = -0.5; g2 <= 0.75; g2 += STEP) path(k, B, [[0, g2], [n, g2]], alpha(C.accent, 0.35), 1);
      const bd = (Math.floor(S.t / STEP) + 0.5) * STEP;
      path(k, B, [[0, bd], [n, bd]], C.bad, 1.2, [4, 4]);
      path(k, B, hist.map((v, i) => [i, v]), C.ink, 2);
      path(k, B, hist.map((v, i) => [i, Q(v)]), C.accent, 1.5);
      legend(k, [["latent w", C.ink], [P.narrow ? "Q(w)" : "Q(w), used in the forward pass", C.accent]], B.left, P.b.y + 12);
      label(k, "rounding boundary", B.left + B.width - 4, B.Y(bd) - 6, { align: "right", size: 11, color: C.bad });
      let flips = 0; for (let i = 1; i < hist.length; i++) if (Q(hist[i]) !== Q(hist[i - 1])) flips++;
      out.innerHTML = `step ${hist.length - 1} · w = <b>${fmt(w, 3)}</b>, Q(w) = <b>${fmt(Q(w), 2)}</b>, loss (Q(w) − t)² = ${fmt((Q(w) - S.t) ** 2, 4)} · the STE gradient 2(Q(w) − t) keeps pushing w across the boundary at ${fmt(bd, 3)}: Q(w) has flipped <b>${flips}</b> times`;
    }
    return { el: root, tick(dt) {
      stepTween(S, dt, show);
      acc += Math.min(100, dt);
      while (acc > 60 && hist.length <= 120) { acc -= 60; w -= S.lr * 2 * (Q(w) - S.t); hist.push(w); }
      if (L.reduced && L.reduced()) while (hist.length <= 120) { w -= S.lr * 2 * (Q(w) - S.t); hist.push(w); }
      draw();
    } };
  });

  // ---------- QAT playground · accumulating a long FP8 dot product in limited precision ----------
  L.register("accumulation-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mb: 14, prom: 128, mode: "near", tween: null, mbFmt: v => `${Math.round(v)} bits` };
    const show = ints(root, S, ["mb"], 1);
    wire(root, S, {}, () => {});
    const KS = [64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384], TR = 30;
    const rs = (x, b, tr) => { if (x === 0) return 0; const e = Math.floor(Math.log2(Math.abs(x))), q = 2 ** (e - b + 1); return (tr ? Math.trunc(x / q) : Math.round(x / q)) * q; };
    const cache = {};
    function curve(mb, prom) {
      const tr = S.mode === "trunc", key = mb + "/" + prom + S.mode; if (cache[key]) return cache[key];
      const r = L.rng(77), g = gauss(r), res = KS.map(K => {
        let tot = 0;
        for (let t = 0; t < TR; t++) {
          let exact = 0, total = 0, part = 0;
          for (let i = 0; i < K; i++) { const p = g() * (Math.abs(g()) + 0.5) + 0.6; exact += p; part = rs(part + p, mb, tr); if (prom && (i + 1) % prom === 0) { total += part; part = 0; } }
          tot += Math.abs(total + part - exact) / Math.abs(exact);
        }
        return tot / TR;
      });
      return (cache[key] = res);
    }
    function draw() {
      const mb = Math.round(S.mb), none = curve(mb, 0), pr = S.prom ? curve(mb, S.prom) : null;
      const { k, W, H } = shape(cv, 0.42, 0.85);
      const all = [...none, ...(pr || [])].map(v => Math.log10(Math.max(v, 1e-9)));
      const lo = Math.floor(Math.min(...all)), hi = Math.ceil(Math.max(...all));
      const tp = W < 560 ? 46 : 30, B = box(Math.log2(64), Math.log2(16384), lo, hi, 56, tp, W - 76, H - 42 - tp);
      axes(k, B, { xs: [6, 8, 10, 12, 14], fx: x => (2 ** x).toLocaleString(), ys: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), fy: y => `1e${y}`, grid: true });
      label(k, "length of the dot product K", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      path(k, B, KS.map((K, i) => [Math.log2(K), Math.log10(none[i])]), C.bad, 2.5);
      if (pr) path(k, B, KS.map((K, i) => [Math.log2(K), Math.log10(pr[i])]), C.good, 2.5);
      if (W < 560) {
        legend(k, [["all in the narrow register", C.bad]], 12, 10);
        if (pr) legend(k, [[`FP32 every ${S.prom}`, C.good]], 12, 26);
      } else legend(k, [["accumulate everything in the limited register", C.bad], ...(pr ? [[`copy to FP32 every ${S.prom}`, C.good]] : [])], B.left, 14);
      const i4 = KS.indexOf(4096);
      out.innerHTML = `relative error of a sum of K products, each running total ${S.mode === "trunc" ? "truncated" : "rounded"} to <b>${mb}</b> significant bits (FP32 keeps 24) · at K = 4,096: <b>${(none[i4] * 100).toFixed(3)}%</b> accumulating in place${pr ? `, <b>${(pr[i4] * 100).toFixed(4)}%</b> when partial sums of ${S.prom} go to FP32` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---- pruning and sparsity ----
  // Shared linear algebra for the pruning figures (same as layer-lab's, kept separate so each figure stands alone).
  const PZ = (r, c) => Array.from({ length: r }, () => new Float64Array(c));
  function pInv(A) {
    const n2 = A.length, a = A.map((r, i) => { const x = new Float64Array(2 * n2); x.set(r); x[n2 + i] = 1; return x; });
    for (let c = 0; c < n2; c++) {
      let p = c; for (let r = c + 1; r < n2; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; for (let j = 0; j < 2 * n2; j++) a[c][j] /= d;
      for (let r = 0; r < n2; r++) if (r !== c) { const f = a[r][c]; if (f) for (let j = 0; j < 2 * n2; j++) a[r][j] -= f * a[c][j]; }
    }
    return a.map(r => r.slice(n2));
  }
  function pCholU(A) {
    const n2 = A.length, Lw = PZ(n2, n2);
    for (let i = 0; i < n2; i++) for (let j = 0; j <= i; j++) {
      let sum = A[i][j]; for (let k2 = 0; k2 < j; k2++) sum -= Lw[i][k2] * Lw[j][k2];
      Lw[i][j] = i === j ? Math.sqrt(Math.max(sum, 1e-12)) : sum / Lw[j][j];
    }
    const U = PZ(n2, n2); for (let i = 0; i < n2; i++) for (let j = 0; j < n2; j++) U[j][i] = Lw[i][j]; return U;
  }

  // One small layer pruned by magnitude, Wanda and SparseGPT; the mask is drawn as a heat map.
  L.register("prune-mask", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.5, pattern: "un", show: "wanda", pFmt: v => `${Math.round(100 * v)}%` };
    const show = ints(root, S, ["p"], 2);
    wire(root, S);
    const D = 64, M = 24, N = 512, BL = 16, LOUD = [5, 37];
    const r = L.rng(4242), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
    const A0 = PZ(D, 8).map(row => row.map(() => g() / Math.sqrt(8))), Z = PZ(8, N).map(row => row.map(g));
    const X = PZ(D, N); for (let i = 0; i < D; i++) for (let t = 0; t < N; t++) { let v = 0.5 * g(); for (let c = 0; c < 8; c++) v += A0[i][c] * Z[c][t]; X[i][t] = v; }
    for (const c of LOUD) for (let t = 0; t < N; t++) X[c][t] *= 12;
    const W = PZ(M, D).map(row => row.map(() => g() / 8));
    const H = PZ(D, D); for (let i = 0; i < D; i++) for (let j = 0; j <= i; j++) { let v = 0; for (let t = 0; t < N; t++) v += X[i][t] * X[j][t]; H[i][j] = H[j][i] = v / N; }
    const tr = H.reduce((a, row, i) => a + row[i], 0) / D;
    const U = pCholU(pInv(H.map((row, i) => row.map((v, j) => v + (i === j ? 0.01 * tr : 0)))));
    const xn = H.map((row, i) => Math.sqrt(row[i]));
    let y2 = 0; for (const w of W) for (let j = 0; j < D; j++) for (let k2 = 0; k2 < D; k2++) y2 += w[j] * H[j][k2] * w[k2];
    const err = Wp => { let e = 0; for (let i = 0; i < M; i++) { const d = W[i].map((w, j) => w - Wp[i][j]); for (let j = 0; j < D; j++) if (d[j]) for (let k2 = 0; k2 < D; k2++) e += d[j] * H[j][k2] * d[k2]; } return e / y2; };
    // keep mask from a score row: top (1 - p) of the given columns, or the top 2 of each 4
    function keep(sc, cols, p, nm) {
      const kp = new Uint8Array(D);
      if (nm) { for (let c0 = cols[0]; c0 <= cols[cols.length - 1]; c0 += 4) { const o = [0, 1, 2, 3].map(t => c0 + t).sort((a, b) => sc[b] - sc[a]); kp[o[0]] = kp[o[1]] = 1; } return kp; }
      const n = Math.round(cols.length * (1 - p)), o = [...cols].sort((a, b) => sc[b] - sc[a]); for (let t = 0; t < n; t++) kp[o[t]] = 1; return kp;
    }
    const all = [...Array(D).keys()];
    function prune(kind, p, nm) {
      if (kind !== "sgpt") return W.map(w => { const sc = kind === "mag" ? w.map(Math.abs) : w.map((v, j) => Math.abs(v) * xn[j]); const kp = keep(sc, all, p, nm); return w.map((v, j) => kp[j] ? v : 0); });
      return W.map(w0 => {
        const w = Float64Array.from(w0);
        for (let b0 = 0; b0 < D; b0 += BL) {
          const cols = all.slice(b0, b0 + BL), sc = new Float64Array(D); for (const j of cols) sc[j] = w[j] * w[j] / (U[j][j] * U[j][j]);
          const kp = keep(sc, cols, p, nm);
          for (const j of cols) { if (kp[j]) continue; const e = w[j] / U[j][j]; w[j] = 0; for (let t = j + 1; t < D; t++) w[t] -= e * U[j][t]; }
        }
        return w;
      });
    }
    const cache = {};
    function compute() {
      const nm = S.pattern === "24", p = nm ? 0.5 : Math.round(S.p * 20) / 20, key = `${p}/${nm}`;
      if (cache[key]) return cache[key];
      const ws = { mag: prune("mag", p, nm), wanda: prune("wanda", p, nm), sgpt: prune("sgpt", p, nm) };
      return (cache[key] = { p, nm, ws, e: { mag: err(ws.mag), wanda: err(ws.wanda), sgpt: err(ws.sgpt) } });
    }
    const NAMES = { mag: "magnitude", wanda: "Wanda", sgpt: "SparseGPT" };
    function draw() {
      const c = compute(), P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.05, gap: 20 }), k = P.k;
      const Wp = c.ws[S.show], rows = P.narrow ? 16 : M, mx = Math.max(...W.map(w => Math.max(...Array.from(w, Math.abs))));
      const x0 = P.a.x + 4, y0 = P.a.y + 40, cw = (P.a.w - 8) / D, ch = Math.min(cw * 1.6, (P.a.h - 64) / rows);
      label(k, P.narrow ? `${NAMES[S.show]} mask, ${rows} rows` : `${NAMES[S.show]} mask: ${rows} output rows × 64 inputs`, P.a.x, P.a.y + 12, { size: 11 });
      for (const j of LOUD) { const cx = x0 + (j + 0.5) * cw; k.fillStyle = C.bad; k.beginPath(); k.moveTo(cx - 4, y0 - 12); k.lineTo(cx + 4, y0 - 12); k.lineTo(cx, y0 - 4); k.fill(); }
      label(k, "▼ loud inputs", P.a.x + P.a.w, P.a.y + 12, { align: "right", size: 11, color: C.bad });
      for (let i = 0; i < rows; i++) for (let j = 0; j < D; j++) {
        const v = Wp[i][j], X0 = x0 + j * cw, Y0 = y0 + i * ch;
        if (v === 0) { k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 0.5; k.strokeRect(X0 + 0.5, Y0 + 0.5, cw - 1, ch - 1); continue; }
        k.fillStyle = alpha(v > 0 ? C.data : C.accent, 0.25 + 0.75 * Math.min(1, Math.abs(v) / mx)); k.fillRect(X0 + 0.5, Y0 + 0.5, cw - 1, ch - 1);
      }
      const yb = y0 + rows * ch + 16;
      label(k, P.narrow ? "kept: blue +, orange −; empty: pruned" : "kept weights: blue positive, orange negative; empty cells are pruned", P.a.x, yb, { size: 11 });
      const ks = ["mag", "wanda", "sgpt"], top = Math.max(...ks.map(m => c.e[m])) * 1.15;
      const B = boxIn(P.b, 0, top, 0, 3, 84, 36, 52, 24);
      label(k, `output error at ${Math.round(100 * c.p)}% ${c.nm ? "(2:4)" : "sparsity"}`, P.b.x, P.b.y + 12, { size: 11 });
      ks.forEach((m, i) => {
        const yy = B.top + i * B.height / 3, h = B.height / 3 - 8;
        k.fillStyle = alpha(m === S.show ? C.accent : C.data, m === S.show ? 0.9 : 0.55); k.fillRect(B.left, yy, B.X(c.e[m]) - B.left, h);
        label(k, NAMES[m], B.left - 8, yy + h / 2, { align: "right", base: "middle", size: 11 });
        label(k, fmt(100 * c.e[m], c.e[m] < 0.01 ? 2 : 1) + "%", B.X(c.e[m]) + 6, yy + h / 2, { base: "middle", size: 11, color: C.ink });
      });
      let lz = 0; for (let i = 0; i < M; i++) for (const j of LOUD) if (Wp[i][j] === 0) lz++;
      out.innerHTML = `${c.nm ? "2:4 pattern (two of every four inputs kept, 50%)" : `${Math.round(100 * c.p)}% of each row pruned`} · relative output error ‖(W − W′)X‖² / ‖WX‖²: magnitude ${fmt(100 * c.e.mag, 2)}%, Wanda ${fmt(100 * c.e.wanda, 2)}%, SparseGPT ${fmt(100 * c.e.sgpt, 2)}% · ${NAMES[S.show]} prunes <b>${lz}</b> of the ${2 * M} weights on the two loud inputs`;
      root.querySelectorAll("input[data-k=p]").forEach(el => { el.disabled = c.nm; });
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // Contextual activation sparsity: predict which ReLU neurons fire, compute only those.
  L.register("neuron-skip", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rank: 8, f: 0.3, rankFmt: v => String(Math.round(v)), fFmt: v => `${Math.round(100 * v)}%` };
    const show = ints(root, S, ["rank", "f"], 2);
    wire(root, S);
    const D = 64, Mn = 256, T = 128, RC = 32;
    const r = L.rng(99), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
    // W1 = sum of RC rank-one parts with decaying weight, plus noise; the predictor of rank k keeps the first k parts.
    const a = PZ(RC, D).map(row => row.map(g)), b = PZ(RC, Mn).map(row => row.map(g)), wt = Array.from({ length: RC }, (_, c) => 0.88 ** c);
    const noise = PZ(D, Mn).map(row => row.map(() => 0.35 * g()));
    const Zt = PZ(T, D).map(row => row.map(g));
    const za = Zt.map(z => Float64Array.from(a.map(ar => ar.reduce((s2, v, i) => s2 + v * z[i], 0))));   // T × RC
    const zn = Zt.map(z => { const o = new Float64Array(Mn); for (let i = 0; i < D; i++) if (z[i]) for (let j = 0; j < Mn; j++) o[j] += z[i] * noise[i][j]; return o; });
    const lowAt = (t, k) => { const o = new Float64Array(Mn); for (let c = 0; c < k; c++) { const s2 = za[t][c] * wt[c]; for (let j = 0; j < Mn; j++) o[j] += s2 * b[c][j]; } return o; };
    const full = Zt.map((_, t) => { const o = lowAt(t, RC); for (let j = 0; j < Mn; j++) o[j] += zn[t][j]; return o; });
    let ss = 0; for (const row of full) for (const v of row) ss += v * v;
    const sd = Math.sqrt(ss / (T * Mn)), bias = -1.0 * sd;
    const h = full.map(row => row.map(v => Math.max(v + bias, 0)));
    const Wo = PZ(Mn, D).map(row => row.map(() => g() / Math.sqrt(Mn)));
    const yo = h.map(hr => { const o = new Float64Array(D); hr.forEach((v, j) => { if (v) for (let i = 0; i < D; i++) o[i] += v * Wo[j][i]; }); return o; });
    const y2 = yo.reduce((s2, row) => s2 + row.reduce((u, v) => u + v * v, 0), 0);
    let na = 0; for (const row of h) for (const v of row) if (v > 0) na++;
    const active = na / (T * Mn);
    const FS = Array.from({ length: 20 }, (_, i) => 0.05 * (i + 1));
    const cache = {};
    function compute(k) {
      if (cache[k]) return cache[k];
      const pred = Zt.map((_, t) => { const o = lowAt(t, k); for (let j = 0; j < Mn; j++) o[j] += bias; return o; });
      const order = pred.map(p2 => [...Array(Mn).keys()].sort((x, y) => p2[y] - p2[x]));
      const at = f => {
        const n = Math.round(f * Mn); let e = 0, hit = 0, tot = 0;
        for (let t = 0; t < T; t++) {
          const sel = new Uint8Array(Mn); for (let q = 0; q < n; q++) sel[order[t][q]] = 1;
          const d = new Float64Array(D);
          for (let j = 0; j < Mn; j++) if (h[t][j] > 0) { tot++; if (sel[j]) hit++; else for (let i = 0; i < D; i++) d[i] += h[t][j] * Wo[j][i]; }
          e += d.reduce((u, v) => u + v * v, 0);
        }
        return { e: e / y2, recall: hit / tot };
      };
      return (cache[k] = { pred, curve: FS.map(at), at });
    }
    function draw() {
      const k = Math.round(S.rank), f = Math.round(S.f * 20) / 20, c = compute(k), cur = c.at(f);
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2, gap: 30 }), kk = P.k;
      // left: predicted against true pre-activation for 8 tokens
      const pts = []; for (let t = 0; t < 8; t++) { const n = Math.round(f * Mn), cut = c.pred[t][[...Array(Mn).keys()].sort((x, y) => c.pred[t][y] - c.pred[t][x])[n - 1]]; for (let j = 0; j < Mn; j++) pts.push([c.pred[t][j], full[t][j] + bias, c.pred[t][j] >= cut]); }
      const lim = 3.2 * sd;
      const A = boxIn(P.a, -lim, lim, -lim, lim, 40, 30, 12, 40);
      axes(kk, A, { xs: [-2, 0, 2].map(v => v * sd), ys: [-2, 0, 2].map(v => v * sd), fx: v => fmt(v / sd, 0), fy: v => fmt(v / sd, 0) });
      label(kk, P.narrow ? "predicted vs true (8 tokens)" : "each dot a neuron in one of 8 tokens", P.a.x, P.a.y + 12, { size: 11 });
      label(kk, "predicted pre-activation (σ)", A.left + A.width / 2, A.top + A.height + 32, { align: "center", size: 11 });
      kk.save(); kk.beginPath(); kk.rect(A.left, A.top, A.width, A.height); kk.clip();
      kk.fillStyle = alpha(C.good, 0.08); kk.fillRect(A.left, A.top, A.width, A.Y(0) - A.top);
      for (const [x, y, s2] of pts) { const miss = y > 0 && !s2; dot(kk, A.X(clamp(x, -lim, lim)), A.Y(clamp(y, -lim, lim)), miss ? 2.6 : 1.6, miss ? C.bad : s2 ? alpha(C.accent, 0.8) : alpha(C.muted, 0.45)); }
      kk.restore();
      label(kk, "fires", A.left + 4, A.top + 12, { size: 11, color: C.good });
      // right: output error against fraction computed
      const lo = -4, B = boxIn(P.b, 0, 1, lo, 0, 46, 30, 12, 40);
      axes(kk, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-4, -3, -2, -1, 0], fx: v => `${Math.round(v * 100)}%`, fy: v => v === 0 ? "1" : `1e${v}`, grid: true });
      label(kk, "relative output error", P.b.x, P.b.y + 12, { size: 11 });
      label(kk, "fraction of neurons computed", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      kk.strokeStyle = alpha(C.good, 0.8); kk.setLineDash([4, 4]); kk.lineWidth = 1.5; kk.beginPath(); kk.moveTo(B.X(active), B.top); kk.lineTo(B.X(active), B.top + B.height); kk.stroke(); kk.setLineDash([]);
      label(kk, P.narrow ? "active" : "share active", B.X(active) + 4, B.top + 10, { size: 11, color: C.good });
      path(kk, B, FS.map((x, i) => [x, Math.log10(Math.max(c.curve[i].e, 1e-4))]), C.accent, 2.5);
      dot(kk, B.X(f), B.Y(Math.log10(Math.max(cur.e, 1e-4))), 5, C.accent);
      const cost = (k * (D + Mn) + f * 2 * D * Mn) / (2 * D * Mn);
      out.innerHTML = `${fmt(100 * active, 1)}% of neurons fire per token · rank-${k} predictor, computing the top ${Math.round(100 * f)}%: <b>${fmt(100 * cur.recall, 1)}%</b> of firing neurons caught (red dots are missed), output error <b>${fmt(100 * cur.e, 2)}%</b> · cost ${Math.round(100 * cost)}% of the dense MLP (predictor ${k}·(${D} + ${Mn}) plus the chosen rows and columns)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---- low-memory inference: bytes of weights / bandwidth ----
  const LM_DEV = [
    ["H100 (80 GB)", 80, 3350], ["RTX 4090 (24 GB)", 24, 1008], ["M2 Ultra (192 GB)", 192, 800], ["M4 Max (128 GB)", 128, 546],
    ["DDR5 desktop (96 GB)", 96, 89.6], ["phone (12 GB)", 12, 68], ["stream over PCIe 4", Infinity, 32], ["stream from NVMe", Infinity, 7],
  ];
  const LM_N = { 8: 8.03e9, 70: 70.6e9, 405: 405.9e9 };
  L.register("memory-ladder", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { model: 70, bits: 4.5 };
    wire(root, S);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.2), narrow = W < 560, GBs = LM_N[S.model] * S.bits / 8 / 1e9;
      const lw = narrow ? 118 : 170, B = box(-2, 3, 0, LM_DEV.length, lw, 34, W - lw - (narrow ? 40 : 70), H - 70);
      axes(k, B, { xs: narrow ? [-2, 0, 2] : [-2, -1, 0, 1, 2, 3], fx: v => String(10 ** v) });
      label(k, narrow ? "tokens/s at batch 1" : "tokens per second at batch 1 (log scale)", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      label(k, narrow ? `${S.model}B at ${S.bits} bits: ${fmt(GBs, GBs < 10 ? 1 : 0)} GB` : `${S.model}B model at ${S.bits} bits per weight: ${fmt(GBs, GBs < 10 ? 1 : 0)} GB of weights`, narrow ? 4 : B.left, 14, { size: 11 });
      const rows = [];
      LM_DEV.forEach(([nm, mem, bw], i) => {
        const y0 = B.top + i * B.height / LM_DEV.length, h = B.height / LM_DEV.length - 6, fits = GBs * 1.1 <= mem, tps = bw / GBs;
        label(k, narrow ? nm.replace(/ \(.*\)/, "").replace("stream over ", "via ").replace("stream from ", "from ") : nm, B.left - 8, y0 + h / 2, { align: "right", base: "middle", size: 11, color: fits ? C.ink : C.muted });
        if (!fits) { label(k, narrow ? `needs ${fmt(GBs * 1.1, 0)} GB` : `does not fit (needs ${fmt(GBs * 1.1, 0)} GB)`, B.left + 6, y0 + h / 2, { base: "middle", size: 11, color: C.muted }); rows.push(`${nm}: does not fit`); return; }
        const x1 = B.X(clamp(Math.log10(tps), -2, 3));
        k.fillStyle = alpha(mem === Infinity ? C.bad : C.data, 0.8); k.fillRect(B.left, y0, Math.max(2, x1 - B.left), h);
        label(k, tps >= 10 ? fmt(tps, 0) : fmt(tps, tps >= 1 ? 1 : 2), x1 + 6, y0 + h / 2, { base: "middle", size: 11, color: C.ink });
        rows.push(`${nm} ${tps >= 10 ? fmt(tps, 0) : fmt(tps, 2)}`);
      });
      k.strokeStyle = alpha(C.good, 0.8); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(1), B.top); k.lineTo(B.X(1), B.top + B.height); k.stroke(); k.setLineDash([]);
      out.innerHTML = `each bar is memory bandwidth ÷ ${fmt(GBs, 1)} GB read per token, an upper bound; a device needs 10% more memory than the weights to fit them · the dashed line is 10 tokens per second, roughly reading speed`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Partial offload (left) and streaming a big batch over PCIe (right), 70B model.
  L.register("offload-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { g: 0.5, lb: 0, bits: 4.5, gFmt: v => `${Math.round(100 * v)}%`, lbFmt: v => String(Math.round(2 ** v)) };
    const show = ints(root, S, ["g", "lb"], 2);
    wire(root, S);
    const N = 70.6e9, GPU = 1008, CPU = 89.6, PCIE = 32, PEAK = 165e12;
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2, gap: 34 }), k = P.k, Sg = N * S.bits / 8 / 1e9;
      const tok = g => 1 / (g * Sg / GPU + (1 - g) * Sg / CPU), gmax = Math.min(1, 21 / Sg);
      const A = boxIn(P.a, 0, 1, -1, 2, 40, 30, 12, 40);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-1, 0, 1, 2], fx: v => `${Math.round(100 * v)}%`, fy: v => String(10 ** v), grid: true });
      label(k, P.narrow ? "batch 1: GPU + CPU memory" : "batch 1: split between RTX 4090 and DDR5", P.a.x, P.a.y + 12, { size: 11 });
      label(k, "share of weights on the GPU", A.left + A.width / 2, A.top + A.height + 32, { align: "center", size: 11 });
      if (gmax < 1) { k.fillStyle = alpha(C.muted, 0.12); k.fillRect(A.X(gmax), A.top, A.left + A.width - A.X(gmax), A.height); label(k, "won't fit in 24 GB", A.X(gmax) + 4, A.top + 12, { size: 11, color: C.muted }); }
      curve(k, A, g => Math.log10(tok(g)), 0, 1, C.data, 2.5);
      const g = S.g, tg = tok(g); dot(k, A.X(g), A.Y(Math.log10(tg)), 5, g > gmax ? C.bad : C.accent);
      // right: batch streaming
      const lb = Math.round(S.lb), Bt = 2 ** lb, tio = Sg / PCIE, tc = b => b * 2 * N / PEAK, tps = b => b / Math.max(tio, tc(b));
      const R = boxIn(P.b, 0, 14, -1, 4, 40, 30, 12, 40);
      axes(k, R, { xs: [0, 4, 8, 12], ys: [-1, 0, 1, 2, 3, 4], fx: v => String(2 ** v), fy: v => String(10 ** v), grid: true });
      label(k, P.narrow ? "streaming over PCIe, by batch" : "every layer streamed over PCIe, by batch size", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "sequences in the batch", R.left + R.width / 2, R.top + R.height + 32, { align: "center", size: 11 });
      curve(k, R, x => Math.log10(tps(2 ** x)), 0, 14, C.data, 2.5);
      dot(k, R.X(lb), R.Y(Math.log10(tps(Bt))), 5, C.accent);
      const bound = tio >= tc(Bt) ? "transfer" : "compute";
      out.innerHTML = `70B at ${S.bits} bits = ${fmt(Sg, 1)} GB · left: ${Math.round(100 * g)}% on the GPU gives <b>${fmt(tg, tg < 10 ? 2 : 1)}</b> tokens/s${g > gmax ? " (more than fits in 24 GB)" : ""}, against ${fmt(CPU / Sg, 2)} on the CPU alone and ${fmt(GPU / Sg, 1)} if everything fitted · right: each step streams all ${fmt(Sg, 0)} GB in ${fmt(tio, 2)} s, so a batch of ${Bt} makes <b>${fmt(tps(Bt), tps(Bt) < 10 ? 2 : 0)}</b> tokens/s (${bound} bound; compute takes over at about ${Math.round(tio * PEAK / (2 * N)).toLocaleString()} sequences, if their KV caches fit somewhere)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---- mixture of experts ----
  // Top-2 routing of 1,024 random tokens to 8 experts whose router favours some; balance by auxiliary loss or bias.
  L.register("router-balance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const E = 8, K = 2, T = 1024, SKEW = [1.0, 0.6, 0.3, 0, 0, -0.2, -0.4, -0.6];
    const S = { method: "none", cap: 1.25 };
    let r, off, hist, load, steps, acc;
    const reset = () => { r = L.rng(7); off = new Float64Array(E); hist = []; load = new Float64Array(E).fill(1 / E); steps = 0; acc = 0; };
    reset();
    wire(root, S, { restart: reset }, key => { if (key === "method") reset(); });
    const g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
    function step() {
      const cnt = new Float64Array(E), P = new Float64Array(E), pt = new Float64Array(E), rows = [];
      for (let t = 0; t < T; t++) {
        const lg = SKEW.map((sk, i) => g() + sk + off[i]);
        const o = [...lg.keys()].sort((a, b) => lg[b] - lg[a]); cnt[o[0]]++; cnt[o[1]]++;
        if (S.method === "aux") { const m = Math.max(...lg); let z = 0; for (let i = 0; i < E; i++) { pt[i] = Math.exp(lg[i] - m); z += pt[i]; } for (let i = 0; i < E; i++) { pt[i] /= z; P[i] += pt[i] / T; } rows.push(Float64Array.from(pt)); }
      }
      load = cnt.map(c => c / (T * K));
      if (S.method === "bias") for (let i = 0; i < E; i++) off[i] -= 0.03 * Math.sign(load[i] - 1 / E);
      if (S.method === "aux") {        // gradient of E·Σ f_j P_j with respect to each expert's logit offset
        const gr = new Float64Array(E);
        for (const p of rows) { let fp = 0; for (let j = 0; j < E; j++) fp += load[j] * p[j]; for (let i = 0; i < E; i++) gr[i] += E * p[i] * (load[i] - fp) / T; }
        for (let i = 0; i < E; i++) off[i] -= 3 * gr[i];
      }
      const cap = S.cap / E, drop = load.reduce((a, l) => a + Math.max(0, l - cap), 0);
      hist.push([Math.max(...load) * E, drop]); if (hist.length > 200) hist.shift(); steps++;
    }
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.15, gap: 30 }), k = P.k, cap = S.cap / E;
      const top = Math.max(0.32, ...load) * 1.1, A = boxIn(P.a, 0, E, 0, top, 40, 30, 10, 36);
      axes(k, A, { ys: [0, 0.1, 0.2, 0.3], fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, P.narrow ? "share of tokens per expert" : "share of routed tokens per expert, this batch", P.a.x, P.a.y + 12, { size: 11 });
      for (let i = 0; i < E; i++) {
        const x0 = A.X(i) + 4, w = A.X(i + 1) - A.X(i) - 8, l = load[i];
        k.fillStyle = alpha(C.data, 0.8); k.fillRect(x0, A.Y(Math.min(l, cap)), w, A.Y(0) - A.Y(Math.min(l, cap)));
        if (l > cap) { k.fillStyle = alpha(C.bad, 0.85); k.fillRect(x0, A.Y(l), w, A.Y(cap) - A.Y(l)); }
        label(k, String(i + 1), x0 + w / 2, A.Y(0) + 14, { align: "center", size: 11 });
      }
      k.strokeStyle = C.accent; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.left, A.Y(cap)); k.lineTo(A.left + A.width, A.Y(cap)); k.stroke(); k.setLineDash([]);
      label(k, `capacity ${S.cap}×`, A.left + A.width - 4, A.Y(cap) - 6, { align: "right", size: 11, color: C.accent });
      k.strokeStyle = alpha(C.ink, 0.5); k.beginPath(); k.moveTo(A.left, A.Y(1 / E)); k.lineTo(A.left + A.width, A.Y(1 / E)); k.stroke();
      label(k, "fair share", A.left + A.width - 4, A.Y(1 / E) + 13, { align: "right", size: 11, color: C.muted });
      const B = boxIn(P.b, 0, 200, 1, 2.6, 40, 30, 12, 36);
      axes(k, B, { xs: [0, 100, 200], ys: [1, 1.5, 2, 2.5], fy: v => `${v}×`, grid: true });
      label(k, "busiest expert ÷ average, by step", P.b.x, P.b.y + 12, { size: 11 });
      path(k, B, hist.map(([m], i) => [i, Math.min(m, 2.6)]), C.accent, 2);
      const [m, dr] = hist.length ? hist[hist.length - 1] : [1, 0];
      out.innerHTML = `${S.method === "none" ? "no balancing" : S.method === "aux" ? "auxiliary loss E·Σ fᵢPᵢ trains each expert's logit offset" : "bias bᵢ −= 0.03·sign(loadᵢ − 1/8), used only to choose experts"} · step ${steps} · busiest expert gets <b>${fmt(m, 2)}×</b> its fair share · at capacity ${S.cap}× (each expert takes at most ${Math.round(S.cap * T * K / E)} of ${T * K} assignments) <b>${fmt(100 * dr, 1)}%</b> of assignments are dropped (red)`;
    }
    return { el: root, tick(dt) { acc += dt; if (acc > 90 && !L.reduced()) { acc = 0; step(); } else if (L.reduced() && steps < 150) { while (steps < 150) step(); } draw(); } };
  });

  // A mixture of linear experts learns a 1-D function; colours show which expert handles each x.
  L.register("expert-fit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { E: 4, aux: 0, seed: 1 };
    const f = x => x < -0.5 ? -2 * x - 1.5 : x < 0.3 ? 0.3 * Math.sin(4 * x) : 1.2 * x - 0.2;
    let r, We, Wr, steps, acc;
    const reset = () => {
      r = L.rng(S.seed * 7919 + S.E * 31); const g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
      We = Array.from({ length: S.E }, () => [0.5 * g(), 0.5 * g()]); Wr = Array.from({ length: S.E }, () => [g(), g()]); steps = 0; acc = 0;
    };
    reset();
    wire(root, S, { restart: () => { S.seed++; reset(); } }, () => reset());
    const probs = x => { const lg = Wr.map(w => 4 * (w[0] * x + w[1])), m = Math.max(...lg), e = lg.map(v => Math.exp(v - m)), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); };
    const pick = p => p.indexOf(Math.max(...p));
    const pred = x => { const p = probs(x), i = pick(p); return [p[i] * (We[i][0] * x + We[i][1]), i]; };
    function train(n) {
      for (let s2 = 0; s2 < n; s2++) {
        const B = 64, gE = We.map(() => [0, 0]), gR = Wr.map(() => [0, 0]), fr = new Float64Array(S.E), batch = [];
        for (let b = 0; b < B; b++) { const x = 2 * r() - 1, p = probs(x); fr[pick(p)] += 1 / B; batch.push([x, p]); }
        for (const [x, p] of batch) {
          const i = pick(p), ex = We.map(w => w[0] * x + w[1]), y = f(x), err = p[i] * ex[i] - y;
          gE[i][0] += err * p[i] * x / B; gE[i][1] += err * p[i] / B;
          const dp = new Float64Array(S.E); dp[i] = err * ex[i]; for (let j = 0; j < S.E; j++) dp[j] += S.aux * S.E * fr[j];
          let sp = 0; for (let j = 0; j < S.E; j++) sp += dp[j] * p[j];
          for (let j = 0; j < S.E; j++) { const dl = 4 * p[j] * (dp[j] - sp) / B; gR[j][0] += dl * x; gR[j][1] += dl; }
        }
        for (let j = 0; j < S.E; j++) for (let q = 0; q < 2; q++) { We[j][q] -= 0.05 * gE[j][q]; Wr[j][q] -= 0.05 * gR[j][q]; }
        steps++;
      }
    }
    const COL = () => [C.data, C.accent, C.good, C.bad, C.class1 || C.ink, C.muted];
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.85), col = COL();
      const B = box(-1, 1, -0.9, 0.9, 40, 24, W - 56, H - 86);
      axes(k, B, { xs: [-1, -0.5, 0, 0.5, 1], ys: [-0.5, 0, 0.5], grid: true });
      curve(k, B, f, -1, 1, alpha(C.ink, 0.35), 5);
      let prev = null, segs = [], err = 0, n = 400, use = new Float64Array(S.E);
      for (let s2 = 0; s2 <= n; s2++) { const x = -1 + 2 * s2 / n, [y, i] = pred(x); err += (y - f(x)) ** 2; use[i]++; if (!prev || prev.i !== i) { prev = { i, pts: [] }; segs.push(prev); } prev.pts.push([x, y]); }
      for (const sg of segs) path(k, B, sg.pts, col[sg.i % col.length], 2.5);
      const ys = B.top + B.height + 22;
      for (const sg of segs) { const x0 = B.X(sg.pts[0][0]), x1 = B.X(sg.pts[sg.pts.length - 1][0]) + B.width / n; k.fillStyle = alpha(col[sg.i % col.length], 0.85); k.fillRect(x0, ys, Math.max(1, x1 - x0), 10); }
      label(k, "expert chosen for each x", B.left, ys + 26, { size: 11 });
      label(k, "target (grey) and the mixture's output", B.left, 12, { size: 11 });
      let v = 0, mu = 0; for (let s2 = 0; s2 <= n; s2++) mu += f(-1 + 2 * s2 / n) / (n + 1); for (let s2 = 0; s2 <= n; s2++) v += (f(-1 + 2 * s2 / n) - mu) ** 2;
      const inUse = [...use].filter(u => u > 8).length;
      out.innerHTML = `${S.E} linear expert${S.E > 1 ? "s" : ""}, top-1 routing${S.aux ? `, auxiliary loss ${S.aux}` : ""} · step ${steps.toLocaleString()} · relative error <b>${fmt(err / v, 3)}</b> · experts in use: <b>${inUse}</b> of ${S.E}`;
    }
    return { el: root, tick(dt) { if (steps < 8000) train(L.reduced() ? 8000 : 40); draw(); } };
  });
  // ---- serving mixture-of-experts models ----
  // Decoding throughput against batch size: an MoE reads every expert some token picks, but computes only the active ones.
  const MI = { BW: 3.35e12, PEAK: 1979e12, L: 32, SH: 1.6e9, EX: 3 * 4096 * 14336, KV: 131072, CTX: 2048 };
  const miDistinct = (E, k, B) => E * (1 - Math.pow(1 - k / E, B));
  L.register("moe-decode-cost", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 4, lbFmt: v => String(Math.round(2 ** v)) };
    const show = ints(root, S, ["lb"]);
    wire(root, S);
    function model() {
      const E = 8, k = 2, ex = MI.EX;                                  // Mixtral 8x7B
      const act = MI.SH + MI.L * k * ex, tot = MI.SH + MI.L * E * ex;
      const moe = B => B / Math.max((MI.SH + MI.L * miDistinct(E, k, B) * ex + B * MI.CTX * MI.KV) / MI.BW, 2 * act * B / MI.PEAK);
      const dense = N => B => B / Math.max((N + B * MI.CTX * MI.KV) / MI.BW, 2 * N * B / MI.PEAK);
      return { E, k, ex, act, tot, moe, da: dense(act), dt: dense(tot) };
    }
    function draw() {
      const { k: g, W, H } = shape(cv, 0.52, 1.05), narrow = W < 560, m = model();
      const B = box(0, 10, 1.5, 4.5, 46, narrow ? 54 : 34, W - 62, H - (narrow ? 104 : 84));
      axes(g, B, { xs: [0, 2, 4, 6, 8, 10], ys: [2, 3, 4], fx: v => String(2 ** v), fy: v => (10 ** v).toLocaleString(), grid: true });
      label(g, narrow ? "batch (log scale)" : "sequences in the batch (log scale)", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      label(g, narrow ? "tokens/s, one H100, FP8" : "tokens per second, one H100, FP8 weights, 2,048 tokens of context", 4, 14, { size: 11 });
      const bmax = (80e9 - m.tot) / (MI.CTX * MI.KV), xm = Math.log2(bmax);
      g.fillStyle = alpha(C.muted, 0.12); g.fillRect(B.X(xm), B.top, B.left + B.width - B.X(xm), B.height);
      label(g, narrow ? "> 80 GB" : "MoE won't fit in 80 GB", B.X(xm) + 4, B.top + B.height - 8, { size: 11, color: C.muted });
      const f = fn => x => clamp(Math.log10(fn(2 ** x)), 1.5, 4.5);
      curve(g, B, f(m.da), 0, 10, alpha(C.good, 0.9), 2, { dash: [6, 4] });
      curve(g, B, f(m.dt), 0, 10, alpha(C.muted, 0.9), 2, { dash: [2, 3] });
      curve(g, B, f(m.moe), 0, 10, C.data, 3);
      const items = [[narrow ? "MoE" : `MoE (${m.E} experts, top ${m.k})`, C.data], [narrow ? "dense 13B" : `dense ${fmt(m.act / 1e9, 0)}B (= active)`, C.good, [6, 4]], [narrow ? "dense 47B" : `dense ${fmt(m.tot / 1e9, 0)}B (= total)`, C.muted, [2, 3]]];
      if (narrow) { items.forEach((it, i) => legend(g, [it], 4 + (i % 2) * (W / 2), 32 + Math.floor(i / 2) * 16)); } else legend(g, items, B.left, 30);
      const lb = S.lb, Bt = Math.round(2 ** lb), tps = m.moe(Bt), d = miDistinct(m.E, m.k, Bt);
      g.strokeStyle = alpha(C.accent, 0.7); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(B.X(lb), B.top); g.lineTo(B.X(lb), B.top + B.height); g.stroke(); g.setLineDash([]);
      dot(g, B.X(lb), B.Y(clamp(Math.log10(tps), 1.5, 4.5)), 5, C.accent);
      const wb = (MI.SH + MI.L * d * m.ex) / 1e9;
      out.innerHTML = `batch ${Bt}: each layer reads <b>${fmt(d, 2)}</b> of ${m.E} experts (some token picked them), ${fmt(wb, 1)} GB of weights per step, ${fmt(wb / Bt, wb / Bt < 1 ? 2 : 1)} GB per token · MoE <b>${Math.round(tps).toLocaleString()}</b> tokens/s, against ${Math.round(m.da(Bt)).toLocaleString()} for a dense model of its active size and ${Math.round(m.dt(Bt)).toLocaleString()} for one of its total size${Bt > bmax ? ` · but ${fmt(m.tot / 1e9, 1)} GB of weights plus ${fmt(Bt * MI.CTX * MI.KV / 1e9, 0)} GB of KV cache needs more than one H100` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // Expert offloading: an LRU (or static) cache of C of 8 experts per layer, with routing that sometimes repeats.
  L.register("expert-cache", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const POP = [3, 2, 1.5, 1.2, 1, 0.8, 0.6, 0.5], E = 8, K = 2, FETCH = 7.04e-3, LAYERS = 32, SHOW = 36;
    const S = { C: 4, stay: 0.3, policy: "lru", stayFmt: v => fmt(v, 2), CFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["C", "stay"], 2);
    const ORDER = [...POP.keys()].sort((a, b) => POP[b] - POP[a]);
    function choose(r) {          // two distinct experts, weighted by popularity
      const a = pickW(r, POP, -1); return [a, pickW(r, POP, a)];
    }
    function pickW(r, w, skip) { let z = 0; for (let i = 0; i < E; i++) if (i !== skip) z += w[i]; let u = r() * z; for (let i = 0; i < E; i++) { if (i === skip) continue; u -= w[i]; if (u <= 0) return i; } return E - 1 - (skip === E - 1 ? 1 : 0); }
    function makeSim(C, stay, policy, seed) {
      const r = L.rng(seed); let cache = policy === "static" ? ORDER.slice(0, C) : [], prev = choose(r);
      return () => {
        const cur = r() < stay ? prev : choose(r), hit = cur.map(e => cache.includes(e));
        if (policy === "lru") for (const e of cur) { const i = cache.indexOf(e); if (i >= 0) cache.splice(i, 1); cache.push(e); if (cache.length > C) cache.shift(); }
        prev = cur; return { cur, hit, cache: cache.slice() };
      };
    }
    const memo = {};
    function rates(stay, policy) {
      const key = `${stay.toFixed(2)}|${policy}`; if (memo[key]) return memo[key];
      const res = [0];
      for (let C = 1; C <= E; C++) { const s = makeSim(C, stay, policy, 11 + C); let h = 0; const T = 3000; for (let t = 0; t < T; t++) h += s().hit.filter(Boolean).length; res.push(h / (T * K)); }
      return (memo[key] = res);
    }
    let sim, hist, acc = 0, live = [0, 0];
    const reset = () => { sim = makeSim(Math.round(S.C), S.stay, S.policy, 5); hist = []; live = [0, 0]; for (let i = 0; i < SHOW; i++) adv(); };
    const adv = () => { const s = sim(); hist.push(s); if (hist.length > SHOW) hist.shift(); live[0] += s.hit.filter(Boolean).length; live[1] += K; };
    reset();
    wire(root, S, { restart: reset }, () => reset());
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    function draw() {
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.2, gap: 30 }), k = P.k, Cn = Math.round(S.C);
      // left: one layer's cache over the last tokens
      const A = boxIn(P.a, 0, SHOW, 0, E, 30, 26, 8, 36);
      label(k, P.narrow ? "one layer: rows are experts" : "one layer, last 36 tokens: rows are experts, shaded if cached", P.a.x, P.a.y + 12, { size: 11 });
      const cw = A.width / SHOW, ch = A.height / E;
      for (let e = 0; e < E; e++) label(k, String(e + 1), A.left - 8, A.top + (e + 0.5) * ch, { align: "right", base: "middle", size: 10, color: C.muted });
      hist.forEach((s, t) => {
        for (const e of s.cache) { k.fillStyle = alpha(C.data, 0.22); k.fillRect(A.left + t * cw + 1, A.top + e * ch + 1, cw - 2, ch - 2); }
        s.cur.forEach((e, j) => dot(k, A.left + (t + 0.5) * cw, A.top + (e + 0.5) * ch, Math.max(2.5, Math.min(cw, ch) * 0.3), s.hit[j] ? C.good : C.bad));
      });
      label(k, "token →", A.left + A.width, A.top + A.height + 16, { align: "right", size: 11, color: C.muted });
      // right: hit rate against cache size
      const R = boxIn(P.b, 0, E, 0, 1, 40, 26, 12, 40);
      axes(k, R, { xs: [0, 2, 4, 6, 8], ys: [0, 0.25, 0.5, 0.75, 1], fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, P.narrow ? "hit rate by cache size" : "hit rate against experts cached per layer", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "experts cached (of 8)", R.left + R.width / 2, R.top + R.height + 32, { align: "center", size: 11 });
      const lr = rates(S.stay, "lru"), st = rates(S.stay, "static");
      path(k, R, lr.map((v, i) => [i, v]), C.data, 2.5);
      path(k, R, st.map((v, i) => [i, v]), C.accent, 2, [5, 4]);
      path(k, R, [[0, 0], [E, 1]], alpha(C.muted, 0.8), 1.2, [2, 3]);
      const cur = S.policy === "lru" ? lr : st;
      dot(k, R.X(Cn), R.Y(cur[Cn]), 5, S.policy === "lru" ? C.data : C.accent);
      legend(k, [["LRU", C.data], ["static", C.accent, [5, 4]]], R.left + 6, R.top + 10);
      const h = cur[Cn], miss = LAYERS * K * (1 - h), t = miss * FETCH;
      out.innerHTML = `${S.policy === "lru" ? "LRU: keep the most recently used" : "static: keep the most popular"} ${Cn} of 8 experts per layer · tokens reuse the previous token's experts with probability ${fmt(S.stay, 2)} · hit rate <b>${Math.round(100 * h)}%</b> (live: ${live[1] ? Math.round(100 * live[0] / live[1]) : 0}%) · ${fmt(miss, 1)} experts fetched per token over PCIe at 7.0 ms each = <b>${fmt(t * 1e3, 0)} ms</b> per token${t > 0 ? `, at most ${fmt(1 / t, 1)} tokens/s` : ""} · dotted line: no locality, uniform routing (C/8)`;
    }
    return { el: root, tick(dt) { show(); acc += dt; if (acc > 260 && !L.reduced()) { acc = 0; adv(); } draw(); } };
  });
  // ---- knowledge distillation ----
  // A teacher's softmax over ten digits at temperature T, against the one-hot label.
  L.register("soft-targets", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const V = [1.0, 2.5, 3.0, 0.5, 2.0, 0.0, -1.0, 9.0, 1.5, 4.0];
    const S = { T: 1, TFmt: v => fmt(v, 1) };
    const show = ints(root, S, ["T"], 1);
    wire(root, S);
    function draw() {
      const { k, W, H } = shape(cv, 0.45, 0.95), narrow = W < 560;
      const B = box(-0.5, 9.5, 0, 1, 44, 34, W - 60, H - 84);
      axes(k, B, { ys: [0, 0.25, 0.5, 0.75, 1], fy: v => fmt(v, 2), grid: true });
      const z = V.map(v => v / S.T), m = Math.max(...z), e = z.map(v => Math.exp(v - m)), Z = e.reduce((a, b) => a + b, 0), p = e.map(v => v / Z);
      const bw = B.width / 10;
      p.forEach((v, i) => {
        const x0 = B.X(i) - bw * 0.36, w = bw * 0.72;
        if (i === 7) { k.strokeStyle = alpha(C.ink, 0.55); k.setLineDash([4, 3]); k.lineWidth = 1.5; k.strokeRect(x0, B.Y(1), w, B.Y(0) - B.Y(1)); k.setLineDash([]); }
        k.fillStyle = alpha(i === 7 ? C.accent : C.data, 0.85); k.fillRect(x0, B.Y(v), w, B.Y(0) - B.Y(v));
        label(k, String(i), B.X(i), B.Y(0) + 15, { align: "center", size: 12 });
        if (!narrow || v > 0.02) label(k, v >= 0.01 ? fmt(v, 2) : v >= 1e-4 ? v.toExponential(0) : "~0", B.X(i), B.Y(v) - 6, { align: "center", size: 10, color: C.muted });
      });
      label(k, narrow ? "teacher's probabilities at temperature T" : "teacher's probabilities for one image of a 7, at temperature T (dashed: the one-hot label)", 4, 14, { size: 11 });
      label(k, "class", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      let h = 0; for (const v of p) if (v > 0) h -= v * Math.log2(v);
      out.innerHTML = `T = ${fmt(S.T, 1)} · p(7) = <b>${fmt(p[7], 3)}</b>, p(9) = ${fmt(p[9], 3)}, p(2) = ${fmt(p[2], 3)}, p(6) = ${p[6] < 1e-3 ? p[6].toExponential(1) : fmt(p[6], 3)} · entropy <b>${fmt(h, 2)}</b> bits, against 0 for the hard label · the order and ratios of the small probabilities say that this 7 looks more like a 9 or a 2 than a 6`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // Fit one Gaussian to a two-mode teacher by forward or reverse KL.
  L.register("kl-fit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sep: 2, w: 0.5, dir: "forward", sepFmt: v => fmt(v, 1), wFmt: v => fmt(v, 2) };
    const show = ints(root, S, ["sep", "w"], 2);
    wire(root, S);
    const NX = 481, XS = Array.from({ length: NX }, (_, i) => -6 + 12 * i / (NX - 1)), DX = 12 / (NX - 1);
    const g = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
    const memo = {};
    function fits() {
      const key = `${S.sep.toFixed(2)}|${S.w.toFixed(2)}`; if (memo[key]) return memo[key];
      const P = XS.map(x => S.w * g(x, -S.sep, 0.5) + (1 - S.w) * g(x, S.sep, 0.5)), lP = P.map(v => Math.log(v + 1e-300));
      let bf = [Infinity], br = [Infinity];
      for (let m = -4; m <= 4.0001; m += 0.1) for (let s = 0.2; s <= 3.5001; s += 0.05) {
        let fk = 0, rk = 0;
        for (let i = 0; i < NX; i++) { const q = g(XS[i], m, s) + 1e-300, lq = Math.log(q); fk += P[i] * (lP[i] - lq); rk += q * (lq - lP[i]); }
        fk *= DX; rk *= DX;
        if (fk < bf[0]) bf = [fk, m, s, rk]; if (rk < br[0]) br = [rk, m, s, fk];
      }
      return (memo[key] = { P, f: bf, r: br });
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95), narrow = W < 560, F = fits();
      const top = Math.max(...F.P, g(0, 0, F.r[2]), g(0, 0, F.f[2])) * 1.08;
      const B = box(-6, 6, 0, top, 30, 40, W - 46, H - 84);
      axes(k, B, { xs: [-6, -4, -2, 0, 2, 4, 6], ys: [], grid: false });
      k.fillStyle = alpha(C.muted, 0.25); k.beginPath(); k.moveTo(B.X(-6), B.Y(0)); XS.forEach((x, i) => k.lineTo(B.X(x), B.Y(F.P[i]))); k.lineTo(B.X(6), B.Y(0)); k.fill();
      const [kf, mf, sf] = F.f, [kr, mr, sr] = F.r, fw = S.dir === "forward";
      curve(k, B, x => g(x, mf, sf), -6, 6, fw ? C.data : alpha(C.data, 0.35), fw ? 3 : 1.5, fw ? {} : { dash: [5, 4] });
      curve(k, B, x => g(x, mr, sr), -6, 6, !fw ? C.accent : alpha(C.accent, 0.35), !fw ? 3 : 1.5, !fw ? {} : { dash: [5, 4] });
      const items = [["teacher", alpha(C.muted, 0.6)], [narrow ? "forward KL" : "student, forward KL(p‖q)", C.data, fw ? null : [5, 4]], [narrow ? "reverse KL" : "student, reverse KL(q‖p)", C.accent, !fw ? null : [5, 4]]];
      legend(k, items, 4, 14);
      const [kk, m, s, other] = fw ? F.f : F.r;
      out.innerHTML = `${fw ? "forward KL(p‖q): the student must cover every place the teacher puts mass" : "reverse KL(q‖p): the student is penalised for putting mass where the teacher has little"} · best student: mean <b>${fmt(m, 2)}</b>, sd <b>${fmt(s, 2)}</b> · its forward KL ${fmt(fw ? kk : other, 3)}, reverse KL ${fmt(fw ? other : kk, 3)} nats · modes at ±${fmt(S.sep, 1)} with weights ${fmt(S.w, 2)} and ${fmt(1 - S.w, 2)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---- test-time compute ----
  // Outcome-only best-of-N against step-level search with a process verifier, by sampled steps.
  L.register("step-search", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: 0.6, n: 20, e: 0.1, sFmt: v => fmt(v, 2), nFmt: v => String(Math.round(v)), eFmt: v => `${Math.round(100 * v)}%` };
    const show = ints(root, S, ["s", "n", "e"], 2);
    wire(root, S);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.0), narrow = W < 560, n = Math.round(S.n), s = S.s, e = S.e;
      const B = box(0, 6, 0, 1, 46, 62, W - 62, H - 112);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5, 6], ys: [0, 0.25, 0.5, 0.75, 1], fx: v => v <= 3 ? String(10 ** v) : `10^${v}`, fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, narrow ? "steps sampled (log scale)" : "reasoning steps sampled in total (log scale)", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      label(k, narrow ? "chance of a correct solution" : `chance of a correct solution of ${n} steps`, 4, 14, { size: 11 });
      const chain = Math.pow(s, n);
      const outcome = x => 1 - Math.pow(1 - chain, Math.max(0, 10 ** x / n));        // whole chains, a perfect final-answer checker
      const acc = s * (1 - e) + (1 - s) * e, c = s * (1 - e) / acc, cost = n / acc, cs = Math.pow(c, n);
      const stepwise = x => { const m = 10 ** x / cost; return m < 1 ? 0 : 1 - Math.pow(1 - cs, Math.floor(m)); };
      const perfect = x => { const m = 10 ** x / (n / s); return m < 1 ? 0 : 1 - Math.pow(1 - 1, Math.floor(m)); };
      curve(k, B, outcome, 0, 6, C.data, 2.5, { n: 400 });
      curve(k, B, perfect, 0, 6, alpha(C.good, 0.85), 2, { n: 400, dash: [6, 4] });
      curve(k, B, stepwise, 0, 6, C.accent, 2.5, { n: 400 });
      const items = [[narrow ? "whole chains" : "whole chains, answer checked", C.data], [narrow ? "step search" : `step search, verifier wrong ${Math.round(100 * e)}%`, C.accent], [narrow ? "perfect verifier" : "step search, perfect verifier", C.good, [6, 4]]];
      if (narrow) items.forEach((it, i) => legend(k, [it], 4 + (i % 2) * (W / 2), 32 + Math.floor(i / 2) * 16)); else legend(k, items, 4, 36);
      const need = chain > 0 ? n / chain : Infinity;
      out.innerHTML = `one sampled chain of ${n} steps is right with probability <b>${chain < 1e-3 ? chain.toExponential(1) : fmt(chain, 3)}</b>, so whole-chain search needs about ${need < 1e7 ? Math.round(need).toLocaleString() : need.toExponential(1)} steps on average · a perfect step verifier needs ${fmt(n / s, 1)} · with a verifier that is wrong ${Math.round(100 * e)}% of the time, an accepted step is right with probability ${fmt(c, 3)}, so a finished chain is right with probability <b>${fmt(cs, 3)}</b> after ${fmt(cost, 1)} steps`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // A small model sampled many times against a large model sampled few times, at equal compute.
  L.register("small-vs-large", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 2, da: 3, lb: 2, muFmt: v => fmt(v, 1), daFmt: v => fmt(v, 1), lbFmt: v => String(Math.round(2 ** v)) };
    const show = ints(root, S, ["mu", "da", "lb"], 1);
    wire(root, S);
    const R = 70 / 8, sig = x => 1 / (1 + Math.exp(-x)), NG = 321, G = Array.from({ length: NG }, (_, i) => -8 + 20 * i / (NG - 1));
    function stats(M) {
      let ws = 0, sm = 0, lg = 0, win = 0;
      for (const d of G) {
        const w = Math.exp(-0.5 * ((d - S.mu) / 1.5) ** 2), ps = sig(-d), pl = sig(S.da - d);
        ws += w; sm += w * (1 - Math.pow(1 - ps, Math.round(R * M))); lg += w * (1 - Math.pow(1 - pl, M));
        if (R * -Math.log1p(-ps) > -Math.log1p(-pl)) win += w;
      }
      return { sm: sm / ws, lg: lg / ws, win: win / ws };
    }
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2, gap: 34 }), k = P.k;
      const A = boxIn(P.a, 0, 6, 0, 1, 44, 30, 12, 40);
      axes(k, A, { xs: [0, 2, 4, 6], ys: [0, 0.25, 0.5, 0.75, 1], fx: v => String(2 ** v), fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, P.narrow ? "solved, by compute budget" : "problems solved (perfect checker), by budget", P.a.x, P.a.y + 12, { size: 11 });
      label(k, P.narrow ? "budget in 70B samples" : "budget, in samples of the 70B model", A.left + A.width / 2, A.top + A.height + 32, { align: "center", size: 11 });
      const pts = Array.from({ length: 61 }, (_, i) => { const x = i / 10, st = stats(2 ** x); return [x, st.sm, st.lg]; });
      path(k, A, pts.map(p => [p[0], p[1]]), C.data, 2.5);
      path(k, A, pts.map(p => [p[0], p[2]]), C.accent, 2.5);
      legend(k, [["8B × 8.75N", C.data], ["70B × N", C.accent]], A.left + 6, A.top + A.height - 14);
      const lb = S.lb, cur = stats(2 ** lb);
      dot(k, A.X(lb), A.Y(cur.sm), 5, C.data); dot(k, A.X(lb), A.Y(cur.lg), 5, C.accent);
      // right: problems by difficulty, and where the small model's samples win
      const Bx = boxIn(P.b, -6, 10, 0, 1, 30, 30, 12, 40);
      axes(k, Bx, { xs: [-5, 0, 5, 10], ys: [0, 0.5, 1], grid: true });
      label(k, P.narrow ? "one-sample success by difficulty" : "one-sample success rate, by problem difficulty", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "difficulty", Bx.left + Bx.width / 2, Bx.top + Bx.height + 32, { align: "center", size: 11 });
      let cross = null;
      for (const d of G) { const ps = sig(-d), pl = sig(S.da - d); if (cross === null && !(R * -Math.log1p(-ps) > -Math.log1p(-pl))) cross = d; }
      if (cross !== null) { k.fillStyle = alpha(C.accent, 0.1); k.fillRect(Bx.X(Math.max(-6, cross)), Bx.top, Bx.left + Bx.width - Bx.X(Math.max(-6, cross)), Bx.height); label(k, P.narrow ? "70B wins" : "70B wins here", Bx.left + Bx.width - 4, Bx.top + 14, { align: "right", size: 11, color: C.accent }); }
      k.fillStyle = alpha(C.muted, 0.28); k.beginPath(); k.moveTo(Bx.X(-6), Bx.Y(0));
      for (let x = -6; x <= 10; x += 0.1) k.lineTo(Bx.X(x), Bx.Y(0.9 * Math.exp(-0.5 * ((x - S.mu) / 1.5) ** 2)));
      k.lineTo(Bx.X(10), Bx.Y(0)); k.fill();
      curve(k, Bx, d => sig(-d), -6, 10, C.data, 2);
      curve(k, Bx, d => sig(S.da - d), -6, 10, C.accent, 2);
      out.innerHTML = `budget of ${Math.round(2 ** lb)} samples of the 70B model = ${Math.round(R * 2 ** lb)} of the 8B · solved: 8B <b>${fmt(100 * cur.sm, 1)}%</b>, 70B <b>${fmt(100 * cur.lg, 1)}%</b> · right: grey is the spread of problem difficulty; the 8B model's samples win on problems where 8.75 × (−ln(1 − p<sub>8B</sub>)) > −ln(1 − p<sub>70B</sub>), which is <b>${Math.round(100 * cur.win)}%</b> of these problems`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
