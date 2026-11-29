// Scene for the mutual-information tour (math/information/mutual-information): a 5×5 joint table
// mixed towards independence, with the information diagram H(X), H(Y), H(X, Y), I(X; Y).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire } = L;
  const H = a => -a.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);
  const N = 5;

  // Deterministic patterns: y = f(x) with x uniform on 0..4.
  const PATTERNS = {
    copy: x => x,                      // Y = X
    shuffle: x => [3, 0, 4, 1, 2][x],  // a relabelling of X: same information, different correlation
    fold: x => Math.abs(x - 2),        // Y = |X − 2|: uncorrelated with X, still informative
    coarse: x => (x < 2 ? 0 : x < 4 ? 2 : 4), // a lossy function of X
  };
  const NAMES = { copy: "Y = X", shuffle: "Y = a shuffle of X", fold: "Y = |X − 2|", coarse: "Y = X rounded into 3 bins" };

  L.register("mitable", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pat: "fold", t: 0 };
    knobs(root, S, 2);
    wire(root, S, {});
    function joint() {
      const f = PATTERNS[S.pat], P = Array.from({ length: N }, () => new Array(N).fill(0));
      for (let x = 0; x < N; x++) P[x][f(x)] += 1 / N;
      const px = P.map(r => r.reduce((s, v) => s + v, 0)), py = [...Array(N)].map((_, j) => P.reduce((s, r) => s + r[j], 0));
      // Mix towards the product of the marginals: marginals stay fixed, dependence fades.
      return { P: P.map((r, i) => r.map((v, j) => (1 - S.t) * v + S.t * px[i] * py[j])), px, py };
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.45, wide: 0.44, narrow: 1.4 });
      const { P, px, py } = joint();
      const flat = P.flat(), Hx = H(px), Hy = H(py), Hxy = H(flat), I = Hx + Hy - Hxy;
      let ex = 0, ey = 0, exy = 0, exx = 0, eyy = 0;
      P.forEach((r, i) => r.forEach((v, j) => { ex += v * i; ey += v * j; exy += v * i * j; exx += v * i * i; eyy += v * j * j; }));
      const vx = exx - ex * ex, vy = eyy - ey * ey, corr = vy > 1e-12 ? (exy - ex * ey) / Math.sqrt(vx * vy) : 0;
      // Left: the joint table as a heat map.
      const cell = Math.min((a.w - 50) / N, (a.h - 50) / N), x0 = a.x + (a.w - cell * N) / 2 + 10, y0 = a.y + 12;
      const mx = Math.max(...flat);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const v = P[i][j], X = x0 + i * cell, Y = y0 + (N - 1 - j) * cell;
        k.fillStyle = alpha(C.accent, 0.08 + 0.85 * v / mx); k.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
        if (cell > 34 && v > 0.004) label(k, fmt(v, 2), X + cell / 2, Y + cell / 2, { align: "center", base: "middle", size: 10, color: C.ink });
      }
      for (let i = 0; i < N; i++) {
        label(k, String(i), x0 + i * cell + cell / 2, y0 + N * cell + 14, { align: "center", size: 11, color: C.muted });
        label(k, String(i), x0 - 8, y0 + (N - 1 - i) * cell + cell / 2, { align: "right", base: "middle", size: 11, color: C.muted });
      }
      label(k, "x", x0 + N * cell, y0 + N * cell + 14, { align: "left", size: 11, color: C.muted });
      label(k, "y", x0 - 22, y0 + 4, { base: "top", size: 11, color: C.muted });
      // Right: the information diagram as three bars on a common bit scale.
      const maxb = Math.log2(N) * 2, left = b.x + 112, W = b.w - 136, sc = W / maxb, h = Math.min(26, (b.h - 44) / 7.8);
      const rows = [
        { y: b.y + 20, from: 0, to: Hxy, col: C.muted, txt: `H(X, Y) = ${fmt(Hxy, 3)}` },
        { y: b.y + 20 + 2.2 * h, from: 0, to: Hx, col: C.data, txt: `H(X) = ${fmt(Hx, 3)}` },
        { y: b.y + 20 + 4.4 * h, from: Hxy - Hy, to: Hxy, col: C.class1 || C.data, txt: `H(Y) = ${fmt(Hy, 3)}` },
      ];
      for (const r of rows) {
        k.fillStyle = alpha(r.col, 0.55); k.fillRect(left + r.from * sc, r.y, Math.max(1, (r.to - r.from) * sc), h);
        label(k, r.txt, left - 6, r.y + h / 2, { align: "right", base: "middle", size: 11, color: C.ink });
      }
      // The overlap of H(X) and H(Y) is I(X; Y).
      const iy = rows[2].y + 2.2 * h;
      if (I > 1e-6) { k.fillStyle = alpha(C.accent, 0.85); k.fillRect(left + (Hxy - Hy) * sc, iy, I * sc, h); }
      label(k, `I(X; Y) = ${fmt(I, 3)}`, left - 6, iy + h / 2, { align: "right", base: "middle", size: 11, color: C.accent });
      k.strokeStyle = alpha(C.ink, 0.4); k.setLineDash([3, 3]);
      for (const v of [Hxy - Hy, Hx]) { k.beginPath(); k.moveTo(left + v * sc, rows[1].y); k.lineTo(left + v * sc, iy + h); k.stroke(); }
      k.setLineDash([]);
      for (let v = 0; v <= maxb + 1e-9; v += 1) label(k, String(v), left + v * sc, iy + h + 14, { align: "center", size: 10, color: C.muted });
      label(k, "bits", left - 6, iy + h + 14, { align: "right", size: 10, color: C.muted });
      out.innerHTML = `${NAMES[S.pat]}, mixed ${fmt(100 * S.t, 0)}% towards independence · I(X; Y) = <b>${fmt(I, 3)}</b> bits · correlation <b>${fmt(corr, 3)}</b>. `
        + (S.pat === "fold" && S.t < 0.99 ? "The correlation is zero, but knowing X pins down Y." : S.pat === "shuffle" ? "A relabelling keeps every bit of information but scrambles the correlation." : S.pat === "coarse" ? "A lossy function of X keeps only H(Y) of X's bits." : "")
        + (S.t > 0.99 ? " At full mixing the table is the product of its marginals and I = 0." : "");
    }
    root.querySelectorAll("[data-opt] button").forEach(bt => bt.addEventListener("click", draw));
    return { el: root, tick() { draw(); } };
  });
})();
