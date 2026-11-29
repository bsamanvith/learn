// Scenes for Fisher information (math/statistics/fisher-information).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, curve, path, dot } = L;
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);

  // ---------- many samples, many log-likelihoods: their slopes at the truth are the score ----------
  L.register("fiscore", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.3, n: 20, seed: 1 };
    knobs(root, S, 2);
    let heads = [];
    const sample = () => { const g = rng(S.seed * 977 + 13), n = Math.round(S.n); heads = Array.from({ length: 1500 }, () => { let h = 0; for (let i = 0; i < n; i++) if (g() < S.p) h++; return h; }); };
    sample();
    wire(root, S, { resample: () => { S.seed++; sample(); } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", sample));
    function draw() {
      const n = Math.round(S.n), p = S.p, I = 1 / (p * (1 - p)), nout = root.querySelector("[data-out=n]"); if (nout) nout.textContent = n;
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.5 });
      // Left: ℓ(q) − ℓ(p) for 25 samples, and the parabola −½ n I (q − p)².
      const w = Math.min(0.45, 4 / Math.sqrt(n * I)), q0 = Math.max(0.005, p - w), q1 = Math.min(0.995, p + w);
      const A = boxIn(a, q0, q1, -8, 3);
      axes(k, A, { xs: [q0, p, q1].map(v => +fmt(v, 2)), ys: [-8, -4, 0], fx: v => fmt(v, 2), fy: v => fmt(v, 0), xl: "q   (curves: ℓ(q) − ℓ(p) for 25 samples)", grid: true });
      const ll = (h, q) => h * Math.log(q / p) + (n - h) * Math.log((1 - q) / (1 - p));
      heads.slice(0, 25).forEach(h => curve(k, A, q => ll(h, q), q0, q1, alpha(C.data, 0.45), 1.2, { n: 80 }));
      curve(k, A, q => -0.5 * n * I * (q - p) ** 2, q0, q1, C.accent, 2.4, { n: 120 });
      k.strokeStyle = C.muted; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(p), A.top); k.lineTo(A.X(p), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, "−½·nI(p)·(q − p)²", A.left + A.width - 4, A.top + 12, { size: 11, color: C.accent, align: "right" });
      // Right: histogram of the score at p over 1500 samples, against N(0, nI).
      const sc = heads.map(h => h / p - (n - h) / (1 - p)), sd = Math.sqrt(n * I);
      const m = sc.reduce((s, v) => s + v, 0) / sc.length, v = sc.reduce((s, x) => s + (x - m) ** 2, 0) / sc.length;
      const x0 = -4 * sd, x1 = 4 * sd, step = 1 / p + 1 / (1 - p), cnt = Array(n + 1).fill(0);
      heads.forEach(h => cnt[h]++);
      const dens = cnt.map(c => c / (sc.length * step));
      const ymax = Math.max(phi(0) / sd, ...dens) * 1.1;
      const B = boxIn(b, x0, x1, 0, ymax);
      axes(k, B, { xs: [-2 * sd, 0, 2 * sd].map(v => +fmt(v, 0)), fx: v => fmt(v, 0), xl: "score at the true p" });
      k.fillStyle = alpha(C.data, 0.5);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      dens.forEach((d, h) => { if (!d) return; const x = h / p - (n - h) / (1 - p); k.fillRect(B.X(x - step / 2) + 0.5, B.Y(d), Math.max(1, B.X(x + step / 2) - B.X(x - step / 2) - 1), B.Y(0) - B.Y(d)); });
      k.restore();
      curve(k, B, x => phi(x / sd) / sd, x0, x1, C.accent, 2, { n: 160 });
      out.innerHTML = `True p = ${fmt(p, 2)}, n = ${n}. Each blue curve is one sample's log-likelihood; they wobble, but on average they bend like the orange parabola with curvature nI(p) = <b>${fmt(n * I, 1)}</b>. `
        + `The slope at p (the score) over 1,500 samples: mean <b>${fmt(m, 2)}</b>, variance <b>${fmt(v, 1)}</b>, against 0 and nI(p). Information is both the spread of the slopes and the average bend. `
        + `Standard error of p̂: 1/√(nI) = <b>${fmt(1 / sd, 3)}</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- KL divergence and its quadratic approximation ----------
  L.register("fikl", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.3, q: 0.45 };
    knobs(root, S, 2);
    const kl = (p, q) => p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q));
    function draw() {
      const p = S.p, q = S.q, I = 1 / (p * (1 - p));
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.6 });
      const A = boxIn(a, 0, 1, 0, 1.2);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 2), fy: v => fmt(v, 1), xl: "q", yl: "KL", grid: true });
      curve(k, A, x => kl(p, x), 0.002, 0.998, C.data, 2.4, { n: 300 });
      curve(k, A, x => 0.5 * I * (x - p) ** 2, 0, 1, C.accent, 2, { n: 200, dash: [5, 4] });
      dot(k, A.X(q), A.Y(Math.min(1.2, kl(p, q))), 5, C.data, C.ink, 1.2);
      dot(k, A.X(p), A.Y(0), 4, C.ink);
      label(k, "KL(p ‖ q)", A.left + A.width * 0.3, A.top + 12, { size: 11, color: C.data });
      label(k, "½·I(p)·(q − p)²", A.left + A.width * 0.3, A.top + 27, { size: 11, color: C.accent });
      // Right: I(p) across p.
      const B = boxIn(b, 0, 1, 0, 25);
      axes(k, B, { xs: [0, 0.5, 1], ys: [0, 4, 12, 25], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "p", yl: "I(p) = 1/(p(1 − p))", grid: true });
      curve(k, B, x => 1 / (x * (1 - x)), 0.01, 0.99, C.accent, 2.2, { n: 200 });
      dot(k, B.X(p), B.Y(Math.min(25, I)), 5, C.accent, C.ink, 1.2);
      out.innerHTML = `p = ${fmt(p, 2)}, q = ${fmt(q, 2)}: KL = <b>${fmt(kl(p, q), 4)}</b>, quadratic approximation <b>${fmt(0.5 * I * (q - p) ** 2, 4)}</b>. `
        + `Near p they agree: Fisher information I(p) = <b>${fmt(I, 2)}</b> is the curvature of KL at its minimum. It is large near 0 and 1, where a small change in p changes the distribution a lot (relatively), and smallest, 4, at p = ½.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
