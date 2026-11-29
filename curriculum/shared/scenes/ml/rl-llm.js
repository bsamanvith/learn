// Live figures for the RL-for-language-models and reasoning-models chapters. As in llm-tours.js, every number a figure
// shows is computed exactly from a model small enough to solve.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, stepTween } = L;
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 18, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 24, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 24 + k.measureText(text).width + 16;
    }
  }
  function knobsInt(root, S, digits, ints) {
    const show = knobs(root, S, digits);
    const all = () => { show(); for (const key of ints) { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = String(Math.round(S[key])); } };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", all));
    all(); return all;
  }
  const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return c; };

  // ---------- GRPO · which prompts carry signal, and how strongly they push ----------
  // A prompt solved with probability p, a group of G samples with 0/1 rewards. Left: probability the
  // group has any signal, and the expected gradient weight with mean-only advantages, p(1 - p), or
  // with std normalisation, sqrt(p(1 - p)), each scaled to peak at 1. Right: the binomial
  // distribution of successes in the group; the two end bars are the groups with zero advantage.
  L.register("grpo-weight", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { G: 8, p: 0.9, tween: null };
    const show = knobsInt(root, S, 2, ["G"]);
    function draw() {
      const G = Math.round(S.G), p = S.p;
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.25 }), { k } = P;
      const A = boxIn(P.a, 0, 1, 0, 1.08, 34, 26, 20, 34);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], fx: v => v.toFixed(2), fy: v => v.toFixed(1), xl: "success rate p", grid: true });
      curve(k, A, x => 1 - x ** G - (1 - x) ** G, 0, 1, C.good, 2.6);
      curve(k, A, x => 4 * x * (1 - x), 0, 1, C.accent, 2.2, { dash: [6, 4] });
      curve(k, A, x => 2 * Math.sqrt(x * (1 - x)), 0, 1, C.bad, 2.2, { dash: [2, 3] });
      path(k, A, [[p, 0], [p, 1.08]], alpha(C.muted, 0.8), 1.2, [2, 3]);
      dot(k, A.X(p), A.Y(1 - p ** G - (1 - p) ** G), 4.5, C.good, null);
      legend(k, [["signal", C.good], ["p(1−p)", C.accent, [6, 4]], ["√p(1−p)", C.bad, [2, 3]]], A.left + 4, P.a.y + 10);
      const pmf = []; for (let r = 0; r <= G; r++) pmf.push(choose(G, r) * p ** r * (1 - p) ** (G - r));
      const top = Math.max(...pmf) * 1.15;
      const B = boxIn(P.b, -0.6, G + 0.6, 0, top, 40, 26, 10, 34);
      axes(k, B, { xs: G <= 16 ? [0, Math.round(G / 2), G] : [0, Math.round(G / 4), Math.round(G / 2), Math.round(3 * G / 4), G], ys: [0, top / 2.3, top / 1.15], fy: v => v.toFixed(2), xl: `successes in a group of ${G}` });
      const w = Math.min(0.8, 0.8);
      pmf.forEach((v, r) => {
        const edge = r === 0 || r === G;
        k.fillStyle = edge ? alpha(C.bad, 0.85) : alpha(C.accent, 0.75);
        k.fillRect(B.X(r - w / 2), B.Y(v), B.X(r + w / 2) - B.X(r - w / 2), B.Y(0) - B.Y(v));
      });
      label(k, "end bars: all rewards equal, no signal", B.left + 4, P.b.y + 10, { size: 10, base: "middle" });
      const sig = 1 - p ** G - (1 - p) ** G;
      out.innerHTML = `G = <b>${G}</b>, p = <b>${fmt(p, 2)}</b> · groups with any signal <b>${fmt(sig, 3)}</b> (all wrong ${fmt((1 - p) ** G, 3)}, all right ${fmt(p ** G, 3)}) · weight with mean baseline p(1−p) = <b>${fmt(p * (1 - p), 3)}</b>, with std division √(p(1−p)) = <b>${fmt(Math.sqrt(p * (1 - p)), 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Verifiable rewards · RL sharpens, pass@k for large k can fall ----------
  // Three strategies share one policy. Common problems (fraction 1 - frac): A solves with 0.6,
  // B with 0.2, C never. Hard problems (fraction frac): only C, with 0.3. RL is modelled as the
  // tilt pi_lam ∝ pi_base exp(lam * sbar), sbar = each strategy's average success rate.
  // pass@k = sum over problem kinds of weight * (1 - (1 - q)^k), q = probability one sample solves it.
  L.register("rlvr-sharpen", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 8, frac: 0.2, tween: null };
    const show = knobs(root, S, 2);
    const BASE = [0.5, 0.35, 0.15], COMMON = [0.6, 0.2, 0], HARD = [0, 0, 0.3], NAMES = ["A", "B", "C"];
    const policy = (lam, frac) => {
      const sb = BASE.map((_, j) => (1 - frac) * COMMON[j] + frac * HARD[j]);
      const w = BASE.map((b, j) => b * Math.exp(lam * sb[j])), z = w.reduce((s, v) => s + v, 0);
      return w.map(v => v / z);
    };
    const passk = (pi, frac, kk) => {
      const qc = pi.reduce((s, v, j) => s + v * COMMON[j], 0), qh = pi.reduce((s, v, j) => s + v * HARD[j], 0);
      return (1 - frac) * (1 - (1 - qc) ** kk) + frac * (1 - (1 - qh) ** kk);
    };
    function draw() {
      const P = panes(cv, { frac: 0.66, wide: 0.42, narrow: 1.25 }), { k } = P;
      const base = BASE, rl = policy(S.lam, S.frac);
      const A = boxIn(P.a, 0, 10, 0, 1.05, 34, 26, 22, 34);
      axes(k, A, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 0.25, 0.5, 0.75, 1], fx: v => String(2 ** v), fy: v => v.toFixed(2), xl: "k (samples per problem, log scale)", grid: true });
      curve(k, A, x => passk(base, S.frac, 2 ** x), 0, 10, C.muted, 2.4, { dash: [6, 4] });
      curve(k, A, x => passk(rl, S.frac, 2 ** x), 0, 10, C.accent, 2.8);
      path(k, A, [[0, 1 - S.frac], [10, 1 - S.frac]], alpha(C.good, 0.6), 1, [2, 3]);
      label(k, "common problems only", A.X(10) - 4, A.Y(1 - S.frac) + 12, { align: "right", size: 10 });
      legend(k, [["base", C.muted, [6, 4]], ["after RL", C.accent]], A.left + 4, P.a.y + 10);
      let cross = null;
      for (let x = 0; x <= 10; x += 0.01) if (passk(rl, S.frac, 2 ** x) < passk(base, S.frac, 2 ** x)) { cross = 2 ** x; break; }
      if (cross) { const x = Math.log2(cross); path(k, A, [[x, 0], [x, 1.05]], alpha(C.bad, 0.6), 1.2, [2, 3]); }
      const B = boxIn(P.b, 0, 3, 0, 1, 30, 26, 8, 34);
      axes(k, B, { xs: [], ys: [0, 0.5, 1], fy: v => v.toFixed(1) });
      NAMES.forEach((n, j) => {
        k.fillStyle = alpha(C.muted, 0.4); k.fillRect(B.X(j + 0.12), B.Y(base[j]), B.X(j + 0.46) - B.X(j + 0.12), B.Y(0) - B.Y(base[j]));
        k.fillStyle = alpha(j === 2 ? C.bad : C.accent, 0.85); k.fillRect(B.X(j + 0.5), B.Y(rl[j]), B.X(j + 0.88) - B.X(j + 0.5), B.Y(0) - B.Y(rl[j]));
        label(k, n, B.X(j + 0.5), B.Y(0) + 14, { align: "center", size: 11 });
      });
      label(k, "strategy probabilities", B.left + 2, P.b.y + 10, { size: 10, base: "middle" });
      const f = v => fmt(v, 3);
      out.innerHTML = `λ = <b>${fmt(S.lam, 1)}</b>, ${Math.round(S.frac * 100)}% of problems need strategy C · pass@1 base <b>${f(passk(base, S.frac, 1))}</b> → RL <b>${f(passk(rl, S.frac, 1))}</b> · pass@256 base <b>${f(passk(base, S.frac, 256))}</b> → RL <b>${f(passk(rl, S.frac, 256))}</b> · P(C) ${f(base[2])} → ${f(rl[2])}${cross ? ` · the curves cross at k ≈ <b>${Math.round(cross)}</b>` : " · RL is better at every k shown"}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Reasoning models · parallel test-time compute on a population of problems ----------
  // Success rates p ~ Beta(al, 1.4), integrated by quadrature with p = t^(1/al), which turns the
  // density into (1 - p)^0.4 dt / al and removes the singularity at 0. Tempting wrong answer share
  // a ~ U(0.2, 0.8); the verifier is fooled by d (1 - p) of samples. All curves exact.
  L.register("tts-curves", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { al: 0.6, d: 2, tween: null };
    const show = knobs(root, S, 2);
    const M = 2000;
    function pop() {
      const ps = [], ws = []; let z = 0;
      for (let i = 0; i < M; i++) { const t = (i + 0.5) / M, p = t ** (1 / S.al), w = (1 - p) ** 0.4; ps.push(p); ws.push(w); z += w; }
      return { ps, ws: ws.map(w => w / z) };
    }
    function draw() {
      const { ps, ws } = pop(), d0 = S.d / 1000;
      const E = f => ps.reduce((s, p, i) => s + ws[i] * f(p), 0);
      const cov = N => E(p => 1 - (1 - p) ** N);
      const bon = N => E(p => { const d = d0 * (1 - p); return (1 - d) ** N - (1 - d - p) ** N; });
      const maj = E(p => Math.min(1, Math.max(0, (p / (1 - p) - 0.2) / 0.6)));
      const { k, W, H } = shape(cv, 0.42, 0.9), B = box(0, 14, 0, 1.02, 40, 26, W - 62, H - 62);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10, 12, 14], ys: [0, 0.25, 0.5, 0.75, 1], fx: v => String(2 ** v), fy: v => v.toFixed(2), xl: "samples N (log scale)", grid: true });
      curve(k, B, x => cov(2 ** x), 0, 14, C.good, 2.6);
      curve(k, B, x => bon(2 ** x), 0, 14, C.accent, 2.8);
      path(k, B, [[0, maj], [14, maj]], C.bad, 2, [6, 4]);
      let best = 1, bv = 0; for (let x = 0; x <= 14; x += 0.02) { const v = bon(2 ** x); if (v > bv) { bv = v; best = 2 ** x; } }
      if (d0 > 0) dot(k, B.X(Math.log2(best)), B.Y(bv), 4.5, C.accent, null);
      legend(k, [["pass@N", C.good], ["best-of-N", C.accent], ["vote, N → ∞", C.bad, [6, 4]]], B.left + 4, 10);
      out.innerHTML = `pass@1 <b>${fmt(cov(1), 3)}</b> · pass@1024 <b>${fmt(cov(1024), 3)}</b> · ${d0 > 0 ? `best-of-N peaks at N ≈ <b>${Math.round(best)}</b> with <b>${fmt(bv, 3)}</b>, and is <b>${fmt(bon(4096), 3)}</b> at N = 4096` : `a perfect verifier matches pass@N: <b>${fmt(bon(1024), 3)}</b> at N = 1024`} · majority voting tends to <b>${fmt(maj, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- Reasoning models · step values from Monte Carlo rollouts ----------
  // L = 8 steps, each wrong with probability e = 0.1; after the first wrong step the answer is
  // right with probability luck = 0.05. Exact prefix values, and binomial estimates from n rollouts.
  L.register("prm-rollouts", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { first: 5, n: 8, seed: 1, tween: null };
    const Ln = 8, e = 0.1, luck = 0.05;
    const show = knobsInt(root, S, 0, ["first", "n"]);
    wire(root, S, { reroll: () => { S.seed++; } });
    const value = (i, ok) => ok ? (1 - e) ** (Ln - i) + (1 - (1 - e) ** (Ln - i)) * luck : luck;
    function draw() {
      const n = Math.round(S.n), first = Math.round(S.first), R = rng(S.seed * 7919 + n * 31 + first);
      const V = [], est = [];
      for (let i = 0; i <= Ln; i++) {
        const v = value(i, i < first); V.push(v);
        let s = 0; for (let j = 0; j < n; j++) if (R() < v) s++;
        est.push(s / n);
      }
      const { k, W, H } = shape(cv, 0.42, 0.9), B = box(-0.5, Ln + 0.5, -0.22, 1.08, 40, 26, W - 62, H - 62);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5, 6, 7, 8], ys: [0, 0.5, 1], fy: v => v.toFixed(1), xl: "steps written so far", grid: true });
      path(k, B, V.map((v, i) => [i, v]), C.good, 2.6);
      est.forEach((v, i) => {
        const sd = Math.sqrt(V[i] * (1 - V[i]) / n);
        path(k, B, [[i, Math.max(0, V[i] - 2 * sd)], [i, Math.min(1, V[i] + 2 * sd)]], alpha(C.good, 0.35), 6);
        dot(k, B.X(i), B.Y(v), 4.5, C.accent, null);
      });
      // hard labels: step i is "good" if any rollout from its prefix succeeded
      for (let i = 1; i <= Ln; i++) {
        const good = est[i] > 0, wrongStep = i >= first;
        k.fillStyle = good ? C.good : C.bad; k.strokeStyle = wrongStep ? C.ink : "transparent"; k.lineWidth = 1.5;
        const x = B.X(i), y = B.Y(-0.13);
        k.beginPath(); k.rect(x - 6, y - 6, 12, 12); k.fill(); if (wrongStep) k.stroke();
      }
      if (W >= 600) label(k, "hard label", B.X(0), B.Y(-0.13), { align: "center", base: "middle", size: 10 });
      legend(k, [["exact value", C.good], ["estimate", C.accent]], B.left + 4, 10);
      let found = null;
      for (let i = 1; i <= Ln; i++) if (est[i] < 0.5 * est[i - 1]) { found = i; break; }
      const wrongGood = [...Array(Ln).keys()].map(j => j + 1).filter(i => i >= first && est[i] > 0).length;
      const rightBad = [...Array(Ln).keys()].map(j => j + 1).filter(i => i < first && est[i] === 0).length;
      out.innerHTML = `${first <= Ln ? `first wrong step <b>${first}</b>` : "<b>no wrong step</b>"}, n = <b>${n}</b> rollouts per step (${n * (Ln + 1)} in all) · the half-drop rule flags <b>${found ?? "nothing"}</b>${found === (first <= Ln ? first : null) ? " ✓" : " ✗"} · hard labels: right steps marked bad <b>${rightBad}</b>, steps at or after the error marked good <b>${wrongGood}</b> (outlined squares)`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
