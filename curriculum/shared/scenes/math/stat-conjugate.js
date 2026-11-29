// Scenes for conjugate priors (math/statistics/conjugate-priors).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve } = L;
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; let a = LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += LG[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  const ibeta = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
  const betaQ = (q, a, b) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ibeta(a, b, m) < q) lo = m; else hi = m; } return (lo + hi) / 2; };
  const betaPdf = (a, b) => { const c = lgamma(a + b) - lgamma(a) - lgamma(b); return x => (x <= 0 || x >= 1) ? NaN : Math.exp(c + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)); };
  const npdf = (m, s) => x => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  function rows(k, p, list) { // a column of name / value pairs in a pane
    let y = p.y + 18;
    list.forEach(([nm, v, col]) => { label(k, nm, p.x, y, { size: 11 }); label(k, v, p.x + p.w - 4, y, { size: 12, color: col || C.ink, align: "right" }); y += 22; });
    return y;
  }
  function weightBar(k, x, y, w, frac, leftName, rightName) {
    k.fillStyle = alpha(C.muted, 0.45); k.fillRect(x, y, w * frac, 12);
    k.fillStyle = alpha(C.data, 0.8); k.fillRect(x + w * frac, y, w * (1 - frac), 12);
    label(k, leftName, x, y + 28, { size: 11 }); label(k, rightName, x + w, y + 28, { size: 11, align: "right", color: C.data });
  }

  // ---------- Beta–binomial: prior, likelihood, posterior and the credible interval ----------
  L.register("cjbeta", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 2, k: 7, n: 10 };
    const show = knobs(root, S, 1);
    wire(root, S);
    function draw() {
      const n = Math.round(S.n); let kk = Math.round(S.k); if (kk > n) { kk = n; S.k = n; show(); }
      ["n", "k"].forEach(key => { const o = root.querySelector(`[data-out=${key}]`); if (o) o.textContent = key === "n" ? n : kk; });
      const a = S.a, b = S.b, pa = a + kk, pb = b + n - kk;
      const { k, a: pl, b: pr } = panes(cv, { frac: 0.62, wide: 0.42, narrow: 1.75 });
      const prior = betaPdf(a, b), post = betaPdf(pa, pb), lik = betaPdf(kk + 1, n - kk + 1);
      let top = 0; for (let i = 1; i < 200; i++) { const x = i / 200; top = Math.max(top, post(x), Math.min(prior(x), 30), n > 0 ? lik(x) : 0); }
      top = Math.min(top * 1.1, 40);
      const A = boxIn(pl, 0, 1, 0, top, 40, 44);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [], fx: v => fmt(v, 2), xl: "p" });
      const lo = betaQ(0.025, pa, pb), hi = betaQ(0.975, pa, pb);
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      k.fillStyle = alpha(C.data, 0.18); k.beginPath(); k.moveTo(A.X(lo), A.Y(0));
      for (let i = 0; i <= 120; i++) { const x = lo + (hi - lo) * i / 120; k.lineTo(A.X(x), A.Y(Math.min(post(x), top))); }
      k.lineTo(A.X(hi), A.Y(0)); k.closePath(); k.fill(); k.restore();
      curve(k, A, prior, 0.001, 0.999, C.muted, 2, { n: 240, dash: [6, 4] });
      if (n > 0) curve(k, A, lik, 0.001, 0.999, C.accent, 1.6, { n: 240, dash: [2, 3] });
      curve(k, A, post, 0.001, 0.999, C.data, 2.6, { n: 240 });
      label(k, `- - prior Beta(${fmt(a, 1)}, ${fmt(b, 1)})`, A.left, pl.y + 12, { size: 11 });
      label(k, `··· likelihood of ${kk} in ${n}`, A.left, pl.y + 26, { size: 11, color: C.accent });
      label(k, `— posterior Beta(${fmt(pa, 1)}, ${fmt(pb, 1)})`, A.left, pl.y + 40, { size: 11, color: C.data });
      // Right: the numbers and the weights.
      const w = (a + b) / (a + b + n), pm = pa / (pa + pb);
      const y = rows(k, pr, [["prior mean a/(a+b)", fmt(a / (a + b), 3)], ["data k/n", n ? fmt(kk / n, 3) : "—"], ["posterior mean", fmt(pm, 3), C.data], ["95% credible", `${fmt(lo, 3)} to ${fmt(hi, 3)}`], ["P(p > 0.5 | data)", fmt(1 - ibeta(pa, pb, 0.5), 3)]]);
      label(k, "weight in the posterior mean", pr.x, y + 6, { size: 11 });
      weightBar(k, pr.x, y + 14, pr.w - 4, w, `prior ${fmt(100 * w, 0)}%`, `data ${fmt(100 * (1 - w), 0)}%`);
      out.innerHTML = `Posterior = prior with the data's counts added: Beta(${fmt(a, 1)} + ${kk}, ${fmt(b, 1)} + ${n - kk}). Its mean is a weighted average of the prior mean and k/n, with weights a + b = ${fmt(a + b, 1)} (the prior's pseudo-sample) and n = ${n}. `
        + "The shaded band is the 95% equal-tailed credible interval. Make the prior strong (large a + b) and watch it resist the data; raise n and watch the data take over.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Normal–normal: precisions add, and the predictive is wider ----------
  L.register("cjnormal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { tau: 10, n: 4, xbar: 62 };
    knobs(root, S, 1);
    wire(root, S);
    const MU0 = 50, SIG = 8;
    function draw() {
      const n = Math.round(S.n), t0 = S.tau, xb = S.xbar;
      const no = root.querySelector("[data-out=n]"); if (no) no.textContent = n;
      const p0 = 1 / (t0 * t0), pd = n / (SIG * SIG), pn = p0 + pd, tn = Math.sqrt(1 / pn), mn = (MU0 * p0 + xb * pd) / pn, sp = Math.sqrt(tn * tn + SIG * SIG);
      const { k, a: pl, b: pr } = panes(cv, { frac: 0.62, wide: 0.42, narrow: 1.75 });
      const x0 = 15, x1 = 105;
      const fs = [npdf(MU0, t0), npdf(mn, tn), npdf(mn, sp)]; if (n > 0) fs.push(npdf(xb, SIG / Math.sqrt(n)));
      let top = 0; for (let i = 0; i <= 300; i++) { const x = x0 + (x1 - x0) * i / 300; fs.forEach(f => { top = Math.max(top, f(x)); }); }
      const A = boxIn(pl, x0, x1, 0, top * 1.1, 40, 58);
      axes(k, A, { xs: [20, 40, 60, 80, 100], ys: [], fx: v => fmt(v, 0), xl: "μ (and a new measurement)" });
      curve(k, A, fs[0], x0, x1, C.muted, 2, { n: 300, dash: [6, 4] });
      if (n > 0) curve(k, A, fs[3], x0, x1, C.accent, 1.6, { n: 300, dash: [2, 3] });
      curve(k, A, fs[2], x0, x1, C.ink, 1.4, { n: 300, dash: [8, 3, 2, 3] });
      curve(k, A, fs[1], x0, x1, C.data, 2.6, { n: 300 });
      label(k, `- - prior N(50, ${fmt(t0, 1)}²)`, A.left, pl.y + 12, { size: 11 });
      label(k, `··· likelihood (${n} obs., σ = 8)`, A.left, pl.y + 26, { size: 11, color: C.accent });
      label(k, "— posterior for μ", A.left, pl.y + 40, { size: 11, color: C.data });
      label(k, "-·- predictive for a new measurement", A.left, pl.y + 54, { size: 11, color: C.ink });
      const y = rows(k, pr, [["prior precision 1/τ₀²", fmt(p0, 4)], ["data precision n/σ²", fmt(pd, 4)], ["posterior precision", fmt(pn, 4), C.data], ["posterior mean", fmt(mn, 2), C.data], ["posterior sd", fmt(tn, 2)], ["predictive sd √(τₙ² + σ²)", fmt(sp, 2)]]);
      label(k, "weight in the posterior mean", pr.x, y + 6, { size: 11 });
      weightBar(k, pr.x, y + 14, pr.w - 4, p0 / pn, `prior ${fmt(100 * p0 / pn, 0)}%`, `data ${fmt(100 * pd / pn, 0)}%`);
      out.innerHTML = `Precisions add: ${fmt(p0, 4)} + ${fmt(pd, 4)} = ${fmt(pn, 4)}, so the posterior sd is ${fmt(tn, 2)}, and the posterior mean ${fmt(mn, 2)} is the precision-weighted average of 50 and ${fmt(xb, 1)}. `
        + `A new measurement is predicted with sd ${fmt(sp, 2)}: the instrument's 8 plus the remaining uncertainty about μ. Shrink τ₀ to make the prior confident; raise n to make the data win.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
