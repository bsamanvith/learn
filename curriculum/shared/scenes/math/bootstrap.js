// Scene for the bootstrap tour (math/statistics/bootstrap): resample one dataset with replacement,
// build the bootstrap distribution of a statistic, and compare it with the true sampling distribution.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, wire, rng, gauss, boxIn, axes } = L;
  const N = 20, BMAX = 4000, TRUTH = 4000;
  const POP = {
    normal: { name: "normal N(0, 1)", draw: g => gauss(g), mean: 0, median: 0, max: Infinity },
    skewed: { name: "exponential(1)", draw: g => -Math.log(1 - g()), mean: 1, median: Math.LN2, max: Infinity },
    heavy: { name: "Pareto, α = 1.5 (infinite variance)", draw: g => Math.pow(1 - g(), -1 / 1.5), mean: 3, median: Math.pow(2, 1 / 1.5), max: Infinity },
    uniform: { name: "uniform(0, 1)", draw: g => g(), mean: 0.5, median: 0.5, max: 1 },
  };
  const STAT = {
    mean: a => a.reduce((s, v) => s + v, 0) / a.length,
    median: a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; },
    max: a => Math.max(...a),
  };
  const q = (s, p) => s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))];
  const sd = a => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, a.length - 1)); };

  L.register("bsresample", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pop: "skewed", stat: "mean", playing: true };
    let g = rng(17 + Math.floor(Math.random() * 1e6)), data, theta, boots, counts, truth, range, acc = 0;
    function newTruth() {
      const P = POP[S.pop], f = STAT[S.stat], t = [];
      for (let r = 0; r < TRUTH; r++) { const a = []; for (let i = 0; i < N; i++) a.push(P.draw(g)); t.push(f(a)); }
      truth = t.sort((x, y) => x - y);
    }
    function newData() {
      const P = POP[S.pop]; data = []; for (let i = 0; i < N; i++) data.push(P.draw(g));
      theta = STAT[S.stat](data); boots = []; counts = new Array(N).fill(1); acc = 0;
      const lo = Math.min(q(truth, 0.005), theta), hi = Math.max(q(truth, 0.995), theta), pad = 0.08 * (hi - lo || 1);
      range = [lo - pad, hi + pad];
    }
    function resampleOne() {
      counts = new Array(N).fill(0); const a = [];
      for (let i = 0; i < N; i++) { const j = Math.floor(g() * N); counts[j]++; a.push(data[j]); }
      boots.push(STAT[S.stat](a));
    }
    newTruth(); newData();
    wire(root, S, { play: () => { S.playing = !S.playing; }, data: newData, reset: () => { boots = []; counts = new Array(N).fill(1); } }, () => { newTruth(); newData(); });
    function hist(vals, B, nb, color, fill) {
      const w = (range[1] - range[0]) / nb, h = new Array(nb).fill(0);
      for (const v of vals) { const i = Math.floor((v - range[0]) / w); if (i >= 0 && i < nb) h[i]++; }
      const dens = h.map(c => c / (vals.length * w));
      k_.beginPath(); k_.moveTo(B.X(range[0]), B.Y(0));
      dens.forEach((d, i) => { k_.lineTo(B.X(range[0] + i * w), B.Y(d)); k_.lineTo(B.X(range[0] + (i + 1) * w), B.Y(d)); });
      k_.lineTo(B.X(range[1]), B.Y(0));
      if (fill) { k_.fillStyle = fill; k_.fill(); }
      k_.strokeStyle = color; k_.lineWidth = 1.6; k_.stroke();
      return Math.max(...dens);
    }
    let k_;
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.42, wide: 0.44, narrow: 1.6 });
      k_ = k;
      // Left: the data, with the multiplicity of each point in the latest resample stacked above it.
      const lo = Math.min(...data), hi = Math.max(...data), pad = 0.06 * (hi - lo || 1);
      const A = boxIn(a, lo - pad, hi + pad, 0, 6, 14, 26, 14, 38);
      const tk = []; const step = (hi - lo) > 20 ? 10 : (hi - lo) > 6 ? 2 : (hi - lo) > 2.5 ? 1 : 0.5;
      for (let t = Math.ceil((lo - pad) / step) * step; t <= hi + pad; t += step) tk.push(+t.toFixed(2));
      axes(k, A, { xs: tk, ys: [], fx: v => fmt(v, step < 1 ? 1 : 0), xl: "data values" });
      const r = Math.max(3, Math.min(6, A.height / 14));
      data.forEach((v, i) => {
        L.dot(k, A.X(v), A.Y(0) - r - 1, r, null, alpha(C.ink, 0.6), 1.2);
        for (let c = 0; c < counts[i]; c++) L.dot(k, A.X(v), A.Y(0) - r - 1 - (c + 1) * (2 * r + 1), r, alpha(C.accent, 0.85), null);
      });
      const distinct = counts.filter(c => c > 0).length;
      label(k, boots.length ? `latest resample: ${distinct} of ${N} points distinct` : `${N} data points`, A.left, A.top - 12, { size: 11, color: C.muted });
      // Right: bootstrap distribution (filled) against the true sampling distribution (outline).
      const nb = 40, peakT = (() => { const w = (range[1] - range[0]) / nb, h = new Array(nb).fill(0); for (const v of truth) { const i = Math.floor((v - range[0]) / w); if (i >= 0 && i < nb) h[i]++; } return Math.max(...h) / (truth.length * w); })();
      let peakB = 0;
      if (boots.length > 20) { const w = (range[1] - range[0]) / nb, h = new Array(nb).fill(0); for (const v of boots) { const i = Math.floor((v - range[0]) / w); if (i >= 0 && i < nb) h[i]++; } peakB = Math.max(...h) / (boots.length * w); }
      const B = boxIn(b, range[0], range[1], 0, 1.12 * Math.max(peakT, Math.min(peakB, 3 * peakT)), 14, 26, 14, 38);
      const span = range[1] - range[0], st2 = span > 20 ? 10 : span > 8 ? 2 : span > 3 ? 1 : span > 1.2 ? 0.5 : span > 0.5 ? 0.2 : 0.1;
      const t2 = []; for (let t = Math.ceil(range[0] / st2) * st2; t <= range[1]; t += st2) t2.push(+t.toFixed(2));
      axes(k, B, { xs: t2, ys: [], fx: v => fmt(v, st2 < 1 ? 1 : 0), xl: `${S.stat} of a sample of ${N}` });
      k.save(); k.beginPath(); k.rect(B.left, B.top - 2, B.width, B.height + 4); k.clip();
      if (boots.length > 20) hist(boots, B, nb, C.accent, alpha(C.accent, 0.28));
      hist(truth, B, nb, C.ink, null);
      k.restore();
      const P = POP[S.pop], target = P[S.stat];
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(theta), B.top); k.lineTo(B.X(theta), B.top + B.height); k.stroke();
      if (isFinite(target)) { k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.X(target), B.top); k.lineTo(B.X(target), B.top + B.height); k.stroke(); k.setLineDash([]); }
      label(k, "filled: bootstrap · outline: true sampling distribution", B.left, B.top - 12, { size: 11, color: C.muted });
      // Readout.
      const sb = [...boots].sort((x, y) => x - y), seB = boots.length > 1 ? sd(boots) : NaN, seT = sd(truth);
      const ci = boots.length > 40 ? [q(sb, 0.025), q(sb, 0.975)] : null;
      out.innerHTML = `Population ${P.name}, n = ${N} · sample ${S.stat} θ̂ = <b>${fmt(theta, 3)}</b> (solid line)${isFinite(target) ? `, true value ${fmt(target, 3)} (dashed)` : ""} · B = ${boots.length.toLocaleString()} resamples · `
        + `bootstrap SE <b>${boots.length > 1 ? fmt(seB, 3) : "–"}</b> vs true SE <b>${fmt(seT, 3)}</b>`
        + (ci ? ` · 95% percentile interval [${fmt(ci[0], 3)}, ${fmt(ci[1], 3)}]${isFinite(target) ? (ci[0] <= target && target <= ci[1] ? ", covers the truth" : ", <b>misses</b> the truth") : ""}. ` : ". ")
        + (S.stat === "max" ? "For the maximum, about 64% of resamples reproduce the sample maximum exactly: the bootstrap distribution has a spike the true one lacks." : S.pop === "heavy" && S.stat === "mean" ? "With infinite variance, one huge point dominates every resample that contains it, and the intervals often miss." : "The bootstrap distribution is centred on θ̂, not θ, but its spread estimates the true spread.");
    }
    return { el: root, tick(dt) {
      if (S.playing && boots.length < BMAX) { acc += (dt || 16) / 1000 * (boots.length < 60 ? 12 : 250); while (acc >= 1 && boots.length < BMAX) { resampleOne(); acc--; } }
      draw();
    } };
  });
})();
