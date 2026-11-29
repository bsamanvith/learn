// Scenes for likelihood ratio tests (math/statistics/likelihood-ratio-tests).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, shape, label, knobs, wire, box, boxIn, axes, curve } = L;
  const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  // Standard normal upper tail, via a rational erfc approximation (error < 1.2e-7).
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const Q = z => 0.5 * erfc(z / Math.SQRT2);

  // ---------- Neyman–Pearson: one-sided vs two-sided rejection regions for a normal mean ----------
  L.register("lrnp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 10, mu: 1, side: "one" };
    knobs(root, S, 2);
    wire(root, S);
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const se = 1 / Math.sqrt(S.n), one = S.side === "one";
      const c1 = 1.6449 * se, c2 = 1.96 * se;
      const lo = -4 * se, hi = Math.max(S.mu + 4 * se, 5 * se);
      const top = npdf(0, 0, se) * 1.15;
      const { k, W, H } = shape(cv, 0.42, 0.95);
      const nar = W < 520, T0 = nar ? 56 : 34;
      const B = box(lo, hi, 0, top, 24, T0, W - 40, H - T0 - 40);
      const xt = []; const st = hi - lo > 2.5 ? 1 : hi - lo > 1.2 ? 0.5 : 0.25;
      for (let x = Math.ceil(lo / st) * st; x <= hi + 1e-9; x += st) xt.push(+x.toFixed(2));
      axes(k, B, { xs: xt, fx: v => fmt(v, st < 1 ? 2 : 0), xl: "sample mean" });
      // Shade the rejection region under each density: red = size α under H0, green = power under H1.
      const reg = x => one ? x > c1 : Math.abs(x) > c2;
      const shade = (m, col) => {
        k.fillStyle = alpha(col, 0.3);
        let open = false;
        for (let s = 0; s <= 400; s++) {
          const x = lo + (hi - lo) * s / 400, inR = reg(x);
          if (inR && !open) { k.beginPath(); k.moveTo(B.X(x), B.Y(0)); open = true; }
          if (inR) k.lineTo(B.X(x), B.Y(npdf(x, m, se)));
          if ((!inR || s === 400) && open) { k.lineTo(B.X(x), B.Y(0)); k.closePath(); k.fill(); open = false; }
        }
      };
      shade(S.mu, C.good); shade(0, C.bad);
      curve(k, B, x => npdf(x, 0, se), lo, hi, C.muted, 2.4);
      curve(k, B, x => npdf(x, S.mu, se), lo, hi, C.data, 2.4);
      const cuts = one ? [c1] : [-c2, c2];
      cuts.forEach(c => { if (c < lo || c > hi) return; k.strokeStyle = C.ink; k.lineWidth = 1.4; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.X(c), B.Y(0)); k.lineTo(B.X(c), B.top); k.stroke(); k.setLineDash([]); });
      label(k, "H₀: μ = 0", B.X(0) - 8, B.Y(npdf(0, 0, se)) + 4, { align: "right", size: 11, color: C.muted });
      label(k, `H₁: μ = ${fmt(S.mu, 2)}`, B.X(S.mu) + 8, B.Y(npdf(S.mu, S.mu, se)) + 4, { align: "left", size: 11, color: C.data });
      const lg = [["size α = 5% (area under H₀)", C.bad], ["power (area under H₁)", C.good]];
      lg.forEach(([t, c], i) => label(k, "■ " + t, nar ? 26 : 26 + i * 220, nar ? 14 + 16 * i : 16, { size: 11, color: c }));
      const pw1 = Q((c1 - S.mu) / se), pw2 = Q((c2 - S.mu) / se) + (1 - Q((-c2 - S.mu) / se));
      out.innerHTML = `Likelihood ratio L(μ₁)/L(0) = exp{n μ₁ x̄ − n μ₁²/2}, increasing in x̄, so the most powerful 5% test rejects when x̄ &gt; 1.645/√n = <b>${fmt(c1, 3)}</b>. `
        + `Power: one-sided <b>${fmt(pw1, 3)}</b>, two-sided <b>${fmt(pw2, 3)}</b>. `
        + (one ? "The cut-off doesn't depend on μ₁, so this one test is best against every μ₁ &gt; 0: it is uniformly most powerful."
          : "The two-sided test spends half its 5% on large negative x̄, which never favours μ₁ &gt; 0, so it loses power.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- the trinity: LR, Wald and score on a binomial log-likelihood, and their exact null laws ----------
  L.register("lrwilks", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 30, p0: 0.1, x: 7, stat: "lr" };
    const xIn = root.querySelector('input[data-k="x"]');
    const show = knobs(root, S, 2);
    wire(root, S);
    const xlogy = (a, b) => a > 0 ? a * Math.log(b) : 0;
    const ll = (x, n, p) => xlogy(x, p) + xlogy(n - x, 1 - p);
    function stats(x, n, p0) {
      const ph = x / n;
      const wald = ph > 0 && ph < 1 ? (ph - p0) ** 2 / (ph * (1 - ph) / n) : Infinity;
      const score = (ph - p0) ** 2 / (p0 * (1 - p0) / n);
      const lr = 2 * (ll(x, n, ph) - ll(x, n, p0));
      return { lr, wald, score };
    }
    function pmf(n, p) {
      const out = []; let lg = n * Math.log(1 - p);
      for (let x = 0; x <= n; x++) { out.push(Math.exp(lg)); lg += Math.log((n - x) / (x + 1)) + Math.log(p / (1 - p)); }
      return out;
    }
    const chi1 = s => s > 0 ? Math.exp(-s / 2) / Math.sqrt(2 * Math.PI * s) : NaN;
    function draw() {
      S.n = Math.round(S.n); xIn.max = String(S.n);
      if (S.x > S.n) { S.x = S.n; show(); }
      S.x = Math.round(S.x);
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      root.querySelector('[data-out="x"]').textContent = String(S.x);
      const { n, p0, x } = S, ph = x / n, st = stats(x, n, p0);
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.75 });
      // Left: log-likelihood relative to its maximum, with the Wald and score parabolas.
      const pmax = Math.min(1, Math.max(p0, ph) * 2 + 0.1), lmin = -6;
      const l0 = ll(x, n, ph), I0 = n / (p0 * (1 - p0)), Ih = ph > 0 && ph < 1 ? n / (ph * (1 - ph)) : Infinity;
      const U = x / p0 - (n - x) / (1 - p0), lp0 = ll(x, n, p0) - l0;
      const ytop = Math.min(4, Math.max(0.6, lp0 + st.score / 2 + 0.3));
      const A = boxIn(a, 0, pmax, lmin, ytop, 40, 46, 14, 36);
      const step = pmax > 0.6 ? 0.2 : 0.1, xt = [];
      for (let t = 0; t <= pmax * 0.93; t += step) xt.push(+t.toFixed(1));
      axes(k, A, { xs: xt, ys: [-6, -4, -2, 0, 2, 4].filter(v => v <= ytop), fx: v => fmt(v, 1), fy: String, xl: "p", grid: true });
      curve(k, A, p => ll(x, n, p) - l0, 0.0005, Math.min(pmax, 0.9995), C.ink, 2.6, { n: 300 });
      if (isFinite(Ih)) curve(k, A, p => -0.5 * Ih * (p - ph) ** 2, 0, pmax, C.data, 1.8, { dash: [6, 4] });
      curve(k, A, p => lp0 + U * (p - p0) - 0.5 * I0 * (p - p0) ** 2, 0, pmax, C.class1, 1.8, { dash: [2, 3] });
      // The LR drop at p0, drawn as a vertical bar.
      k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(A.X(p0), A.Y(0)); k.lineTo(A.X(p0), A.Y(Math.max(lmin, lp0))); k.stroke();
      k.strokeStyle = C.line; k.lineWidth = 1; k.setLineDash([2, 3]); k.beginPath(); k.moveTo(A.X(ph), A.Y(0)); k.lineTo(A.X(ph), A.Y(lmin)); k.stroke(); k.setLineDash([]);
      label(k, "p₀", A.X(p0) + 4, A.Y(lmin) - 6, { size: 11, color: C.accent });
      label(k, "p̂", A.X(ph) + 4, A.Y(lmin) - 20, { size: 11 });
      const lgL = [["ℓ(p) − ℓ(p̂)", C.ink], ["Wald parabola", C.data], ["score parabola", C.class1], ["LR drop", C.accent]];
      lgL.forEach(([t, c], i) => label(k, t, a.x + 4 + (i % 2) * 118, a.y + 13 + 15 * Math.floor(i / 2), { size: 11, color: c }));
      // Right: exact null distribution of the chosen statistic (x ~ Binomial(n, p0)), against χ²₁.
      const pm = pmf(n, p0), name = { lr: "LR", wald: "Wald", score: "score" }[S.stat];
      const bw = 0.4, nb = 25, smax = nb * bw, hist = new Array(nb + 1).fill(0);
      let size = { lr: 0, wald: 0, score: 0 };
      for (let xi = 0; xi <= n; xi++) {
        const s = stats(xi, n, p0);
        for (const key of ["lr", "wald", "score"]) if (s[key] > 3.8415) size[key] += pm[xi];
        const v = s[S.stat]; hist[v >= smax ? nb : Math.floor(v / bw)] += pm[xi];
      }
      const ymax = 0.8;
      const Bx = boxIn(b, 0, smax + bw, 0, ymax, 36, 46, 10, 36);
      axes(k, Bx, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 0.4, 0.8], fx: v => v === 10 ? "≥10" : String(v), fy: v => fmt(v, 1), xl: `${name} statistic`, grid: true });
      k.save(); k.beginPath(); k.rect(Bx.left, Bx.top, Bx.width, Bx.height); k.clip();
      hist.forEach((h, i) => {
        const x0 = i * bw, ht = h / bw, rej = x0 + bw > 3.8415;
        k.fillStyle = alpha(rej ? C.bad : C.data, 0.45);
        k.fillRect(Bx.X(x0) + 0.5, Bx.Y(Math.min(ht, ymax)), Bx.X(x0 + bw) - Bx.X(x0) - 1, Bx.Y(0) - Bx.Y(Math.min(ht, ymax)));
      });
      k.restore();
      curve(k, Bx, chi1, 0.02, smax, C.ink, 2, { n: 300 });
      k.strokeStyle = C.ink; k.lineWidth = 1.2; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Bx.X(3.84), Bx.Y(0)); k.lineTo(Bx.X(3.84), Bx.top); k.stroke(); k.setLineDash([]);
      const cur = st[S.stat], cx = Bx.X(Math.min(cur, smax + bw / 2));
      k.fillStyle = C.accent; k.beginPath(); k.moveTo(cx, Bx.Y(0) + 2); k.lineTo(cx - 5, Bx.Y(0) + 10); k.lineTo(cx + 5, Bx.Y(0) + 10); k.closePath(); k.fill();
      label(k, `exact law of ${name} under H₀`, b.x + 4, b.y + 13, { size: 11, color: C.data });
      label(k, "— χ²₁ density · cut-off 3.84", b.x + 4, b.y + 28, { size: 11, color: C.ink });
      const f = v => isFinite(v) ? fmt(v, 2) : "∞";
      out.innerHTML = `With x = ${x} of n = ${n} (p̂ = ${fmt(ph, 3)}), testing p = ${fmt(p0, 2)}: LR <b>${f(st.lr)}</b>, Wald <b>${f(st.wald)}</b>, score <b>${f(st.score)}</b>; each is twice how far p₀ sits below the top of its own curve. `
        + `Exact size of the nominal 5% tests: LR <b>${fmt(100 * size.lr, 1)}%</b>, Wald <b>${fmt(100 * size.wald, 1)}%</b>, score <b>${fmt(100 * size.score, 1)}%</b>. `
        + (size.wald > 0.08 ? "Wald is far too liberal: with few successes its estimated variance p̂(1 − p̂)/n is tiny." : "With enough expected successes the three agree, as Wilks' theorem promises.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
