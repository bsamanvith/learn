// Scene for the Poisson-process tour (math/probability/poisson-processes): a stream of arrivals with
// Poisson counts and exponential gaps, thinning into two independent streams, and the bus paradox.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve } = L;
  const pois = (lam, k) => { let p = Math.exp(-lam); for (let i = 1; i <= k; i++) p *= lam / i; return p; };
  // Gamma(shape k, scale 1) by Marsaglia–Tsang, with the U^(1/k) boost for k < 1.
  function gamma(g, k) {
    if (k < 1) return gamma(g, k + 1) * Math.pow(g(), 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = gauss(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
  }
  const WIN = 60;

  L.register("ppstream", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "stream", u: 0.4 };
    let seed = 5, U;   // U: one long stream of unit-rate arrivals, rescaled for each rate; plus a uniform mark per arrival
    function fresh() {
      const g = rng(seed++ * 7717 + 3); let t = 0; U = { t: [], m: [], g };
      while (t < 12 * WIN) { t += -Math.log(1 - g()); U.t.push(t); U.m.push(g()); }
    }
    fresh();
    knobs(root, S, 2);
    wire(root, S, { fresh });
    const tick = (k, x, y0, y1, col, lw = 1.6) => { k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); k.moveTo(x, y0); k.lineTo(x, y1); k.stroke(); };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.6 });
      if (S.mode === "stream" || S.mode === "thin") {
        const lam = S.mode === "stream" ? 0.5 + 7.5 * S.u : 4, p = S.mode === "thin" ? S.u : 1;
        if (ou) ou.textContent = S.mode === "stream" ? `λ = ${fmt(lam, 2)}` : `p = ${fmt(p, 2)}`;
        const arr = U.t.map(t => t / lam).filter(t => t < WIN);
        // Left: the first 10 time units as a timeline in 5 rows, then the per-window counts.
        const rows = narrow ? 4 : 5, span = 10 / rows, top = a.y + 26, rh = (a.h - 70) / rows;
        label(k, S.mode === "stream" ? `arrivals at rate λ = ${fmt(lam, 2)}, time 0–10` : `rate 4, each arrival kept (orange) with probability ${fmt(p, 2)}`, a.x + 4, a.y + 6, { base: "top", size: 11, color: C.muted });
        for (let r = 0; r < rows; r++) {
          const y = top + r * rh + rh / 2, x0 = a.x + 30, w = a.w - 40;
          k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.moveTo(x0, y); k.lineTo(x0 + w, y); k.stroke();
          label(k, fmt(r * span, 0), x0 - 6, y, { align: "right", base: "middle", size: 10, color: C.muted });
          for (let i = 0; i < arr.length; i++) {
            const t = arr[i]; if (t < r * span || t >= (r + 1) * span) continue;
            const keep = U.m[i] < p, x = x0 + (t - r * span) / span * w;
            tick(k, x, y - rh * 0.32, y + rh * 0.32, keep ? C.accent : C.data, 2);
          }
        }
        // Right: counts in WIN unit windows against Poisson.
        const cnt = new Array(WIN).fill(0), cntD = new Array(WIN).fill(0);
        arr.forEach((t, i) => { const w = Math.floor(t); if (U.m[i] < p) cnt[w]++; else cntD[w]++; });
        if (S.mode === "stream") {
          const kmax = Math.max(6, Math.ceil(lam + 3.5 * Math.sqrt(lam))), h = new Array(kmax + 1).fill(0);
          cnt.forEach(c => { if (c <= kmax) h[c]++; });
          const ymax = Math.max(...h.map(v => v / WIN), pois(lam, Math.floor(lam))) * 1.2;
          const B = boxIn(b, -0.6, kmax + 0.6, 0, ymax, 34, 18, 12, 38);
          axes(k, B, { xs: [...Array(kmax + 1).keys()].filter(i => kmax < 14 || i % 2 === 0), ys: [0, +(ymax / 2).toFixed(2)], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "arrivals per unit time" });
          const bw = 0.7 * (B.X(1) - B.X(0));
          k.fillStyle = alpha(C.accent, 0.5);
          h.forEach((c, i) => { const v = c / WIN; k.fillRect(B.X(i) - bw / 2, B.Y(v), bw, B.Y(0) - B.Y(v)); });
          for (let i = 0; i <= kmax; i++) L.dot(k, B.X(i), B.Y(pois(lam, i)), 3.5, C.ink, C.ink, 1);
          label(k, `bars: ${WIN} windows · dots: Poisson(${fmt(lam, 1)})`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
          const m = cnt.reduce((s, v) => s + v, 0) / WIN, v = cnt.reduce((s, x) => s + (x - m) ** 2, 0) / (WIN - 1);
          out.innerHTML = `Gaps between arrivals are independent exponentials with mean 1/λ = <b>${fmt(1 / lam, 3)}</b>. Count the arrivals in each of ${WIN} unit windows: the counts are Poisson(λ), independent across windows, with mean = variance = λ. `
            + `Here the sample mean is <b>${fmt(m, 2)}</b> and the sample variance <b>${fmt(v, 2)}</b>. Those are three descriptions of one process.`;
        } else {
          // Scatter of (kept, dropped) per window: independence shows as no tilt.
          const B = boxIn(b, -0.5, 11, -0.5, 11, 34, 18, 12, 38);
          axes(k, B, { xs: [0, 5, 10], ys: [0, 5, 10], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "kept per window", grid: true });
          const g = rng(seed * 13 + 1);
          for (let i = 0; i < WIN; i++) L.dot(k, B.X(cnt[i] + 0.5 * (g() - 0.5)), B.Y(cntD[i] + 0.5 * (g() - 0.5)), 3.4, alpha(C.accent, 0.7), alpha(C.accent, 0.7), 1);
          L.dot(k, B.X(4 * p), B.Y(4 * (1 - p)), 6, C.panel, C.ink, 2);
          label(k, "dropped per window (vertical) · ring: means", B.left + 4, B.top - 4, { size: 11, color: C.muted });
          const mk = cnt.reduce((s, v) => s + v, 0) / WIN, md = cntD.reduce((s, v) => s + v, 0) / WIN;
          let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < WIN; i++) { sxy += (cnt[i] - mk) * (cntD[i] - md); sxx += (cnt[i] - mk) ** 2; syy += (cntD[i] - md) ** 2; }
          const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
          out.innerHTML = `Keep each arrival of a rate-4 stream independently with probability ${fmt(p, 2)}. The kept arrivals form a Poisson process of rate <b>${fmt(4 * p, 2)}</b>, the dropped ones a Poisson process of rate <b>${fmt(4 * (1 - p), 2)}</b>, and the two are <b>independent</b>. `
            + `Sample correlation of the window counts: ${fmt(r, 2)}. That independence is special to Poisson: split a fixed number of arrivals and the two counts would be negatively correlated.`;
        }
      } else {
        // Bus paradox: Gamma(shape) gaps with mean 10.
        const shape = 2 ** (-2 + 8 * S.u); if (ou) ou.textContent = `shape ${fmt(shape, shape < 1 ? 2 : 1)}`;
        const g = rng(seed * 31 + Math.round(shape * 100)), gaps = []; let t = 0;
        while (t < 400) { const x = 10 * gamma(g, shape) / shape; gaps.push(x); t += x; }
        const A = { x: a.x, y: a.y, w: a.w, h: a.h };
        label(k, `buses with mean gap 10 min, time 0–120`, A.x + 4, A.y + 6, { base: "top", size: 11, color: C.muted });
        const rows = narrow ? 3 : 4, span = 120 / rows, top = A.y + 26, rh = (A.h - 60) / rows;
        let c = 0; const times = gaps.map(x => (c += x));
        for (let r = 0; r < rows; r++) {
          const y = top + r * rh + rh / 2, x0 = A.x + 30, w = A.w - 40;
          k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.moveTo(x0, y); k.lineTo(x0 + w, y); k.stroke();
          label(k, fmt(r * span, 0), x0 - 6, y, { align: "right", base: "middle", size: 10, color: C.muted });
          for (const tt of times) if (tt >= r * span && tt < (r + 1) * span) tick(k, x0 + (tt - r * span) / span * w, y - rh * 0.3, y + rh * 0.3, C.data, 2.4);
        }
        // Right: mean wait as a function of shape, with the current point.
        const B = boxIn(b, -2.2, 6.2, 0, 32, 34, 18, 12, 38);
        axes(k, B, { xs: [-2, 0, 2, 4, 6], ys: [0, 5, 10, 20, 30], fx: v => fmt(2 ** v, v < 0 ? 2 : 0), fy: v => fmt(v, 0), xl: "gap shape (log scale)", grid: true });
        curve(k, B, s => 5 * (1 + 2 ** -s), -2.2, 6.2, C.accent, 2.4);
        curve(k, B, () => 5, -2.2, 6.2, alpha(C.muted, 0.9), 1.2, { dash: [5, 4] });
        const ls = Math.log2(shape), mw = 5 * (1 + 1 / shape);
        L.dot(k, B.X(ls), B.Y(mw), 6, C.accent, C.panel, 2);
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(0), B.top); k.lineTo(B.X(0), B.top + B.height); k.stroke(); k.setLineDash([]);
        label(k, "Poisson", B.X(0) + 4, B.top + 10, { size: 10, color: C.muted });
        label(k, "mean wait (min) · dashed: half a gap", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Gaps are Gamma with shape ${fmt(shape, 2)} and mean 10 minutes${Math.abs(ls) < 0.05 ? " (exponential: a Poisson process)" : shape > 8 ? " (nearly regular)" : shape < 1 ? " (bunched)" : ""}. Arriving at a random time, you wait on average E[G²]/(2E[G]) = 5(1 + 1/shape) = <b>${fmt(mw, 2)}</b> minutes, not 5. `
          + `You are more likely to land in a long gap: the gap you land in averages ${fmt(2 * mw, 1)} minutes. For Poisson buses the wait is a full 10 minutes, because the exponential has no memory.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
