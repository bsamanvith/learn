// Scenes for statistical decision theory (math/statistics/decision-theory).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;

  // ---------- risk functions of (X + a)/(n + 2a) ----------
  L.register("dtrisk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 1, n: 16 };
    knobs(root, S, 2);
    const R = (p, a, n) => (n * p * (1 - p) + a * a * (1 - 2 * p) ** 2) / (n + 2 * a) ** 2;
    const bayes = (a, n) => (n / 6 + a * a / 3) / (n + 2 * a) ** 2;
    const mx = (a, n) => Math.max(R(0, a, n), R(0.5, a, n));
    function draw() {
      root.querySelector('[data-out="n"]').textContent = String(S.n);
      const n = S.n, am = Math.sqrt(n) / 2, P = []; for (let i = 0; i <= 200; i++) P.push(i / 200);
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.6 });
      const top = 0.25 / n * 1.15, A = boxIn(a, 0, 1, 0, top, 54, 46, 12, 36);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, top / 2, top].map(v => +v.toPrecision(2)), fx: v => fmt(v, 2), fy: v => fmt(v, 4), xl: "true p", grid: true });
      path(k, A, P.map(p => [p, R(p, 0, n)]), C.data, 1.8, [5, 3]);
      path(k, A, P.map(p => [p, Math.min(top, R(p, am, n))]), C.good, 1.8);
      path(k, A, P.map(p => [p, Math.min(top, R(p, S.a, n))]), C.accent, 2.6);
      label(k, `risk of (X + a)/(n + 2a), a = ${fmt(S.a, 2)} (orange)`, a.x + 4, a.y + 13, { size: 11 });
      label(k, narrow ? "blue: X/n   green: minimax" : `blue dashed: X/n   green: minimax, a = √n/2 = ${fmt(am, 2)}`, a.x + 4, a.y + 29, { size: 11 });
      // Right: two summaries of the curve against a.
      const As = []; for (let i = 0; i <= 100; i++) As.push(5 * i / 100);
      const ymx = Math.max(...As.map(x => Math.max(mx(x, n), bayes(x, n)))) * 1.05, B = boxIn(b, 0, 5, 0, ymx, 54, 46, 12, 36);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5], ys: [0, ymx / 2, ymx].map(v => +v.toPrecision(2)), fx: String, fy: v => fmt(v, 4), xl: narrow ? "a" : "shrinkage a", grid: true });
      path(k, B, As.map(x => [x, mx(x, n)]), C.bad, 2.2);
      path(k, B, As.map(x => [x, bayes(x, n)]), C.data, 2.2);
      dot(k, B.X(am), B.Y(mx(am, n)), 4, C.bad, C.panel, 1.5); dot(k, B.X(1), B.Y(bayes(1, n)), 4, C.data, C.panel, 1.5);
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.a), B.top); k.lineTo(B.X(S.a), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, "red: maximum risk   blue: Bayes risk, uniform prior", b.x + 4, b.y + 13, { size: 11 });
      label(k, narrow ? "dots: the minimisers" : "dots: minimax at a = √n/2, Bayes at a = 1", b.x + 4, b.y + 29, { size: 11 });
      const r0 = R(0.05, S.a, n), rm = R(0.05, 0, n);
      out.innerHTML = `a = ${fmt(S.a, 2)}, n = ${n}: maximum risk <b>${fmt(mx(S.a, n), 5)}</b> (minimax value ${fmt(1 / (4 * (Math.sqrt(n) + 1) ** 2), 5)}), uniform-prior Bayes risk <b>${fmt(bayes(S.a, n), 5)}</b> (best ${fmt(bayes(1, n), 5)} at a = 1). `
        + `At p = 0.05 its risk is ${fmt(r0, 5)} against ${fmt(rm, 5)} for X/n. `
        + (Math.abs(S.a - am) < 0.03 ? "Constant risk: this is the minimax rule." : Math.abs(S.a - 1) < 0.03 ? "This is Laplace's rule, the Bayes rule for the uniform prior." : S.a > am ? "Shrinking more than the minimax rule: worse in the worst case and on average." : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- James–Stein against the sample mean ----------
  L.register("dtstein", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 10, t: 2, seed: 1 };
    knobs(root, S, 1);
    let key = "", curve = [], u, draw1;
    function refresh() {
      const R = rng(41), d = S.d; u = Array.from({ length: d }, () => gauss(R)); const nu = Math.hypot(...u); u = u.map(v => v / nu);
      curve = []; const reps = 1500, Z = Array.from({ length: reps }, () => Array.from({ length: d }, () => gauss(R)));
      for (let i = 0; i <= 24; i++) {
        const t = 10 * i / 24, th = u.map(v => v * t); let sj = 0, sp = 0;
        for (let r = 0; r < reps; r++) {
          const x = th.map((v, j) => v + Z[r][j]), s = x.reduce((q, v) => q + v * v, 0), c = 1 - (d - 2) / s, cp = Math.max(0, c);
          if (d >= 3) { sj += x.reduce((q, v, j) => q + (c * v - th[j]) ** 2, 0); sp += x.reduce((q, v, j) => q + (cp * v - th[j]) ** 2, 0); }
        }
        curve.push([t, sj / reps, sp / reps]);
      }
    }
    function sample() {
      const R = rng(900 + S.seed), d = S.d, th = u.map(v => v * S.t), x = th.map(v => v + gauss(R)), s = x.reduce((q, v) => q + v * v, 0), c = d >= 3 ? 1 - (d - 2) / s : 1;
      draw1 = { th, x, js: x.map(v => c * v), c };
    }
    wire(root, S, { resample: () => { S.seed++; sample(); } });
    function draw() {
      root.querySelector('[data-out="d"]').textContent = String(S.d);
      const kk = `${S.d}`; if (kk !== key) { key = kk; refresh(); sample(); }
      if (!draw1 || draw1.th.length !== S.d || Math.abs(Math.hypot(...draw1.th) - S.t) > 1e-9) sample();
      const d = S.d, { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.6 });
      const A = boxIn(a, 0, 10, 0, d * 1.1, 40, 46, 12, 36);
      axes(k, A, { xs: [0, 2, 4, 6, 8, 10], ys: [0, Math.round(d / 2), d], fx: String, fy: String, xl: "‖θ‖", grid: true });
      path(k, A, [[0, d], [10, d]], C.data, 2, [5, 3]);
      if (d >= 3) { path(k, A, curve.map(c => [c[0], c[1]]), C.accent, 2.4); path(k, A, curve.map(c => [c[0], c[2]]), C.good, 1.8, [4, 3]); }
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(S.t), A.top); k.lineTo(A.X(S.t), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, d >= 3 ? "risk: X (blue dashed), James–Stein (orange)" : "risk of X; James–Stein needs d ≥ 3", a.x + 4, a.y + 13, { size: 11 });
      if (d >= 3) label(k, "green dashed: positive part", a.x + 4, a.y + 29, { size: 11, color: C.good });
      // Right: one draw, coordinate by coordinate.
      const m = Math.min(d, 30), lim = Math.max(3, ...draw1.x.slice(0, m).map(Math.abs)) * 1.05, B = boxIn(b, 0, m + 1, -lim, lim, 40, 46, 12, 36);
      axes(k, B, { xs: [1, Math.ceil(m / 2), m], ys: [-Math.floor(lim), 0, Math.floor(lim)], fx: String, fy: String, xl: narrow ? "coordinate i" : "coordinate i", grid: true });
      for (let i = 0; i < m; i++) {
        const X0 = B.X(i + 1); k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.moveTo(X0 - 5, B.Y(draw1.th[i])); k.lineTo(X0 + 5, B.Y(draw1.th[i])); k.stroke();
        k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(X0, B.Y(draw1.x[i])); k.lineTo(X0, B.Y(draw1.js[i])); k.stroke();
        dot(k, X0, B.Y(draw1.x[i]), 3, C.data, null); dot(k, X0, B.Y(draw1.js[i]), 3, C.accent, null);
      }
      label(k, narrow ? "one draw: θᵢ bar, Xᵢ blue, JS orange" : "one draw: θᵢ (bar), Xᵢ (blue), James–Stein (orange)", b.x + 4, b.y + 13, { size: 11 });
      label(k, d >= 3 ? `every coordinate is multiplied by ${fmt(draw1.c, 3)}` : "d < 3: no shrinkage", b.x + 4, b.y + 29, { size: 11 });
      const lx = draw1.x.reduce((q, v, i) => q + (v - draw1.th[i]) ** 2, 0), lj = draw1.js.reduce((q, v, i) => q + (v - draw1.th[i]) ** 2, 0);
      const rr = d >= 3 ? curve.reduce((p, c) => Math.abs(c[0] - S.t) < Math.abs(p[0] - S.t) ? c : p) : null;
      out.innerHTML = `d = ${d}, ‖θ‖ = ${fmt(S.t, 1)}. This draw: squared error <b>${fmt(lx, 2)}</b> for X and <b>${fmt(lj, 2)}</b> for James–Stein. `
        + (d >= 3 ? `Risk (averaged over 1,500 draws): ${d} for X, ${fmt(rr[1], 2)} for James–Stein. The coordinates are unrelated, yet shrinking them together lowers the total error for every θ.` : "In one or two dimensions X is admissible: nothing beats it everywhere.");
    }
    return { el: root, tick() { draw(); } };
  });
})();
