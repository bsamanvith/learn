// Scenes for factor analysis (math/statistics/factor-analysis).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  const LAM = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4], P = 6;
  // Top eigenvector of a symmetric matrix by power iteration.
  function top(S) {
    let v = S.map(() => 1), ev = 0;
    for (let it = 0; it < 500; it++) {
      const w = S.map(r => r.reduce((s, x, j) => s + x * v[j], 0)); ev = Math.hypot(...w); const nv = w.map(x => x / ev);
      const d = nv.reduce((s, x, j) => s + Math.abs(x - v[j]), 0); v = nv; if (d < 1e-12) break;
    }
    return { v, ev };
  }
  // One-factor maximum likelihood by EM (Woodbury form; no matrix inverses).
  function em1(S, iters = 5000) {
    const p = S.length, t = top(S); let lam = t.v.map(x => x * Math.sqrt(t.ev)), psi = S.map((r, i) => Math.max(0.05, r[i] - lam[i] ** 2)), it = 0;
    for (; it < iters; it++) {
      const c = lam.reduce((s, l, i) => s + l * l / psi[i], 0), beta = lam.map((l, i) => l / psi[i] / (1 + c));
      const Sb = S.map(r => r.reduce((s, x, j) => s + x * beta[j], 0)), G = 1 - beta.reduce((s, b, i) => s + b * lam[i], 0) + beta.reduce((s, b, i) => s + b * Sb[i], 0);
      const nl = Sb.map(x => x / G), np = S.map((r, i) => Math.max(1e-4, r[i] - nl[i] * Sb[i]));
      const d = nl.reduce((s, x, i) => s + Math.abs(x - lam[i]) + Math.abs(np[i] - psi[i]), 0); lam = nl; psi = np; if (d < 1e-9) break;
    }
    const sg = Math.sign(lam.reduce((s, x) => s + x, 0)) || 1;
    return { lam: lam.map(x => x * sg), psi, it: it + 1 };
  }
  const angle = (u, v) => { const c = Math.abs(u.reduce((s, x, i) => s + x * v[i], 0)) / Math.hypot(...u) / Math.hypot(...v); return Math.acos(Math.min(1, c)) * 180 / Math.PI; };
  const pcLoad = S => { const t = top(S), sg = Math.sign(t.v.reduce((s, x) => s + x, 0)) || 1; return t.v.map(x => x * sg * Math.sqrt(t.ev)); };

  // ---------- PCA versus factor analysis as one variable gets noisier ----------
  L.register("fapca", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { psi6: 4, n: 300, seed: 1 };
    knobs(root, S, 2);
    const psi0 = LAM.map(l => 1 - l * l);
    // Population curves: angle of PC1 to the true loadings, against psi6.
    const grid = []; for (let i = 0; i <= 60; i++) grid.push(0.2 + (9 - 0.2) * i / 60);
    const popAng = grid.map(q => { const ps = psi0.slice(); ps[5] = q; const Sig = LAM.map((a, i) => LAM.map((b, j) => a * b + (i === j ? ps[i] : 0))); return [q, angle(pcLoad(Sig), LAM)]; });
    let key = "", D;
    function refresh() {
      const R = rng(500 + S.seed), ps = psi0.slice(), n = S.n; ps[5] = S.psi6;
      const X = Array.from({ length: n }, () => { const z = gauss(R); return LAM.map((l, i) => l * z + Math.sqrt(ps[i]) * gauss(R)); });
      const m = LAM.map((_, j) => X.reduce((s, x) => s + x[j], 0) / n);
      const Sm = LAM.map((_, i) => LAM.map((_, j) => X.reduce((s, x) => s + (x[i] - m[i]) * (x[j] - m[j]), 0) / (n - 1)));
      const pc = pcLoad(Sm), fa = em1(Sm);
      D = { pc, fa, aPC: angle(pc, LAM), aFA: angle(fa.lam, LAM), ps };
    }
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const kk = `${S.psi6}|${S.n}|${S.seed}`; if (kk !== key) { key = kk; refresh(); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      // Left: loadings of the six tests.
      const ymax = Math.max(1, ...D.pc, ...D.fa.lam) * 1.08, A = boxIn(a, 0, P, 0, ymax, 40, 46, 12, 36);
      axes(k, A, { xs: [], ys: [0, 0.5, 1, ...(ymax > 2 ? [2] : []), ...(ymax > 3 ? [3] : [])], fx: String, fy: v => fmt(v, 1), grid: true });
      const w = A.width / P * 0.26;
      for (let i = 0; i < P; i++) {
        const x0 = A.X(i + 0.5);
        k.fillStyle = C.data; k.fillRect(x0 - w - 1, A.Y(Math.max(0, D.pc[i])), w, A.Y(0) - A.Y(Math.max(0, D.pc[i])));
        k.fillStyle = C.accent; k.fillRect(x0 + 1, A.Y(Math.max(0, D.fa.lam[i])), w, A.Y(0) - A.Y(Math.max(0, D.fa.lam[i])));
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(x0 - w - 5, A.Y(LAM[i])); k.lineTo(x0 + w + 5, A.Y(LAM[i])); k.stroke();
        label(k, narrow ? String(i + 1) : `test ${i + 1}`, x0, A.top + A.height + 15, { align: "center", size: 11 });
      }
      label(k, narrow ? "loadings: PCA blue, FA orange" : "loadings: PCA (blue), factor analysis (orange)", a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "line: the truth" : "line: the true loading of each test", a.x + 4, a.y + 29, { size: 11 });
      // Right: how far each direction is from the truth.
      const B = boxIn(b, 0, 9, 0, 90, 40, 46, 12, 36);
      axes(k, B, { xs: [0, 3, 6, 9], ys: [0, 30, 60, 90], fx: String, fy: v => `${v}°`, xl: narrow ? "ψ₆" : "unique variance of test 6, ψ₆", grid: true });
      path(k, B, popAng, C.data, 2.2);
      path(k, B, [[0, 0], [9, 0]], C.accent, 2.2);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.psi6), B.top); k.lineTo(B.X(S.psi6), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(S.psi6), B.Y(D.aPC), 4.5, C.data, C.panel, 1.5); dot(k, B.X(S.psi6), B.Y(D.aFA), 4.5, C.accent, C.panel, 1.5);
      label(k, narrow ? "angle to the truth" : "angle between fitted and true loadings", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "curves: population; dots: sample" : "curves: population; dots: this sample", b.x + 4, b.y + 29, { size: 11 });
      out.innerHTML = `ψ₆ = ${fmt(S.psi6, 2)}, n = ${S.n}. Test 6 loads <b>${fmt(D.pc[5], 2)}</b> on the first principal component and <b>${fmt(D.fa.lam[5], 2)}</b> on the factor (truth 0.4). `
        + `Angle to the true loadings: PCA ${fmt(D.aPC, 1)}°, factor analysis ${fmt(D.aFA, 1)}° (EM took ${D.fa.it} iterations). `
        + (S.psi6 > 2 ? "The first component is chasing test 6's noise; the factor model files that noise under ψ₆." : S.psi6 < 1 ? "With similar noise on every test, PCA and factor analysis nearly agree." : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- rotating two-factor loadings ----------
  L.register("farot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const L2 = [[0.8, 0.1], [0.75, 0.15], [0.7, 0], [0.1, 0.8], [0.2, 0.7], [0.05, 0.75]];
    // What a fitting program might report: the truth rotated by 35 degrees.
    const t0 = 35 * Math.PI / 180, rot = (Lm, t) => Lm.map(([u, v]) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]);
    const L0 = rot(L2, t0);
    const crit = Lm => [0, 1].reduce((s, j) => { const q = Lm.map(r => r[j] ** 2), m = q.reduce((a, b) => a + b, 0) / q.length; return s + q.reduce((a, b) => a + (b - m) ** 2, 0); }, 0);
    const S = { th: 0 };
    const show = knobs(root, S, 0);
    const curve = []; for (let d = -90; d <= 90; d += 1) curve.push([d, crit(rot(L0, -d * Math.PI / 180))]);
    const best = curve.filter(c => c[0] >= 0).reduce((p, c) => c[1] > p[1] ? c : p);
    wire(root, S, { varimax: () => { S.th = best[0]; show(); } });
    function draw() {
      root.querySelector('[data-out="th"]').textContent = `${Math.round(S.th)}°`;
      const th = S.th * Math.PI / 180, Lr = rot(L0, -th);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.7 });
      const A = boxIn(a, -1, 1, -1, 1, 30, 46, 12, 36);
      axes(k, A, { xs: [-1, 0, 1], ys: [-1, 0, 1], fx: String, fy: String, grid: true });
      // Rotated factor axes.
      const ax = (ang, col, txt) => { const c = Math.cos(ang), s = Math.sin(ang); k.strokeStyle = col; k.lineWidth = 1.8; k.beginPath(); k.moveTo(A.X(-c), A.Y(-s)); k.lineTo(A.X(c), A.Y(s)); k.stroke(); label(k, txt, A.X(0.75 * c), A.Y(0.75 * s) - 6, { size: 11, color: col, align: "center" }); };
      ax(th, C.accent, "factor 1"); ax(th + Math.PI / 2, C.good, "factor 2");
      L0.forEach(([u, v], i) => { dot(k, A.X(u), A.Y(v), 5, i < 3 ? C.data : C.bad, C.panel, 1.5); label(k, String(i + 1), A.X(u) + 8, A.Y(v) + 4, { size: 11 }); });
      label(k, narrow ? "loadings; blue 1–3, red 4–6" : "each test's loadings; tests 1–3 blue, 4–6 red", a.x + 4, a.y + 13, { size: 11 });
      label(k, "axes: the rotated factors", a.x + 4, a.y + 29, { size: 11 });
      const cmax = Math.max(...curve.map(c => c[1])) * 1.1, B = boxIn(b, -90, 90, 0, cmax, 44, 46, 12, 36);
      axes(k, B, { xs: [-90, -45, 0, 45, 90], ys: [0, 0.5, 1], fx: v => `${v}°`, fy: v => fmt(v, 1), xl: "rotation θ", grid: true });
      path(k, B, curve, C.accent, 2.2);
      dot(k, B.X(S.th), B.Y(crit(Lr)), 5, C.accent, C.panel, 1.5);
      label(k, "varimax criterion", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "the fit is the same at every θ" : "the likelihood is the same at every θ", b.x + 4, b.y + 29, { size: 11 });
      const rows = Lr.map(r => `(${fmt(r[0], 2)}, ${fmt(r[1], 2)})`).join(" ");
      out.innerHTML = `θ = ${Math.round(S.th)}°: loadings ${rows}. Varimax criterion <b>${fmt(crit(Lr), 3)}</b> (maximum ${fmt(best[1], 3)} at ${best[0]}°). `
        + (Math.abs(S.th - best[0]) < 3 ? "Each test now loads mainly on one factor: tests 1–3 on one, 4–6 on the other." : "ΛΛᵀ, and so the fit, is unchanged; only the description changes.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
