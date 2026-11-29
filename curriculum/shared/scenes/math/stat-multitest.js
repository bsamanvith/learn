// Scenes for multiple testing (math/statistics/multiple-testing).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, gauss, boxIn, axes, path, dot } = L;
  // Standard normal upper tail, via a high-accuracy erfc (Numerical Recipes erfcc).
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const pTwo = z => erfc(Math.abs(z) / Math.SQRT2);

  // ---------- a live screen: sorted p-values, the BH line and the Bonferroni threshold ----------
  L.register("mtscreen", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const M = 1000;
    const S = { pi1: 0.1, mu: 3, q: 0.1, rule: "bh", seed: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, { resample: () => { S.seed++; } });
    let key = "", D = null;
    function compute() {
      const r = rng(1000 + S.seed), m1 = Math.round(S.pi1 * M), items = [];
      for (let i = 0; i < M; i++) { const real = i < m1, z = gauss(r) + (real ? S.mu : 0); items.push({ p: pTwo(z), real }); }
      items.sort((u, v) => u.p - v.p);
      return { items, m1 };
    }
    function rejections(items, rule, q) {
      if (rule === "none") return items.filter(t => t.p <= 0.05).length;
      if (rule === "bonf") return items.filter(t => t.p <= q / M).length;
      let k = 0; items.forEach((t, i) => { if (t.p <= q * (i + 1) / M) k = i + 1; }); return k;
    }
    function draw() {
      const kk = `${S.seed}|${S.pi1}|${S.mu}`; if (kk !== key) { key = kk; D = compute(); }
      const { items, m1 } = D, q = S.q;
      const R = { none: rejections(items, "none", q), bonf: rejections(items, "bonf", q), bh: rejections(items, "bh", q) };
      const count = n => { const V = items.slice(0, n).filter(t => !t.real).length; return { R: n, V, S: n - V, fdp: n ? V / n : 0 }; };
      const res = { none: count(R.none), bonf: count(R.bonf), bh: count(R.bh) };
      const { k, a, b, narrow } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.7 });
      // Left: the smallest p-values against rank, with the BH line.
      const K = Math.max(60, Math.min(M, Math.round(Math.max(R.bh, R.bonf, m1) * 1.6))), ymax = Math.max(q * K / M * 1.25, 1e-4);
      const A = boxIn(a, 0, K, 0, ymax, 54, 44, 10, 34);
      const xt = [0, Math.round(K / 4), Math.round(K / 2), Math.round(3 * K / 4), K];
      axes(k, A, { xs: xt, ys: [0, ymax / 2, ymax], fx: v => String(v), fy: v => v === 0 ? "0" : fmt(v, 3), xl: "rank i of p-value", grid: true });
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      // BH line and Bonferroni threshold.
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(0), A.Y(0)); k.lineTo(A.X(K), A.Y(q * K / M)); k.stroke();
      k.strokeStyle = C.bad; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.left, A.Y(q / M)); k.lineTo(A.left + A.width, A.Y(q / M)); k.stroke(); k.setLineDash([]);
      const nRej = R[S.rule];
      for (let i = 0; i < K; i++) {
        const t = items[i], x = A.X(i + 1), y = A.Y(Math.min(t.p, ymax * 1.02)); if (t.p > ymax * 1.02) continue;
        const col = t.real ? C.data : C.muted, rej = i < nRej;
        dot(k, x, y, rej ? 3.2 : 2.6, rej ? col : C.panel, col, 1.2);
      }
      if (S.rule === "bh" && R.bh) { k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(R.bh), A.top); k.lineTo(A.X(R.bh), A.top + A.height); k.stroke(); k.setLineDash([]); }
      k.restore();
      label(k, "BH line q·i/m", a.x + 4, a.y + 14, { size: 11, color: C.accent });
      label(k, "Bonferroni q/m (dashed)", a.x + 120, a.y + 14, { size: 11, color: C.bad });
      label(k, "blue: real · grey: null · filled: rejected", a.x + 4, a.y + 30, { size: 11 });
      // Right: discoveries split into true and false, for the three rules.
      const rules = [["none", "p ≤ 0.05"], ["bonf", "Bonferroni"], ["bh", "BH"]];
      const top = Math.max(10, ...rules.map(([r]) => res[r].R)) * 1.15;
      const Bx = boxIn(b, 0, 3, 0, top, 44, 30, 8, 34);
      const yt = [0, Math.round(top / 2), Math.round(top / 1.15)];
      axes(k, Bx, { xs: [], ys: yt, fy: v => String(v), grid: true });
      rules.forEach(([r, name], i) => {
        const w = Bx.width / 3 * 0.56, x = Bx.X(i + 0.5) - w / 2, o = res[r];
        k.fillStyle = C.data; k.fillRect(x, Bx.Y(o.S), w, Bx.Y(0) - Bx.Y(o.S));
        k.fillStyle = C.bad; k.fillRect(x, Bx.Y(o.R), w, Bx.Y(o.S) - Bx.Y(o.R));
        if (r === S.rule) { k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(x - 2, Bx.Y(o.R) - 2, w + 4, Bx.Y(0) - Bx.Y(o.R) + 4); }
        label(k, name, Bx.X(i + 0.5), Bx.top + Bx.height + 15, { align: "center", size: 11, color: r === S.rule ? C.ink : C.muted });
        label(k, `${Math.round(o.fdp * 100)}% false`, Bx.X(i + 0.5), Bx.Y(o.R) - 6, { align: "center", size: 11, color: C.ink });
      });
      label(k, "discoveries: true (blue), false (red)", Bx.left, b.y + 14, { size: 11 });
      const o = res[S.rule], nm = { none: "No correction", bonf: "Bonferroni", bh: "Benjamini–Hochberg" }[S.rule];
      out.innerHTML = `${nm}: <b>${o.R}</b> discoveries, <b>${o.V}</b> false (${fmt(o.fdp * 100, 1)}%), ${o.S} of ${m1} real effects found. `
        + `${M} tests, ${m1} real, effect ${fmt(S.mu, 1)}. `
        + (S.rule === "bh" ? `BH rejects everything up to the last point under the line; its FDR is ${fmt((1 - S.pi1) * q, 3)} on average.` : S.rule === "bonf" ? `Bonferroni keeps P(any false) ≤ ${fmt(q, 2)}, at a heavy price in power.` : `Without correction about ${Math.round(0.05 * (M - m1))} nulls pass by chance.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- peeking: null random walks tested at every look ----------
  L.register("mtpeek", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 500, P = 60, S = { looks: 10, seed: 1 };
    const show = knobs(root, S, 0);
    wire(root, S, { resample: () => { S.seed++; } });
    const LOOKS = [1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70, 100];
    let key = "", D = null, curve = null;
    // A fixed bank of paths for the false-positive curve, computed once.
    function bank() {
      const r = rng(77), W = 3000, hits = LOOKS.map(() => 0);
      for (let w = 0; w < W; w++) {
        let s = 0; const zs = [];
        for (let n = 1; n <= N; n++) { s += gauss(r); zs.push(s / Math.sqrt(n)); }
        LOOKS.forEach((lk, j) => { for (let t = 1; t <= lk; t++) { const n = Math.round(N * t / lk); if (Math.abs(zs[n - 1]) > 1.96) { hits[j]++; break; } } });
      }
      return LOOKS.map((lk, j) => [lk, hits[j] / W]);
    }
    function compute() {
      const r = rng(500 + S.seed), ps = [];
      for (let w = 0; w < P; w++) { let s = 0; const zs = []; for (let n = 1; n <= N; n++) { s += gauss(r); zs.push(s / Math.sqrt(n)); } ps.push(zs); }
      return ps;
    }
    function draw() {
      if (!curve) curve = bank();
      const lk = Math.round(S.looks); root.querySelector('[data-out="looks"]').textContent = lk;
      if (`${S.seed}` !== key) { key = `${S.seed}`; D = compute(); }
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.7 });
      const A = boxIn(a, 0, N, -3.6, 3.6, 36, 30, 10, 34);
      axes(k, A, { xs: [0, 100, 200, 300, 400, 500], ys: [-1.96, 0, 1.96], fx: String, fy: v => fmt(v, 2), xl: "observations n", grid: true });
      const looksAt = []; for (let t = 1; t <= lk; t++) looksAt.push(Math.round(N * t / lk));
      let crossed = 0;
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      D.forEach(zs => {
        const hit = looksAt.find(n => Math.abs(zs[n - 1]) > 1.96);
        if (hit) crossed++;
        const end = hit || N, pts = []; for (let n = 1; n <= end; n += 2) pts.push([n, zs[n - 1]]); pts.push([end, zs[end - 1]]);
        path(k, A, pts, hit ? C.bad : alpha(C.muted, 0.45), hit ? 1.6 : 1);
        if (hit) dot(k, A.X(hit), A.Y(zs[hit - 1]), 3.5, C.bad, C.bad, 1);
      });
      k.strokeStyle = C.accent; k.lineWidth = 1.5; k.setLineDash([5, 4]);
      [1.96, -1.96].forEach(y => { k.beginPath(); k.moveTo(A.left, A.Y(y)); k.lineTo(A.left + A.width, A.Y(y)); k.stroke(); });
      k.setLineDash([]);
      if (lk <= 50) { k.fillStyle = alpha(C.ink, 0.5); looksAt.forEach(n => k.fillRect(A.X(n) - 0.75, A.top + A.height - 6, 1.5, 6)); }
      k.restore();
      label(k, "z = S_n/√n for 60 null experiments · red: stopped 'significant'", A.left, a.y + 14, { size: 11 });
      // Right: false-positive rate against number of looks.
      const Bx = boxIn(b, 0, 2, 0, 0.5, 44, 30, 10, 34), lx = v => Math.log10(v);
      const B2 = { ...Bx, X: v => Bx.X(lx(v)) };
      axes(k, Bx, { xs: [0, 1, 2], ys: [0, 0.05, 0.25, 0.5], fx: v => String(10 ** v), fy: v => fmt(v, 2), xl: "looks (log scale)", grid: true });
      path(k, B2, curve, C.accent, 2.2);
      curve.forEach(([x, y]) => dot(k, B2.X(x), Bx.Y(y), 2.5, C.accent, C.accent, 1));
      // Interpolate the current number of looks on the curve.
      let j = curve.findIndex(([x]) => x >= lk); if (j < 0) j = curve.length - 1;
      const [x1, y1] = curve[Math.max(0, j - 1)], [x2, y2] = curve[j], f = x2 === x1 ? 0 : (lx(lk) - lx(x1)) / (lx(x2) - lx(x1)), yy = y1 + f * (y2 - y1);
      dot(k, B2.X(lk), Bx.Y(yy), 5.5, C.bad, C.ink, 1.2);
      label(k, "false-positive rate", Bx.left, b.y + 14, { size: 11, color: C.accent });
      out.innerHTML = `${lk} look${lk > 1 ? "s" : ""} at a test with nominal level 5%: <b>${crossed}</b> of ${P} null experiments here stopped with p &lt; 0.05. `
        + `Over 3,000 simulated experiments the false-positive rate is <b>${fmt(yy * 100, 0)}%</b>. Nothing is going on in any of them.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
