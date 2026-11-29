// Scenes for nonparametric and permutation tests (math/statistics/nonparametric-tests).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot, reduced } = L;
  const Phi = x => { const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - r / 2 : r / 2; };
  const kolmogorovP = x => { if (x < 0.2) return 1; let s = 0; for (let k = 1; k <= 100; k++) s += 2 * (k % 2 ? 1 : -1) * Math.exp(-2 * k * k * x * x); return Math.max(0, Math.min(1, s)); };
  function ranks(v) { const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = new Array(v.length); o.forEach(([, i], j) => { r[i] = j + 1; }); return r; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- building a permutation distribution, shuffle by shuffle ----------
  L.register("nppermute", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 12, shift: 1, dist: "heavy", stat: "mean", seed: 1 };
    const show = knobs(root, S, 1);
    let key = "", D = null, perm = [], last = null, target = 1000, rr = rng(9);
    const reset = () => { perm = []; last = null; target = 1000; rr = rng(9 + S.seed); };
    wire(root, S, {
      resample: () => { S.seed++; key = ""; },
      one: () => { target = perm.length + 1; stepOnce(); },
      many: () => { target = perm.length + 1000; },
    }, () => { key = ""; });
    function stat(z, lab) {
      const n = S.n; let a = 0, b = 0;
      if (S.stat === "mean") { for (let i = 0; i < z.length; i++) lab[i] ? a += z[i] : b += z[i]; return a / n - b / n; }
      for (let i = 0; i < z.length; i++) if (lab[i]) a += D.rk[i]; return a - n * (2 * n + 1) / 2;
    }
    function compute() {
      const r = rng(300 + S.seed), n = S.n, z = [];
      const draw = () => S.dist === "normal" ? gauss(r) : (r() < 0.1 ? 5 : 1) * gauss(r);
      for (let i = 0; i < n; i++) z.push(draw() + S.shift);
      for (let i = 0; i < n; i++) z.push(draw());
      const lab = z.map((_, i) => i < n ? 1 : 0), rk = ranks(z);
      return { z, lab, rk };
    }
    function stepOnce() { const lab = shuffle(D.lab.slice(), rr); last = lab; perm.push(stat(D.z, lab)); }
    function draw() {
      const n = Math.round(S.n); if (n !== S.n) S.n = n; root.querySelector('[data-out="n"]').textContent = n;
      const kk = `${S.seed}|${S.n}|${S.shift}|${S.dist}|${S.stat}`; if (kk !== key) { key = kk; D = compute(); reset(); }
      const add = reduced() ? target - perm.length : Math.min(40, target - perm.length);
      for (let i = 0; i < add; i++) stepOnce();
      const t0 = stat(D.z, D.lab), lab = last || D.lab;
      const { k, a, b } = panes(cv, { frac: 0.42, wide: 0.44, narrow: 1.6 });
      // Left: the pooled values, coloured by the current labelling.
      const lo = Math.min(...D.z), hi = Math.max(...D.z), pad = (hi - lo) * 0.06;
      const A = boxIn(a, lo - pad, hi + pad, 0, 3, 16, 44, 10, 34);
      const xt = []; for (let v = Math.ceil(lo); v <= Math.floor(hi); v += Math.max(1, Math.round((hi - lo) / 5))) xt.push(v);
      axes(k, A, { xs: xt, ys: [], fx: v => fmt(v, 0), xl: S.stat === "rank" ? "value (ranks used)" : "value" });
      const r = rng(5);
      D.z.forEach((v, i) => {
        const row = lab[i] ? 2 : 1, jy = (r() - 0.5) * 0.5, col = lab[i] ? C.accent : C.data, orig = D.lab[i];
        dot(k, A.X(v), A.Y(row + jy), 4, orig ? col : C.panel, col, 1.6);
      });
      label(k, "group A", A.left, A.Y(2) - 22, { size: 11, color: C.accent });
      label(k, "group B", A.left, A.Y(1) - 22, { size: 11, color: C.data });
      label(k, last ? "a random relabelling (hollow = was in B)" : "the data as observed", a.x + 4, a.y + 14, { size: 11 });
      // Right: histogram of the permutation statistic.
      const vals = perm, all = vals.concat([t0]), m = Math.max(...all.map(Math.abs)) * 1.05 || 1, nb = 31;
      const bins = new Array(nb).fill(0); vals.forEach(v => { const j = Math.min(nb - 1, Math.max(0, Math.floor((v + m) / (2 * m) * nb))); bins[j]++; });
      const top = Math.max(5, ...bins) * 1.15, Bx = boxIn(b, -m, m, 0, top, 40, 44, 10, 34);
      axes(k, Bx, { xs: [-m * 0.8, 0, m * 0.8].map(v => +v.toPrecision(2)), ys: [0, Math.round(top / 1.15)], fx: v => fmt(v, S.stat === "rank" ? 0 : 1), fy: String, xl: S.stat === "rank" ? "rank sum − its mean" : "mean A − mean B" });
      const ext = vals.filter(v => Math.abs(v) >= Math.abs(t0) - 1e-9).length;
      bins.forEach((c, j) => {
        const x0 = -m + 2 * m * j / nb, x1 = x0 + 2 * m / nb, mid = (x0 + x1) / 2;
        k.fillStyle = Math.abs(mid) >= Math.abs(t0) ? alpha(C.bad, 0.75) : alpha(C.muted, 0.55);
        k.fillRect(Bx.X(x0) + 0.5, Bx.Y(c), Bx.X(x1) - Bx.X(x0) - 1, Bx.Y(0) - Bx.Y(c));
      });
      k.strokeStyle = C.ink; k.lineWidth = 2; [t0, -t0].forEach((v, q) => { k.setLineDash(q ? [4, 3] : []); k.beginPath(); k.moveTo(Bx.X(v), Bx.top); k.lineTo(Bx.X(v), Bx.Y(0)); k.stroke(); }); k.setLineDash([]);
      label(k, "observed", Bx.X(t0) + (t0 > 0 ? -4 : 4), Bx.top + 10, { size: 11, color: C.ink, align: t0 > 0 ? "right" : "left" });
      if (last) dot(k, Bx.X(perm[perm.length - 1]), Bx.Y(0) - 6, 4, C.accent, C.ink, 1);
      label(k, `${vals.length} shuffles · red: at least as extreme`, b.x + 4, b.y + 14, { size: 11 });
      const p = (1 + ext) / (1 + vals.length);
      let tp = "";
      if (S.stat === "mean") { const ma = D.z.slice(0, n), mb = D.z.slice(n), mean = v => v.reduce((s, x) => s + x, 0) / v.length, va = v => { const mu = mean(v); return v.reduce((s, x) => s + (x - mu) ** 2, 0) / (v.length - 1); }; const tt = (mean(ma) - mean(mb)) / Math.sqrt(va(ma) / n + va(mb) / n); tp = ` For comparison, the normal-theory t-statistic is ${fmt(tt, 2)}.`; }
      out.innerHTML = `Observed ${S.stat === "mean" ? "difference in means" : "rank sum minus its null mean"} <b>${fmt(t0, S.stat === "rank" ? 0 : 2)}</b>. `
        + `Of ${vals.length} random relabellings, ${ext} are at least as extreme: two-sided permutation p = (1 + ${ext})/(1 + ${vals.length}) = <b>${fmt(p, 3)}</b>.${tp}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Kolmogorov–Smirnov: the largest gap between F_n and the normal CDF ----------
  L.register("npks", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 50, dist: "exp", seed: 1 };
    knobs(root, S, 0);
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", xs = null;
    function compute() {
      const r = rng(40 + S.seed), n = Math.round(S.n), v = [];
      for (let i = 0; i < n; i++) {
        let x;
        if (S.dist === "normal") x = gauss(r);
        else if (S.dist === "t3") { const z = gauss(r); let c = 0; for (let j = 0; j < 3; j++) c += gauss(r) ** 2; x = z / Math.sqrt(c / 3) / Math.sqrt(3); }
        else if (S.dist === "unif") x = (r() - 0.5) * Math.sqrt(12);
        else x = -Math.log(1 - r()) - 1;
        v.push(x);
      }
      return v.sort((a, b) => a - b);
    }
    function draw() {
      const n = Math.round(S.n); root.querySelector('[data-out="n"]').textContent = n;
      const kk = `${S.seed}|${n}|${S.dist}`; if (kk !== key) { key = kk; xs = compute(); }
      // Find the largest gap (just before or at each jump).
      let D = 0, at = 0, lo = 0, hi = 0;
      xs.forEach((x, i) => { const F = Phi(x), g1 = (i + 1) / n - F, g2 = F - i / n; if (g1 > D) { D = g1; at = x; lo = F; hi = (i + 1) / n; } if (g2 > D) { D = g2; at = x; lo = i / n; hi = F; } });
      const crit = 1.358 / Math.sqrt(n), p = kolmogorovP((Math.sqrt(n) + 0.12 + 0.11 / Math.sqrt(n)) * D);
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.46, narrow: 1.6 });
      const A = boxIn(a, -3.2, 3.2, 0, 1, 40, 30, 10, 34);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 0.5, 1], fx: String, fy: v => fmt(v, 1), xl: "x", grid: true });
      const pts = []; for (let x = -3.2; x <= 3.2; x += 0.04) pts.push([x, Phi(x)]);
      path(k, A, pts, C.accent, 2.2);
      const st = [[-3.2, 0]]; xs.forEach((x, i) => { st.push([x, i / n]); st.push([x, (i + 1) / n]); }); st.push([3.2, 1]);
      path(k, A, st, C.data, 1.8);
      k.strokeStyle = C.bad; k.lineWidth = 3; k.beginPath(); k.moveTo(A.X(at), A.Y(lo)); k.lineTo(A.X(at), A.Y(hi)); k.stroke();
      label(k, `D = ${fmt(D, 3)}`, A.X(at) + 6, A.Y((lo + hi) / 2), { size: 11, color: C.bad, base: "middle" });
      label(k, "normal CDF", a.x + 4, a.y + 14, { size: 11, color: C.accent });
      label(k, "empirical CDF", a.x + 90, a.y + 14, { size: 11, color: C.data });
      // Right: the gap |F_n − Φ| along x, with the 5% critical value.
      const top = Math.max(crit, D) * 1.3, Bx = boxIn(b, -3.2, 3.2, 0, top, 44, 30, 10, 34);
      axes(k, Bx, { xs: [-3, 0, 3], ys: [0, +crit.toFixed(3)], fx: String, fy: v => fmt(v, 2), xl: "x", grid: true });
      const g = []; xs.forEach((x, i) => { g.push([x, Math.abs(i / n - Phi(x))]); g.push([x, Math.abs((i + 1) / n - Phi(x))]); });
      path(k, Bx, g, C.data, 1.5);
      k.strokeStyle = C.bad; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(Bx.left, Bx.Y(crit)); k.lineTo(Bx.left + Bx.width, Bx.Y(crit)); k.stroke(); k.setLineDash([]);
      dot(k, Bx.X(at), Bx.Y(D), 4.5, C.bad, C.ink, 1);
      label(k, "gap |F_n − Φ| · dashed: 5% critical value", b.x + 4, b.y + 14, { size: 11 });
      const nm = { normal: "a standard normal (the null is true)", t3: "a t with 3 df, scaled to variance 1", unif: "a uniform with mean 0 and variance 1", exp: "an exponential shifted to mean 0" }[S.dist];
      out.innerHTML = `Sample of ${n} from ${nm}. Largest gap D = <b>${fmt(D, 3)}</b>; the 5% critical value is 1.36/√n = ${fmt(crit, 3)}; p ≈ <b>${fmt(p, 3)}</b>. `
        + (D > crit ? "Rejected: the data don't look normal." : "Not rejected. KS is weakest in the tails, where heavy-tailed alternatives differ most.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
