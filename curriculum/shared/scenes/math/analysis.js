// Scenes for the single-variable analysis and integration chapters: limits and continuity, sequences and
// series, integrals, multiple integrals and vector calculus.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, sliders and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, curve, path, rng, gauss } = L;

  // ---------- helpers ----------
  const clip = (k, x, y, w, h) => { k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); };
  const clipB = (k, B) => clip(k, B.left, B.top, B.width, B.height);
  const nice = v => { const e = 10 ** Math.floor(Math.log10(Math.abs(v) || 1)), m = Math.abs(v) / e; return Math.sign(v) * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
  const ticks = (lo, hi, n = 4) => { const s = nice((hi - lo) / n), r = []; for (let t = Math.ceil(lo / s) * s; t <= hi + 1e-12; t += s) r.push(+t.toPrecision(10)); return r; };
  const tf = v => Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0) ? v.toExponential(0) : String(+v.toPrecision(4));
  const ex = (v, d = 1) => !isFinite(v) ? "—" : v === 0 ? "0" : Math.abs(v) >= 0.01 && Math.abs(v) < 1e4 ? fmt(v, Math.max(d, 2 - Math.floor(Math.log10(Math.abs(v))))) : v.toExponential(d);
  // A box with equal units on both axes, centred on (cx, cy), inside pane p.
  const sq = (p, cx, cy, half, pad = 12) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), ox = p.x + p.w / 2, oy = p.y + p.h / 2;
    return { s, X: x => ox + (x - cx) * s, Y: y => oy - (y - cy) * s, inv: (px, py) => [cx + (px - ox) / s, cy - (py - oy) / s], left: ox - half * s, top: oy - half * s, width: 2 * half * s, height: 2 * half * s, x0: cx - half, x1: cx + half, y0: cy - half, y1: cy + half };
  };
  const inBox = (B, x, y) => B && x >= B.left && x <= B.left + B.width && y >= B.top && y <= B.top + B.height;
  // log Γ by Lanczos (g = 7), accurate to about 1e-13 for x > 0.
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = LG[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }

  // ---------- limits · the ε–δ game ----------
  // You pick δ for a given ε. The band L ± ε (orange) and the window a ± δ (blue) are drawn; the graph is green inside
  // the window when it stays in the band and red where it escapes. The view zooms so that the band always fills a third.
  const LIM = {
    sq: { name: "x² at a = 2", f: x => x * x, a: 2, L: 4, proof: e => Math.min(1, e / 5), why: "δ = min(1, ε/5)" },
    recip: { name: "1/x at a = 3", f: x => 1 / x, a: 3, L: 1 / 3, proof: e => Math.min(1, 6 * e), why: "δ = min(1, 6ε)" },
    sinc: { name: "sin x / x at a = 0", f: x => x === 0 ? NaN : Math.sin(x) / x, a: 0, L: 1, proof: e => Math.sqrt(6 * e), why: "δ = √(6ε), from 1 − x²/6 ≤ sin x / x ≤ 1" },
    xsin: { name: "x sin(1/x) at a = 0", f: x => x === 0 ? NaN : x * Math.sin(1 / x), a: 0, L: 0, proof: e => e, why: "δ = ε, from |x sin(1/x)| ≤ |x|" },
    step: { name: "the step H(x) at a = 0", f: x => x < 0 ? 0 : 1, a: 0, L: 0.5, none: 0.5, why: "no limit: for ε ≤ ½ no δ works, whatever L you try" },
    osc: { name: "sin(1/x) at a = 0", f: x => x === 0 ? NaN : Math.sin(1 / x), a: 0, L: 0, none: 1, why: "no limit: every window holds both 1 and −1" },
  };
  function bestDelta(F, eps) {
    if (F.none && eps <= F.none) return 0;
    const bad = t => Math.abs(F.f(F.a + t) - F.L) >= eps || Math.abs(F.f(F.a - t) - F.L) >= eps;
    const N = 4000, t0 = 1e-7, t1 = 4;
    let prev = 0;
    for (let i = 0; i <= N; i++) {
      const t = t0 * (t1 / t0) ** (i / N);
      if (bad(t)) { let lo = prev, hi = t; for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; bad(m) ? hi = m : lo = m; } return lo; }
      prev = t;
    }
    return Infinity;
  }
  L.register("epsdelta", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "sq", le: -1, ld: -1.4 };
    const show = knobs(root, S, 2);
    wire(root, S, { best: () => { const d = bestDelta(LIM[S.fn], 10 ** S.le); if (d > 0 && isFinite(d)) { S.ld = Math.max(-4, Math.log10(d) - 0.004); show(); } } }, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.9);
      const F = LIM[S.fn], eps = 10 ** S.le, del = 10 ** S.ld, dst = bestDelta(F, eps);
      const wx = 3 * Math.max(del, isFinite(dst) && dst > 0 ? Math.min(dst, 1.5) : del), hy = 3 * eps;
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, F.a - wx, F.a + wx, F.L - hy, F.L + hy, 60, 24, 16, 40);
      axes(k, B, { xs: [F.a - wx, F.a - del, F.a, F.a + del, F.a + wx].filter((v, i, a) => i === 2 || Math.abs(v - F.a) > wx * 0.15 || i % 4 === 0), fx: v => tf(+v.toPrecision(3)), ys: [F.L - eps, F.L, F.L + eps], fy: v => tf(+v.toPrecision(4)) });
      label(k, F.name, B.left + 4, 14, { size: 12, color: C.ink });
      clipB(k, B);
      k.fillStyle = alpha(C.accent, 0.14); k.fillRect(B.left, B.Y(F.L + eps), B.width, B.Y(F.L - eps) - B.Y(F.L + eps));
      k.fillStyle = alpha(C.data, 0.12); k.fillRect(B.X(F.a - del), B.top, B.X(F.a + del) - B.X(F.a - del), B.height);
      k.strokeStyle = alpha(C.accent, 0.7); k.setLineDash([5, 4]); k.lineWidth = 1;
      for (const y of [F.L - eps, F.L + eps]) { k.beginPath(); k.moveTo(B.left, B.Y(y)); k.lineTo(B.left + B.width, B.Y(y)); k.stroke(); }
      k.strokeStyle = alpha(C.data, 0.7);
      for (const x of [F.a - del, F.a + del]) { k.beginPath(); k.moveTo(B.X(x), B.top); k.lineTo(B.X(x), B.top + B.height); k.stroke(); }
      k.setLineDash([]);
      // graph, coloured by where it is
      const n = 1600; let worst = 0, prev = null;
      for (let i = 0; i <= n; i++) {
        const x = F.a - wx + 2 * wx * i / n, y = F.f(x);
        if (!isFinite(y) || Math.abs(x - F.a) < 1e-12) { prev = null; continue; }
        const inside = Math.abs(x - F.a) < del, off = Math.abs(y - F.L);
        if (inside) worst = Math.max(worst, off);
        const col = inside ? (off < eps ? C.good : C.bad) : C.ink;
        if (prev && !(S.fn === "step" && prev[0] < F.a && x >= F.a)) { k.strokeStyle = col; k.lineWidth = inside ? 2.6 : 1.8; k.beginPath(); k.moveTo(B.X(prev[0]), B.Y(prev[1])); k.lineTo(B.X(x), B.Y(y)); k.stroke(); }
        prev = [x, y];
      }
      k.restore();
      dot(k, B.X(F.a), B.Y(F.L), 5, C.panel, C.ink, 2);
      if (S.fn === "step") { dot(k, B.X(F.a), B.Y(1), 4, C.ink); }
      const ok = worst < eps;
      const pf = F.proof ? F.proof(eps) : null;
      out.innerHTML = `ε = <b>${ex(eps, 1)}</b>, δ = <b>${ex(del, 1)}</b>: ` + (ok ? `<b style="color:var(--good)">every x with 0 &lt; |x − a| &lt; δ lands inside the band</b>` : `<b style="color:var(--bad)">some x in the window escapes the band</b> (worst |f(x) − L| = ${ex(worst, 2)})`) +
        `<br>largest δ that works: <b>${dst === 0 ? "none" : isFinite(dst) ? ex(dst, 3) : "any"}</b>` + (pf !== null ? ` · the proof's ${F.why}: ${ex(pf, 3)}, which is smaller, as a proof's δ may be` : ` · ${F.why}`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- limits · bisection and the intermediate value theorem ----------
  const BIS = {
    cubic: { name: "x³ − x − 2 on [1, 2]", f: x => x ** 3 - x - 2, a: 1, b: 2 },
    cos: { name: "cos x − x on [0, 1]", f: x => Math.cos(x) - x, a: 0, b: 1 },
    pole: { name: "1/(x − 1.3) on [1, 2]", f: x => 1 / (x - 1.3), a: 1, b: 2 },
  };
  L.register("bisect", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "cubic", lo: 1, hi: 2, hist: [], run: 0 };
    const reset = () => { const F = BIS[S.fn]; S.lo = F.a; S.hi = F.b; S.hist = [[S.lo, S.hi]]; S.run = 0; };
    const step = () => {
      const F = BIS[S.fn], m = (S.lo + S.hi) / 2;
      if (S.hist.length > 50) return;
      if (Math.sign(F.f(S.lo)) * Math.sign(F.f(m)) <= 0) S.hi = m; else S.lo = m;
      S.hist.push([S.lo, S.hi]);
    };
    reset();
    wire(root, S, { step, run: () => { S.run = 20; }, reset }, () => reset());
    let acc = 0;
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.46, narrow: 1.25 });
      const F = BIS[S.fn], lim = 6;
      const yr = (x0, x1, cap = lim) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 200; i++) { const y = F.f(x0 + (x1 - x0) * i / 200); if (isFinite(y) && Math.abs(y) < cap) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } if (!isFinite(lo)) { lo = -1; hi = 1; } const p = (hi - lo) * 0.12 + 1e-12; return [Math.min(lo, 0) - p, Math.max(hi, 0) + p]; };
      // left: the whole interval, with the nested intervals as bars underneath
      const [y0, y1] = yr(F.a, F.b), nb = Math.min(S.hist.length, 10), barH = 7;
      const A = boxIn(a, F.a, F.b, y0, y1, 44, 22, 12, 40 + nb * (barH + 3));
      axes(k, A, { xs: ticks(F.a, F.b, 4), ys: ticks(y0, y1, 4), fx: tf, fy: tf, grid: true });
      label(k, F.name, A.left + 4, a.y + 13, { size: 12, color: C.ink });
      k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      curve(k, A, x => { const y = F.f(x); return Math.abs(y) > lim * 3 ? NaN : y; }, F.a, F.b, C.ink, 2.2, { n: 600 });
      S.hist.slice(0, nb).forEach(([l, h], i) => {
        const y = A.top + A.height + 24 + i * (barH + 3);
        k.fillStyle = i === S.hist.length - 1 ? C.accent : alpha(C.data, 0.35 + 0.05 * i); k.fillRect(A.X(l), y, Math.max(1.5, A.X(h) - A.X(l)), barH);
      });
      const [lo, hi] = [S.lo, S.hi], m = (lo + hi) / 2;
      dot(k, A.X(lo), A.Y(Math.max(y0, Math.min(y1, F.f(lo)))), 4.5, C.data); dot(k, A.X(hi), A.Y(Math.max(y0, Math.min(y1, F.f(hi)))), 4.5, C.data);
      // right: zoom on the current interval
      const w = Math.max(hi - lo, 1e-15), z0 = lo - 0.6 * w, z1 = hi + 0.6 * w, cap = 4 * Math.max(Math.abs(F.f(lo)), Math.abs(F.f(hi)), 1e-12), [v0, v1] = yr(z0, z1, cap);
      const Bz = boxIn(b, z0, z1, v0, v1, 54, 22, 12, 40);
      axes(k, Bz, { xs: [lo, hi], fx: v => v.toFixed(Math.min(12, Math.max(2, 2 - Math.floor(Math.log10(w))))), ys: [v0, 0, v1], fy: v => ex(v, 0) });
      label(k, `zoomed ×${ex((F.b - F.a) / w, 0)}`, Bz.left + 4, b.y + 13, { size: 12, color: C.ink });
      clipB(k, Bz);
      k.fillStyle = alpha(C.accent, 0.12); k.fillRect(Bz.X(lo), Bz.top, Bz.X(hi) - Bz.X(lo), Bz.height);
      k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(Bz.left, Bz.Y(0)); k.lineTo(Bz.left + Bz.width, Bz.Y(0)); k.stroke();
      k.restore();
      clipB(k, Bz); curve(k, Bz, x => { const y = F.f(x); return Math.abs(y) > cap * 3 ? NaN : y; }, z0, z1, C.ink, 2.2, { n: 600 }); k.restore();
      const fl = F.f(lo), fh = F.f(hi), fm = F.f(m);
      for (const [x, y] of [[lo, fl], [hi, fh]]) dot(k, Bz.X(x), Bz.Y(Math.max(v0, Math.min(v1, y))), 5, C.panel, y < 0 ? C.data : C.accent, 2.5);
      const kk = S.hist.length - 1;
      out.innerHTML = `step <b>${kk}</b> · interval [${lo.toPrecision(10)}, ${hi.toPrecision(10)}] · width 2<sup>−${kk}</sup>(b − a) = <b>${ex(hi - lo, 2)}</b> · f(lo) = ${ex(fl, 2)}, f(hi) = ${ex(fh, 2)}` +
        (S.fn === "pole" && kk > 6 ? `<br><b style="color:var(--bad)">|f| at the midpoint is ${ex(Math.abs(fm), 1)} and growing</b>: the sign change came from a jump through infinity, not a root. The intermediate value theorem needs continuity.` : `<br>the sign of f at the midpoint decides which half keeps the sign change; the intermediate value theorem promises a root in every interval shown.`);
    }
    return { el: root, tick(dt) { if (S.run > 0) { acc += dt; if (acc > 180) { acc = 0; step(); S.run--; } } draw(); } };
  });

  // ---------- series · partial sums ----------
  const zeta = p => { let s = 0; const M = 2000; for (let k = 1; k <= M; k++) s += k ** -p; return s + M ** (1 - p) / (p - 1) - 0.5 * M ** -p + p * M ** (-p - 1) / 12; };
  L.register("partialsums", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: "geo", r: 0.8, p: 2, target: 1.5, ln: 2 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function seq() {
      const N = Math.max(1, Math.round(10 ** S.ln)), sums = [];
      let s = 0, limit = null, bound = null, note = "";
      if (S.s === "geo") {
        const r = S.r; for (let n = 1; n <= N; n++) { s += r ** (n - 1); sums.push(s); }
        if (Math.abs(r) < 1) { limit = 1 / (1 - r); bound = Math.abs(r) ** N / (1 - Math.abs(r)); note = `Σ rⁿ = 1/(1 − r) for |r| &lt; 1; the tail after N terms is |r|ᴺ/(1 − |r|)`; }
        else note = `|r| ≥ 1: the terms do not tend to 0, so the series diverges`;
      } else if (S.s === "p") {
        const p = S.p; for (let n = 1; n <= N; n++) { s += n ** -p; sums.push(s); }
        if (p > 1.0001) { limit = zeta(p); bound = N ** (1 - p) / (p - 1); note = `p &gt; 1 converges (integral test); the tail is below ∫_N^∞ x^−p dx = N^(1−p)/(p − 1)`; }
        else note = p > 0.9999 ? `p = 1, the harmonic series: Hₙ ≈ log n + 0.5772, unbounded but slow` : `p &lt; 1: the terms shrink, yet the sum grows like n^(1−p)/(1 − p)`;
      } else if (S.s === "alt") {
        for (let n = 1; n <= N; n++) { s += (n % 2 ? 1 : -1) / n; sums.push(s); }
        limit = Math.LN2; bound = 1 / (N + 1); note = `alternating series test: the error is below the first omitted term, 1/(N + 1)`;
      } else {
        let pi = 1, qi = 2;
        for (let n = 1; n <= N; n++) { if (s <= S.target) { s += 1 / pi; pi += 2; } else { s -= 1 / qi; qi += 2; } sums.push(s); }
        limit = S.target; note = `the same terms as 1 − ½ + ⅓ − ¼ + …, reordered greedily: add odd terms while below the target, subtract even ones while above. Every term is used once. (Riemann)`;
      }
      return { N, sums, limit, bound, note };
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.44, 0.85);
      const Q = seq(), xs = Q.sums.map((_, i) => Math.log10(i + 1));
      let lo = Math.min(...Q.sums), hi = Math.max(...Q.sums);
      if (Q.limit !== null) { lo = Math.min(lo, Q.limit); hi = Math.max(hi, Q.limit); }
      const pad = (hi - lo) * 0.1 + 0.05; lo -= pad; hi += pad;
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, 0, Math.max(1, S.ln), lo, hi, 54, 24, 16, 40);
      const xt = []; for (let e = 0; e <= Math.floor(Math.max(1, S.ln)); e++) xt.push(e);
      axes(k, B, { xs: xt, fx: v => v === 0 ? "1" : `10${v === 1 ? "" : "^" + v}`.replace("^", "").replace(/10(\d)$/, (m, d) => "10" + "⁰¹²³⁴"[d]), ys: ticks(lo, hi, 5), fy: tf, grid: true, xl: "number of terms n (log scale)" });
      label(k, "partial sums Sₙ", B.left + 4, 14, { size: 12, color: C.ink });
      if (Q.limit !== null) {
        clipB(k, B);
        if (Q.bound !== null && isFinite(Q.bound)) { k.fillStyle = alpha(C.accent, 0.1); const yb = Math.min(Q.bound, hi - lo); k.fillRect(B.left, B.Y(Q.limit + yb), B.width, B.Y(Q.limit - yb) - B.Y(Q.limit + yb)); }
        k.strokeStyle = C.accent; k.setLineDash([6, 4]); k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.left, B.Y(Q.limit)); k.lineTo(B.left + B.width, B.Y(Q.limit)); k.stroke(); k.setLineDash([]);
        k.restore();
      }
      path(k, B, Q.sums.map((v, i) => [xs[i], v]), C.data, 1.8);
      if (Q.N <= 60) Q.sums.forEach((v, i) => dot(k, B.X(xs[i]), B.Y(v), 2.8, C.data));
      const SN = Q.sums[Q.sums.length - 1];
      dot(k, B.X(xs[xs.length - 1]), B.Y(SN), 5, C.panel, C.data, 2.5);
      out.innerHTML = `S<sub>${Q.N}</sub> = <b>${fmt(SN, 6)}</b>` + (Q.limit !== null ? ` · limit <b>${fmt(Q.limit, 6)}</b> · error <b>${ex(Math.abs(Q.limit - SN), 2)}</b>` + (Q.bound !== null ? ` · bound ${ex(Q.bound, 2)} (shaded)` : "") : " · no finite limit") + `<br>${Q.note}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- integrals · Riemann sums and their errors ----------
  const RF = {
    exp: { name: "eˣ on [0, 1]", f: Math.exp, a: 0, b: 1, I: Math.E - 1 },
    sin: { name: "sin x on [0, π]", f: Math.sin, a: 0, b: Math.PI, I: 2 },
    sq: { name: "x² on [0, 1]", f: x => x * x, a: 0, b: 1, I: 1 / 3 },
    peak: { name: "1/(1 + 25x²) on [−1, 1]", f: x => 1 / (1 + 25 * x * x), a: -1, b: 1, I: 0.4 * Math.atan(5) },
  };
  const U = (() => { const r = rng(7), u = []; for (let i = 0; i < 4096; i++) u.push(r()); return u; })();
  function rsum(F, n, kind) {
    const h = (F.b - F.a) / n; let s = 0;
    if (kind === "mc") { for (let i = 0; i < n; i++) s += F.f(F.a + (F.b - F.a) * U[i]); return (F.b - F.a) * s / n; }
    for (let i = 0; i < n; i++) {
      const x = F.a + i * h;
      s += kind === "left" ? F.f(x) : kind === "right" ? F.f(x + h) : kind === "mid" ? F.f(x + h / 2) : (F.f(x) + F.f(x + h)) / 2;
    }
    return h * s;
  }
  const RULE = { left: ["left endpoint", C => C.data, "error ∝ 1/n"], right: ["right endpoint", C => C.class1, "error ∝ 1/n"], mid: ["midpoint", C => C.accent, "error ∝ 1/n²"], trap: ["trapezoid", C => C.good, "error ∝ 1/n²"], mc: ["Monte Carlo", C => C.muted, "error ∝ 1/√n, random"] };
  L.register("riemann", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "exp", rule: "left", ln: 1 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.3 });
      const F = RF[S.fn], n = Math.max(1, Math.round(10 ** S.ln)), h = (F.b - F.a) / n;
      let hi = 0, lo = 0; for (let i = 0; i <= 200; i++) { const y = F.f(F.a + (F.b - F.a) * i / 200); hi = Math.max(hi, y); lo = Math.min(lo, y); }
      const A = boxIn(a, F.a, F.b, lo, hi * 1.1, 40, 22, 12, 36);
      axes(k, A, { xs: ticks(F.a, F.b, 4), fx: tf, ys: ticks(lo, hi, 3), fy: tf });
      label(k, F.name, A.left + 4, a.y + 13, { size: 12, color: C.ink });
      const col = RULE[S.rule][1](C);
      clipB(k, A);
      k.fillStyle = alpha(col, 0.22); k.strokeStyle = alpha(col, 0.8); k.lineWidth = n > 80 ? 0 : 1;
      if (S.rule === "mc") {
        const est = rsum(F, n, "mc") / (F.b - F.a);
        k.fillRect(A.X(F.a), A.Y(est), A.X(F.b) - A.X(F.a), A.Y(0) - A.Y(est));
        for (let i = 0; i < Math.min(n, 400); i++) { const x = F.a + (F.b - F.a) * U[i]; k.strokeStyle = alpha(col, 0.5); k.beginPath(); k.moveTo(A.X(x), A.Y(0)); k.lineTo(A.X(x), A.Y(F.f(x))); k.stroke(); }
      } else {
        for (let i = 0; i < n; i++) {
          const x = F.a + i * h, x2 = x + h;
          k.beginPath();
          if (S.rule === "trap") { k.moveTo(A.X(x), A.Y(0)); k.lineTo(A.X(x), A.Y(F.f(x))); k.lineTo(A.X(x2), A.Y(F.f(x2))); k.lineTo(A.X(x2), A.Y(0)); k.closePath(); }
          else { const y = S.rule === "left" ? F.f(x) : S.rule === "right" ? F.f(x2) : F.f(x + h / 2); k.rect(A.X(x), A.Y(y), A.X(x2) - A.X(x), A.Y(0) - A.Y(y)); }
          k.fill(); if (n <= 80) k.stroke();
        }
      }
      k.restore();
      curve(k, A, F.f, F.a, F.b, C.ink, 2.2, { n: 400 });
      // right: error against n, log-log, for every rule
      const E = boxIn(b, 0, 3, -10, 0, 46, 22, 12, 40);
      axes(k, E, { xs: [0, 1, 2, 3], fx: v => ["1", "10", "100", "1000"][v], ys: [0, -2, -4, -6, -8, -10], fy: v => v === 0 ? "1" : `1e${v}`, grid: true, xl: "n (log scale)" });
      label(k, "|error| (log scale)", E.left + 4, b.y + 13, { size: 12, color: C.ink });
      for (const key of ["left", "mid", "trap", "mc"]) {
        const c = RULE[key][1](C), pts = [];
        for (let i = 0; i <= 90; i++) { const lnn = 3 * i / 90, m = Math.max(1, Math.round(10 ** lnn)); pts.push([Math.log10(m), Math.log10(Math.max(1e-11, Math.abs(rsum(F, m, key) - F.I)))]); }
        path(k, E, pts, key === S.rule ? c : alpha(c, 0.55), key === S.rule ? 2.6 : 1.4);
      }
      const est = rsum(F, n, S.rule), err = est - F.I;
      dot(k, E.X(Math.log10(n)), E.Y(Math.max(-10, Math.log10(Math.max(1e-11, Math.abs(err))))), 5.5, C.panel, col, 2.5);
      let ly = E.top + E.height - 60;
      for (const key of ["left", "mid", "trap", "mc"]) { k.fillStyle = RULE[key][1](C); k.fillRect(E.left + 8, ly - 8, 14, 3); label(k, RULE[key][0], E.left + 28, ly - 4, { size: 11, color: C.ink }); ly += 15; }
      out.innerHTML = `n = <b>${n}</b> · ${RULE[S.rule][0]} sum <b>${fmt(est, 7)}</b> · exact ${fmt(F.I, 7)} · error <b>${ex(err, 2)}</b> · ${RULE[S.rule][2]}` +
        `<br>ten times as many slices: one more digit for the endpoint rules, two for midpoint and trapezoid. Monte Carlo gains half a digit, but its rate does not care about dimension.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- integrals · the area function and the fundamental theorem ----------
  const AF = {
    sin: { name: "f(t) = sin t", f: Math.sin, a: 0, b: 2 * Math.PI },
    wave: { name: "f(t) = cos t + ½ cos 3t", f: t => Math.cos(t) + 0.5 * Math.cos(3 * t), a: 0, b: 2 * Math.PI },
    step: { name: "f(t) = 1 for t < 2, −½ after", f: t => t < 2 ? 1 : -0.5, a: 0, b: 4 },
    gauss: { name: "f(t) = e^(−t²)", f: t => Math.exp(-t * t), a: -3, b: 3 },
  };
  L.register("accumulate", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "sin", u: 0.3, play: false };
    const show = knobs(root, S, 2);
    const playBtn = root.querySelector("[data-act=play]");
    wire(root, S, { play: () => { S.play = !S.play; if (playBtn) playBtn.textContent = S.play ? "pause" : "sweep x"; } }, () => show());
    let G = null;
    L.drag(cv, { hit: (x, y) => inBox(G, x, y) ? "x" : null, move: (nm, x) => { S.u = Math.max(0, Math.min(1, (x - G.left) / G.width)); show(); } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.48, narrow: 1.3 });
      const F = AF[S.fn], N = 800, xs = [], Fv = [0];
      for (let i = 0; i <= N; i++) xs.push(F.a + (F.b - F.a) * i / N);
      for (let i = 1; i <= N; i++) { const m = (xs[i - 1] + xs[i]) / 2; Fv.push(Fv[i - 1] + F.f(m) * (xs[i] - xs[i - 1])); }
      const x = F.a + (F.b - F.a) * S.u, ix = Math.round(S.u * N), Fx = Fv[ix];
      let lo = 0, hi = 0; for (const t of xs) { lo = Math.min(lo, F.f(t)); hi = Math.max(hi, F.f(t)); }
      const A = boxIn(a, F.a, F.b, lo - 0.1, hi + 0.15, 40, 22, 12, 36); G = A;
      axes(k, A, { xs: ticks(F.a, F.b, 4), fx: tf, ys: ticks(lo, hi, 3), fy: tf });
      label(k, `${F.name}: area from ${tf(F.a)} to x`, A.left + 4, a.y + 13, { size: 12, color: C.ink });
      clipB(k, A);
      for (let i = 0; i < ix; i++) { const y = F.f((xs[i] + xs[i + 1]) / 2); k.fillStyle = alpha(y >= 0 ? C.accent : C.data, 0.3); k.fillRect(A.X(xs[i]), Math.min(A.Y(0), A.Y(y)), A.X(xs[i + 1]) - A.X(xs[i]) + 0.5, Math.abs(A.Y(y) - A.Y(0))); }
      k.restore();
      k.strokeStyle = alpha(C.ink, 0.4); k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      curve(k, A, F.f, F.a, F.b, C.ink, 2.2, { n: 600 });
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(A.X(x), A.top); k.lineTo(A.X(x), A.top + A.height); k.stroke(); k.setLineDash([]);
      dot(k, A.X(x), A.Y(F.f(x)), 5.5, C.panel, C.accent, 2.5);
      // right: F(x), with its tangent of slope f(x)
      let flo = Math.min(...Fv), fhi = Math.max(...Fv); const pad = (fhi - flo) * 0.12 + 0.05;
      const Bf = boxIn(b, F.a, F.b, flo - pad, fhi + pad, 40, 22, 12, 36);
      axes(k, Bf, { xs: ticks(F.a, F.b, 4), fx: tf, ys: ticks(flo, fhi, 3), fy: tf });
      label(k, "F(x) = ∫ f, and its tangent at x", Bf.left + 4, b.y + 13, { size: 12, color: C.ink });
      path(k, Bf, xs.map((t, i) => [t, Fv[i]]), C.data, 2.2);
      const sl = F.f(x), dx = (F.b - F.a) * 0.15;
      path(k, Bf, [[x - dx, Fx - sl * dx], [x + dx, Fx + sl * dx]], C.accent, 2);
      dot(k, Bf.X(x), Bf.Y(Fx), 5.5, C.panel, C.data, 2.5);
      const j = Math.min(N, ix + 1), i0 = Math.max(0, ix - 1), dq = (Fv[j] - Fv[i0]) / (xs[j] - xs[i0]);
      out.innerHTML = `x = <b>${fmt(x, 3)}</b> · F(x) = signed area = <b>${fmt(Fx, 4)}</b> · slope of F at x (difference quotient) <b>${fmt(dq, 4)}</b> · f(x) = <b>${fmt(sl, 4)}</b>` +
        `<br>where f is positive F climbs, where f is negative F falls, and the slope of F is f itself.` + (S.fn === "step" ? " At the jump F has a corner: F is continuous everywhere but differentiable only where f is continuous." : "");
    }
    return { el: root, tick(dt) { if (S.play) { S.u += dt / 6000; if (S.u > 1) S.u = 0; show(); } draw(); } };
  });

  // ---------- multiple integrals · how a map stretches area ----------
  const MAPS = {
    linear: { name: "T(u, v) = (2u + v, ½u + 1.5v)", T: ([u, v]) => [2 * u + v, 0.5 * u + 1.5 * v], J: () => [2, 1, 0.5, 1.5], dom: [-1, 1, -1, 1], p: [0.2, 0.3], half: 3, c: [0, 0], ul: "u", vl: "v" },
    polar: { name: "T(r, θ) = (r cos θ, r sin θ)", T: ([r, t]) => [r * Math.cos(t), r * Math.sin(t)], J: ([r, t]) => [Math.cos(t), -r * Math.sin(t), Math.sin(t), r * Math.cos(t)], dom: [0, 2, 0, 2 * Math.PI], p: [1.3, 0.9], half: 2.2, c: [0, 0], ul: "r", vl: "θ" },
    coupling: { name: "coupling layer: (u, v) ↦ (u, v·e^(u/2) + u²/2)", T: ([u, v]) => [u, v * Math.exp(u / 2) + u * u / 2], J: ([u, v]) => [1, 0, 0.5 * v * Math.exp(u / 2) + u, Math.exp(u / 2)], dom: [-1.5, 1.5, -1.5, 1.5], p: [0.8, -0.3], half: 2.6, c: [0, 0.6], ul: "u", vl: "v" },
    swirl: { name: "swirl: turn by 2.5e^(−r²)", T: ([u, v]) => { const r2 = u * u + v * v, a = 2.5 * Math.exp(-r2), c = Math.cos(a), s = Math.sin(a); return [c * u - s * v, s * u + c * v]; }, J: null, dom: [-1.5, 1.5, -1.5, 1.5], p: [0.5, 0.2], half: 1.7, c: [0, 0], ul: "u", vl: "v" },
  };
  const numJ = (T, p, h = 1e-5) => { const a = T([p[0] + h, p[1]]), b = T([p[0] - h, p[1]]), c = T([p[0], p[1] + h]), d = T([p[0], p[1] - h]); return [(a[0] - b[0]) / (2 * h), (c[0] - d[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (c[1] - d[1]) / (2 * h)]; };
  L.register("jacgrid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: "polar", p: MAPS.polar.p.slice(), lh: -0.8 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => { S.p = MAPS[S.m].p.slice(); show(); });
    let D = null;
    L.drag(cv, { hit: (x, y) => inBox(D, x, y) ? "p" : null, move: (nm, x, y) => { const M = MAPS[S.m]; S.p = [M.dom[0] + (x - D.left) / D.width * (M.dom[1] - M.dom[0]), M.dom[2] + (1 - (y - D.top) / D.height) * (M.dom[3] - M.dom[2])]; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.42, wide: 0.5, narrow: 1.6 });
      const M = MAPS[S.m], [u0, u1, v0, v1] = M.dom, hu = (u1 - u0) * 10 ** S.lh / 2, hv = (v1 - v0) * 10 ** S.lh / 2;
      const p = [Math.max(u0 + hu, Math.min(u1 - hu, S.p[0])), Math.max(v0 + hv, Math.min(v1 - hv, S.p[1]))];
      D = boxIn(a, u0, u1, v0, v1, 40, 24, 12, 36);
      axes(k, D, { xs: [u0, u1].map(v => +v.toFixed(2)), ys: [v0, v1].map(v => +v.toFixed(2)), fx: tf, fy: tf, xl: M.ul, yl: "" });
      label(k, `the (${M.ul}, ${M.vl}) plane`, D.left + 4, a.y + 14, { size: 12, color: C.ink });
      const G = 10;
      k.strokeStyle = alpha(C.muted, 0.45); k.lineWidth = 1;
      for (let i = 0; i <= G; i++) { const u = u0 + (u1 - u0) * i / G, v = v0 + (v1 - v0) * i / G; k.beginPath(); k.moveTo(D.X(u), D.Y(v0)); k.lineTo(D.X(u), D.Y(v1)); k.moveTo(D.X(u0), D.Y(v)); k.lineTo(D.X(u1), D.Y(v)); k.stroke(); }
      const cell = [[p[0] - hu, p[1] - hv], [p[0] + hu, p[1] - hv], [p[0] + hu, p[1] + hv], [p[0] - hu, p[1] + hv]];
      k.fillStyle = alpha(C.accent, 0.45); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); cell.forEach(([u, v], i) => i ? k.lineTo(D.X(u), D.Y(v)) : k.moveTo(D.X(u), D.Y(v))); k.closePath(); k.fill(); k.stroke();
      // right: the image grid and the image of the cell
      const B = { ...(() => { const s = (Math.min(b.w, b.h - 20) - 24) / (2 * M.half), ox = b.x + b.w / 2, oy = b.y + 20 + (b.h - 20) / 2; return { X: x => ox + (x - M.c[0]) * s, Y: y => oy - (y - M.c[1]) * s }; })() };
      label(k, M.name, b.x + 4, b.y + 14, { size: 12, color: C.ink });
      clip(k, b.x, b.y + 18, b.w, b.h - 18);
      k.strokeStyle = alpha(C.muted, 0.45); k.lineWidth = 1;
      for (let i = 0; i <= G; i++) for (const dir of [0, 1]) {
        k.beginPath();
        for (let j = 0; j <= 60; j++) { const s = j / 60, q = dir ? [u0 + (u1 - u0) * i / G, v0 + (v1 - v0) * s] : [u0 + (u1 - u0) * s, v0 + (v1 - v0) * i / G], [x, y] = M.T(q); j ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); }
        k.stroke();
      }
      // the image of the cell boundary, sampled finely, and its area by the shoelace formula
      const bd = []; for (let e = 0; e < 4; e++) for (let j = 0; j < 40; j++) { const A = cell[e], Q = cell[(e + 1) % 4], s = j / 40; bd.push(M.T([A[0] + s * (Q[0] - A[0]), A[1] + s * (Q[1] - A[1])])); }
      let area = 0; for (let i = 0; i < bd.length; i++) { const [x1, y1] = bd[i], [x2, y2] = bd[(i + 1) % bd.length]; area += x1 * y2 - x2 * y1; } area = Math.abs(area) / 2;
      k.fillStyle = alpha(C.accent, 0.45); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); bd.forEach(([x, y], i) => i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y))); k.closePath(); k.fill(); k.stroke();
      const J = M.J ? M.J(p) : numJ(M.T, p), Tp = M.T(p), det = J[0] * J[3] - J[1] * J[2];
      // the linear approximation: the parallelogram spanned by J·(2hu, 0) and J·(0, 2hv)
      const c0 = [Tp[0] - J[0] * hu - J[1] * hv, Tp[1] - J[2] * hu - J[3] * hv], e1 = [2 * J[0] * hu, 2 * J[2] * hu], e2 = [2 * J[1] * hv, 2 * J[3] * hv];
      k.strokeStyle = C.ink; k.setLineDash([4, 3]); k.lineWidth = 1.4; k.beginPath();
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t], i) => { const x = c0[0] + s * e1[0] + t * e2[0], y = c0[1] + s * e1[1] + t * e2[1]; i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); });
      k.closePath(); k.stroke(); k.setLineDash([]);
      k.restore();
      const a0 = 4 * hu * hv;
      out.innerHTML = `cell at (${M.ul}, ${M.vl}) = (${fmt(p[0], 2)}, ${fmt(p[1], 2)}), area ${ex(a0, 2)} → image area <b>${ex(area, 3)}</b> · ratio <b>${fmt(area / a0, 4)}</b> · |det DT| there = <b>${fmt(Math.abs(det), 4)}</b>` +
        `<br>shrink the cell and the ratio becomes |det DT|: dashed is the parallelogram of the linear map DT. ${S.m === "polar" ? "For polar coordinates |det| = r, so dA = r dr dθ." : S.m === "swirl" ? "The swirl turns each circle rigidly, so it preserves area: det = 1 everywhere." : S.m === "coupling" ? "The Jacobian is triangular, so det = e^(u/2) is just its diagonal: the trick that makes flows cheap." : "A linear map scales every area by the same |det A|."}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- multiple integrals · how a density transforms (a one-dimensional flow) ----------
  const FLOWS = {
    affine: { name: "y = 0.5x + 1", T: x => 0.5 * x + 1, d: () => 0.5, y: [-1, 3] },
    exp: { name: "y = eˣ", T: Math.exp, d: Math.exp, y: [0, 6] },
    sinh: { name: "y = sinh x", T: Math.sinh, d: Math.cosh, y: [-5, 5] },
    tanh: { name: "y = 2 tanh x", T: x => 2 * Math.tanh(x), d: x => 2 / Math.cosh(x) ** 2, y: [-2.05, 2.05] },
  };
  const ZS = (() => { const r = rng(3), z = []; for (let i = 0; i < 40000; i++) z.push(gauss(r)); return z; })();
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  L.register("flow1d", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { T: "exp", x: 0.5 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.3 });
      const F = FLOWS[S.T], [y0, y1] = F.y;
      // left: the map, with a thin slice [x, x + dx] and its image
      const A = boxIn(a, -3, 3, y0, y1, 40, 22, 12, 36);
      axes(k, A, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: ticks(y0, y1, 4), fy: tf, xl: "x ~ N(0, 1)" });
      label(k, F.name, A.left + 4, a.y + 13, { size: 12, color: C.ink });
      // p_X along the bottom
      const sc = A.height * 0.25 / phi(0);
      curve(k, A, x => y0 + phi(x) * sc / (A.height / (y1 - y0)), -3, 3, alpha(C.data, 0.8), 1.6);
      curve(k, A, F.T, -3, 3, C.ink, 2.4, { n: 400 });
      const dx = 0.15, x = S.x, ya = F.T(x), yb = F.T(x + dx);
      clipB(k, A);
      k.fillStyle = alpha(C.data, 0.25); k.fillRect(A.X(x), A.top, A.X(x + dx) - A.X(x), A.height);
      k.fillStyle = alpha(C.accent, 0.25); k.fillRect(A.left, A.Y(Math.max(ya, yb)), A.width, Math.abs(A.Y(ya) - A.Y(yb)));
      k.restore();
      // right: histogram of Y = T(X) against the formula
      const nb = 60, w = (y1 - y0) / nb, cnt = new Array(nb).fill(0);
      for (const z of ZS) { const y = F.T(z), i = Math.floor((y - y0) / w); if (i >= 0 && i < nb) cnt[i]++; }
      const dens = cnt.map(c => c / (ZS.length * w));
      const inv = y => { let lo = -12, hi = 12; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; F.T(m) < y ? lo = m : hi = m; } return (lo + hi) / 2; };
      const pY = y => { if (S.T === "exp" && y <= 0) return 0; if (S.T === "tanh" && Math.abs(y) >= 2) return 0; const xi = inv(y); return phi(xi) / Math.abs(F.d(xi)); };
      let top = Math.max(...dens); for (let i = 0; i <= 200; i++) top = Math.max(top, pY(y0 + (y1 - y0) * i / 200) || 0); top = Math.min(top, 3);
      const B = boxIn(b, y0, y1, 0, top * 1.1, 40, 22, 12, 36);
      axes(k, B, { xs: ticks(y0, y1, 4), fx: tf, ys: ticks(0, top, 3), fy: tf, xl: "y = T(x)" });
      label(k, "histogram of T(X), and p_X(T⁻¹y)·|dT⁻¹/dy|", B.left + 4, b.y + 13, { size: 12, color: C.ink });
      clipB(k, B);
      k.fillStyle = alpha(C.data, 0.35);
      dens.forEach((d, i) => k.fillRect(B.X(y0 + i * w) + 0.5, B.Y(d), B.X(y0 + (i + 1) * w) - B.X(y0 + i * w) - 1, B.Y(0) - B.Y(d)));
      k.fillStyle = alpha(C.accent, 0.25); k.fillRect(B.X(Math.min(ya, yb)), B.top, Math.abs(B.X(yb) - B.X(ya)), B.height);
      k.restore();
      curve(k, B, pY, y0 + 1e-6, y1 - 1e-6, C.accent, 2.4, { n: 400 });
      const d = F.d(x), py = phi(x) / Math.abs(d);
      out.innerHTML = `x = <b>${fmt(x, 2)}</b> → y = T(x) = <b>${fmt(ya, 3)}</b> · T′(x) = ${fmt(d, 3)} · p_X(x) = ${fmt(phi(x), 4)} · p_Y(y) = p_X(x)/|T′(x)| = <b>${fmt(py, 4)}</b>` +
        `<br>log p_Y(y) = log p_X(x) − log|T′(x)| = ${fmt(Math.log(phi(x)), 3)} − ${fmt(Math.log(Math.abs(d)), 3)} = <b>${fmt(Math.log(py), 3)}</b>. The blue slice of x-probability lands on the orange slice of y: where T stretches, the density thins.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- multiple integrals · where volume lives in high dimensions ----------
  const shellCache = {};
  function norms(d) {
    if (shellCache[d]) return shellCache[d];
    const r = rng(100 + d), out = [], n = d > 300 ? 1500 : 3000;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < d; j++) { const z = gauss(r); s += z * z; } out.push(Math.sqrt(s)); }
    return (shellCache[d] = out);
  }
  L.register("shell", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ld: 0.3 };
    const show = knobs(root, S, 2);
    root.querySelectorAll("[data-out=ld]").forEach(o => o.remove());
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.3 });
      const d = Math.max(1, Math.round(10 ** S.ld)), R = norms(d), sd = Math.sqrt(d);
      const x0 = Math.max(0, sd - 4.5), x1 = sd + 4.5, nb = 45, w = (x1 - x0) / nb, cnt = new Array(nb).fill(0);
      for (const r of R) { const i = Math.floor((r - x0) / w); if (i >= 0 && i < nb) cnt[i]++; }
      const dens = cnt.map(c => c / (R.length * w));
      const chi = r => r <= 0 ? 0 : Math.exp((d - 1) * Math.log(r) - r * r / 2 - (d / 2 - 1) * Math.LN2 - lgamma(d / 2));
      let top = Math.max(...dens, chi(Math.sqrt(Math.max(d - 1, 0.01))));
      const A = boxIn(a, x0, x1, 0, top * 1.15, 40, 22, 12, 36);
      axes(k, A, { xs: ticks(x0, x1, 5), fx: tf, ys: ticks(0, top, 3), fy: tf, xl: "‖x‖ for x ~ N(0, I_d)" });
      label(k, `d = ${d}: the length of a Gaussian vector`, A.left + 4, a.y + 13, { size: 12, color: C.ink });
      k.fillStyle = alpha(C.data, 0.35);
      dens.forEach((v, i) => k.fillRect(A.X(x0 + i * w) + 0.5, A.Y(v), A.X(x0 + (i + 1) * w) - A.X(x0 + i * w) - 1, A.Y(0) - A.Y(v)));
      curve(k, A, chi, x0, x1, C.accent, 2.2, { n: 300 });
      k.strokeStyle = C.ink; k.setLineDash([4, 3]); k.beginPath(); k.moveTo(A.X(sd), A.top); k.lineTo(A.X(sd), A.top + A.height); k.stroke(); k.setLineDash([]);
      label(k, "√d", A.X(sd) + 4, A.top + 10, { size: 11, color: C.ink });
      // right: fraction of the unit ball within ε of its surface
      const E = boxIn(b, 0, 3, 0, 1, 40, 22, 12, 40);
      axes(k, E, { xs: [0, 1, 2, 3], fx: v => ["1", "10", "100", "1000"][v], ys: [0, 0.5, 1], grid: true, xl: "dimension d (log scale)" });
      label(k, "volume near the surface", E.left + 4, b.y + 13, { size: 12, color: C.ink });
      [[0.01, C.data], [0.05, C.accent], [0.2, C.good]].forEach(([e, c], j) => {
        curve(k, E, s => 1 - (1 - e) ** (10 ** s), 0, 3, c, 2);
        label(k, `ε = ${e}`, E.left + 8, E.top + 14 + 14 * j, { size: 11, color: c });
      });
      k.strokeStyle = C.ink; k.setLineDash([3, 3]); k.beginPath(); k.moveTo(E.X(Math.log10(d)), E.top); k.lineTo(E.X(Math.log10(d)), E.top + E.height); k.stroke(); k.setLineDash([]);
      const mean = R.reduce((s, v) => s + v, 0) / R.length, sdev = Math.sqrt(R.reduce((s, v) => s + (v - mean) ** 2, 0) / R.length);
      const lV = d / 2 * Math.log(Math.PI) - lgamma(d / 2 + 1), Vd = Math.exp(lV), ratio = (lV - d * Math.LN2) / Math.LN10;
      out.innerHTML = `d = <b>${d}</b> · ‖x‖: mean <b>${fmt(mean, 3)}</b> (√d = ${fmt(sd, 3)}), spread <b>${fmt(sdev, 3)}</b> (→ 1/√2 ≈ 0.707) · volume of the unit ball V_d = <b>${Vd > 1e-3 ? ex(Vd, 3) : "10^" + fmt(lV / Math.LN10, 1)}</b> · ball / cube [−1, 1]^d = 10^${fmt(ratio, 1)}` +
        `<br>the Gaussian's mass sits on a thin shell of radius √d, nowhere near its peak at 0, and ${fmt(100 * (1 - 0.99 ** d), 1)}% of the ball is within 0.01 of its surface. This is where a diffusion model's noise lives.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- vector calculus · divergence, curl, Gauss and Green on a draggable circle ----------
  const VF = {
    source: { name: "F = (x, y)", F: (x, y) => [x, y], D: () => [2, 0] },
    rotation: { name: "F = (−y, x)", F: (x, y) => [-y, x], D: () => [0, 2] },
    shear: { name: "F = (y, 0)", F: (x, y) => [y, 0], D: () => [0, -1] },
    saddle: { name: "F = (x, −y)", F: (x, y) => [x, -y], D: () => [0, 0] },
    mixed: { name: "F = (x², xy)", F: (x, y) => [x * x, x * y], D: (x, y) => [3 * x, y] },
    vortex: { name: "F = (−y, x)/r²", F: (x, y) => { const r = x * x + y * y + 1e-12; return [-y / r, x / r]; }, sing: true, D: () => [0, 0] },
    charge: { name: "F = (x, y)/r²", F: (x, y) => { const r = x * x + y * y + 1e-12; return [x / r, y / r]; }, sing: true, D: () => [0, 0] },
  };
  const z = (v, d) => fmt(Math.abs(v) < 0.5 * 10 ** -d ? 0 : v, d);
  L.register("vfield", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "source", show: "div", cx: 0.4, cy: 0.2, r: 0.7, dye: null };
    const show = knobs(root, S, 2);
    const seed = () => { const g = rng(5), P = []; for (let i = 0; i < 260; i++) { const t = 2 * Math.PI * g(), s = S.r * Math.sqrt(g()); P.push([S.cx + s * Math.cos(t), S.cy + s * Math.sin(t)]); } S.dye = P; };
    wire(root, S, { dye: seed, clear: () => { S.dye = null; } }, key => { if (key === "f") S.dye = null; show(); });
    let B = null;
    L.drag(cv, { hit: (x, y) => B && Math.hypot(x - B.X(S.cx), y - B.Y(S.cy)) < Math.max(24, S.r * B.s) ? "c" : null, move: (nm, x, y) => { const [u, v] = B.inv(x, y); S.cx = Math.max(-1.8, Math.min(1.8, u)); S.cy = Math.max(-1.8, Math.min(1.8, v)); S.dye = null; } });
    function draw() {
      const { k, W, H } = shape(cv, 0.56, 1.12);
      const V = VF[S.f], F = V.F;
      const pane = W < 600 ? { x: 0, y: 0, w: W, h: W } : { x: 0, y: 0, w: H, h: H };
      B = sq(pane, 0, 0, 2, 10);
      // background: divergence or curl, coloured by sign
      const n = 48, off = document.createElement("canvas"); off.width = off.height = n;
      const ok = off.getContext("2d");
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = -2 + 4 * (i + 0.5) / n, y = 2 - 4 * (j + 0.5) / n, v = V.D(x, y)[S.show === "div" ? 0 : 1];
        if (!isFinite(v) || Math.abs(v) < 1e-6) continue;
        ok.fillStyle = alpha(v > 0 ? C.accent : C.data, Math.min(0.4, Math.abs(v) / 7));
        ok.fillRect(i, j, 1, 1);
      }
      k.save(); k.imageSmoothingEnabled = true; k.drawImage(off, B.left, B.top, B.width, B.height); k.restore();
      k.strokeStyle = C.line; k.strokeRect(B.left, B.top, B.width, B.height);
      // arrows
      const m = 15; let big = 0; const arr = [];
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const x = -2 + 4 * (i + 0.5) / m, y = -2 + 4 * (j + 0.5) / m, v = F(x, y), s = Math.hypot(v[0], v[1]); arr.push([x, y, v, s]); if (isFinite(s)) big = Math.max(big, V.sing ? Math.min(s, 2) : s); }
      const L0 = 4 / m * 0.42;
      for (const [x, y, v, s] of arr) { if (!(s > 1e-9)) continue; const l = L0 * Math.min(1, s / big), ux = v[0] / s, uy = v[1] / s; L.arrow(k, B.X(x - ux * l / 2), B.Y(y - uy * l / 2), B.X(x + ux * l / 2), B.Y(y + uy * l / 2), alpha(C.ink, 0.75), 1.6); }
      // dye
      if (S.dye) { k.fillStyle = alpha(C.class1 || C.good, 0.8); for (const [x, y] of S.dye) if (Math.abs(x) < 2 && Math.abs(y) < 2) k.fillRect(B.X(x) - 1.5, B.Y(y) - 1.5, 3, 3); }
      // the circle, with the normal component of F drawn on it
      const N = 720; let flux = 0, circ = 0;
      for (let i = 0; i < N; i++) { const t = 2 * Math.PI * (i + 0.5) / N, nx = Math.cos(t), ny = Math.sin(t), v = F(S.cx + S.r * nx, S.cy + S.r * ny); flux += (v[0] * nx + v[1] * ny) * S.r * 2 * Math.PI / N; circ += (-v[0] * ny + v[1] * nx) * S.r * 2 * Math.PI / N; }
      k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath(); k.arc(B.X(S.cx), B.Y(S.cy), S.r * B.s, 0, 2 * Math.PI); k.stroke();
      dot(k, B.X(S.cx), B.Y(S.cy), 4, C.accent);
      // integrals of div and curl over the disc (midpoint rule in polar coordinates)
      let idv = 0, icu = 0; const nr = 60, nt = 90;
      for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const rr = S.r * (i + 0.5) / nr, t = 2 * Math.PI * (j + 0.5) / nt, [dv, cu] = V.D(S.cx + rr * Math.cos(t), S.cy + rr * Math.sin(t)), w = rr * (S.r / nr) * (2 * Math.PI / nt); if (isFinite(dv)) idv += dv * w; if (isFinite(cu)) icu += cu * w; }
      const [d0, c0] = V.D(S.cx, S.cy), hasO = V.sing && Math.hypot(S.cx, S.cy) < S.r;
      // side text on a desktop
      if (W >= 600) {
        const tx = pane.w + 24; let ty = 30;
        label(k, V.name, tx, ty, { size: 15, color: C.ink, font: C.display }); ty += 26;
        const row = (t, c = C.ink) => { label(k, t, tx, ty, { size: 12, color: c }); ty += 19; };
        row("at the centre of the circle:", C.muted);
        row(`  div F = ${z(d0, 3)}, curl F = ${z(c0, 3)}`);
        ty += 8; row("Gauss (in 2D):", C.muted);
        row(`  outward flux ∮ F·n ds = ${z(flux, 4)}`, C.accent);
        row(`  ∬ div F dA            = ${z(idv, 4)}`, C.accent);
        ty += 8; row("Green / Stokes:", C.muted);
        row(`  circulation ∮ F·dr   = ${z(circ, 4)}`, C.data);
        row(`  ∬ curl F dA           = ${z(icu, 4)}`, C.data);
        ty += 8; row(`shading: ${S.show === "div" ? "divergence" : "curl"} (orange +, blue −)`, C.muted);
      }
      out.innerHTML = `circle at (${fmt(S.cx, 2)}, ${fmt(S.cy, 2)}), radius ${fmt(S.r, 2)} · flux <b>${z(flux, 4)}</b> vs ∬ div <b>${z(idv, 4)}</b> · circulation <b>${z(circ, 4)}</b> vs ∬ curl <b>${z(icu, 4)}</b>` +
        (hasO ? `<br><b style="color:var(--bad)">the circle encloses the singularity at 0</b>: div and curl vanish everywhere else, yet the boundary integral is 2π. The theorems need F smooth on the whole disc.` : `<br>drag the circle. Boundary and interior agree wherever F is smooth inside; shrink the circle and flux/area → div F, circulation/area → curl F.`);
    }
    return {
      el: root,
      tick(dt) {
        if (S.dye) { const h = Math.min(dt, 50) / 1000 * 0.5, F = VF[S.f].F; S.dye = S.dye.map(([x, y]) => { const a = F(x, y), m = [x + h * a[0] / 2, y + h * a[1] / 2], b = F(m[0], m[1]); return [x + h * b[0], y + h * b[1]]; }); }
        draw();
      },
    };
  });
})();
