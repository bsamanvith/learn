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

  // ---------- holomorphic functions: the maps the next two scenes use ----------
  const cexp = ([a, b]) => { const r = Math.exp(a); return [r * Math.cos(b), r * Math.sin(b)]; };
  const cdiv = ([a, b], [c, d]) => { const n = c * c + d * d; return [(a * c + b * d) / n, (b * c - a * d) / n]; };
  const csin = ([a, b]) => [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)];
  const MAPS = {
    sq: { f: z => cm(z, z), name: "z²", holo: true, region: [-1.6, 1.6, -1.6, 1.6], z0: [0.8, 0.5] },
    exp: { f: cexp, name: "eᶻ", holo: true, region: [-1.5, 1, -Math.PI, Math.PI], z0: [0.2, 0.6] },
    inv: { f: z => cdiv([1, 0], z), name: "1/z", holo: true, region: [0.25, 2, -1.6, 1.6], z0: [0.9, 0.5] },
    sin: { f: csin, name: "sin z", holo: true, region: [-1.57, 1.57, -1, 1], z0: [0.6, 0.4] },
    mob: { f: z => cdiv(csub(z, [0, 1]), cadd(z, [0, 1])), name: "(z − i)/(z + i)", holo: true, region: [-2.5, 2.5, 0.02, 3], z0: [0.5, 0.8] },
    conj: { f: ([a, b]) => [a, -b], name: "z̄ (conjugate)", holo: false, region: [-1.6, 1.6, -1.6, 1.6], z0: [0.7, 0.5] },
    str: { f: ([a, b]) => [a + 0.4 * b * b, 2 * b], name: "x + 0.4y² + 2iy", holo: false, region: [-1.6, 1.6, -1.6, 1.6], z0: [0.6, 0.5] },
  };
  // Jacobian [[u_x, u_y], [v_x, v_y]] by central differences.
  const jac = (f, [x, y], h = 1e-5) => { const a = f([x + h, y]), b = f([x - h, y]), c = f([x, y + h]), d = f([x, y - h]); return [[(a[0] - b[0]) / (2 * h), (c[0] - d[0]) / (2 * h)], [(a[1] - b[1]) / (2 * h), (c[1] - d[1]) / (2 * h)]]; };

  // ---------- holomorphic functions · what f does to a tiny square ----------
  // Left: the z-plane with a small grid square at z₀ (drag it). Right: its image, magnified so it has the same size.
  // A holomorphic f turns and scales the square (Cauchy–Riemann); a non-holomorphic one shears it.
  L.register("pm-localmap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "sq", z: [...MAPS.sq.z0], h: 0.3 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, key => { if (key === "f") S.z = [...MAPS[S.f].z0]; show(); });
    let B = null;
    L.drag(cv, {
      hit: (x, y) => B && Math.hypot(B.X(S.z[0]) - x, B.Y(S.z[1]) - y) < 26 ? "z" : null,
      move: (_, x, y) => { const [a, b] = B.inv(x, y); S.z = [Math.max(-1.9, Math.min(1.9, a)), Math.max(-1.9, Math.min(1.9, b))]; },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.48, narrow: 1.9 });
      const M = MAPS[S.f], f = M.f, z0 = S.z, h = S.h, w0 = f(z0);
      B = sqIn(a, 2); planeGrid(k, B);
      // the small grid square: lines x = const (orange) and y = const (blue)
      const lines = []; const n = 4;
      for (let i = 0; i <= n; i++) {
        const t = -h / 2 + h * i / n;
        lines.push({ col: C.accent, pts: [...Array(21)].map((_, j) => [z0[0] + t, z0[1] - h / 2 + h * j / 20]) });
        lines.push({ col: C.data, pts: [...Array(21)].map((_, j) => [z0[0] - h / 2 + h * j / 20, z0[1] + t]) });
      }
      const circ = [...Array(61)].map((_, j) => [z0[0] + 0.5 * h * Math.cos(2 * Math.PI * j / 60), z0[1] + 0.5 * h * Math.sin(2 * Math.PI * j / 60)]);
      const stroke = (Bx, pts, col, lw, dash) => { k.strokeStyle = col; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); pts.forEach(([x, y], i) => i ? k.lineTo(Bx.X(x), Bx.Y(y)) : k.moveTo(Bx.X(x), Bx.Y(y))); k.stroke(); k.setLineDash([]); };
      lines.forEach(l => stroke(B, l.pts, l.col, 1.6));
      stroke(B, circ, C.ink, 1.4, [3, 3]);
      dot(k, B.X(z0[0]), B.Y(z0[1]), 6, C.panel, C.ink, 2.5);
      label(k, "z-plane: drag z₀", a.x + 6, a.y + 14, { size: 12, color: C.ink });
      // right: image, centred on f(z₀), magnified so the image has about the size of the source square
      const J = jac(f, z0), sc = Math.sqrt(Math.abs(J[0][0] * J[1][1] - J[0][1] * J[1][0])) || 1;
      const half = 1.7 * h * Math.max(sc, 0.03), Bw = sqIn(b, half);
      const BW = { ...Bw, X: x => Bw.X(x - w0[0]), Y: y => Bw.Y(y - w0[1]) };
      k.save(); k.beginPath(); k.rect(Bw.left, Bw.top, Bw.size, Bw.size); k.clip();
      k.strokeStyle = alpha(C.line, 0.6); k.lineWidth = 1; k.strokeRect(Bw.left, Bw.top, Bw.size, Bw.size);
      lines.forEach(l => stroke(BW, l.pts.map(f), l.col, 1.6));
      stroke(BW, circ.map(f), C.ink, 1.4, [3, 3]);
      k.restore();
      dot(k, BW.X(w0[0]), BW.Y(w0[1]), 6, C.panel, C.ink, 2.5);
      label(k, `w = ${M.name}, magnified ×${fmt(2 / half, 1)}`, b.x + 6, b.y + 14, { size: 12, color: C.ink });
      const [[ux, uy], [vx, vy]] = J, cr1 = ux - vy, cr2 = uy + vx, holo = Math.abs(cr1) < 1e-3 && Math.abs(cr2) < 1e-3;
      const d2 = (v) => fmt(v, 2);
      out.innerHTML = `z₀ = ${cs(z0)}, f(z₀) = ${cs(w0)}. Jacobian [[u<sub>x</sub>, u<sub>y</sub>], [v<sub>x</sub>, v<sub>y</sub>]] = [[${d2(ux)}, ${d2(uy)}], [${d2(vx)}, ${d2(vy)}]]. ` +
        `Cauchy–Riemann: u<sub>x</sub> − v<sub>y</sub> = ${d2(cr1)}, u<sub>y</sub> + v<sub>x</sub> = ${d2(cr2)}. ` +
        (holo ? (sc < 1e-3 ? `<b>Holds, but f′(z₀) = 0</b>: a critical point, where the square is crushed and angles are not preserved.` : `<b>Both 0</b>: the Jacobian is a rotation by ${deg(Math.atan2(vx, ux))} times a scaling by ${fmt(Math.hypot(ux, vx), 2)}, which is multiplication by f′(z₀) = ${cs([ux, vx])}. Squares go to squares, the circle to a circle.`)
          : `<b>Not both 0</b>: f is not complex-differentiable here. The square becomes a parallelogram and the circle an ellipse.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- holomorphic functions · a whole grid, and the angles at one point ----------
  L.register("pm-gridmap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "sq", p: null };
    wire(root, S, {}, () => { S.p = null; });
    let Bz = null;
    L.drag(cv, {
      hit: (x, y) => { if (!Bz) return null; const [a, b] = Bz.inv(x, y), r = MAPS[S.f].region; return a >= r[0] && a <= r[1] && b >= r[2] && b <= r[3] ? "p" : null; },
      move: (_, x, y) => { const [a, b] = Bz.inv(x, y), r = MAPS[S.f].region; S.p = [Math.max(r[0], Math.min(r[1], a)), Math.max(r[2], Math.min(r[3], b))]; },
    });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.48, narrow: 1.9 });
      const M = MAPS[S.f], f = M.f, [x0, x1, y0, y1] = M.region, p = S.p || M.z0;
      const span = Math.max(x1 - x0, y1 - y0) / 2;
      const B0 = sqIn(a, span * 1.08);
      Bz = { ...B0, X: x => B0.X(x - (x0 + x1) / 2), Y: y => B0.Y(y - (y0 + y1) / 2), inv: (px, py) => { const [u, v] = B0.inv(px, py); return [u + (x0 + x1) / 2, v + (y0 + y1) / 2]; } };
      const NL = 12, seg = 80, linesZ = [];
      for (let i = 0; i <= NL; i++) {
        const xv = x0 + (x1 - x0) * i / NL, yv = y0 + (y1 - y0) * i / NL;
        linesZ.push({ col: C.accent, pts: [...Array(seg + 1)].map((_, j) => [xv, y0 + (y1 - y0) * j / seg]) });
        linesZ.push({ col: C.data, pts: [...Array(seg + 1)].map((_, j) => [x0 + (x1 - x0) * j / seg, yv]) });
      }
      const imgs = linesZ.map(l => l.pts.map(f));
      // the w-plane window: the bulk of the image, clipped
      const all = imgs.flat().filter(([u, v]) => isFinite(u) && isFinite(v) && Math.hypot(u, v) < 50);
      const q = (arr, t) => { const s = [...arr].sort((m, n) => m - n); return s[Math.floor(t * (s.length - 1))]; };
      const ux0 = q(all.map(w => w[0]), 0.02), ux1 = q(all.map(w => w[0]), 0.98), vy0 = q(all.map(w => w[1]), 0.02), vy1 = q(all.map(w => w[1]), 0.98);
      const wspan = Math.max(ux1 - ux0, vy1 - vy0) / 2 * 1.15, Bw0 = sqIn(b, wspan), wc = [(ux0 + ux1) / 2, (vy0 + vy1) / 2];
      const BW = { ...Bw0, X: x => Bw0.X(x - wc[0]), Y: y => Bw0.Y(y - wc[1]) };
      const stroke = (Bx, pts, col, lw) => { k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); let on = false, prev = null; for (const [x, y] of pts) { if (!isFinite(x) || !isFinite(y) || (prev && Math.hypot(Bx.X(x) - Bx.X(prev[0]), Bx.Y(y) - Bx.Y(prev[1])) > 200)) { on = false; prev = null; continue; } on ? k.lineTo(Bx.X(x), Bx.Y(y)) : k.moveTo(Bx.X(x), Bx.Y(y)); on = true; prev = [x, y]; } k.stroke(); };
      for (const [Bx] of [[Bz], [BW]]) { k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 1; k.strokeRect(Bx.left, Bx.top, Bx.size, Bx.size); }
      linesZ.forEach(l => stroke(Bz, l.pts, alpha(l.col, 0.75), 1.3));
      k.save(); k.beginPath(); k.rect(Bw0.left, Bw0.top, Bw0.size, Bw0.size); k.clip();
      imgs.forEach((pts, i) => stroke(BW, pts, alpha(linesZ[i].col, 0.75), 1.3));
      // two short perpendicular arrows at p, and their images
      const e = 0.18 * span / 1.6, J = jac(f, p), wp = f(p);
      const ar = (Bx, o, d, col) => L.arrow(k, Bx.X(o[0]), Bx.Y(o[1]), Bx.X(o[0] + d[0]), Bx.Y(o[1] + d[1]), col, 2.6, 9);
      const img = d => [J[0][0] * d[0] + J[0][1] * d[1], J[1][0] * d[0] + J[1][1] * d[1]];
      const scale = Math.hypot(J[0][0], J[1][0], J[0][1], J[1][1]) / Math.SQRT2 || 1, ew = e * span / span;
      const d1 = img([e, 0]), d2 = img([0, e]), nrm = Math.max(Math.hypot(...d1), Math.hypot(...d2), 1e-9), fac = (wspan * 0.22) / nrm;
      ar(BW, wp, [d1[0] * fac, d1[1] * fac], C.ink); ar(BW, wp, [d2[0] * fac, d2[1] * fac], C.bad);
      dot(k, BW.X(wp[0]), BW.Y(wp[1]), 5, C.panel, C.ink, 2);
      k.restore();
      ar(Bz, p, [ew, 0], C.ink); ar(Bz, p, [0, ew], C.bad); dot(k, Bz.X(p[0]), Bz.Y(p[1]), 6, C.panel, C.ink, 2.5);
      label(k, "z: drag the point", a.x + 6, a.y + 14, { size: 12, color: C.ink });
      label(k, `w = ${M.name}`, b.x + 6, b.y + 14, { size: 12, color: C.ink });
      const ang = Math.abs(((Math.atan2(d2[1], d2[0]) - Math.atan2(d1[1], d1[0])) * 180 / Math.PI + 540) % 360 - 180);
      void scale;
      out.innerHTML = `Orange lines are x = const, blue lines y = const. ` + (M.holo
        ? `${M.name} is holomorphic, so wherever f′ ≠ 0 the image curves still cross at right angles. At your point the two arrows (90° apart) land <b>${fmt(ang, 1)}°</b> apart.` + (Math.hypot(J[0][0], J[1][0]) < 0.05 ? ` Here f′ ≈ 0: angles are not preserved at a critical point (z² doubles them at 0).` : "")
        : `${M.name} is <b>not</b> holomorphic. The arrows land <b>${fmt(ang, 1)}°</b> apart` + (S.f === "conj" ? `: conjugation keeps the size of angles but reverses their direction, so it is anti-conformal.` : `: angles are distorted.`));
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Cauchy and residues · shared helpers ----------
  const cscale = ([a, b], s) => [a * s, b * s];
  const cfmt = ([a, b], d = 3) => { const e = 10 ** -d; a = Math.abs(a) < e ? 0 : a; b = Math.abs(b) < e ? 0 : b; return b === 0 ? fmt(a, d) : a === 0 ? `${fmt(b, d)}i` : cs([a, b], d); };
  const ccos = ([a, b]) => [Math.cos(a) * Math.cosh(b), -Math.sin(a) * Math.sinh(b)];
  // Contour z(t) = c + r(1 + w·sin 5t)e^{it}: a circle when w = 0, a wobbly star round c otherwise.
  const loopAt = (c, r, w, t) => { const e = [Math.cos(t), Math.sin(t)], rr = r * (1 + w * Math.sin(5 * t)); return { z: cadd(c, cscale(e, rr)), dz: cadd(cscale(e, r * w * 5 * Math.cos(5 * t)), cscale([-e[1], e[0]], rr)) }; };
  const insideLoop = (s, c, r, w) => { const d = csub(s, c); return cabs(d) < r * (1 + w * Math.sin(5 * carg(d))); };
  // ∮ f dz by the trapezoid rule in t (spectrally accurate for smooth periodic integrands), plus the running sum.
  function contourIntegral(f, c, r, w, N = 720) {
    let I = [0, 0]; const run = [[0, 0]];
    for (let i = 0; i < N; i++) { const { z, dz } = loopAt(c, r, w, 2 * Math.PI * i / N); I = cadd(I, cscale(cm(f(z), dz), 2 * Math.PI / N)); run.push(I); }
    return { I, run };
  }
  const DRAGC = (cv, getB, S) => L.drag(cv, {
    hit: (x, y) => { const B = getB(); return B && Math.hypot(B.X(S.c[0]) - x, B.Y(S.c[1]) - y) < 24 ? "c" : null; },
    move: (key, x, y) => { const B = getB(); const [a, b] = B.inv(x, y); S.c = [Math.max(-B.half, Math.min(B.half, a)), Math.max(-B.half, Math.min(B.half, b))]; },
  });
  const drawLoop = (k, B, c, r, w, color, lw = 2.4) => { k.strokeStyle = color; k.lineWidth = lw; k.beginPath(); for (let i = 0; i <= 240; i++) { const { z } = loopAt(c, r, w, 2 * Math.PI * i / 240); i ? k.lineTo(B.X(z[0]), B.Y(z[1])) : k.moveTo(B.X(z[0]), B.Y(z[1])); } k.stroke(); };
  const TWOPI_I = [0, 2 * Math.PI];

  // ---------- Cauchy's theorem · integrate f round a loop you can drag ----------
  const CFN = {
    z2: { f: z => cm(z, z), name: "z²", sing: [] },
    inv: { f: z => cdiv([1, 0], z), name: "1/z", sing: [{ z: [0, 0], res: [1, 0] }] },
    inv2: { f: z => cdiv([1, 0], cm(z, z)), name: "1/z²", sing: [{ z: [0, 0], res: [0, 0] }] },
    expz: { f: z => cdiv(cexp(z), z), name: "eᶻ/z", sing: [{ z: [0, 0], res: [1, 0] }] },
    rat: { f: z => cdiv([1, 0], cadd(cm(z, z), [1, 0])), name: "1/(z² + 1)", sing: [{ z: [0, 1], res: [0, -0.5] }, { z: [0, -1], res: [0, 0.5] }] },
    conj: { f: ([a, b]) => [a, -b], name: "z̄", sing: [], holo: false },
  };
  L.register("pm-contour", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "inv", c: [0.4, 0.3], r: 1, w: 0, t: 0, play: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, { play: () => { S.play = 1 - S.play; } }, () => show());
    let A = null; DRAGC(cv, () => A, S);
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.7 });
      const F = CFN[S.f]; A = sqIn(a, 2.4); planeGrid(k, A);
      const { I, run } = contourIntegral(F.f, S.c, S.r, S.w);
      F.sing.forEach(s => { const ins = insideLoop(s.z, S.c, S.r, S.w); dot(k, A.X(s.z[0]), A.Y(s.z[1]), 6, ins ? C.bad : C.panel, C.bad, 2); });
      drawLoop(k, A, S.c, S.r, S.w, C.accent);
      const N = run.length - 1, it = Math.floor(S.t * N) % N, here = loopAt(S.c, S.r, S.w, 2 * Math.PI * it / N);
      L.arrow(k, A.X(here.z[0]), A.Y(here.z[1]), A.X(here.z[0] + 0.25 * here.dz[0] / cabs(here.dz)), A.Y(here.z[1] + 0.25 * here.dz[1] / cabs(here.dz)), C.accent, 2, 8);
      dot(k, A.X(S.c[0]), A.Y(S.c[1]), 5, C.panel, C.ink, 1.5);
      label(k, `z-plane: drag the centre · f(z) = ${F.name}`, a.x + 4, a.y + 14, { size: 12, color: C.ink });
      // right pane: the running integral ∫₀ᵗ f dz as a path in the plane
      const M = Math.max(1, ...run.map(cabs)) * 1.15, Bq = sqIn(b, M);
      planeGrid(k, Bq, M > 8 ? Math.ceil(M / 4) : M > 3 ? 1 : 0.5);
      k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath(); for (let i = 0; i <= it; i++) { const p = run[i]; i ? k.lineTo(Bq.X(p[0]), Bq.Y(p[1])) : k.moveTo(Bq.X(p[0]), Bq.Y(p[1])); } k.stroke();
      k.strokeStyle = alpha(C.data, 0.3); k.lineWidth = 1.2; k.beginPath(); run.forEach((p, i) => i ? k.lineTo(Bq.X(p[0]), Bq.Y(p[1])) : k.moveTo(Bq.X(p[0]), Bq.Y(p[1]))); k.stroke();
      dot(k, Bq.X(run[it][0]), Bq.Y(run[it][1]), 5, C.data);
      dot(k, Bq.X(I[0]), Bq.Y(I[1]), 7, null, C.ink, 2);
      label(k, "running integral ∫ f dz so far", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      let expect, why;
      if (F.holo === false) {
        const area = Math.PI * S.r * S.r * (1 + S.w * S.w / 2); expect = [0, 2 * area];
        why = `z̄ is <b>not</b> holomorphic, so Cauchy says nothing: by Green, ∮ z̄ dz = 2i × (area inside) = 2i × ${fmt(area, 3)}.`;
      } else {
        const ins = F.sing.filter(s => insideLoop(s.z, S.c, S.r, S.w)); let R = [0, 0]; ins.forEach(s => { R = cadd(R, s.res); }); expect = cm(TWOPI_I, R);
        why = !F.sing.length ? `${F.name} is holomorphic everywhere, so the loop integral is 0 wherever the loop goes (Cauchy).` :
          !ins.length ? `No singularity is inside the loop, so f is holomorphic on and inside it, and the integral is 0 (Cauchy).` :
          `Inside: ${ins.map(s => `z = ${cfmt(s.z, 0)} (residue ${cfmt(s.res, 2)})`).join(", ")}. The integral is 2πi × the sum of residues${cabs(R) < 1e-9 ? ", which is 0 here even though f is not holomorphic inside" : ""}. Change the shape with the wobble slider: the answer does not move.`;
      }
      out.innerHTML = `∮ ${F.name} dz ≈ <b>${cfmt(I)}</b> · prediction ${cfmt(expect)}` + (cabs(expect) > 1e-6 && Math.abs(expect[0]) < 1e-9 ? ` = ${fmt(expect[1] / Math.PI, 3)}πi` : "") + `<br>${why}`;
    }
    return { el: root, tick(dt) { if (S.play && !L.reduced() && dt > 0) S.t = (S.t + dt / 5000) % 1; draw(); } };
  });

  // ---------- Cauchy's integral formula · mean value and maximum modulus on a draggable disc ----------
  const MFN = {
    poly: { f: z => cm(csub(z, [0.6, 0.2]), cadd(z, [0.7, 0.5])), name: "(z − 0.6 − 0.2i)(z + 0.7 + 0.5i)" },
    cube: { f: z => csub(cpow(z, 3), z), name: "z³ − z" },
    exp: { f: cexp, name: "eᶻ" },
    cos: { f: ccos, name: "cos z" },
  };
  L.register("pm-maxmod", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "poly", c: [0.2, 0.1], r: 0.9 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let A = null; DRAGC(cv, () => A, S);
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.52, wide: 0.5, narrow: 1.7 });
      const F = MFN[S.f]; A = sqIn({ x: a.x, y: a.y + 20, w: a.w, h: a.h - 20 }, 2.2, 6);
      // heat map of |f|: darker ink = larger modulus, on a log scale
      const n = narrow ? 56 : 72, cell = A.size / n, vals = [];
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const z = A.inv(A.left + (i + 0.5) * cell, A.top + (j + 0.5) * cell); const v = Math.log(cabs(F.f(z)) + 1e-3); vals.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = (vals[i * n + j] - lo) / (hi - lo || 1); k.fillStyle = alpha(C.data, 0.06 + 0.7 * u); const x0 = Math.round(A.left + i * cell), y0 = Math.round(A.top + j * cell); k.fillRect(x0, y0, Math.round(A.left + (i + 1) * cell) - x0, Math.round(A.top + (j + 1) * cell) - y0); }
      planeGrid(k, A);
      k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath(); k.arc(A.X(S.c[0]), A.Y(S.c[1]), S.r * A.s, 0, 2 * Math.PI); k.stroke();
      // sample the boundary: mean of f, the max of |f| and where it is reached; and the max over the inside
      const N = 360, mod = []; let mean = [0, 0], bmax = -1, targ = 0;
      for (let i = 0; i < N; i++) { const t = 2 * Math.PI * i / N, z = cadd(S.c, [S.r * Math.cos(t), S.r * Math.sin(t)]), w = F.f(z); mean = cadd(mean, cscale(w, 1 / N)); const m = cabs(w); mod.push(m); if (m > bmax) { bmax = m; targ = t; } }
      let imax = 0; for (let ri = 1; ri < 20; ri++) for (let i = 0; i < 72; i++) { const t = 2 * Math.PI * i / 72, z = cadd(S.c, [S.r * ri / 20 * Math.cos(t), S.r * ri / 20 * Math.sin(t)]); imax = Math.max(imax, cabs(F.f(z))); }
      const fc = F.f(S.c), zm = cadd(S.c, [S.r * Math.cos(targ), S.r * Math.sin(targ)]);
      dot(k, A.X(S.c[0]), A.Y(S.c[1]), 6, C.panel, C.ink, 2);
      dot(k, A.X(zm[0]), A.Y(zm[1]), 7, C.bad, C.panel, 2);
      label(k, `|f(z)|: darker = larger`, a.x + 4, a.y + 14, { size: 12, color: C.ink });
      // right pane: |f| round the circle against t, with |f(c)| and the mean
      const P = { x: b.x + 40, y: b.y + 28, w: b.w - 52, h: b.h - 60 }, top = Math.max(bmax, cabs(fc)) * 1.12 || 1;
      const X = t => P.x + P.w * t / (2 * Math.PI), Y = v => P.y + P.h * (1 - v / top);
      k.strokeStyle = alpha(C.muted, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(P.x, P.y); k.lineTo(P.x, P.y + P.h); k.lineTo(P.x + P.w, P.y + P.h); k.stroke();
      label(k, "|f| round the circle", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      label(k, "0", P.x - 6, P.y + P.h, { align: "right", base: "middle", size: 11, color: C.muted });
      label(k, fmt(top, 2), P.x - 6, P.y, { align: "right", base: "middle", size: 11, color: C.muted });
      label(k, "t = 0", P.x, P.y + P.h + 16, { size: 11, color: C.muted }); label(k, "2π", P.x + P.w, P.y + P.h + 16, { align: "right", size: 11, color: C.muted });
      k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath(); mod.forEach((m, i) => i ? k.lineTo(X(2 * Math.PI * i / N), Y(m)) : k.moveTo(X(0), Y(m))); k.stroke();
      k.setLineDash([5, 4]); k.strokeStyle = C.ink; k.lineWidth = 1.4; k.beginPath(); k.moveTo(P.x, Y(cabs(fc))); k.lineTo(P.x + P.w, Y(cabs(fc))); k.stroke(); k.setLineDash([]);
      label(k, "|f(centre)|", P.x + P.w - 4, Y(cabs(fc)) - 6, { align: "right", size: 11, color: C.ink });
      dot(k, X(targ), Y(bmax), 5, C.bad);
      out.innerHTML = `f(z) = ${F.name}. f(centre) = <b>${cfmt(fc)}</b> · average of f round the circle = <b>${cfmt(mean)}</b> (Cauchy's formula: they are equal).` +
        `<br>max |f| on the circle = <b>${fmt(bmax, 3)}</b> (red dot) · max |f| over the inside ≈ ${fmt(imax, 3)}, never more: the maximum of |f| on a disc is on its edge.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- residues · domain colouring, and the residue sum round a draggable loop ----------
  const PFN = {
    rat: { f: z => cdiv(csub(cm(z, z), [1, 0]), cadd(cm(z, z), [1, 0])), name: "(z² − 1)/(z² + 1)", zeros: [[1, 0], [-1, 0]], poles: [{ z: [0, 1], m: 1, res: [0, 1] }, { z: [0, -1], m: 1, res: [0, -1] }] },
    pole2: { f: z => cdiv(cexp(z), cm(z, z)), name: "eᶻ/z²", zeros: [], poles: [{ z: [0, 0], m: 2, res: [1, 0] }] },
    sinc: { f: z => cabs(z) < 1e-9 ? [1, 0] : cdiv(csin(z), z), name: "sin z / z", zeros: [[Math.PI, 0], [-Math.PI, 0]], poles: [], removable: [0, 0] },
    ess: { f: z => cexp(cdiv([1, 0], z)), name: "e^(1/z)", zeros: [], poles: [], essential: { z: [0, 0], res: [1, 0] } },
  };
  L.register("pm-phase", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "rat", c: [0.3, 0.5], r: 0.9 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let A = null, cache = { key: "" }; DRAGC(cv, () => A, S);
    const hsl = (h, l) => { const f = n => { const kk = (n + h * 12) % 12, aa = Math.min(l, 1 - l); return l - aa * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)); }; return [f(0) * 255, f(8) * 255, f(4) * 255]; };
    function picture(F, px) {
      const key = S.f + px, n = Math.min(260, Math.round(px)); if (cache.key === key) return cache.cv;
      const off = document.createElement("canvas"); off.width = off.height = n; const g = off.getContext("2d"), im = g.createImageData(n, n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const z = [-2.4 + 4.8 * (i + 0.5) / n, 2.4 - 4.8 * (j + 0.5) / n], w = F.f(z), h = (carg(w) / (2 * Math.PI) + 1) % 1;
        const m = Math.log2(cabs(w) + 1e-12), ring = m - Math.floor(m), l = isFinite(m) ? 0.38 + 0.2 * ring : 0.5;
        const [r, gg, bb] = hsl(h, l), o = 4 * (j * n + i); im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = bb; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0); cache = { key, cv: off }; return off;
    }
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.64, wide: 0.5, narrow: 1.3 });
      const F = PFN[S.f]; A = sqIn(a, 2.4, 8);
      k.imageSmoothingEnabled = true; k.drawImage(picture(F, A.size), A.left, A.top, A.size, A.size);
      drawLoop(k, A, S.c, S.r, 0, "#fff", 4.5); drawLoop(k, A, S.c, S.r, 0, "#111", 2);
      dot(k, A.X(S.c[0]), A.Y(S.c[1]), 5, "#fff", "#111", 1.5);
      // winding of f(loop) round 0 (argument principle) and (1/2πi)∮ f dz (residue theorem)
      const N = 1440; let wind = 0, prev = null;
      for (let i = 0; i <= N; i++) { const t = 2 * Math.PI * i / N, w = F.f(cadd(S.c, [S.r * Math.cos(t), S.r * Math.sin(t)])), th = carg(w); if (prev !== null) { let d = th - prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; wind += d; } prev = th; }
      const { I } = contourIntegral(F.f, S.c, S.r, 0, 2880), R = cdiv(I, TWOPI_I);
      const ins = z => cabs(csub(z, S.c)) < S.r;
      const Z = F.zeros.filter(ins).length, P = F.poles.filter(p => ins(p.z)).reduce((s, p) => s + p.m, 0);
      const W = Math.round(wind / (2 * Math.PI));
      // legend pane
      const lx = b.x + (narrow ? 8 : 16); let ly = b.y + (narrow ? 18 : 30);
      const line = (t, col = C.ink, sz = 12) => { label(k, t, lx, ly, { size: sz, color: col }); ly += narrow ? 17 : 20; };
      line(`f(z) = ${F.name}`, C.ink, 13);
      line("colour = angle of f(z):", C.muted);
      const sw = Math.min(b.w - 40, 220); for (let i = 0; i < 60; i++) { const [r, g2, bb] = hsl(i / 60, 0.5); k.fillStyle = `rgb(${r},${g2},${bb})`; k.fillRect(lx + sw * i / 60, ly - 8, sw / 60 + 0.5, 10); }
      ly += 8; label(k, "red = positive real", lx, ly + 6, { size: 11, color: C.muted }); ly += narrow ? 22 : 28;
      line("bands = |f| doubling", C.muted);
      line(`zeros inside: ${Z} · poles inside: ${P}`);
      line(`f(loop) winds round 0: ${W} time${Math.abs(W) === 1 ? "" : "s"}`);
      let kind = "";
      if (F.removable) kind = "At 0: a removable singularity. sin z / z → 1, and the colours are smooth there.";
      else if (F.essential) kind = "At 0: an essential singularity. Every colour, at every brightness, crowds into any neighbourhood (Casorati–Weierstrass, Picard).";
      else if (F.poles.some(p => p.m === 2)) kind = "At 0: a pole of order 2. The colours go round twice, clockwise.";
      else kind = "Zeros: colours go round counter-clockwise. Simple poles: clockwise.";
      out.innerHTML = `(1/2πi)∮ f dz ≈ <b>${cfmt(R)}</b> = sum of residues inside` + (F.essential && ins(F.essential.z) ? ` (e^(1/z) = 1 + 1/z + 1/(2!z²) + …, residue 1)` : "") +
        ` · zeros − poles inside = ${Z} − ${P} = ${Z - P}, and f(loop) winds ${W} time${Math.abs(W) === 1 ? "" : "s"} round 0 (the argument principle)` + (F.essential && ins(F.essential.z) ? `, which fails here: the argument principle needs poles, not an essential singularity, inside` : "") + `.<br>${kind}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- residues · close the real line with a semicircle and let R grow ----------
  const SFN = {
    a: { f: z => cdiv([1, 0], cadd(cm(z, z), [1, 0])), name: "1/(1 + x²)", exact: Math.PI, exName: "π", poles: [[0, 1]], up: [[0, 1]], bound: R => Math.PI * R / (R * R - 1), bName: "πR/(R² − 1)" },
    b: { f: z => cdiv([1, 0], cadd(cpow(z, 4), [1, 0])), name: "1/(1 + x⁴)", exact: Math.PI / Math.SQRT2, exName: "π/√2", poles: [[0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071]], bound: R => Math.PI * R / (R ** 4 - 1), bName: "πR/(R⁴ − 1)" },
    c: { f: z => cdiv(cexp(cm([0, 1], z)), cadd(cm(z, z), [1, 0])), name: "cos x/(1 + x²)", exact: Math.PI / Math.E, exName: "π/e", poles: [[0, 1], [0, -1]], bound: R => Math.PI * R / (R * R - 1), bName: "πR/(R² − 1)", via: "e^(iz)/(1 + z²)" },
  };
  L.register("pm-semicircle", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "a", R: 3 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    const simpson = (g, a, b, n) => { n += n % 2; const h = (b - a) / n; let s = cadd(g(a), g(b)); for (let i = 1; i < n; i++) s = cadd(s, cscale(g(a + i * h), i % 2 ? 4 : 2)); return cscale(s, h / 3); };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.5, narrow: 1.5 });
      const F = SFN[S.f], R = S.R;
      // left: the contour in the plane, scaled so the semicircle fits
      const Rv = Math.max(R, 1.4), sc = Math.min((a.w - 40) / (2 * Rv * 1.06), (a.h - 56) / (Rv * 1.06));
      const cx = a.x + a.w / 2, cy = a.y + a.h - 26, X = x => cx + x * sc, Y = y => cy - y * sc;
      k.strokeStyle = alpha(C.muted, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(a.x + 4, cy); k.lineTo(a.x + a.w - 4, cy); k.moveTo(cx, cy + 20); k.lineTo(cx, a.y + 8); k.stroke();
      k.strokeStyle = C.data; k.lineWidth = 3; k.beginPath(); k.moveTo(X(-R), cy); k.lineTo(X(R), cy); k.stroke();
      k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.arc(cx, cy, R * sc, Math.PI, 2 * Math.PI, false); k.stroke();
      L.arrow(k, X(R * 0.2), cy, X(R * 0.45), cy, C.data, 3, 10);
      L.arrow(k, X(R * Math.cos(1.2)), Y(R * Math.sin(1.2)), X(R * Math.cos(1.5)), Y(R * Math.sin(1.5)), C.accent, 3, 10);
      F.poles.forEach(p => { if (Y(p[1]) > cy + 22) return; const up = p[1] > 0; dot(k, X(p[0]), Y(p[1]), 6, up && R > 1 ? C.bad : C.panel, C.bad, 2); });
      label(k, `−R`, X(-R), cy + 16, { align: "center", size: 12, color: C.muted }); label(k, `R = ${fmt(R, 1)}`, X(R), cy + 16, { align: "center", size: 12, color: C.muted });
      label(k, `contour for ${F.via ?? F.name.replace(/x/g, "z")}`, a.x + 4, a.y + 14, { size: 12, color: C.ink });
      // the two pieces
      const seg = simpson(x => F.f([x, 0]), -R, R, 4000);
      const arcI = simpson(t => { const e = [Math.cos(t), Math.sin(t)]; return cm(F.f(cscale(e, R)), cscale([-e[1], e[0]], R)); }, 0, Math.PI, 2000);
      const tot = cadd(seg, arcI);
      // right: bars for segment, arc, total; dashed line at the exact answer
      const P = { x: b.x + 54, y: b.y + 34, w: b.w - 70, h: b.h - 80 };
      const vmax = Math.max(F.exact * 1.25, Math.abs(seg[0]), Math.abs(arcI[0]) + 0.2), vmin = Math.min(0, arcI[0], seg[0]) - 0.15 * vmax;
      const Yv = v => P.y + P.h * (vmax - v) / (vmax - vmin);
      label(k, "the pieces of ∮", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      k.strokeStyle = alpha(C.muted, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(P.x, Yv(0)); k.lineTo(P.x + P.w, Yv(0)); k.stroke();
      const bars = [["[−R, R]", seg[0], C.data], ["arc", arcI[0], C.accent], ["total", tot[0], C.ink]], bw = P.w / 3;
      bars.forEach(([name, v, col], i) => {
        const x = P.x + i * bw + bw * 0.2, y0 = Yv(0), y1 = Yv(v); k.fillStyle = alpha(col, 0.75); k.fillRect(x, Math.min(y0, y1), bw * 0.6, Math.max(1.5, Math.abs(y1 - y0)));
        label(k, name, x + bw * 0.3, P.y + P.h + 18, { align: "center", size: 12, color: C.ink });
        label(k, fmt(v, 4), x + bw * 0.3, Math.min(y0, y1) - 6, { align: "center", size: 11, color: C.muted });
      });
      k.setLineDash([5, 4]); k.strokeStyle = C.bad; k.lineWidth = 1.4; k.beginPath(); k.moveTo(P.x, Yv(F.exact)); k.lineTo(P.x + P.w, Yv(F.exact)); k.stroke(); k.setLineDash([]);
      label(k, `${F.exName} = ${fmt(F.exact, 4)}`, P.x - 4, Yv(F.exact), { align: "right", base: "middle", size: 11, color: C.bad });
      out.innerHTML = `∫ from −R to R of ${F.name} = <b>${fmt(seg[0], 5)}</b> · arc = <b>${fmt(arcI[0], 5)}</b> · total = <b>${fmt(tot[0], 5)}</b>` +
        (R > 1 ? ` = 2πi × (residues in the upper half plane) = ${F.exName}.` : `. With R &lt; 1 no pole is inside, so the total is 0.`) +
        (R > 1.05 ? `<br>The arc is at most length × max = ${F.bName} = ${fmt(F.bound(R), 4)} in size, which → 0 as R → ∞. So the real integral is ${F.exName}.` : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- conformal maps · grids bend, right angles stay right ----------
  // Left: a grid in the domain (horizontal lines orange, vertical blue) and a draggable probe with a small right-angled cross.
  // Right: the image of the grid and of the cross under the chosen map. Where f' ≠ 0 the image lines still meet at 90°.
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const gridLines = (x0, x1, y0, y1, nx, ny) => ({
    h: range(y0, y1, ny).map(y => range(x0, x1, 120).map(x => [x, y])),
    v: range(x0, x1, nx).map(x => range(y0, y1, 120).map(y => [x, y])),
  });
  const CMAP = {
    sq: { name: "z²", f: z => cm(z, z), df: z => [2 * z[0], 2 * z[1]], dom: [0.75, 0.75, 1.0], img: [0.6, 0.9, 1.75], grid: gridLines(0, 1.5, 0, 1.5, 6, 6), p: [0.8, 0.5],
      note: "z² opens the quarter-plane into the half-plane: the angle 90° at the corner 0 becomes 180°, because f'(0) = 0 there. Elsewhere angles survive." },
    exp: { name: "eᶻ", f: cexp, df: cexp, dom: [-0.5, 1.57, 1.8], img: [0, 1.3, 3.2], grid: gridLines(-2, 1, 0, Math.PI, 6, 6), p: [0.2, 1.0],
      note: "eᶻ wraps the strip 0 ≤ Im z ≤ π onto the upper half-plane: horizontal lines become rays, vertical lines become half-circles, meeting at right angles." },
    jouk: { name: "z + 1/z", f: z => cadd(z, cdiv([1, 0], z)), df: z => csub([1, 0], cdiv([1, 0], cm(z, z))), dom: [0, 0, 2.6], img: [0, 0, 3.2],
      grid: { h: [1, 1.25, 1.6, 2.1, 2.6].map(r => range(0, 2 * Math.PI, 160).map(t => [r * Math.cos(t), r * Math.sin(t)])), v: range(0, 2 * Math.PI, 16).slice(0, 16).map(t => range(1, 2.6, 60).map(r => [r * Math.cos(t), r * Math.sin(t)])) }, p: [1.2, 1.0], polar: 1,
      note: "Joukowski's map sends the circle |z| = 1 onto the slit [−2, 2] and the outside of the circle onto the rest of the plane. Circles become ellipses, rays become hyperbolas: confocal, so they still cross at 90°. f' = 0 at ±1, the two ends of the slit." },
    cay: { name: "(z − i)/(z + i)", f: z => cdiv(csub(z, [0, 1]), cadd(z, [0, 1])), df: z => cdiv([0, 2], cm(cadd(z, [0, 1]), cadd(z, [0, 1]))), dom: [0, 1.5, 1.8], img: [0, 0, 1.25],
      grid: gridLines(-3, 3, 0, 3, 12, 6), p: [0.6, 1.2],
      note: "The Cayley map is a Möbius map from the upper half-plane onto the unit disc, with i ↦ 0. Lines go to circles through 1 (the image of ∞): circles and lines go to circles and lines." },
    inv: { name: "1/z", f: z => cdiv([1, 0], z), df: z => cdiv([-1, 0], cm(z, z)), dom: [0, 0, 2.2], img: [0, 0, 2.2], grid: gridLines(-2, 2, -2, 2, 8, 8), p: [0.9, 0.6],
      note: "1/z turns lines not through 0 into circles through 0, and swaps inside and outside of the unit circle. It is conformal everywhere except at 0." },
  };
  const boxAt = (p, cx, cy, half, pad = 8) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), ox = p.x + p.w / 2, oy = p.y + p.h / 2 + 6;
    return { s, X: x => ox + (x - cx) * s, Y: y => oy - (y - cy) * s, inv: (px, py) => [cx + (px - ox) / s, cy - (py - oy) / s], left: ox - half * s, top: oy - half * s, size: 2 * half * s };
  };
  const polyline = (k, B, pts, color, lw = 1.4) => {
    k.strokeStyle = color; k.lineWidth = lw; k.beginPath(); let pen = false, last = null;
    for (const q of pts) {
      if (!isFinite(q[0]) || !isFinite(q[1]) || Math.abs(q[0]) > 1e3 || Math.abs(q[1]) > 1e3) { pen = false; last = null; continue; }
      const x = B.X(q[0]), y = B.Y(q[1]);
      if (pen && last && Math.hypot(x - last[0], y - last[1]) < B.size * 0.4) k.lineTo(x, y); else k.moveTo(x, y);
      pen = true; last = [x, y];
    }
    k.stroke();
  };
  L.register("pm-conformal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "exp", p: CMAP.exp.p.slice() };
    wire(root, S, {}, () => { S.p = CMAP[S.f].p.slice(); });
    let A = null;
    L.drag(cv, { hit: (x, y) => A && Math.hypot(A.X(S.p[0]) - x, A.Y(S.p[1]) - y) < 24 ? 1 : null,
      move: (_, x, y) => { const M = CMAP[S.f], q = A.inv(x, y), h = M.dom[2] * 0.98;
        let p = [Math.max(M.dom[0] - h, Math.min(M.dom[0] + h, q[0])), Math.max(M.dom[1] - h, Math.min(M.dom[1] + h, q[1]))];
        if (M.polar && Math.hypot(...p) < 1.05) { const r = Math.hypot(...p) || 1; p = [p[0] * 1.05 / r, p[1] * 1.05 / r]; }
        if (S.f === "exp") p[1] = Math.max(0.02, Math.min(Math.PI - 0.02, p[1]));
        if (S.f === "cay") p[1] = Math.max(0.05, p[1]);
        if (S.f === "inv" && Math.hypot(...p) < 0.25) { const r = Math.hypot(...p) || 1; p = [p[0] * 0.25 / r, p[1] * 0.25 / r]; }
        S.p = p; } });
    function draw() {
      const M = CMAP[S.f], { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.9 });
      A = boxAt(a, ...M.dom); const B = boxAt(b, ...M.img);
      [[A, z => z], [B, M.f]].forEach(([Bx, f]) => {
        k.save(); k.beginPath(); k.rect(Bx.left, Bx.top, Bx.size, Bx.size); k.clip();
        k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(Bx.left, Bx.top, Bx.size, Bx.size);
        k.strokeStyle = alpha(C.muted, 0.45); k.beginPath(); k.moveTo(Bx.X(-50), Bx.Y(0)); k.lineTo(Bx.X(50), Bx.Y(0)); k.moveTo(Bx.X(0), Bx.Y(-50)); k.lineTo(Bx.X(0), Bx.Y(50)); k.stroke();
        M.grid.h.forEach(l => polyline(k, Bx, l.map(f), alpha(C.accent, 0.8)));
        M.grid.v.forEach(l => polyline(k, Bx, l.map(f), alpha(C.data, 0.8)));
        // the probe: two short perpendicular segments
        const e = 0.16 * M.dom[2] / 1.8;
        const seg = d => range(-1, 1, 20).map(s => f(cadd(S.p, [d[0] * e * s, d[1] * e * s])));
        polyline(k, Bx, seg([1, 0]), C.accent, 3.2); polyline(k, Bx, seg([0, 1]), C.data, 3.2);
        const c = f(S.p); dot(k, Bx.X(c[0]), Bx.Y(c[1]), 5, C.ink, C.panel, 1.5);
        k.restore();
      });
      label(k, "domain: drag the dot", a.x + 4, a.y + 14, { size: 12, color: C.ink });
      label(k, `image under f(z) = ${M.name}`, b.x + 4, b.y + 14, { size: 12, color: C.ink });
      const d = M.df(S.p), m = cabs(d);
      out.innerHTML = `At z = ${cs(S.p)}: f'(z) = ${cs(d)}, so near z the map rotates by <b>${deg(carg(d))}</b> and stretches by <b>${fmt(m, 2)}</b>, the same in every direction. ` +
        (m < 0.03 ? "Here f' ≈ 0 and angles are <b>not</b> preserved. " : "The orange and blue strokes still cross at 90°. ") + M.note;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- conformal maps · the automorphisms of the disc ----------
  // T(z) = e^{iθ}(z − a)/(1 − āz). Drag a in the left disc; the right disc shows the image of the polar grid. Circles go to circles,
  // a goes to 0, and the boundary circle maps onto itself.
  L.register("pm-mobius", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: [0.45, 0.25], th: 0 };
    const show = knobs(root, S, 2);
    wire(root, S, { home: () => { S.a = [0, 0]; S.th = 0; show(); } }, () => {});
    const T = z => { const n = csub(z, S.a), dd = csub([1, 0], cm([S.a[0], -S.a[1]], z)), q = cdiv(n, dd); return cm([Math.cos(S.th), Math.sin(S.th)], q); };
    let A = null;
    L.drag(cv, { hit: (x, y) => A && Math.hypot(A.X(S.a[0]) - x, A.Y(S.a[1]) - y) < 24 ? 1 : null,
      move: (_, x, y) => { let q = A.inv(x, y); const r = Math.hypot(...q); if (r > 0.92) q = [q[0] * 0.92 / r, q[1] * 0.92 / r]; S.a = q; } });
    const rings = [0.2, 0.4, 0.6, 0.8], spokes = range(0, 2 * Math.PI, 12).slice(0, 12);
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.9 });
      A = boxAt(a, 0, 0, 1.12); const B = boxAt(b, 0, 0, 1.12);
      [[A, z => z], [B, T]].forEach(([Bx, f], side) => {
        k.fillStyle = alpha(C.accent, 0.05); k.beginPath(); k.arc(Bx.X(0), Bx.Y(0), Bx.s, 0, 2 * Math.PI); k.fill();
        rings.forEach(r => polyline(k, Bx, range(0, 2 * Math.PI, 200).map(t => f([r * Math.cos(t), r * Math.sin(t)])), alpha(C.accent, 0.8)));
        spokes.forEach(t => polyline(k, Bx, range(0, 1, 80).map(r => f([r * Math.cos(t), r * Math.sin(t)])), alpha(C.data, 0.7)));
        k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.arc(Bx.X(0), Bx.Y(0), Bx.s, 0, 2 * Math.PI); k.stroke();
        const o = f([0, 0]); dot(k, Bx.X(o[0]), Bx.Y(o[1]), 4, C.ink);
      });
      dot(k, A.X(S.a[0]), A.Y(S.a[1]), 8, C.bad, C.panel, 2); label(k, "a", A.X(S.a[0]) + 10, A.Y(S.a[1]) - 8, { size: 13, color: C.bad });
      dot(k, B.X(0), B.Y(0), 8, C.bad, C.panel, 2); label(k, "T(a) = 0", B.X(0) + 10, B.Y(0) - 8, { size: 12, color: C.bad });
      label(k, "the disc with a polar grid", a.x + 4, a.y + 14, { size: 12, color: C.ink });
      label(k, "its image under T", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      const r2 = S.a[0] ** 2 + S.a[1] ** 2, t0 = T([0, 0]);
      // image of the circle |z| = 0.6: centre and radius from three points
      const P = [0, 2.1, 4.2].map(t => T([0.6 * Math.cos(t), 0.6 * Math.sin(t)]));
      const [x1, y1] = P[0], [x2, y2] = P[1], [x3, y3] = P[2], Dd = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
      const ux = ((x1 * x1 + y1 * y1) * (y2 - y3) + (x2 * x2 + y2 * y2) * (y3 - y1) + (x3 * x3 + y3 * y3) * (y1 - y2)) / Dd, uy = ((x1 * x1 + y1 * y1) * (x3 - x2) + (x2 * x2 + y2 * y2) * (x1 - x3) + (x3 * x3 + y3 * y3) * (x2 - x1)) / Dd;
      out.innerHTML = `T(z) = e^{i·${fmt(S.th, 2)}}(z − a)/(1 − āz) with a = ${cs(S.a)}. It maps the disc onto itself and the boundary circle onto itself, sends a to 0 and 0 to ${cs(t0)}. ` +
        `The circle |z| = 0.6 goes to the circle with centre ${cs([ux, uy])} and radius ${fmt(Math.hypot(x1 - ux, y1 - uy), 3)}: circles stay circles, but not concentric. ` +
        `Lengths near 0 shrink by |T'(0)| = 1 − |a|² = <b>${fmt(1 - r2, 3)}</b>, near a they grow by 1/(1 − |a|²) = <b>${fmt(1 / (1 - r2), 3)}</b>. These maps, and only these, are the conformal bijections of the disc.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Analytic continuation · carrying log z, √z and 1/(1 − z) along a path, disc by disc ----------
  // The path is the trail of the dragged point. The continued value is the one that varies continuously along it,
  // which is what re-expanding the power series in a chain of overlapping discs produces.
  const CONT = {
    log: { sing: [0, 0], start: [1, 0], name: "log z" },
    sqrt: { sing: [0, 0], start: [1, 0], name: "√z" },
    geo: { sing: [1, 0], start: [0, 0], name: "1/(1 − z)" },
  };
  L.register("pm-continuation", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "log", trail: [], wind: 0, queue: [] };
    const reset = () => { const c = CONT[S.f]; S.trail = [c.start.slice()]; S.wind = 0; S.queue = []; };
    reset();
    const push = z => {
      const c = CONT[S.f], last = S.trail[S.trail.length - 1];
      let w = csub(z, c.sing); const r = cabs(w); if (r < 0.12) w = [w[0] / r * 0.12, w[1] / r * 0.12];
      z = cadd(w, c.sing);
      const d = carg(csub(z, c.sing)) - carg(csub(last, c.sing)); S.wind += Math.atan2(Math.sin(d), Math.cos(d));
      S.trail.push(z); if (S.trail.length > 1500) S.trail.splice(1, S.trail.length - 1500);
    };
    wire(root, S, {
      reset,
      loop: () => { const c = CONT[S.f], last = S.trail[S.trail.length - 1], w = csub(last, c.sing), r = Math.max(0.4, cabs(w)), a0 = carg(w);
        S.queue = []; for (let i = 1; i <= 90; i++) S.queue.push(cadd(c.sing, [r * Math.cos(a0 + 2 * Math.PI * i / 90), r * Math.sin(a0 + 2 * Math.PI * i / 90)])); if (L.reduced()) { S.queue.forEach(push); S.queue = []; } },
    }, () => reset());
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; const z = S.trail[S.trail.length - 1]; return Math.hypot(B.X(z[0]) - x, B.Y(z[1]) - y) < 22 ? 1 : null; },
      move: (_, x, y) => { S.queue = []; const target = B.inv(x, y), last = S.trail[S.trail.length - 1], dist = cabs(csub(target, last)), n = Math.ceil(dist / 0.05);
        for (let i = 1; i <= n; i++) push(cadd(last, [(target[0] - last[0]) * i / n, (target[1] - last[1]) * i / n])); },
    });
    function draw() {
      const c = CONT[S.f], { k, W, H } = shape(cv, 0.5, 1.17), narrow = W < 600;
      const pane = narrow ? { x: 0, y: 0, w: W, h: Math.min(W, H - 10) } : { x: 0, y: 0, w: Math.min(H, W * 0.58), h: H };
      B = sqIn(pane, 2.3); planeGrid(k, B, 1);
      const z = S.trail[S.trail.length - 1];
      // discs of convergence along the path, every ~0.45 units of arc length
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.size, B.size); k.clip();
      let acc = 0; const centres = [S.trail[0]];
      for (let i = 1; i < S.trail.length; i++) { acc += cabs(csub(S.trail[i], S.trail[i - 1])); if (acc > 0.45) { centres.push(S.trail[i]); acc = 0; } }
      const shownC = centres.slice(-24);
      shownC.forEach((p, i) => { const r = cabs(csub(p, c.sing)); k.strokeStyle = alpha(C.data, i === shownC.length - 1 ? 0.8 : 0.18 + 0.3 * i / shownC.length); k.lineWidth = i === shownC.length - 1 ? 1.8 : 1; k.beginPath(); k.arc(B.X(p[0]), B.Y(p[1]), r * B.s, 0, 2 * Math.PI); k.stroke(); dot(k, B.X(p[0]), B.Y(p[1]), 2, alpha(C.data, 0.7)); });
      k.strokeStyle = C.accent; k.lineWidth = 2.2; k.beginPath(); S.trail.forEach((p, i) => i ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.stroke();
      k.restore();
      const sx = B.X(c.sing[0]), sy = B.Y(c.sing[1]); k.strokeStyle = C.bad; k.lineWidth = 2.5; k.beginPath(); k.moveTo(sx - 6, sy - 6); k.lineTo(sx + 6, sy + 6); k.moveTo(sx + 6, sy - 6); k.lineTo(sx - 6, sy + 6); k.stroke();
      dot(k, B.X(c.start[0]), B.Y(c.start[1]), 4, C.ink);
      dot(k, B.X(z[0]), B.Y(z[1]), 9, C.accent, C.panel, 2);
      // values
      const w = csub(z, c.sing), r = cabs(w), th0 = carg(c.start[0] === c.sing[0] && c.start[1] === c.sing[1] ? [1, 0] : csub(c.start, c.sing)), th = th0 + S.wind;
      const turns = Math.round((th - carg(w)) / (2 * Math.PI));
      let cont, princ, diff;
      if (S.f === "log") { cont = [Math.log(r), th]; princ = [Math.log(r), carg(w)]; diff = turns ? `${turns > 0 ? "+" : "−"} ${Math.abs(turns) === 1 ? "" : Math.abs(turns)}2πi` : "0"; }
      else if (S.f === "sqrt") { cont = [Math.sqrt(r) * Math.cos(th / 2), Math.sqrt(r) * Math.sin(th / 2)]; princ = [Math.sqrt(r) * Math.cos(carg(w) / 2), Math.sqrt(r) * Math.sin(carg(w) / 2)]; diff = turns % 2 ? "sign flipped" : "same"; }
      else { const d = csub([1, 0], z), m = d[0] * d[0] + d[1] * d[1]; cont = princ = [d[0] / m, -d[1] / m]; diff = "same"; }
      const rows = [["z", cs(z)], ["winding round ×", `${fmt(S.wind / (2 * Math.PI), 2)} turns`], [`continued ${c.name}`, cs(cont)], ["principal value", cs(princ)], ["difference", diff]];
      if (!narrow) rows.forEach(([t, v], i) => { label(k, t, pane.w + 24, 40 + i * 28, { size: 12 }); label(k, v, W - 12, 40 + i * 28, { size: 13, color: C.ink, align: "right" }); });
      else { label(k, `continued ${c.name}: ${cs(cont)}`, 8, pane.h + 16, { size: 11, color: C.ink }); label(k, `principal value: ${cs(princ)}`, 8, pane.h + 32, { size: 11, color: C.ink }); }
      const near = `the disc around each point of the path reaches to the singularity at ${c.sing[0] ? "1" : "0"}, so each disc overlaps the last and its power series continues the previous one`;
      out.innerHTML = `Drag the orange point (or press <b>go round</b>). The value of ${c.name} is carried along the path: ${near}. Now z = ${cs(z)} and the continued value is <b>${cs(cont)}</b>; the principal value is ${cs(princ)}. ` +
        (S.f === "log" ? `Each loop around 0 adds 2πi: the continuation depends on the path, and log is single-valued only on the Riemann surface that records the winding.` : S.f === "sqrt" ? `One loop around 0 flips the sign, two loops restore it: √z lives on a two-sheeted surface.` : `Here the singularity is a pole, and looping around it changes nothing: 1/(1 − z) is single-valued, though its first power series, Σ zⁿ, only converges for |z| < 1.`);
    }
    return { el: root, tick(dt) { if (S.queue.length && dt > 0) { const n = Math.max(1, Math.round(dt / 16)); S.queue.splice(0, n).forEach(push); } draw(); } };
  });

  // ---------- The Riemann zeta function on a vertical line, by Euler–Maclaurin summation ----------
  const BERN = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510, 43867 / 798, -174611 / 330, 854513 / 138, -236364091 / 2730];
  const npow = (n, s) => { const l = Math.log(n), m = Math.exp(-s[0] * l); return [m * Math.cos(-s[1] * l), m * Math.sin(-s[1] * l)]; };  // n^{-s}
  function zetaEM(s, N = 20) {
    let tot = [0, 0]; for (let n = 1; n < N; n++) tot = cadd(tot, npow(n, s));
    const sm1 = [s[0] - 1, s[1]], Nms = npow(N, s);
    tot = cadd(tot, cdiv(cm([N, 0], Nms), sm1)); tot = cadd(tot, [Nms[0] / 2, Nms[1] / 2]);
    let fac = s.slice(), pw = cdiv(Nms, [N, 0]), f = 1;
    for (let k = 1; k <= BERN.length; k++) {
      f *= (2 * k - 1) * (2 * k); const c = BERN[k - 1] / f;
      const t = cm(fac, pw); tot = cadd(tot, [c * t[0], c * t[1]]);
      fac = cm(fac, cm([s[0] + 2 * k - 1, s[1]], [s[0] + 2 * k, s[1]])); pw = cdiv(pw, [N * N, 0]);
    }
    return tot;
  }
  const ZEROS = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832];
  L.register("pm-zeta", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sig: 0.5, T: 40 };
    knobs(root, S, 2);
    let cache = { key: "" , pts: [] };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.48, wide: 0.48, narrow: 1.7 });
      const key = `${S.sig}|${S.T}`;
      if (cache.key !== key) { const pts = []; for (let t = 0; t <= S.T + 1e-9; t += 0.02) pts.push([t, zetaEM([S.sig, t])]); cache = { key, pts }; }
      const pts = cache.pts, onLine = Math.abs(S.sig - 0.5) < 0.005;
      const B = sqIn(a, 3.2, 10), off = 0.9, X = x => B.X(x - off), Y = y => B.Y(y);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.size, B.size); k.clip();
      k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, Y(0)); k.lineTo(B.left + B.size, Y(0)); k.moveTo(X(0), B.top); k.lineTo(X(0), B.top + B.size); k.stroke();
      k.strokeStyle = C.accent; k.lineWidth = 1.6; k.beginPath(); pts.forEach(([, z], i) => i ? k.lineTo(X(z[0]), Y(z[1])) : k.moveTo(X(z[0]), Y(z[1]))); k.stroke();
      k.restore();
      dot(k, X(0), Y(0), 5, null, C.ink, 2);
      const zT = pts[pts.length - 1][1]; dot(k, X(zT[0]), Y(zT[1]), 5, C.data);
      k.strokeStyle = alpha(C.line, 0.9); k.strokeRect(B.left, B.top, B.size, B.size);
      label(k, `ζ(${fmt(S.sig, 2)} + it), 0 ≤ t ≤ ${Math.round(S.T)}`, a.x + 14, a.y + 24, { size: 12, color: C.ink });
      label(k, "0", X(0) + 7, Y(0) - 7, { size: 11, color: C.ink });
      // |zeta| against t
      const top = 4, E = { left: b.x + 34, top: b.y + 30, width: b.w - 44, height: b.h - 62 };
      const tx = t => E.left + t / S.T * E.width, ty = v => E.top + E.height - Math.min(v, top) / top * E.height;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(E.left, E.top, E.width, E.height);
      [0, 1, 2, 3, 4].forEach(v => label(k, String(v), E.left - 6, ty(v) + 4, { size: 10, align: "right" }));
      ZEROS.filter(t => t <= S.T).forEach(t => { k.strokeStyle = alpha(C.bad, 0.45); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(tx(t), E.top); k.lineTo(tx(t), E.top + E.height); k.stroke(); k.setLineDash([]); });
      k.strokeStyle = C.data; k.lineWidth = 1.6; k.beginPath(); pts.forEach(([t, z], i) => { const v = cabs(z); i ? k.lineTo(tx(t), ty(v)) : k.moveTo(tx(t), ty(v)); }); k.stroke();
      for (let t = 0; t <= S.T; t += 10) label(k, String(t), tx(t), E.top + E.height + 14, { size: 10, align: "center" });
      label(k, `|ζ(${fmt(S.sig, 2)} + it)| against t`, b.x + 4, b.y + 16, { size: 12, color: C.ink });
      if (!narrow) label(k, "dashed: ordinates of the zeros on Re s = ½", E.left + E.width, E.top + E.height + 30, { size: 10, align: "right", color: C.bad });
      let mn = 1e9, mt = 0; pts.forEach(([t, z]) => { const v = cabs(z); if (t > 5 && v < mn) { mn = v; mt = t; } });
      const found = []; for (let i = 1; i < pts.length - 1; i++) { const v = cabs(pts[i][1]); if (pts[i][0] > 5 && v < 0.03 && v <= cabs(pts[i - 1][1]) && v <= cabs(pts[i + 1][1])) found.push(pts[i][0]); }
      out.innerHTML = `On the line Re s = ${fmt(S.sig, 2)}, ζ traces the orange curve as t runs from 0 to ${Math.round(S.T)}. ` +
        (onLine ? `On the critical line the curve passes through 0 at t ≈ <b>${found.map(t => fmt(t, 2)).join(", ") || "—"}</b>: these are the zeros ½ + it, and the Riemann hypothesis says all nontrivial zeros are like this.`
          : `Off the critical line it misses 0: the smallest |ζ| for 5 < t ≤ ${Math.round(S.T)} is <b>${fmt(mn, 3)}</b> at t ≈ ${fmt(mt, 2)}. Move σ to 0.50 to see the curve hit the origin.`) +
        ` The series Σ n⁻ˢ diverges for σ ≤ 1; these values come from the analytic continuation (Euler–Maclaurin summation).`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Riemann surfaces · sheets: carry a branch of √z, ∛z, √(z² − 1) or log z around branch points ----------
  const SHEETS = {
    sqrt: { name: "√z", n: 2, bps: [[0, 0]], cuts: [[[-2.3, 0], [0, 0]]], start: [1.2, 0.3] },
    cbrt: { name: "∛z", n: 3, bps: [[0, 0]], cuts: [[[-2.3, 0], [0, 0]]], start: [1.2, 0.3] },
    sq2: { name: "√(z² − 1)", n: 2, bps: [[-1, 0], [1, 0]], cuts: [[[-1, 0], [1, 0]]], start: [0.3, 1.1] },
    log: { name: "log z", n: 5, bps: [[0, 0]], cuts: [[[-2.3, 0], [0, 0]]], start: [1.2, 0.3] },
  };
  const csqrt = z => { const r = Math.sqrt(cabs(z)), t = carg(z) / 2; return [r * Math.cos(t), r * Math.sin(t)]; };
  const princ = (f, z) => f === "sqrt" ? csqrt(z) : f === "cbrt" ? (() => { const r = Math.cbrt(cabs(z)), t = carg(z) / 3; return [r * Math.cos(t), r * Math.sin(t)]; })()
    : f === "sq2" ? cm(csqrt(csub(z, [1, 0])), csqrt(cadd(z, [1, 0]))) : [Math.log(cabs(z)), carg(z)];
  // all values over z, as sheet index → value (sheet 0 = principal branch)
  const allVals = (f, z) => { const p = princ(f, z);
    if (f === "sqrt" || f === "sq2") return [p, [-p[0], -p[1]]];
    if (f === "cbrt") return [0, 1, 2].map(j => cm(p, [Math.cos(2 * Math.PI * j / 3), Math.sin(2 * Math.PI * j / 3)]));
    return [0, 1, 2, -2, -1].map(j => [p[0], p[1] + 2 * Math.PI * j]); };
  L.register("pm-sheets", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "sqrt", trail: [], queue: [] };
    // trail entries: {z, w, sh}; w is the continued value, sh the sheet it is on
    const reset = () => { const c = SHEETS[S.f]; S.trail = [{ z: c.start.slice(), w: princ(S.f, c.start), sh: 0 }]; S.queue = []; };
    reset();
    const push = z => {
      const c = SHEETS[S.f];
      c.bps.forEach(b => { const d = csub(z, b), r = cabs(d); if (r < 0.1) z = cadd(b, [d[0] / (r || 1) * 0.1, d[1] / (r || 1) * 0.1]); });
      if (Math.abs(z[0]) > 2.25 || Math.abs(z[1]) > 2.25) z = [Math.max(-2.25, Math.min(2.25, z[0])), Math.max(-2.25, Math.min(2.25, z[1]))];
      const last = S.trail[S.trail.length - 1], vals = allVals(S.f, z);
      let best = 0, bd = Infinity; vals.forEach((v, i) => { const d = cabs(csub(v, last.w)); if (d < bd) { bd = d; best = i; } });
      if (S.f === "log" && bd > 1) { const w = [Math.log(cabs(z)), last.w[1] + Math.atan2(Math.sin(carg(z) - last.w[1]), Math.cos(carg(z) - last.w[1]))]; const j = Math.round((w[1] - carg(z)) / (2 * Math.PI)); S.trail.push({ z, w, sh: j }); }
      else S.trail.push({ z, w: vals[best], sh: S.f === "log" ? Math.round((vals[best][1] - carg(z)) / (2 * Math.PI)) : best });
      if (S.trail.length > 1600) S.trail.splice(0, S.trail.length - 1600);
    };
    const loopRound = (ctr, r) => { const last = S.trail[S.trail.length - 1].z; S.queue = [];
      // walk straight to the start of the circle, then go once round it counterclockwise
      const a0 = carg(csub(last, ctr)), p0 = cadd(ctr, [r * Math.cos(a0), r * Math.sin(a0)]), d = cabs(csub(p0, last)), m = Math.ceil(d / 0.05);
      for (let i = 1; i <= m; i++) S.queue.push(cadd(last, [(p0[0] - last[0]) * i / m, (p0[1] - last[1]) * i / m]));
      for (let i = 1; i <= 120; i++) S.queue.push(cadd(ctr, [r * Math.cos(a0 + 2 * Math.PI * i / 120), r * Math.sin(a0 + 2 * Math.PI * i / 120)]));
      if (L.reduced()) { S.queue.forEach(push); S.queue = []; } };
    wire(root, S, {
      reset,
      one: () => { const c = SHEETS[S.f]; loopRound(c.bps[c.bps.length - 1], S.f === "sq2" ? 0.7 : 1.1); },
      all: () => loopRound([0, 0], 1.9),
    }, () => reset());
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; const z = S.trail[S.trail.length - 1].z; return Math.hypot(B.X(z[0]) - x, B.Y(z[1]) - y) < 24 ? 1 : null; },
      move: (_, x, y) => { S.queue = []; const target = B.inv(x, y), last = S.trail[S.trail.length - 1].z, n = Math.ceil(cabs(csub(target, last)) / 0.04);
        for (let i = 1; i <= n; i++) push(cadd(last, [(target[0] - last[0]) * i / n, (target[1] - last[1]) * i / n])); },
    });
    const cross = (k, x, y, col) => { k.strokeStyle = col; k.lineWidth = 2.5; k.beginPath(); k.moveTo(x - 6, y - 6); k.lineTo(x + 6, y + 6); k.moveTo(x + 6, y - 6); k.lineTo(x - 6, y + 6); k.stroke(); };
    function draw() {
      const c = SHEETS[S.f], { k, a, b, narrow } = panes(cv, { frac: 0.46, wide: 0.5, narrow: 1.75 });
      B = sqIn(a, 2.3); planeGrid(k, B, 1);
      const sheetCol = i => [C.accent, C.data, C.good, C.bad, alpha(C.ink, 0.8)][((i % 5) + 5) % 5];
      // cuts
      k.setLineDash([6, 4]); k.strokeStyle = alpha(C.bad, 0.8); k.lineWidth = 2;
      c.cuts.forEach(([p, q]) => { k.beginPath(); k.moveTo(B.X(p[0]), B.Y(p[1])); k.lineTo(B.X(q[0]), B.Y(q[1])); k.stroke(); }); k.setLineDash([]);
      // trail coloured by sheet
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.size, B.size); k.clip(); k.lineWidth = 2.4;
      for (let i = 1; i < S.trail.length; i++) { const p = S.trail[i - 1], q = S.trail[i]; k.strokeStyle = sheetCol(q.sh); k.beginPath(); k.moveTo(B.X(p.z[0]), B.Y(p.z[1])); k.lineTo(B.X(q.z[0]), B.Y(q.z[1])); k.stroke(); }
      k.restore();
      c.bps.forEach(bp => cross(k, B.X(bp[0]), B.Y(bp[1]), C.bad));
      const cur = S.trail[S.trail.length - 1];
      dot(k, B.X(cur.z[0]), B.Y(cur.z[1]), 9, sheetCol(cur.sh), C.panel, 2);
      label(k, "z-plane", B.left + 6, B.top + 16, { size: 11 });
      // stacked sheets, oblique view
      const shown = S.f === "log" ? [-2, -1, 0, 1, 2] : [...Array(c.n).keys()];
      const ns = shown.length, dep = Math.min(b.h * 0.3, 90, (b.h - 50) / (ns * 0.9)), gap = ns > 1 ? Math.min(dep * 1.15, (b.h - 50 - dep) / (ns - 1)) : 0;
      const sw = Math.min(b.w * 0.6, narrow ? 230 : 280), sk = sw * 0.3, ox = b.x + (b.w - sw - sk) / 2, base = b.y + (b.h + (ns - 1) * gap + dep) / 2 + 6;
      const P = (z, i) => { const row = ns - 1 - shown.indexOf(i); return [ox + (z[0] + 2.3) / 4.6 * sw + (z[1] + 2.3) / 4.6 * sk, base - row * gap - (z[1] + 2.3) / 4.6 * dep]; };
      shown.forEach(i => { const q = [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]].map(z => P(z, i)), on = i === cur.sh;
        k.fillStyle = alpha(sheetCol(i), on ? 0.2 : 0.07); k.strokeStyle = alpha(sheetCol(i), on ? 0.9 : 0.45); k.lineWidth = on ? 1.6 : 1;
        k.beginPath(); q.forEach(([x, y], j) => j ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); k.fill(); k.stroke();
        k.setLineDash([4, 3]); k.strokeStyle = alpha(C.bad, 0.75); c.cuts.forEach(([p0, p1]) => { const [x0, y0] = P(p0, i), [x1, y1] = P(p1, i); k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); }); k.setLineDash([]);
        const [lx, ly] = P([2.3, -2.3], i); label(k, `sheet ${i}`, lx + 6, ly + 4, { size: 11, color: on ? C.ink : C.muted });
        // the recent trail on this sheet
        k.strokeStyle = sheetCol(i); k.lineWidth = 1.8; k.beginPath(); let pen = false;
        S.trail.slice(-500).forEach(t => { if (t.sh !== i) { pen = false; return; } const [x, y] = P(t.z, i); pen ? k.lineTo(x, y) : k.moveTo(x, y); pen = true; }); k.stroke();
      });
      if (shown.includes(cur.sh)) { const [x, y] = P(cur.z, cur.sh); dot(k, x, y, 6, sheetCol(cur.sh), C.panel, 2); }
      label(k, S.f === "log" ? "sheets −2 … 2 of infinitely many" : `${c.n} sheets, glued across the cut`, b.x + 4, b.y + 14, { size: 11 });
      // winding numbers round each branch point
      const wind = c.bps.map(bp => { let t = 0; for (let i = 1; i < S.trail.length; i++) { const d = carg(csub(S.trail[i].z, bp)) - carg(csub(S.trail[i - 1].z, bp)); t += Math.atan2(Math.sin(d), Math.cos(d)); } return t / (2 * Math.PI); });
      const wtxt = c.bps.map((bp, i) => `round ${fmt(bp[0], 0).replace("-", "−")}: ${fmt(wind[i], 2)}`).join(", ");
      const why = { sqrt: "Each loop round 0 crosses the cut once and moves you to the other sheet; two loops bring you back. The big loop also goes round 0, so it too swaps the sheets (∞ is the other branch point).",
        cbrt: "Each loop round 0 moves you up one sheet, mod 3: the sheets are cyclically permuted.",
        sq2: "A loop round +1 alone swaps the sheets, but the big loop goes round both branch points and the two sign changes cancel, so you come back to the sheet you started on. That is why the cut can join −1 to +1 and ∞ is not a branch point.",
        log: "Each loop round 0 adds 2πi and climbs one sheet; you never come back, so the surface has infinitely many sheets (it is a helicoid, and exp maps ℂ onto it)." }[S.f];
      out.innerHTML = `${c.name}: drag the point or press a loop button. Winding (${wtxt}). Now on <b>sheet ${cur.sh}</b>, value <b>${cs(cur.w)}</b>; the principal branch gives ${cs(princ(S.f, cur.z))}. ${why}`;
    }
    return { el: root, tick(dt) { if (S.queue.length && dt > 0) { const n = Math.max(1, Math.round(dt / 16)); S.queue.splice(0, n).forEach(push); } draw(); } };
  });

  // ---------- Riemann surfaces · Riemann–Hurwitz for wⁿ = (z − a₁)…(z − a_k) ----------
  const gcdI = (a, b) => b ? gcdI(b, a % b) : Math.abs(a);
  L.register("pm-hurwitz", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 2, k: 4, pts: [] };
    const seed = () => { S.pts = []; for (let i = 0; i < 8; i++) { const t = 2 * Math.PI * i / 8 + 0.35, r = 1.1 + 0.45 * ((i * 5) % 3) / 2; S.pts.push([r * Math.cos(t), r * Math.sin(t)]); } };
    seed();
    knobs(root, S, 0);
    wire(root, S, { reset: seed }, () => {});
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; for (let i = 0; i < Math.round(S.k); i++) if (Math.hypot(B.X(S.pts[i][0]) - x, B.Y(S.pts[i][1]) - y) < 20) return i + 1; return null; },
      move: (i, x, y) => { const [u, v] = B.inv(x, y); S.pts[i - 1] = [Math.max(-2.1, Math.min(2.1, u)), Math.max(-2.1, Math.min(2.1, v))]; },
    });
    function draw() {
      const n = Math.round(S.n), kk = Math.round(S.k), { k, a, b, narrow } = panes(cv, { frac: 0.46, wide: 0.5, narrow: 1.8 });
      B = sqIn(a, 2.3); planeGrid(k, B, 1);
      const pts = S.pts.slice(0, kk), ginf = gcdI(n, kk), einf = n / ginf;
      // ramification: each finite a_i has e = n (one point above it); ∞ has n/gcd(n,k) sheets meeting at each of gcd(n,k) points
      const R = kk * (n - 1) + (n - ginf), chi = -2 * n + R, g = 1 + chi / 2;
      // draw cuts from each branch point outward when ∞ is ramified, else pair them up
      const order = pts.map((p, i) => i).sort((i, j) => carg(pts[i]) - carg(pts[j]));
      k.setLineDash([5, 4]); k.strokeStyle = alpha(C.bad, 0.7); k.lineWidth = 1.8;
      if (einf === 1 && n === 2) for (let i = 0; i + 1 < order.length; i += 2) { const p = pts[order[i]], q = pts[order[i + 1]]; k.beginPath(); k.moveTo(B.X(p[0]), B.Y(p[1])); k.lineTo(B.X(q[0]), B.Y(q[1])); k.stroke(); }
      else pts.forEach(p => { const r = cabs(p) || 1, f = 2.3 / r * 1.5; k.beginPath(); k.moveTo(B.X(p[0]), B.Y(p[1])); k.lineTo(B.X(Math.max(-2.3, Math.min(2.3, p[0] * f))), B.Y(Math.max(-2.3, Math.min(2.3, p[1] * f)))); k.stroke(); });
      k.setLineDash([]);
      pts.forEach((p, i) => { dot(k, B.X(p[0]), B.Y(p[1]), 8, C.bad, C.panel, 2); label(k, `a${"₁₂₃₄₅₆₇₈"[i]}`, B.X(p[0]) + 10, B.Y(p[1]) - 8, { size: 11, color: C.ink }); });
      label(k, `${n} sheets over the z-sphere`, B.left + 6, B.top + 16, { size: 11 });
      // the surface: a genus-g blob, holes in rows of up to 6
      const per = 6, rows = Math.max(1, Math.ceil(g / per)), cols = Math.max(1, Math.min(g, per));
      const sc = g <= 1 ? 1.8 : g <= 3 ? 1.4 : 1;
      const bw = Math.min(b.w - 20, 70 * sc + cols * 46 * sc), bh = Math.min(b.h * (narrow ? 0.34 : 0.5), 50 * sc + rows * 38 * sc), bx = b.x + (b.w - bw) / 2, by = b.y + (narrow ? 26 : 40);
      k.fillStyle = alpha(C.data, 0.12); k.strokeStyle = alpha(C.data, 0.85); k.lineWidth = 1.6;
      k.beginPath(); k.ellipse(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 0, 0, 2 * Math.PI); k.fill(); k.stroke();
      for (let h = 0; h < Math.max(0, g); h++) {
        const r = Math.floor(h / per), cc = h % per, inRow = Math.min(per, g - r * per);
        const hx = bx + bw / 2 + (cc - (inRow - 1) / 2) * 40 * sc, hy = by + bh / 2 + (r - (rows - 1) / 2) * 34 * sc;
        k.strokeStyle = alpha(C.data, 0.9); k.lineWidth = 1.4;
        k.beginPath(); k.ellipse(hx, hy - 2 * sc, 13 * sc, 6 * sc, 0, 0.15 * Math.PI, 0.85 * Math.PI); k.stroke();
        k.beginPath(); k.ellipse(hx, hy + 6 * sc, 10 * sc, 5 * sc, 0, 1.15 * Math.PI, 1.85 * Math.PI); k.stroke();
      }
      const ty = by + bh + 26, lx = b.x + 8;
      label(k, `wⁿ = (z − a₁)⋯(z − aₖ),  n = ${n}, k = ${kk}`, lx, ty, { size: 12, color: C.ink });
      label(k, `ramification: ${kk} × (${n} − 1) at the aᵢ,`, lx, ty + 20, { size: 11 });
      label(k, n - ginf ? `plus ${n} − ${ginf} = ${n - ginf} at ∞` : "none at ∞", lx, ty + 36, { size: 11 });
      label(k, `2g − 2 = ${n}·(−2) + ${R} = ${chi}`, lx, ty + 58, { size: 12, color: C.ink });
      label(k, `genus g = ${g}`, lx, ty + 84, { size: 15, color: C.accent });
      out.innerHTML = `Riemann–Hurwitz: an n-sheeted branched cover of the sphere has χ = n·χ(S²) − Σ(eₚ − 1), so 2g − 2 = −2n + Σ(eₚ − 1). Over each aᵢ all ${n} sheets meet (eₚ = ${n}); over ∞ the sheets meet in ${ginf} point${ginf > 1 ? "s" : ""} of ${einf} sheet${einf > 1 ? "s" : ""} each, because gcd(n, k) = ${ginf}. Total ${R}, so <b>g = ${g}</b>.` +
        (n === 2 ? ` For n = 2 this is the hyperelliptic formula g = ⌈k/2⌉ − 1: ${kk % 2 ? `k is odd, so ∞ is a branch point too and the ${kk + 1} branch points pair up` : `the ${kk} branch points pair up along the cuts`}.` : "") +
        (n === kk ? ` With n = k this is (a projective model of) the Fermat curve xⁿ + yⁿ = 1, of genus (n − 1)(n − 2)/2 = ${(n - 1) * (n - 2) / 2}.` : "") + ` Drag the aᵢ: the genus doesn't move.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
