// Scenes for sufficiency and Rao–Blackwell (math/statistics/sufficiency).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, panes, label, knobs, wire, boxIn, axes, path, dot } = L;
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };

  // ---------- does the statistic leave anything about p behind? ----------
  L.register("sufcond", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 0.3, stat: "total" };
    knobs(root, S, 2);
    wire(root, S);
    const N = 5, seqs = [];
    for (let m = 0; m < 32; m++) { const b = []; for (let i = N - 1; i >= 0; i--) b.push((m >> i) & 1); seqs.push(b); }
    function draw() {
      const narrow = cv.clientWidth < 600, { k, W, H } = fit(cv, narrow ? 1.55 : 0.4), p = S.p;
      const tot = S.stat === "total", stat = b => tot ? b.reduce((s, v) => s + v, 0) : b[0];
      const vals = tot ? [0, 1, 2, 3, 4, 5] : [0, 1];
      const groups = vals.map(v => seqs.filter(b => stat(b) === v));
      const pr = b => b.reduce((s, v) => s * (v ? p : 1 - p), 1);
      const two = narrow && tot, ncol = two ? 3 : vals.length, bandH = two ? H / 2 : H;
      const colW = W / ncol, top = 46, rows = two ? 10 : Math.max(...groups.map(g => g.length));
      const rowH = Math.min(22, (bandH - top - 10) / rows), sq = Math.max(4, Math.min(9, rowH - 6, (colW * 0.42) / N));
      let spread = 0;
      groups.forEach((g, ci) => {
        const cc = ci % ncol, y0 = two && ci >= ncol ? bandH : 0, x0 = cc * colW + 6, pt = g.reduce((s, b) => s + pr(b), 0);
        label(k, (tot ? "total = " : "first = ") + vals[ci], x0, y0 + 16, { size: 11, color: C.ink });
        label(k, "P = " + fmt(pt, 3), x0, y0 + 31, { size: 11 });
        const condMax = Math.max(...g.map(b => pr(b) / pt)), condMin = Math.min(...g.map(b => pr(b) / pt));
        spread = Math.max(spread, condMax / condMin);
        g.forEach((b, ri) => {
          const y = y0 + top + ri * rowH;
          b.forEach((v, i) => { k.fillStyle = v ? C.accent : alpha(C.muted, 0.25); k.fillRect(x0 + i * (sq + 1.5), y, sq, sq); });
          const bx = x0 + N * (sq + 1.5) + 4, bw = colW - (bx - cc * colW) - 8, c = pr(b) / pt;
          k.fillStyle = alpha(C.data, 0.75); k.fillRect(bx, y + 1, Math.max(1, bw * c), Math.max(2, sq - 2));
        });
      });
      out.innerHTML = tot
        ? `Grouped by the number of heads. The blue bar is P(this sequence | its group): inside each group every bar is the same, 1/C(5, t), and moving p doesn't change them. Only the group probabilities P change. Once you know the total, the order is pure noise: the total is <b>sufficient</b>.`
        : `Grouped by the first flip only. Inside each group the bars differ, and they move as you change p (largest/smallest ratio inside a group: <b>${fmt(spread, 1)}</b>). The other four flips still carry information about p: the first flip is <b>not sufficient</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Rao–Blackwell: three estimators of P(X = 0) for Poisson counts ----------
  function poissonPmf(mu) {
    const hi = Math.ceil(mu + 9 * Math.sqrt(mu) + 12), out = [];
    for (let t = 0; t <= hi; t++) out.push(Math.exp(-mu + t * Math.log(mu) - lgamma(t + 1)));
    return out;
  }
  function stats(lam, n) { // exact mean and MSE of the three estimators, via E a^T = exp(nλ(a − 1))
    const g = a => Math.exp(n * lam * (a - 1)), t = Math.exp(-lam), a = 1 - 1 / n, b = Math.exp(-1 / n);
    const mb = g(b);
    return { t, naive: t * (1 - t), rb: g(a * a) - t * t, mle: g(b * b) - mb * mb + (mb - t) ** 2, mleMean: mb, crb: t * t * lam / n };
  }
  L.register("sufrb", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lam: 2, n: 10 };
    knobs(root, S, 1);
    wire(root, S);
    function draw() {
      const n = Math.round(S.n), lam = S.lam;
      const nout = root.querySelector("[data-out=n]"); if (nout) nout.textContent = n;
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.55 });
      const st = stats(lam, n), w = poissonPmf(n * lam);
      // Left: the exact distribution of each estimator, as spikes on [0, 1].
      const rowsY = [0, 1, 2], A = boxIn(a, 0, 1, 0, 3, 40, 30);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [], fx: v => fmt(v, 2), xl: "value of the estimate" });
      const names = ["1{X₁ = 0}", "(1 − 1/n)^T", "e^(−mean)"], cols = [C.muted, C.data, C.accent];
      const spikes = [
        [[0, 1 - st.t], [1, st.t]],
        w.map((p, t) => [Math.pow(1 - 1 / n, t), p]),
        w.map((p, t) => [Math.exp(-t / n), p]),
      ];
      rowsY.forEach(r => {
        const base = A.Y(2 - r), hmax = (A.Y(0) - A.Y(1)) * 0.8, pmax = Math.max(...spikes[r].map(s => s[1]));
        k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, base); k.lineTo(A.left + A.width, base); k.stroke();
        k.strokeStyle = cols[r]; k.lineWidth = 2;
        spikes[r].forEach(([x, p]) => { if (p < 1e-5) return; const h = hmax * p / pmax; k.beginPath(); k.moveTo(A.X(x), base); k.lineTo(A.X(x), base - h); k.stroke(); });
        label(k, names[r], A.left + A.width, base - hmax - 2, { size: 11, color: cols[r], align: "right" });
      });
      k.strokeStyle = C.ink; k.setLineDash([4, 4]); k.lineWidth = 1.2; k.beginPath(); k.moveTo(A.X(st.t), A.top); k.lineTo(A.X(st.t), A.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "target e^(−λ) = " + fmt(st.t, 3), A.X(st.t) + 4, a.y + 12, { size: 11, color: C.ink, align: st.t > 0.6 ? "right" : "left" });
      // Right: MSE against n on a log scale.
      const ns = []; for (let m = 2; m <= 60; m++) ns.push(m);
      const all = ns.map(m => stats(lam, m)), lo = Math.log10(Math.min(...all.map(s => s.crb))) - 0.1, hi = Math.log10(st.naive) + 0.2;
      const B = boxIn(b, 2, 60, lo, hi, 44, 30);
      const yt = []; for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) yt.push(e);
      axes(k, B, { xs: [2, 20, 40, 60], ys: yt, fx: v => fmt(v, 0), fy: v => "1e" + v, xl: "n", grid: true });
      path(k, B, ns.map(m => [m, Math.log10(st.naive)]), C.muted, 2);
      path(k, B, ns.map((m, i) => [m, Math.log10(all[i].mle)]), C.accent, 2);
      path(k, B, ns.map((m, i) => [m, Math.log10(all[i].rb)]), C.data, 2.4);
      path(k, B, ns.map((m, i) => [m, Math.log10(all[i].crb)]), C.ink, 1.2, [4, 4]);
      dot(k, B.X(n), B.Y(Math.log10(st.rb)), 4.5, C.data, C.ink, 1.2);
      label(k, "MSE (log scale) · dashed: Cramér–Rao", B.left, b.y + 12, { size: 11 });
      out.innerHTML = `λ = ${fmt(lam, 1)}, n = ${n}. MSE: one-minute indicator <b>${fmt(st.naive, 4)}</b>, Rao–Blackwellised (1 − 1/n)^T <b>${fmt(st.rb, 5)}</b> (unbiased), plug-in e^(−mean) <b>${fmt(st.mle, 5)}</b> (mean ${fmt(st.mleMean, 3)}, biased). `
        + `Averaging the indicator over all datasets with the same total cuts its variance by a factor of <b>${fmt(st.naive / st.rb, 1)}</b>. Cramér–Rao bound ${fmt(st.crb, 5)}: close, but not attained.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
