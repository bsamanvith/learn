// Scenes for survey sampling (math/statistics/survey-sampling).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // ---------- three designs on one population ----------
  // 1,000 units on a 40 × 25 grid: 4 horizontal strata (bands of 40 × 6–7 rows… here 25 rows → bands of 5,6,7,7),
  // grouped into 5 × 5 blocks (40 clusters). y = stratum mean + cluster effect + noise.
  const GW = 40, GH = 25, BAND = [0, 5, 11, 18, 25], SMEAN = [30, 45, 60, 80];
  const DES = { srs: "simple random", strat: "stratified", clus: "cluster" };
  L.register("svdesign", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { des: "strat", rho: 0.3, seed: 1 };
    knobs(root, S, 2);
    let key = "", pop, sd, ests, sample;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    const band = r => BAND.findIndex((b, i) => r >= b && r < BAND[i + 1]);
    function build() {
      const R = rng(9 + S.seed * 3), sw = 10, cl = Array.from({ length: 40 }, () => gauss(R));
      pop = []; for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { const h = band(r), b = Math.floor(r / 5) * 8 + Math.floor(c / 5);
        pop.push({ r, c, h, b, y: SMEAN[h] + sw * (Math.sqrt(S.rho) * cl[b] + Math.sqrt(1 - S.rho) * gauss(R)) }); }
      const N = pop.length, mu = pop.reduce((s, u) => s + u.y, 0) / N;
      sd = { mu };
      const Rr = rng(77 + S.seed), draw = des => {
        if (des === "srs") { const idx = new Set(); while (idx.size < 100) idx.add(Math.floor(Rr() * N)); return [...idx]; }
        if (des === "strat") { const out = []; for (let h = 0; h < 4; h++) { const ids = pop.map((u, i) => i).filter(i => pop[i].h === h), k = Math.round(100 * ids.length / N), set = new Set(); while (set.size < k) set.add(ids[Math.floor(Rr() * ids.length)]); out.push(...set); } return out; }
        const bs = new Set(); while (bs.size < 4) bs.add(Math.floor(Rr() * 40)); return pop.map((u, i) => i).filter(i => bs.has(pop[i].b));
      };
      const est = (des, idx) => { if (des === "strat") { let s = 0; for (let h = 0; h < 4; h++) { const ids = idx.filter(i => pop[i].h === h), Nh = pop.filter(u => u.h === h).length; s += Nh / N * ids.reduce((a, i) => a + pop[i].y, 0) / ids.length; } return s; } return idx.reduce((a, i) => a + pop[i].y, 0) / idx.length; };
      ests = {}; for (const d in DES) { ests[d] = []; for (let t = 0; t < 1500; t++) ests[d].push(est(d, draw(d))); }
      sample = {}; for (const d in DES) sample[d] = new Set(draw(d));
    }
    function draw() {
      const kk = `${S.rho}|${S.seed}`; if (kk !== key) { key = kk; build(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9 });
      // Left: the population grid, the strata, the clusters and this design's sample.
      const cw = Math.min((a.w - 16) / GW, (a.h - 50) / GH), x0 = a.x + 8, y0 = a.y + 40;
      const lo = 0, hi = 110, col = y => alpha(C.data, 0.12 + 0.75 * Math.max(0, Math.min(1, (y - lo) / (hi - lo))));
      pop.forEach((u, i) => { k.fillStyle = col(u.y); k.fillRect(x0 + u.c * cw + 0.5, y0 + u.r * cw + 0.5, cw - 1, cw - 1); });
      k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1.5; BAND.slice(1, -1).forEach(r => { k.beginPath(); k.moveTo(x0, y0 + r * cw); k.lineTo(x0 + GW * cw, y0 + r * cw); k.stroke(); });
      if (S.des === "clus") { k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 0.8; for (let c = 5; c < GW; c += 5) { k.beginPath(); k.moveTo(x0 + c * cw, y0); k.lineTo(x0 + c * cw, y0 + GH * cw); k.stroke(); } for (let r = 5; r < GH; r += 5) { k.beginPath(); k.moveTo(x0, y0 + r * cw); k.lineTo(x0 + GW * cw, y0 + r * cw); k.stroke(); } }
      sample[S.des].forEach(i => { const u = pop[i]; k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(x0 + u.c * cw + 1, y0 + u.r * cw + 1, cw - 2, cw - 2); });
      label(k, narrow ? `${DES[S.des]} sample of 100` : `1,000 units; stronger colour = larger y; ${DES[S.des]} sample of 100`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "lines: strata (regions)" : (S.des === "clus" ? "thick lines: strata; thin: the 40 clusters of 25" : "thick lines: the four strata (regions)"), a.x + 4, a.y + 29, { size: 11 });
      // Right: sampling distributions of the three estimators.
      const se = d => { const m = ests[d].reduce((s, v) => s + v, 0) / ests[d].length; return Math.sqrt(ests[d].reduce((s, v) => s + (v - m) ** 2, 0) / ests[d].length); };
      const half = 3.5 * Math.max(se(S.des), se("srs")), lo2 = sd.mu - half, hi2 = sd.mu + half, bins = 36, bw = (hi2 - lo2) / bins;
      const H = {}; let ymax = 0; for (const d in DES) { H[d] = new Array(bins).fill(0); ests[d].forEach(v => { const i = Math.floor((v - lo2) / bw); if (i >= 0 && i < bins) H[d][i]++; }); H[d] = H[d].map(c => c / (ests[d].length * bw)); ymax = Math.max(ymax, ...H[d]); }
      const B = boxIn(b, lo2, hi2, 0, ymax * 1.1, 30, 46, 12, 36);
      axes(k, B, { xs: [lo2 + 0.15 * (hi2 - lo2), sd.mu, hi2 - 0.15 * (hi2 - lo2)], ys: [], fx: v => fmt(v, half < 3 ? 1 : 0), fy: v => "", xl: "estimate of the mean", grid: true });
      const colr = { srs: () => C.muted, strat: () => C.data, clus: () => C.bad };
      for (const d in DES) { const sel = d === S.des, pts = []; H[d].forEach((h, i) => { pts.push([lo2 + i * bw, h]); pts.push([lo2 + (i + 1) * bw, h]); });
        if (sel) { k.fillStyle = alpha(colr[d](), 0.25); k.beginPath(); k.moveTo(B.X(lo2), B.Y(0)); pts.forEach(([x, y]) => k.lineTo(B.X(x), B.Y(y))); k.lineTo(B.X(hi2), B.Y(0)); k.closePath(); k.fill(); }
        path(k, B, pts, colr[d](), sel ? 2.4 : 1.3, sel ? null : [4, 3]); }
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.X(sd.mu), B.top); k.lineTo(B.X(sd.mu), B.top + B.height); k.stroke();
      label(k, narrow ? "1,500 samples per design" : "estimates from 1,500 samples of each design", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "grey SRS, blue strat., red cluster" : "grey: SRS, blue: stratified, red: cluster", b.x + 4, b.y + 29, { size: 11 });
      const s0 = se("srs"), s1 = se(S.des), deff = (s1 / s0) ** 2;
      out.innerHTML = `True mean ${fmt(sd.mu, 2)}. Standard errors over 1,500 samples of 100: SRS <b>${fmt(s0, 2)}</b>, stratified <b>${fmt(se("strat"), 2)}</b>, cluster (4 blocks of 25) <b>${fmt(se("clus"), 2)}</b>. `
        + `The ${DES[S.des]} design has design effect ${fmt(deff, 2)}, so its 100 units are worth about ${fmt(100 / deff, 0)} random ones.` + (S.des === "clus" ? ` Theory: 1 + (m − 1)ρ = ${fmt(1 + 24 * S.rho, 2)} within strata, more here because clusters also differ by region.` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- non-response: bias that does not shrink ----------
  L.register("svnonresp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ba: 1, by: 0.5 };
    knobs(root, S, 2);
    wire(root, S, {}, () => {});
    // Population: three age groups (30/40/30%), support 0.35/0.50/0.65.
    const PA = [0.3, 0.4, 0.3], PY = [0.35, 0.5, 0.65], AG = ["18–34", "35–64", "65+"];
    function draw() {
      // Response probability ∝ exp(ba·(age − 1) + by·y).
      const phi = (a, y) => Math.exp(S.ba * (a - 1) + S.by * y);
      const truth = PA.reduce((s, p, a) => s + p * PY[a], 0);
      let num = 0, den = 0; const resA = [0, 0, 0], supA = [0, 0, 0];
      PA.forEach((p, a) => { const m1 = p * PY[a] * phi(a, 1), m0 = p * (1 - PY[a]) * phi(a, 0); num += m1; den += m1 + m0; resA[a] = m1 + m0; supA[a] = m1 / (m1 + m0); });
      const raw = num / den, wtd = PA.reduce((s, p, a) => s + p * supA[a], 0), shareA = resA.map(v => v / den);
      const { k, a, b, narrow } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.9 });
      // Left: who responds, by age, and their support.
      const A = boxIn(a, 0, 3, 0, 1, 40, 46, 12, 36);
      axes(k, A, { xs: [], ys: [0, 0.5, 1], fx: () => "", fy: v => fmt(v, 1), xl: "", grid: true });
      AG.forEach((g, i) => { const bw = (A.X(1) - A.X(0)) * 0.18, cx = A.X(i + 0.5);
        [[PA[i], alpha(C.muted, 0.6)], [shareA[i], alpha(C.accent, 0.8)], [PY[i], alpha(C.data, 0.5)], [supA[i], C.data]].forEach(([v, c], j) => { k.fillStyle = c; k.fillRect(cx + (j - 2) * bw + 1, A.Y(v), bw - 2, A.Y(0) - A.Y(v)); });
        label(k, g, cx, A.Y(0) + 16, { size: 11, align: "center" }); });
      label(k, narrow ? "share: pop. grey, resp. orange" : "share of group: population (grey), respondents (orange)", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "support: pop. pale, resp. blue" : "support within group: population (pale), respondents (blue)", a.x + 4, a.y + 29, { size: 11 });
      // Right: estimate ± 2 SE against n, raw and age-weighted.
      const lg = Math.log10, B = boxIn(b, 2, 5, 0.3, 0.9, 40, 46, 12, 36);
      axes(k, B, { xs: [2, 3, 4, 5], ys: [0.3, 0.5, 0.7, 0.9], fx: v => ["100", "1k", "10k", "100k"][Math.round(v) - 2], fy: v => fmt(v, 1), xl: "respondents n (log scale)", grid: true });
      const band = (m, col) => { const up = [], dn = []; for (let t = 2; t <= 5.001; t += 0.05) { const n = 10 ** t, s = 2 * Math.sqrt(m * (1 - m) / n); up.push([t, m + s]); dn.push([t, m - s]); }
        k.fillStyle = alpha(col, 0.18); k.beginPath(); up.forEach(([x, y], i) => i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y))); for (let i = dn.length - 1; i >= 0; i--) k.lineTo(B.X(dn[i][0]), B.Y(dn[i][1])); k.closePath(); k.fill();
        path(k, B, [[2, m], [5, m]], col, 2.2); };
      band(raw, C.bad); band(wtd, C.data);
      path(k, B, [[2, truth], [5, truth]], C.ink, 1.5, [5, 4]);
      label(k, narrow ? "red raw, blue age-weighted" : "respondent mean ± 2 SE: raw (red), weighted to age (blue)", b.x + 4, b.y + 13, { size: 11 });
      label(k, `dashed: the truth, ${fmt(truth, 3)}`, b.x + 4, b.y + 29, { size: 11 });
      const bias = wtd - truth, nEq = bias === 0 ? Infinity : truth * (1 - truth) / (bias * bias);
      out.innerHTML = `Truth ${fmt(truth, 3)}. Raw respondent mean <b>${fmt(raw, 3)}</b> (bias ${fmt(raw - truth, 3)}); weighted to the known age shares <b>${fmt(wtd, 3)}</b> (bias ${fmt(bias, 3)}). `
        + (Math.abs(S.by) < 0.01 ? "Response depends only on age, so weighting removes the bias entirely." : `Response also depends on the opinion itself, which age weights cannot see. The band narrows with n but the bias stays: beyond about ${isFinite(nEq) ? fmt(Math.min(nEq, 1e7), 0) : "∞"} respondents the bias is larger than the sampling error.`);
    }
    return { el: root, tick() { draw(); } };
  });
})();
