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
})();
