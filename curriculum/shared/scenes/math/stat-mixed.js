// Scenes for mixed-effects models (math/statistics/mixed-effects-models).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // 2x2 helpers.
  const mm = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const mv = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
  const inv = A => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; };
  const add = (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j]));
  const scal = (A, s) => A.map(r => r.map(v => v * s));
  const I2 = [[1, 0], [0, 1]];

  // ---------- partial pooling of subject lines ----------
  const NS = 12, B0 = 250, B1 = 10, SD0 = 25, SD1 = 6, SIG = 26, RHO = 0.1;
  const PSI = [[SD0 * SD0, RHO * SD0 * SD1], [RHO * SD0 * SD1, SD1 * SD1]];
  L.register("mepool", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 1, sub: 1, design: "unbal", seed: 1 };
    knobs(root, S, 2);
    let D;
    function gen() {
      const R = rng(400 + S.seed);
      D = [];
      for (let i = 0; i < NS; i++) {
        const z0 = gauss(R), z1 = gauss(R);
        const b0 = SD0 * z0, b1 = SD1 * (RHO * z0 + Math.sqrt(1 - RHO * RHO) * z1);
        // Unbalanced: subjects observed for 3 to 10 days, spread so a few are sparse.
        const m = S.design === "bal" ? 10 : [3, 3, 4, 4, 5, 6, 7, 8, 9, 10, 10, 10][i];
        const t = [], y = [];
        for (let d = 0; d < m; d++) { t.push(d); y.push(B0 + b0 + (B1 + b1) * d + SIG * gauss(R)); }
        D.push({ t, y, m, tb: [B0 + b0, B1 + b1] });
      }
      // Order so subject 1 is the sparsest.
      D.forEach(s => {
        const G = [[s.m, s.t.reduce((a, v) => a + v, 0)], [0, s.t.reduce((a, v) => a + v * v, 0)]]; G[1][0] = G[0][1];
        s.G = G; s.g = [s.y.reduce((a, v) => a + v, 0), s.y.reduce((a, v, j) => a + v * s.t[j], 0)];
        s.ols = mv(inv(G), s.g);
      });
    }
    // GLS for beta and BLUPs, given Psi scaled by k^2 (sigma fixed at its true value).
    function fit() {
      const P = scal(PSI, S.k * S.k), s2 = SIG * SIG;
      let A = [[0, 0], [0, 0]], r = [0, 0];
      D.forEach(s => {
        const M = mm(P, inv(add(mm(s.G, P), scal(I2, s2))));          // Psi (G Psi + s2 I)^-1
        const GMG = mm(mm(s.G, M), s.G), GMg = mv(mm(s.G, M), s.g);
        A = add(A, add(s.G, scal(GMG, -1))); r = [r[0] + s.g[0] - GMg[0], r[1] + s.g[1] - GMg[1]];
        s.M = M;
      });
      const beta = mv(inv(A), r);
      D.forEach(s => {
        const res = [s.g[0] - (s.G[0][0] * beta[0] + s.G[0][1] * beta[1]), s.g[1] - (s.G[1][0] * beta[0] + s.G[1][1] * beta[1])];
        const b = mv(s.M, res); s.blup = [beta[0] + b[0], beta[1] + b[1]];
      });
      return beta;
    }
    gen();
    wire(root, S, { resample: () => { S.seed++; gen(); } }, () => gen());
    function draw() {
      root.querySelector('[data-out="sub"]').textContent = String(S.sub);
      const beta = fit();
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.9 });
      // Left: intercept-slope plane, own estimates -> BLUPs.
      const A = boxIn(a, 150, 350, -30, 50, 40, 60, 12, 36);
      axes(k, A, { xs: [150, 200, 250, 300, 350], ys: [-20, 0, 20, 40], fx: String, fy: String, xl: "intercept (ms)", grid: true });
      label(k, "slope", A.left + 4, A.top + 12, { size: 11 });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      D.forEach((s, i) => {
        const sel = i === S.sub - 1, x0 = A.X(s.ols[0]), y0 = A.Y(s.ols[1]), x1 = A.X(s.blup[0]), y1 = A.Y(s.blup[1]);
        k.strokeStyle = alpha(sel ? C.accent : C.muted, sel ? 0.9 : 0.6); k.lineWidth = sel ? 2 : 1.2;
        k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
        dot(k, x0, y0, 2 + s.m * 0.35, null, sel ? C.accent : C.muted, 1.4);
        dot(k, x1, y1, 2 + s.m * 0.35, sel ? C.accent : C.data, C.ink, 0.8);
      });
      dot(k, A.X(beta[0]), A.Y(beta[1]), 5, C.ink, null);
      k.restore();
      label(k, "○ own fit   ● BLUP   size = days observed", a.x + 4, a.y + 13, { size: 11 });
      label(k, "● population average", a.x + 4, a.y + 29, { size: 11, color: C.ink });
      // Right: the selected subject's data and three lines.
      const s = D[S.sub - 1];
      const B = boxIn(b, 0, 9, 150, 450, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 3, 6, 9], ys: [200, 300, 400], fx: String, fy: String, xl: "day", grid: true });
      const line = (c, col, lw, dash) => path(k, B, [[0, c[0]], [9, c[0] + 9 * c[1]]], col, lw, dash);
      line(s.tb, alpha(C.ink, 0.6), 1.2, [2, 4]);
      line(beta, C.muted, 1.6);
      line(s.ols, C.bad, 1.8, [6, 4]);
      line(s.blup, C.accent, 2.6);
      s.t.forEach((t, j) => dot(k, B.X(t), B.Y(s.y[j]), 3.5, C.data, C.ink, 0.8));
      label(k, `subject ${S.sub}, ${s.m} days`, b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "– – own  — BLUP  — pop.  ··· truth" : "– – own fit   — BLUP   — population   ··· truth", b.x + 4, b.y + 29, { size: 11 });
      // Readout: slope errors across subjects.
      const mse = f => D.reduce((acc, q) => acc + (f(q) - q.tb[1]) ** 2, 0) / NS;
      const eOwn = mse(q => q.ols[1]), eBl = mse(q => q.blup[1]), ePool = mse(() => beta[1]);
      const sxx = s.t.reduce((acc, t) => acc + (t - (s.m - 1) / 2) ** 2, 0), wSl = (S.k * SD1) ** 2 / ((S.k * SD1) ** 2 + SIG * SIG / sxx);
      out.innerHTML = `Random-effect sds × ${fmt(S.k, 2)}. Population slope ${fmt(beta[1], 2)}. Subject ${S.sub}: own slope ${fmt(s.ols[1], 1)}, BLUP ${fmt(s.blup[1], 1)}, truth ${fmt(s.tb[1], 1)} (keeps about ${Math.round(100 * wSl)}% of its own slope). `
        + `Mean squared slope error over ${NS} subjects: own fits <b>${fmt(eOwn, 1)}</b>, BLUPs <b>${fmt(eBl, 1)}</b>, everyone at β̂ <b>${fmt(ePool, 1)}</b>. `
        + (S.k < 0.05 ? "No random effects: complete pooling." : S.k > 2.5 ? "Huge random effects: almost no pooling." : "Sparse subjects move furthest.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- design effect and coverage ----------
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const T19 = 2.093, NC = 20;
  L.register("meicc", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.2, m: 10, seed: 1 };
    knobs(root, S, 2);
    let key = "", ladder = [], cov = null;
    function sim(R) {
      const sb = Math.sqrt(S.rho), sw = Math.sqrt(1 - S.rho), n = NC * S.m;
      let tot = 0, ss = 0; const cm = [];
      for (let i = 0; i < NC; i++) {
        const u = sb * gauss(R); let s = 0;
        for (let j = 0; j < S.m; j++) { const x = u + sw * gauss(R); s += x; ss += x * x; }
        tot += s; cm.push(s / S.m);
      }
      const mean = tot / n, sd = Math.sqrt((ss - n * mean * mean) / (n - 1));
      const cmm = cm.reduce((a, v) => a + v, 0) / NC, csd = Math.sqrt(cm.reduce((a, v) => a + (v - cmm) ** 2, 0) / (NC - 1));
      return { mean, hn: 1.96 * sd / Math.sqrt(n), hc: T19 * csd / Math.sqrt(NC) };
    }
    function update() {
      const kk = `${S.rho}|${S.m}|${S.seed}`; if (kk === key) return; key = kk;
      const R = rng(900 + S.seed);
      ladder = []; for (let i = 0; i < 50; i++) ladder.push(sim(R));
      let hn = 0, hc = 0; const NR = 1500;
      for (let i = 0; i < NR; i++) { const r = sim(R); if (Math.abs(r.mean) < r.hn) hn++; if (Math.abs(r.mean) < r.hc) hc++; }
      cov = { n: hn / NR, c: hc / NR };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="m"]').textContent = String(S.m);
      update();
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      // Left: 50 intervals, naive and cluster-aware.
      const lim = Math.max(0.3, 1.1 * Math.max(...ladder.map(r => Math.abs(r.mean) + Math.max(r.hn, r.hc))));
      const A = boxIn(a, 0, 51, -lim, lim, 46, 46, 12, 36);
      axes(k, A, { xs: [], ys: [-lim * 0.8, 0, lim * 0.8].map(v => +v.toFixed(2)), fx: String, fy: v => fmt(v, 2), xl: "50 simulated surveys", grid: false });
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      ladder.forEach((r, i) => {
        const x = A.X(i + 1), missN = Math.abs(r.mean) >= r.hn, missC = Math.abs(r.mean) >= r.hc;
        k.strokeStyle = missC ? C.bad : alpha(C.good, 0.8); k.lineWidth = 3;
        k.beginPath(); k.moveTo(x, A.Y(r.mean - r.hc)); k.lineTo(x, A.Y(r.mean + r.hc)); k.stroke();
        k.strokeStyle = missN ? C.bad : C.ink; k.lineWidth = 1.2;
        k.beginPath(); k.moveTo(x, A.Y(r.mean - r.hn)); k.lineTo(x, A.Y(r.mean + r.hn)); k.stroke();
      });
      label(k, narrow ? "thin: naive   thick: cluster means" : "thin: naive ±1.96 s/√(nm)   thick: from cluster means", a.x + 4, a.y + 13, { size: 11 });
      label(k, "red = misses the true mean 0", a.x + 4, a.y + 29, { size: 11, color: C.bad });
      // Right: predicted naive coverage against rho for this m, with simulated points.
      const B = boxIn(b, 0, 0.5, 0.2, 1, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [0.2, 0.4, 0.6, 0.8, 0.95], fx: v => fmt(v, 1), fy: v => fmt(v, 2), xl: "intra-class correlation ρ", grid: true });
      const pts = []; for (let r = 0; r <= 0.5001; r += 0.005) pts.push([r, 2 * Phi(1.96 / Math.sqrt(1 + (S.m - 1) * r)) - 1]);
      path(k, B, pts, C.ink, 2);
      path(k, B, [[0, 0.95], [0.5, 0.95]], C.good, 1.4, [5, 4]);
      dot(k, B.X(S.rho), B.Y(cov.n), 5, C.bad, C.ink, 1);
      dot(k, B.X(S.rho), B.Y(cov.c), 5, C.good, C.ink, 1);
      label(k, `naive coverage, clusters of m = ${S.m}`, b.x + 4, b.y + 13, { size: 11 });
      label(k, "— predicted   ● simulated (naive, cluster)", b.x + 4, b.y + 29, { size: 11 });
      const deff = 1 + (S.m - 1) * S.rho;
      out.innerHTML = `${NC} clusters of ${S.m}, ρ = ${fmt(S.rho, 2)}: design effect <b>${fmt(deff, 2)}</b>, so the naive standard error is too small by ×${fmt(Math.sqrt(deff), 2)} and the ${NC * S.m} observations are worth about ${Math.round(NC * S.m / deff)} independent ones. `
        + `Coverage over 1,500 surveys: naive <b>${fmt(100 * cov.n, 1)}%</b> (predicted ${fmt(100 * (2 * Phi(1.96 / Math.sqrt(deff)) - 1), 1)}%), cluster means <b>${fmt(100 * cov.c, 1)}%</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
