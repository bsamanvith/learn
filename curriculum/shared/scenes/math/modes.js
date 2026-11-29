// Scene for the modes-of-convergence tour (math/probability/modes-of-convergence): the sweeping spotlight
// (in probability, not almost surely), the escaping spike (almost surely, not in mean), and Borel–Cantelli.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const ROWS = 12, NB = 4096;
  const lev = n => { const k = Math.floor(Math.log2(n)); return [k, n - 2 ** k]; };

  L.register("cvplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "sweep", u: 0.55 };
    let seed = 5, W = [], BC = [];
    function fresh() {
      const g = rng(seed++ * 6151 + 3);
      W = Array.from({ length: ROWS }, () => g()).sort((p, q) => p - q);
      BC = Array.from({ length: ROWS }, () => { const a = new Float32Array(NB + 1); for (let n = 1; n <= NB; n++) a[n] = g(); return a; });
    }
    fresh();
    knobs(root, S, 2);
    wire(root, S, { fresh });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.6 });
      if (S.mode === "sweep") {
        const n = Math.round(1 + 126 * S.u), [kk, j] = lev(n), lo = j / 2 ** kk, hi = (j + 1) / 2 ** kk;
        if (ou) ou.textContent = `n = ${n}`;
        // Left: raster of hits X_m(ω) = 1 for m ≤ n, one row per fixed ω.
        const A = boxIn(a, 0.5, 127.5, -0.5, ROWS - 0.5, 36, 18, 12, 38);
        axes(k, A, { xs: [1, 32, 64, 96, 127], ys: [], fx: v => fmt(v, 0), xl: "step m" });
        for (let s = 2; s <= 64; s *= 2) { k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(s - 0.5), A.top); k.lineTo(A.X(s - 0.5), A.top + A.height); k.stroke(); }
        const cw = Math.max(1.5, A.X(1) - A.X(0) - 0.6);
        W.forEach((w, r) => {
          label(k, `ω${r + 1}`, A.left - 4, A.Y(ROWS - 1 - r), { align: "right", base: "middle", size: 9, color: C.muted });
          for (let m = 1; m <= n; m++) { const [km, jm] = lev(m); if (w >= jm / 2 ** km && w < (jm + 1) / 2 ** km) { k.fillStyle = alpha(C.accent, 0.85); k.fillRect(A.X(m) - cw / 2, A.Y(ROWS - 1 - r) - 7, cw, 14); } }
        });
        k.strokeStyle = C.ink; k.lineWidth = 1.4; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(A.X(n), A.top); k.lineTo(A.X(n), A.top + A.height); k.stroke(); k.setLineDash([]);
        label(k, "when each fixed point ω is lit (one hit per sweep)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: the spotlight at step n on [0, 1], with the fixed points.
        const B = boxIn(b, 0, 1, 0, 1.2, 30, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "ω" });
        k.fillStyle = alpha(C.accent, 0.3); k.fillRect(B.X(lo), B.Y(1), B.X(hi) - B.X(lo), B.Y(0) - B.Y(1));
        k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath(); k.moveTo(B.X(0), B.Y(0)); k.lineTo(B.X(lo), B.Y(0)); k.lineTo(B.X(lo), B.Y(1)); k.lineTo(B.X(hi), B.Y(1)); k.lineTo(B.X(hi), B.Y(0)); k.lineTo(B.X(1), B.Y(0)); k.stroke();
        W.forEach(w => { const lit = w >= lo && w < hi; L.dot(k, B.X(w), B.Y(0), lit ? 5 : 3.5, lit ? C.accent : C.panel, lit ? C.accent : C.ink, 1.4); });
        label(k, `X_${n}(ω): the spotlight [${j}/${2 ** kk}, ${j + 1}/${2 ** kk})`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Step ${n} is position ${j + 1} of the sweep with width 1/${2 ** kk}, so P(X<sub>${n}</sub> = 1) = <b>${fmt(2 ** -kk, kk > 4 ? 4 : 3)}</b> → 0 and E|X<sub>n</sub>|<sup>p</sup> → 0: convergence <b>in probability</b> and in every L<sup>p</sup>. `
          + `But every sweep lights every point once, so each row keeps getting new hits: X<sub>n</sub>(ω) converges for <b>no</b> ω. Not almost surely.`;
      } else if (S.mode === "spike") {
        const r = 1.5 * S.u; if (ou) ou.textContent = `r = ${fmt(r, 2)}`;
        const NS = [2, 4, 8, 16, 32], ymax = Math.max(2.2, Math.min(32 ** r, 40) * 1.08);
        const A = boxIn(a, 0, 1, 0, ymax, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, +(ymax / 2).toFixed(ymax > 5 ? 0 : 1)], fx: v => fmt(v, 2), fy: v => fmt(v, ymax > 5 ? 0 : 1), xl: "ω", grid: true });
        NS.forEach((n, i) => {
          const h = Math.min(n ** r, ymax), col = alpha(i % 2 ? C.data : C.accent, 0.35 + 0.13 * i);
          k.fillStyle = col; k.fillRect(A.X(0), A.Y(h), A.X(1 / n) - A.X(0), A.Y(0) - A.Y(h));
          if (n ** r > ymax) label(k, `${fmt(n ** r, 0)}↑`, A.X(1 / n) + 2, A.top + 10, { size: 9, color: C.accent });
          else label(k, `n=${n}`, A.X(1 / n) + 3, A.Y(h) + 10, { size: 9, color: C.ink });
        });
        label(k, `X_n = n^r on [0, 1/n), 0 elsewhere (n = 2…32)`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: log2 of E X_n, E X_n^2 and P(X_n ≠ 0) against log2 n.
        const B = boxIn(b, 0, 10, -10, 10, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [-10, -5, 0, 5, 10], fx: v => String(2 ** v), fy: v => (v === 0 ? "1" : `2^${v}`), xl: "n (log scale)", grid: true });
        curve(k, B, t => -t, 0, 10, alpha(C.muted, 0.9), 1.6, { dash: [4, 4] });
        curve(k, B, t => (r - 1) * t, 0, 10, C.accent, 2.4);
        curve(k, B, t => (2 * r - 1) * t, 0, 10, C.data, 2.4);
        label(k, "E X_n (orange) · E X_n² (blue) · P(X_n ≠ 0) (dashed)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const l1 = r < 1 ? "→ 0, so in L¹" : r === 1 ? "= 1 for every n: not in L¹" : "→ ∞: not in L¹";
        const l2 = 2 * r < 1 ? "→ 0, so in L²" : "does not → 0: not in L²";
        out.innerHTML = `Every point ω > 0 is eventually outside [0, 1/n), so X<sub>n</sub> → 0 <b>almost surely</b> for every r. But E X<sub>n</sub> = n<sup>r−1</sup> ${l1}, and E X<sub>n</sub>² = n<sup>2r−1</sup> ${l2}. `
          + `At r = 1 the mass of the spike escapes to infinity: lim E X<sub>n</sub> = 1 but E lim X<sub>n</sub> = 0. The family is not uniformly integrable.`;
      } else {
        const s = 0.5 + 2 * S.u; if (ou) ou.textContent = `s = ${fmt(s, 2)}`;
        const lg = Math.log2(NB);
        const A = boxIn(a, 0, lg, -0.5, ROWS - 0.5, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 3, 6, 9, 12], ys: [], fx: v => String(2 ** v), xl: "n (log scale)" });
        const cnt = [];
        BC.forEach((U, r) => {
          label(k, `run ${r + 1}`, A.left - 4, A.Y(ROWS - 1 - r), { align: "right", base: "middle", size: 9, color: C.muted });
          const p = [[0, 0]]; let c = 0;
          for (let n = 1; n <= NB; n++) if (U[n] < n ** -s) { c++; const x = Math.log2(n); p.push([x, c]); k.fillStyle = alpha(C.accent, 0.85); k.fillRect(A.X(x) - 1.2, A.Y(ROWS - 1 - r) - 7, 2.4, 14); }
          p.push([lg, c]); cnt.push(p);
        });
        label(k, `independent events, P(A_n) = n^−${fmt(s, 2)}: ticks where A_n happens`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const ex = []; let e = 0; for (let n = 1, i = 0; n <= NB; n++) { e += n ** -s; if (n === 2 ** i || n === NB) { ex.push([Math.log2(n), e]); i++; } }
        const ymax = Math.max(4, ...cnt.map(p => p[p.length - 1][1]), e) * 1.1;
        const B = boxIn(b, 0, lg, 0, ymax, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 3, 6, 9, 12], ys: [0, Math.round(ymax / 2), Math.round(ymax / 1.1)], fx: v => String(2 ** v), fy: v => fmt(v, 0), xl: "n (log scale)", grid: true });
        cnt.forEach(p => { const st = []; for (let i = 0; i < p.length; i++) { if (i) st.push([p[i][0], p[i - 1][1]]); st.push(p[i]); } path(k, B, st, alpha(C.accent, 0.45), 1.2); });
        path(k, B, ex, C.ink, 2.4);
        label(k, "events so far in each run · line: Σ P(A_k)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const tot = cnt.reduce((t, p) => t + p[p.length - 1][1], 0) / ROWS;
        out.innerHTML = `Σ<sub>n≤${NB}</sub> P(A<sub>n</sub>) = <b>${fmt(e, 2)}</b>; the runs average <b>${fmt(tot, 2)}</b> events. `
          + (s > 1 ? `For s > 1 the series converges, so by the <b>first</b> Borel–Cantelli lemma only finitely many A<sub>n</sub> happen: the ticks stop and the counts level off.`
            : `For s ≤ 1 the series diverges and the events are independent, so by the <b>second</b> lemma infinitely many happen: the counts keep climbing, like ${s === 1 ? "log n" : "n<sup>1−s</sup>"}.`);
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
