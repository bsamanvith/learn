// Scenes for variational inference (math/statistics/variational-inference).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, shape, label, knobs, wire, boxIn, axes, path, curve, dot } = L;
  const npdf = (x, m, v) => Math.exp(-0.5 * (x - m) ** 2 / v) / Math.sqrt(2 * Math.PI * v);
  // Ellipse of a 2D Gaussian (covariance S) at Mahalanobis radius c.
  function ellipse(k, B, mu, S, c, col, lw, dash) {
    const a = S[0][0], b = S[0][1], d = S[1][1], tr = (a + d) / 2, det = Math.sqrt(((a - d) / 2) ** 2 + b * b);
    const l1 = tr + det, l2 = Math.max(tr - det, 1e-9), th = Math.abs(b) < 1e-12 ? (a >= d ? 0 : Math.PI / 2) : Math.atan2(l1 - a, b);
    const pts = []; for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120, u = c * Math.sqrt(l1) * Math.cos(t), v = c * Math.sqrt(l2) * Math.sin(t); pts.push([mu[0] + u * Math.cos(th) - v * Math.sin(th), mu[1] + u * Math.sin(th) + v * Math.cos(th)]); }
    path(k, B, pts, col, lw, dash);
  }

  // ---------- mean-field CAVI on a correlated Gaussian ----------
  L.register("vimf", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.9 };
    knobs(root, S, 2);
    let steps = [], shown = 0, clock = 0, lastRho = null;
    function plan() {
      const r = S.rho, m = [-2.2, 1.8], seq = [m.slice()];
      // Precision of [[1, r], [r, 1]] has Λ12/Λ11 = −r, so the update is m1 = r m2 (target mean 0).
      for (let i = 0; i < 44; i++) { if (i % 2 === 0) m[0] = r * m[1]; else m[1] = r * m[0]; seq.push(m.slice()); }
      return seq;
    }
    wire(root, S, { run: () => { steps = plan(); shown = 0; clock = 0; } });
    function draw(dt) {
      if (S.rho !== lastRho) { lastRho = S.rho; steps = plan(); shown = steps.length - 1; }
      clock += dt || 16; if (shown < steps.length - 1 && clock > 180) { clock = 0; shown++; }
      const r = S.rho, vq = 1 - r * r, m = steps[shown];
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9 });
      const side = Math.min(a.w - 44, a.h - 46), A0 = { x: a.x + (a.w - side) / 2, y: a.y + 16, w: side + 40, h: side + 40 };
      const A = boxIn(A0, -3, 3, -3, 3, 34, 10, 6, 30);
      axes(k, A, { xs: [-2, 0, 2], ys: [-2, 0, 2], fx: String, fy: String, xl: "z₁", yl: "z₂", grid: true });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      [1, 2].forEach(c => ellipse(k, A, [0, 0], [[1, r], [r, 1]], c, C.ink, c === 1 ? 2 : 1.2));
      ellipse(k, A, [0, 0], [[1, 0], [0, 1]], 2, alpha(C.muted, 0.9), 1.4, [5, 4]);
      [1, 2].forEach(c => ellipse(k, A, m, [[vq, 0], [0, vq]], c, C.accent, c === 1 ? 2.4 : 1.4));
      path(k, A, steps.slice(0, shown + 1), alpha(C.accent, 0.7), 1.4);
      steps.slice(0, shown + 1).forEach((p, i) => dot(k, A.X(p[0]), A.Y(p[1]), i === shown ? 4.5 : 2.5, i === shown ? C.accent : C.panel, C.accent, 1.2));
      k.restore();
      label(k, "posterior", a.x + 4, a.y + 14, { size: 11, color: C.ink });
      label(k, "VI (mean-field)", a.x + 76, a.y + 14, { size: 11, color: C.accent });
      label(k, "forward KL", a.x + 186, a.y + 14, { size: 11, color: C.muted });
      // Right: the marginal of z1.
      const top = npdf(0, 0, vq) * 1.1, B = boxIn(b, -3.5, 3.5, 0, Math.min(top, 2.2), 30, 30, 10, 34);
      axes(k, B, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [], fx: String, xl: "z₁" });
      curve(k, B, x => npdf(x, 0, 1), -3.5, 3.5, C.ink, 2.2);
      curve(k, B, x => npdf(x, 0, 1), -3.5, 3.5, C.muted, 1.4, { dash: [5, 4] });
      curve(k, B, x => npdf(x, m[0], vq), -3.5, 3.5, C.accent, 2.4);
      const lo = -1.96 * Math.sqrt(vq), hi = 1.96 * Math.sqrt(vq);
      k.fillStyle = alpha(C.accent, 0.18); k.fillRect(B.X(m[0] + lo), B.Y(0) - 6, B.X(m[0] + hi) - B.X(m[0] + lo), 6);
      label(k, "marginal of z₁ · bar: VI's 95% interval", b.x + 4, b.y + 14, { size: 11 });
      const mass = (() => { const z = 1.96 * Math.sqrt(vq); let s = 0; for (let i = 0; i < 400; i++) { const x = -z + 2 * z * (i + 0.5) / 400; s += npdf(x, 0, 1) * 2 * z / 400; } return s; })();
      out.innerHTML = `CAVI sweep ${Math.floor(shown / 2)}: VI mean (${fmt(m[0], 2)}, ${fmt(m[1], 2)}); the means converge to the true (0, 0), each sweep shrinking the error by ρ² = ${fmt(r * r, 2)}. `
        + `VI's sd is √(1 − ρ²) = <b>${fmt(Math.sqrt(vq), 2)}</b> against the true <b>1.00</b>; its 95% interval holds <b>${fmt(100 * mass, 0)}%</b> of the posterior. Forward KL (dashed) matches the marginals instead.`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- one Gaussian against a bimodal target ----------
  L.register("vibimodal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 3, div: "reverse", start: "mode" };
    knobs(root, S, 1);
    let key = "", R = null;
    wire(root, S, {}, () => { key = ""; });
    function fit() {
      const d = S.d, lo = -d - 7, hi = d + 7, n = 500, dx = (hi - lo) / n, xs = [], p = [];
      for (let i = 0; i < n; i++) { const x = lo + (i + 0.5) * dx; xs.push(x); p.push(0.5 * npdf(x, -d, 1) + 0.5 * npdf(x, d, 1)); }
      const rkl = (m, s) => { let t = 0; for (let i = 0; i < n; i++) { const q = npdf(xs[i], m, s * s); if (q > 1e-300) t += q * (Math.log(q) - Math.log(p[i] + 1e-300)); } return t * dx; };
      const fkl = (m, s) => { let t = 0; for (let i = 0; i < n; i++) t += p[i] * (Math.log(p[i] + 1e-300) - Math.log(npdf(xs[i], m, s * s) + 1e-300)); return t * dx; };
      if (S.div === "forward") { const s = Math.sqrt(1 + d * d); return { m: 0, s, kl: fkl(0, s), rev: rkl(0, s) }; }
      // Pattern search on (m, log s) from the chosen start.
      let m = S.start === "mode" ? d : 0, ls = S.start === "mode" ? 0 : Math.log(Math.sqrt(1 + d * d)), f = rkl(m, Math.exp(ls)), h = 0.5;
      while (h > 1e-3) {
        let moved = false;
        for (const [dm, dl] of [[h, 0], [-h, 0], [0, h], [0, -h]]) { const g = rkl(m + dm, Math.exp(ls + dl)); if (g < f - 1e-12) { m += dm; ls += dl; f = g; moved = true; break; } }
        if (!moved) h /= 2;
      }
      return { m, s: Math.exp(ls), kl: f };
    }
    function draw() {
      const kk = `${S.d}|${S.div}|${S.start}`; if (kk !== key) { key = kk; R = fit(); }
      const d = S.d, { k, W, H } = shape(cv, 0.36, 0.75), a = { x: 0, y: 0, w: W, h: H };
      const lim = Math.max(6, d + 4), top = Math.max(0.5 * npdf(0, 0, 1) + 0.5 * npdf(0, 2 * d, 1), npdf(0, 0, R.s * R.s)) * 1.12;
      const A = boxIn(a, -lim, lim, 0, top, 30, 30, 12, 34);
      axes(k, A, { xs: [-lim, -d, 0, d, lim].map(v => +v.toFixed(1)), ys: [], fx: v => fmt(v, 1), xl: "z" });
      const pf = x => 0.5 * npdf(x, -d, 1) + 0.5 * npdf(x, d, 1);
      k.fillStyle = alpha(C.ink, 0.08); k.beginPath(); k.moveTo(A.X(-lim), A.Y(0)); for (let x = -lim; x <= lim; x += 0.05) k.lineTo(A.X(x), A.Y(pf(x))); k.lineTo(A.X(lim), A.Y(0)); k.closePath(); k.fill();
      curve(k, A, pf, -lim, lim, C.ink, 2);
      curve(k, A, x => npdf(x, R.m, R.s * R.s), -lim, lim, S.div === "reverse" ? C.accent : C.data, 2.6);
      label(k, "target posterior", a.x + 4, a.y + 14, { size: 11, color: C.ink });
      label(k, S.div === "reverse" ? "best Gaussian by KL(q‖p), the VI fit" : "best Gaussian by KL(p‖q)", a.x + 130, a.y + 14, { size: 11, color: S.div === "reverse" ? C.accent : C.data });
      const msg = S.div === "forward" ? "Forward KL matches the mean and variance, covering both modes and putting its peak in the empty valley between them."
        : (Math.abs(R.m) > 0.5 ? "Reverse KL sits on one mode and ignores the other completely. Start from the centre to see whether a broad fit is better." : "Reverse KL settled on a broad fit across both modes. For close modes that is the best Gaussian; for distant ones it is only a local optimum.");
      out.innerHTML = `Fit: N(${fmt(R.m, 2)}, ${fmt(R.s, 2)}²), ${S.div === "reverse" ? "KL(q‖p)" : "KL(p‖q)"} = <b>${fmt(R.kl, 3)}</b>. ${msg}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
