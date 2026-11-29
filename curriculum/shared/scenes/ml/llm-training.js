// Live figures for the "LLM training lifecycle" stream (ml/llm/training/*). Each figure recomputes the
// numbers its chapter's code/*.py prints, so the two agree.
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

  // ---- pretraining data ----
  // The banding S-curve: probability that two documents with Jaccard similarity J share a whole band.
  L.register("lsh-curve", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { b: 14, r: 8, bFmt: v => String(Math.round(v)), rFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["b", "r"]);
    wire(root, S);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95), narrow = W < 560, b = Math.round(S.b), r = Math.round(S.r);
      const B = box(0, 1, 0, 1, 46, 30, W - 62, H - 80);
      axes(k, B, { xs: [0, 0.2, 0.4, 0.6, 0.8, 1], ys: [0, 0.25, 0.5, 0.75, 1], fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, narrow ? "Jaccard similarity" : "Jaccard similarity of the two documents' shingle sets", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      label(k, narrow ? "chance of being flagged" : "chance the pair is flagged as near-duplicate", 4, 14, { size: 11 });
      const f = J => 1 - Math.pow(1 - Math.pow(J, r), b);
      curve(k, B, J => J, 0, 1, alpha(C.muted, 0.6), 1.2, { dash: [3, 3] });
      curve(k, B, f, 0, 1, C.data, 3, { n: 300 });
      const t = Math.pow(1 / b, 1 / r);
      k.strokeStyle = alpha(C.accent, 0.8); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.X(t), B.top); k.lineTo(B.X(t), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, `threshold ≈ ${fmt(t, 2)}`, B.X(t) + 6, B.top + 14, { size: 11, color: C.accent });
      out.innerHTML = `${b} bands of ${r} hashes = ${b * r} MinHash values per document · two documents become candidates if every hash in at least one band agrees: probability 1 − (1 − J<sup>${r}</sup>)<sup>${b}</sup> · flagged at J = 0.5: <b>${fmt(100 * f(0.5), 1)}%</b>, at 0.7: <b>${fmt(100 * f(0.7), 1)}%</b>, at 0.9: <b>${fmt(100 * f(0.9), 1)}%</b> · steepest near (1/b)<sup>1/r</sup> = ${fmt(t, 3)}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // MinHash signatures of two documents, one an edited copy of the other, compared band by band.
  L.register("dedup-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { e: 0.05, b: 14, r: 8, seed: 1, eFmt: v => `${Math.round(100 * v)}%`, bFmt: v => String(Math.round(v)), rFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["e", "b", "r"]);
    const mix = (x, s) => { x = Math.imul(x ^ s, 0x9E3779B1); x ^= x >>> 15; x = Math.imul(x, 0x85EBCA77); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE3D); x ^= x >>> 16; return x >>> 0; };
    let docA, docB, setA, setB, J, sigA, sigB;
    const shingle = d => { const s = new Set(); for (let i = 0; i + 5 <= d.length; i++) { let h = 2166136261; for (let j = 0; j < 5; j++) h = mix(h ^ d[i + j], 17 + j); s.add(h); } return s; };
    function rebuild() {
      const r = L.rng(S.seed * 101); docA = Array.from({ length: 400 }, () => Math.floor(r() * 5000));
      docB = docA.slice(); const n = Math.round(S.e * docB.length);
      const idx = [...docB.keys()].sort(() => r() - 0.5).slice(0, n); for (const i of idx) docB[i] = Math.floor(r() * 5000);
      setA = shingle(docA); setB = shingle(docB);
      let inter = 0; for (const x of setA) if (setB.has(x)) inter++; J = inter / (setA.size + setB.size - inter);
      sign();
    }
    function sign() {
      const k = Math.round(S.b) * Math.round(S.r);
      const sg = set => { const out = new Uint32Array(k).fill(0xFFFFFFFF); for (const x of set) for (let i = 0; i < k; i++) { const h = mix(x, 0x51ED27 + 7919 * i); if (h < out[i]) out[i] = h; } return out; };
      sigA = sg(setA); sigB = sg(setB);
    }
    rebuild();
    wire(root, S, { restart: () => { S.seed++; rebuild(); } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", () => { if (el.dataset.k === "e") rebuild(); else sign(); }));
    function draw() {
      const P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.25, gap: 30 }), k = P.k, b = Math.round(S.b), r = Math.round(S.r);
      if (sigA.length !== b * r) sign();
      const A = boxIn(P.a, 0, r, 0, b, 30, 26, 8, 30);
      label(k, P.narrow ? "signatures, band by band" : "MinHash signatures compared: one row per band", P.a.x, P.a.y + 12, { size: 11 });
      const cw = A.width / r, ch = A.height / b; let bandsHit = 0, agree = 0;
      for (let i = 0; i < b; i++) {
        let all = true;
        for (let j = 0; j < r; j++) { const same = sigA[i * r + j] === sigB[i * r + j]; agree += same; all = all && same; k.fillStyle = same ? alpha(C.good, 0.75) : alpha(C.bad, 0.35); k.fillRect(A.left + j * cw + 1, A.top + i * ch + 1, cw - 2, ch - 2); }
        if (all) { bandsHit++; k.strokeStyle = C.accent; k.lineWidth = 2.5; k.strokeRect(A.left - 1, A.top + i * ch, A.width + 2, ch); }
        label(k, String(i + 1), A.left - 6, A.top + (i + 0.5) * ch, { align: "right", base: "middle", size: 10, color: C.muted });
      }
      const R = boxIn(P.b, 0, 1, 0, 1, 40, 26, 12, 40);
      axes(k, R, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fy: v => `${Math.round(100 * v)}%`, grid: true });
      label(k, P.narrow ? "chance flagged, by Jaccard" : "chance of being flagged, by Jaccard", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "Jaccard similarity", R.left + R.width / 2, R.top + R.height + 32, { align: "center", size: 11 });
      const f = x => 1 - Math.pow(1 - Math.pow(x, r), b);
      curve(k, R, f, 0, 1, C.data, 2.5, { n: 200 });
      dot(k, R.X(J), R.Y(f(J)), 5, C.accent);
      const est = agree / (b * r);
      out.innerHTML = `${Math.round(100 * S.e)}% of 400 words replaced · true Jaccard of the 5-word shingle sets <b>${fmt(J, 3)}</b> · MinHash estimate ${agree}/${b * r} = <b>${fmt(est, 3)}</b> (standard error ${fmt(Math.sqrt(J * (1 - J) / (b * r)), 3)}) · bands where every hash agrees: <b>${bandsHit}</b> of ${b}, so the pair is ${bandsHit ? "<b>flagged</b> as a near-duplicate" : "not flagged"} (chance ${fmt(100 * f(J), 1)}%)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---- the pretraining recipe ----
  // Steps against examples: S = S_min (1 + B_noise / B), E = E_min (1 + B / B_noise).
  L.register("batch-tradeoff", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lb: 6, ln: 8, lbFmt: v => Math.round(2 ** v).toLocaleString(), lnFmt: v => Math.round(2 ** v).toLocaleString() };
    const show = ints(root, S, ["lb", "ln"], 1);
    wire(root, S);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.0), narrow = W < 560, Bn = 2 ** S.ln, Bt = 2 ** S.lb;
      const B = box(0, 3, 0, 3, 50, 34, W - 66, H - 84);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 1, 2, 3], fx: v => `${10 ** v}×`, fy: v => `${10 ** v}×`, grid: true });
      label(k, narrow ? "examples ÷ E_min (log)" : "examples processed, as a multiple of the minimum (log scale)", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      label(k, narrow ? "steps ÷ S_min (log)" : "optimisation steps, as a multiple of the minimum (log scale)", 4, 14, { size: 11 });
      const pts = []; for (let i = -40; i <= 40; i++) { const r = 10 ** (i / 10); pts.push([Math.log10(1 + r), Math.log10(1 + 1 / r)]); }
      path(k, B, pts, C.data, 2.5);
      const r = Bt / Bn, x = Math.log10(1 + r), y = Math.log10(1 + 1 / r);
      dot(k, B.X(x), B.Y(y), 6, C.accent);
      dot(k, B.X(Math.log10(2)), B.Y(Math.log10(2)), 4, C.good);
      label(k, "B = B_noise", B.X(Math.log10(2)) + 8, B.Y(Math.log10(2)) - 8, { size: 11, color: C.good });
      out.innerHTML = `noise scale B<sub>noise</sub> = ${Math.round(Bn).toLocaleString()} · batch ${Math.round(Bt).toLocaleString()} (B/B<sub>noise</sub> = ${fmt(r, r < 0.1 ? 3 : 2)}): <b>${fmt(1 + 1 / r, 1 + 1 / r < 10 ? 2 : 0)}×</b> the minimum number of steps and <b>${fmt(1 + r, 1 + r < 10 ? 2 : 0)}×</b> the minimum number of examples · below B<sub>noise</sub>, doubling the batch nearly halves the steps for free; above it, doubling the batch nearly doubles the data for the same steps`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // SGD on a noisy quadratic under different learning-rate schedules, with an early stop.
  L.register("schedule-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sched: "wsd", frac: 0.2, stop: 1, fracFmt: v => `${Math.round(100 * v)}%`, stopFmt: v => `${Math.round(100 * v)}%` };
    const show = ints(root, S, ["frac", "stop"], 2);
    const T = 3000, WARM = 100, PEAK = 0.5, D = 20, H = Array.from({ length: D }, (_, i) => 0.05 + 0.95 * i / (D - 1));
    function lr(name, t, TT, frac) {
      const base = PEAK * Math.min(1, (t + 1) / WARM);
      if (name === "const") return base;
      if (name === "cos") return base * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, t / TT)));
      if (name === "cos10") return base * (0.1 + 0.9 * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, t / TT))));
      if (t < (1 - frac) * TT) return base;
      const x = (t - (1 - frac) * TT) / (frac * TT);
      return base * (name === "wsd" ? 1 - x : 1 - Math.sqrt(x));
    }
    const memo = {};
    function sim(name, frac, TT) {
      const key = `${name}|${frac.toFixed(2)}|${TT}`; if (memo[key]) return memo[key];
      const SEEDS = 8, curve = new Float64Array(TT);
      for (let sd = 0; sd < SEEDS; sd++) {
        const r = L.rng(17 + sd), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
        const w = new Float64Array(D).fill(3);
        for (let t = 0; t < TT; t++) {
          const e = lr(name, t, TT, frac); let loss = 0;
          for (let i = 0; i < D; i++) { w[i] -= e * (H[i] * w[i] + 0.5 * g() * Math.sqrt(H[i])); loss += 0.5 * H[i] * w[i] * w[i]; }
          curve[t] += loss / SEEDS;
        }
      }
      return (memo[key] = curve);
    }
    wire(root, S);
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2, gap: 34 }), k = P.k;
      const TT = Math.max(300, Math.round(S.stop * T / 100) * 100), names = { const: "constant", cos: "cosine to zero", cos10: "cosine to 10%", wsd: "WSD, linear decay", wsdsq: "WSD, 1 − √ decay" };
      const A = boxIn(P.a, 0, T, 0, PEAK * 1.1, 44, 30, 12, 40);
      axes(k, A, { xs: [0, 1000, 2000, 3000], ys: [0, 0.25, 0.5], grid: true });
      label(k, "learning rate", P.a.x, P.a.y + 12, { size: 11 });
      label(k, "step", A.left + A.width / 2, A.top + A.height + 32, { align: "center", size: 11 });
      const cpts = []; for (let t = 0; t < TT; t += 5) cpts.push([t, lr(S.sched, t, TT, S.frac)]);
      if (S.sched === "cos" || S.sched === "cos10") { const ref = []; for (let t = 0; t < T; t += 5) ref.push([t, lr(S.sched, t, T, S.frac)]); if (TT < T) path(k, A, ref, alpha(C.muted, 0.6), 1.5, [4, 4]); }
      path(k, A, cpts, C.accent, 2.5);
      const R = boxIn(P.b, 0, T, -2.5, 1.5, 44, 30, 12, 40);
      axes(k, R, { xs: [0, 1000, 2000, 3000], ys: [-2, -1, 0, 1], fy: v => String(10 ** v), grid: true });
      label(k, P.narrow ? "loss (log), 8 runs averaged" : "loss (log scale), averaged over 8 runs", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "step", R.left + R.width / 2, R.top + R.height + 32, { align: "center", size: 11 });
      const cs = sim("cos", 0, T), cur = sim(S.sched, S.frac, TT);
      path(k, R, Array.from({ length: T / 10 }, (_, i) => [i * 10, Math.log10(cs[i * 10])]), alpha(C.muted, 0.7), 1.5, [4, 4]);
      path(k, R, Array.from({ length: TT / 10 }, (_, i) => [i * 10, Math.log10(cur[i * 10])]), C.data, 2.5);
      const fin = cur[TT - 1];
      out.innerHTML = `${names[S.sched]}${S.sched.startsWith("wsd") ? `, decaying over the last ${Math.round(100 * S.frac)}%` : ""} · run length ${TT.toLocaleString()} of 3,000 steps · final loss <b>${fmt(fin, 4)}</b> · dashed: a full-length cosine-to-zero run ends at ${fmt(cs[T - 1], 4)} · a run stopped early only does well if its learning rate has decayed by the stopping point`;
    }
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", draw));
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---- mid-training: rotary positions and context extension ----
  // Per-pair frequencies of RoPE (d = 128) and their rescaling by PI, NTK-aware scaling and YaRN.
  const RD = 128, LTR = 4096;
  function ropeThetas(base, meth, sc) {
    const out = [];
    for (let i = 0; i < RD / 2; i++) {
      const th = base ** (-2 * i / RD);
      let t2 = th;
      if (meth === "pi") t2 = th / sc;
      else if (meth === "ntk") t2 = (base * sc ** (RD / (RD - 2))) ** (-2 * i / RD);
      else if (meth === "yarn") { const turns = LTR * th / (2 * Math.PI), g = clamp((turns - 1) / 31, 0, 1); t2 = (1 - g) * th / sc + g * th; }
      out.push([th, t2]);
    }
    return out;
  }
  const METH = { none: "no change", pi: "position interpolation", ntk: "NTK-aware scaling", yarn: "YaRN" };

  // Six rotary "clocks" at a chosen position: the shaded arc is the range of angles seen in training.
  L.register("rope-clocks", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pos: 0.5, meth: "none", posFmt: v => `${Math.round(v * LTR).toLocaleString()} (${fmt(v, 2)}×)` };
    const show = ints(root, S, ["pos"], 2);
    wire(root, S);
    const PICK = [0, 24, 36, 44, 52, 63], SC = 4;
    function draw() {
      const { k, W, H } = shape(cv, 0.25, 0.9), narrow = W < 560, cols = narrow ? 3 : 6, rows = narrow ? 2 : 1;
      const th = ropeThetas(10000, S.meth, SC), m = S.pos * LTR, cw = W / cols, ch = (H - 10) / rows, R = Math.min(cw, ch) * 0.3;
      let bad = 0;
      th.forEach(([t, t2]) => { const seen = LTR * t; if (seen < 2 * Math.PI && ((m * t2) % (2 * Math.PI)) > seen) bad++; });
      PICK.forEach((i, j) => {
        const [t, t2] = th[i], cx = cw * (j % cols + 0.5), cy = ch * (Math.floor(j / cols)) + ch * 0.4;
        const seen = Math.min(2 * Math.PI, LTR * t), a = (m * t2) % (2 * Math.PI), ood = seen < 2 * Math.PI && a > seen;
        k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.strokeStyle = C.line; k.lineWidth = 1.5; k.stroke();
        k.beginPath(); k.moveTo(cx, cy); k.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + seen); k.closePath(); k.fillStyle = alpha(C.good, 0.18); k.fill();
        k.strokeStyle = ood ? C.bad : C.ink; k.lineWidth = ood ? 3.5 : 2.5; k.beginPath(); k.moveTo(cx, cy);
        k.lineTo(cx + R * 0.92 * Math.cos(-Math.PI / 2 + a), cy + R * 0.92 * Math.sin(-Math.PI / 2 + a)); k.stroke();
        dot(k, cx, cy, 3, C.ink);
        const lam = 2 * Math.PI / t;
        label(k, `pair ${i}`, cx, cy + R + 16, { align: "center", size: 11, color: C.ink });
        label(k, `λ = ${lam < 100 ? fmt(lam, 1) : Math.round(lam).toLocaleString()}`, cx, cy + R + 30, { align: "center", size: 10 });
      });
      out.innerHTML = `${METH[S.meth]}${S.meth === "none" ? "" : `, scaled for 4× the trained length`} · position ${Math.round(m).toLocaleString()} · <b>${bad}</b> of 64 pairs point at an angle never seen in training (red hands) · the fastest pair turns ${fmt(th[0][1] / th[0][0], 2)}× as far per token as in training${S.meth === "pi" ? ", so neighbouring tokens are harder to tell apart" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // Per-pair scale factors of PI, NTK and YaRN, and the angles reached at the new length against those seen in training.
  L.register("rope-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: 3, meth: "yarn", base: 10000, lsFmt: v => `${fmt(2 ** v, 2 ** v < 10 ? 1 : 0)}×` };
    const show = ints(root, S, ["ls"], 2);
    wire(root, S);
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.25, gap: 34 }), k = P.k, sc = 2 ** S.ls;
      const A = boxIn(P.a, 0, 63, 0, 5.2, 40, 30, 12, 40);
      axes(k, A, { xs: [0, 16, 32, 48, 63], ys: [0, 1, 2, 3, 4, 5], fy: v => `${2 ** v}×`, grid: true });
      label(k, P.narrow ? "θ ÷ θ′ per pair (log)" : "how much each pair is slowed, θ ÷ θ′ (log scale)", P.a.x, P.a.y + 12, { size: 11 });
      label(k, "pair index: fast → slow", A.left + A.width / 2, A.top + A.height + 32, { align: "center", size: 11 });
      const all = ["pi", "ntk", "yarn"], cols = { pi: C.class1, ntk: C.data, yarn: C.accent };
      for (const mm of all) {
        const th = ropeThetas(S.base, mm, sc);
        path(k, A, th.map(([t, t2], i) => [i, Math.log2(t / t2)]), mm === S.meth ? cols[mm] : alpha(cols[mm], 0.35), mm === S.meth ? 3 : 1.5);
      }
      const thb = ropeThetas(S.base, "none", 1), iL = thb.findIndex(([t]) => LTR * t < 2 * Math.PI);
      if (iL >= 0) { k.strokeStyle = alpha(C.muted, 0.7); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(iL), A.top); k.lineTo(A.X(iL), A.top + A.height); k.stroke(); k.setLineDash([]);
        label(k, "< 1 turn in training →", A.X(iL) + 4, A.top + 12, { size: 10 }); }
      legend(k, [["PI", C.class1], ["NTK", C.data], ["YaRN", C.accent]], A.left + 6, A.top + A.height - 12);
      const B = boxIn(P.b, 0, 63, 0, 1.25, 40, 30, 12, 40);
      axes(k, B, { xs: [0, 16, 32, 48, 63], ys: [0, 0.5, 1], fy: v => v === 1 ? "≥1" : String(v), grid: true });
      label(k, P.narrow ? "turns: seen vs reached" : "turns seen in training (bars) and reached at the new length (dots)", P.b.x, P.b.y + 12, { size: 11 });
      label(k, "pair index: fast → slow", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      const th = ropeThetas(S.base, S.meth, sc), bw = B.width / 64 * 0.7;
      let bad = 0, worst = 1;
      th.forEach(([t, t2], i) => {
        const seen = Math.min(1, LTR * t / (2 * Math.PI)), reach = Math.min(1, sc * LTR * t2 / (2 * Math.PI)), ood = seen < 1 && reach > seen * 1.001;
        if (ood) { bad++; worst = Math.max(worst, sc * t2 / t); }
        k.fillStyle = alpha(C.good, 0.35); k.fillRect(B.X(i) - bw / 2, B.Y(seen), bw, B.Y(0) - B.Y(seen));
        dot(k, B.X(i), B.Y(reach), 2.5, ood ? C.bad : C.ink);
      });
      const fast = th[0][0] / th[0][1];
      out.innerHTML = `${METH[S.meth]}, extending a ${LTR.toLocaleString()}-token model ${fmt(sc, sc < 10 ? 1 : 0)}× to ${(sc * LTR).toLocaleString()} tokens, RoPE base ${S.base.toLocaleString()} · <b>${bad}</b> of 64 pairs reach angles never seen in training${bad ? ` (up to ${fmt(worst, 2)}× the trained range)` : ""} · fastest pair slowed <b>${fmt(fast, 2)}×</b>${fast > 1.5 ? ": nearby tokens become harder to tell apart" : ": local order kept sharp"}${S.meth === "yarn" ? ` · YaRN also scales attention logits by (0.1 ln s + 1)² = ${fmt((0.1 * Math.log(sc) + 1) ** 2, 3)}` : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
