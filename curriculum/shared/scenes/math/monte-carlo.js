// Scenes for the Monte Carlo tour (math/statistics/monte-carlo): darts estimating π with the
// σ/√n band, and importance sampling a Gaussian tail with a shifted proposal.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path } = L;

  // Upper tail of N(0, 1), with relative accuracy ~1e-7 far into the tail (Numerical Recipes erfcc).
  const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
  const tail = z => 0.5 * erfc(z / Math.SQRT2);
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const sci = v => (v === 0 ? "0" : v.toExponential(2));

  // ---------- darts: estimate π, watch the error shrink like 1/√n ----------
  L.register("mcdarts", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { speed: 2, playing: true };
    knobs(root, S, 0);
    const NMAX = 100000, SIG = 4 * Math.sqrt(Math.PI / 4 * (1 - Math.PI / 4)); // sd of one dart's estimate 4·1{inside}
    let g, pts, n, hits, trace, acc;
    const reset = () => { g = rng(11 + Math.floor(Math.random() * 1e6)); pts = []; n = 0; hits = 0; trace = []; acc = 0; };
    reset();
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset });
    function throwOne() {
      const x = g(), y = g(), inside = x * x + y * y < 1;
      n++; if (inside) hits++;
      if (pts.length < 2500) pts.push([x, y, inside]);
      const lg = Math.log10(n);
      if (!trace.length || lg - trace[trace.length - 1][0] > 0.004) trace.push([lg, 4 * hits / n]);
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.4, wide: 0.44, narrow: 1.5 });
      // Left: the unit square with a quarter circle.
      const side = Math.min(a.w - 30, a.h - 30), A = { left: a.x + (a.w - side) / 2, top: a.y + 8, width: side, height: side };
      A.X = v => A.left + v * side; A.Y = v => A.top + (1 - v) * side;
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(A.left, A.top, side, side);
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.arc(A.X(0), A.Y(0), side, -Math.PI / 2, 0); k.stroke();
      const r = side > 260 ? 1.8 : 1.4;
      for (const [x, y, ins] of pts) { k.fillStyle = ins ? alpha(C.accent, 0.75) : alpha(C.muted, 0.55); k.fillRect(A.X(x) - r, A.Y(y) - r, 2 * r, 2 * r); }
      label(k, pts.length < n ? `showing the first ${pts.length.toLocaleString()} darts` : `${n.toLocaleString()} darts`, A.left + side / 2, A.top + side + 16, { align: "center", size: 11, color: C.muted });
      // Right: running estimate of π on a log-n axis, with the ±1.96σ/√n band.
      const B = boxIn(b, 0, 5, 2.6, 3.7, 44, 16, 14, 40);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5], ys: [2.6, 2.8, 3, 3.2, 3.4, 3.6], fx: v => (v ? "1e" + v : "1"), fy: v => fmt(v, 1), xl: "darts n (log scale)", grid: true });
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      k.fillStyle = alpha(C.data, 0.15); k.beginPath();
      for (let i = 0; i <= 100; i++) { const lg = 5 * i / 100; k.lineTo(B.X(lg), B.Y(Math.PI + 1.96 * SIG / Math.sqrt(10 ** lg))); }
      for (let i = 100; i >= 0; i--) { const lg = 5 * i / 100; k.lineTo(B.X(lg), B.Y(Math.PI - 1.96 * SIG / Math.sqrt(10 ** lg))); }
      k.closePath(); k.fill(); k.restore();
      curve(k, B, () => Math.PI, 0, 5, C.ink, 1.2, { dash: [5, 4] });
      path(k, B, trace, C.accent, 2.2);
      label(k, "π", B.left + B.width - 4, B.Y(Math.PI) - 6, { align: "right", size: 12, color: C.ink });
      label(k, "shaded: π ± 1.96σ/√n", B.left + B.width - 4, B.top + 4, { base: "top", align: "right", size: 11, color: C.muted });
      const est = n ? 4 * hits / n : NaN;
      out.innerHTML = `n = <b>${n.toLocaleString()}</b> · estimate 4 × (fraction inside) = <b>${n ? fmt(est, 4) : "–"}</b> · error <b>${n ? fmt(Math.abs(est - Math.PI), 4) : "–"}</b> · predicted error σ/√n = ${n ? fmt(SIG / Math.sqrt(n), 4) : "–"} with σ = ${fmt(SIG, 3)}. `
        + `Ten times more darts buys only about three times less error.`;
    }
    return { el: root, tick(dt) {
      if (S.playing && n < NMAX) { acc += (dt || 16) / 1000 * 30 * 10 ** (S.speed - 1); while (acc >= 1 && n < NMAX) { throwOne(); acc--; } }
      draw();
    } };
  });

  // ---------- importance sampling a Gaussian tail ----------
  L.register("mcimportance", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 4, s: 0, playing: true };
    knobs(root, S, 1);
    const NMAX = 10000;
    let g, n, sum, trace, recent, acc;
    const reset = () => { g = rng(5 + Math.floor(Math.random() * 1e6)); n = 0; sum = 0; trace = []; recent = []; acc = 0; };
    reset();
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    function sampleOne() {
      const y = S.s + gauss(g), w = Math.exp(-S.s * y + S.s * S.s / 2), v = y > S.a ? w : 0;
      n++; sum += v; recent.push([y, v]); if (recent.length > 400) recent.shift();
      if (n % 20 === 0) trace.push([Math.log10(n), sum / n]);
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.44, narrow: 1.4 });
      const p = tail(S.a);
      // Left: target p, proposal q, the event region, and the latest samples.
      const A = boxIn(a, -4, 10, 0, 0.45, 30, 16, 10, 40);
      axes(k, A, { xs: [-4, -2, 0, 2, 4, 6, 8, 10], ys: [], fx: v => fmt(v, 0), xl: "z" });
      k.fillStyle = alpha(C.good || C.accent, 0.14); k.fillRect(A.X(S.a), A.top, A.left + A.width - A.X(S.a), A.height);
      curve(k, A, x => phi(x), -4, 10, C.ink, 2, { dash: [5, 4] });
      curve(k, A, x => phi(x - S.s), -4, 10, C.data, 2.4);
      for (const [y, v] of recent) {
        if (y < -4 || y > 10) continue;
        k.fillStyle = v > 0 ? alpha(C.accent, 0.8) : alpha(C.muted, 0.35);
        const h = v > 0 ? Math.min(A.height * 0.9, 6 + 10 * Math.max(0, Math.log10(v / p) + 2)) : 5;
        k.fillRect(A.X(y) - 1, A.top + A.height - h, 2, h);
      }
      label(k, "dashed: target N(0, 1) · solid: proposal N(s, 1)", A.left + 4, A.top + 2, { base: "top", size: 11, color: C.muted });
      label(k, `event z > ${fmt(S.a, 1)}`, Math.min(A.X(S.a) + 4, A.left + A.width - 70), A.top + 18, { base: "top", size: 11, color: C.ink });
      // Right: running estimate on log axes, with the truth.
      const lo = Math.floor(Math.log10(p)) - 1.5, hi = Math.log10(p) + 1.5;
      const B = boxIn(b, 1, 4, lo, hi, 52, 16, 14, 40);
      const yt = []; for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) yt.push(e);
      axes(k, B, { xs: [1, 2, 3, 4], ys: yt, fx: v => "1e" + v, fy: v => "1e" + v, xl: "samples n (log scale)", grid: true });
      curve(k, B, () => Math.log10(p), 1, 4, C.ink, 1.2, { dash: [5, 4] });
      path(k, B, trace.map(([x, v]) => [x, v > 0 ? Math.log10(v) : lo - 1]), C.accent, 2.2);
      label(k, "estimate 0 sits below the axis", B.left + 6, B.top + B.height - 6, { size: 10, color: C.muted });
      // Exact per-sample relative sd: E_q[1{y>a} w²] = e^{s²} P(Z > a + s).
      const m2 = Math.exp(S.s * S.s) * tail(S.a + S.s), rel = Math.sqrt(Math.max(0, m2 / (p * p) - 1)), ess = p * p / m2;
      const est = n ? sum / n : 0;
      out.innerHTML = `P(Z > ${fmt(S.a, 1)}) = <b>${sci(p)}</b> · estimate after ${n.toLocaleString()} samples <b>${sci(est)}</b> · `
        + `relative error predicted at n = 10,000: <b>${fmt(rel / 100, 3)}</b> (effective sample size about ${ess * 10000 < 1 ? "under 1" : Math.round(ess * 10000).toLocaleString()} of 10,000). `
        + (S.s < 0.5 ? "With s = 0 this is plain Monte Carlo: almost no sample lands in the event. Slide s towards the threshold." : S.s > S.a + 1.5 ? "Past the threshold the proposal is too far out: the few samples near the boundary carry huge weights." : "Centring the proposal near the threshold puts samples in the event with modest weights.");
    }
    return { el: root, tick(dt) {
      if (S.playing && n < NMAX) { acc += (dt || 16) / 1000 * 600; while (acc >= 1 && n < NMAX) { sampleOne(); acc--; } }
      draw();
    } };
  });
})();
