// Scene for the optimal-stopping tour (math/probability/optimal-stopping): the secretary problem's cutoff rule,
// backward induction for a dice game (the Snell envelope), and Wald's sequential probability ratio test.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const NS = 100;
  const pSec = (n, r) => { if (r <= 1) return 1 / n; let s = 0; for (let i = r; i <= n; i++) s += 1 / (i - 1); return (r - 1) / n * s; };
  const SEC = Array.from({ length: NS }, (_, i) => pSec(NS, i + 1));
  const diceV = N => { const v = [0]; for (let k = 1; k <= N; k++) { const p = v[k - 1]; let s = 0; for (let f = 1; f <= 6; f++) s += Math.max(f, p); v.push(s / 6); } return v; };
  const P0 = 0.5, P1 = 0.6, UP = Math.log(P1 / P0), DN = Math.log((1 - P1) / (1 - P0)), A = Math.log(19), FIXED = 268;

  L.register("osplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "secretary", u: 0.37 };
    let seed = 2, sKey = "", sRun = null, tKey = "", tRuns = null, mKey = "", mRate = 0;
    function secRun() {
      if (sKey === String(seed)) return sRun;
      const g = rng(seed * 6007 + 1); sKey = String(seed);
      return (sRun = Array.from({ length: NS }, () => g()));
    }
    function secRate(r) {
      const key = `${r},${seed}`; if (key === mKey) return mRate;
      const g = rng(seed * 31 + r * 977); let win = 0; const R = 3000;
      for (let t = 0; t < R; t++) {
        let best = -1, bestPos = 0, pre = -1; const x = new Float64Array(NS);
        for (let i = 0; i < NS; i++) { x[i] = g(); if (x[i] > best) { best = x[i]; bestPos = i; } if (i < r - 1 && x[i] > pre) pre = x[i]; }
        let pick = NS - 1; for (let i = r - 1; i < NS; i++) if (x[i] > pre) { pick = i; break; }
        if (pick === bestPos) win++;
      }
      mKey = key; return (mRate = win / R);
    }
    function sprtRuns(p) {
      const key = `${p.toFixed(3)},${seed}`; if (key === tKey) return tRuns;
      const g = rng(seed * 4099 + Math.round(p * 1000)), runs = [];
      for (let r = 0; r < 600; r++) {
        let s = 0, n = 0; const pts = [[0, 0]];
        while (s > -A && s < A && n < 2000) { s += g() < p ? UP : DN; n++; if (r < 25) pts.push([n, s]); }
        runs.push({ n, up: s >= A, pts });
      }
      tKey = key; return (tRuns = runs);
    }
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      if (S.mode === "secretary") {
        const r = 1 + Math.round(S.u * (NS - 1)); if (ou) ou.textContent = `skip ${r - 1}`;
        // Left: one run, values in arrival order.
        const x = secRun(), Ax = boxIn(a, 0.5, NS + 0.5, 0, 1.05, 34, 18, 12, 38);
        axes(k, Ax, { xs: [1, 25, 50, 75, 100], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "candidate (arrival order)", grid: true });
        k.fillStyle = alpha(C.muted, 0.14); k.fillRect(Ax.X(0.5), Ax.top, Ax.X(r - 0.5) - Ax.X(0.5), Ax.height);
        let pre = -1; for (let i = 0; i < r - 1; i++) pre = Math.max(pre, x[i]);
        let pick = NS - 1; for (let i = r - 1; i < NS; i++) if (x[i] > pre) { pick = i; break; }
        const bestPos = x.indexOf(Math.max(...x));
        if (r > 1) { k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Ax.X(r - 0.5), Ax.Y(pre)); k.lineTo(Ax.X(NS + 0.5), Ax.Y(pre)); k.stroke(); k.setLineDash([]); }
        x.forEach((v, i) => L.dot(k, Ax.X(i + 1), Ax.Y(v), 2.6, i < r - 1 ? alpha(C.muted, 0.8) : C.data, null));
        L.dot(k, Ax.X(bestPos + 1), Ax.Y(x[bestPos]), 7, null, C.ink, 1.5);
        L.dot(k, Ax.X(pick + 1), Ax.Y(x[pick]), 5, C.accent, C.panel, 2);
        label(k, "skipped grey · hired orange · best ringed", Ax.left + 4, Ax.top - 4, { size: 11, color: C.muted });
        // Right: P(best) against the cutoff.
        const B = boxIn(b, 0, NS, 0, 0.45, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 25, 50, 75, 100], ys: [0, 0.2, 0.4], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "number skipped", grid: true });
        curve(k, B, s => (s <= 0 ? 0 : -(s / NS) * Math.log(s / NS)), 0.01, NS, C.ink, 1.6, { dash: [5, 4] });
        path(k, B, SEC.map((p, i) => [i, p]), C.accent, 2.6);
        L.dot(k, B.X(r - 1), B.Y(SEC[r - 1]), 6, C.accent, C.panel, 2);
        label(k, "P(hire the best) · limit −x log x dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const sim = secRate(r);
        out.innerHTML = `Skip ${r - 1}, then hire the first candidate better than all before. P(hire the best) = <b>${fmt(SEC[r - 1], 4)}</b> exactly; 3000 simulated runs give ${fmt(sim, 3)}. `
          + `In this run the rule ${pick === bestPos ? "<b>hired the best</b>" : (r - 1 > bestPos ? "skipped the best, so it fell through to the last candidate" : "hired someone good but not the best")}. The optimum is to skip 37, with P = 0.3710, close to 1/e.`;
      } else if (S.mode === "dice") {
        const N = 1 + Math.round(9 * S.u), v = diceV(N); if (ou) ou.textContent = `${N} roll${N > 1 ? "s" : ""}`;
        // Left: the value with k rolls left.
        const Ad = boxIn(a, 0.4, 10.6, 0, 6.2, 34, 18, 12, 38), w = 0.55 * (Ad.X(1) - Ad.X(0));
        axes(k, Ad, { xs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ys: [0, 2, 4, 6], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "rolls left", grid: true });
        for (let j = 1; j <= 10; j++) {
          const vv = diceV(j)[j]; k.fillStyle = j <= N ? alpha(C.accent, 0.8) : alpha(C.muted, 0.25);
          k.fillRect(Ad.X(j) - w / 2, Ad.Y(vv), w, Ad.Y(0) - Ad.Y(vv));
          if (j <= N) label(k, fmt(vv, 2), Ad.X(j), Ad.Y(vv) - 5, { align: "center", size: 9, color: C.accent });
        }
        label(k, "value of the game with k rolls left", Ad.left + 4, Ad.top - 4, { size: 11, color: C.muted });
        // Right: the rule as a grid: roll number (column) by face (row), keep in orange.
        const B = boxIn(b, 0.5, N + 0.5, 0.5, 6.5, 34, 18, 12, 38), cw = B.X(1) - B.X(0), ch = B.Y(0) - B.Y(1);
        axes(k, B, { xs: Array.from({ length: N }, (_, i) => i + 1), ys: [1, 2, 3, 4, 5, 6], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "roll number" });
        for (let i = 1; i <= N; i++) {
          const cont = v[N - i];
          for (let f = 1; f <= 6; f++) {
            const keep = i === N || f > cont + 1e-9;
            k.fillStyle = keep ? alpha(C.accent, 0.75) : alpha(C.muted, 0.18);
            k.fillRect(B.X(i) - cw / 2 + 1, B.Y(f) - ch / 2 + 1, cw - 2, ch - 2);
          }
        }
        label(k, "keep (orange) or roll again, by face", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `With up to ${N} roll${N > 1 ? "s" : ""}, the game is worth <b>${fmt(v[N], 4)}</b>. Work backwards: with one roll left the value is 3.5, and with k rolls left you keep a face only if it beats the value of the remaining k − 1. `
          + `${N > 1 ? `So on the first roll keep ${Math.floor(v[N - 1]) + 1} or more. ` : ""}The values form the Snell envelope: the smallest supermartingale above the reward.`;
      } else {
        const p = 0.4 + 0.3 * S.u, R = sprtRuns(p); if (ou) ou.textContent = `p = ${fmt(p, 2)}`;
        const nmax = 400, As = boxIn(a, 0, nmax, -A - 0.6, A + 0.6, 46, 18, 12, 38);
        axes(k, As, { xs: [0, 100, 200, 300, 400], ys: [-2.94, 0, 2.94], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "flips", grid: true });
        for (const y of [A, -A]) curve(k, As, () => y, 0, nmax, C.ink, 1.6, { dash: [5, 4] });
        R.slice(0, 25).forEach(r => path(k, As, r.pts.filter(q => q[0] <= nmax), alpha(r.up ? C.accent : C.data, 0.75), 1.4));
        label(k, "log-LR: accept 0.6 orange, 0.5 blue", As.left + 4, As.top - 4, { size: 11, color: C.muted });
        // Right: histogram of stopping times.
        const bins = 20, bw = 30, h = new Array(bins).fill(0); for (const r of R) h[Math.min(bins - 1, Math.floor(r.n / bw))]++;
        const hm = Math.max(...h) / R.length, B = boxIn(b, 0, bins * bw, 0, hm * 1.15, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 150, 300, 450, 600], ys: [0, +(hm / 2).toPrecision(2), +hm.toPrecision(2)], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "flips needed", grid: true });
        k.fillStyle = alpha(C.accent, 0.7); h.forEach((c, i) => { const y = c / R.length; k.fillRect(B.X(i * bw) + 0.5, B.Y(y), B.X(bw) - B.X(0) - 1, B.Y(0) - B.Y(y)); });
        k.strokeStyle = C.ink; k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(FIXED), B.top); k.lineTo(B.X(FIXED), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, `stopping time · fixed n = ${FIXED} dashed`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const acc = R.filter(r => r.up).length / R.length, en = R.reduce((s, r) => s + r.n, 0) / R.length;
        out.innerHTML = `The coin's true bias is ${fmt(p, 2)}. Each head adds log(0.6/0.5) = 0.182 and each tail log(0.4/0.5) = −0.223; stop at ±log 19 = ±2.94 for 5% errors. Over ${R.length} runs the test accepted p = 0.6 in <b>${fmt(100 * acc, 1)}%</b> and stopped after <b>${fmt(en, 0)}</b> flips on average, `
          + `against ${FIXED} for the best fixed-size test. ${Math.abs(p - 0.55) < 0.03 ? "Between the hypotheses the evidence accumulates slowly, and the test takes longest." : ""}`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
