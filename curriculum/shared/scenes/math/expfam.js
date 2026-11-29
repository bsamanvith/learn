// Scene for the exponential-families tour (math/statistics/exponential-families): the log-partition
// A(η) with its tangent (slope = mean) next to the distribution it indexes.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, curve } = L;
  const sig = e => 1 / (1 + Math.exp(-e));
  const lfact = k => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; };

  const FAM = {
    bern: { name: "Bernoulli", lo: -4, hi: 4, A: e => Math.log1p(Math.exp(e)), m: e => sig(e), v: e => sig(e) * (1 - sig(e)),
      par: e => `p = σ(η) = ${fmt(sig(e), 3)}`, form: "p(x) = exp(ηx − log(1 + e^η)), x ∈ {0, 1}", Ay: [0, 4.2] },
    pois: { name: "Poisson", lo: -1.5, hi: 2.3, A: e => Math.exp(e), m: e => Math.exp(e), v: e => Math.exp(e),
      par: e => `λ = e^η = ${fmt(Math.exp(e), 3)}`, form: "p(x) = (1/x!) exp(ηx − e^η), x = 0, 1, 2, …", Ay: [0, 10.2] },
    gauss: { name: "Gaussian, variance 1", lo: -2.5, hi: 2.5, A: e => e * e / 2, m: e => e, v: () => 1,
      par: e => `μ = η = ${fmt(e, 2)}`, form: "p(x) = (e^{−x²/2}/√2π) exp(ηx − η²/2)", Ay: [0, 3.2] },
    expo: { name: "exponential", lo: -4, hi: -0.4, A: e => -Math.log(-e), m: e => -1 / e, v: e => 1 / (e * e),
      par: e => `rate λ = −η = ${fmt(-e, 2)}`, form: "p(x) = exp(ηx + log(−η)), x > 0", Ay: [-1.5, 1] },
  };

  L.register("efmoments", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const ou = root.querySelector('[data-out="u"]');
    const S = { fam: "bern", u: 0.6 };
    knobs(root, S, 2);
    wire(root, S, {});
    function draw() {
      const F = FAM[S.fam], eta = F.lo + (F.hi - F.lo) * S.u, mean = F.m(eta), vr = F.v(eta), sd = Math.sqrt(vr);
      if (ou) ou.textContent = fmt(eta, 2);
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 });
      // Left: A(η) and its tangent at the current η.
      const A = boxIn(a, F.lo, F.hi, F.Ay[0], F.Ay[1], 40, 18, 12, 38);
      const xt = []; for (let t = Math.ceil(F.lo); t <= Math.floor(F.hi); t++) xt.push(t);
      const yt = []; const st = F.Ay[1] - F.Ay[0] > 5 ? 2 : 1; for (let t = Math.ceil(F.Ay[0]); t <= F.Ay[1]; t += st) yt.push(t);
      axes(k, A, { xs: xt, ys: yt, fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "natural parameter η", grid: true });
      curve(k, A, F.A, F.lo, F.hi, C.ink, 2.4);
      const a0 = F.A(eta);
      curve(k, A, x => a0 + mean * (x - eta), F.lo, F.hi, C.accent, 1.8, { dash: [6, 4] });
      L.dot(k, A.X(eta), A.Y(a0), 5.5, C.accent, C.panel, 2);
      label(k, "log-partition A(η)", A.left + 6, A.top - 4, { size: 11, color: C.muted });
      label(k, `tangent slope = A′(η) = ${fmt(mean, 3)}`, A.left + A.width - 4, A.top + A.height - 8, { align: "right", size: 11, color: C.accent });
      // Right: the distribution, with its mean and ±1 sd.
      let B;
      if (S.fam === "bern") {
        B = boxIn(b, -0.6, 1.6, 0, 1, 36, 18, 12, 38);
        axes(k, B, { xs: [0, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "x", grid: true });
        for (const [x, p] of [[0, 1 - mean], [1, mean]]) { k.fillStyle = alpha(C.data, 0.7); k.fillRect(B.X(x) - 0.22 * (B.X(1) - B.X(0)), B.Y(p), 0.44 * (B.X(1) - B.X(0)), B.Y(0) - B.Y(p)); }
      } else if (S.fam === "pois") {
        const kmax = 22, pm = []; for (let x = 0; x <= kmax; x++) pm.push(Math.exp(x * eta - Math.exp(eta) - lfact(x)));
        const ymax = Math.max(...pm) * 1.15;
        B = boxIn(b, -0.8, kmax + 0.8, 0, ymax, 44, 18, 12, 38);
        axes(k, B, { xs: [0, 5, 10, 15, 20], ys: [0, +(ymax / 2.3).toPrecision(1)], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "x", grid: true });
        const w = 0.7 * (B.X(1) - B.X(0));
        pm.forEach((p, x) => { k.fillStyle = alpha(C.data, 0.7); k.fillRect(B.X(x) - w / 2, B.Y(p), w, B.Y(0) - B.Y(p)); });
      } else if (S.fam === "gauss") {
        B = boxIn(b, -5, 5, 0, 0.45, 36, 18, 12, 38);
        axes(k, B, { xs: [-4, -2, 0, 2, 4], ys: [0, 0.2, 0.4], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "x", grid: true });
        k.fillStyle = alpha(C.data, 0.25); k.beginPath(); k.moveTo(B.X(-5), B.Y(0));
        for (let i = 0; i <= 200; i++) { const x = -5 + 10 * i / 200; k.lineTo(B.X(x), B.Y(Math.exp(-((x - eta) ** 2) / 2) / Math.sqrt(2 * Math.PI))); }
        k.lineTo(B.X(5), B.Y(0)); k.closePath(); k.fill();
        curve(k, B, x => Math.exp(-((x - eta) ** 2) / 2) / Math.sqrt(2 * Math.PI), -5, 5, C.data, 2.2);
      } else {
        const lam = -eta, ymax = lam * 1.12;
        B = boxIn(b, 0, 5, 0, ymax, 36, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3, 4, 5], ys: [0, +(ymax / 2.2).toPrecision(1)], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "x", grid: true });
        k.fillStyle = alpha(C.data, 0.25); k.beginPath(); k.moveTo(B.X(0), B.Y(0));
        for (let i = 0; i <= 200; i++) { const x = 5 * i / 200; k.lineTo(B.X(x), B.Y(lam * Math.exp(-lam * x))); }
        k.lineTo(B.X(5), B.Y(0)); k.closePath(); k.fill();
        curve(k, B, x => lam * Math.exp(-lam * x), 0, 5, C.data, 2.2);
      }
      // Mean and ±1 sd under the plot.
      const yb = B.top + B.height - 6, x0 = Math.max(B.left, B.X(mean - sd)), x1 = Math.min(B.left + B.width, B.X(mean + sd));
      k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(x0, yb); k.lineTo(x1, yb); k.stroke();
      k.strokeStyle = C.accent; k.lineWidth = 1.6; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(B.X(mean), B.top); k.lineTo(B.X(mean), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "mean = A′(η) · bar: ±1 sd, sd² = A″(η)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `${F.name}: ${F.form}. η = <b>${fmt(eta, 2)}</b>, ${F.par(eta)} · mean A′(η) = <b>${fmt(mean, 3)}</b> · variance A″(η) = <b>${fmt(vr, 3)}</b>. `
        + "The slope of A is the mean and its curvature is the variance, so A is convex, and matching the data's mean is the same as maximising the likelihood.";
    }
    return { el: root, tick() { draw(); } };
  });
})();
