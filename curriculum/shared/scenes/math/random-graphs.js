// Scene for the random-graphs tour (math/probability/random-graphs): the giant component of G(n, c/n) growing
// as edges are added, the generating-function iteration for extinction, and bond percolation on a square grid.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const N = 260, G = 40;
  const zeta = c => { if (c <= 1) return 0; let z = 1; for (let i = 0; i < 400; i++) z = 1 - Math.exp(-c * z); return z; };
  function uf(n) {
    const p = new Int32Array(n).map((_, i) => i), sz = new Int32Array(n).fill(1);
    const find = x => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };
    return { find, union(a, b) { a = find(a); b = find(b); if (a === b) return; if (sz[a] < sz[b]) [a, b] = [b, a]; p[b] = a; sz[a] += sz[b]; }, size: x => sz[find(x)] };
  }

  L.register("rgplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "giant", u: 0.5 };
    let seed = 4, P = [], E = [], curveG = [], H, V, cross = null;
    function fresh() {
      const g = rng(seed++ * 4099 + 7);
      P = Array.from({ length: N }, () => { const r = Math.sqrt(g()), t = 2 * Math.PI * g(); return [r * Math.cos(t), r * Math.sin(t)]; });
      E = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const u = g() * N; if (u < 3.2) E.push([u, i, j]); }
      E.sort((x, y) => x[0] - y[0]);
      // Largest component fraction as edges with label < c are added in order.
      curveG = []; const U = uf(N); let big = 1, e = 0;
      for (let c = 0; c <= 3.0001; c += 0.025) { while (e < E.length && E[e][0] < c) { U.union(E[e][1], E[e][2]); big = Math.max(big, U.size(E[e][1])); e++; } curveG.push([c, big / N]); }
      H = new Float32Array(G * (G - 1)); V = new Float32Array((G - 1) * G); for (let i = 0; i < H.length; i++) H[i] = g(); for (let i = 0; i < V.length; i++) V[i] = g();
      cross = null;
    }
    fresh();
    function clusters(p, h = H, v = V) {
      const U = uf(G * G);
      for (let r = 0; r < G; r++) for (let c = 0; c < G - 1; c++) if (h[r * (G - 1) + c] < p) U.union(r * G + c, r * G + c + 1);
      for (let r = 0; r < G - 1; r++) for (let c = 0; c < G; c++) if (v[r * G + c] < p) U.union(r * G + c, (r + 1) * G + c);
      const left = new Set(); for (let r = 0; r < G; r++) left.add(U.find(r * G));
      let crosses = false; const span = new Set(); for (let r = 0; r < G; r++) { const x = U.find(r * G + G - 1); if (left.has(x)) { crosses = true; span.add(x); } }
      return { U, crosses, span };
    }
    function crossCurve() {
      if (cross) return cross;
      const g = rng(seed * 17 + 1), h = new Float32Array(H.length), v = new Float32Array(V.length), T = 60, ps = [];
      for (let i = 0; i <= 24; i++) ps.push(0.38 + 0.24 * i / 24);
      const hits = ps.map(() => 0);
      for (let t = 0; t < T; t++) { for (let i = 0; i < h.length; i++) h[i] = g(); for (let i = 0; i < v.length; i++) v[i] = g(); ps.forEach((p, i) => { if (clusters(p, h, v).crosses) hits[i]++; }); }
      return (cross = ps.map((p, i) => [p, hits[i] / T]));
    }
    knobs(root, S, 2);
    wire(root, S, { fresh });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.6 });
      if (S.mode === "giant") {
        const c = 3 * S.u; if (ou) ou.textContent = `c = ${fmt(c, 2)}`;
        const U = uf(N); let m = 0; while (m < E.length && E[m][0] < c) { U.union(E[m][1], E[m][2]); m++; }
        let best = 0, bs = 0; for (let i = 0; i < N; i++) { const s = U.size(i); if (s > bs) { bs = s; best = U.find(i); } }
        const R = Math.min(a.w, a.h - 30) / 2 - 8, cx = a.x + a.w / 2, cy = a.y + 20 + (a.h - 20) / 2, X = q => cx + R * q[0], Y = q => cy + R * q[1];
        for (let e = 0; e < m; e++) { const [, i, j] = E[e], inG = U.find(i) === best; k.strokeStyle = inG ? alpha(C.accent, 0.55) : alpha(C.data, 0.55); k.lineWidth = inG ? 1 : 1.3; k.beginPath(); k.moveTo(X(P[i]), Y(P[i])); k.lineTo(X(P[j]), Y(P[j])); k.stroke(); }
        for (let i = 0; i < N; i++) { const inG = U.find(i) === best && bs > 1; L.dot(k, X(P[i]), Y(P[i]), inG ? 3.2 : 2.6, inG ? C.accent : alpha(C.muted, 0.8), inG ? C.accent : alpha(C.muted, 0.8), 1); }
        label(k, `${N} vertices, ${m} edges · largest component in orange`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 3, 0, 1, 34, 18, 12, 38);
        axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "average degree c", grid: true });
        curve(k, B, zeta, 0, 3, C.ink, 2, { dash: [5, 4], n: 200 });
        path(k, B, curveG, C.accent, 2.4);
        L.dot(k, B.X(c), B.Y(bs / N), 6, C.accent, C.panel, 2);
        label(k, "largest component / n: this graph (orange), ζ(c) for n → ∞ (dashed)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `At average degree c = ${fmt(c, 2)} the largest component has <b>${bs}</b> of ${N} vertices (${fmt(100 * bs / N, 1)}%); the limit n → ∞ predicts ζ(c) = <b>${fmt(100 * zeta(c), 1)}%</b>, the survival probability of a Poisson(c) branching process. `
          + (c < 1 ? `Below c = 1 every component is small, of order log n.` : `Above c = 1 one giant component takes over; the others stay small trees.`) + ` With only ${N} vertices the transition is blurred; it sharpens as n grows.`;
      } else if (S.mode === "branch") {
        const c = 0.5 + 2.5 * S.u, Gf = s => Math.exp(c * (s - 1)), q = 1 - zeta(c); if (ou) ou.textContent = `c = ${fmt(c, 2)}`;
        const A = boxIn(a, 0, 1, 0, 1, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "s", grid: true });
        curve(k, A, s => s, 0, 1, alpha(C.ink, 0.6), 1.4);
        curve(k, A, Gf, 0, 1, C.data, 2.6);
        let s = 0; const cob = [[0, 0]];
        for (let i = 0; i < 40; i++) { const t = Gf(s); cob.push([s, t]); cob.push([t, t]); s = t; }
        path(k, A, cob, alpha(C.accent, 0.85), 1.3);
        L.dot(k, A.X(q), A.Y(q), 6, C.accent, C.panel, 2);
        label(k, `G(s) = e^(c(s − 1)) (blue), the diagonal, and q_(k+1) = G(q_k) from 0`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0.5, 3, 0, 1, 34, 18, 12, 38);
        axes(k, B, { xs: [0.5, 1, 2, 3], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "mean offspring c", grid: true });
        curve(k, B, x => 1 - zeta(x), 0.5, 3, C.data, 2.4, { n: 200 });
        curve(k, B, zeta, 0.5, 3, C.accent, 2.4, { n: 200 });
        L.dot(k, B.X(c), B.Y(zeta(c)), 6, C.accent, C.panel, 2);
        label(k, "extinction q (blue) · survival ζ = 1 − q (orange)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `q<sub>k</sub> = P(extinct by generation k) obeys q<sub>k+1</sub> = G(q<sub>k</sub>), climbing the cobweb from 0 to the first crossing of the diagonal: q = <b>${fmt(q, 4)}</b>. `
          + (c <= 1 ? `With mean c ≤ 1 the convex curve G stays above the diagonal until s = 1, so extinction is certain.` : `With mean c > 1 the slope G′(1) = c exceeds 1, so G dips below the diagonal and there is a root below 1. The survival probability ζ = ${fmt(1 - q, 4)} is the giant component's share of G(n, c/n).`);
      } else {
        const p = 0.3 + 0.4 * S.u, Cl = clusters(p); if (ou) ou.textContent = `p = ${fmt(p, 3)}`;
        const side = Math.min(a.w, a.h - 24) - 8, cell = side / (G - 1), x0 = a.x + (a.w - side) / 2, y0 = a.y + 22;
        const sizes = new Map(); for (let i = 0; i < G * G; i++) { const r = Cl.U.find(i); sizes.set(r, (sizes.get(r) || 0) + 1); }
        let big = -1, bs = 0; sizes.forEach((s, r) => { if (s > bs) { bs = s; big = r; } });
        const colOf = i => { const r = Cl.U.find(i); return Cl.span.has(r) ? C.accent : r === big ? alpha(C.data, 0.9) : alpha(C.muted, 0.7); };
        k.lineWidth = Math.max(1, cell * 0.28); k.lineCap = "round";
        for (let r = 0; r < G; r++) for (let c = 0; c < G - 1; c++) if (H[r * (G - 1) + c] < p) { k.strokeStyle = colOf(r * G + c); k.beginPath(); k.moveTo(x0 + c * cell, y0 + r * cell); k.lineTo(x0 + (c + 1) * cell, y0 + r * cell); k.stroke(); }
        for (let r = 0; r < G - 1; r++) for (let c = 0; c < G; c++) if (V[r * G + c] < p) { k.strokeStyle = colOf(r * G + c); k.beginPath(); k.moveTo(x0 + c * cell, y0 + r * cell); k.lineTo(x0 + c * cell, y0 + (r + 1) * cell); k.stroke(); }
        k.lineCap = "butt";
        label(k, `${G} × ${G} grid, each bond open with probability p · orange: clusters crossing left to right`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
        const cc = crossCurve();
        const B = boxIn(b, 0.38, 0.62, 0, 1, 34, 18, 12, 38);
        axes(k, B, { xs: [0.4, 0.5, 0.6], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "p", grid: true });
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(0.5), B.top); k.lineTo(B.X(0.5), B.top + B.height); k.stroke(); k.setLineDash([]);
        path(k, B, cc, C.accent, 2.4);
        if (p >= 0.38 && p <= 0.62) L.dot(k, B.X(p), B.Y(Cl.crosses ? 1 : 0), 6, Cl.crosses ? C.accent : C.panel, C.accent, 2);
        label(k, `P(left–right crossing), ${G} × ${G}, 60 samples · dot: this grid`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Each bond carries a fixed random number and is open when it is below p = ${fmt(p, 3)}, so raising p only opens bonds. This grid ${Cl.crosses ? "<b>has</b>" : "has <b>no</b>"} open left–right crossing; its largest cluster has ${bs} of ${G * G} sites. `
          + `On the infinite lattice an infinite cluster exists exactly when p > p<sub>c</sub> = ½ (Kesten 1980); on a finite grid the crossing probability rises steeply through ½, more steeply the larger the grid.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
