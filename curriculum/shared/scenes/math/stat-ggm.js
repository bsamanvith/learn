// Scenes for Gaussian graphical models (math/statistics/gaussian-graphical-models).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // ---------- small dense linear algebra ----------
  const eye = p => Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => +(i === j)));
  function inv(A) { // Gauss–Jordan with partial pivoting
    const p = A.length, M = A.map((r, i) => [...r, ...eye(p)[i]]);
    for (let c = 0; c < p; c++) {
      let piv = c; for (let r = c + 1; r < p; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      [M[c], M[piv]] = [M[piv], M[c]]; const d = M[c][c];
      for (let j = 0; j < 2 * p; j++) M[c][j] /= d;
      for (let r = 0; r < p; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * p; j++) M[r][j] -= f * M[c][j]; }
    }
    return M.map(r => r.slice(p));
  }
  function chol(A) { const p = A.length, Lm = A.map(() => new Array(p).fill(0));
    for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= Lm[i][k] * Lm[j][k]; Lm[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / Lm[j][j]; }
    return Lm; }
  const corrOf = S => S.map((r, i) => r.map((v, j) => v / Math.sqrt(S[i][i] * S[j][j])));
  const pcorOf = T => T.map((r, i) => r.map((v, j) => i === j ? 1 : -v / Math.sqrt(T[i][i] * T[j][j])));

  // Nodes on a circle inside a panel.
  function layout(p, P, pad = 40) { const cx = P.x + P.w / 2, cy = P.y + 30 + (P.h - 40) / 2, r = Math.min(P.w, P.h - 40) / 2 - pad;
    return Array.from({ length: p }, (_, i) => [cx + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / p), cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / p)]); }
  function line(k, a, b, col, w, dash) { k.strokeStyle = col; k.lineWidth = w; k.setLineDash(dash || []); k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); k.setLineDash([]); }
  function nodes(k, xy) { xy.forEach(([x, y], i) => { dot(k, x, y, 11, C.panel, C.ink, 1.5); label(k, `${i + 1}`, x, y + 4, { size: 11, align: "center", color: C.ink }); }); }
  // A matrix of |values| as shaded cells.
  function heat(k, M, x, y, s, col, title) {
    const p = M.length, c = s / p;
    for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) { const v = i === j ? 0 : Math.min(1, Math.abs(M[i][j])); k.fillStyle = i === j ? alpha(C.muted, 0.25) : alpha(col, 0.06 + 0.94 * v); k.fillRect(x + j * c + 0.5, y + i * c + 0.5, c - 1, c - 1);
      if (i !== j && c > 24) label(k, fmt(M[i][j], 2), x + j * c + c / 2, y + i * c + c / 2 + 4, { size: 9, align: "center", color: v > 0.45 ? C.panel : C.ink }); }
    label(k, title, x, y - 6, { size: 11 });
  }

  // ---------- correlation versus partial correlation ----------
  const SHAPES = { chain: "chain", star: "star", cycle: "cycle" };
  function adjacency(shape, p) { const A = Array.from({ length: p }, () => new Array(p).fill(0)), add = (i, j) => { A[i][j] = A[j][i] = 1; };
    if (shape === "chain") for (let i = 0; i + 1 < p; i++) add(i, i + 1);
    if (shape === "cycle") for (let i = 0; i < p; i++) add(i, (i + 1) % p);
    if (shape === "star") for (let i = 1; i < p; i++) add(0, i);
    return A; }
  L.register("ggmcorr", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { shape: "chain", w: 0.4 };
    knobs(root, S, 2);
    wire(root, S, {}, () => {});
    function draw() {
      const p = 6, A = adjacency(S.shape, p), w = S.shape === "star" ? Math.min(S.w, 0.44) : S.w;
      const T = A.map((r, i) => r.map((a, j) => i === j ? 1 : -w * a)), Sig = inv(T), R = corrOf(Sig), P = pcorOf(T);
      const { k, a, b, narrow } = panes(cv, { frac: 0.52, wide: 0.46, narrow: 1.7 });
      // Left: the two matrices.
      const s = Math.min((a.w - 30) / 2, a.h - 60);
      heat(k, R, a.x + 8, a.y + 40, s, C.data, "|correlation|");
      heat(k, P, a.x + 22 + s, a.y + 40, s, C.accent, "|partial corr.|");
      label(k, narrow ? "Σ: all pairs; Θ: only links" : "the covariance sees every pair; the precision only the links", a.x + 8, a.y + 14, { size: 11 });
      // Right: the graph; grey for |corr| > 0.05, orange for nonzero partial correlation.
      const xy = layout(p, b, 30);
      let nc = 0, ne = 0;
      for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) { if (Math.abs(R[i][j]) > 0.05) { nc++; line(k, xy[i], xy[j], alpha(C.muted, 0.5), 1 + 3 * Math.abs(R[i][j]), [4, 4]); } }
      for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) if (A[i][j]) { ne++; line(k, xy[i], xy[j], C.accent, 1.5 + 6 * Math.abs(P[i][j])); }
      nodes(k, xy);
      label(k, narrow ? "solid: Θ ≠ 0; dashed: |corr| > 0.05" : "solid: Θ_ij ≠ 0 (direct links); dashed: |corr| > 0.05", b.x + 4, b.y + 14, { size: 11 });
      const c13 = R[0][2], far = S.shape === "star" ? R[1][2] : R[0][3];
      out.innerHTML = `${SHAPES[S.shape]} of 6 with precision entries −${fmt(w, 2)} on the links. <b>${nc}</b> of 15 correlations exceed 0.05, but only <b>${ne}</b> partial correlations are nonzero. `
        + (S.shape === "star" ? `Two leaves are correlated (${fmt(far, 2)}) only through the hub: given variable 1 they are independent.` : `Variables 1 and 3 have correlation ${fmt(c13, 2)} and variables 1 and 4 ${fmt(far, 2)}, yet partial correlation 0: what they share passes through the variables between them.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- the graphical lasso path ----------
  function lassoCD(V, s, lam, b) { const p = s.length;
    for (let it = 0; it < 200; it++) { let mx = 0;
      for (let j = 0; j < p; j++) { let r = s[j]; for (let m = 0; m < p; m++) if (m !== j) r -= V[j][m] * b[m];
        const nb = Math.sign(r) * Math.max(Math.abs(r) - lam, 0) / V[j][j]; mx = Math.max(mx, Math.abs(nb - b[j])); b[j] = nb; }
      if (mx < 1e-7) break; }
    return b; }
  function glasso(S, lam, warm) {
    const p = S.length, W = warm ? warm.W.map(r => r.slice()) : S.map((r, i) => r.map((v, j) => v + (i === j ? lam : 0))), B = warm ? warm.B.map(r => r.slice()) : Array.from({ length: p }, () => new Array(p - 1).fill(0));
    for (let i = 0; i < p; i++) W[i][i] = S[i][i] + lam;
    for (let sweep = 0; sweep < 60; sweep++) { let ch = 0;
      for (let j = 0; j < p; j++) { const idx = []; for (let m = 0; m < p; m++) if (m !== j) idx.push(m);
        const V = idx.map(r => idx.map(c => W[r][c])), s = idx.map(r => S[r][j]), b = lassoCD(V, s, lam, B[j]);
        idx.forEach((r, a) => { let w = 0; for (let c = 0; c < idx.length; c++) w += V[a][c] * b[c]; ch = Math.max(ch, Math.abs(w - W[r][j])); W[r][j] = W[j][r] = w; }); }
      if (ch < 1e-6) break; }
    const E = []; for (let j = 0; j < p; j++) for (let m = j + 1; m < p; m++) if (Math.abs(B[j][m - 1]) > 1e-8 || Math.abs(B[m][j]) > 1e-8) E.push([j, m]);
    return { W, B, E };
  }
  const LAMS = Array.from({ length: 26 }, (_, i) => 0.6 * Math.pow(0.02 / 0.6, i / 25));
  L.register("ggmpath", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 100, lam: 0.2, seed: 1 };
    knobs(root, S, 2);
    const p = 12; let key = "", truth, path_, Tt;
    wire(root, S, { resample: () => { S.seed++; } }, () => {});
    function setup() {
      const R = rng(500 + S.seed * 7), A = Array.from({ length: p }, () => new Array(p).fill(0)); truth = [];
      // A ring of 12 plus three chords: 15 true links.
      for (let i = 0; i < p; i++) { const j = (i + 1) % p; truth.push([Math.min(i, j), Math.max(i, j)]); }
      [[0, 6], [2, 9], [4, 10]].forEach(e => truth.push(e));
      truth.forEach(([i, j]) => { A[i][j] = A[j][i] = 1; });
      Tt = A.map((r, i) => r.map((a, j) => i === j ? 1 : -0.3 * a));
      const Sig = inv(Tt), Lc = chol(Sig), X = [];
      for (let t = 0; t < S.n; t++) { const z = Array.from({ length: p }, () => gauss(R)); X.push(Lc.map(r => r.reduce((s, v, m) => s + v * z[m], 0))); }
      const mu = Array.from({ length: p }, (_, j) => X.reduce((s, x) => s + x[j], 0) / S.n);
      let Sm = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, x) => s + (x[i] - mu[i]) * (x[j] - mu[j]), 0) / S.n));
      Sm = corrOf(Sm);
      let warm = null; path_ = LAMS.map(l => { const g = glasso(Sm, l, warm); warm = g; return { lam: l, E: g.E }; });
    }
    const isTrue = (i, j) => truth.some(([a, b]) => a === i && b === j);
    function draw() {
      const kk = `${S.n}|${S.seed}`; if (kk !== key) { key = kk; setup(); }
      let best = path_[0]; for (const q of path_) if (Math.abs(Math.log(q.lam / S.lam)) < Math.abs(Math.log(best.lam / S.lam))) best = q;
      const E = best.E, tp = E.filter(([i, j]) => isTrue(i, j)).length, fp = E.length - tp, fn = truth.length - tp;
      const { k, a, b, narrow } = panes(cv, { frac: 0.48, wide: 0.46, narrow: 2 });
      const xy = layout(p, a, 22);
      truth.forEach(([i, j]) => { if (!E.some(([x, y]) => x === i && y === j)) line(k, xy[i], xy[j], alpha(C.muted, 0.7), 1.2, [3, 4]); });
      E.forEach(([i, j]) => line(k, xy[i], xy[j], isTrue(i, j) ? C.data : C.bad, isTrue(i, j) ? 2.6 : 1.8));
      nodes(k, xy);
      label(k, `graphical lasso, λ = ${fmt(best.lam, 3)}, n = ${S.n}`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "blue true, red false, dotted missed" : "blue: true link found; red: false; dotted: missed", a.x + 4, a.y + 29, { size: 11 });
      // Right: edges found against λ.
      const lg = Math.log10, ymax = 66;
      const B = boxIn(b, lg(0.02), lg(0.6), 0, ymax, 40, 46, 12, 36);
      axes(k, B, { xs: [lg(0.02), lg(0.05), lg(0.1), lg(0.2), lg(0.5)], ys: [0, 15, 30, 45, 60], fx: v => fmt(10 ** v, 2), fy: v => fmt(v, 0), xl: "λ (log scale)", grid: true });
      path(k, B, [[lg(0.02), 15], [lg(0.6), 15]], C.muted, 1, [4, 4]);
      path(k, B, path_.map(q => [lg(q.lam), q.E.filter(([i, j]) => isTrue(i, j)).length]), C.data, 2.4);
      path(k, B, path_.map(q => [lg(q.lam), Math.min(ymax, q.E.length - q.E.filter(([i, j]) => isTrue(i, j)).length)]), C.bad, 2.4);
      k.strokeStyle = C.accent; k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.X(lg(best.lam)), B.top); k.lineTo(B.X(lg(best.lam)), B.top + B.height); k.stroke();
      label(k, narrow ? "blue: true edges; red: false" : "edges found: true (blue) and false (red)", b.x + 4, b.y + 13, { size: 11 });
      label(k, "dashed: the 15 real links", b.x + 4, b.y + 29, { size: 11 });
      const f1 = 2 * tp / (2 * tp + fp + fn);
      out.innerHTML = `12 variables, 15 real links (a ring plus three chords), precision entries −0.3, n = ${S.n}. At λ = ${fmt(best.lam, 3)} the graphical lasso finds <b>${E.length}</b> edges: <b>${tp}</b> real, <b>${fp}</b> false, ${fn} missed (F1 ${fmt(f1, 2)}). Move λ: large values keep only the strongest links; small ones find everything plus noise. More data widens the range of λ that gets the graph right.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
