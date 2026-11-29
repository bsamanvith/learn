// Scenes for confidence intervals and hypothesis tests (math/statistics/confidence-and-testing).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, curve, path } = L;

  const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
  const Phi = z => 0.5 * erfc(-z / Math.SQRT2);
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  // Normal quantile (Acklam), good to about 1e-9.
  function qnorm(p) {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -qnorm(1 - p);
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  // Student-t quantile by the Cornish–Fisher expansion in 1/ν (accurate to ~1e-3 for ν ≥ 3).
  function qt(p, v) {
    const z = qnorm(p), z2 = z * z;
    return z + (z2 * z + z) / (4 * v) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * v * v)
      + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * v ** 3)
      + (79 * z ** 9 + 776 * z ** 7 + 1482 * z ** 5 - 1920 * z ** 3 - 945 * z) / (92160 * v ** 4);
  }
  L.qnorm = qnorm; L.Phi = L.Phi || Phi;

  // ---------- 100 intervals: which ones cover? ----------
  L.register("cicover", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kind: "wald", n: 20, p: 0.1, playing: true };
    knobs(root, S, 2);
    let g = rng(7), ivs = [], hits = 0, total = 0, history = [], acc = 0;
    const reset = () => { g = rng(7 + Math.floor(Math.random() * 1e6)); ivs = []; hits = 0; total = 0; history = []; };
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset }, reset);
    root.querySelector("input[data-k=n]")?.addEventListener("input", reset);
    root.querySelector("input[data-k=p]")?.addEventListener("input", reset);
    const isMean = () => S.kind === "z" || S.kind === "t";
    const truth = () => (isMean() ? 0 : S.p);
    function draw1() {
      const n = Math.round(S.n), z = 1.959964;
      let lo, hi, est;
      if (isMean()) {
        let s = 0, ss = 0; for (let i = 0; i < n; i++) { const x = gauss(g); s += x; ss += x * x; }
        const m = s / n, sd = Math.sqrt(Math.max(0, (ss - n * m * m) / (n - 1))), q = S.kind === "t" ? qt(0.975, n - 1) : z;
        est = m; lo = m - q * sd / Math.sqrt(n); hi = m + q * sd / Math.sqrt(n);
      } else {
        let k = 0; for (let i = 0; i < n; i++) if (g() < S.p) k++;
        const ph = k / n; est = ph;
        if (S.kind === "wald") { const h = z * Math.sqrt(ph * (1 - ph) / n); lo = ph - h; hi = ph + h; }
        else { const c = (ph + z * z / (2 * n)) / (1 + z * z / n), h = z / (1 + z * z / n) * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)); lo = c - h; hi = c + h; }
      }
      const ok = lo <= truth() && truth() <= hi;
      ivs.push({ lo, hi, est, ok }); if (ivs.length > 100) ivs.shift();
      total++; if (ok) hits++; history.push(hits / total); if (history.length > 2000) history.shift();
    }
    // Exact coverage for the proportion intervals (sum the binomial) and the z-with-s interval (t tail).
    function exactCoverage() {
      const n = Math.round(S.n), z = 1.959964;
      if (S.kind === "t") return 0.95;
      if (S.kind === "z") { // P(|T_{n−1}| ≤ 1.96), by bisection on the quantile function.
        let lo = 0.5, hi = 0.99999; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (qt(m, n - 1) < z) lo = m; else hi = m; }
        return 2 * lo - 1;
      }
      let cov = 0, lp = n * Math.log(1 - S.p), ratio = S.p / (1 - S.p);
      for (let k = 0; k <= n; k++) {
        if (k > 0) lp += Math.log((n - k + 1) / k) + Math.log(ratio);
        const ph = k / n; let lo, hi;
        if (S.kind === "wald") { const h = z * Math.sqrt(ph * (1 - ph) / n); lo = ph - h; hi = ph + h; }
        else { const c = (ph + z * z / (2 * n)) / (1 + z * z / n), h = z / (1 + z * z / n) * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)); lo = c - h; hi = c + h; }
        if (lo <= S.p && S.p <= hi) cov += Math.exp(lp);
      }
      return cov;
    }
    function draw() {
      const n = Math.round(S.n);
      const po = root.querySelector("[data-out=p]"); if (po) po.textContent = isMean() ? "—" : fmt(S.p, 2);
      const no = root.querySelector("[data-out=n]"); if (no) no.textContent = n;
      const { k, a, b } = panes(cv, { frac: 0.58, wide: 0.46, narrow: 1.15 });
      const t0 = truth();
      const span = isMean() ? 4 / Math.sqrt(n) + 0.3 : Math.max(0.12, 4 * Math.sqrt(Math.max(S.p * (1 - S.p), 0.01) / n));
      const x0 = isMean() ? -span : Math.max(-0.1, t0 - span), x1 = isMean() ? span : Math.min(1.1, t0 + span);
      const A = boxIn(a, x0, x1, 0, 100);
      axes(k, A, { xs: [x0, t0, x1].map(v => +fmt(v, 2)), ys: [], fx: v => fmt(v, 2), xl: isMean() ? "μ (true value 0)" : "p (true value " + fmt(S.p, 2) + ")" });
      ivs.forEach((iv, i) => {
        const y = A.Y(100 - (ivs.length - 1 - i) - 0.5);
        k.strokeStyle = iv.ok ? alpha(C.data, 0.75) : C.bad; k.lineWidth = iv.ok ? 1.6 : 2.4;
        k.beginPath(); k.moveTo(A.X(Math.max(x0, iv.lo)), y); k.lineTo(A.X(Math.min(x1, iv.hi)), y); k.stroke();
        L.dot(k, A.X(Math.min(x1, Math.max(x0, iv.est))), y, 1.6, iv.ok ? C.ink : C.bad);
        if (iv.hi - iv.lo < 1e-9) L.dot(k, A.X(iv.est), y, 2.4, C.bad);
      });
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(t0), A.top); k.lineTo(A.X(t0), A.top + A.height); k.stroke();
      const miss = ivs.filter(v => !v.ok).length;
      label(k, `last ${ivs.length} intervals: ${miss} miss (red)`, A.left + A.width - 4, A.top + A.height - 6, { align: "right", size: 11, color: C.muted });
      // Right: running coverage against the nominal 95% and the exact coverage.
      const ex = exactCoverage();
      const ymin = Math.min(0.6, Math.floor((Math.min(ex, ...history.slice(-500)) - 0.02) * 20) / 20);
      const B = boxIn(b, 0, Math.max(100, history.length), ymin, 1);
      axes(k, B, { xs: [0, Math.max(100, history.length)], ys: [ymin, 0.95, 1].map(v => +fmt(v, 2)), fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "intervals drawn", yl: "coverage", grid: true });
      curve(k, B, () => 0.95, 0, Math.max(100, history.length), C.muted, 1.2, { dash: [4, 4] });
      curve(k, B, () => ex, 0, Math.max(100, history.length), C.accent, 1.6, { dash: [2, 3] });
      path(k, B, history.map((v, i) => [i + 1, v]), C.data, 2);
      label(k, `exact ${fmt(ex, 3)}`, B.left + 6, B.Y(ex) - 4, { color: C.accent, size: 11 });
      const name = { z: "x̄ ± 1.96·s/√n", t: `x̄ ± t(${n - 1})·s/√n`, wald: "Wald p̂ ± 1.96√(p̂(1−p̂)/n)", wilson: "Wilson (inverted score test)" }[S.kind];
      out.innerHTML = `${name} · n = ${n} · running coverage <b>${total ? fmt(hits / total, 3) : "—"}</b> over ${total} intervals · exact coverage <b>${fmt(ex, 3)}</b> (promised 0.95).`
        + (S.kind === "wald" && ex < 0.9 ? " When p̂ = 0 the Wald interval has width 0 and can never cover." : "")
        + (S.kind === "z" && n < 30 ? " Using 1.96 with an estimated σ is too narrow at small n; the t quantile fixes it exactly." : "");
    }
    let acc2 = 0;
    return { el: root, tick(dt) { if (S.playing) { acc2 += (dt || 16) / 1000 * 12; while (acc2 >= 1) { draw1(); acc2--; } } draw(); } };
  });

  // ---------- size and power of a z-test ----------
  L.register("powerz", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { delta: 0.3, logn: 1.5, alpha: "0.05" };
    knobs(root, S, 2);
    wire(root, S);
    const power = (d, n, a) => { const c = qnorm(1 - a / 2), m = d * Math.sqrt(n); return 1 - Phi(c - m) + Phi(-c - m); };
    function draw() {
      const n = Math.round(10 ** S.logn), a = +S.alpha, d = S.delta, c = qnorm(1 - a / 2), shift = d * Math.sqrt(n);
      const no = root.querySelector("[data-out=n]"); if (no) no.textContent = n;
      const { k, a: pa, b: pb } = panes(cv, { frac: 0.58, wide: 0.46, narrow: 1.15 });
      const xmax = Math.max(4.5, shift + 3.5), xmin = -4.5;
      const A = boxIn(pa, xmin, xmax, 0, 0.45);
      axes(k, A, { xs: [-c, 0, c, +fmt(shift, 2)].filter((v, i, s) => s.indexOf(v) === i && (i < 3 || Math.abs(v - c) > 0.6 && Math.abs(v) > 0.4)).sort((x, y) => x - y), ys: [], fx: v => fmt(v, 2), xl: "z = (x̄ − μ₀)/(σ/√n)" });
      // Shade power under H1 beyond ±c, and α under H0.
      const shade = (f, from, to, col) => { k.fillStyle = col; k.beginPath(); k.moveTo(A.X(from), A.Y(0)); for (let i = 0; i <= 80; i++) { const x = from + (to - from) * i / 80; k.lineTo(A.X(x), A.Y(f(x))); } k.lineTo(A.X(to), A.Y(0)); k.closePath(); k.fill(); };
      const f0 = x => phi(x), f1 = x => phi(x - shift);
      shade(f1, c, xmax, alpha(C.data, 0.3)); shade(f1, xmin, -c, alpha(C.data, 0.3));
      shade(f0, c, xmax, alpha(C.bad, 0.45)); shade(f0, xmin, -c, alpha(C.bad, 0.45));
      curve(k, A, f0, xmin, xmax, C.muted, 2, { n: 200 });
      curve(k, A, f1, xmin, xmax, C.data, 2.2, { n: 200 });
      for (const x of [-c, c]) { k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(A.X(x), A.top + 14); k.lineTo(A.X(x), A.Y(0)); k.stroke(); k.setLineDash([]); }
      label(k, "H₀: μ = μ₀", A.X(0), A.Y(0.42), { align: "center", color: C.muted, size: 11 });
      label(k, "H₁: true effect δ", A.X(shift), A.Y(0.42) + 14, { align: "center", color: C.data, size: 11 });
      label(k, "reject", A.X(c) + 4, A.top + 14, { color: C.ink, size: 11 });
      // Right: power against n on a log axis.
      const B = boxIn(pb, 0.5, 3.5, 0, 1);
      axes(k, B, { xs: [1, 2, 3], ys: [0, 0.5, 0.8, 1], fx: v => String(10 ** v), fy: v => fmt(v, 1), xl: "n (log scale)", yl: "power", grid: true });
      curve(k, B, () => 0.8, 0.5, 3.5, C.muted, 1, { dash: [4, 4] });
      curve(k, B, ln => power(d, 10 ** ln, a), 0.5, 3.5, C.data, 2.2, { n: 160 });
      const P = power(d, n, a);
      L.dot(k, B.X(S.logn), B.Y(P), 4.5, C.accent);
      const need = d > 0 ? Math.ceil(((c + qnorm(0.8)) / d) ** 2) : Infinity;
      out.innerHTML = `Effect δ = ${fmt(d, 2)}σ, n = ${n}, α = ${a}: the statistic under H₁ is centred at δ√n = <b>${fmt(shift, 2)}</b>. `
        + `Power <b>${fmt(P, 3)}</b> (blue area beyond the dashed lines), size ${a} (red). `
        + (d > 0 ? `80% power needs n ≈ ((z<sub>α/2</sub> + z<sub>0.2</sub>)/δ)² = <b>${need}</b>; halving δ quadruples it.` : "With δ = 0 the power equals α: there is nothing to find.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- many tests: unadjusted, Bonferroni, Benjamini–Hochberg ----------
  L.register("bhsort", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { frac: 0.1, effect: 3, method: "bh", seed: 1 };
    const m = 200, q = 0.05;
    knobs(root, S, 2);
    let P = [];
    function sample() {
      const g = rng(S.seed * 7919 + 1), m1 = Math.round(S.frac * m);
      P = Array.from({ length: m }, (_, i) => { const real = i < m1, z = gauss(g) + (real ? S.effect : 0); return { p: 1 - Phi(z), real }; });
      P.sort((x, y) => x.p - y.p);
    }
    sample();
    wire(root, S, { resample: () => { S.seed++; sample(); } }, sample);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", sample));
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.62, wide: 0.46, narrow: 1.15 });
      const lg = v => Math.log10(Math.max(v, 1e-8));
      const A = boxIn(a, 0, m, -8, 0);
      axes(k, A, { xs: [1, 50, 100, 150, 200], ys: [0, -2, -4, -6, -8], fx: v => fmt(v, 0), fy: v => (v ? "1e" + v : "1"), xl: "rank i of the sorted p-values", yl: "p (log)", grid: true });
      // Thresholds.
      curve(k, A, () => lg(q), 0, m, C.muted, 1.2, { dash: [4, 4] });
      curve(k, A, () => lg(q / m), 0, m, C.class1 || C.good, 1.6, { dash: [6, 3] });
      curve(k, A, i => lg(q * Math.max(i, 0.5) / m), 0.5, m, C.accent, 2, { n: 200 });
      label(k, "0.05", A.left + A.width - 4, A.Y(lg(q)) - 4, { align: "right", size: 11, color: C.muted });
      label(k, "Bonferroni 0.05/m", A.left + 6, A.Y(lg(q / m)) + 13, { size: 11, color: C.class1 || C.good });
      label(k, "BH: 0.05·i/m", A.X(m * 0.55), A.Y(lg(q * 0.55)) + 14, { size: 11, color: C.accent });
      // Which are rejected?
      let kbh = 0; P.forEach((r, i) => { if (r.p <= q * (i + 1) / m) kbh = i + 1; });
      const rej = P.map((r, i) => (S.method === "raw" ? r.p <= q : S.method === "bonf" ? r.p <= q / m : i < kbh));
      P.forEach((r, i) => {
        const x = A.X(i + 1), y = A.Y(Math.max(-8, lg(r.p)));
        L.dot(k, x, y, r.real ? 3 : 2.4, r.real ? C.data : alpha(C.muted, 0.4));
        if (rej[i]) { k.strokeStyle = r.real ? C.data : C.bad; k.lineWidth = 1.5; k.beginPath(); k.arc(x, y, 5, 0, 2 * Math.PI); k.stroke(); }
      });
      // Right: counts.
      const td = P.filter((r, i) => rej[i] && r.real).length, fd = P.filter((r, i) => rej[i] && !r.real).length, m1 = P.filter(r => r.real).length;
      const rows = [["real effects found", td, C.data], ["false discoveries", fd, C.bad], ["real effects missed", m1 - td, C.muted]];
      const mx = Math.max(10, m1, td + fd);
      let y = b.y + 18;
      label(k, { raw: "Unadjusted p ≤ 0.05", bonf: "Bonferroni p ≤ 0.05/m", bh: "Benjamini–Hochberg, q = 0.05" }[S.method], b.x, y, { size: 12, color: C.ink }); y += 26;
      for (const [nm, v, col] of rows) {
        label(k, nm, b.x, y, { size: 11, color: C.muted }); y += 6;
        k.fillStyle = alpha(col, 0.75); k.fillRect(b.x, y, (b.w - 40) * v / mx, 14); label(k, String(v), b.x + (b.w - 40) * v / mx + 6, y + 11, { size: 11, color: C.ink }); y += 30;
      }
      const fdp = td + fd ? fd / (td + fd) : 0;
      label(k, `false discovery proportion ${fmt(fdp, 2)}`, b.x, y + 4, { size: 12, color: fdp > 0.1 ? C.bad : C.ink });
      out.innerHTML = `${m} tests, ${m1} with a real effect of ${fmt(S.effect, 1)}σ (blue dots), ${m - m1} nulls (grey). Circled: rejected. `
        + `BH finds the largest i with p₍ᵢ₎ ≤ 0.05·i/m (here i = ${kbh}) and rejects everything up to it. `
        + `Unadjusted testing expects ${fmt(0.05 * (m - m1), 1)} false positives from the nulls alone; Bonferroni makes even one unlikely, at a cost in power.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
