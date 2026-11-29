// Scenes for the precalculus chapters: number systems, algebra, functions, polynomials, exponentials and logarithms.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, controls and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, curve, path } = L;

  // ---------- helpers ----------
  const clip = (k, B) => { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); };
  const nice = v => { const e = 10 ** Math.floor(Math.log10(Math.abs(v) || 1)), m = Math.abs(v) / e; return Math.sign(v) * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
  const ticks = (lo, hi, n = 4) => { const s = nice((hi - lo) / n), r = []; for (let t = Math.ceil(lo / s) * s; t <= hi + 1e-12; t += s) r.push(+t.toPrecision(10)); return r; };
  const tf = v => Math.abs(v) >= 1e4 || (Math.abs(v) < 0.01 && v !== 0) ? v.toExponential(0) : String(+v.toPrecision(4));
  const ex = (v, d = 2) => !isFinite(v) ? "—" : v === 0 ? "0" : Math.abs(v) >= 0.001 && Math.abs(v) < 1e5 ? String(+v.toPrecision(d + 2)) : v.toExponential(d);
  const sgn = v => (v < 0 ? "− " : "+ ") + Math.abs(v);
  const fac = r => Math.abs(r) < 1e-9 ? "x" : `(x ${sgn(+(-r).toFixed(2))})`;
  // A label on a soft background so it stays readable over lines.
  const tag = (k, text, x, y, color, size = 12) => { k.font = `${size}px ${C.mono}`; const w = k.measureText(text).width; k.fillStyle = alpha(C.panel, 0.85); k.fillRect(x - 3, y - size, w + 6, size + 5); label(k, text, x, y, { size, color }); };
  // A box with equal units on both axes, centred on (cx, cy), filling pane p (or the canvas).
  const sq = (p, cx, cy, half, pad = 14) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), ox = p.x + p.w / 2, oy = p.y + p.h / 2;
    const hx = (p.w / 2 - pad) / s, hy = (p.h / 2 - pad) / s;
    return { s, X: x => ox + (x - cx) * s, Y: y => oy - (y - cy) * s, inv: (px, py) => [cx + (px - ox) / s, cy - (py - oy) / s], left: ox - hx * s, top: oy - hy * s, width: 2 * hx * s, height: 2 * hy * s, x0: cx - hx, x1: cx + hx, y0: cy - hy, y1: cy + hy };
  };
  // Light grid and axes through the origin in an equal-unit box.
  const grid = (k, B, step = 1, lab = true) => {
    k.lineWidth = 1;
    for (let x = Math.ceil(B.x0 / step) * step; x <= B.x1 + 1e-9; x += step) { k.strokeStyle = Math.abs(x) < 1e-9 ? alpha(C.ink, 0.55) : alpha(C.line, 0.55); k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); }
    for (let y = Math.ceil(B.y0 / step) * step; y <= B.y1 + 1e-9; y += step) { k.strokeStyle = Math.abs(y) < 1e-9 ? alpha(C.ink, 0.55) : alpha(C.line, 0.55); k.beginPath(); k.moveTo(B.left, B.Y(y)); k.lineTo(B.left + B.width, B.Y(y)); k.stroke(); }
    if (!lab) return;
    const st = step * Math.max(1, Math.round(40 / (B.s * step)));
    for (let x = Math.ceil(B.x0 / st) * st; x <= B.x1; x += st) if (Math.abs(x) > 1e-9 && B.X(x) > B.left + 8 && B.X(x) < B.left + B.width - 8) label(k, tf(x), B.X(x), Math.min(B.top + B.height - 4, Math.max(B.top + 12, B.Y(0) + 13)), { align: "center", size: 10 });
    for (let y = Math.ceil(B.y0 / st) * st; y <= B.y1; y += st) if (Math.abs(y) > 1e-9 && B.Y(y) > B.top + 8 && B.Y(y) < B.top + B.height - 8) label(k, tf(y), Math.min(B.left + B.width - 4, Math.max(B.left + 16, B.X(0) - 5)), B.Y(y), { align: "right", base: "middle", size: 10 });
  };
  const intOut = (root, S, key) => { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = String(Math.round(S[key])); };
  const inside = (B, x, y) => B && x >= B.left && x <= B.left + B.width && y >= B.top && y <= B.top + B.height;
  // Polynomials as coefficient arrays, lowest power first.
  const pmul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  const fromRoots = (rs, lead = 1) => rs.reduce((p, r) => pmul(p, [-r, 1]), [lead]);
  const peval = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
  const pdiv = (n, d) => { // quotient and remainder of n / d
    n = n.slice(); const q = Array(Math.max(1, n.length - d.length + 1)).fill(0);
    for (let i = n.length - d.length; i >= 0; i--) { const t = n[i + d.length - 1] / d[d.length - 1]; q[i] = t; for (let j = 0; j < d.length; j++) n[i + j] -= t * d[j]; }
    return { q, r: n.slice(0, Math.max(1, d.length - 1)) };
  };
  const ptext = (c, v = "x", d = 2) => {
    const parts = [];
    for (let i = c.length - 1; i >= 0; i--) {
      const a = +c[i].toFixed(d); if (Math.abs(a) < 10 ** -d / 2) continue;
      const m = Math.abs(a), coef = (m === 1 && i > 0) ? "" : String(m), pw = i === 0 ? "" : i === 1 ? v : `${v}${"⁰¹²³⁴⁵⁶⁷⁸⁹"[i]}`;
      parts.push([a < 0 ? "−" : "+", coef + pw]);
    }
    if (!parts.length) return "0";
    return parts.map(([s, t], i) => i === 0 ? (s === "−" ? "−" + t : t) : ` ${s} ${t}`).join("");
  };

  // ---------- number systems · zooming into the real line ----------
  // Each row is the previous row's highlighted tenth, blown up to full width: the decimal expansion as nested intervals.
  const longDiv = (p, q, n) => { let s = "", r = p % q; for (let i = 0; i < n; i++) { r *= 10; s += Math.floor(r / q); r %= q; } return s; };
  const NUMS = {
    sev: { name: "1/7", I: "0", D: longDiv(1, 7, 24), v: 1 / 7, note: "1/7 = 0.142857 142857 …: long division by 7 has only 7 possible remainders, so the digits must repeat, here with period 6." },
    rt2: { name: "√2", I: "1", D: "414213562373095048801688", v: Math.SQRT2, note: "√2 = 1.41421356…: the digits never settle into a cycle, because a repeating decimal is a fraction and √2 is not one." },
    pi: { name: "π", I: "3", D: "141592653589793238462643", v: Math.PI, note: "π = 3.14159265…: irrational (Lambert, 1761), so no period. Each row pins π inside an interval one tenth as wide." },
    nines: { name: "0.999…", I: "0", D: "999999999999999999999999", v: 1, note: "0.999… : every row's highlighted cell is [0.99…9, 1], and the only number inside all of them is 1. So 0.999… = 1: one real number, two decimal names." },
    tt: { name: "22/7", I: "3", D: longDiv(1, 7, 24), v: 22 / 7, note: "22/7 = 3.142857…: agrees with π to two decimals, then the rows split apart. Every fraction's decimal repeats; 22/7's period is 6." },
  };
  const decStr = (I, D, j) => { // left endpoint of the level-j cell, and the right endpoint, as decimal strings
    const L0 = BigInt(I + D.slice(0, j)), R0 = L0 + 1n, f = b => { const s = b.toString().padStart(j + 1, "0"); return j ? s.slice(0, s.length - j) + "." + s.slice(s.length - j) : s; };
    return [f(L0), f(R0)];
  };
  L.register("pc-zoom", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { num: "rt2", z: 3 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.05);
      const N = NUMS[S.num], z = Math.round(S.z), j0 = Math.max(0, z - 3), rows = z - j0 + 1;
      const padX = Math.min(70, W * 0.12), rh = (H - 30) / rows, cellH = Math.min(34, rh * 0.42);
      label(k, W < 600 ? `zooming into ${N.name}, a tenth per row` : `zooming into ${N.name}: each row is one tenth of the row above`, 8, 16, { size: 12, color: C.ink });
      for (let r = 0; r < rows; r++) {
        const j = j0 + r, y = 30 + r * rh + (rh - cellH) * 0.35, x0 = padX, w = W - 2 * padX;
        const d = +N.D[j], frac = S.num === "nines" ? 1 : parseFloat("0." + N.D.slice(j));
        for (let c = 0; c < 10; c++) {
          const cx = x0 + w * c / 10, on = c === d;
          k.fillStyle = on ? alpha(C.accent, 0.28) : alpha(C.data, c % 2 ? 0.06 : 0.12); k.fillRect(cx, y, w / 10, cellH);
          k.strokeStyle = alpha(C.ink, on ? 0.8 : 0.25); k.lineWidth = on ? 1.6 : 1; k.strokeRect(cx, y, w / 10, cellH);
          if (w / 10 > 14) label(k, String(c), cx + w / 20, y + cellH / 2 + 1, { align: "center", base: "middle", size: 11, color: on ? C.ink : C.muted });
        }
        const [ls, rs] = decStr(N.I, N.D, j), fs = W < 600 ? 10 : 11;
        label(k, ls, x0, y + cellH + 14, { align: "left", size: fs, color: C.ink });
        label(k, rs, x0 + w, y + cellH + 14, { align: "right", size: fs, color: C.ink });
        label(k, `width 10${j ? "⁻" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[j] : "⁰"}`, x0 + w / 2, y + cellH + 14, { align: "center", size: 10 });
        k.fillStyle = C.ink; k.beginPath(); k.moveTo(x0 + w * frac, y + cellH - 7); k.lineTo(x0 + w * frac - 5, y + cellH + 1); k.lineTo(x0 + w * frac + 5, y + cellH + 1); k.closePath(); k.fill();
        if (r < rows - 1) { // a funnel from the highlighted cell to the next row
          const ny = 30 + (r + 1) * rh + (rh - cellH) * 0.35;
          k.fillStyle = alpha(C.accent, 0.09); k.beginPath();
          k.moveTo(x0 + w * d / 10, y + cellH); k.lineTo(x0 + w * (d + 1) / 10, y + cellH); k.lineTo(x0 + w, ny); k.lineTo(x0, ny); k.closePath(); k.fill();
        }
      }
      const digits = N.I + "." + N.D.slice(0, z + 1);
      out.innerHTML = `${N.name} = <b>${digits}</b>… · the last row pins it in an interval of width 10<sup>−${z + 1}</sup><br>${N.note}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- number systems · how well fractions approximate ----------
  const TARGETS = {
    rt2: { name: "√2", v: Math.SQRT2 }, pi: { name: "π", v: Math.PI }, e: { name: "e", v: Math.E },
    phi: { name: "φ = (1 + √5)/2", v: (1 + Math.sqrt(5)) / 2 }, frac: { name: "17/12 (a rational)", v: 17 / 12 },
  };
  const contFrac = (x, n = 8) => { const a = []; for (let i = 0; i < n; i++) { const f = Math.floor(x + 1e-12); a.push(f); const r = x - f; if (r < 1e-9) break; x = 1 / r; } return a; };
  const convergents = a => { let [p0, q0, p1, q1] = [1, 0, a[0], 1]; const r = [[p1, q1]]; for (let i = 1; i < a.length; i++) { [p0, q0, p1, q1] = [p1, q1, a[i] * p1 + p0, a[i] * q1 + q0]; r.push([p1, q1]); } return r; };
  L.register("pc-ratapprox", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: "pi", lq: 2 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.95);
      const T = TARGETS[S.t], Q = Math.max(1, Math.round(10 ** S.lq)), Qmax = 1000;
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, 0, 3, -9, 0, 54, 26, 14, 40);
      axes(k, B, { xs: [0, 1, 2, 3], fx: v => ["1", "10", "100", "1000"][v], ys: [0, -2, -4, -6, -8], fy: v => v === 0 ? "1" : `10${"⁻" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[-v]}`, grid: true, xl: "denominator q (log scale)" });
      label(k, W < 600 ? `|${T.name.split(" ")[0]} − p/q|, nearest p` : `|${T.name.split(" ")[0]} − p/q| for the nearest p, each q`, B.left + 4, 15, { size: 12, color: C.ink });
      // reference lines 1/(2q) and 1/q²
      path(k, B, [[0, Math.log10(0.5)], [3, Math.log10(0.5) - 3]], alpha(C.muted, 0.9), 1.4, [5, 4]);
      path(k, B, [[0, 0], [3, -6]], alpha(C.class1 || C.data, 0.9), 1.6, [2, 3]);
      label(k, W < 600 ? "1/(2q)" : "1/(2q): always", B.X(W < 600 ? 1.9 : 2.15), B.Y(Math.log10(0.5) - (W < 600 ? 1.9 : 2.15)) - 8, { size: 10, color: C.muted });
      label(k, "1/q²", B.X(2.62), B.Y(-5.24) - 8, { size: 10, color: C.class1 || C.data });
      let best = Infinity, bestPQ = null, under = 0;
      for (let q = 1; q <= Qmax; q++) {
        const p = Math.round(T.v * q), e = Math.abs(T.v - p / q), on = q <= Q;
        const ly = e < 1e-12 ? -9 : Math.max(-9, Math.log10(e));
        if (on && e < 1 / (q * q)) under++;
        const rec = on && e < best - 1e-15;
        if (rec) { best = e; bestPQ = [p, q]; }
        if (!on) continue;
        if (rec) dot(k, B.X(Math.log10(q)), B.Y(ly), 4.5, C.accent, C.panel, 1.2);
        else if (q < 300 || q % 2 === 0) { k.fillStyle = alpha(C.data, 0.45); k.fillRect(B.X(Math.log10(q)) - 1, B.Y(ly) - 1, 2.2, 2.2); }
      }
      const cvs = convergents(contFrac(T.v, 9)).filter(([, q]) => q <= Q && q > 1);
      cvs.forEach(([p, q], i) => { const e = Math.abs(T.v - p / q), ly = e < 1e-12 ? -9 : Math.max(-9, Math.log10(e)); label(k, `${p}/${q}`, B.X(Math.log10(q)) + (i % 2 ? 7 : -7), B.Y(ly) + (i % 2 ? 14 : -8), { align: i % 2 ? "left" : "right", size: 11, color: C.ink }); });
      k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(Math.log10(Q)), B.top); k.lineTo(B.X(Math.log10(Q)), B.top + B.height); k.stroke(); k.setLineDash([]);
      const cf = contFrac(T.v, S.t === "frac" ? 6 : 7), cv2 = convergents(cf).filter(([, q]) => q <= Qmax).slice(0, 6);
      const exact = best < 1e-12;
      out.innerHTML = `best with q ≤ <b>${Q}</b>: <b>${bestPQ[0]}/${bestPQ[1]}</b> = ${(bestPQ[0] / bestPQ[1]).toPrecision(10)}, error <b>${exact ? "0 (exact)" : ex(best, 2)}</b> · ${under} denominators beat 1/q²` +
        `<br>continued fraction [${cf[0]}; ${cf.slice(1).join(", ")}${S.t === "frac" ? "" : ", …"}] · convergents ${cv2.map(([p, q]) => q === 1 ? p : `${p}/${q}`).join(", ")}` +
        (S.t === "frac" ? ` · a rational number is hit exactly, and then nothing is closer.` : S.t === "phi" ? ` · all 1s: φ is the hardest number to approximate.` : S.t === "pi" ? ` · 355/113 is right to 6 decimals because the next term, 292, is huge.` : ``);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- algebra · completing the square ----------
  L.register("pc-square", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { b: 7, c: 60 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, a, b: pb } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.5 });
      const bb = S.b, cc = S.c, h = bb / 2, disc = bb * bb + 4 * cc, x1 = -h + Math.sqrt(Math.max(0, h * h + cc)), x2 = -h - Math.sqrt(Math.max(0, h * h + cc));
      // left: the geometric picture, x² + bx = c with x the positive root
      label(k, "x² + bx = c, as areas", a.x + 6, a.y + 15, { size: 12, color: C.ink });
      if (bb > 0 && cc > 0) {
        const side = x1 + h, sc = (Math.min(a.w, a.h) - 70) / side, ox = a.x + (a.w - side * sc) / 2, oy = a.y + 34;
        const R = (x, y, w, hh, fill, txt) => { k.fillStyle = fill; k.fillRect(ox + x * sc, oy + y * sc, w * sc, hh * sc); k.strokeStyle = alpha(C.ink, 0.7); k.lineWidth = 1.2; k.strokeRect(ox + x * sc, oy + y * sc, w * sc, hh * sc); if (txt && w * sc > 34 && hh * sc > 16) label(k, txt, ox + (x + w / 2) * sc, oy + (y + hh / 2) * sc, { align: "center", base: "middle", size: 11, color: C.ink }); };
        R(0, 0, x1, x1, alpha(C.data, 0.3), "x²");
        R(x1, 0, h, x1, alpha(C.accent, 0.25), "(b/2)x");
        R(0, x1, x1, h, alpha(C.accent, 0.25), "(b/2)x");
        k.setLineDash([4, 3]); R(x1, x1, h, h, alpha(C.good, 0.22), "(b/2)²"); k.setLineDash([]);
        label(k, `x = ${fmt(x1, 3)}`, ox + x1 * sc / 2, oy - 6, { align: "center", size: 11, color: C.ink });
        label(k, `b/2 = ${fmt(h, 2)}`, ox + (x1 + h / 2) * sc, oy - 6, { align: "center", size: 11, color: C.ink });
        label(k, `big square: (x + b/2)² = c + (b/2)² = ${fmt(cc + h * h, 2)}`, a.x + 6, oy + side * sc + 20, { size: 11, color: C.ink });
      } else {
        label(k, "the picture needs b > 0 and c > 0;", a.x + 6, a.y + 50, { size: 12 });
        label(k, "the algebra on the right does not.", a.x + 6, a.y + 68, { size: 12 });
      }
      // right: the parabola y = x² + bx − c
      const cx = -h, half = Math.max(6, disc >= 0 ? 1.25 * Math.sqrt(Math.max(0, h * h + cc)) : 0), B = boxIn(pb, cx - half, cx + half, Math.min(-1, -cc - h * h) - 1.5, Math.max(8, -cc - h * h + 10), 36, 24, 10, 30);
      const yv = -cc - h * h;
      axes(k, B, { xs: ticks(cx - half, cx + half, 4), fx: tf, ys: ticks(Math.min(-1, yv) - 1.5, Math.max(8, yv + 10), 4), fy: tf });
      label(k, "y = x² + bx − c", B.left + 4, pb.y + 15, { size: 12, color: C.ink });
      k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
      curve(k, B, x => x * x + bb * x - cc, cx - half, cx + half, C.data, 2.4, { n: 300 });
      k.setLineDash([3, 3]); k.strokeStyle = alpha(C.accent, 0.8); k.beginPath(); k.moveTo(B.X(cx), B.top); k.lineTo(B.X(cx), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(cx), B.Y(yv), 4.5, C.accent);
      if (disc >= 0) for (const r of [x1, x2]) if (r >= cx - half && r <= cx + half) dot(k, B.X(r), B.Y(0), 5, C.panel, C.good, 2.4);
      const rs = disc > 1e-9 ? `two roots x = ${fmt(x1, 3)} and ${fmt(x2, 3)}` : disc > -1e-9 ? `one double root x = ${fmt(x1, 3)}` : `no real roots: the vertex is above the axis (complex roots ${fmt(-h, 2)} ± ${fmt(Math.sqrt(-disc) / 2, 3)}i)`;
      out.innerHTML = `x² ${sgn(+bb.toFixed(1))}x − (${fmt(cc, 1)}) = (x ${sgn(+h.toFixed(2))})² − ${fmt(cc + h * h, 2)} · discriminant b² + 4c = <b>${fmt(disc, 2)}</b><br>${rs} · the vertex sits at x = −b/2, halfway between the roots.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- algebra · two equations, two unknowns ----------
  L.register("pc-system", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kk: 1.5, c: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const B = sq({ x: 0, y: 0, w: W, h: H }, 1, 1, 6);
      grid(k, B, 1);
      const kk = Math.abs(S.kk - 0.5) < 0.006 ? 0.5 : S.kk, c = S.c, det = 2 * kk - 1;
      // line 1: 2x + y = 4; line 2: x + k y = c
      const line = (a, b, cc, col, lw) => {
        if (Math.abs(b) > 1e-9) curve(k, B, x => (cc - a * x) / b, B.x0, B.x1, col, lw, { n: 2 });
        else { const x = cc / a; k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); }
      };
      line(2, 1, 4, C.data, 2.6); line(1, kk, c, C.accent, 2.6);
      tag(k, "2x + y = 4", B.left + 8, B.top + 16, C.data);
      tag(k, `x + ${fmt(kk, 2)}y = ${fmt(c, 2)}`, B.left + 8, B.top + 34, C.accent);
      let msg;
      if (Math.abs(det) < 1e-9) {
        msg = Math.abs(c - 2) < 0.02 ? `<b>det = 0 and the lines coincide</b>: infinitely many solutions, (x, 4 − 2x) for every x.` : `<b>det = 0 and the lines are parallel</b>: no solution. Elimination gives 0·y = ${fmt(c - 2, 2)}, which is false.`;
      } else {
        const x = (4 * kk - c) / det, y = (2 * c - 4) / det;
        if (x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1) dot(k, B.X(x), B.Y(y), 6, C.panel, C.ink, 2.4);
        const dx = Math.hypot(-1 / det, 2 / det) * 0.1;
        msg = `one solution (x, y) = (<b>${fmt(x, 3)}</b>, <b>${fmt(y, 3)}</b>)${x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1 ? "" : " (off the picture)"} · det = 2k − 1 = <b>${fmt(det, 3)}</b><br>elimination: (row 2) − ½(row 1) leaves (k − ½)y = c − 2. Nudge c by 0.1 and the solution moves by <b>${fmt(dx, 3)}</b>: the nearer det is to 0, the more the answer amplifies small errors.`;
      }
      out.innerHTML = msg;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- algebra · four means in one semicircle ----------
  L.register("pc-amgm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 7 }; const tot = 10;
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let G = null;
    L.drag(cv, { hit: (x, y) => G && Math.abs(x - G.X(S.a)) < 22 && Math.abs(y - G.Y(0)) < 30 ? "p" : null, move: (_, x) => { S.a = Math.max(0.05, Math.min(tot - 0.05, G.inv(x, 0)[0])); show(); } });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.85);
      const r = tot / 2, a = S.a, b = tot - a;
      const s = Math.min((W - 40) / tot, (H - 60) / (r * 1.08)), ox = (W - tot * s) / 2, oy = H - 34;
      G = { X: x => ox + x * s, Y: y => oy - y * s, inv: (px) => [(px - ox) / s] };
      const P = [a, 0], O = [r, 0], Q = [a, Math.sqrt(a * b)], T = [r, r];
      const am = r, gm = Math.sqrt(a * b), hm = 2 * a * b / tot, qm = Math.sqrt((a * a + b * b) / 2);
      // foot of the perpendicular from P to OQ
      const u = [(Q[0] - O[0]) / r, Q[1] / r], dd = (P[0] - O[0]) * u[0] + (P[1] - O[1]) * u[1], Hp = [O[0] + dd * u[0], O[1] + dd * u[1]];
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.6; k.beginPath(); k.arc(G.X(r), G.Y(0), r * s, Math.PI, 2 * Math.PI); k.stroke();
      k.beginPath(); k.moveTo(G.X(0), G.Y(0)); k.lineTo(G.X(tot), G.Y(0)); k.stroke();
      const seg = (p, q, col, lw = 3, dash = null) => { k.strokeStyle = col; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(G.X(p[0]), G.Y(p[1])); k.lineTo(G.X(q[0]), G.Y(q[1])); k.stroke(); k.setLineDash([]); };
      seg(O, Q, alpha(C.ink, 0.35), 1.2, [4, 3]);
      seg(O, T, C.accent, 3); seg(P, Q, C.data, 3); seg(Q, Hp, C.good, 3); seg(P, T, C.ink, 2, [6, 3]); seg(P, Hp, alpha(C.ink, 0.35), 1.2, [2, 3]);
      dot(k, G.X(a), G.Y(0), 7, C.panel, C.ink, 2.4);
      label(k, `a = ${fmt(a, 2)}`, G.X(a / 2), G.Y(0) + 18, { align: "center", size: 11, color: C.ink });
      label(k, `b = ${fmt(b, 2)}`, G.X(a + b / 2), G.Y(0) + 18, { align: "center", size: 11, color: C.ink });
      const tag = (txt, p, col, dx = 8, al = "left") => label(k, txt, G.X(p[0]) + dx, G.Y(p[1]), { size: 12, color: col, align: al, base: "middle" });
      tag("AM", [r, r * 0.55], C.accent, a > r ? -8 : 8, a > r ? "right" : "left");
      tag("GM", [a, gm * 0.5], C.data, a > r ? 8 : -8, a > r ? "left" : "right");
      tag("HM", [(Q[0] + Hp[0]) / 2, (Q[1] + Hp[1]) / 2], C.good, a > r ? 8 : -8, a > r ? "left" : "right");
      tag("QM", [r + (a - r) * 0.25, r * 0.78], C.ink, a > r ? 8 : -8, a > r ? "left" : "right");
      out.innerHTML = `drag the point that splits the diameter into a and b · HM = 2ab/(a + b) = <b>${fmt(hm, 3)}</b> ≤ GM = √(ab) = <b>${fmt(gm, 3)}</b> ≤ AM = (a + b)/2 = <b>${fmt(am, 3)}</b> ≤ QM = √((a² + b²)/2) = <b>${fmt(qm, 3)}</b>` +
        `<br>AM is a radius, GM a half-chord (never longer than a radius), HM a leg inside GM's right triangle, QM the hypotenuse over AM. All four meet only at a = b.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- functions · shifting and stretching a graph ----------
  const BASE = {
    sq: { name: "x²", f: x => x * x }, abs: { name: "|x|", f: Math.abs }, sin: { name: "sin x", f: Math.sin },
    sqrt: { name: "√x", f: x => x < 0 ? NaN : Math.sqrt(x) }, exp: { name: "2ˣ", f: x => 2 ** x }, recip: { name: "1/x", f: x => Math.abs(x) < 1e-6 ? NaN : 1 / x },
  };
  L.register("pc-transform", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "sq", a: 1, b: 1, h: 0, k: 0 };
    const show = knobs(root, S, 2);
    wire(root, S, { reset: () => { Object.assign(S, { a: 1, b: 1, h: 0, k: 0 }); show(); } }, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const B = sq({ x: 0, y: 0, w: W, h: H }, 0, 0, 5.5);
      grid(k, B, 1);
      const F = BASE[S.fn], b = Math.abs(S.b) < 0.1 ? (S.b < 0 ? -0.1 : 0.1) : S.b, g = x => S.a * F.f(b * (x - S.h)) + S.k;
      const cut = f => x => { const y = f(x); return Math.abs(y) > 60 ? NaN : y; };
      curve(k, B, cut(F.f), B.x0, B.x1, alpha(C.muted, 0.8), 1.8, { n: 600, dash: [5, 4] });
      curve(k, B, cut(g), B.x0, B.x1, C.accent, 2.8, { n: 900 });
      // track one point: (1, f(1)) on the base graph
      const x0 = S.fn === "recip" || S.fn === "sqrt" ? 1 : 1, p0 = [x0, F.f(x0)], p1 = [S.h + x0 / b, S.k + S.a * F.f(x0)];
      dot(k, B.X(p0[0]), B.Y(p0[1]), 4.5, C.panel, C.muted, 2);
      if (p1[1] > B.y0 && p1[1] < B.y1 && p1[0] > B.x0 && p1[0] < B.x1) { k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(p0[0]), B.Y(p0[1])); k.lineTo(B.X(p1[0]), B.Y(p1[1])); k.stroke(); k.setLineDash([]); dot(k, B.X(p1[0]), B.Y(p1[1]), 5.5, C.panel, C.accent, 2.6); }
      tag(k, `y = ${F.name} (dashed)`, B.left + 8, B.top + 16, C.muted);
      const inner = S.fn === "exp" ? "2^(…)" : F.name;
      tag(k, `y = ${fmt(S.a, 2)}·f(${fmt(b, 2)}${fac(S.h)}) ${sgn(+S.k.toFixed(2))}`, B.left + 8, B.top + 34, C.accent);
      out.innerHTML = `g(x) = a·f(b(x − h)) + k with f(x) = ${F.name}. The point (1, f(1)) moves to (h + 1/b, k + a·f(1)) = (<b>${fmt(p1[0], 2)}</b>, <b>${fmt(p1[1], 2)}</b>).` +
        `<br>Changes inside f act on x and run backwards: b = 2 squeezes the graph to half width, h = 2 moves it right. Changes outside act on y as written. ${S.a < 0 ? "a < 0 flips it over the x-axis. " : ""}${b < 0 ? "b < 0 flips it over the y-axis. " : ""}${inner === "2^(…)" ? "For 2ˣ a horizontal shift is a vertical stretch: 2^(x − h) = 2^(−h)·2ˣ." : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- functions · inverses as reflections ----------
  const INV = {
    lin: { name: "f(x) = 2x + 1", f: x => 2 * x + 1, inv: y => [(y - 1) / 2], d: [-12, 12], txt: "f⁻¹(y) = (y − 1)/2" },
    cube: { name: "f(x) = x³", f: x => x ** 3, inv: y => [Math.cbrt(y)], d: [-12, 12], txt: "f⁻¹(y) = ∛y" },
    exp: { name: "f(x) = eˣ", f: Math.exp, inv: y => y > 0 ? [Math.log(y)] : [], d: [-12, 12], txt: "f⁻¹(y) = ln y, defined for y > 0 only" },
    sq: { name: "f(x) = x² on all of ℝ", f: x => x * x, inv: y => y > 0 ? [Math.sqrt(y), -Math.sqrt(y)] : y === 0 ? [0] : [], d: [-12, 12], txt: "no inverse: f(2) = f(−2), so f⁻¹(4) would need two values" },
    sqh: { name: "f(x) = x² on x ≥ 0", f: x => x < 0 ? NaN : x * x, inv: y => y >= 0 ? [Math.sqrt(y)] : [], d: [0, 12], txt: "restricted to x ≥ 0 it is one-to-one: f⁻¹(y) = √y" },
    sin: { name: "f(x) = sin x on [−π/2, π/2]", f: x => Math.abs(x) > Math.PI / 2 ? NaN : Math.sin(x), inv: y => Math.abs(y) <= 1 ? [Math.asin(y)] : [], d: [-Math.PI / 2, Math.PI / 2], txt: "f⁻¹ = arcsin, defined on [−1, 1]" },
  };
  L.register("pc-inverse", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "exp", c: 2 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let G = null;
    L.drag(cv, { hit: (x, y) => G && Math.abs(y - G.Y(S.c)) < 14 && inside(G, x, y) ? "c" : null, move: (_, x, y) => { S.c = Math.max(G.y0 + 0.1, Math.min(G.y1 - 0.1, G.inv(x, y)[1])); show(); } });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const B = sq({ x: 0, y: 0, w: W, h: H }, 0, 0, 4.2); G = B;
      grid(k, B, 1);
      const F = INV[S.fn], cut = f => x => { const y = f(x); return Math.abs(y) > 50 ? NaN : y; };
      curve(k, B, x => x, B.x0, B.x1, alpha(C.ink, 0.45), 1.2, { n: 2, dash: [4, 4] });
      label(k, "y = x", B.X(Math.min(B.x1, B.y1) - 0.9), B.Y(Math.min(B.x1, B.y1) - 0.5), { size: 11 });
      curve(k, B, cut(F.f), Math.max(B.x0, F.d[0]), Math.min(B.x1, F.d[1]), C.data, 2.8, { n: 600 });
      // the mirror image: points (f(t), t)
      const pts = []; for (let i = 0; i <= 1200; i++) { const t = F.d[0] + (F.d[1] - F.d[0]) * i / 1200, y = F.f(t); if (isFinite(y) && Math.abs(y) < 50) pts.push([y, t]); }
      const ok = S.fn !== "sq";
      path(k, B, pts, ok ? C.accent : alpha(C.bad, 0.8), 2.4, ok ? null : [6, 4]);
      // horizontal line test
      k.strokeStyle = alpha(C.ink, 0.7); k.lineWidth = 1.4; k.setLineDash([6, 3]); k.beginPath(); k.moveTo(B.left, B.Y(S.c)); k.lineTo(B.left + B.width, B.Y(S.c)); k.stroke(); k.setLineDash([]);
      const xs = F.inv(S.c).filter(x => x >= F.d[0] - 1e-9 && x <= F.d[1] + 1e-9);
      for (const x of xs) {
        dot(k, B.X(x), B.Y(S.c), 5, C.panel, C.data, 2.4);
        if (Math.abs(S.c) < 4.2) { k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(x), B.Y(S.c)); k.lineTo(B.X(S.c), B.Y(x)); k.stroke(); k.setLineDash([]); dot(k, B.X(S.c), B.Y(x), 5, C.panel, ok ? C.accent : C.bad, 2.4); }
      }
      tag(k, F.name, B.left + 8, B.top + 16, C.data);
      tag(k, ok ? "its reflection in y = x: the inverse" : "its reflection: not a function", B.left + 8, B.top + 34, ok ? C.accent : C.bad);
      out.innerHTML = `drag the dashed line y = c (c = <b>${fmt(S.c, 2)}</b>): it meets the graph <b>${xs.length}</b> time${xs.length === 1 ? "" : "s"}${xs.length ? ", at x = " + xs.map(x => fmt(x, 3)).join(" and ") : ""}.` +
        `<br>${F.txt}. A function has an inverse exactly when every horizontal line meets its graph at most once; reflecting in y = x swaps each (x, y) for (y, x).`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- polynomials · roots you can drag ----------
  L.register("pc-roots", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 3, a: 1, r: [-2, 0.5, 2.5, -3.5, 3.5] };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let G = null;
    L.drag(cv, {
      hit: (x, y) => { if (!G) return null; for (let i = 0; i < S.n; i++) if (Math.abs(x - G.X(S.r[i])) < 16 && Math.abs(y - G.Y(0)) < 18) return i; return null; },
      move: (i, x) => { let v = G.inv(x)[0]; v = Math.max(-4.8, Math.min(4.8, v)); const near = S.r.slice(0, S.n).find((u, j) => j !== i && Math.abs(u - v) < 0.12); S.r[i] = near !== undefined ? near : Math.abs(v - Math.round(v * 2) / 2) < 0.06 ? Math.round(v * 2) / 2 : v; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const rs = S.r.slice(0, S.n), c = fromRoots(rs, S.a), p = x => peval(c, x);
      const lo = Math.max(-5, Math.min(...rs) - 1.2), hi = Math.min(5, Math.max(...rs) + 1.2); let m = 0; for (let i = 0; i <= 200; i++) m = Math.max(m, Math.abs(p(lo + (hi - lo) * i / 200)));
      const ymax = Math.min(Math.max(1, m * 1.15), 400);
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, -5, 5, -ymax, ymax, 48, 24, 12, 30);
      B.inv = px => [-5 + (px - B.left) / B.width * 10]; G = B;
      axes(k, B, { xs: [-4, -2, 0, 2, 4], ys: ticks(-ymax, ymax, 4), fy: tf, grid: true });
      k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke();
      curve(k, B, p, -5, 5, C.data, 2.6, { n: 600 });
      // turning points: sign changes of p'
      const dc = c.slice(1).map((v, i) => v * (i + 1)), tp = [];
      for (let i = 0; i < 2000; i++) { const x0 = -5 + i / 200, x1 = x0 + 1 / 200; if (peval(dc, x0) * peval(dc, x1) < 0) tp.push((x0 + x1) / 2); }
      tp.forEach(x => { if (Math.abs(p(x)) < ymax) dot(k, B.X(x), B.Y(p(x)), 3.5, C.accent); });
      const mult = rs.map(r => rs.filter(u => Math.abs(u - r) < 1e-9).length);
      rs.forEach((r, i) => { dot(k, B.X(r), B.Y(0), 7, C.panel, mult[i] > 1 ? C.accent : C.ink, 2.4); if (mult[i] > 1 && rs.indexOf(rs.find(u => Math.abs(u - r) < 1e-9)) === i) label(k, `×${mult[i]}`, B.X(r), B.Y(0) - 12, { align: "center", size: 11, color: C.accent }); });
      label(k, "drag the roots", B.left + 6, 15, { size: 12, color: C.ink });
      const lead = c[c.length - 1], n = S.n, endR = lead > 0 ? "up" : "down", endL = (n % 2 === 0) === (lead > 0) ? "up" : "down";
      const sum = rs.reduce((s, v) => s + v, 0), prod = rs.reduce((s, v) => s * v, 1);
      out.innerHTML = `p(x) = ${fmt(S.a, 2)}${rs.map(fac).join("")} = <b>${ptext(c)}</b>` +
        `<br>degree ${n}: ${tp.length} turning point${tp.length === 1 ? "" : "s"} (at most ${n - 1}) · ends: left ${endL}, right ${endR} · Vieta: sum of roots = −a<sub>${n - 1}</sub>/a<sub>${n}</sub> = ${fmt(sum, 2)}, product = (−1)<sup>${n}</sup>a<sub>0</sub>/a<sub>${n}</sub> = ${fmt(prod, 2)}` +
        (mult.some(v => v > 1) ? ` · a double root touches the axis without crossing; a triple root flattens as it crosses.` : ``);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- polynomials · rational functions, poles and asymptotes ----------
  const RAT = {
    "1-1": { z: [1], p: [-1], name: "one zero, one pole" },
    "1-2": { z: [0.5], p: [-2, 2], name: "one zero, two poles" },
    "2-2": { z: [-1, 1.5], p: [-2.5, 0.5], name: "two zeros, two poles" },
    "2-1": { z: [-2, 1], p: [0], name: "two zeros, one pole: a slant asymptote" },
  };
  L.register("pc-rational", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cfg: "2-1", c: 1, z: RAT["2-1"].z.slice(), p: RAT["2-1"].p.slice() };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => { S.z = RAT[S.cfg].z.slice(); S.p = RAT[S.cfg].p.slice(); show(); });
    let G = null;
    L.drag(cv, {
      hit: (x, y) => { if (!G || Math.abs(y - G.Y(0)) > 18) return null; for (let i = 0; i < S.z.length; i++) if (Math.abs(x - G.X(S.z[i])) < 14) return ["z", i]; for (let i = 0; i < S.p.length; i++) if (Math.abs(x - G.X(S.p[i])) < 14) return ["p", i]; return null; },
      move: ([t, i], x) => { let v = Math.max(-5.5, Math.min(5.5, G.inv(x, 0)[0])); const all = [...S.z, ...S.p]; const near = all.find(u => Math.abs(u - v) < 0.12 && u !== S[t][i]); if (near !== undefined) v = near; S[t][i] = v; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const B = sq({ x: 0, y: 0, w: W, h: H }, 0, 0, 6); G = B;
      grid(k, B, 1);
      const N = fromRoots(S.z, S.c), D = fromRoots(S.p), r = x => peval(N, x) / peval(D, x);
      const { q } = pdiv(N, D), holes = S.z.filter(z => S.p.some(p => Math.abs(p - z) < 1e-9));
      // asymptotes
      k.setLineDash([5, 4]); k.lineWidth = 1.4; k.strokeStyle = alpha(C.bad, 0.85);
      S.p.forEach(p => { if (!holes.includes(p)) { k.beginPath(); k.moveTo(B.X(p), B.top); k.lineTo(B.X(p), B.top + B.height); k.stroke(); } });
      k.setLineDash([]);
      if (S.z.length <= S.p.length || S.z.length === S.p.length + 1) curve(k, B, x => peval(q, x), B.x0, B.x1, alpha(C.accent, 0.9), 1.6, { n: 2, dash: [6, 4] });
      // the graph, broken at the poles
      const cut = x => { const y = r(x); return Math.abs(y) > 40 ? NaN : y; };
      curve(k, B, cut, B.x0, B.x1, C.data, 2.6, { n: 1600 });
      holes.forEach(h => { const y = r(h + 1e-6); dot(k, B.X(h), B.Y(y), 5, C.panel, C.data, 2); });
      S.z.forEach(z => { if (!holes.includes(z)) dot(k, B.X(z), B.Y(0), 6.5, C.panel, C.good, 2.4); });
      S.p.forEach(p => { const x = B.X(p), y = B.Y(0); k.strokeStyle = C.bad; k.lineWidth = 2.6; k.beginPath(); k.moveTo(x - 6, y - 6); k.lineTo(x + 6, y + 6); k.moveTo(x + 6, y - 6); k.lineTo(x - 6, y + 6); k.stroke(); });
      tag(k, "drag zeros (○) and poles (×)", B.left + 8, B.top + 16, C.ink);
      const qt = q.length === 1 ? `y = ${fmt(q[0], 2)}` : `y = ${ptext(q)}`;
      const asy = S.z.length < S.p.length ? "y = 0 (numerator degree is lower)" : S.z.length === S.p.length ? `${qt} (equal degrees: the ratio of leading coefficients)` : `${qt} (slant: the quotient of the long division)`;
      out.innerHTML = `r(x) = ${fmt(S.c, 2)}${S.z.map(fac).join("")} / ${S.p.map(fac).join("")} · as x → ±∞ the graph hugs <b>${asy}</b>` +
        `<br>at a pole the denominator vanishes and |r| blows up; it changes sign there when the pole is simple.${holes.length ? ` <b>A zero sits on a pole at x = ${fmt(holes[0], 2)}</b>: they cancel, leaving a hole, not an asymptote.` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- exponentials · compounding and e ----------
  L.register("pc-compound", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 0.6, r: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.54, wide: 0.46, narrow: 1.35 });
      const n = Math.max(1, Math.round(10 ** S.ln)), r = S.r, top = Math.exp(r) * 1.08;
      const A = boxIn(a, 0, 1, 0.8, top, 40, 24, 12, 34);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], fx: v => String(v), ys: ticks(1, top, 4), fy: tf, grid: true, xl: "years" });
      label(k, narrow ? `£1 at ${fmt(100 * r, 0)}%, ${n}× a year` : `£1 at ${fmt(100 * r, 0)}% a year, compounded ${n}× a year`, A.left + 4, a.y + 15, { size: 12, color: C.ink });
      curve(k, A, t => 1 + r * t, 0, 1, alpha(C.muted, 0.9), 1.6, { dash: [5, 4] });
      curve(k, A, t => Math.exp(r * t), 0, 1, C.accent, 2.4);
      if (n <= 400) { const pts = []; for (let i = 0; i < n; i++) { const v = (1 + r / n) ** i; pts.push([i / n, v], [(i + 1) / n, v]); } pts.push([1, (1 + r / n) ** n]); path(k, A, pts, C.data, 2.2); }
      else curve(k, A, t => (1 + r / n) ** Math.floor(t * n), 0, 1, C.data, 2.2, { n: 800 });
      label(k, "simple interest", A.X(0.62), A.Y(1 + r * 0.62) + 16, { size: 10 });
      label(k, "e^(rt)", A.X(0.82), A.Y(Math.exp(r * 0.82)) - 10, { size: 11, color: C.accent, align: "right" });
      // right: (1 + r/n)^n against n
      const er = Math.exp(r), lo = 1 + r, Bn = boxIn(b, 0, 4, lo - 0.05 * r, er + 0.08 * r, 48, 24, 12, 34);
      axes(k, Bn, { xs: [0, 1, 2, 3, 4], fx: v => ["1", "10", "100", "1k", "10k"][v], ys: [lo, er].map(v => +v.toFixed(3)), fy: v => fmt(v, 3), grid: true, xl: "n (log scale)" });
      label(k, "(1 + r/n)ⁿ climbs to eʳ", Bn.left + 4, b.y + 15, { size: 12, color: C.ink });
      const pts = []; for (let i = 0; i <= 200; i++) { const m = 10 ** (4 * i / 200); pts.push([Math.log10(m), (1 + r / m) ** m]); }
      path(k, Bn, pts, C.data, 2.2);
      k.strokeStyle = alpha(C.accent, 0.9); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Bn.left, Bn.Y(er)); k.lineTo(Bn.left + Bn.width, Bn.Y(er)); k.stroke(); k.setLineDash([]);
      const v = (1 + r / n) ** n;
      dot(k, Bn.X(Math.log10(n)), Bn.Y(v), 5.5, C.panel, C.data, 2.5);
      out.innerHTML = `(1 + ${fmt(r, 2)}/${n})<sup>${n}</sup> = <b>${v.toFixed(6)}</b> · e<sup>${fmt(r, 2)}</sup> = <b>${er.toFixed(6)}</b> · gap <b>${ex(er - v, 2)}</b> ≈ r²eʳ/(2n) = ${ex(r * r * er / (2 * n), 2)}` +
        `<br>more frequent compounding always helps, but by less and less: the limit is continuous growth, whose rate of change equals its size.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- logarithms · which axes make the data straight? ----------
  const LOGDATA = (() => {
    const rr = L.rng(7), g = () => L.gauss(rr);
    const expo = [], pow = [], lin = [];
    for (let i = 0; i <= 14; i++) { const x = i * 0.75; expo.push([x, 3 * 1.6 ** x * Math.exp(0.08 * g())]); }
    for (let i = 0; i <= 14; i++) { const x = 10 ** (i * 2.5 / 14); pow.push([x, 0.5 * x ** 1.5 * Math.exp(0.1 * g())]); }
    for (let i = 0; i <= 14; i++) { const x = 1 + i * 7; lin.push([x, 4 + 2.5 * x + 6 * g()]); }
    return {
      expo: { name: "bacteria in a dish (hours, count)", pts: expo, truth: "y = 3·1.6ˣ: exponential" },
      pow: { name: "a power law (size, cost)", pts: pow, truth: "y = 0.5·x^1.5: a power law" },
      lin: { name: "a straight line, with noise", pts: lin, truth: "y = 4 + 2.5x: linear" },
    };
  })();
  L.register("pc-logplot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: "expo", ax: "linlin" };
    wire(root, S, {}, () => {});
    const fit = P => { const n = P.length, mx = L.mean(P.map(p => p[0])), my = L.mean(P.map(p => p[1])); let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); const m = sxy / sxx; return { m, c: my - m * mx, r2: sxy * sxy / (sxx * syy), n }; };
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.9);
      const D = LOGDATA[S.d], lx = S.ax === "loglog", ly = S.ax !== "linlin";
      const P = D.pts.map(([x, y]) => [lx ? Math.log10(x) : x, ly ? Math.log10(y) : y]);
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), px = (x1 - x0) * 0.06, py = (y1 - y0) * 0.08;
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, x0 - px, x1 + px, y0 - py, y1 + py, 56, 26, 14, 40);
      const lab = (v, lg) => lg ? (Math.abs(v - Math.round(v)) < 1e-9 ? (Math.round(v) === 0 ? "1" : Math.round(v) === 1 ? "10" : `10^${Math.round(v)}`) : "") : tf(v);
      const tx = lx ? ticks(x0, x1, 3).filter(v => Number.isInteger(v)) : ticks(x0, x1, 4), ty = ly ? (() => { const r = []; for (let t = Math.ceil(y0); t <= y1; t++) r.push(t); return r; })() : ticks(y0, y1, 4);
      axes(k, B, { xs: tx, fx: v => lab(v, lx), ys: ty, fy: v => lab(v, ly), grid: true, xl: lx ? "x (log scale)" : "x", yl: "" });
      label(k, W < 600 ? `${ly ? "log y" : "y"} against ${lx ? "log x" : "x"}` : `${D.name} · ${ly ? "log y" : "y"} against ${lx ? "log x" : "x"}`, B.left + 4, 15, { size: 12, color: C.ink });
      const F = fit(P);
      curve(k, B, x => F.m * x + F.c, x0 - px, x1 + px, alpha(C.accent, 0.9), 2, { n: 2, dash: [6, 4] });
      P.forEach(([x, y]) => dot(k, B.X(x), B.Y(y), 4.5, C.data, C.panel, 1.2));
      const straight = F.r2 > 0.995;
      let meaning = "";
      if (S.ax === "linlog") meaning = `slope ${fmt(F.m, 3)} per unit of x means y is multiplied by 10^${fmt(F.m, 3)} = <b>${fmt(10 ** F.m, 3)}</b> each step: a constant growth factor.`;
      else if (S.ax === "loglog") meaning = `slope ${fmt(F.m, 3)} means y grows like x^<b>${fmt(F.m, 2)}</b>: doubling x multiplies y by 2^${fmt(F.m, 2)} = ${fmt(2 ** F.m, 2)}.`;
      else meaning = `slope ${fmt(F.m, 3)}: y changes by a constant amount per unit of x.`;
      out.innerHTML = `straight-line fit on these axes: R² = <b>${F.r2.toFixed(4)}</b> ${straight ? "<b style=\"color:var(--good)\">· straight</b>" : "· curved, try other axes"}<br>${meaning} ${straight ? `(The truth was ${D.truth}.)` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- logarithms · the slide rule ----------
  // Two log scales. Sliding one along the other adds lengths, and adding logs multiplies numbers.
  L.register("pc-sliderule", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 3 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    let G = null;
    L.drag(cv, {
      hit: (x, y) => G ? (Math.abs(y - G.yc) < 26 ? "a" : Math.abs(y - G.yh) < 50 ? "b" : null) : null,
      move: (w, x) => { const u = Math.max(0, Math.min(1, (x - G.x0) / G.w)); if (w === "a") S.a = +Math.max(1, Math.min(9.99, 10 ** u)).toFixed(2); else { const ua = Math.log10(S.a), v = u - ua; S.b = +Math.max(1, Math.min(9.99, 10 ** (v < 0 ? v + 1 : v))).toFixed(2); } show(); },
    });
    function scale(k, x0, w, y, up, off = 0, lab = true, col = C.ink) {
      k.strokeStyle = alpha(col, 0.8); k.lineWidth = 1; k.beginPath(); k.moveTo(x0 + off, y); k.lineTo(x0 + off + w, y); k.stroke();
      for (let v = 1; v <= 10.0001; v += v < 2 ? 0.1 : v < 5 ? 0.2 : 0.5) {
        const X = x0 + off + w * Math.log10(v), major = Math.abs(v - Math.round(v)) < 1e-6, half = Math.abs(v * 2 - Math.round(v * 2)) < 1e-6;
        const len = major ? 14 : half ? 9 : 5;
        k.beginPath(); k.moveTo(X, y); k.lineTo(X, y + (up ? -len : len)); k.stroke();
        if (lab && major) label(k, String(Math.round(v)), X, y + (up ? -18 : 26), { align: "center", size: 11, color: col });
      }
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.36, 0.75);
      const x0 = 24, w = W - 48, ua = Math.log10(S.a), ub = Math.log10(S.b), mid = H * 0.5;
      const wrap = ua + ub > 1, off = wrap ? ua - 1 : ua, X = x0 + w * (off + ub);
      G = { x0, w, yc: mid - 22, yh: mid + 22 };
      // the sliding C scale sits above the fixed D scale; past 10 we slide it left and use its right-hand 10
      k.save(); k.beginPath(); k.rect(0, 0, W, H); k.clip();
      k.fillStyle = alpha(C.accent, 0.08); k.fillRect(x0 + w * off, mid - 44, w, 42);
      scale(k, x0, w, mid - 2, true, w * off, true, C.accent);
      k.restore();
      label(k, "C scale: drag to slide", Math.max(x0, x0 + w * off) + 4, mid - 52, { size: 11, color: C.accent });
      k.fillStyle = alpha(C.data, 0.06); k.fillRect(x0, mid + 2, w, 40);
      scale(k, x0, w, mid + 2, false, 0, true, C.ink);
      label(k, "D scale (fixed)", x0, mid + 58, { size: 11 });
      // cursor
      k.strokeStyle = C.data; k.lineWidth = 2; k.beginPath(); k.moveTo(X, mid - 60); k.lineTo(X, mid + 64); k.stroke();
      dot(k, X, mid + 70, 6, C.panel, C.data, 2.4);
      if (!wrap) {
        L.arrow(k, x0, mid + 90, x0 + w * ua, mid + 90, C.accent, 2, 8);
        L.arrow(k, x0 + w * ua, mid + 90, X, mid + 90, C.data, 2, 8);
        label(k, `log ${fmt(S.a, 2)}`, x0 + w * ua / 2, mid + 106, { align: "center", size: 11, color: C.accent });
        label(k, `log ${fmt(S.b, 2)}`, x0 + w * ua + w * ub / 2, mid + 106, { align: "center", size: 11, color: C.data });
      }
      const p = S.a * S.b;
      out.innerHTML = (wrap
        ? `the product passes 10, so slide C left until its <b>10</b> sits over <b>${fmt(S.a, 2)}</b>; over <b>${fmt(S.b, 2)}</b> on C read D: <b>${fmt(p / 10, 3)}</b>, and shift the decimal point: <b>${fmt(p, 3)}</b>`
        : `slide C so its 1 sits over <b>${fmt(S.a, 2)}</b> on D; then over <b>${fmt(S.b, 2)}</b> on C, read D: <b>${fmt(p, 3)}</b>`) +
        `<br>lengths add: log ${fmt(S.a, 2)} + log ${fmt(S.b, 2)} = ${fmt(ua, 4)} + ${fmt(ub, 4)} = ${fmt(Math.log10(p), 4)} = log ${fmt(p, 3)}. A slide rule multiplies by adding logarithms, and engineers used one for three centuries.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- polynomials · the polynomial through n points ----------
  // Barycentric Lagrange interpolation through draggable points; with Runge's function you see equally spaced nodes fail.
  const runge = x => 1 / (1 + 25 * x * x);
  L.register("pc-interp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 9, nodes: "equi", data: "runge", ys: null };
    const nodesOf = () => { const n = S.n; return Array.from({ length: n }, (_, i) => S.nodes === "cheb" ? -Math.cos((2 * i + 1) * Math.PI / (2 * n)) : n === 1 ? 0 : -1 + 2 * i / (n - 1)); };
    const reset = () => { const xs = nodesOf(); S.ys = xs.map(x => S.data === "runge" ? runge(x) : S.data === "line" ? 0.3 + 0.4 * x : 0.5 + 0.35 * Math.sin(3 * x)); };
    reset();
    wire(root, S, { reset }, () => reset());
    let G = null;
    L.drag(cv, {
      hit: (x, y) => { if (!G) return null; const xs = nodesOf(); for (let i = 0; i < xs.length; i++) if (Math.hypot(x - G.X(xs[i]), y - G.Y(S.ys[i])) < 16) return i; return null; },
      move: (i, x, y) => { S.ys[i] = Math.max(-1.4, Math.min(2.2, G.y0 + (G.top + G.height - y) / G.height * (G.y1 - G.y0))); S.data = "free"; root.querySelectorAll('[data-opt="data"] button').forEach(b => b.setAttribute("aria-pressed", "false")); },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.9);
      const xs = nodesOf(), ys = S.ys, n = xs.length;
      const w = xs.map((xi, i) => 1 / xs.reduce((p, xj, j) => j === i ? p : p * (xi - xj), 1));
      const P = x => { let num = 0, den = 0; for (let i = 0; i < n; i++) { const d = x - xs[i]; if (Math.abs(d) < 1e-12) return ys[i]; num += w[i] * ys[i] / d; den += w[i] / d; } return num / den; };
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, -1.05, 1.05, -1.5, 2.3, 40, 26, 12, 32); B.y0 = -1.5; B.y1 = 2.3; G = B;
      axes(k, B, { xs: [-1, -0.5, 0, 0.5, 1], fx: tf, ys: [-1, 0, 1, 2], fy: tf, grid: true });
      label(k, W < 600 ? `degree ≤ ${n - 1} through ${n} points` : `the unique polynomial of degree ≤ ${n - 1} through ${n} points`, B.left + 4, 15, { size: 12, color: C.ink });
      if (S.data === "runge") curve(k, B, runge, -1, 1, alpha(C.muted, 0.9), 1.8, { n: 400, dash: [5, 4] });
      curve(k, B, P, -1, 1, C.data, 2.6, { n: 800 });
      xs.forEach((x, i) => dot(k, B.X(x), B.Y(ys[i]), 6, C.panel, C.accent, 2.4));
      let err = 0; if (S.data === "runge") for (let i = 0; i <= 2000; i++) { const x = -1 + i / 1000; err = Math.max(err, Math.abs(P(x) - runge(x))); }
      out.innerHTML = `${n} ${S.nodes === "cheb" ? "Chebyshev" : "equally spaced"} nodes · drag any point: the curve must pass through all of them, and there is exactly one such polynomial of degree ≤ ${n - 1}` +
        (S.data === "runge" ? `<br>Runge's function 1/(1 + 25x²) (dashed): max error <b>${ex(err, 2)}</b>. ${S.nodes === "equi" ? "With equally spaced nodes the error grows near the ends as n grows; switch to Chebyshev nodes." : "Chebyshev nodes crowd towards the ends, and the error shrinks as n grows."}` : `<br>a polynomial of high degree that must hit every point can swing wildly between them: this is overfitting in its oldest form.`);
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- sequences · Gauss's trick ----------
  // Bars a₁, a₁ + d, …, aₙ; a reversed copy on top makes every column a₁ + aₙ, so twice the sum is a rectangle.
  L.register("pc-staircase", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 10, a: 1, d: 1, show: "pair" };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const n = Math.round(S.n), a = S.a, d = S.d, an = a + (n - 1) * d, top = (S.show === "pair" ? a + an : an) * 1.08 || 1;
      intOut(root, S, "n");
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, 0, n, 0, top, 44, 26, 14, 34);
      axes(k, B, { xs: n <= (W < 600 ? 6 : 12) ? Array.from({ length: n }, (_, i) => i + 0.5) : [0.5, n - 0.5], fx: v => `k=${Math.round(v + 0.5)}`, ys: ticks(0, top, 4), fy: tf, grid: true, xl: "" });
      label(k, W < 600 ? `a₁ + … + aₙ, n = ${n}` : `the terms a₁, a₁ + d, …, aₙ${S.show === "pair" ? ", and the same terms reversed on top" : ""}`, B.left + 4, 15, { size: 12, color: C.ink });
      const bw = B.width / n, gap = Math.min(3, bw * 0.12);
      for (let i = 0; i < n; i++) {
        const v = a + i * d, w = a + (n - 1 - i) * d, x = B.left + i * bw + gap / 2;
        k.fillStyle = alpha(C.data, 0.75); k.fillRect(x, B.Y(v), bw - gap, B.Y(0) - B.Y(v));
        if (S.show === "pair") { k.fillStyle = alpha(C.accent, 0.45); k.fillRect(x, B.Y(v + w), bw - gap, B.Y(v) - B.Y(v + w)); }
        if (n <= 12 && bw > 26) label(k, tf(v), x + (bw - gap) / 2, B.Y(v) + 14, { align: "center", size: 10, color: C.panel });
      }
      if (S.show === "pair") {
        k.strokeStyle = C.ink; k.lineWidth = 1.5; k.setLineDash([5, 4]); k.strokeRect(B.left, B.Y(a + an), B.width, B.Y(0) - B.Y(a + an)); k.setLineDash([]);
        tag(k, `every column: a₁ + aₙ = ${tf(a + an)}`, B.left + 6, B.Y(a + an) - 6, C.ink, 11);
      }
      const sum = n * (a + an) / 2;
      out.innerHTML = `a₁ = ${tf(a)}, d = ${tf(d)}, aₙ = a₁ + (n − 1)d = <b>${tf(an)}</b> · sum = n(a₁ + aₙ)/2 = ${n}·${tf(a + an)}/2 = <b>${tf(sum)}</b>` +
        (S.show === "pair" ? `<br>the blue terms and the orange reversed copy fill an n × (a₁ + aₙ) rectangle, so the sum is half its area.` : `<br>switch on the reversed copy to see why the formula works.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- sequences · partial sums of a geometric series ----------
  L.register("pc-geosum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { r: 0.5, n: 8 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.3 });
      const r = S.r, n = Math.round(S.n), conv = Math.abs(r) < 1, lim = conv ? 1 / (1 - r) : NaN;
      intOut(root, S, "n");
      const ps = [0]; for (let i = 0; i < n; i++) ps.push(ps[i] + r ** i);
      const cap = 40, cl = v => Math.max(-cap, Math.min(cap, v));
      let lo = Math.min(0, ...ps.map(cl)), hi = Math.max(1, ...ps.map(cl)); if (conv) { lo = Math.min(lo, lim); hi = Math.max(hi, lim); }
      const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
      // left/top: each term as an arrow on the number line, one row per term
      const rows = Math.min(n, 12), A = boxIn(a, lo, hi, 0, rows + 0.6, 16, 26, 14, 34);
      axes(k, A, { xs: ticks(lo, hi, narrow ? 4 : 5), fx: tf, ys: [], grid: false, xl: "" });
      label(k, narrow ? "each term moves you by arᵏ" : "steps 1, r, r², … on the number line", A.left, a.y + 15, { size: 12, color: C.ink });
      if (conv) { k.strokeStyle = alpha(C.accent, 0.9); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(A.X(lim), A.top); k.lineTo(A.X(lim), A.top + A.height); k.stroke(); k.setLineDash([]); tag(k, `1/(1 − r) = ${ex(lim, 2)}`, Math.min(A.X(lim) + 4, A.left + A.width - 96), A.top + A.height - 4, C.accent, 11); }
      for (let i = 0; i < rows; i++) {
        const y = A.Y(rows - i), x0 = A.X(cl(ps[i])), x1 = A.X(cl(ps[i + 1]));
        L.arrow ? L.arrow(k, x0, y, x1, y, i % 2 ? C.data : alpha(C.data, 0.7), 2, Math.min(8, Math.abs(x1 - x0) * 0.6)) : (k.strokeStyle = C.data, k.beginPath(), k.moveTo(x0, y), k.lineTo(x1, y), k.stroke());
        if (!narrow || i < 6) label(k, i === 0 ? "1" : `r${i > 1 ? "⁰¹²³⁴⁵⁶⁷⁸⁹"[i] || "^" + i : ""}`, (x0 + x1) / 2, y - 5, { align: "center", size: 10 });
      }
      // right/bottom: partial sums against n
      const top = Math.max(...ps.map(cl), conv ? lim : 0, 1) * 1.08, bot = Math.min(0, ...ps.map(cl)) * 1.08;
      const Bn = boxIn(b, 0, n, bot, top, 44, 26, 14, 34);
      axes(k, Bn, { xs: ticks(0, n, 4).filter(Number.isInteger), fx: String, ys: ticks(bot, top, 4), fy: tf, grid: true, xl: "number of terms n" });
      label(k, "partial sums Sₙ", Bn.left + 4, b.y + 15, { size: 12, color: C.ink });
      if (conv) { k.strokeStyle = alpha(C.accent, 0.9); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Bn.left, Bn.Y(lim)); k.lineTo(Bn.left + Bn.width, Bn.Y(lim)); k.stroke(); k.setLineDash([]); }
      clip(k, Bn); path(k, Bn, ps.map((v, i) => [i, v]), alpha(C.data, 0.6), 1.5); k.restore();
      ps.forEach((v, i) => { if (Math.abs(v) <= cap * 1.08 && v >= bot && v <= top) dot(k, Bn.X(i), Bn.Y(v), 3.5, C.data); });
      const Sn = ps[n];
      out.innerHTML = `S<sub>${n}</sub> = 1 + r + … + r<sup>${n - 1}</sup> = (1 − r<sup>${n}</sup>)/(1 − r) = <b>${Math.abs(r - 1) < 1e-9 ? n : ex(Sn, 3)}</b>` +
        (conv ? ` · limit 1/(1 − r) = <b>${ex(lim, 3)}</b> · gap rⁿ/(1 − r) = ${ex(r ** n / (1 - r), 2)}<br>${r < 0 ? "with r < 0 the sums overshoot and undershoot alternately, closing in on the limit from both sides." : "|r| < 1, so rⁿ → 0 and the partial sums close in on the limit."}`
          : `<br>|r| ≥ 1: the terms don't shrink to 0, so the partial sums ${r >= 1 ? "grow without bound" : r === -1 ? "flip between 1 and 0 for ever" : "swing ever wider"}. No sum.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- sequences · discounted returns ----------
  const DISC = (() => { const rr = L.rng(11); return Array.from({ length: 120 }, () => { const u = rr(); return u < 0.25 ? -1 : u < 0.6 ? 0 : 1; }); })();
  L.register("pc-discount", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { g: 0.9, pat: "const" };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    const R = (pat, t) => pat === "const" ? 1 : pat === "goal" ? (t === 20 ? 1 : 0) : DISC[t];
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.3 });
      const g = S.g, K = 100;
      const A = boxIn(a, -0.5, K - 0.5, Math.min(0, ...Array.from({ length: K }, (_, t) => R(S.pat, t))) * 1.1 - 0.02, 1.12, 34, 26, 10, 34);
      axes(k, A, { xs: [0, 20, 40, 60, 80], fx: String, ys: S.pat === "rand" ? [-1, 0, 1] : [0, 0.5, 1], fy: tf, grid: true, xl: "step k" });
      label(k, narrow ? "rewards rₖ and weights γᵏ" : "rₖ (grey), γᵏ (orange), γᵏrₖ (blue)", A.left, a.y + 15, { size: 12, color: C.ink });
      const bw = A.width / K;
      let G = 0; const cum = [];
      for (let t = 0; t < K; t++) {
        const rt = R(S.pat, t), w = g ** t; G += w * rt; cum.push([t, G]);
        const x = A.X(t) - bw * 0.4;
        if (rt) { k.fillStyle = alpha(C.muted, 0.22); k.fillRect(x, Math.min(A.Y(rt), A.Y(0)), bw * 0.8, Math.abs(A.Y(rt) - A.Y(0))); }
        if (rt) { k.fillStyle = C.data; k.fillRect(x, Math.min(A.Y(w * rt), A.Y(0)), bw * 0.8, Math.abs(A.Y(w * rt) - A.Y(0))); }
      }
      curve(k, A, t => g ** t, 0, K - 1, C.accent, 2);
      // right: the running total
      const inf = S.pat === "const" ? 1 / (1 - g) : S.pat === "goal" ? g ** 20 : null;
      const vals = cum.map(p => p[1]), top = Math.max(0.2, ...vals, inf ?? 0) * 1.1, bot = Math.min(0, ...vals) * 1.1;
      const Bn = boxIn(b, 0, K - 1, bot, top, 44, 26, 12, 34);
      axes(k, Bn, { xs: [0, 20, 40, 60, 80], fx: String, ys: ticks(bot, top, 4), fy: tf, grid: true, xl: "step k" });
      label(k, "running return Σ γʲrⱼ, j ≤ k", Bn.left + 4, b.y + 15, { size: 12, color: C.ink });
      if (inf != null) { k.strokeStyle = alpha(C.accent, 0.9); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(Bn.left, Bn.Y(inf)); k.lineTo(Bn.left + Bn.width, Bn.Y(inf)); k.stroke(); k.setLineDash([]); }
      path(k, Bn, cum, C.data, 2.2);
      const hz = 1 / (1 - g), half = g > 0 ? Math.log(2) / Math.log(1 / g) : 0;
      out.innerHTML = `γ = ${fmt(g, 2)} · return over ${K} steps G = Σ γᵏrₖ = <b>${ex(G, 3)}</b>` +
        (S.pat === "const" ? ` · for ever: 1/(1 − γ) = <b>${ex(hz, 3)}</b>` : S.pat === "goal" ? ` · one reward at step 20 is worth γ²⁰ = <b>${ex(g ** 20, 3)}</b>` : "") +
        `<br>effective horizon 1/(1 − γ) ≈ ${ex(hz, 3)} steps; weights halve every ${g > 0 ? ex(half, 2) : "—"} steps. Small γ: short-sighted. γ near 1: patient, but slower to learn.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
