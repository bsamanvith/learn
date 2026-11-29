// Scenes for survival analysis (math/statistics/survival-analysis).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, dot } = L;

  // Kaplan–Meier steps from times t and indicators d: [[time, S], ...] starting at [0, 1], plus Greenwood SEs.
  function km(t, d) {
    const ev = [...new Set(t.filter((_, i) => d[i]))].sort((a, b) => a - b);
    let S = 1, gw = 0; const st = [[0, 1, 0]];
    ev.forEach(u => {
      const n = t.filter(x => x >= u).length, e = t.filter((x, i) => x === u && d[i]).length;
      S *= 1 - e / n; gw += n > e ? e / (n * (n - e)) : 0; st.push([u, S, S * Math.sqrt(gw)]);
    });
    return st;
  }
  const Sat = (st, t) => { let s = 1; for (const [u, v] of st) { if (u <= t) s = v; else break; } return s; };
  function stepPath(k, B, st, tmax, col, lw, dash) {
    const pts = []; let prev = 1;
    st.forEach(([u, s], i) => { if (u > tmax) return; if (i) { pts.push([u, prev]); } pts.push([u, s]); prev = s; });
    pts.push([tmax, prev]); path(k, B, pts, col, lw, dash);
  }

  // ---------- the leukaemia trial: swimmer plot and Kaplan–Meier ----------
  const TM = [6, 6, 6, 6, 7, 9, 10, 10, 11, 13, 16, 17, 19, 20, 22, 23, 25, 32, 32, 34, 35];
  const DM = [1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0];
  const TP = [1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23], DP = TP.map(() => 1);
  L.register("svkm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 10, method: "km" };
    knobs(root, S, 0);
    wire(root, S);
    const kmP = km(TP, DP), kmM = km(TM, DM);
    // Naive curves for 6-MP: event times only, or censored treated as relapses.
    const drop = km(TM.filter((_, i) => DM[i]), TM.filter((_, i) => DM[i]).map(() => 1));
    const asEv = km(TM, TM.map(() => 1));
    function draw() {
      root.querySelector('[data-out="t"]').textContent = String(S.t);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9 });
      // Left: swimmer plot.
      const A = boxIn(a, 0, 36, 0, 43, 64, 46, 12, 36);
      axes(k, A, { xs: [0, 10, 20, 30], fx: String, xl: "weeks", grid: false });
      const rows = [...TM.map((t, i) => ({ t, d: DM[i], g: 1 })), ...TP.map((t, i) => ({ t, d: DP[i], g: 0 }))];
      let atM = 0, atP = 0;
      rows.forEach((r, i) => {
        const y = A.Y(i < 21 ? 42 - i : 42 - i - 1), at = r.t >= S.t;
        if (at) { if (r.g) atM++; else atP++; }
        const col = r.g ? C.accent : C.data;
        k.strokeStyle = at ? col : alpha(col, 0.3); k.lineWidth = narrow ? (at ? 1.8 : 1.1) : (at ? 2.4 : 1.6);
        k.beginPath(); k.moveTo(A.X(0), y); k.lineTo(A.X(r.t), y); k.stroke();
        if (r.d) { const x = A.X(r.t); k.strokeStyle = at ? C.ink : alpha(C.ink, 0.45); k.lineWidth = 1.4; k.beginPath(); k.moveTo(x - 3, y - 3); k.lineTo(x + 3, y + 3); k.moveTo(x + 3, y - 3); k.lineTo(x - 3, y + 3); k.stroke(); }
        else dot(k, A.X(r.t), y, 3, C.panel || "#fff", at ? C.ink : alpha(C.ink, 0.45), 1.2);
      });
      label(k, "6-MP", A.left - 6, A.Y(32), { align: "right", base: "middle", size: 11, color: C.accent });
      label(k, "placebo", A.left - 6, A.Y(10), { align: "right", base: "middle", size: 11, color: C.data });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(S.t), A.top); k.lineTo(A.X(S.t), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, "× relapse   ○ censored   bold = at risk", a.x + 4, a.y + 13, { size: 11 });
      label(k, `at risk at week ${S.t}: 6-MP ${atM}, placebo ${atP}`, a.x + 4, a.y + 29, { size: 11, color: C.ink });
      // Right: survival curves.
      const B = boxIn(b, 0, 36, 0, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 10, 20, 30], ys: [0, 0.25, 0.5, 0.75, 1], fx: String, fy: v => fmt(v, 2), xl: "weeks", grid: true });
      const mcur = S.method === "km" ? kmM : S.method === "drop" ? drop : asEv;
      if (S.method === "km") {
        k.fillStyle = alpha(C.accent, 0.15); k.beginPath();
        const up = [], lo = []; let prev = kmM[0];
        kmM.forEach((s, i) => { if (i) { up.push([s[0], prev[1] + 1.96 * prev[2]]); lo.push([s[0], prev[1] - 1.96 * prev[2]]); } up.push([s[0], s[1] + 1.96 * s[2]]); lo.push([s[0], s[1] - 1.96 * s[2]]); prev = s; });
        up.push([35, prev[1] + 1.96 * prev[2]]); lo.push([35, prev[1] - 1.96 * prev[2]]);
        const cl = v => Math.min(1, Math.max(0, v));
        up.forEach(([x, y], i) => i ? k.lineTo(B.X(x), B.Y(cl(y))) : k.moveTo(B.X(x), B.Y(cl(y))));
        lo.reverse().forEach(([x, y]) => k.lineTo(B.X(x), B.Y(cl(y)))); k.closePath(); k.fill();
      }
      stepPath(k, B, kmP, 23, C.data, 2.2);
      stepPath(k, B, mcur, 35, C.accent, 2.6, S.method === "km" ? null : [6, 4]);
      if (S.method !== "km") stepPath(k, B, kmM, 35, alpha(C.accent, 0.4), 1.4);
      // Censoring ticks on the KM curve.
      if (S.method === "km") TM.forEach((t, i) => { if (!DM[i]) { const x = B.X(t), y = B.Y(Sat(kmM, t)); k.strokeStyle = C.accent; k.lineWidth = 1.4; k.beginPath(); k.moveTo(x, y - 5); k.lineTo(x, y + 5); k.stroke(); } });
      k.strokeStyle = alpha(C.ink, 0.6); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(B.X(0), B.Y(0.5)); k.lineTo(B.X(36), B.Y(0.5)); k.stroke(); k.setLineDash([]);
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(S.t), B.top); k.lineTo(B.X(S.t), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, S.method === "km" ? "Kaplan–Meier, 95% band for 6-MP" : S.method === "drop" ? "6-MP: censored children dropped (dashed)" : "6-MP: censored treated as relapse (dashed)", b.x + 4, b.y + 13, { size: 11 });
      label(k, "— 6-MP   — placebo", b.x + 4, b.y + 29, { size: 11 });
      const sM = Sat(mcur, S.t), sP = Sat(kmP, S.t);
      const nt = TM.filter(x => x >= S.t).length, et = TM.filter((x, i) => x === S.t && DM[i]).length;
      out.innerHTML = `Week ${S.t}: ${S.method === "km" ? "Kaplan–Meier" : S.method === "drop" ? "censored dropped" : "censored as relapse"} gives S = <b>${fmt(sM, 3)}</b> for 6-MP, placebo <b>${fmt(sP, 3)}</b>. `
        + (et && S.method === "km" ? `At this week ${et} of the ${nt} 6-MP children at risk relapsed, a factor ${nt - et}/${nt}. ` : "")
        + (S.method === "km" ? "Medians: 23 weeks on 6-MP, 8 on placebo." : S.method === "drop" ? "Dropping censored children keeps the early relapses and loses those who did well: too pessimistic." : "Counting censoring as relapse invents relapses: too pessimistic.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Cox model on simulated trials ----------
  L.register("svcox", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { hr: 0.5, fu: 2.5, seed: 1 };
    knobs(root, S, 2);
    const N = 100, K = 1.5;
    let key = "", D, F;
    function gen() {
      const R = rng(1300 + S.seed); D = [];
      for (let g = 0; g < 2; g++) for (let i = 0; i < N; i++) {
        const E = -Math.log(1 - R()), T = Math.pow(E / (g ? S.hr : 1), 1 / K), Cn = R() * S.fu;
        D.push({ t: Math.min(T, Cn), d: T <= Cn ? 1 : 0, x: g });
      }
      D.sort((p, q) => q.t - p.t); // descending, so risk sets are prefixes
      const pl = b => { let s0 = 0, l = 0; D.forEach(r => { s0 += Math.exp(b * r.x); if (r.d) l += b * r.x - Math.log(s0); }); return l; };
      const grid = []; for (let b = -3; b <= 1.5001; b += 0.02) grid.push([b, pl(b)]);
      // Newton for beta-hat.
      let b = 0;
      for (let it = 0; it < 30; it++) {
        let s0 = 0, s1 = 0, g = 0, h = 0;
        D.forEach(r => { const w = Math.exp(b * r.x); s0 += w; s1 += w * r.x; if (r.d) { const m = s1 / s0; g += r.x - m; h += m - m * m; } });
        if (h <= 0) break; b += g / h; if (Math.abs(b) > 8) break;
      }
      let s0 = 0, s1 = 0, h = 0, g0 = 0, i0 = 0, c0 = 0, c1 = 0;
      D.forEach(r => { const w = Math.exp(b * r.x); s0 += w; s1 += w * r.x; c0 += 1; c1 += r.x; if (r.d) { const m = s1 / s0; h += m - m * m; const m0 = c1 / c0; g0 += r.x - m0; i0 += m0 - m0 * m0; } });
      const lmax = pl(b);
      const ci = [grid.find(p => p[1] - lmax > -1.92), [...grid].reverse().find(p => p[1] - lmax > -1.92)];
      const tt = D.map(r => r.t);
      F = { b, se: 1 / Math.sqrt(h), grid, lmax, ci, lr: g0 * g0 / i0, cens: 1 - D.reduce((s, r) => s + r.d, 0) / D.length,
        km1: km(D.filter(r => r.x).map(r => r.t), D.filter(r => r.x).map(r => r.d)), km0: km(D.filter(r => !r.x).map(r => r.t), D.filter(r => !r.x).map(r => r.d)), tmax: Math.max(...tt) };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const kk = `${S.hr}|${S.fu}|${S.seed}`; if (kk !== key) { key = kk; gen(); }
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: KM by arm with the true curves.
      const xm = Math.max(1, Math.min(5, S.fu));
      const A = boxIn(a, 0, xm, 0, 1, 40, 46, 12, 36);
      const xt = xm <= 1.5 ? [0, 0.5, 1, 1.5] : xm <= 3 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5];
      axes(k, A, { xs: xt.filter(v => v <= xm), ys: [0, 0.5, 1], fx: v => fmt(v, v % 1 ? 1 : 0), fy: v => fmt(v, 1), xl: "time", grid: true });
      const tru = (c, col) => { const pts = []; for (let t = 0; t <= xm; t += xm / 120) pts.push([t, Math.exp(-c * Math.pow(t, K))]); path(k, A, pts, col, 1.2, [3, 4]); };
      tru(1, C.data); tru(S.hr, C.accent);
      stepPath(k, A, F.km0, Math.min(xm, F.tmax), C.data, 2.2);
      stepPath(k, A, F.km1, Math.min(xm, F.tmax), C.accent, 2.2);
      label(k, "Kaplan–Meier by arm, 100 each", a.x + 4, a.y + 13, { size: 11 });
      label(k, "— treated  — control  ··· truth", a.x + 4, a.y + 29, { size: 11 });
      // Right: profile of the partial log-likelihood.
      const B = boxIn(b, -3, 1.5, -6, 0.3, 40, 46, 12, 36);
      axes(k, B, { xs: [-3, -2, -1, 0, 1], ys: [-6, -4, -2, 0], fx: String, fy: String, xl: "β = log hazard ratio", grid: true });
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(B.X(-3), B.Y(-1.92)); k.lineTo(B.X(1.5), B.Y(-1.92)); k.stroke(); k.setLineDash([]);
      path(k, B, F.grid.map(([x, l]) => [x, Math.max(-6.5, l - F.lmax)]), C.data, 2.2);
      if (F.ci[0] && F.ci[1]) { k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(B.X(F.ci[0][0]), B.Y(-1.92)); k.lineTo(B.X(F.ci[1][0]), B.Y(-1.92)); k.stroke(); }
      const tb = Math.log(S.hr);
      k.strokeStyle = C.good; k.lineWidth = 1.6; k.beginPath(); k.moveTo(B.X(tb), B.top); k.lineTo(B.X(tb), B.top + B.height); k.stroke();
      if (Math.abs(F.b) < 3) dot(k, B.X(F.b), B.Y(0), 4.5, C.accent, C.ink, 1);
      label(k, "partial log-likelihood ℓ(β) − ℓ(β̂)", b.x + 4, b.y + 13, { size: 11 });
      label(k, "— 95% interval (drop 1.92)   | true β", b.x + 4, b.y + 29, { size: 11, color: C.good });
      out.innerHTML = `True hazard ratio ${fmt(S.hr, 2)}; follow-up up to ${fmt(S.fu, 1)}, so <b>${Math.round(100 * F.cens)}%</b> censored. `
        + `Cox: β̂ = <b>${fmt(F.b, 2)}</b> (SE ${fmt(F.se, 2)}), hazard ratio <b>${fmt(Math.exp(F.b), 2)}</b>, 95% CI ${fmt(Math.exp(F.b - 1.96 * F.se), 2)} to ${fmt(Math.exp(F.b + 1.96 * F.se), 2)}. `
        + `Log-rank χ² = ${fmt(F.lr, 1)}. ` + (F.cens > 0.7 ? "Heavy censoring: few events, so a wide likelihood, but no bias." : "Censored subjects shape the risk sets but add no terms of their own.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
