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
})();
