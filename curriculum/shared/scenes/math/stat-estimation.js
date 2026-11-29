// Scenes for point estimation (math/statistics/point-estimation).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, dot } = L;

  // ---------- estimating the top of a uniform: four estimators, repeated samples ----------
  L.register("petank", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { est: "umax", n: 5, playing: true };
    knobs(root, S, 0);
    let g = rng(5), vals = { mom: [], max: [], umax: [], best: [] }, last = [];
    const reset = () => { vals = { mom: [], max: [], umax: [], best: [] }; };
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset }, () => {});
    root.querySelector("input[data-k=n]")?.addEventListener("input", reset);
    const NAMES = { mom: "2x̄ (method of moments)", max: "max (MLE)", umax: "(n+1)/n · max (unbiased)", best: "(n+2)/(n+1) · max (least MSE)" };
    const theoryMSE = n => ({ mom: 1 / (3 * n), max: 2 / ((n + 1) * (n + 2)), umax: 1 / (n * (n + 2)), best: 1 / (n + 1) ** 2 });
    function one() {
      const n = Math.round(S.n), xs = Array.from({ length: n }, () => g());
      last = xs;
      const m = xs.reduce((s, v) => s + v, 0) / n, M = Math.max(...xs);
      const e = { mom: 2 * m, max: M, umax: (n + 1) / n * M, best: (n + 2) / (n + 1) * M };
      for (const k in e) { vals[k].push(e[k]); if (vals[k].length > 4000) vals[k].shift(); }
    }
    function draw() {
      const n = Math.round(S.n), v = vals[S.est];
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.1 });
      const x0 = 0.3, x1 = 1.7, nb = 42, w = (x1 - x0) / nb, h = Array(nb).fill(0);
      v.forEach(x => { const i = Math.floor((x - x0) / w); if (i >= 0 && i < nb) h[i]++; });
      const ymax = Math.max(1, ...h) * 1.15;
      const A = boxIn(a, x0, x1, 0, ymax);
      axes(k, A, { xs: [0.5, 1, 1.5], fx: v => fmt(v, 1), xl: "estimate of θ (true θ = 1)" });
      k.fillStyle = alpha(C.data, 0.5);
      h.forEach((c, i) => k.fillRect(A.X(x0 + i * w) + 0.5, A.Y(c), A.X(x0 + (i + 1) * w) - A.X(x0 + i * w) - 1, A.Y(0) - A.Y(c)));
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(1), A.top); k.lineTo(A.X(1), A.top + A.height); k.stroke();
      const m = v.reduce((s, x) => s + x, 0) / (v.length || 1), vr = v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length || 1);
      if (v.length) { k.strokeStyle = C.ink; k.setLineDash([4, 3]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.X(m), A.top + 10); k.lineTo(A.X(m), A.top + A.height); k.stroke(); k.setLineDash([]); }
      last.forEach(x => dot(k, A.X(Math.max(x0, x)), A.top + A.height - 6, 2.5, alpha(C.muted, 0.8)));
      label(k, "true θ", A.X(1) + 4, A.top + 10, { size: 11, color: C.accent });
      label(k, NAMES[S.est], A.left + 4, A.top + 26, { size: 11, color: C.ink });
      // Right: bias² + variance stacked for all four, simulated, with the theoretical MSE tick.
      const th = theoryMSE(n), keys = ["mom", "max", "umax", "best"];
      const stats = keys.map(key => { const u = vals[key], mu = u.reduce((s, x) => s + x, 0) / (u.length || 1); return { key, b2: (mu - 1) ** 2, var: u.reduce((s, x) => s + (x - mu) ** 2, 0) / (u.length || 1) }; });
      const mx = Math.max(th.mom, ...stats.map(s => s.b2 + s.var)) * 1.1;
      let y = b.y + 16;
      label(k, "MSE = bias² + variance", b.x, y, { size: 12, color: C.ink }); y += 20;
      const lab = { mom: "2x̄", max: "max", umax: "(n+1)/n·max", best: "(n+2)/(n+1)·max" };
      for (const s of stats) {
        label(k, lab[s.key], b.x, y + 11, { size: 11, color: s.key === S.est ? C.ink : C.muted });
        const W = b.w - 120, x = b.x + 112;
        k.fillStyle = alpha(C.bad, 0.7); k.fillRect(x, y, W * s.b2 / mx, 14);
        k.fillStyle = alpha(C.data, 0.6); k.fillRect(x + W * s.b2 / mx, y, W * s.var / mx, 14);
        k.strokeStyle = C.ink; k.lineWidth = 1.5; const tx = x + W * th[s.key] / mx; k.beginPath(); k.moveTo(tx, y - 3); k.lineTo(tx, y + 17); k.stroke();
        y += 28;
      }
      label(k, "red: bias²  blue: variance  |: theory", b.x, y + 4, { size: 11 });
      out.innerHTML = `${v.length} samples of n = ${n} from Uniform(0, 1). ${NAMES[S.est]}: mean <b>${fmt(m, 3)}</b>, bias <b>${fmt(m - 1, 3)}</b>, variance <b>${fmt(vr, 4)}</b>, MSE <b>${fmt((m - 1) ** 2 + vr, 4)}</b> (theory ${fmt(th[S.est], 4)}). `
        + "The max is biased low but has a small variance; scaling it up removes the bias, and scaling slightly less than that gives the smallest MSE of all. 2x̄ is unbiased and the worst.";
    }
    let acc = 0;
    return { el: root, tick(dt) { if (S.playing) { acc += (dt || 16) / 1000 * 30; while (acc >= 1) { one(); acc--; } } draw(); } };
  });

  // ---------- James–Stein: shrink toward zero and win everywhere (d ≥ 3) ----------
  // E[1/χ²_d(λ)] = Σ_j Pois(j; λ/2) / (d + 2j − 2), the noncentral χ² as a Poisson mixture.
  const invNC = (d, lam) => { let s = 0, p = Math.exp(-lam / 2); for (let j = 0; j < 400; j++) { s += p / (d + 2 * j - 2); p *= lam / 2 / (j + 1); if (j > lam && p < 1e-12) break; } return s; };
  L.register("pejs", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 10, norm: 2, seed: 3 };
    knobs(root, S, 1);
    wire(root, S, { resample: () => { S.seed++; } });
    function draw() {
      const d = Math.round(S.d), dout = root.querySelector("[data-out=d]"); if (dout) dout.textContent = d;
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.1 });
      // Left: the d coordinates, truth, raw X and JS estimate.
      const g = rng(S.seed * 101 + d), th = Array.from({ length: d }, (_, i) => S.norm / Math.sqrt(d) * (i % 2 ? 1 : -1) * (0.4 + 1.2 * ((i * 37) % 10) / 9) / 1.0);
      const sc = S.norm / Math.sqrt(th.reduce((s, v) => s + v * v, 0) || 1); for (let i = 0; i < d; i++) th[i] *= sc;
      const X = th.map(t => t + gauss(g)), n2 = X.reduce((s, v) => s + v * v, 0), f = Math.max(0, 1 - (d - 2) / n2);
      const A = boxIn(a, 0, d + 1, -4.5, 6);
      axes(k, A, { ys: [-4, 0, 4], fy: v => fmt(v, 0), xl: "coordinate i", grid: true });
      for (let i = 0; i < d; i++) {
        const x = A.X(i + 1);
        k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(x, A.Y(X[i])); k.lineTo(x, A.Y(f * X[i])); k.stroke();
        dot(k, x - 0.0, A.Y(th[i]), 4, null, C.accent, 2);
        dot(k, x, A.Y(X[i]), 3.2, alpha(C.muted, 0.9));
        dot(k, x, A.Y(f * X[i]), 3.6, C.data);
      }
      label(k, "○ θ", A.left + 6, A.top + 10, { size: 11, color: C.accent }); label(k, "● X", A.left + 40, A.top + 10, { size: 11, color: C.muted }); label(k, "● James–Stein", A.left + 80, A.top + 10, { size: 11, color: C.data });
      const errX = X.reduce((s, v, i) => s + (v - th[i]) ** 2, 0), errJ = X.reduce((s, v, i) => s + (f * v - th[i]) ** 2, 0);
      // Right: risk against ‖θ‖ for X (flat at d) and James–Stein (exact).
      const B = boxIn(b, 0, 12, 0, d * 1.1);
      axes(k, B, { xs: [0, 4, 8, 12], ys: [0, d / 2, d].map(v => +fmt(v, 0)), fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "‖θ‖ (curve: James–Stein risk)", grid: true });
      curve(k, B, () => d, 0, 12, C.muted, 2, { dash: [5, 4] });
      curve(k, B, r => d - (d - 2) ** 2 * invNC(d, r * r), 0, 12, C.data, 2.4, { n: 120 });
      const R = d - (d - 2) ** 2 * invNC(d, S.norm ** 2);
      dot(k, B.X(S.norm), B.Y(R), 4.5, C.accent);
      label(k, "X: risk d", B.left + B.width - 4, B.Y(d) - 6, { align: "right", size: 11, color: C.muted });
      out.innerHTML = `d = ${d}, ‖θ‖ = ${fmt(S.norm, 1)}. James–Stein multiplies X by 1 − (d − 2)/‖X‖² = <b>${fmt(f, 3)}</b> (clipped at 0). This draw: squared error <b>${fmt(errX, 2)}</b> for X, <b>${fmt(errJ, 2)}</b> for JS. `
        + `Risk: ${d} for X, <b>${fmt(R, 2)}</b> for JS. ` + (d < 3 ? "For d ≤ 2 there is nothing to gain: (d − 2)² = 0." : "JS is better for every θ, most of all near 0, and never worse; the gain fades as ‖θ‖ grows.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
