// Live figures for the tours of the alignment, efficiency, in-context-learning and GAN chapters.
// Each registers with learn.js and is used as <figure class="plate" data-scene="name">. As in
// gen-tours.js, every number a figure shows is computed exactly (or by a seeded simulation) from a
// model small enough to solve, so the figure can't drift from the math in the text.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween, tweenTo } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sig = a => 1 / (1 + Math.exp(-a));
  const npdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 18, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 24, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 24 + k.measureText(text).width + 16;
    }
  }
  // knobs() formats every output with the same digits; integer sliders read better without them.
  function knobsInt(root, S, digits, ints) {
    const show = knobs(root, S, digits);
    const all = () => { show(); for (const key of ints) { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = String(Math.round(S[key])); } };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", all));
    all(); return all;
  }
  const bar = (k, B, x0, x1, y, color) => { k.fillStyle = color; k.fillRect(B.X(x0), B.Y(y), B.X(x1) - B.X(x0), B.Y(0) - B.Y(y)); };

  // ---------- Alignment · the KL-regularised optimum, and over-optimising a proxy reward ----------
  // Seven responses with reference probabilities, a true reward and a learned proxy that over-rates
  // the last one. pi_beta = pi_ref exp(r_proxy / beta) / Z, swept along beta.
  L.register("kl-tilt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const NAMES = ["off-topic", "terse", "plain", "good", "great", "excellent", "flattering"];
    const REF = [0.28, 0.24, 0.18, 0.14, 0.09, 0.05, 0.02];
    const TRUE = [0, 0.4, 0.8, 1.2, 1.8, 2.4, -1];
    const PROXY = [0, 0.4, 0.9, 1.2, 1.9, 2.4, 3.0];
    const S = { lb: 0, rm: "proxy", tween: null }; // lb = log10 beta
    const show = knobs(root, S, 2);
    wire(root, S, {});
    const tilt = (r, beta) => { const w = REF.map((p, i) => p * Math.exp(r[i] / beta)), z = w.reduce((s, v) => s + v, 0); return w.map(v => v / z); };
    const stats = (lb) => {
      const r = S.rm === "proxy" ? PROXY : TRUE, p = tilt(r, 10 ** lb);
      const kl = p.reduce((s, v, i) => s + (v > 0 ? v * Math.log(v / REF[i]) : 0), 0);
      return { p, kl, er: p.reduce((s, v, i) => s + v * r[i], 0), et: p.reduce((s, v, i) => s + v * TRUE[i], 0) };
    };
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.25 }), { k } = P, st = stats(S.lb);
      const A = boxIn(P.a, 0, 7, 0, 1, 34, 22, 8, 40);
      axes(k, A, { ys: [0, 0.25, 0.5, 0.75, 1], fy: v => v.toFixed(2) });
      NAMES.forEach((n, i) => {
        bar(k, A, i + 0.12, i + 0.42, REF[i], alpha(C.muted, 0.35));
        bar(k, A, i + 0.46, i + 0.88, st.p[i], i === 6 ? alpha(C.bad, 0.8) : alpha(C.accent, 0.8));
        k.save(); k.translate(A.X(i + 0.5), A.top + A.height + 10); k.rotate(-0.5);
        label(k, n, 0, 0, { align: "right", base: "middle", size: 10 }); k.restore();
      });
      legend(k, [["π_ref", alpha(C.muted, 0.6)], ["π_β", C.accent]], A.left + 6, P.a.y + 8);
      // the path of optima: true and proxy reward against KL
      const pts = []; for (let lb = 1.5; lb >= -2; lb -= 0.025) pts.push(stats(lb));
      const kmax = 4.2;
      const Bb = boxIn(P.b, 0, kmax, -1.2, 3.1, 34, 22, 10, 40);
      axes(k, Bb, { xs: [0, 1, 2, 3, 4], ys: [-1, 0, 1, 2, 3], xl: "KL(π_β ‖ π_ref), nats", yl: "" });
      path(k, Bb, pts.map(q => [q.kl, q.er]), alpha(C.data, 0.9), 2.2, [6, 4]);
      path(k, Bb, pts.map(q => [q.kl, q.et]), C.good, 2.6);
      const best = pts.reduce((a, q) => q.et > a.et ? q : a, pts[0]);
      dot(k, Bb.X(best.kl), Bb.Y(best.et), 4, null, C.good, 2);
      dot(k, Bb.X(st.kl), Bb.Y(st.et), 6, C.panel, C.accent, 3);
      dot(k, Bb.X(st.kl), Bb.Y(st.er), 4, alpha(C.data, 0.9), null);
      legend(k, [[S.rm === "proxy" ? "RM score" : "optimised", alpha(C.data, 0.9), [6, 4]], ["true reward", C.good]], Bb.left + 4, P.b.y + 8);
      out.innerHTML = `β = <b>${fmt(10 ** S.lb, 3)}</b> · KL to π_ref <b>${fmt(st.kl, 3)}</b> nats · E[${S.rm === "proxy" ? "reward model" : "reward"}] <b>${fmt(st.er, 3)}</b> · E[true reward] <b>${fmt(st.et, 3)}</b> · best true reward on this path <b>${fmt(best.et, 3)}</b> at KL ${fmt(best.kl, 2)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Alignment · Bradley-Terry is "pick the higher noisy utility" ----------
  // u_i = r_i + Gumbel noise. The difference of two standard Gumbels is standard logistic, so
  // P(u1 > u2) = sigmoid(r1 - r2).
  L.register("bt-gumbel", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 1, tween: null };
    const show = knobs(root, S, 2);
    let R = rng(3), diffs = [];
    const gumbel = () => -Math.log(-Math.log(Math.max(1e-12, R())));
    const draw400 = () => { for (let i = 0; i < 400; i++) diffs.push(gumbel() - gumbel()); };
    wire(root, S, { sample: draw400, reset: () => { diffs = []; R = rng(3); } });
    draw400(); draw400(); draw400();
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.75), B = box(-7, 7, 0, 0.34, 40, 26, W - 56, H - 64);
      axes(k, B, { xs: [-6, -4, -2, 0, 2, 4, 6], ys: [0, 0.1, 0.2, 0.3], fy: v => v.toFixed(1), xl: "noise difference g₁ − g₂" });
      const nb = 56, w = 14 / nb, cnt = new Array(nb).fill(0);
      for (const v of diffs) { const j = Math.floor((v + 7) / w); if (j >= 0 && j < nb) cnt[j]++; }
      const lo = -S.d; // response 1 wins when g1 - g2 > -(r1 - r2)
      cnt.forEach((c, j) => { const x0 = -7 + j * w, h = diffs.length ? c / diffs.length / w : 0; bar(k, B, x0 + 0.02, x0 + w - 0.02, h, x0 + w / 2 > lo ? alpha(C.accent, 0.55) : alpha(C.muted, 0.3)); });
      curve(k, B, x => Math.exp(-x) / (1 + Math.exp(-x)) ** 2, -7, 7, C.data, 2.4);
      k.strokeStyle = C.bad; k.lineWidth = 2; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.X(lo), B.top); k.lineTo(B.X(lo), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "response 1 wins →", B.X(lo) + 6, B.top + 10, { size: 11, color: C.accent });
      legend(k, [["logistic density", C.data]], B.left + 4, 10);
      const emp = diffs.length ? diffs.filter(v => v > lo).length / diffs.length : 0;
      out.innerHTML = `r₁ − r₂ = <b>${fmt(S.d, 2)}</b> · simulated people prefer response 1 in <b>${fmt(emp, 3)}</b> of ${diffs.length.toLocaleString()} choices · Bradley–Terry σ(r₁ − r₂) = <b>${fmt(sig(S.d), 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Efficiency · decoding is bandwidth bound until the batch is large ----------
  // Time for one decoding step of a batch of B sequences = max(bytes moved / bandwidth, FLOPs / peak).
  // Bytes = weights + every sequence's KV cache; FLOPs = 2 N B. Enough GPUs to hold weights + cache.
  L.register("decode-roofline", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const MODELS = { "8b": { N: 8.0e9, layers: 32, heads: 32, kv: 8, dh: 128, name: "8B" }, "70b": { N: 70.6e9, layers: 80, heads: 64, kv: 8, dh: 128, name: "70B" } };
    const CHIPS = { a100: { bw: 2.039e12, fl: 312e12, mem: 80e9 }, h100: { bw: 3.35e12, fl: 989e12, mem: 80e9 } };
    const S = { lb: 0, lc: 9, model: "70b", bits: 16, attn: "gqa", chip: "h100", tween: null };
    const show = knobs(root, S, 0);
    wire(root, S, {});
    function step(lb) {
      const M = MODELS[S.model], c = CHIPS[S.chip], Bt = 2 ** lb, ctx = 2 ** S.lc;
      const wbytes = M.N * S.bits / 8, kvTok = 2 * M.layers * (S.attn === "gqa" ? M.kv : M.heads) * M.dh * 2, kvb = Bt * ctx * kvTok;
      // enough GPUs that the weights fill at most 60% of their memory; the rest is for the cache
      const gpus = Math.max(1, Math.ceil(wbytes / (0.6 * c.mem))), fits = wbytes + kvb <= 0.95 * c.mem * gpus;
      const tMem = (wbytes + kvb) / (c.bw * gpus), tFl = 2 * M.N * Bt / (c.fl * gpus);
      return { Bt, ctx, wbytes, kvTok, kvb, gpus, fits, tMem, tFl, t: Math.max(tMem, tFl) };
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.85), B = box(0, 10, 0, 6.3, 50, 24, W - 66, H - 64);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 1, 2, 3, 4, 5, 6], fx: x => String(2 ** x), fy: y => `1e${y}`, xl: "batch size (sequences decoded together)", yl: "tokens per second", grid: true });
      const pts = [], per = [], oom = [], oomPer = [];
      for (let lb = 0; lb <= 10.001; lb += 0.05) { const s = step(lb); (s.fits ? pts : oom).push([lb, Math.log10(s.Bt / s.t)]); (s.fits ? per : oomPer).push([lb, Math.log10(1 / s.t)]); }
      if (pts.length && oom.length) { oom.unshift(pts[pts.length - 1]); oomPer.unshift(per[per.length - 1]); }
      if (oom.length) { k.fillStyle = alpha(C.bad, 0.07); k.fillRect(B.X(oom[0][0]), B.top, B.left + B.width - B.X(oom[0][0]), B.height); label(k, "cache doesn't fit", B.left + B.width - 6, B.top + B.height - 8, { align: "right", size: 11, color: C.bad }); }
      path(k, B, pts, C.accent, 2.6); path(k, B, oom, alpha(C.muted, 0.6), 1.6);
      path(k, B, per, C.data, 2, [6, 4]); path(k, B, oomPer, alpha(C.muted, 0.6), 1.4, [6, 4]);
      const s = step(S.lb);
      dot(k, B.X(S.lb), B.Y(Math.log10(s.Bt / s.t)), 6, C.panel, C.accent, 3);
      dot(k, B.X(S.lb), B.Y(Math.log10(1 / s.t)), 4, C.data, null);
      legend(k, [["whole batch", C.accent], ["each user", C.data, [6, 4]]], B.left + 6, 10);
      const bound = s.tMem >= s.tFl ? "memory-bandwidth bound" : "compute bound";
      const gb = x => `${fmt(x / 1e9, x < 1e10 ? 2 : 0)} GB`;
      out.innerHTML = `${MODELS[S.model].name} model, ${S.bits}-bit weights (<b>${gb(s.wbytes)}</b>) · KV cache <b>${fmt(s.kvTok / 1024, 0)} KiB</b>/token × ${s.ctx.toLocaleString()} tokens × ${s.Bt} = <b>${gb(s.kvb)}</b> · ${s.gpus} GPU${s.gpus > 1 ? "s" : ""}${s.fits ? "" : ` · <b>the cache does not fit in their ${s.gpus * 80} GB</b>`} · one step <b>${fmt(s.t * 1000, 2)} ms</b> (reading memory ${fmt(s.tMem * 1000, 2)} ms, arithmetic ${fmt(s.tFl * 1000, 2)} ms): <b>${bound}</b> · <b>${fmt(s.Bt / s.t, 0)}</b> tokens/s in total, <b>${fmt(1 / s.t, 1)}</b> per user`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Efficiency · FlashAttention's online softmax, one block at a time ----------
  L.register("online-softmax", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const SC = [0.4, -0.6, 1.1, 0.2, 2.3, -1.0, 0.9, 3.1, 0.0, 1.6, -0.3, 2.0];
    const V = [1.0, -0.5, 0.3, 2.0, -1.2, 0.8, 1.5, -0.7, 0.4, 1.1, -2.0, 0.6];
    const S = { blk: 3, done: 3, show: 3, tween: null };
    const n = SC.length;
    const exactZ = SC.reduce((s, v) => s + Math.exp(v), 0), exact = SC.reduce((s, v, j) => s + Math.exp(v) * V[j], 0) / exactZ;
    wire(root, S, { next: () => { if (S.done < n) { S.done = Math.min(n, S.done + S.blk); tweenTo(S, { show: S.done }, 600); } }, reset: () => { S.done = 0; S.show = 0; } }, () => { S.done = 0; S.show = 0; });
    function state(upto) {
      let m = -Infinity, l = 0, a = 0;
      for (let j = 0; j < upto; j++) { const m2 = Math.max(m, SC[j]); l = l * Math.exp(m - m2) + Math.exp(SC[j] - m2); a = a * Math.exp(m - m2) + Math.exp(SC[j] - m2) * V[j]; m = m2; }
      return { m, l, a };
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.85), B = box(0, n, -1.4, 3.6, 40, 26, W - 56, H - 70);
      axes(k, B, { ys: [-1, 0, 1, 2, 3], yl: "score sⱼ" });
      const st = state(S.done), mShown = S.done ? st.m : null;
      for (let j = 0; j < n; j++) {
        const done = j < S.done, inBlk = j >= S.done - S.blk && j < S.done && S.done > 0;
        k.fillStyle = done ? (inBlk ? alpha(C.accent, 0.85) : alpha(C.accent, 0.45)) : alpha(C.muted, 0.25);
        const y0 = B.Y(0), y1 = B.Y(SC[j]); k.fillRect(B.X(j + 0.18), Math.min(y0, y1), B.X(j + 0.82) - B.X(j + 0.18), Math.abs(y1 - y0));
        if (done) { const w = Math.exp(SC[j] - st.m); k.fillStyle = alpha(C.data, 0.85); k.fillRect(B.X(j + 0.3), B.top + B.height + 20, (B.X(j + 0.7) - B.X(j + 0.3)), -w * 14 - 1); }
        label(k, `v=${fmt(V[j], 1)}`, B.X(j + 0.5), B.top + B.height + 34, { align: "center", size: 9 });
        if (j % S.blk === 0 && j) { k.strokeStyle = alpha(C.line, 0.9); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(j), B.top); k.lineTo(B.X(j), B.top + B.height + 22); k.stroke(); k.setLineDash([]); }
      }
      if (mShown != null) { k.strokeStyle = C.bad; k.lineWidth = 2; k.setLineDash([6, 4]); k.beginPath(); k.moveTo(B.left, B.Y(mShown)); k.lineTo(B.left + B.width, B.Y(mShown)); k.stroke(); k.setLineDash([]); label(k, `running max m = ${fmt(mShown, 2)}`, B.left + 6, B.Y(mShown) - 6, { size: 11, color: C.bad }); }
      label(k, "blue: e^(sⱼ − m), rescaled whenever m rises", B.left + B.width, 12, { align: "right", size: 11, color: C.data });
      out.innerHTML = S.done === 0
        ? `No keys yet: m = −∞, ℓ = 0, a = 0. Press <i>next block</i>. Exact attention output (all 12 at once): <b>${fmt(exact, 6)}</b>`
        : `after ${S.done} of ${n} keys: m = <b>${fmt(st.m, 2)}</b>, ℓ = <b>${fmt(st.l, 4)}</b>, a = <b>${fmt(st.a, 4)}</b>, a/ℓ = <b>${fmt(st.a / st.l, 6)}</b> · exact over all keys: <b>${fmt(exact, 6)}</b>${S.done === n ? " · identical, with only one block in memory at a time" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, () => {}); draw(); } };
  });

  // ---------- Efficiency · LoRA's rank against Eckart-Young ----------
  // The code's task needs a rank-4 change Delta to a 256 x 256 weight; squared singular values below.
  L.register("lora-rank", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const SV2 = [79.80, 70.80, 53.01, 38.69], MEAS = { 0: 0.952, 1: 0.643, 2: 0.364, 4: 4.15e-5, 8: 1.37e-4 }, D = 256;
    const S = { r: 1, tween: null };
    const show = knobsInt(root, S, 0, ["r"]);
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.38, narrow: 1.0 }), { k } = P, r = Math.round(S.r);
      const A = boxIn(P.a, 0, 8, 0, 100, 40, 24, 8, 36);
      axes(k, A, { xs: [], ys: [0, 20, 40, 60, 80], yl: "σᵢ² of the change Δ" });
      for (let i = 0; i < 8; i++) { const v = SV2[i] || 0; bar(k, A, i + 0.15, i + 0.85, Math.max(v, 0.6), i < r ? alpha(C.accent, 0.85) : alpha(C.bad, v ? 0.55 : 0.15)); label(k, `σ${i + 1}`, A.X(i + 0.5), A.top + A.height + 15, { align: "center", size: 11 }); }
      label(k, "kept by rank r", A.left + 6, P.a.y + 8, { size: 11, color: C.accent, base: "middle" });
      label(k, "lost", A.left + 130, P.a.y + 8, { size: 11, color: C.bad, base: "middle" });
      const Bb = boxIn(P.b, 0, 8, 0, 1.12, 40, 24, 10, 36);
      axes(k, Bb, { xs: [0, 1, 2, 3, 4, 5, 6, 7, 8], ys: [0, 0.25, 0.5, 0.75, 1], fy: v => v.toFixed(2), xl: "LoRA rank r", yl: "test error" });
      const pred = q => SV2.slice(q).reduce((s, v) => s + v, 0) / D;
      path(k, Bb, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => [q, pred(q)]), C.data, 2.4);
      for (const [q, v] of Object.entries(MEAS)) dot(k, Bb.X(+q), Bb.Y(v), 4.5, C.panel, C.ink, 2);
      dot(k, Bb.X(r), Bb.Y(pred(r)), 6, C.accent, null);
      legend(k, [["Eckart–Young prediction", C.data]], Bb.left + 6, P.b.y + 8);
      out.innerHTML = `rank <b>${r}</b>: trains r(d + k) = <b>${(r * 512).toLocaleString()}</b> numbers instead of 65,536 · predicted test error Σ(lost σᵢ²)/256 = <b>${fmt(pred(r), 3)}</b>${MEAS[r] != null ? ` · measured in the code <b>${MEAS[r] < 0.01 ? MEAS[r].toExponential(2) : fmt(MEAS[r], 3)}</b>` : ""} (open circles: measured)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Efficiency · speculative decoding: tokens per pass and real speed-up ----------
  L.register("spec-decode", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.8268, g: 4, c: 0.05, tween: null };
    const show = knobsInt(root, S, 3, ["g"]);
    const tok = (a, g) => (1 - a ** (g + 1)) / (1 - a), speed = (a, g, c) => tok(a, g) / (1 + g * c);
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.8), B = box(0, 12, 0, 6, 40, 26, W - 56, H - 60), g = Math.round(S.g);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10, 12], ys: [0, 1, 2, 3, 4, 5, 6], xl: "drafted tokens γ", grid: true });
      for (let q = 0; q <= 12; q++) { bar(k, B, q - 0.32, q + 0.32, tok(S.a, q), q === g ? alpha(C.accent, 0.85) : alpha(C.accent, 0.3)); }
      path(k, B, [...Array(13).keys()].map(q => [q, speed(S.a, q, S.c)]), C.good, 2.6);
      [...Array(13).keys()].forEach(q => dot(k, B.X(q), B.Y(speed(S.a, q, S.c)), 3, C.good, null));
      let best = 0; for (let q = 1; q <= 12; q++) if (speed(S.a, q, S.c) > speed(S.a, best, S.c)) best = q;
      dot(k, B.X(best), B.Y(speed(S.a, best, S.c)), 6, null, C.good, 2.5);
      legend(k, [["tokens per pass", alpha(C.accent, 0.8)], ["net speed-up", C.good]], B.left + 6, 10);
      out.innerHTML = `acceptance a = Σ min(p, q) = <b>${fmt(S.a, 3)}</b> · γ = <b>${g}</b>: <b>${fmt(tok(S.a, g), 2)}</b> tokens per pass, (1 − a^(γ+1))/(1 − a) · draft costs <b>${fmt(S.c * 100, 0)}%</b> of a big pass, so speed-up <b>${fmt(speed(S.a, g, S.c), 2)}×</b> · best γ here <b>${best}</b> (${fmt(speed(S.a, best, S.c), 2)}×) · the output is still distributed exactly as the big model's`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- In-context learning · a layer of linear attention is a step of gradient descent ----------
  // 1-D regression in the prompt: y = w* x + noise. Layer t computes w_t = w_{t-1} + (eta/n) sum (y_i - w_{t-1} x_i) x_i.
  L.register("icl-gd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: 1, layers: 1, n: 6, tween: null };
    const show = knobsInt(root, S, 2, ["layers", "n"]);
    let R = rng(21), WSTAR = 1.4, XS = [], YS = [];
    const g = () => { const u = Math.max(1e-9, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const add = () => { const x = -1 + 2 * R(); XS.push(x); YS.push(WSTAR * x + 0.25 * g()); };
    const reset = () => { R = rng(21 + Math.floor(Math.random() * 1000)); WSTAR = -1.8 + 3.6 * R(); XS = []; YS = []; for (let i = 0; i < 24; i++) add(); };
    wire(root, S, { task: reset });
    for (let i = 0; i < 24; i++) add();
    const xq = 0.8;
    function draw() {
      const n = Math.round(S.n), T = Math.round(S.layers), xs = XS.slice(0, n), ys = YS.slice(0, n);
      const sxx = xs.reduce((s, x) => s + x * x, 0), sxy = xs.reduce((s, x, i) => s + x * ys[i], 0), wls = sxy / sxx;
      const ws = [0]; for (let t = 0; t < T; t++) { const w = ws[ws.length - 1]; ws.push(w + S.eta / n * xs.reduce((s, x, i) => s + (ys[i] - w * x) * x, 0)); }
      const { k, W, H } = shape(cv, 0.42, 0.85), B = box(-1.1, 1.1, -3, 3, 40, 24, W - 56, H - 60);
      axes(k, B, { xs: [-1, -0.5, 0, 0.5, 1], ys: [-3, -2, -1, 0, 1, 2, 3], xl: "x", yl: "y" });
      curve(k, B, x => wls * x, -1.1, 1.1, alpha(C.muted, 0.9), 1.8, { dash: [5, 4] });
      ws.slice(1).forEach((w, t) => curve(k, B, x => w * x, -1.1, 1.1, alpha(C.accent, 0.25 + 0.75 * (t + 1) / T), t === T - 1 ? 2.8 : 1.4));
      xs.forEach((x, i) => dot(k, B.X(x), B.Y(ys[i]), 4, alpha(C.data, 0.85), null));
      const wT = ws[T];
      k.strokeStyle = alpha(C.bad, 0.8); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(xq), B.top); k.lineTo(B.X(xq), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(xq), B.Y(wT * xq), 6, C.panel, C.bad, 3);
      legend(k, [[`after ${T} layer${T > 1 ? "s" : ""}`, C.accent], ["least squares", alpha(C.muted, 0.9), [5, 4]]], B.left + 6, 10);
      out.innerHTML = `${n} examples in the prompt · query x = 0.8: ${T > 1 ? `the ${T} attention layers predict` : "the attention layer predicts"} <b>${fmt(wT * xq, 3)}</b> (slope w = <b>${fmt(wT, 3)}</b>), least squares <b>${fmt(wls * xq, 3)}</b>, true slope ${fmt(WSTAR, 2)} · layer 1 alone is w₁ = (η/n) Σ yᵢxᵢ = ${fmt(ws[1], 3)}${S.eta * sxx / n > 2 ? " · <b>step too large: the layers diverge</b>" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Reasoning · majority vote vs pass@k, simulated with a seeded generator ----------
  L.register("vote-passk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pc: 0.4, wrong: "spread", tween: null };
    const show = knobs(root, S, 2);
    const NS = [1, 3, 5, 7, 9, 11, 15, 21, 31, 41], TRIALS = 2500;
    let key = "", acc = [];
    wire(root, S, {});
    function simulate() {
      const R = rng(5), pc = S.pc, m = 10;
      acc = NS.map(N => {
        let ok = 0;
        for (let t = 0; t < TRIALS; t++) {
          const c = new Array(m + 1).fill(0);
          for (let s = 0; s < N; s++) { const u = R(); if (u < pc) c[0]++; else c[S.wrong === "spread" ? 1 + Math.floor((u - pc) / (1 - pc) * m) % m : 1]++; }
          const top = Math.max(...c), tied = c.filter(v => v === top).length;
          if (c[0] === top && R() < 1 / tied) ok++;
        }
        return ok / TRIALS;
      });
    }
    function draw() {
      const kk = `${S.pc.toFixed(2)}|${S.wrong}`; if (kk !== key) { key = kk; simulate(); }
      const { k, W, H } = shape(cv, 0.42, 0.85), B = box(0, 42, 0, 1, 40, 26, W - 56, H - 60);
      axes(k, B, { xs: [1, 5, 11, 21, 31, 41], ys: [0, 0.25, 0.5, 0.75, 1], fy: v => v.toFixed(2), xl: "samples N (or k)", grid: true });
      curve(k, B, x => 1 - (1 - S.pc) ** x, 1, 41, C.good, 2.2, { dash: [6, 4] });
      path(k, B, NS.map((N, i) => [N, acc[i]]), C.accent, 2.6);
      NS.forEach((N, i) => dot(k, B.X(N), B.Y(acc[i]), 3.5, C.accent, null));
      path(k, B, [[0, S.pc], [42, S.pc]], alpha(C.muted, 0.7), 1.2, [2, 3]);
      legend(k, [["majority vote", C.accent], ["pass@k", C.good, [6, 4]]], B.left + 6, 10);
      const rival = S.wrong === "spread" ? (1 - S.pc) / 10 : 1 - S.pc;
      out.innerHTML = `each chain right with p = <b>${fmt(S.pc, 2)}</b>; most likely wrong answer has probability <b>${fmt(rival, 3)}</b> · vote of 15: <b>${fmt(acc[6], 3)}</b>, of 41: <b>${fmt(acc[9], 3)}</b> (${TRIALS.toLocaleString()} trials each) · voting converges to the right answer iff p > ${fmt(rival, 3)}: <b>${S.pc > rival ? "yes" : "no"}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- GANs · the optimal discriminator, the JSD, and why it stalls ----------
  // p_data = N(0, s^2), p_g = N(mu, s^2). JSD by quadrature; Wasserstein-1 = |mu|.
  L.register("gan-jsd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: 2, s: 0.3, tween: null };
    const show = knobs(root, S, 2);
    function jsd(mu, s) {
      const v = s * s, lo = Math.min(0, mu) - 7 * s, hi = Math.max(0, mu) + 7 * s, n = 800, h = (hi - lo) / n; let t = 0;
      for (let i = 0; i <= n; i++) { const x = lo + i * h, p = npdf(x, 0, v), q = npdf(x, mu, v), m = (p + q) / 2, w = (i === 0 || i === n) ? 0.5 : 1; if (p > 1e-300) t += w * 0.5 * p * Math.log(p / m); if (q > 1e-300) t += w * 0.5 * q * Math.log(q / m); }
      return t * h;
    }
    function draw() {
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.15 }), { k } = P, v = S.s * S.s;
      const A = boxIn(P.a, -3, 5, 0, 1.15, 34, 22, 8, 34), top = Math.min(1.1, 1 / Math.sqrt(2 * Math.PI * v));
      const sc = 1 / Math.max(top, 0.4) * 0.95;
      axes(k, A, { xs: [-2, 0, 2, 4], ys: [0, 0.5, 1], fy: v2 => v2.toFixed(1), xl: "x" });
      curve(k, A, x => npdf(x, 0, v) * sc, -3, 5, C.data, 2.4);
      curve(k, A, x => npdf(x, S.mu, v) * sc, -3, 5, C.accent, 2.4);
      curve(k, A, x => { const p = npdf(x, 0, v), q = npdf(x, S.mu, v); return p + q > 1e-12 ? p / (p + q) : (x < S.mu / 2 ? 1 : 0); }, -3, 5, C.bad, 2, { dash: [6, 4] });
      legend(k, [["p_data", C.data], ["p_g", C.accent], ["D*(x)", C.bad, [6, 4]]], A.left + 4, P.a.y + 8);
      const Bb = boxIn(P.b, 0, 4, 0, 4, 34, 22, 10, 34);
      axes(k, Bb, { xs: [0, 1, 2, 3, 4], ys: [0, 1, 2, 3, 4], xl: "generator mean μ" });
      const pts = []; for (let m = 0; m <= 4.0001; m += 0.05) pts.push([m, jsd(m, S.s)]);
      path(k, Bb, [[0, Math.log(2)], [4, Math.log(2)]], alpha(C.muted, 0.6), 1, [2, 3]);
      label(k, "log 2", Bb.left + Bb.width - 4, Bb.Y(Math.log(2)) - 5, { align: "right", size: 10 });
      path(k, Bb, pts, C.bad, 2.6);
      path(k, Bb, [[0, 0], [4, 4]], C.good, 2.2, [6, 4]);
      const J = jsd(S.mu, S.s), dJ = (jsd(S.mu + 0.01, S.s) - jsd(Math.max(0, S.mu - 0.01), S.s)) / (S.mu + 0.01 - Math.max(0, S.mu - 0.01));
      dot(k, Bb.X(S.mu), Bb.Y(J), 5, C.panel, C.bad, 2.5); dot(k, Bb.X(S.mu), Bb.Y(S.mu), 5, C.panel, C.good, 2.5);
      legend(k, [["JSD", C.bad], ["Wasserstein |μ|", C.good, [6, 4]]], Bb.left + 4, P.b.y + 8);
      out.innerHTML = `μ = <b>${fmt(S.mu, 2)}</b>, spread s = <b>${fmt(S.s, 2)}</b> · JSD <b>${fmt(J, 4)}</b> nats (max log 2 = 0.6931), slope dJSD/dμ <b>${fmt(dJ, 4)}</b> · Wasserstein <b>${fmt(S.mu, 2)}</b>, slope <b>1</b> · V(G, D*) = −log 4 + 2 JSD = <b>${fmt(-Math.log(4) + 2 * J, 4)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- GANs · the minimax loss saturates; the non-saturating one doesn't ----------
  L.register("gan-saturate", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: -3, tween: null };
    const show = knobs(root, S, 2);
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.38, narrow: 1.3 }), { k } = P;
      const A = boxIn(P.a, -7, 4, -5, 7.5, 34, 22, 8, 36);
      axes(k, A, { xs: [-6, -4, -2, 0, 2, 4], ys: [-4, -2, 0, 2, 4, 6], xl: "discriminator logit a on a fake", yl: "", grid: true });
      curve(k, A, a => Math.log(1 - sig(a)), -7, 4, C.bad, 2.4);
      curve(k, A, a => -Math.log(sig(a)), -7, 4, C.good, 2.4);
      dot(k, A.X(S.a), A.Y(Math.log(1 - sig(S.a))), 5, C.panel, C.bad, 2.5); dot(k, A.X(S.a), A.Y(-Math.log(sig(S.a))), 5, C.panel, C.good, 2.5);
      legend(k, [["log(1 − D)", C.bad], ["−log D", C.good]], A.left + 4, P.a.y + 8);
      const Bb = boxIn(P.b, -7, 4, 0, 1.2, 34, 22, 10, 36);
      axes(k, Bb, { xs: [-6, -4, -2, 0, 2, 4], ys: [0, 0.5, 1], fy: v => v.toFixed(1), xl: "logit a", yl: "|gradient| wrt a" });
      curve(k, Bb, a => sig(a), -7, 4, C.bad, 2.4); curve(k, Bb, a => 1 - sig(a), -7, 4, C.good, 2.4);
      dot(k, Bb.X(S.a), Bb.Y(sig(S.a)), 5, C.panel, C.bad, 2.5); dot(k, Bb.X(S.a), Bb.Y(1 - sig(S.a)), 5, C.panel, C.good, 2.5);
      const D = sig(S.a);
      out.innerHTML = `D(G(z)) = σ(a) = <b>${fmt(D, 4)}</b> · gradient of the minimax loss <b>${fmt(D, 4)}</b>, of the non-saturating loss <b>${fmt(1 - D, 4)}</b>: ratio <b>${fmt((1 - D) / D, 1)}×</b> · both push D(G(z)) up, and they agree only at D = ½`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- GANs · gradient descent on a game can circle and diverge ----------
  // V(x, y) = x y; x minimises, y maximises; equilibrium at the origin.
  L.register("gda-spiral", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: 0.2, method: "sim", tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, {});
    function run(steps) {
      let x = 1, y = 0.3; const pts = [[x, y]];
      for (let t = 0; t < steps; t++) {
        if (S.method === "sim") { [x, y] = [x - S.eta * y, y + S.eta * x]; }
        else if (S.method === "alt") { x = x - S.eta * y; y = y + S.eta * x; }
        else { const xh = x - S.eta * y, yh = y + S.eta * x; [x, y] = [x - S.eta * yh, y + S.eta * xh]; }
        pts.push([x, y]); if (Math.abs(x) > 1e6) break;
      }
      return pts;
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.0), side = Math.min(W - 60, H - 50), B = box(-2.6, 2.6, -2.6, 2.6, (W - side) / 2 + 10, 14, side, side);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [-2, -1, 0, 1, 2], xl: "x (generator)", yl: "y (discriminator)" });
      const pts = run(150);
      path(k, B, pts, alpha(C.accent, 0.85), 1.8);
      dot(k, B.X(1), B.Y(0.3), 4, C.ink, null); dot(k, B.X(0), B.Y(0), 5, null, C.good, 2.5);
      const [xe, ye] = pts[pts.length - 1], r0 = Math.hypot(1, 0.3), r = Math.hypot(xe, ye);
      dot(k, B.X(clamp(xe, -2.6, 2.6)), B.Y(clamp(ye, -2.6, 2.6)), 5, C.accent, null);
      const name = { sim: "simultaneous steps", alt: "alternating steps", extra: "extra-gradient" }[S.method];
      out.innerHTML = `${name}, η = <b>${fmt(S.eta, 2)}</b> · distance from the equilibrium: start <b>${fmt(r0, 3)}</b>, after 150 steps <b>${r > 1e4 ? r.toExponential(1) : fmt(r, 3)}</b>${S.method === "sim" ? ` · predicted (1 + η²)^75 × start = ${fmt(r0 * (1 + S.eta ** 2) ** 75, 3)}` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
