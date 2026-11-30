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
  // ---- supervised fine-tuning: padding against packing ----
  function packScene(root, full) {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "pad", lm: Math.log2(350), sg: 0.9, lb: 3, lmFmt: v => String(Math.round(2 ** v)), sgFmt: v => fmt(v, 2), lbFmt: v => String(2 ** Math.round(v)) };
    const show = full ? ints(root, S, ["lm", "sg", "lb"], 2) : () => {};
    wire(root, S);
    const CTX = 4096, N = 400;
    let cache = "", data = null;
    function build() {
      const key = `${S.lm.toFixed(2)}|${S.sg.toFixed(2)}|${Math.round(S.lb)}|${S.mode}`; if (key === cache) return data; cache = key;
      const r = L.rng(5), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
      const lens = Array.from({ length: N }, () => clamp(Math.round(2 ** S.lm * Math.exp(S.sg * g())), 8, CTX));
      const B = 2 ** Math.round(S.lb), rows = [];
      let real = 0, slots = 0;
      if (S.mode === "pad" || S.mode === "group") {
        const order = S.mode === "group" ? [...lens].sort((a, b) => a - b) : lens;
        for (let i = 0; i + B <= N; i += B) {
          const bt = order.slice(i, i + B), mx = Math.max(...bt);
          for (const l of bt) { rows.push({ segs: [l], width: mx }); real += l; slots += mx; }
        }
        if (S.mode === "group") { const k = Math.floor(rows.length / 2); rows.splice(0, k - 8); }
      } else {
        const sorted = [...lens].sort((a, b) => b - a), fill = [];
        for (const l of sorted) { let j = fill.findIndex(f => f.used + l <= CTX); if (j < 0) { fill.push({ used: 0, segs: [] }); j = fill.length - 1; } fill[j].used += l; fill[j].segs.push(l); }
        for (const f of fill) rows.push({ segs: f.segs, width: CTX });
        real = lens.reduce((a, b) => a + b, 0); slots = fill.length * CTX;
      }
      return (data = { rows, util: real / slots, lens, B });
    }
    function draw() {
      const { k, W, H } = shape(cv, full ? 0.42 : 0.38, full ? 0.95 : 0.85), d = build(), narrow = W < 560;
      const show = Math.min(d.rows.length, 16), top = 26, rh = (H - top - 30) / 16, left = 8, w = W - 16;
      label(k, `first ${show} rows of a 4,096-token context${S.mode === "pack" ? "" : " (padding in grey)"}`, left, 14, { size: 11 });
      const cols = [C.data, C.accent, C.class1, C.good];
      for (let i = 0; i < show; i++) {
        const row = d.rows[i], y = top + i * rh;
        k.fillStyle = alpha(C.muted, 0.08); k.fillRect(left, y, w, rh - 3);
        let x = left;
        row.segs.forEach((l, j) => { const ww = w * l / CTX; k.fillStyle = alpha(cols[j % 4], 0.75); k.fillRect(x, y, Math.max(1, ww - 1), rh - 3); x += ww; });
        if (row.width > row.segs[0] && S.mode !== "pack") { k.fillStyle = alpha(C.muted, 0.35); k.fillRect(x, y, w * (row.width - row.segs[0]) / CTX, rh - 3); }
      }
      const names = { pad: "pad to the longest in each batch", group: "pad, with batches grouped by length", pack: "pack into full rows" };
      const med = [...d.lens].sort((a, b) => a - b)[N >> 1];
      out.innerHTML = `${names[S.mode]}${S.mode === "pack" ? "" : `, batches of ${d.B}`} · ${N} examples, median length ${med} tokens · <b>${fmt(100 * d.util, 1)}%</b> of the computed tokens are real${S.mode === "pack" ? " · a block-diagonal attention mask keeps packed examples from seeing each other" : S.mode === "group" ? " · efficient, but each batch now holds only one length range" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  }
  L.register("pack-rows", root => packScene(root, false));
  L.register("packing-lab", root => packScene(root, true));
  // ---- LoRA: what a rank-r update keeps, and fine-tuning memory ----
  L.register("lora-spectrum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { r: 16, p: 1, rFmt: v => String(Math.round(v)), pFmt: v => fmt(v, 2) };
    const show = ints(root, S, ["r", "p"], 2);
    wire(root, S);
    const N = 128;
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.85), narrow = W < 560, r = Math.round(S.r);
      const sv = Array.from({ length: N }, (_, i) => (i + 1) ** -S.p), tot = sv.reduce((a, v) => a + v * v, 0);
      let kept = 0; for (let i = 0; i < r; i++) kept += sv[i] * sv[i];
      const B = box(0, N, 0, 1.05, 46, 34, W - 62, H - 84);
      axes(k, B, { xs: [0, 32, 64, 96, 128], ys: [0, 0.5, 1], grid: true });
      label(k, narrow ? "singular value σᵢ / σ₁" : "singular values of the full fine-tuning update, σᵢ / σ₁", 4, 14, { size: 11 });
      label(k, "index i", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      const bw = B.width / N;
      sv.forEach((v, i) => { k.fillStyle = i < r ? alpha(C.accent, 0.85) : alpha(C.muted, 0.35); k.fillRect(B.X(i) + 0.5, B.Y(v), Math.max(1, bw - 1), B.Y(0) - B.Y(v)); });
      const dd = 4096, params = r * 2 * dd;
      out.innerHTML = `rank ${r} of ${N} · decay σᵢ ∝ i<sup>−${fmt(S.p, 2)}</sup> · the best rank-${r} update keeps <b>${fmt(100 * kept / tot, 1)}%</b> of the squared Frobenius norm (Eckart–Young) · for a 4,096 × 4,096 matrix LoRA trains ${params.toLocaleString()} numbers, ${fmt(100 * params / (dd * dd), 2)}% of the ${(dd * dd).toLocaleString()} in the matrix`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  L.register("ft-memory", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: Math.log10(8e9), r: 16, meth: "lora", lnFmt: v => { const n = 10 ** v; return n >= 1e9 ? `${fmt(n / 1e9, n < 1e10 ? 1 : 0)}B` : `${Math.round(n / 1e6)}M`; }, rFmt: v => String(Math.round(v)) };
    const show = ints(root, S, ["ln", "r"], 2);
    wire(root, S);
    const GiB = 2 ** 30;
    function parts(meth) {
      const N = 10 ** S.ln, d = Math.cbrt(128 * N / 12), Ly = N / (12 * d * d), lp = Math.round(S.r) * Ly * 23 * d;
      if (meth === "full") return { N, lp: N, items: [["weights (bf16)", 2 * N], ["gradients (bf16)", 2 * N], ["fp32 master weights", 4 * N], ["Adam m and v (fp32)", 8 * N]] };
      const base = meth === "qlora" ? N * 4.127 / 8 : 2 * N;
      return { N, lp, items: [[meth === "qlora" ? "base weights (NF4)" : "base weights (bf16)", base], ["adapter weights and gradients", 4 * lp], ["adapter master weights and Adam", 12 * lp]] };
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.95), narrow = W < 560;
      const all = ["full", "lora", "qlora"].map(m => [m, parts(m)]), tot = all.map(([, p]) => p.items.reduce((a, [, v]) => a + v, 0) / GiB);
      const ymax = Math.max(100, ...tot) * 1.08, lg = v => Math.log10(Math.max(v, 0.5));
      const B = box(-0.5, 2.5, lg(0.5), lg(ymax), 52, 34, W - 70, H - 84);
      axes(k, B, { xs: [], ys: [0, 1, 2, 3, 4].filter(v => v <= lg(ymax)), fy: v => `${10 ** v}`, grid: true });
      label(k, "GiB (log scale), excluding activations", 4, 14, { size: 11 });
      for (const [gpu, gb] of [["24 GB", 24 * 1e9 / GiB], ["48 GB", 48 * 1e9 / GiB], ["80 GB", 80 * 1e9 / GiB]]) {
        if (lg(gb) > lg(ymax)) continue;
        k.strokeStyle = alpha(C.bad, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.left, B.Y(lg(gb))); k.lineTo(B.left + B.width, B.Y(lg(gb))); k.stroke(); k.setLineDash([]);
        label(k, `one ${gpu} GPU`, B.left + B.width - 4, B.Y(lg(gb)) - 4, { align: "right", size: 10, color: C.bad });
      }
      const names = { full: "full", lora: "LoRA", qlora: "QLoRA" }, bw = B.width / 3 * 0.5;
      all.forEach(([m, p], i) => {
        const x = B.X(i), t = tot[i];
        k.fillStyle = m === S.meth ? alpha(C.accent, 0.85) : alpha(C.data, 0.45);
        k.fillRect(x - bw / 2, B.Y(lg(t)), bw, B.Y(lg(0.5)) - B.Y(lg(t)));
        label(k, names[m], x, B.top + B.height + 18, { align: "center", size: 12, color: C.ink });
        label(k, `${t < 10 ? fmt(t, 1) : Math.round(t).toLocaleString()} GiB`, x, B.Y(lg(t)) - 6, { align: "center", size: 11, color: C.ink });
      });
      const p = parts(S.meth), detail = p.items.map(([n, v]) => `${n} ${fmt(v / GiB, v / GiB < 10 ? 1 : 0)}`).join(" + ");
      out.innerHTML = `${S.lnFmt(S.ln)} parameters, ${names[S.meth]}${S.meth === "full" ? "" : `, rank ${Math.round(S.r)} on every linear layer (${fmt(p.lp / 1e6, 0)}M trainable, ${fmt(100 * p.lp / p.N, 2)}% of the model)`} · ${detail} GiB · activations add more, growing with batch and sequence length · layer shapes are estimated from the parameter count`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---- reward models ----
  const sg = z => 1 / (1 + Math.exp(-z));
  // Best-of-n against a proxy reward that likes length; the true reward penalises excess length.
  L.register("goodhart", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { b: 0.6, bFmt: v => fmt(v, 2) };
    const show = ints(root, S, ["b"], 2);
    wire(root, S);
    const NS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024], c = 0.25, noise = 0.7, memo = {};
    function sim(b) {
      const key = b.toFixed(2); if (memo[key]) return memo[key];
      const r = L.rng(9), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) * Math.SQRT2; };
      const res = NS.map(n => {
        const reps = Math.max(300, Math.round(60000 / n)); let tt = 0, pp = 0;
        for (let k = 0; k < reps; k++) {
          let best = -1e9, bt = 0;
          for (let j = 0; j < n; j++) { const q = (r() * 2 - 1) * Math.sqrt(3), l = g(), p = q + b * l + noise * g(); if (p > best) { best = p; bt = q - c * l * l; } }
          tt += bt; pp += best;
        }
        return [Math.log(n) - (n - 1) / n, tt / reps, pp / reps];
      });
      return (memo[key] = res);
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.9), narrow = W < 560, res = sim(Math.round(S.b * 20) / 20);
      const B = box(0, 6.2, -0.5, 4.5, 46, 50, W - 62, H - 100);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5, 6], ys: [0, 1, 2, 3, 4], grid: true });
      label(k, narrow ? "reward of the chosen response" : "average reward of the response best-of-n picks", 4, 14, { size: 11 });
      label(k, narrow ? "KL from the base (nats)" : "KL divergence from the base policy, log n − (n−1)/n (nats)", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      path(k, B, res.map(([x, , p]) => [x, p]), C.data, 2.5, [6, 4]);
      path(k, B, res.map(([x, t]) => [x, t]), C.accent, 3);
      res.forEach(([x, t]) => dot(k, B.X(x), B.Y(t), 3, C.accent));
      const pk = res.reduce((a, z) => z[1] > a[1] ? z : a), pn = NS[res.indexOf(pk)];
      dot(k, B.X(pk[0]), B.Y(pk[1]), 6, null, C.good, 2.5);
      legend(k, [["proxy reward (what is optimised)", C.data, [6, 4]], ["true reward", C.accent]], B.left + 4, 30);
      out.innerHTML = `reward model's length bias ${fmt(S.b, 2)} · the true reward peaks at n = <b>${pn}</b> (KL ${fmt(pk[0], 2)} nats) at ${fmt(pk[1], 2)}, then falls to ${fmt(res[res.length - 1][1], 2)} at n = 1,024 while the proxy keeps rising to ${fmt(res[res.length - 1][2], 2)} · the harder the proxy is pushed, the more the choice is driven by what the reward model gets wrong`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // Fitting Bradley-Terry rewards from pairwise labels.
  L.register("bt-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lp: Math.log10(1000), sp: 1.5, seed: 1, lpFmt: v => Math.round(10 ** v).toLocaleString(), spFmt: v => fmt(v, 2) };
    const show = ints(root, S, ["lp", "sp"], 2);
    wire(root, S, { restart: () => { S.seed++; } });
    const K = 30; let key = "", res = null;
    function compute() {
      const kk = `${S.lp.toFixed(2)}|${S.sp.toFixed(2)}|${S.seed}`; if (kk === key) return res; key = kk;
      const r0 = L.rng(3), g0 = () => { let u = 0; for (let i = 0; i < 6; i++) u += r0(); return (u - 3) * Math.SQRT2; };
      const rt = Array.from({ length: K }, () => S.sp * g0());
      const r = L.rng(100 + S.seed), n = Math.round(10 ** S.lp);
      const mk = m => Array.from({ length: m }, () => { const i = Math.floor(r() * K); let j = Math.floor(r() * (K - 1)); if (j >= i) j++; return [i, j, r() < sg(rt[i] - rt[j]) ? 1 : 0]; });
      const tr = mk(n), te = mk(4000), w = new Float64Array(K);
      for (let it = 0; it < 400; it++) {
        const gr = new Float64Array(K);
        for (const [i, j, y] of tr) { const e = y - sg(w[i] - w[j]); gr[i] += e; gr[j] -= e; }
        for (let a = 0; a < K; a++) w[a] += (K / 2) * gr[a] / tr.length - 2e-3 * w[a];
      }
      const m = w.reduce((a, v) => a + v, 0) / K, mt = rt.reduce((a, v) => a + v, 0) / K;
      let sxy = 0, sxx = 0, syy = 0; for (let a = 0; a < K; a++) { sxy += (w[a] - m) * (rt[a] - mt); sxx += (w[a] - m) ** 2; syy += (rt[a] - mt) ** 2; }
      const acc = te.reduce((a, [i, j, y]) => a + ((w[i] > w[j]) === (y === 1) ? 1 : 0), 0) / te.length;
      const ceil = te.reduce((a, [i, j, y]) => a + ((rt[i] > rt[j]) === (y === 1) ? 1 : 0), 0) / te.length;
      return (res = { rt, w: Array.from(w, v => v - m + mt), corr: sxy / Math.sqrt(sxx * syy), acc, ceil, n });
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95), narrow = W < 560, d = compute(), lim = Math.max(3, 3 * S.sp);
      const side = Math.min(W - 70, H - 90), B = box(-lim, lim, -lim, lim, (W - side) / 2 + 10, 40, side, side);
      axes(k, B, { xs: [-lim, 0, lim].map(v => Math.round(v)), ys: [-lim, 0, lim].map(v => Math.round(v)), grid: true });
      label(k, "fitted reward", B.left - 36, 14, { size: 11 });
      label(k, "true reward", B.left + B.width / 2, B.top + B.height + 32, { align: "center", size: 11 });
      path(k, B, [[-lim, -lim], [lim, lim]], alpha(C.muted, 0.6), 1.5, [4, 4]);
      d.rt.forEach((t, a) => dot(k, B.X(t), B.Y(clamp(d.w[a], -lim, lim)), 4.5, C.data));
      out.innerHTML = `${d.n.toLocaleString()} labelled pairs among ${K} responses, labels drawn from Bradley–Terry · correlation of fitted with true rewards <b>${fmt(d.corr, 3)}</b> · held-out accuracy <b>${fmt(d.acc, 3)}</b>, against ${fmt(d.ceil, 3)} for the true rewards themselves: the labels are noisy, so even a perfect reward model is often "wrong" · fitted rewards are shifted to the true mean, since Bradley–Terry cannot identify a constant`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  L.register("preference-tilt", root => {
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    const state = { q: 0.25, beta: 1 };
    knobs(root, state, 2);
    wire(root, state);
    return { el: root, tick() {
      const { k, W, H } = shape(canvas, 0.47, 0.85);
      const frame = box(0.25, 3, 0, 1, 42, 32, W - 58, H - 78);
      const prob = beta => 1 / (1 + (1 - state.q) / state.q * Math.exp(-Math.log(3) / beta));
      axes(k, frame, { xs: [0.25, 1, 2, 3], ys: [0, 0.5, 1], grid: true });
      curve(k, frame, prob, 0.25, 3, C.data, 3);
      dot(k, frame.X(state.beta), frame.Y(prob(state.beta)), 5, C.accent);
      label(k, "Optimal probability of A", 6, 16, { size: 12 });
      label(k, "KL penalty", frame.left + frame.width / 2, H - 8, { align: "center", size: 12 });
      readout.textContent = 'Starting probability ' + fmt(state.q, 2) + ' · Optimal probability ' + fmt(prob(state.beta), 3);
    } };
  });

  L.register("mixed-reward-groups", root => {
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-role=readout]");
    const state = { g: 4, p: 0.5 };
    knobs(root, state);
    return { el: root, tick() {
      const { k, W, H } = shape(canvas, 0.48, 0.85);
      const frame = box(0, 1, 0, 1, 40, 32, W - 57, H - 77);
      const mixed = p => 1 - p ** state.g - (1 - p) ** state.g;
      axes(k, frame, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], grid: true });
      curve(k, frame, mixed, 0, 1, C.data, 3);
      dot(k, frame.X(state.p), frame.Y(mixed(state.p)), 5, C.accent);
      label(k, "Probability of a mixed group", 6, 16, { size: 12 });
      label(k, "Single-answer success probability", frame.left + frame.width / 2, H - 8, { align: "center", size: 12 });
      output.textContent = state.g + ' draws · mixed group ' + fmt(mixed(state.p), 4) + ' · all fail ' + fmt((1-state.p) ** state.g, 4);
    } };
  });

  L.register("trace-selection", root => {
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-role=readout]");
    const state = { prior: 0.5, guess: 0.2 };
    knobs(root, state);
    return { el: root, tick() {
      const { k, W, H } = shape(canvas, 0.48, 0.85);
      const frame = box(0, 1, 0, 1, 40, 32, W - 57, H - 76);
      const rate = p => 0.8 * p + state.guess * (1-p);
      const share = p => 0.8 * p / rate(p);
      axes(k, frame, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], grid: true });
      curve(k, frame, p => p, 0, 1, C.muted, 1, { dash: [3, 3] });
      curve(k, frame, share, 0, 1, C.data, 3);
      dot(k, frame.X(state.prior), frame.Y(share(state.prior)), 5, C.accent);
      label(k, "Counting share among survivors", 6, 16, { size: 12 });
      label(k, "Counting share in proposals", frame.left + frame.width / 2, H - 8, { align: "center", size: 12 });
      output.textContent = 'Overall pass rate ' + fmt(rate(state.prior), 3) + ' · Counting among survivors ' + fmt(share(state.prior), 3);
    } };
  });

  L.register("pass-subsets", root => {
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-role=readout]");
    const state = { c: 2, k: 2 };
    knobs(root, state, 0);
    function success(size) {
      let fail = 1;
      for (let i = 0; i < size; i++) fail *= Math.max(0, 5-state.c-i)/(5-i);
      return 1 - fail;
    }
    return { el: root, tick() {
      const { k, W, H } = shape(canvas, 0.48, 0.85);
      const frame = box(0.5, 5.5, 0, 1, 40, 32, W - 57, H - 76);
      axes(k, frame, { xs: [1,2,3,4,5], ys: [0,0.5,1], grid: true });
      for (let i = 1; i <= 5; i++) {
        const y = frame.Y(success(i));
        k.fillStyle = i === state.k ? C.accent : C.data;
        k.fillRect(frame.X(i-0.24), y, frame.width*0.48/5, frame.Y(0)-y);
      }
      label(k, "Chance of including a success", 6, 16, { size: 12 });
      label(k, "Subset size", frame.left + frame.width/2, H-8, { align: "center", size: 12 });
      output.textContent = state.c + ' of 5 pass · ' + state.k + ' selected · pass estimate ' + fmt(success(state.k), 3);
    } };
  });
})();
