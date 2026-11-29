// Scene for the conditional-probability tour (math/probability/conditional-probability): 10,000 people,
// a test with given sensitivity and specificity, and what a positive result is worth at each base rate.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve } = L;
  const N = 10000, COLS = 100;
  const post = (p, se, fpr) => p * se / (p * se + (1 - p) * fpr);

  L.register("cpbayes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { prev: 1, sens: 90, spec: 95, m: 1 };
    knobs(root, S, 1);
    wire(root, S, {});
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.7 });
      const p = S.prev / 100, se = (S.sens / 100) ** S.m, fpr = (1 - S.spec / 100) ** S.m;
      const nSick = Math.round(N * p), nTP = Math.round(N * p * se), nFP = Math.round(N * (1 - p) * fpr);
      // Left: 10,000 people, the sick first, coloured by their test result.
      const cell = Math.min((a.w - 4) / COLS, (a.h - 26) / (N / COLS)), gx = a.x + (a.w - cell * COLS) / 2, gy = a.y + 2;
      const g = Math.max(cell, 1.2);
      for (let i = 0; i < N; i++) {
        const sick = i < nSick, pos = sick ? i < nTP : i - nSick < nFP;
        k.fillStyle = sick ? (pos ? C.accent : alpha(C.accent, 0.3)) : (pos ? C.data : alpha(C.muted, 0.14));
        k.fillRect(gx + (i % COLS) * cell, gy + Math.floor(i / COLS) * cell, g - (cell > 3 ? 0.6 : 0), g - (cell > 3 ? 0.6 : 0));
      }
      label(k, `10,000 people: ${nSick.toLocaleString()} sick, ${(nTP + nFP).toLocaleString()} test positive${S.m === 2 ? " twice" : ""}`, a.x + a.w / 2, gy + cell * N / COLS + 16, { align: "center", size: 11, color: C.muted });
      // Right, top: everyone who tested positive.
      const top = b.y + 6, bw = b.w - 8, bh = 26, tot = nTP + nFP;
      label(k, "everyone who tested positive", b.x + 4, top, { base: "top", size: 11, color: C.ink });
      if (tot > 0) {
        const wTP = bw * nTP / tot;
        k.fillStyle = C.accent; k.fillRect(b.x + 4, top + 18, wTP, bh);
        k.fillStyle = C.data; k.fillRect(b.x + 4 + wTP, top + 18, bw - wTP, bh);
      }
      label(k, `${nTP.toLocaleString()} sick`, b.x + 4, top + 18 + bh + 14, { size: 11, color: C.accent });
      label(k, `${nFP.toLocaleString()} healthy`, b.x + 4 + bw, top + 18 + bh + 14, { align: "right", size: 11, color: C.data });
      // Right, bottom: P(sick | positive) against prevalence on a log scale.
      const B = boxIn({ x: b.x, y: top + bh + 40, w: b.w, h: b.y + b.h - (top + bh + 40) }, -4, Math.log10(0.5), 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [-4, -3, -2, -1], ys: [0, 0.5, 1], fx: v => ({ "-4": "0.01%", "-3": "0.1%", "-2": "1%", "-1": "10%" })[v], fy: v => fmt(v, 1), xl: "prevalence (log scale)", grid: true });
      const se1 = S.sens / 100, f1 = 1 - S.spec / 100;
      curve(k, B, x => post(10 ** x, se1, f1), -4, Math.log10(0.5), C.ink, S.m === 1 ? 2.4 : 1.4, { dash: S.m === 1 ? null : [5, 4] });
      curve(k, B, x => post(10 ** x, se1 * se1, f1 * f1), -4, Math.log10(0.5), C.ink, S.m === 2 ? 2.4 : 1.4, { dash: S.m === 2 ? null : [5, 4] });
      const pp = post(p, se, fpr);
      L.dot(k, B.X(Math.log10(p)), B.Y(pp), 5.5, C.accent, C.panel, 2);
      label(k, `${narrow ? "P(sick | +)" : "P(sick | positive)"} · dashed: ${S.m === 1 ? "two positives" : "one positive"}`, B.left + 6, B.top - 4, { size: 11, color: C.muted });
      // Odds form for the readout.
      const lr = se / fpr, po = p / (1 - p);
      out.innerHTML = `Prevalence <b>${fmt(S.prev, 1)}%</b>, sensitivity ${fmt(S.sens, 1)}%, specificity ${fmt(S.spec, 1)}% · P(sick | ${S.m === 2 ? "two positives" : "positive"}) = <b>${fmt(pp, 3)}</b>. `
        + `Odds form: prior odds ${fmt(po, 4)} × likelihood ratio ${fmt(lr, 1)} = posterior odds ${fmt(po * lr, 3)}. `
        + (pp < 0.5 ? "Most positives are false alarms, because healthy people vastly outnumber sick ones." : "Now a positive result more likely than not means the disease.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
