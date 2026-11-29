// Scenes for the complex analysis chapters (math/complex/*): complex numbers, holomorphic functions, Cauchy,
// residues, conformal maps, analytic continuation, Riemann surfaces.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, buttons and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape } = L;

  // ---------- complex arithmetic on [re, im] pairs ----------
  const cm = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const cadd = ([a, b], [c, d]) => [a + c, b + d];
  const csub = ([a, b], [c, d]) => [a - c, b - d];
  const cabs = ([a, b]) => Math.hypot(a, b);
  const carg = ([a, b]) => Math.atan2(b, a);
  const cpow = (z, n) => { let w = [1, 0]; for (let i = 0; i < n; i++) w = cm(w, z); return w; };
  const cs = ([a, b], d = 2) => `${fmt(a, d)} ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), d)}i`;
  const deg = t => `${Math.round(t * 180 / Math.PI)}°`;
  // A square box of half-width `half` centred at the origin inside pane p.
  const sqIn = (p, half, pad = 12) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    return { s, half, cx, cy, X: x => cx + x * s, Y: y => cy - y * s, inv: (px, py) => [(px - cx) / s, (cy - py) / s], left: cx - half * s, top: cy - half * s, size: 2 * half * s };
  };
  const planeGrid = (k, B, step = 1) => {
    k.save(); k.beginPath(); k.rect(B.left, B.top, B.size, B.size); k.clip();
    for (let v = -Math.ceil(B.half); v <= Math.ceil(B.half); v += step) {
      k.strokeStyle = v === 0 ? alpha(C.muted, 0.8) : alpha(C.line, 0.55); k.lineWidth = 1;
      k.beginPath(); k.moveTo(B.X(v), B.top); k.lineTo(B.X(v), B.top + B.size); k.stroke();
      k.beginPath(); k.moveTo(B.left, B.Y(v)); k.lineTo(B.left + B.size, B.Y(v)); k.stroke();
    }
    k.restore();
  };
  const unitCircle = (k, B, r = 1, color = alpha(C.muted, 0.55), dash = [4, 4]) => { k.strokeStyle = color; k.lineWidth = 1.2; k.setLineDash(dash); k.beginPath(); k.arc(B.X(0), B.Y(0), r * B.s, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]); };
  const arc = (k, B, r, t0, t1, color) => { k.strokeStyle = color; k.lineWidth = 2; k.beginPath(); k.arc(B.X(0), B.Y(0), r, -t0, -t1, t1 > t0); k.stroke(); };

  // ---------- complex numbers · multiply by rotating and scaling ----------
  L.register("pm-cmult", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "product", z: [1.3, 0.55], w: [0.55, 1.0], n: 6 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; for (const key of ["z", "w"]) { if (key === "w" && S.mode !== "product") continue; if (Math.hypot(B.X(S[key][0]) - x, B.Y(S[key][1]) - y) < 22) return key; } return null; },
      move: (key, x, y) => { const [a, b] = B.inv(x, y); S[key] = [Math.max(-B.half, Math.min(B.half, a)), Math.max(-B.half, Math.min(B.half, b))]; },
    });
    function draw() {
      { const nl = root.querySelector("input[data-k=n]")?.closest("label"); if (nl) nl.style.display = S.mode === "product" ? "none" : ""; }
      const { k, W, H } = shape(cv, 0.5, 1);
      B = sqIn({ x: 0, y: 0, w: W < 600 ? W : W * 0.62, h: H }, 2.1);
      planeGrid(k, B); unitCircle(k, B);
      const z = S.z, w = S.w, o = [0, 0];
      const vec = (p, col, lw = 2.6) => L.arrow(k, B.X(0), B.Y(0), B.X(p[0]), B.Y(p[1]), col, lw);
      const pt = (p, col, t, big) => { dot(k, B.X(p[0]), B.Y(p[1]), big ? 8 : 5, col, C.panel, 2); label(k, t, B.X(p[0]) + 10, B.Y(p[1]) - 10, { size: 13, color: col, font: C.display }); };
      let msg = "";
      if (S.mode === "product") {
        const p = cm(z, w);
        arc(k, B, 26, 0, carg(z), alpha(C.accent, 0.8)); arc(k, B, 36, carg(z), carg(z) + carg(w), alpha(C.data, 0.8));
        vec(z, C.accent); vec(w, C.data); vec(p, C.ink, 3);
        pt(z, C.accent, "z", true); pt(w, C.data, "w", true); pt(p, C.ink, "zw");
        msg = `z = ${cs(z)}: length ${fmt(cabs(z), 2)}, angle ${deg(carg(z))} · w = ${cs(w)}: length ${fmt(cabs(w), 2)}, angle ${deg(carg(w))}` +
          `<br>zw = <b>${cs(p)}</b>: length ${fmt(cabs(z), 2)} × ${fmt(cabs(w), 2)} = <b>${fmt(cabs(p), 2)}</b>, angle ${deg(carg(z))} + ${deg(carg(w))} = <b>${deg(carg(z) + carg(w))}</b>` + (Math.abs(carg(z) + carg(w)) > Math.PI ? ` (that is ${deg(carg(p))})` : "");
        void o;
      } else if (S.mode === "powers") {
        let q = [1, 0]; const pts = [q];
        for (let i = 1; i <= S.n; i++) { q = cm(q, z); pts.push(q); }
        k.strokeStyle = alpha(C.accent, 0.5); k.lineWidth = 1.5; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.stroke();
        pts.forEach((p, i) => { if (Math.abs(p[0]) < 2.4 && Math.abs(p[1]) < 2.4) { dot(k, B.X(p[0]), B.Y(p[1]), i === 1 ? 8 : 5, i === 1 ? C.accent : alpha(C.accent, 0.55), C.panel, 1.5); if (i > 1) label(k, `z${sup(i)}`, B.X(p[0]) + 8, B.Y(p[1]) - 8, { size: 11, color: C.muted }); } });
        label(k, "z", B.X(z[0]) + 10, B.Y(z[1]) - 10, { size: 13, color: C.accent, font: C.display });
        const r = cabs(z);
        msg = `zⁿ = rⁿ e^{inθ}: each step turns by ${deg(carg(z))} and scales by r = ${fmt(r, 3)}. ` + (Math.abs(r - 1) < 0.03 ? `<b>On the unit circle</b> the powers just go round.` : r < 1 ? `r < 1, so the powers spiral in to 0.` : `r > 1, so they spiral out.`) + ` zⁿ for n = ${S.n}: ${cs(pts[S.n])}.`;
      } else {
        // n-th roots of z
        const r = cabs(z), t = carg(z), n = Math.max(2, S.n), rr = r ** (1 / n);
        unitCircle(k, B, rr, alpha(C.data, 0.6), [3, 3]);
        const roots = [...Array(n)].map((_, j) => [rr * Math.cos((t + 2 * Math.PI * j) / n), rr * Math.sin((t + 2 * Math.PI * j) / n)]);
        k.strokeStyle = alpha(C.data, 0.7); k.lineWidth = 1.5; k.beginPath(); roots.forEach((p, i) => i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.closePath(); k.stroke();
        roots.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 6, C.data, C.panel, 2));
        vec(z, C.accent); pt(z, C.accent, "z", true);
        msg = `The ${n} solutions of wⁿ = z: modulus ${fmt(r, 2)}^{1/${n}} = ${fmt(rr, 3)}, angles (${deg(t)} + 360°·j)/${n}, a regular ${n}-gon. Drag z to (1, 0) for the roots of unity.`;
      }
      if (W >= 600) {
        const lx = W * 0.64 + 10; let ly = 34;
        const lines = S.mode === "product" ? ["drag z and w", "lengths multiply", "angles add", "", "|zw| = |z| |w|", "arg zw = arg z + arg w"] : S.mode === "powers" ? ["drag z", "powers of z spiral", "|z| = 1: they circle", "", "zⁿ: length rⁿ, angle nθ"] : ["drag z", "n roots, evenly spaced", "on a circle of radius |z|^{1/n}"];
        lines.forEach(t => { label(k, t, lx, ly, { size: 13, color: C.ink }); ly += 21; });
      }
      out.innerHTML = msg;
    }
    const sup = k => String(k).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
    return { el: root, tick() { draw(); } };
  });

  // ---------- complex numbers · the winding-number proof of the fundamental theorem of algebra ----------
  // Left: the z-plane, the circle |z| = r and the roots. Right: the image p(r e^{it}); its winding number round 0
  // equals the number of roots inside the circle.
  const POLYS = {
    cubic: { name: "z³ + z + 1", roots: null, coef: [1, 1, 0, 1] },         // constant first
    quartic: { name: "z⁴ − 2z + 1.5", roots: null, coef: [1.5, -2, 0, 0, 1] },
    double: { name: "(z − 1)²(z + 0.8i)", roots: [[1, 0], [1, 0], [0, -0.8]] },
    five: { name: "z⁵ − 1", roots: null, coef: [-1, 0, 0, 0, 0, 1] },
  };
  // Roots of a polynomial (coefficients constant first) by Durand–Kerner.
  function rootsOf(coef) {
    const n = coef.length - 1, lead = coef[n], a = coef.map(c => [c / lead, 0]);
    let z = [...Array(n)].map((_, j) => cpow([0.4, 0.9], j));
    for (let it = 0; it < 500; it++) {
      z = z.map((zi, i) => {
        let num = [1, 0]; for (let j = n; j >= 0; j--) num = j === n ? [1, 0] : cadd(cm(num, zi), a[j]);
        let den = [1, 0]; z.forEach((zj, j) => { if (j !== i) den = cm(den, csub(zi, zj)); });
        const d2 = den[0] ** 2 + den[1] ** 2 || 1e-30;
        return csub(zi, [(num[0] * den[0] + num[1] * den[1]) / d2, (num[1] * den[0] - num[0] * den[1]) / d2]);
      });
    }
    return z;
  }
  for (const P of Object.values(POLYS)) if (!P.roots) P.roots = rootsOf(P.coef);
  const evalRoots = (roots, z) => roots.reduce((w, r) => cm(w, csub(z, r)), [1, 0]);
  L.register("pm-winding", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: "cubic", r: 0.5, t: 0, play: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, { play: () => { S.play = 1 - S.play; } }, () => show());
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.45, wide: 0.5, narrow: 1.7 });
      const P = POLYS[S.p], n = P.roots.length;
      const A = sqIn(a, 2.2), N = 360;
      planeGrid(k, A);
      k.strokeStyle = C.accent; k.lineWidth = 2.2; k.beginPath(); k.arc(A.X(0), A.Y(0), S.r * A.s, 0, 2 * Math.PI); k.stroke();
      let inside = 0;
      P.roots.forEach(z => { const ins = cabs(z) < S.r; if (ins) inside++; dot(k, A.X(z[0]), A.Y(z[1]), 6, ins ? C.good : C.panel, ins ? C.good : C.ink, 2); });
      const zt = [S.r * Math.cos(S.t), S.r * Math.sin(S.t)];
      dot(k, A.X(zt[0]), A.Y(zt[1]), 5, C.accent);
      label(k, "z-plane", a.x + 4, a.y + 14, { size: 12, color: C.ink });
      // image curve, scaled to fit
      const img = [...Array(N + 1)].map((_, i) => evalRoots(P.roots, [S.r * Math.cos(2 * Math.PI * i / N), S.r * Math.sin(2 * Math.PI * i / N)]));
      const M = Math.max(0.5, ...img.map(cabs)) * 1.1;
      const Bq = sqIn(b, M);
      planeGrid(k, Bq, M > 6 ? Math.ceil(M / 4) : M > 2.5 ? 1 : 0.5);
      k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath(); img.forEach((p, i) => i ? k.lineTo(Bq.X(p[0]), Bq.Y(p[1])) : k.moveTo(Bq.X(p[0]), Bq.Y(p[1]))); k.stroke();
      const pt = evalRoots(P.roots, zt);
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.2; k.beginPath(); k.moveTo(Bq.X(0), Bq.Y(0)); k.lineTo(Bq.X(pt[0]), Bq.Y(pt[1])); k.stroke();
      dot(k, Bq.X(pt[0]), Bq.Y(pt[1]), 5, C.data); dot(k, Bq.X(0), Bq.Y(0), 5, C.bad, C.panel, 1.5);
      label(k, `image p(z), z on the circle`, b.x + 4, b.y + 14, { size: 12, color: C.ink });
      // winding number by summing angle changes
      let wind = 0; for (let i = 1; i <= N; i++) { let d = carg(img[i]) - carg(img[i - 1]); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; wind += d; }
      const W = Math.round(wind / (2 * Math.PI)), minAbs = Math.min(...img.map(cabs));
      out.innerHTML = `p(z) = ${P.name}, degree ${n}. Circle radius r = <b>${fmt(S.r, 2)}</b>: the image winds round 0 <b>${W}</b> time${W === 1 ? "" : "s"}, and <b>${inside}</b> root${inside === 1 ? " is" : "s are"} inside (counted with multiplicity).` +
        `<br>` + (minAbs < 0.03 * M ? `The image is passing through 0: a root is on the circle, so the winding number is jumping.` : S.r < 0.2 ? `Small r: p(z) ≈ p(0) ≠ 0, a tiny loop that misses 0.` : S.r > 1.8 ? `Large r: p(z) ≈ zⁿ, which winds ${n} times. The count must change between, and it can only change by passing through 0.` : `Grow r and watch the count go from 0 to ${n}.`);
    }
    return { el: root, tick(dt) { if (S.play && !L.reduced()) S.t = (S.t + dt / 900) % (2 * Math.PI); draw(); } };
  });
})();
