// Tour and playground figures for the MDP and Monte Carlo / TD chapters. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, fmt, C, alpha, panes, boxIn, label, dot, knobs, wire, axes, path, stepTween } = L;
  const sum = a => a.reduce((s, v) => s + v, 0);
  const argmax = a => a.reduce((b, v, i) => v > a[b] + 1e-12 ? i : b, 0);
  const arrowHead = (k, x, y, ang, s, color) => { k.fillStyle = color; k.beginPath(); k.moveTo(x, y); k.lineTo(x - s * Math.cos(ang - 0.45), y - s * Math.sin(ang - 0.45)); k.lineTo(x - s * Math.cos(ang + 0.45), y - s * Math.sin(ang + 0.45)); k.fill(); };

  // ---------- MDPs · the Bellman optimality backup on the 4 × 3 gridworld ----------
  // Russell and Norvig's gridworld, as in the chapter's code: moves go the intended way with
  // probability 0.8 and sideways with 0.1 each; the +1 and −1 cells pay on exit and end the episode;
  // every other step pays the living reward r. V* is computed by value iteration to 1e-10. Tap a
  // cell to see its four action values Q*(s, a) = r + γ Σ P(s'|s, a) V*(s'), whose maximum is V*(s).
  L.register("mdp-backup", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { r: -0.04, gamma: 0.99, tween: null };
    const show = knobs(root, S, 2);
    const R = 3, Cn = 4, wall = "1,1", term = { "0,3": 1, "1,3": -1 }, moves = [[-1, 0], [0, 1], [1, 0], [0, -1]], names = ["up", "right", "down", "left"];
    let sel = [2, 0], V = null, key = "";
    const ok = (i, j) => i >= 0 && j >= 0 && i < R && j < Cn && `${i},${j}` !== wall;
    const outcomes = (i, j, a) => [[a, 0.8], [(a + 1) % 4, 0.1], [(a + 3) % 4, 0.1]].map(([d, p]) => { const ni = i + moves[d][0], nj = j + moves[d][1]; return ok(ni, nj) ? [ni, nj, p] : [i, j, p]; });
    const q = (i, j, a, W) => S.r + S.gamma * sum(outcomes(i, j, a).map(([ni, nj, p]) => p * W[ni][nj]));
    function solve() {
      const k = `${fmt(S.r, 3)}|${fmt(S.gamma, 3)}`; if (k === key) return; key = k;
      V = Array.from({ length: R }, (_, i) => Array.from({ length: Cn }, (_, j) => term[`${i},${j}`] ?? 0));
      for (let it = 0; it < 20000; it++) {
        let d = 0; const W = V.map(r => r.slice());
        for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) { if (!ok(i, j) || term[`${i},${j}`] !== undefined) continue; V[i][j] = Math.max(...[0, 1, 2, 3].map(a => q(i, j, a, W))); d = Math.max(d, Math.abs(V[i][j] - W[i][j])); }
        if (d < 1e-10) break;
      }
    }
    cv.style.cursor = "pointer";
    let geo = null;
    cv.addEventListener("click", e => { if (!geo) return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, j = Math.floor((x - geo.x0) / geo.cs), i = Math.floor((y - geo.y0) / geo.cs); if (ok(i, j) && term[`${i},${j}`] === undefined) sel = [i, j]; });
    wire(root, S, { start: () => { sel = [2, 0]; } });
    function draw() {
      solve();
      const P = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.3 }), k = P.k, a = P.a;
      const cs = Math.min((a.w - 8) / Cn, (a.h - 26) / R), x0 = a.x + (a.w - cs * Cn) / 2, y0 = a.y + 22; geo = { x0, y0, cs };
      label(k, "V* and the greedy action · tap a cell", x0, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const vmax = Math.max(1e-9, ...V.flat().map(Math.abs)), good = C.good || C.data, bad = C.bad || C.accent;
      for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) {
        const x = x0 + j * cs, y = y0 + i * cs, t = term[`${i},${j}`];
        if (!ok(i, j)) { k.fillStyle = alpha(C.muted, 0.55); k.fillRect(x + 1, y + 1, cs - 2, cs - 2); continue; }
        const v = V[i][j]; k.fillStyle = alpha(v >= 0 ? good : bad, 0.08 + 0.5 * Math.min(1, Math.abs(v) / vmax)); k.fillRect(x + 1, y + 1, cs - 2, cs - 2);
        const isSel = sel[0] === i && sel[1] === j; k.strokeStyle = isSel ? C.ink : C.line; k.lineWidth = isSel ? 3 : 1; k.strokeRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
        if (t !== undefined) { label(k, t > 0 ? "+1" : "−1", x + cs / 2, y + cs / 2, { align: "center", base: "middle", size: 18, color: C.ink, font: C.display }); continue; }
        label(k, fmt(v, 2), x + 5, y + 12, { size: Math.max(10, Math.min(13, cs / 6)), color: C.ink, base: "middle" });
        const b = argmax([0, 1, 2, 3].map(ac => q(i, j, ac, V))), cx = x + cs / 2, cy = y + cs / 2 + 5, l2 = cs * 0.2, ang = Math.atan2(moves[b][0], moves[b][1]);
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(cx - l2 * Math.cos(ang), cy - l2 * Math.sin(ang)); k.lineTo(cx + l2 * Math.cos(ang), cy + l2 * Math.sin(ang)); k.stroke();
        arrowHead(k, cx + (l2 + 4) * Math.cos(ang), cy + (l2 + 4) * Math.sin(ang), ang, 8, C.ink);
        if (i === 2 && j === 0) label(k, "S", x + cs - 6, y + cs - 8, { align: "right", size: 10 });
      }
      // the backup at the selected cell
      const [si, sj] = sel, Q = [0, 1, 2, 3].map(ac => q(si, sj, ac, V)), best = argmax(Q);
      const lo = Math.min(0, ...Q), hi = Math.max(0, ...Q), pad = 0.12 * (hi - lo || 1);
      const B = boxIn(P.b, -0.5, 3.5, lo - pad, hi + pad, 46, 26, 12, 34);
      axes(k, B, { ys: [lo, (lo + hi) / 2, hi].map(v => +v.toFixed(2)) });
      label(k, `Q*(s, a) at the outlined cell`, B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      const bw = B.width / 4 * 0.55;
      Q.forEach((v, ac) => { k.fillStyle = ac === best ? alpha(C.accent, 0.85) : alpha(C.muted, 0.5); k.fillRect(B.X(ac) - bw / 2, Math.min(B.Y(0), B.Y(v)), bw, Math.abs(B.Y(v) - B.Y(0))); const hgt = Math.abs(B.Y(v) - B.Y(0)), inside = hgt > 22; label(k, fmt(v, 3), B.X(ac), inside ? (v >= 0 ? B.Y(v) + 13 : B.Y(v) - 7) : (v >= 0 ? B.Y(v) - 7 : B.Y(v) + 13), { align: "center", size: 11, color: inside && ac === best ? C.panel : C.ink }); label(k, names[ac], B.X(ac), B.top + B.height + 16, { align: "center", size: 11 }); });
      k.strokeStyle = C.ink; k.lineWidth = 1; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(B.left, B.Y(V[si][sj])); k.lineTo(B.left + B.width, B.Y(V[si][sj])); k.stroke(); k.setLineDash([]);
      const o = outcomes(si, sj, best), terms = o.map(([ni, nj, p]) => `${fmt(p, 1)}·${fmt(V[ni][nj], 2)}`).join(" + ");
      out.innerHTML = `best action <b>${names[best]}</b>: Q* = r + γ(${terms}) = ${fmt(S.r, 2)} + ${fmt(S.gamma, 2)}·${fmt(sum(o.map(([ni, nj, p]) => p * V[ni][nj])), 3)} = <b>${fmt(Q[best], 3)}</b> = V*(s), the dashed line · V*(start) = <b>${fmt(V[2][0], 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- MC and TD · the 5-state random walk (Sutton and Barto, example 6.2) ----------
  // States A–E between two exits; the right exit pays 1. True values are 1/6 … 5/6. Constant-α MC
  // and TD(0), each with its own step size, run on the same episodes, 30 runs in parallel, from V = 0.5. Left: one run's estimates.
  // Right: RMS error over the five states, averaged over the runs, against episodes.
  L.register("td-walk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { aTD: 0.1, aMC: 0.02, tween: null };
    const show = knobs(root, S, 2);
    const N = 5, RUNS = 30, EP = 100, truth = [1, 2, 3, 4, 5].map(v => v / 6);
    let r, mc, td, errMC, errTD, ep, acc = 0;
    const rms = V => Math.sqrt(sum(V.map((v, i) => (v - truth[i]) ** 2)) / N);
    const avg = Vs => sum(Vs.map(rms)) / Vs.length;
    function reset() { r = rng(7); mc = Array.from({ length: RUNS }, () => new Array(N).fill(0.5)); td = mc.map(v => v.slice()); ep = 0; errMC = [avg(mc)]; errTD = [avg(td)]; }
    reset();
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    wire(root, S, { reset });
    function episode() {
      for (let k = 0; k < RUNS; k++) {
        let s = 2; const visited = []; let G = 0;
        for (;;) {
          const s2 = s + (r() < 0.5 ? -1 : 1), rew = s2 === N ? 1 : 0, done = s2 < 0 || s2 === N;
          td[k][s] += S.aTD * (rew + (done ? 0 : td[k][s2]) - td[k][s]);
          visited.push(s); if (done) { G = rew; break; } s = s2;
        }
        for (const v of visited) mc[k][v] += S.aMC * (G - mc[k][v]);   // every visit; γ = 1 and one reward at the end
      }
      ep++; errMC.push(avg(mc)); errTD.push(avg(td));
    }
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.2 }), k = P.k;
      const A = boxIn(P.a, -0.5, 4.5, 0, 1, 36, 26, 12, 34); axes(k, A, { ys: [0, 0.5, 1] });
      label(k, `estimates in one run, after ${ep} episodes`, A.left, P.a.y + 8, { size: 12, color: C.ink, base: "middle" });
      path(k, A, truth.map((v, i) => [i, v]), C.ink, 1.5, [4, 3]);
      path(k, A, mc[0].map((v, i) => [i, v]), C.data, 2.2); path(k, A, td[0].map((v, i) => [i, v]), C.accent, 2.2);
      mc[0].forEach((v, i) => dot(k, A.X(i), A.Y(v), 4, C.data, null)); td[0].forEach((v, i) => dot(k, A.X(i), A.Y(v), 4, C.accent, null));
      "ABCDE".split("").forEach((n, i) => label(k, n, A.X(i), A.top + A.height + 16, { align: "center", size: 12 }));
      label(k, "dashed: true values", A.left + A.width, A.top + 4, { align: "right", base: "top", size: 11 });
      const B = boxIn(P.b, 0, EP, 0, 0.25, 40, 26, 14, 34); axes(k, B, { xs: [0, 50, 100], ys: [0, 0.1, 0.2], xl: "episodes →", grid: true });
      label(k, `RMS error, averaged over ${RUNS} runs`, B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      path(k, B, errMC.map((v, i) => [i, Math.min(v, 0.25)]), C.data, 2.2); path(k, B, errTD.map((v, i) => [i, Math.min(v, 0.25)]), C.accent, 2.2);
      label(k, "MC", B.X(ep) - 4, B.Y(Math.min(errMC[ep], 0.25)) - 9, { align: "right", size: 11, color: C.data });
      label(k, "TD(0)", B.X(ep) - 4, B.Y(Math.min(errTD[ep], 0.25)) + 14, { align: "right", size: 11, color: C.accent });
      out.innerHTML = `TD α = ${fmt(S.aTD, 2)}, MC α = ${fmt(S.aMC, 2)} · after ${ep} episodes: RMS error MC <b>${fmt(errMC[ep], 3)}</b>, TD(0) <b>${fmt(errTD[ep], 3)}</b> · both use the same episodes; TD updates every step from its own next estimate, MC waits for the outcome`;
    }
    return { el: root, tick(dt) { if (dt > 0 && ep < EP) { acc += dt; while (acc > 60 && ep < EP) { acc -= 60; episode(); } } stepTween(S, dt, show); draw(); } };
  });

  // ---------- DQN · the deadly triad in two states ----------
  // Sutton and Barto's example: one weight w, two states with features 1 and 2, so values w and 2w.
  // State 1 moves to state 2 with reward 0; state 2 ends the episode with reward 0. The truth is w = 0.
  // Four ways to train it: off-policy semi-gradient TD (only the transition 1 → 2 is ever updated), the
  // same with a target network copied every 50 updates, on-policy TD (both transitions, as they occur),
  // and Monte Carlo (target = the return, 0). Each starts at w = 1; the plot shows log10 |w|.
  L.register("triad", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { gamma: 0.9, alpha: 0.05, tween: null };
    const show = knobs(root, S, 2);
    const N = 400, K = 50;
    const modes = [["off-policy TD", "data"], ["off-policy TD + target net", "muted"], ["on-policy TD", "accent"], ["Monte Carlo", "ink"]];
    let runs, t = 0, key = "", acc = 0;
    function compute() {
      const g = S.gamma, a = S.alpha;
      const off = [1], tgt = [1], on = [1], mc = [1]; let wT = 1, w1 = 1, w2 = 1, w3 = 1, w4 = 1;
      for (let i = 1; i <= N; i++) {
        w1 += a * (g * 2 * w1 - w1);                                   // only 1 → 2
        w2 += a * (g * 2 * wT - w2); if (i % K === 0) wT = w2;          // target computed with a frozen copy
        if (i % 2) w3 += a * (g * 2 * w3 - w3); else w3 += a * (0 - 2 * w3) * 2;   // 1 → 2, then 2 → end
        if (i % 2) w4 += a * (0 - w4); else w4 += a * (0 - 2 * w4) * 2;            // return is 0 from both
        off.push(w1); tgt.push(w2); on.push(w3); mc.push(w4);
      }
      runs = [off, tgt, on, mc];
    }
    function draw() {
      const k2 = `${S.gamma}|${S.alpha}`; if (k2 !== key) { key = k2; compute(); t = 0; }
      const P = panes(cv, { frac: 0.3, wide: 0.42, narrow: 1.2 }), k = P.k;
      // left: the two states
      const a = P.a, w = runs[0][t], cx = a.x + a.w / 2, y1 = a.y + a.h * 0.32, y2 = a.y + a.h * 0.72, r = Math.min(30, a.w / 6);
      label(k, "off-policy run", a.x + 6, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      [[y1, "w", 1], [y2, "2w", 2]].forEach(([y, nm, f]) => { k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.arc(cx, y, r, 0, 2 * Math.PI); k.stroke(); label(k, nm, cx, y - 6, { align: "center", base: "middle", size: 13, color: C.ink }); label(k, Math.abs(f * w) < 1e5 ? fmt(f * w, 2) : (f * w).toExponential(1), cx, y + 10, { align: "center", base: "middle", size: 11 }); });
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(cx, y1 + r); k.lineTo(cx, y2 - r - 6); k.stroke(); arrowHead(k, cx, y2 - r, Math.PI / 2, 8, C.ink);
      label(k, "r = 0", cx + 8, (y1 + y2) / 2, { size: 11, base: "middle" });
      label(k, "target 2γw, but 2w itself is never corrected", a.x + a.w / 2, a.y + a.h - 6, { align: "center", size: 10.5 });
      const B = boxIn(P.b, 0, N, -6, 12, 40, 26, 14, 34); axes(k, B, { xs: [0, 200, 400], ys: [-6, 0, 6, 12], xl: "updates →", grid: true });
      label(k, "log₁₀ |w|  (the truth is w = 0)", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      const lg = v => Math.max(-6, Math.min(12, Math.log10(Math.max(1e-300, Math.abs(v)))));
      runs.forEach((arr, i) => { const col = C[modes[i][1]]; path(k, B, arr.slice(0, t + 1).map((v, j) => [j, lg(v)]), col, 2.2, i === 1 ? [5, 4] : null); label(k, modes[i][0], B.X(t) - 4, B.Y(lg(arr[t])) + (i === 3 ? 14 : -8), { align: "right", size: 11, color: col }); });
      const f = 1 + S.alpha * (2 * S.gamma - 1);
      out.innerHTML = `off-policy, each update multiplies w by 1 + α(2γ − 1) = <b>${fmt(f, 3)}</b>: ${f > 1 ? "it diverges whenever γ > 0.5, whatever α" : "it shrinks, since γ ≤ 0.5"} · a target network only slows it (the copies grow by 2γ) · on-policy, the update at state 2 pulls w back and TD converges · Monte Carlo is plain regression to 0`;
    }
    return { el: root, tick(dt) { if (dt > 0 && t < N) { acc += dt; while (acc > 12 && t < N) { acc -= 12; t++; } } stepTween(S, dt, show); draw(); } };
  });

  // ---------- Policy gradients · the score-function estimator and a baseline ----------
  // A one-step problem with a Gaussian policy a ~ N(μ, σ²) and reward r(a) = 5 − (a − 2)². The true
  // gradient is dJ/dμ = −2(μ − 2). Each sample gives the estimate (r(a) − b)(a − μ)/σ², with b = 0 or
  // b = E[r] = 5 − (μ − 2)² − σ². Both are unbiased; the histograms of 4,000 samples show their spread.
  L.register("pg-baseline", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mu: -1, sigma: 1, tween: null };
    const show = knobs(root, S, 2);
    const M = 4000, rew = a => 5 - (a - 2) ** 2;
    let key = "", seed = 1, acts, g0, g1;
    const mean = v => sum(v) / v.length, sd = v => { const m = mean(v); return Math.sqrt(sum(v.map(x => (x - m) ** 2)) / (v.length - 1)); };
    function sample() {
      const r = rng(seed * 31), Er = 5 - (S.mu - 2) ** 2 - S.sigma ** 2;
      acts = []; g0 = []; g1 = [];
      for (let i = 0; i < M; i++) { const a = S.mu + S.sigma * L.gauss(r), sc = (a - S.mu) / S.sigma ** 2; acts.push(a); g0.push(rew(a) * sc); g1.push((rew(a) - Er) * sc); }
    }
    wire(root, S, { resample: () => { seed++; key = ""; } });
    function hist(k, B, v, col, lo, hi, nb, scale) {
      const w = (hi - lo) / nb, c = new Array(nb).fill(0); v.forEach(x => { const i = Math.floor((x - lo) / w); if (i >= 0 && i < nb) c[i]++; });
      k.fillStyle = alpha(col, 0.45); k.strokeStyle = col; k.lineWidth = 1;
      c.forEach((n, i) => { const h = n / v.length / w * scale; k.fillRect(B.X(lo + i * w), B.Y(h), B.X(lo + (i + 1) * w) - B.X(lo + i * w) - 1, B.Y(0) - B.Y(h)); });
    }
    function draw() {
      const k2 = `${S.mu}|${S.sigma}|${seed}`; if (k2 !== key) { key = k2; sample(); }
      const P = panes(cv, { frac: 0.45, wide: 0.46, narrow: 1.2 }), k = P.k;
      const A = boxIn(P.a, -4, 6, -8, 6, 34, 26, 12, 34); axes(k, A, { xs: [-4, -2, 0, 2, 4, 6], ys: [-5, 0, 5], xl: "action a →" });
      label(k, "reward r(a) and the policy's samples", A.left, P.a.y + 8, { size: 12, color: C.ink, base: "middle" });
      L.curve(k, A, rew, -4, 6, C.ink, 2);
      const dens = a => Math.exp(-0.5 * ((a - S.mu) / S.sigma) ** 2) / (S.sigma * Math.sqrt(2 * Math.PI));
      L.curve(k, A, a => -8 + 12 * dens(a), -4, 6, C.accent, 2);
      for (let i = 0; i < 60; i++) dot(k, A.X(acts[i]), A.Y(rew(acts[i])), 2.5, alpha(C.accent, 0.8), null);
      label(k, "π(a), scaled", A.X(S.mu), A.Y(-8 + 12 * dens(S.mu)) - 8, { align: "center", size: 11, color: C.accent });
      const truth = -2 * (S.mu - 2), all = g0.concat(g1).slice().sort((x, y) => x - y), lo = all[Math.floor(0.01 * all.length)], hi = all[Math.floor(0.99 * all.length)];
      const span = Math.max(hi - lo, 1), x0 = lo - 0.05 * span, x1 = hi + 0.05 * span, nb = 40, w = (x1 - x0) / nb;
      let ymax = 0; [g0, g1].forEach(v => { const c = new Array(nb).fill(0); v.forEach(x => { const i = Math.floor((x - x0) / w); if (i >= 0 && i < nb) c[i]++; }); ymax = Math.max(ymax, ...c.map(n => n / v.length / w)); });
      const B = boxIn(P.b, x0, x1, 0, 1.1, 20, 26, 12, 34); axes(k, B, { xs: [x0, truth, x1].map(v => +v.toFixed(1)), xl: "one-sample gradient estimate for μ →" });
      label(k, "4,000 single-sample estimates", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      hist(k, B, g0, C.muted, x0, x1, nb, 1 / ymax); hist(k, B, g1, C.data, x0, x1, nb, 1 / ymax);
      k.strokeStyle = C.ink; k.lineWidth = 2; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.X(truth), B.top); k.lineTo(B.X(truth), B.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "no baseline", B.left + B.width, B.top + 4, { align: "right", base: "top", size: 11, color: C.muted });
      label(k, "baseline b = E[r]", B.left + B.width, B.top + 20, { align: "right", base: "top", size: 11, color: C.data });
      label(k, "dashed: true gradient", B.left + B.width, B.top + 36, { align: "right", base: "top", size: 11 });
      out.innerHTML = `true dJ/dμ = <b>${fmt(truth, 2)}</b> · no baseline: mean ${fmt(mean(g0), 2)}, standard deviation <b>${fmt(sd(g0), 1)}</b> · with baseline: mean ${fmt(mean(g1), 2)}, standard deviation <b>${fmt(sd(g1), 1)}</b> · same expectation, ${fmt(sd(g0) / sd(g1), 1)}× less spread`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Trust regions · plain against natural policy gradient on a softmax bandit ----------
  // One state, three actions with rewards 0, 0.6 and 1, and a softmax policy that starts with logits
  // (b, 0, 0), so the worst action has almost all the probability. Exact gradients: the plain step is
  // θ_a += β π_a (r_a − π·r); the natural step (tabular NPG) is θ_a += β (r_a − π·r). Left: the two
  // paths on the probability simplex. Right: the expected reward against the iteration, log scale.
  L.register("npg-simplex", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { b: 5, beta: 1, tween: null };
    const show = knobs(root, S, 2);
    const N = 2000, rw = [0, 0.6, 1];
    let runs, hits, t = 1, key = "", acc = 0;
    const soft = th => { const m = Math.max(...th), e = th.map(v => Math.exp(v - m)), z = sum(e); return e.map(v => v / z); };
    function compute() {
      runs = [false, true].map(nat => {
        const th = [S.b, 0, 0], P = [];
        for (let i = 0; i <= N; i++) { const p = soft(th), j = p[0] * rw[0] + p[1] * rw[1] + p[2] * rw[2]; P.push([p, j]); for (let a = 0; a < 3; a++) th[a] += S.beta * (nat ? 1 : p[a]) * (rw[a] - j); }
        return P;
      });
      hits = runs.map(P => { const i = P.findIndex(q => q[1] > 0.95); return i < 0 ? null : i; });
    }
    wire(root, S, { replay: () => { t = 1; } });
    function draw() {
      const k2 = `${S.b}|${S.beta}`; if (k2 !== key) { key = k2; compute(); t = 1; }
      const P = panes(cv, { frac: 0.42, wide: 0.44, narrow: 1.1 }), k = P.k, a = P.a;
      const side = Math.min(a.w - 40, (a.h - 60) / 0.87), cx = a.x + a.w / 2, base = a.y + a.h - 26, top = base - side * 0.866;
      const V = [[cx - side / 2, base], [cx + side / 2, base], [cx, top]];
      const at = p => [p[0] * V[0][0] + p[1] * V[1][0] + p[2] * V[2][0], p[0] * V[0][1] + p[1] * V[1][1] + p[2] * V[2][1]];
      label(k, "the policy on the simplex", a.x + 6, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      k.strokeStyle = C.muted; k.lineWidth = 1.2; k.beginPath(); V.forEach((v, i) => i ? k.lineTo(v[0], v[1]) : k.moveTo(v[0], v[1])); k.closePath(); k.stroke();
      label(k, "r = 0", V[0][0], V[0][1] + 14, { align: "center", size: 11 }); label(k, "r = 0.6", V[1][0], V[1][1] + 14, { align: "center", size: 11 }); label(k, "r = 1 (best)", V[2][0], V[2][1] - 10, { align: "center", size: 11, color: C.ink });
      const cols = [C.muted, C.accent];
      runs.forEach((R, m) => {
        k.strokeStyle = cols[m]; k.lineWidth = 2.2; k.beginPath();
        for (let i = 0; i <= t; i++) { const [x, y] = at(R[i][0]); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
        const [x, y] = at(R[t][0]); dot(k, x, y, 4.5, cols[m], null);
      });
      const B = boxIn(P.b, 0, Math.log10(N), 0, 1, 40, 26, 14, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 0.6, 1], fx: v => String(10 ** v), fy: v => fmt(v, 1), xl: "iteration (log scale) →", grid: true });
      label(k, "expected reward J = π·r", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      const lx = i => Math.log10(Math.max(1, i));
      runs.forEach((R, m) => { path(k, B, R.slice(1, t + 1).map((q, i) => [lx(i + 1), q[1]]), cols[m], 2.2); });
      label(k, "plain gradient", B.left + B.width, B.Y(0.3), { align: "right", size: 11, color: C.muted });
      label(k, "natural gradient", B.left + B.width, B.Y(0.3) + 16, { align: "right", size: 11, color: C.accent });
      const h = v => v === null ? `not within ${N}` : `<b>${v}</b>`;
      out.innerHTML = `start: π(worst) = ${fmt(runs[0][0][0][0], 3)} · iterations to J > 0.95: plain ${h(hits[0])}, natural ${h(hits[1])} · the plain step on action a is scaled by π(a), so an action that is almost never taken is almost never raised; the natural step is not`;
    }
    return { el: root, tick(dt) { if (dt > 0 && t < N) { acc += dt; while (acc > 30 && t < N) { acc -= 30; t = Math.min(N, t + Math.max(1, Math.floor(t * 0.05))); } } stepTween(S, dt, show); draw(); } };
  });
  // ---------- MCTS · UCT and PUCT on a two-move game with a trap ----------
  // The root player picks A, B or C; the opponent replies with one of three moves; the game then
  // ends with a win for the root player with the probability shown at the leaf. Minimax: B (0.5).
  // A looks best on average (0.72) but the opponent can answer it with 0.3. Each simulation picks
  // a root child and a reply by the tree policy, samples the outcome, and backs it up.
  //   flat: uniform choices at both levels, choose the root move with the highest mean;
  //   UCT:  W/N + c √(ln N / N_a), unvisited first; PUCT: Q + c P_a √N / (1 + N_a), unvisited Q = 0.5,
  //   with a root prior that favours B (good) or A (bad); the opponent's prior is uniform.
  L.register("mcts-tree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { c: 1, mode: root.dataset.mode || "uct", tween: null };
    const show = knobs(root, S, 1);
    const LEAF = [[0.95, 0.9, 0.3], [0.6, 0.55, 0.5], [0.4, 0.45, 0.35]], NAMES = ["A", "B", "C"];
    const PRIOR = { good: [0.15, 0.7, 0.15], bad: [0.7, 0.15, 0.15] }, M = 2000;
    let hist, seed = 1, key = "", t = 1, acc = 0;
    function pick(N, W, prior, flip, r) {
      const tot = sum(N);
      if (S.mode === "flat") return Math.floor(r() * 3);
      if (S.mode === "uct") {
        const u = N.findIndex(n => n === 0); if (u >= 0) return u;
        return argmax(N.map((n, i) => { const q = W[i] / n; return (flip ? 1 - q : q) + S.c * Math.sqrt(Math.log(tot) / n); }));
      }
      return argmax(N.map((n, i) => { const q = n ? W[i] / n : 0.5; return (flip ? 1 - q : q) + S.c * prior[i] * Math.sqrt(Math.max(tot, 1)) / (1 + n); }));
    }
    function compute() {
      const r = rng(seed * 97 + 5), N0 = [0, 0, 0], W0 = [0, 0, 0], N1 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], W1 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      hist = [{ N0: N0.slice(), W0: W0.slice(), N1: N1.map(v => v.slice()), W1: W1.map(v => v.slice()) }];
      const pr = PRIOR[S.mode] || [1 / 3, 1 / 3, 1 / 3];
      for (let i = 1; i <= M; i++) {
        const a = pick(N0, W0, pr, false, r), b = pick(N1[a], W1[a], [1 / 3, 1 / 3, 1 / 3], true, r), z = r() < LEAF[a][b] ? 1 : 0;
        N0[a]++; W0[a] += z; N1[a][b]++; W1[a][b] += z;
        hist.push({ N0: N0.slice(), W0: W0.slice(), N1: N1.map(v => v.slice()), W1: W1.map(v => v.slice()) });
      }
    }
    wire(root, S, { reset: () => { seed++; key = ""; } }, () => { key = ""; });
    const choice = h => S.mode === "flat" ? argmax(h.N0.map((n, i) => n ? h.W0[i] / n : -1)) : argmax(h.N0);
    function draw() {
      const k2 = `${S.c}|${S.mode}|${seed}`; if (k2 !== key) { key = k2; compute(); t = 1; }
      const h = hist[t], P = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.45 }), k = P.k, a = P.a;
      const cols = [C.data, C.accent, C.muted];
      label(k, `the search tree after ${t} simulation${t === 1 ? "" : "s"}`, a.x + 6, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const y0 = a.y + 36, y1 = a.y + a.h * 0.5, y2 = a.y + a.h - (P.narrow ? 70 : 56), rx = a.x + a.w / 2, fs = P.narrow ? 10 : 11;
      const cx = i => a.x + a.w * (i + 0.5) / 3, lx = (i, j) => a.x + a.w * (i * 3 + j + 0.5) / 9;
      const wid = n => 1 + 9 * Math.sqrt(n / Math.max(1, t));
      for (let i = 0; i < 3; i++) {
        k.strokeStyle = alpha(cols[i], 0.85); k.lineWidth = wid(h.N0[i]); k.beginPath(); k.moveTo(rx, y0); k.lineTo(cx(i), y1); k.stroke();
        for (let j = 0; j < 3; j++) { k.strokeStyle = alpha(cols[i], 0.6); k.lineWidth = wid(h.N1[i][j]); k.beginPath(); k.moveTo(cx(i), y1); k.lineTo(lx(i, j), y2); k.stroke(); }
      }
      dot(k, rx, y0, 7, C.ink, null); label(k, "you move", rx + 12, y0, { base: "middle", size: 11 });
      for (let i = 0; i < 3; i++) {
        dot(k, cx(i), y1, 7, cols[i], null);
        const m = h.N0[i] ? fmt(h.W0[i] / h.N0[i], 2) : "–";
        k.fillStyle = alpha(C.panel, 0.88); k.fillRect(cx(i) - 38, y1 - 37, 76, 30);
        label(k, `${NAMES[i]} · N ${h.N0[i]}`, cx(i), y1 - 28, { align: "center", size: fs, color: C.ink }); label(k, `mean ${m}`, cx(i), y1 - 14, { align: "center", size: fs });
        for (let j = 0; j < 3; j++) {
          const x = lx(i, j), worst = LEAF[i][j] === Math.min(...LEAF[i]);
          k.fillStyle = worst ? alpha(cols[i], 0.25) : "transparent"; k.strokeStyle = C.muted; k.lineWidth = 1; const bw = Math.min(30, a.w / 9 - 5); k.beginPath(); k.rect(x - bw / 2, y2 + 2, bw, 18); k.fill(); k.stroke();
          label(k, fmt(LEAF[i][j], 2), x, y2 + 11, { align: "center", base: "middle", size: P.narrow ? 9.5 : 10.5, color: C.ink });
          label(k, String(h.N1[i][j]), x, y2 + 32, { align: "center", base: "middle", size: 10 });
        }
      }
      if (P.narrow) { label(k, "leaf: P(you win); shaded: opponent's best reply", a.x + a.w / 2, a.y + a.h - 16, { align: "center", size: 10 }); label(k, "numbers below the leaves: visits", a.x + a.w / 2, a.y + a.h - 2, { align: "center", size: 10 }); }
      else label(k, "leaf: P(you win) · shaded: best reply · below: visits", a.x + a.w / 2, a.y + a.h - 2, { align: "center", size: 10.5 });
      const B = boxIn(P.b, 0, Math.log10(M), 0, 1, 40, 26, 22, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 0.5, 1], fx: v => String(10 ** v), fy: v => fmt(v, 1), xl: "simulations (log scale) →", grid: true });
      label(k, "share of root visits", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      for (let i = 0; i < 3; i++) {
        const pts = []; for (let s2 = 1; s2 <= t; s2++) pts.push([Math.log10(s2), hist[s2].N0[i] / s2]);
        path(k, B, pts, cols[i], 2.2);
      }
      const ly = [0, 1, 2].map(i => [B.Y(h.N0[i] / t) - 7, i]).sort((p, q) => p[0] - q[0]);
      for (let j = 1; j < 3; j++) ly[j][0] = Math.max(ly[j][0], ly[j - 1][0] + 13);
      ly.forEach(([y, i]) => label(k, NAMES[i], B.X(Math.log10(t)) + 5, y + 7, { size: 11, color: cols[i], base: "middle" }));
      const ch = choice(h);
      out.innerHTML = `after <b>${t}</b> simulations the search plays <b>${NAMES[ch]}</b> ${S.mode === "flat" ? "(highest mean)" : "(most visits)"} · minimax move B, value 0.5 · A averages 0.72 over random replies, but the opponent answers it with 0.3${S.mode === "flat" ? " · flat Monte Carlo never learns the reply, so it falls for A" : ""}`;
    }
    return { el: root, tick(dt) { if (dt > 0 && t < M) { acc += dt; while (acc > 40 && t < M) { acc -= 40; t = Math.min(M, t + Math.max(1, Math.floor(t * 0.04))); } } stepTween(S, dt, show); draw(); } };
  });
  // ---------- Soft actor–critic · the Boltzmann policy and soft value iteration ----------
  // Left: one state with a continuous action a in [-2, 2] and a two-peaked Q(a); the maximum-entropy
  // optimal policy is π(a) ∝ exp(Q(a)/α), and the soft value is V = α log ∫ exp(Q/α) da.
  // Right: the chapter's 5 × 5 gridworld (goal +1 at the top right, −0.04 per step, γ = 0.95), solved
  // by soft value iteration at the same α; arrows have length π(a|s).
  L.register("soft-boltzmann", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { alpha: 0.03, tween: null };
    const show = knobs(root, S, 3);
    const Qa = a => Math.exp(-((a - 1) ** 2) / 0.08) + 0.8 * Math.exp(-((a + 0.8) ** 2) / 0.3);
    const n = 5, MV = [[-1, 0], [0, 1], [1, 0], [0, -1]], GOAL = 4;   // goal cell index (row 0, col 4)
    let key = "", grid;
    function solve(al) {
      const V = new Array(n * n).fill(0), Q = [];
      const step = (i, m) => { const r = Math.floor(i / n), c = i % n, r2 = r + MV[m][0], c2 = c + MV[m][1]; return (r2 < 0 || r2 >= n || c2 < 0 || c2 >= n) ? i : r2 * n + c2; };
      for (let it = 0; it < 1500; it++) {
        for (let i = 0; i < n * n; i++) {
          if (i === GOAL) { V[i] = 0; continue; }
          const q = MV.map((_, m) => { const j = step(i, m); return (j === GOAL ? 1 : -0.04) + (j === GOAL ? 0 : 0.95 * V[j]); });
          const mx = Math.max(...q); V[i] = mx + al * Math.log(sum(q.map(v => Math.exp((v - mx) / al)))); Q[i] = q;
        }
      }
      return { V, pi: Q.map(q => { if (!q) return null; const mx = Math.max(...q), e = q.map(v => Math.exp((v - mx) / al)), z = sum(e); return e.map(v => v / z); }) };
    }
    function draw() {
      if (`${S.alpha}` !== key) { key = `${S.alpha}`; grid = solve(S.alpha); }
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.35 }), k = P.k, al = S.alpha;
      const B = boxIn(P.a, -2, 2, 0, 1.25, 34, 26, 12, 34);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [0, 0.5, 1], fy: v => fmt(v, 1), xl: "action a →" });
      label(k, P.narrow ? "one state: π(a) ∝ exp(Q(a)/α)" : "one state: Q(a) and the policy π ∝ exp(Q/α)", B.left, P.a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const M = 400, xs = Array.from({ length: M + 1 }, (_, i) => -2 + 4 * i / M), qm = Math.max(...xs.map(Qa));
      const w = xs.map(a => Math.exp((Qa(a) - qm) / al)), Z = sum(w) * 4 / M, dens = w.map(v => v / Z);
      const dmax = Math.max(...dens), sc = 1.15 / Math.max(dmax, 1.15);
      k.fillStyle = alpha(C.accent, 0.25); k.beginPath(); k.moveTo(B.X(-2), B.Y(0)); xs.forEach((a, i) => k.lineTo(B.X(a), B.Y(dens[i] * sc))); k.lineTo(B.X(2), B.Y(0)); k.fill();
      path(k, B, xs.map((a, i) => [a, dens[i] * sc]), C.accent, 2);
      L.curve(k, B, Qa, -2, 2, C.ink, 2);
      label(k, "Q(a)", B.X(1) + 8, B.Y(1) - 4, { size: 11, color: C.ink });
      label(k, "π(a)" + (sc < 1 ? " (scaled)" : ""), B.X(-0.8), B.Y(Math.min(1.15, dens[Math.round((1.2) / 4 * M)] * sc)) - 8, { align: "center", size: 11, color: C.accent });
      const Vs = qm + al * Math.log(Z), H = -sum(dens.map(d => d > 0 ? d * Math.log(d) : 0)) * 4 / M, EQ = sum(dens.map((d, i) => d * Qa(xs[i]))) * 4 / M;
      const pLeft = sum(dens.filter((_, i) => xs[i] < 0.1)) * 4 / M;
      // right: grid
      const b = P.b, cs = Math.min((b.w - 20) / n, (b.h - 46) / n), gx = b.x + (b.w - cs * n) / 2, gy = b.y + 28;
      label(k, "5 × 5 grid, soft value iteration, same α", b.x + 4, b.y + 8, { size: 12, color: C.ink, base: "middle" });
      for (let i = 0; i < n * n; i++) {
        const r = Math.floor(i / n), c = i % n, x = gx + c * cs, y = gy + r * cs;
        k.strokeStyle = C.line || C.muted; k.lineWidth = 1; k.strokeRect(x, y, cs, cs);
        if (i === GOAL) { k.fillStyle = alpha(C.good || C.accent, 0.35); k.fillRect(x + 1, y + 1, cs - 2, cs - 2); label(k, "+1", x + cs / 2, y + cs / 2, { align: "center", base: "middle", size: 12, color: C.ink }); continue; }
        if (i === 20) { k.fillStyle = alpha(C.data, 0.15); k.fillRect(x + 1, y + 1, cs - 2, cs - 2); }
        const cx = x + cs / 2, cy = y + cs / 2;
        grid.pi[i].forEach((p, m) => { const L2 = p * cs * 0.42; if (L2 < 1.5) return; const ex = cx + MV[m][1] * L2, ey = cy + MV[m][0] * L2; k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath(); k.moveTo(cx, cy); k.lineTo(ex, ey); k.stroke(); arrowHead(k, ex, ey, Math.atan2(MV[m][0], MV[m][1]), 6, C.data); });
      }
      label(k, "start", gx + 4, gy + n * cs + 14, { size: 11 });
      out.innerHTML = `α = ${fmt(al, 3)} · one state: soft value V = <b>${fmt(Vs, 3)}</b> against max Q = ${fmt(qm, 3)}, differential entropy ${fmt(H, 2)} nats, E[Q] = ${fmt(EQ, 3)}, mass on the lower peak ${fmt(pLeft, 2)} · grid: the per-step entropy bonus is worth up to α log 4 = ${fmt(al * Math.log(4), 3)}${al * Math.log(4) > 0.04 ? ", more than the 0.04 step cost, so the policy stops hurrying to the goal" : ""}`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Offline RL · extrapolation error ----------
  // One state, a continuous action a in [-2, 2], true Q(a) = 1 − (a − 0.5)². The dataset holds n
  // actions drawn uniformly from [−0.5, 1] with returns Q(a) + noise (sd 0.3). A polynomial of the
  // chosen degree is fitted by least squares; greedy action selection over all actions picks wherever
  // the fit happens to be highest, usually outside the data; restricted to the data's range it is safe.
  L.register("extrapolation-fit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { deg: 3, n: 30, tween: null };
    const show = knobs(root, S, 0);
    const Qt = a => 1 - (a - 0.5) ** 2, lo = -0.5, hi = 1;
    let seed = 1, key = "", pts, w;
    function solve(A, b) {                       // Gaussian elimination with partial pivoting
      const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
      for (let c = 0; c < n; c++) {
        let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
        [M[c], M[p]] = [M[p], M[c]];
        for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
      }
      const x = new Array(n).fill(0);
      for (let r = n - 1; r >= 0; r--) { let v = M[r][n]; for (let k = r + 1; k < n; k++) v -= M[r][k] * x[k]; x[r] = v / M[r][r]; }
      return x;
    }
    function fit() {
      const r = rng(seed * 131 + 7), d = Math.round(S.deg), n = Math.round(S.n);
      pts = []; for (let i = 0; i < n; i++) { const a = lo + (hi - lo) * r(); pts.push([a, Qt(a) + 0.3 * L.gauss(r)]); }
      const A = [], b = [];
      for (let i = 0; i <= d; i++) { A.push([]); b.push(sum(pts.map(([a, y]) => y * a ** i))); for (let j = 0; j <= d; j++) A[i].push(sum(pts.map(([a]) => a ** (i + j))) + (i === j ? 1e-6 : 0)); }
      w = solve(A, b);
    }
    wire(root, S, { resample: () => { seed++; key = ""; } });
    const qh = a => sum(w.map((c, i) => c * a ** i));
    function draw() {
      const k2 = `${Math.round(S.deg)}|${Math.round(S.n)}|${seed}`; if (k2 !== key) { key = k2; fit(); }
      const { k, W, H } = L.fit(cv, cv.clientWidth < 600 ? 0.85 : 0.42);
      const xs = []; for (let i = 0; i <= 400; i++) xs.push(-2 + i / 100);
      const all = xs.map(qh), top = Math.min(6, Math.max(2, ...all)), bot = Math.max(-6, Math.min(-3, ...all));
      const B = L.box(-2, 2, bot, top, 44, 28, W - 60, H - 64);
      k.fillStyle = alpha(C.accent, 0.1); k.fillRect(B.X(lo), B.top, B.X(hi) - B.X(lo), B.height);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [Math.ceil(bot), 0, 1, Math.floor(top)], fy: v => fmt(v, 0), xl: "action a →", grid: true });
      label(k, "data range", (B.X(lo) + B.X(hi)) / 2, B.top + 12, { align: "center", size: 11, color: C.accent });
      L.curve(k, B, Qt, -2, 2, C.ink, 2);
      path(k, B, xs.map((a, i) => [a, Math.max(bot, Math.min(top, all[i]))]), C.data, 2.2, [6, 4]);
      pts.forEach(([a, y]) => dot(k, B.X(a), B.Y(y), 3, alpha(C.ink, 0.6), null));
      const iU = all.indexOf(Math.max(...all));
      let iC = -1; xs.forEach((a, i) => { if (a >= lo && a <= hi && (iC < 0 || all[i] > all[iC])) iC = i; });
      [[iU, C.bad || C.data, "greedy over all actions"], [iC, C.accent, "greedy within the data"]].forEach(([i, col, nm], j) => {
        const a = xs[i]; k.strokeStyle = col; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(a), B.top + 20); k.lineTo(B.X(a), B.top + B.height); k.stroke();
        const right = B.X(a) + 8 + 7 * nm.length > B.left + B.width; label(k, nm, B.X(a) + (right ? -6 : 6), B.top + 30 + 14 * j, { align: right ? "right" : "left", size: 11, color: col });
      });
      label(k, W < 500 ? "solid: true Q · dashed: fit · dots: data" : "solid: true Q · dashed: fitted Q · dots: the dataset", B.left, 12, { size: 11, base: "middle" });
      out.innerHTML = `greedy over all actions picks a = <b>${fmt(xs[iU], 2)}</b>: fitted Q ${fmt(all[iU], 2)}, true Q <b>${fmt(Qt(xs[iU]), 2)}</b> · within the data it picks a = ${fmt(xs[iC], 2)}: fitted ${fmt(all[iC], 2)}, true <b>${fmt(Qt(xs[iC]), 2)}</b> · the best possible is 1 at a = 0.5`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Imitation · compounding error, behaviour cloning against DAgger ----------
  // The chapter's road: lanes −10..10, the expert steers to the centre, a learned policy errs with
  // probability ε in lanes it has labels for and drifts outwards to the ditch in lanes it has none for.
  // Behaviour cloning has labels only for the centre (the expert never leaves it); DAgger has labels for
  // every lane its own runs reached. Exact distributions over lanes, propagated step by step.
  L.register("compounding", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eps: 0.02, T: 200, tween: null };
    const show0 = knobs(root, S, 3), tOut = root.querySelector('[data-out="T"]'), show = () => { show0(); if (tOut) tOut.textContent = String(Math.round(S.T)); };
    root.querySelectorAll('input[data-k="T"]').forEach(el => el.addEventListener("input", () => { if (tOut) tOut.textContent = String(Math.round(S.T)); }));
    show();
    const K = 10, n = 2 * K + 1;
    let key = "", runs;
    function simulate(labelled, eps, T) {
      let p = new Array(n).fill(0); p[K] = 1; const P = [p], cost = [0];
      for (let t = 0; t < T; t++) {
        const q = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          if (!p[i]) continue;
          const lane = i - K, good = -Math.sign(lane), mv = (a, pa) => { q[Math.min(n - 1, Math.max(0, i + a))] += p[i] * pa; };
          if (labelled[i]) [-1, 0, 1].forEach(a => mv(a, a === good ? 1 - eps : eps / 2)); else mv(Math.sign(lane), 1);
        }
        cost.push(cost[t] + 1 - p[K]); p = q; P.push(p);
      }
      return { P, cost };
    }
    function draw() {
      const eps = S.eps, T = Math.round(S.T), k2 = `${eps}|${T}`;
      if (k2 !== key) { key = k2; const bcL = new Array(n).fill(false); bcL[K] = true; const all = new Array(n).fill(true); runs = [simulate(bcL, eps, T), simulate(all, eps, T)]; }
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2 }), k = P.k, a = P.a;
      label(k, P.narrow ? "behaviour cloning: lane against time" : "behaviour cloning: where the car is (lane against time)", a.x + 4, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const gx = a.x + 46, gy = a.y + 24, gw = a.w - 56, gh = a.h - 58, cw = gw / T, ch = gh / n;
      for (let t = 0; t <= T; t += Math.max(1, Math.floor(T / 200))) for (let i = 0; i < n; i++) {
        const v = runs[0].P[t][i]; if (v < 1e-4) continue;
        k.fillStyle = alpha(i === K ? C.accent : C.data, Math.min(1, 0.15 + 0.85 * Math.sqrt(v))); k.fillRect(gx + t * cw, gy + i * ch, Math.max(cw * Math.max(1, Math.floor(T / 200)), 1), ch);
      }
      k.strokeStyle = C.muted; k.lineWidth = 1; k.strokeRect(gx, gy, gw, gh);
      label(k, "ditch", gx - 4, gy + ch / 2, { align: "right", base: "middle", size: 10 }); label(k, "centre", gx - 4, gy + (K + 0.5) * ch, { align: "right", base: "middle", size: 10 }); label(k, "ditch", gx - 4, gy + gh - ch / 2, { align: "right", base: "middle", size: 10 });
      label(k, "time →", gx + gw, gy + gh + 16, { align: "right", size: 11 });
      const ymax = Math.max(runs[0].cost[T], 1) * 1.05, B = boxIn(P.b, 0, T, 0, ymax, 44, 26, 14, 34);
      axes(k, B, { xs: [0, Math.round(T / 2), T], ys: [0, +fmt(ymax / 2, 0), +fmt(ymax, 0)], fy: v => fmt(v, 0), xl: "steps T →", grid: true });
      label(k, "expected steps off the centre lane", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      path(k, B, runs[0].cost.map((c, t) => [t, c]), C.data, 2.2);
      path(k, B, runs[1].cost.map((c, t) => [t, c]), C.accent, 2.2);
      path(k, B, runs[0].cost.map((_, t) => [t, Math.min(ymax, eps * t * t / 2)]), C.muted, 1.5, [5, 4]);
      label(k, "behaviour cloning", B.X(T) - 4, B.Y(runs[0].cost[T]) + 14, { align: "right", size: 11, color: C.data });
      label(k, "DAgger", B.X(T) - 4, B.Y(runs[1].cost[T]) - 8, { align: "right", size: 11, color: C.accent });
      const xl = Math.min(T * 0.45, Math.sqrt(2 * ymax * 0.6 / eps)); label(k, "εT²/2", B.X(xl) - 6, B.Y(Math.min(ymax, eps * xl * xl / 2)) - 4, { size: 11, color: C.muted, align: "right" });
      out.innerHTML = `T = ${T}, ε = ${fmt(eps, 3)} · behaviour cloning <b>${fmt(runs[0].cost[T], 1)}</b> steps off the centre (εT²/2 = ${fmt(eps * T * T / 2, 1)}) · DAgger <b>${fmt(runs[1].cost[T], 1)}</b> (εT = ${fmt(eps * T, 1)}) · one mistake sends the cloned policy into lanes it never saw, and it never comes back`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
  // ---------- Exploration · a combination lock, dithering against deep exploration ----------
  // The chapter's lock: states 0..N-1, one hidden "right" action per state moves on (cost 0.01/N), the
  // other ends the episode with reward 0; moving on from the last state opens the lock (reward 1).
  // Tabular Q-learning (γ = 0.99, step size 0.5) with ε-greedy (ε = 0.1, Q = 0), optimism (Q starts at 1,
  // plus a count bonus 0.1/√n) and an ensemble of 10 Q-tables with N(0, 1) random priors and bootstrap
  // masks, one sampled per episode. All three run on the same lock for up to 1,000 episodes.
  L.register("deep-lock", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { N: 12, agent: root.dataset.agent || "optimism", tween: null };
    const show = knobs(root, S, 0);
    const AG = ["eps", "optimism", "ensemble"], NAME = { eps: "ε-greedy", optimism: "optimism", ensemble: "random-prior ensemble" }, M = 1000;
    let seed = 1, key = "", runs, t = 1, acc = 0;
    function run(N, agent) {
      const r = rng(seed * 7919 + 13), good = Array.from({ length: N }, () => r() < 0.5 ? 0 : 1);
      const H = agent === "ensemble" ? 10 : 1, Q = [], P = [];
      for (let h = 0; h < H; h++) { Q.push([]); P.push([]); for (let s = 0; s <= N; s++) { const q0 = agent === "optimism" && s < N ? 1 : 0; Q[h].push([q0, q0]); P[h].push(agent === "ensemble" && s < N ? [L.gauss(r), L.gauss(r)] : [0, 0]); } }
      const n = Array.from({ length: N }, () => [0, 0]), depth = [0], visits = [new Array(N).fill(0)];
      let opened = null;
      for (let ep = 1; ep <= M; ep++) {
        const h = Math.floor(r() * H); let s = 0, d = 0;
        const vis = visits[ep - 1].slice();
        while (true) {
          vis[s]++;
          const q = [Q[h][s][0] + P[h][s][0], Q[h][s][1] + P[h][s][1]];
          let a = q[0] > q[1] ? 0 : q[1] > q[0] ? 1 : (r() < 0.5 ? 0 : 1);
          if (agent === "eps" && r() < 0.1) a = r() < 0.5 ? 0 : 1;
          n[s][a]++;
          let s2, rew, done = false;
          if (a === good[s]) { s2 = s + 1; d = s2; if (s2 === N) { opened = ep; break; } rew = -0.01 / N; }
          else { s2 = N; rew = 0; done = true; }
          const rb = rew + (agent === "optimism" ? 0.1 / Math.sqrt(n[s][a]) : 0);
          for (let k = 0; k < H; k++) {
            if (H > 1 && r() < 0.5) continue;
            const nxt = done ? 0 : Math.max(Q[k][s2][0] + P[k][s2][0], Q[k][s2][1] + P[k][s2][1]);
            Q[k][s][a] += 0.5 * (rb + 0.99 * nxt - P[k][s][a] - Q[k][s][a]);
          }
          if (done) break; s = s2;
        }
        depth.push(d); visits.push(vis);
        if (opened) break;
      }
      return { depth, visits, opened };
    }
    wire(root, S, { reset: () => { seed++; key = ""; } }, () => {});
    function draw() {
      const N = Math.round(S.N), k2 = `${N}|${seed}`;
      if (k2 !== key) { key = k2; runs = {}; AG.forEach(g => { runs[g] = run(N, g); }); t = 1; acc = 0; }
      const R = runs[S.agent], last = R.depth.length - 1, te = Math.min(t, last);
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2 }), k = P.k, a = P.a, cols = { eps: C.muted, optimism: C.accent, ensemble: C.data };
      label(k, `${NAME[S.agent]}: episode ${te}${R.opened && te === last ? " · the lock opens" : ""}`, a.x + 4, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const perRow = P.narrow ? Math.min(N + 1, 10) : Math.min(N + 1, 13), rows = Math.ceil((N + 1) / perRow);
      const bw = Math.min(40, (a.w - 16) / perRow), rh = Math.min(64, (a.h - 100) / rows), gy = a.y + Math.max(40, (a.h - rows * rh - 40) / 2);
      const vis = R.visits[te], vmax = Math.max(1, ...R.visits[last]), dep = R.depth[te];
      for (let s = 0; s <= N; s++) {
        const x = a.x + 8 + (s % perRow) * bw, y = gy + Math.floor(s / perRow) * rh, sz = bw - 6;
        if (s === N) {
          const open = R.opened && te === last;
          k.fillStyle = open ? alpha(C.good, 0.5) : alpha(C.line, 0.3); k.strokeStyle = open ? C.good : C.muted; k.lineWidth = 1.5;
          k.beginPath(); k.rect(x, y, sz, sz); k.fill(); k.stroke();
          label(k, "+1", x + sz / 2, y + sz / 2, { align: "center", base: "middle", size: 11, color: C.ink });
          continue;
        }
        const v = vis[s], f = v ? Math.log(1 + v) / Math.log(1 + vmax) : 0;
        k.fillStyle = v ? alpha(cols[S.agent] === C.muted ? C.data : cols[S.agent], 0.12 + 0.7 * f) : "transparent";
        k.strokeStyle = s <= dep ? C.ink : alpha(C.muted, 0.6); k.lineWidth = s <= dep ? 2 : 1;
        k.beginPath(); k.rect(x, y, sz, sz); k.fill(); k.stroke();
        if (sz > 18) label(k, String(s), x + sz / 2, y + sz / 2, { align: "center", base: "middle", size: 10, color: C.ink });
      }
      const ly = gy + rows * rh + 6;
      label(k, "shading: visits so far (log scale)", a.x + 4, ly, { size: 10.5 });
      label(k, "dark outline: this episode's path", a.x + 4, ly + 15, { size: 10.5 });
      label(k, `deepest state reached so far: ${Math.max(...R.depth.slice(0, te + 1))} of ${N}`, a.x + 4, ly + 33, { size: 11, color: C.ink });
      const B = boxIn(P.b, 0, Math.log10(M), 0, N, 40, 26, 22, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, Math.round(N / 2), N], fx: v => String(10 ** v), fy: v => fmt(v, 0), xl: "episodes (log scale) →", grid: true });
      label(k, "deepest state reached so far", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      const ends = [];
      AG.forEach(g => {
        const D = runs[g].depth, upto = Math.min(t, D.length - 1), pts = []; let best = 0;
        for (let e = 1; e <= upto; e++) { best = Math.max(best, D[e]); if (runs[g].opened === e) best = N; pts.push([Math.log10(e), best]); pts.push([Math.log10(e + 1), best]); }
        if (pts.length) { path(k, B, pts, cols[g], g === S.agent ? 2.8 : 1.6); ends.push([B.Y(best) - 7, g, B.X(pts[pts.length - 1][0])]); }
      });
      ends.sort((p, q) => p[0] - q[0]); for (let j = 1; j < ends.length; j++) ends[j][0] = Math.max(ends[j][0], ends[j - 1][0] + 13);
      ends.forEach(([y, g, x]) => label(k, NAME[g].split(" ")[0], Math.min(x + 4, B.X(3) - 50), y, { size: 11, color: cols[g], base: "middle" }));
      const res = AG.map(g => `${NAME[g]} ${runs[g].opened ? `opens it at episode <b>${runs[g].opened}</b>` : "<b>has not opened it</b> in 1,000 episodes"}`).join(" · ");
      out.innerHTML = `N = ${N} · ${res}`;
    }
    return { el: root, tick(dt) { if (dt > 0 && t < M) { acc += dt; while (acc > 40 && t < M) { acc -= 40; t = Math.min(M, t + Math.max(1, Math.floor(t * 0.03))); } } stepTween(S, dt, show); draw(); } };
  });
  // ---------- Multi-agent · learning dynamics in a zero-sum matrix game ----------
  // The chapter's rock-paper-scissors with rock beating scissors for 2. Both players learn in self-play
  // with Hedge (multiplicative weights, rate η), regret matching or fictitious play, from the code's
  // starting strategies. Left: the row player's current strategy (trail) and running average on the
  // simplex, with the equilibrium (1/4, 5/12, 1/3). Right: exploitability of the current and the average
  // strategies against rounds, on log axes.
  L.register("rps-dynamics", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: 0.1, rule: root.dataset.rule || "hedge", tween: null };
    const show = knobs(root, S, 2);
    const A = [[0, -1, 2], [1, 0, -1], [-1, 1, 0]], XS = [0.25, 5 / 12, 1 / 3], T = 5000, NAME = { hedge: "Hedge", rm: "regret matching", fp: "fictitious play" };
    const mv = (M, y) => M.map(r => r[0] * y[0] + r[1] * y[1] + r[2] * y[2]);
    const colT = x => [0, 1, 2].map(j => -(A[0][j] * x[0] + A[1][j] * x[1] + A[2][j] * x[2]));
    const expl = (x, y) => Math.max(...mv(A, y)) + Math.max(...colT(x));
    let key = "", H, t = 1, acc = 0;
    function compute() {
      let x = [0.5, 0.25, 0.25], y = [0.25, 0.5, 0.25];
      const gx = [0, 0, 0], gy = [0, 0, 0], rx = [0, 0, 0], ry = [0, 0, 0], sx = [0, 0, 0], sy = [0, 0, 0], cx = x.slice(), cy = y.slice();
      H = [];
      const norm = v => { const m = Math.max(...v), e = v.map(u => Math.exp(S.eta * (u - m))), z = sum(e); return e.map(u => u / z); };
      const rm = r => { const p = r.map(u => Math.max(u, 0)), z = sum(p); return z > 0 ? p.map(u => u / z) : [1 / 3, 1 / 3, 1 / 3]; };
      const onehot = i => [0, 1, 2].map(j => j === i ? 1 : 0);
      for (let i = 1; i <= T; i++) {
        for (let j = 0; j < 3; j++) { sx[j] += x[j]; sy[j] += y[j]; }
        const ax = sx.map(v => v / i), ay = sy.map(v => v / i);
        H.push({ x, ax, e: expl(x, y), ea: expl(ax, ay) });
        const ux = mv(A, y), uy = colT(x);
        if (S.rule === "hedge") { for (let j = 0; j < 3; j++) { gx[j] += ux[j]; gy[j] += uy[j]; } x = norm(gx); y = norm(gy); }
        else if (S.rule === "rm") { const vx = ux[0] * x[0] + ux[1] * x[1] + ux[2] * x[2], vy = uy[0] * y[0] + uy[1] * y[1] + uy[2] * y[2]; for (let j = 0; j < 3; j++) { rx[j] += ux[j] - vx; ry[j] += uy[j] - vy; } x = rm(rx); y = rm(ry); }
        else { const zx = sum(cx), zy = sum(cy); x = onehot(argmax(mv(A, cy.map(v => v / zy)))); y = onehot(argmax(colT(cx.map(v => v / zx)))); for (let j = 0; j < 3; j++) { cx[j] += x[j]; cy[j] += y[j]; } }
      }
    }
    wire(root, S, { replay: () => { t = 1; acc = 0; } }, () => { key = ""; });
    function draw() {
      const k2 = `${S.rule}|${S.eta}`; if (k2 !== key) { key = k2; compute(); t = 1; acc = 0; }
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.5 }), k = P.k, a = P.a, h = H[t - 1];
      label(k, P.narrow ? `${NAME[S.rule]}: row player, round ${t}` : `${NAME[S.rule]}: the row player's strategy, round ${t}`, a.x + 4, a.y + 8, { size: 12, color: C.ink, base: "middle" });
      const side = Math.min(a.w - 70, (a.h - (P.narrow ? 104 : 90)) / 0.866), cxm = a.x + a.w / 2, top = a.y + 44, base = top + side * 0.866;
      const V = [[cxm, top], [cxm - side / 2, base], [cxm + side / 2, base]], NM = ["rock", "paper", "scissors"];
      const pt = p => [p[0] * V[0][0] + p[1] * V[1][0] + p[2] * V[2][0], p[0] * V[0][1] + p[1] * V[1][1] + p[2] * V[2][1]];
      k.strokeStyle = C.muted; k.lineWidth = 1; k.beginPath(); V.forEach(([px, py], i) => i ? k.lineTo(px, py) : k.moveTo(px, py)); k.closePath(); k.stroke();
      label(k, NM[0], V[0][0], V[0][1] - 10, { align: "center", size: 11 }); label(k, NM[1], V[1][0], V[1][1] + 16, { align: "center", size: 11 }); label(k, NM[2], V[2][0], V[2][1] + 16, { align: "center", size: 11 });
      const from = Math.max(0, t - 400);
      for (let i = from + 1; i < t; i++) { const [x0, y0] = pt(H[i - 1].x), [x1, y1] = pt(H[i].x); k.strokeStyle = alpha(C.data, 0.15 + 0.75 * (i - from) / (t - from)); k.lineWidth = 1.5; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); }
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); for (let i = 0; i < t; i++) { const [px, py] = pt(H[i].ax); i ? k.lineTo(px, py) : k.moveTo(px, py); } k.stroke();
      const [ex, ey] = pt(XS); k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(ex - 6, ey - 6); k.lineTo(ex + 6, ey + 6); k.moveTo(ex + 6, ey - 6); k.lineTo(ex - 6, ey + 6); k.stroke();
      dot(k, ...pt(h.x), 5, C.data, null); dot(k, ...pt(h.ax), 5, C.accent, null);
      if (P.narrow) { label(k, "blue: current strategy · orange: average", a.x + a.w / 2, a.y + a.h - 18, { align: "center", size: 10.5 }); label(k, "×: equilibrium", a.x + a.w / 2, a.y + a.h - 4, { align: "center", size: 10.5 }); }
      else label(k, "blue: current strategy · orange: average · ×: equilibrium", a.x + a.w / 2, a.y + a.h - 4, { align: "center", size: 10.5 });
      const B = boxIn(P.b, 0, Math.log10(T), -3, 0.6, 44, 26, 22, 34);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [-3, -2, -1, 0], fx: v => String(10 ** v), fy: v => v === 0 ? "1" : `10${["⁻³", "⁻²", "⁻¹"][v + 3]}`, xl: "rounds (log scale) →", grid: true });
      label(k, "exploitability (log scale)", B.left, P.b.y + 8, { size: 12, color: C.ink, base: "middle" });
      const lg = v => Math.max(-3, Math.min(0.6, Math.log10(Math.max(v, 1e-6))));
      const step = Math.max(1, Math.floor(t / 600)), p1 = [], p2 = [];
      for (let i = 1; i <= t; i += step) { p1.push([Math.log10(i), lg(H[i - 1].e)]); p2.push([Math.log10(i), lg(H[i - 1].ea)]); }
      path(k, B, p1, C.data, 1.6); path(k, B, p2, C.accent, 2.4);
      label(k, "current", B.X(Math.log10(t)) - 4, B.Y(lg(h.e)) + (lg(h.e) > -0.2 ? 18 : -9), { align: "right", size: 11, color: C.data });
      label(k, "average", B.X(Math.log10(t)) - 4, B.Y(lg(h.ea)) + 15, { align: "right", size: 11, color: C.accent });
      out.innerHTML = `${NAME[S.rule]}${S.rule === "hedge" ? `, η = ${fmt(S.eta, 2)}` : ""} · round ${t} · exploitability: current strategies <b>${fmt(h.e, 3)}</b>, average strategies <b>${fmt(h.ea, 4)}</b> · equilibrium (¼, 5⁄12, ⅓), value 1⁄12`;
    }
    return { el: root, tick(dt) { if (dt > 0 && t < T) { acc += dt; while (acc > 30 && t < T) { acc -= 30; t = Math.min(T, t + Math.max(1, Math.floor(t * 0.02))); } } stepTween(S, dt, show); draw(); } };
  });
})();
