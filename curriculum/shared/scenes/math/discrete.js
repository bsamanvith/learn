// Scenes for the discrete-mathematics chapters (math/discrete/*): generating functions, graphs.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, path, label, dot, knobs, wire } = L;

  // log10 of a positive BigInt, accurate to ~15 digits.
  const blog = b => { const s = b.toString(); return s.length - 1 + Math.log10(Number(s.slice(0, 16)) / 10 ** Math.min(15, s.length - 1)); };
  const bfmt = b => {
    const s = b.toString();
    if (s.length <= 12) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${s[0]}.${s.slice(1, 4)} × 10<sup>${s.length - 1}</sup>`;
  };
  const sup = v => { const ex = Math.floor(v), m = 10 ** (v - ex); return ex < 6 ? (10 ** v).toFixed(ex < 2 ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : `${fmt(m, 3)} × 10<sup>${ex}</sup>`; };
  const lfact = n => { let s = 0; for (let j = 2; j <= n; j++) s += Math.log10(j); return s; };
  const ways = (N, coins) => {
    const a = Array.from({ length: N + 1 }, (_, i) => (i === 0 ? 1n : 0n));
    for (const c of coins) for (let k = c; k <= N; k++) a[k] += a[k - c];
    return a;
  };

  // ---------- coefficients against the singularity that controls them ----------
  const NMAX = 120;
  const SEQ = {
    fib: {
      note: "growth (1/ρ)ⁿ = φⁿ",
      name: "Fibonacci", gf: "x / (1 − x − x²)", asyName: "φⁿ/√5",
      make() { const a = [0n, 1n]; for (let n = 2; n <= NMAX; n++) a.push(a[n - 1] + a[n - 2]); return a; },
      asy: n => n * Math.log10((1 + Math.sqrt(5)) / 2) - Math.log10(Math.sqrt(5)),
      sing: [[(Math.sqrt(5) - 1) / 2, 0], [-(Math.sqrt(5) + 1) / 2, 0]], rho: (Math.sqrt(5) - 1) / 2, kind: "simple pole",
    },
    catalan: {
      note: "growth 4ⁿ, and the square root gives n⁻³ᐟ²",
      name: "Catalan", gf: "(1 − √(1 − 4x)) / 2x", asyName: "4ⁿ / (n³ᐟ²√π)",
      make() { const a = [1n]; for (let n = 0; n < NMAX; n++) a.push((a[n] * BigInt(2 * (2 * n + 1))) / BigInt(n + 2)); return a; },
      asy: n => n * Math.log10(4) - 1.5 * Math.log10(n) - 0.5 * Math.log10(Math.PI),
      sing: [[0.25, 0]], rho: 0.25, kind: "square-root branch point",
    },
    coins: {
      note: "ρ = 1: polynomial growth, degree 2 from the triple pole",
      name: "change with 1, 2, 5", gf: "1 / ((1 − x)(1 − x²)(1 − x⁵))", asyName: "n²/20 + 2n/5",
      make: () => ways(NMAX, [1, 2, 5]),
      asy: n => Math.log10(n * n / 20 + 2 * n / 5),
      sing: [[1, 0], [-1, 0], ...[1, 2, 3, 4].map(j => [Math.cos(2 * Math.PI * j / 5), Math.sin(2 * Math.PI * j / 5)])], rho: 1, kind: "triple pole",
    },
    derange: {
      note: "aₙ/n! → residue 1/e",
      name: "derangements", gf: "EGF e⁻ˣ / (1 − x)", asyName: "n!/e",
      make() { const a = [1n, 0n]; for (let n = 2; n <= NMAX; n++) a.push(BigInt(n - 1) * (a[n - 1] + a[n - 2])); return a; },
      asy: n => lfact(n) - Math.log10(Math.E),
      sing: [[1, 0]], rho: 1, kind: "simple pole of the EGF",
    },
    partitions: {
      note: "ρ = 1 but growth is faster than any polynomial",
      name: "partitions", gf: "∏ 1 / (1 − xᵏ)", asyName: "exp(π√(2n/3)) / (4n√3)",
      make: () => ways(NMAX, Array.from({ length: NMAX }, (_, i) => i + 1)),
      asy: n => (Math.PI * Math.sqrt(2 * n / 3)) / Math.LN10 - Math.log10(4 * n * Math.sqrt(3)),
      sing: (() => { const s = []; for (let q = 1; q <= 12; q++) for (let p = 0; p < q; p++) { if (q > 1 && gcd(p, q) !== 1) continue; s.push([Math.cos(2 * Math.PI * p / q), Math.sin(2 * Math.PI * p / q)]); } return s; })(),
      rho: 1, kind: "every root of unity (a natural boundary)",
    },
  };
  function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  const cache = {};

  L.register("gf-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { seq: "fib", n: 40 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const Q = SEQ[S.seq]; const a = cache[S.seq] || (cache[S.seq] = Q.make());
      const n = Math.round(S.n);
      const { k, a: pa, b: pb } = panes(cv, { frac: 0.58, wide: 0.44, narrow: 1.5 });
      // Left: log10 a_n (dots) and the asymptotic formula (line).
      let ymax = 1;
      for (let j = 1; j <= n; j++) if (a[j] > 0n) ymax = Math.max(ymax, blog(a[j]));
      ymax = Math.max(1, Math.ceil(ymax * 1.05));
      const A = boxIn(pa, 0, n, 0, ymax, 44, 26, 10, 34);
      const ystep = ymax <= 6 ? 1 : ymax <= 12 ? 2 : ymax <= 30 ? 5 : ymax <= 80 ? 10 : 50;
      const ys = []; for (let v = 0; v <= ymax; v += ystep) ys.push(v);
      const xstep = n <= 20 ? 5 : n <= 60 ? 10 : 20, xs = []; for (let v = 0; v <= n; v += xstep) xs.push(v);
      axes(k, A, { xs, ys, fy: v => (v === 0 ? "1" : `1e${v}`), xl: "n", yl: "", grid: true });
      label(k, `aₙ (dots) and ${Q.asyName} (line)`, A.left, A.top - 10, { size: 11 });
      const line = []; for (let t = 1; t <= n; t += n / 200) line.push([t, Math.max(0, Q.asy(t))]);
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      path(k, A, line, C.accent, 2);
      k.restore();
      const r = n <= 40 ? 3 : 2;
      for (let j = 1; j <= n; j++) if (a[j] > 0n) dot(k, A.X(j), A.Y(blog(a[j])), r, C.data);
      // Right: the complex plane of x, with the singularities and the circle of convergence.
      const B = boxIn(pb, -2, 2, -2, 2, 14, 26, 10, 20);
      const side = Math.min(B.width, B.height);
      const cx = B.left + B.width / 2, cy = B.top + B.height / 2, sc = side / 4;
      const X = x => cx + x * sc, Y = y => cy - y * sc;
      k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1;
      k.beginPath(); k.moveTo(X(-2), Y(0)); k.lineTo(X(2), Y(0)); k.moveTo(X(0), Y(-2)); k.lineTo(X(0), Y(2)); k.stroke();
      k.setLineDash([2, 3]); k.beginPath(); k.arc(cx, cy, sc, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]);
      k.fillStyle = alpha(C.accent, 0.1); k.strokeStyle = C.accent; k.lineWidth = 2;
      k.beginPath(); k.arc(cx, cy, Q.rho * sc, 0, 2 * Math.PI); k.fill(); k.stroke();
      for (const [x, y] of Q.sing) {
        const near = Math.abs(Math.hypot(x, y) - Q.rho) < 1e-9;
        const rr = Q.sing.length > 10 ? 2.6 : near ? 5 : 3.5;
        dot(k, X(x), Y(y), rr, near ? C.accent : C.panel, near ? C.ink : C.muted, Q.sing.length > 10 ? 1 : 1.5);
      }
      label(k, "x-plane: singularities of the GF", X(-2), B.top - 10, { size: 11 });
      label(k, "1", X(1) + 4, Y(0) + 14, { size: 10, color: C.muted });
      label(k, "−1", X(-1) - 16, Y(0) + 14, { size: 10, color: C.muted });
      label(k, `ρ = ${fmt(Q.rho, 4)}`, X(0) + 6, Y(Math.max(Q.rho, 0.25)) - 8, { size: 11, color: C.accent });
      const ratio = 10 ** (blog(a[n]) - Q.asy(n));
      out.innerHTML = `${Q.name}, GF ${Q.gf} · a<sub>${n}</sub> = <b>${bfmt(a[n])}</b> · ${Q.asyName} = ${sup(Q.asy(n))} · ratio <b>${fmt(ratio, 4)}</b> · nearest singularity: ${Q.kind} at |x| = ${fmt(Q.rho, 4)}; ${Q.note}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
