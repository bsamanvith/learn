// Scene for the axioms of probability (math/probability/axioms): probability as area in the unit square.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng } = L;

  // ---------- two events in the unit square; P is area; darts estimate it ----------
  L.register("areaprob", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ax: 0.38, ay: 0.55, ra: 0.27, bx: 0.62, by: 0.45, rb: 0.24, darts: [], dirty: true, P: null };
    const PRESETS = {
      overlap: { ax: 0.38, ay: 0.55, ra: 0.27, bx: 0.62, by: 0.45, rb: 0.24 },
      disjoint: { ax: 0.27, ay: 0.5, ra: 0.22, bx: 0.73, by: 0.5, rb: 0.22 },
      nested: { ax: 0.5, ay: 0.5, ra: 0.18, bx: 0.52, by: 0.48, rb: 0.4 },
      forecast: { ax: 0.5, ay: 0.5, ra: 0.437, bx: 0.5, by: 0.5, rb: 0.437 },
    };
    const show = knobs(root, S, 2);
    const r = rng(7);
    const changed = () => { S.dirty = true; S.darts = []; };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", changed));
    wire(root, S, {
      darts: () => { for (let i = 0; i < 400; i++) S.darts.push([r(), r()]); if (S.darts.length > 6000) S.darts = S.darts.slice(-6000); },
      clear: () => { S.darts = []; },
    });
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => { Object.assign(S, PRESETS[b.dataset.preset]); show(); changed(); }));

    const inA = (x, y) => (x - S.ax) ** 2 + (y - S.ay) ** 2 < S.ra ** 2;
    const inB = (x, y) => (x - S.bx) ** 2 + (y - S.by) ** 2 < S.rb ** 2;
    // Exact enough: a 240 × 240 midpoint grid, recomputed only when something moves.
    function areas() {
      const N = 240; let a = 0, b = 0, ab = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = (i + 0.5) / N, y = (j + 0.5) / N, ia = inA(x, y), ib = inB(x, y);
        a += ia; b += ib; ab += ia && ib;
      }
      const n = N * N; return { a: a / n, b: b / n, ab: ab / n, u: (a + b - ab) / n };
    }

    let sq = null;
    L.drag(cv, {
      hit: (x, y) => {
        if (!sq) return null;
        const u = (x - sq.x) / sq.s, v = 1 - (y - sq.y) / sq.s;
        const dA = Math.hypot(u - S.ax, v - S.ay), dB = Math.hypot(u - S.bx, v - S.by);
        if (Math.min(dA, dB) > Math.max(S.ra, S.rb) + 0.03) return null;
        return dA / S.ra <= dB / S.rb ? "a" : "b";
      },
      move: (which, x, y) => {
        const u = Math.max(0, Math.min(1, (x - sq.x) / sq.s)), v = Math.max(0, Math.min(1, 1 - (y - sq.y) / sq.s));
        if (which === "a") { S.ax = u; S.ay = v; } else { S.bx = u; S.by = v; }
        changed();
      },
    });

    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.3 });
      if (S.dirty) { S.P = areas(); S.dirty = false; }
      const P = S.P;

      // Left: the sample space as a unit square.
      const side = Math.min(a.w, a.h) - 30;
      sq = { x: a.x + (a.w - side) / 2, y: a.y + 8, s: side };
      const X = u => sq.x + u * side, Y = v => sq.y + (1 - v) * side;
      k.fillStyle = alpha(C.line, 0.18); k.fillRect(sq.x, sq.y, side, side);
      k.strokeStyle = C.muted; k.lineWidth = 1.5; k.strokeRect(sq.x, sq.y, side, side);
      k.save(); k.beginPath(); k.rect(sq.x, sq.y, side, side); k.clip();
      for (const [cx, cy, rr, col] of [[S.ax, S.ay, S.ra, C.data], [S.bx, S.by, S.rb, C.accent]]) {
        k.beginPath(); k.arc(X(cx), Y(cy), rr * side, 0, 2 * Math.PI);
        k.fillStyle = alpha(col, 0.28); k.fill(); k.strokeStyle = col; k.lineWidth = 2; k.stroke();
      }
      // The overlap, darker: clip to A, fill B.
      k.beginPath(); k.arc(X(S.ax), Y(S.ay), S.ra * side, 0, 2 * Math.PI); k.clip();
      k.beginPath(); k.arc(X(S.bx), Y(S.by), S.rb * side, 0, 2 * Math.PI); k.fillStyle = alpha(C.class1 || C.ink, 0.45); k.fill();
      k.restore();
      for (const [x, y] of S.darts) {
        const hit = inA(x, y) || inB(x, y);
        k.fillStyle = hit ? C.ink : alpha(C.muted, 0.6); k.fillRect(X(x) - 1, Y(y) - 1, 2, 2);
      }
      label(k, "A", X(S.ax), Y(S.ay) + 4, { align: "center", color: C.data, size: 14 });
      label(k, "B", X(S.bx), Y(S.by) + 4, { align: "center", color: C.accent, size: 14 });
      label(k, "Ω, area 1 (drag A and B)", sq.x, sq.y + side + 16, { size: 11 });

      // Right: bars. P(A) + P(B) overshoots P(A ∪ B) by exactly the overlap.
      const bx = b.x + 8, bw = b.w - 16, rows = [
        ["P(A)", [[P.a, C.data]]],
        ["P(B)", [[P.b, C.accent]]],
        ["P(A) + P(B)", [[P.a, C.data], [P.b, C.accent]]],
        ["P(A ∪ B)", [[P.u, C.ink]]],
        ["P(A ∩ B)", [[P.ab, C.class1 || C.ink]]],
      ];
      const scale = bw / 2, rh = Math.min(42, (b.h - 50) / rows.length);
      rows.forEach(([name, segs], i) => {
        const y = b.y + 18 + i * rh;
        label(k, name, bx, y, { size: 12, color: C.ink });
        let x = bx;
        for (const [v, col] of segs) { k.fillStyle = alpha(col, 0.75); k.fillRect(x, y + 5, v * scale, rh * 0.38); x += v * scale; }
        const tot = segs.reduce((s, [v]) => s + v, 0);
        label(k, fmt(tot, 3), x + 6, y + 5 + rh * 0.3, { size: 11 });
      });
      const oneX = bx + scale, top = b.y + 22, bot = b.y + 18 + rows.length * rh;
      k.strokeStyle = C.bad; k.setLineDash([4, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(oneX, top); k.lineTo(oneX, bot); k.stroke(); k.setLineDash([]);
      label(k, "1", oneX, bot + 14, { align: "center", color: C.bad, size: 11 });

      const hits = S.darts.filter(([x, y]) => inA(x, y) || inB(x, y)).length;
      out.innerHTML = `P(A) + P(B) − P(A ∩ B) = ${fmt(P.a, 3)} + ${fmt(P.b, 3)} − ${fmt(P.ab, 3)} = <b>${fmt(P.a + P.b - P.ab, 3)}</b> = P(A ∪ B)`
        + ` · Bonferroni: P(A ∩ B) ≥ P(A) + P(B) − 1 = ${fmt(P.a + P.b - 1, 3)}`
        + (S.darts.length ? ` · darts: ${hits} of ${S.darts.length} landed in A ∪ B, frequency <b>${fmt(hits / S.darts.length, 3)}</b>` : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
