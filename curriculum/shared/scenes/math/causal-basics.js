// Scene for the causal-inference tour (math/statistics/causal-inference): a confounder biasing the naive
// comparison, Simpson's reversal as the case mix shifts, and collider bias from selection.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path } = L;
  const TAU = 2, BETA = -3;
  const RATE = { A: { small: 81 / 87, large: 192 / 263 }, B: { small: 234 / 270, large: 55 / 80 } };

  L.register("causalplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "confound", u: 0.7 };
    const g = rng(97), PTS = [];
    for (let i = 0; i < 20000; i++) PTS.push([gauss(g), gauss(g)]);
    const corrCurve = [];
    for (let c = -2.5; c <= 2.51; c += 0.1) {
      let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
      for (const [x, y] of PTS) if (x + y > c) { n++; sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y; }
      const ma = sa / n, mb = sb / n, r = (sab / n - ma * mb) / Math.sqrt((saa / n - ma * ma) * (sbb / n - mb * mb));
      corrCurve.push([c, r]);
    }
    knobs(root, S, 2);
    wire(root, S, {});
    const arrow = (k, x0, y0, x1, y1, w, col) => L.arrow(k, x0, y0, x1, y1, col, w, 9 + w);
    function node(k, x, y, t, sub) {
      L.dot(k, x, y, 22, C.panel, C.ink, 1.8);
      label(k, t, x, y, { align: "center", base: "middle", size: 15, color: C.ink });
      if (sub) label(k, sub, x, y + 36, { align: "center", size: 11, color: C.muted });
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.55 });
      if (S.mode === "confound") {
        const s = S.u, p1 = 0.5 + 0.45 * s, p0 = 0.5 - 0.45 * s; if (ou) ou.textContent = `${fmt(s, 2)}`;
        // P(Z = 1 | X = 1) and P(Z = 1 | X = 0) with P(Z = 1) = 1/2.
        const z1 = p1 / (p1 + p0), z0 = (1 - p1) / ((1 - p1) + (1 - p0));
        const naive = TAU + BETA * (z1 - z0);
        // Left: the causal graph.
        const cx = a.x + a.w / 2, top = a.y + 64, bot = a.y + a.h - 70;
        const Zp = [cx, top], Xp = [a.x + a.w * 0.2, bot], Yp = [a.x + a.w * 0.8, bot];
        arrow(k, Zp[0] - 16, Zp[1] + 18, Xp[0] + 12, Xp[1] - 20, 1 + 6 * s, alpha(C.accent, 0.4 + 0.6 * s));
        arrow(k, Zp[0] + 16, Zp[1] + 18, Yp[0] - 12, Yp[1] - 20, 4, alpha(C.accent, 0.9));
        arrow(k, Xp[0] + 26, Xp[1], Yp[0] - 26, Yp[1], 4, C.data);
        node(k, ...Zp, "Z", ""); node(k, ...Xp, "X", "treatment"); node(k, ...Yp, "Y", "outcome");
        label(k, "severity", Zp[0] + 30, Zp[1], { base: "middle", size: 11, color: C.muted });
        label(k, "effect +2", (Xp[0] + Yp[0]) / 2, Xp[1] - 10, { align: "center", size: 11, color: C.data });
        label(k, "−3", (Zp[0] + Yp[0]) / 2 + 14, (Zp[1] + Yp[1]) / 2 - 6, { size: 11, color: C.accent });
        label(k, `P(X=1 | severe) = ${fmt(p1, 2)}`, a.x + 4, a.y + 12, { size: 10, color: C.accent });
        label(k, `P(X=1 | mild) = ${fmt(p0, 2)}`, a.x + 4, a.y + 26, { size: 10, color: C.accent });
        label(k, "backdoor path: X ← Z → Y", cx, a.y + a.h - 18, { align: "center", size: 11, color: C.muted });
        // Right: estimates.
        const B = boxIn(b, -0.6, 2.6, -1, 2.6, 34, 18, 12, 38), w = 0.6 * (B.X(1) - B.X(0));
        axes(k, B, { xs: [], ys: [-1, 0, 1, 2], fy: v => fmt(v, 0), grid: true });
        const bars = [["true effect", TAU, C.data], ["naive", naive, C.accent], ["adjusted", TAU, C.ink]];
        bars.forEach(([t, v, col], i) => {
          k.fillStyle = alpha(col, 0.65); const y0 = B.Y(Math.max(0, v)), y1 = B.Y(Math.min(0, v));
          k.fillRect(B.X(i) - w / 2, y0, w, Math.max(1, y1 - y0));
          label(k, t, B.X(i), B.Y(-1) + 15, { align: "center", size: 11, color: C.ink });
          label(k, fmt(v, 2), B.X(i), (v >= 0 ? y0 - 6 : y1 + 14), { align: "center", size: 11, color: col });
        });
        label(k, "estimated effect of X on Y", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Severe cases (Z) are treated more often and do worse. Comparing treated with untreated gives E[Y | X=1] − E[Y | X=0] = 2 − 3 × (${fmt(z1, 2)} − ${fmt(z0, 2)}) = <b>${fmt(naive, 2)}</b>, mixing the treatment effect with the difference in severity. `
          + `Adjusting for Z, Σ<sub>z</sub> (E[Y | X=1, z] − E[Y | X=0, z]) P(z), blocks the backdoor path and recovers <b>2</b>. At strength 0 treatment is assigned at random and the naive comparison is already right.`;
      } else if (S.mode === "simpson") {
        const f = S.u, gB = 1 - f; if (ou) ou.textContent = `${Math.round(100 * f)}% large`;
        const oA = (1 - f) * RATE.A.small + f * RATE.A.large, oB = (1 - gB) * RATE.B.small + gB * RATE.B.large;
        // Left: stacked composition bars with stratum success rates.
        const A = boxIn(a, -0.6, 1.6, 0, 1, 34, 18, 12, 38), w = 0.55 * (A.X(1) - A.X(0));
        axes(k, A, { xs: [], ys: [0, 0.5, 1], fy: v => fmt(v, 1) });
        [["A", f, oA], ["B", gB, oB]].forEach(([t, lg, o], i) => {
          k.fillStyle = alpha(C.data, 0.35); k.fillRect(A.X(i) - w / 2, A.Y(1 - lg), w, A.Y(0) - A.Y(1 - lg));
          k.fillStyle = alpha(C.accent, 0.45); k.fillRect(A.X(i) - w / 2, A.Y(1), w, A.Y(1 - lg) - A.Y(1));
          if (1 - lg > 0.08) label(k, `small ${fmt(RATE[t].small * 100, 0)}%`, A.X(i), A.Y((1 - lg) / 2), { align: "center", base: "middle", size: 11, color: C.ink });
          if (lg > 0.08) label(k, `large ${fmt(RATE[t].large * 100, 0)}%`, A.X(i), A.Y(1 - lg / 2), { align: "center", base: "middle", size: 11, color: C.ink });
          label(k, `${t}: ${fmt(o * 100, 1)}%`, A.X(i), A.Y(0) + 15, { align: "center", size: 12, color: C.ink });
        });
        label(k, "case mix and success rate in each stratum", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: overall success against the share of large stones given to A.
        const B = boxIn(b, 0, 1, 0.66, 0.96, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 0.5, 1], ys: [0.7, 0.8, 0.9], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "share of A's patients with large stones", grid: true });
        curve(k, B, x => (1 - x) * RATE.A.small + x * RATE.A.large, 0, 1, C.accent, 2.4);
        curve(k, B, x => x * RATE.B.small + (1 - x) * RATE.B.large, 0, 1, C.data, 2.4);
        L.dot(k, B.X(f), B.Y(oA), 5.5, C.accent, C.panel, 2); L.dot(k, B.X(f), B.Y(oB), 5.5, C.data, C.panel, 2);
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(263 / 350), B.top); k.lineTo(B.X(263 / 350), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, "real data", B.X(263 / 350) + 4, B.top + 10, { size: 10, color: C.muted });
        label(k, "overall success: A (orange), B (blue)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `A beats B for small stones (93% vs 87%) and for large stones (73% vs 69%). Overall A scores <b>${fmt(oA * 100, 1)}%</b> and B <b>${fmt(oB * 100, 1)}%</b>${oA < oB ? ": B looks better, because A was given the hard cases" : ""}. `
          + `In the real kidney-stone study 75% of A's patients had large stones, and B won overall, 83% to 78%. Stone size causes both the choice of treatment and the outcome, so the stratified comparison is the causal one.`;
      } else {
        const c = -2 + 4 * S.u; if (ou) ou.textContent = `c = ${fmt(c, 1)}`;
        const A = boxIn(a, -3.2, 3.2, -3.2, 3.2, 34, 18, 12, 38);
        axes(k, A, { xs: [-3, 0, 3], ys: [-3, 0, 3], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "talent", grid: true });
        for (let i = 0; i < 700; i++) { const [x, y] = PTS[i], s = x + y > c; L.dot(k, A.X(x), A.Y(y), 2.4, s ? alpha(C.accent, 0.85) : alpha(C.muted, 0.35), s ? alpha(C.accent, 0.85) : alpha(C.muted, 0.35), 1); }
        k.strokeStyle = C.ink; k.lineWidth = 1.4; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(A.X(c + 3.2), A.Y(-3.2)); k.lineTo(A.X(c - 3.2), A.Y(3.2)); k.stroke(); k.setLineDash([]);
        label(k, "looks (vertical) · orange: selected, talent + looks > c", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, -2.5, 2.5, -1, 0.1, 40, 18, 12, 38);
        axes(k, B, { xs: [-2, -1, 0, 1, 2], ys: [-1, -0.5, 0], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "threshold c", grid: true });
        path(k, B, corrCurve, C.accent, 2.4);
        const r = corrCurve[Math.round((c + 2.5) / 0.1)][1];
        L.dot(k, B.X(c), B.Y(r), 6, C.accent, C.panel, 2);
        label(k, "correlation among the selected", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Talent and looks are independent in the population. Keep only those with talent + looks > ${fmt(c, 1)} (as a casting agent might) and, among them, the two are correlated at <b>${fmt(r, 2)}</b>: the less talented survivors must be better looking. `
          + `Selection is conditioning on a common effect, a collider, and it creates dependence that no causal link explains. The same mechanism produces Berkson's bias in hospital data.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
