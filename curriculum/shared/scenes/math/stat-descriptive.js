// Scenes for describing data (math/statistics/descriptive-statistics).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve, path, dot } = L;

  const quant = (s, p) => { const h = (s.length - 1) * p, i = Math.floor(h); return s[i] + (h - i) * ((s[i + 1] ?? s[i]) - s[i]); };
  const summ = a => {
    const s = [...a].sort((x, y) => x - y), n = s.length, m = a.reduce((t, v) => t + v, 0) / n;
    const sd = Math.sqrt(a.reduce((t, v) => t + (v - m) ** 2, 0) / (n - 1));
    const med = quant(s, 0.5), q1 = quant(s, 0.25), q3 = quant(s, 0.75);
    const mad = quant(a.map(v => Math.abs(v - med)).sort((x, y) => x - y), 0.5);
    return { m, sd, med, q1, q3, iqr: q3 - q1, mad, min: s[0], max: s[n - 1] };
  };

  // ---------- drag the founder's salary: mean and SD follow, median and IQR don't ----------
  L.register("dsrobust", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const base = [42, 45, 48, 50, 52, 55, 58, 60, 65];
    const S = { top: 400 };
    knobs(root, S, 0);
    let B = null;
    L.drag(cv, {
      hit: (x, y) => (B && Math.abs(x - B.X(S.top)) < 18 && Math.abs(y - B.dotY) < 22 ? "top" : null),
      move: (_, x) => { S.top = Math.max(0, Math.min(500, B.inv(x))); const el = root.querySelector("input[data-k=top]"); if (el) el.value = S.top; const o = root.querySelector("[data-out=top]"); if (o) o.textContent = fmt(S.top, 0); },
    });
    function draw() {
      const data = [...base, S.top], st = summ(data);
      const { k, a, b } = panes(cv, { frac: 0.62, wide: 0.42, narrow: 1.0 });
      const A = boxIn(a, 0, 500, 0, 3, 14, 10, 14, 36);
      axes(k, A, { xs: [0, 100, 200, 300, 400, 500], fx: v => fmt(v, 0), xl: "salary (thousands)" });
      B = { X: A.X, inv: px => (px - A.left) / A.width * 500, dotY: A.Y(2.2) };
      // Dots, stacked when they collide.
      const seen = {};
      data.forEach((v, i) => {
        const key = Math.round(A.X(v) / 7); seen[key] = (seen[key] || 0) + 1;
        const y = A.Y(2.2) - (seen[key] - 1) * 9, isTop = i === data.length - 1;
        dot(k, A.X(v), isTop ? A.Y(2.2) : y, isTop ? 7 : 4.5, isTop ? C.accent : C.data, isTop ? C.ink : null, 1.5);
      });
      label(k, "drag me", A.X(S.top), A.Y(2.2) - 14, { align: "center", size: 11, color: C.accent });
      // Box plot.
      const yb = A.Y(1.0), h = 22, fence = st.q3 + 1.5 * st.iqr;
      const whiskHi = Math.max(...data.filter(v => v <= fence)), whiskLo = Math.min(...data.filter(v => v >= st.q1 - 1.5 * st.iqr));
      k.strokeStyle = C.ink; k.lineWidth = 1.4;
      k.strokeRect(A.X(st.q1), yb - h / 2, A.X(st.q3) - A.X(st.q1), h);
      k.beginPath(); k.moveTo(A.X(st.med), yb - h / 2); k.lineTo(A.X(st.med), yb + h / 2);
      k.moveTo(A.X(whiskLo), yb); k.lineTo(A.X(st.q1), yb); k.moveTo(A.X(st.q3), yb); k.lineTo(A.X(whiskHi), yb); k.stroke();
      data.filter(v => v > fence || v < st.q1 - 1.5 * st.iqr).forEach(v => dot(k, A.X(v), yb, 4, null, C.bad, 1.6));
      label(k, "box plot", A.left + 4, yb + h / 2 + 16, { size: 11 });
      // Mean and median markers.
      const mark = (v, col, txt, right) => { k.strokeStyle = col; k.lineWidth = 2; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(A.X(v), A.top + 16); k.lineTo(A.X(v), A.Y(1.7)); k.stroke(); k.setLineDash([]); label(k, txt, A.X(v) + (right ? 4 : -4), A.top + 12, { size: 11, color: col, align: right ? "left" : "right" }); };
      const medLeft = st.med <= st.m; mark(st.med, C.good || C.ink, "median", !medLeft); mark(st.m, C.bad, "mean", medLeft);
      // Right: the five numbers as bars, mean/SD against median/IQR/MAD.
      const rows = [["mean", st.m, C.bad], ["median", st.med, C.good || C.ink], ["SD", st.sd, C.bad], ["IQR", st.iqr, C.good || C.ink], ["MAD", st.mad, C.good || C.ink]];
      let y = b.y + 16; const mx = 200;
      label(k, "summaries (thousands)", b.x, y, { size: 12, color: C.ink }); y += 22;
      for (const [nm, v, col] of rows) {
        label(k, nm, b.x, y + 11, { size: 11 });
        k.fillStyle = alpha(col, 0.7); const w = Math.min(1, v / mx) * (b.w - 110); k.fillRect(b.x + 52, y, w, 14);
        label(k, fmt(v, 1), b.x + 58 + w, y + 11, { size: 11, color: C.ink }); y += 26;
      }
      out.innerHTML = `Nine salaries from 42 to 65, plus one you control at <b>${fmt(S.top, 0)}</b>. Mean <b>${fmt(st.m, 1)}</b>, median <b>${fmt(st.med, 1)}</b>; SD <b>${fmt(st.sd, 1)}</b>, IQR <b>${fmt(st.iqr, 1)}</b>, MAD <b>${fmt(st.mad, 1)}</b>. `
        + (S.top > st.q3 + 1.5 * st.iqr ? "It lies beyond Q3 + 1.5·IQR, so the box plot flags it (red circle). " : "")
        + "Move it from 0 to 500: the mean and SD follow it without limit, the median moves by at most one step.";
    }
    root.querySelector("input[data-k=top]")?.addEventListener("input", draw);
    return { el: root, tick() { draw(); } };
  });

  // ---------- Anscombe's quartet ----------
  const X = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
  const Q = [
    [X, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]],
    [X, [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]],
    [X, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]],
    [[8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]],
  ];
  const ranks = a => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); let i = 0; while (i < o.length) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let t = i; t <= j; t++) r[o[t][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  const corr = (x, y) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return { r: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, icpt: my - sxy / sxx * mx, mx, my, vx: sxx / (n - 1), vy: syy / (n - 1) }; };
  L.register("dsanscombe", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { set: 1 };
    wire(root, S);
    function draw() {
      const [x, y] = Q[S.set - 1], st = corr(x, y), sp = corr(ranks(x), ranks(y)).r;
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.1 });
      const A = boxIn(a, 2, 20, 2, 14);
      axes(k, A, { xs: [4, 8, 12, 16, 20], ys: [4, 8, 12], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "x", yl: "y", grid: true });
      curve(k, A, t => st.icpt + st.slope * t, 2, 20, C.accent, 2);
      x.forEach((v, i) => dot(k, A.X(v), A.Y(y[i]), 5, C.data, C.panel, 1.5));
      // Right: the summary table, identical across the four sets.
      const rows = [["mean x", fmt(st.mx, 2)], ["var x", fmt(st.vx, 2)], ["mean y", fmt(st.my, 2)], ["var y", fmt(st.vy, 2)], ["Pearson r", fmt(st.r, 3)], ["line", `y = ${fmt(st.icpt, 2)} + ${fmt(st.slope, 3)}x`], ["Spearman ρ", fmt(sp, 3)]];
      let yy = b.y + 18;
      label(k, `Dataset ${["I", "II", "III", "IV"][S.set - 1]}`, b.x, yy, { size: 13, color: C.ink }); yy += 24;
      rows.forEach(([nm, v], i) => { label(k, nm, b.x, yy, { size: 12, color: i === 6 ? C.accent : C.muted }); label(k, v, b.x + 96, yy, { size: 12, color: i === 6 ? C.accent : C.ink }); yy += 21; });
      const story = ["a noisy straight line, the case the summaries were made for", "a smooth curve: a perfect fit by a parabola, badly described by a line", "a perfect line plus one outlier, which drags the slope and lowers r", "no relationship at all except one high-leverage point that creates the whole correlation"][S.set - 1];
      out.innerHTML = `Dataset ${["I", "II", "III", "IV"][S.set - 1]}: ${story}. The first six summaries agree across all four datasets to two decimals; only Spearman's rank correlation (in orange) and the picture tell them apart.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Simpson's paradox: who gets which patients ----------
  L.register("dssimpson", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = { A: [81 / 87, 192 / 263], B: [234 / 270, 55 / 80] };
    const S = { wA: 263 / 350, wB: 80 / 350 };
    knobs(root, S, 2);
    function draw() {
      const pA = (1 - S.wA) * r.A[0] + S.wA * r.A[1], pB = (1 - S.wB) * r.B[0] + S.wB * r.B[1];
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.1 });
      // Left: success rate by group and pooled, as dot pairs.
      const A = boxIn(a, 0, 3, 0.5, 1);
      axes(k, A, { ys: [0.5, 0.6, 0.7, 0.8, 0.9, 1], fy: v => fmt(v * 100, 0) + "%", grid: true });
      const groups = [["small", r.A[0], r.B[0]], ["large", r.A[1], r.B[1]], ["pooled", pA, pB]];
      groups.forEach(([nm, va, vb], i) => {
        const cx = A.X(i + 0.5);
        dot(k, cx - 12, A.Y(va), 7, C.accent); dot(k, cx + 12, A.Y(vb), 7, C.data);
        label(k, nm, cx, A.top + A.height + 15, { align: "center", size: 11 });
        label(k, va > vb ? "A" : "B", cx, A.Y(Math.max(va, vb)) - 14, { align: "center", size: 12, color: va > vb ? C.accent : C.data });
      });
      label(k, "● A (open surgery)", A.left + 6, A.Y(0.5) - 22, { size: 11, color: C.accent });
      label(k, "● B (keyhole)", A.left + 6, A.Y(0.5) - 7, { size: 11, color: C.data });
      // Right: pooled rate of A against the share of A's patients with large stones.
      const B = boxIn(b, 0, 1, 0.6, 1);
      axes(k, B, { xs: [0, 0.5, 1], ys: [0.6, 0.7, 0.8, 0.9, 1], fx: v => fmt(v, 1), fy: v => fmt(v * 100, 0) + "%", xl: "share of A's patients with large stones", grid: true });
      curve(k, B, w => (1 - w) * r.A[0] + w * r.A[1], 0, 1, C.accent, 2.2);
      curve(k, B, () => pB, 0, 1, C.data, 1.6, { dash: [5, 4] });
      dot(k, B.X(S.wA), B.Y(pA), 5, C.accent, C.ink, 1.2);
      label(k, "B pooled", B.left + B.width - 4, B.Y(pB) - 6, { align: "right", size: 11, color: C.data });
      out.innerHTML = `Within each group A beats B (93% vs 87%, 73% vs 69%). Pooled: A <b>${fmt(pA * 100, 1)}%</b>, B <b>${fmt(pB * 100, 1)}%</b>${pA < pB ? ", so B looks better" : ""}. `
        + `The pooled rate is a weighted average of the group rates, and the weights are the case mix: A got ${fmt(S.wA * 100, 0)}% hard cases, B ${fmt(S.wB * 100, 0)}%. Give both arms the same mix and the reversal disappears.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
