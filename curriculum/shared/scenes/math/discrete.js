// Scenes for the discrete-mathematics chapters (math/discrete/*): generating functions, graphs.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, boxIn, axes, path, label, dot, knobs, wire, rng, gauss } = L;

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
  // ---------- eigenvectors of the normalised Laplacian, drawn on the graph ----------
  // Cyclic Jacobi for a symmetric matrix (array of Float64Array rows); returns ascending eigenvalues and column eigenvectors.
  function jacobi(M) {
    const n = M.length, A = M.map(r => Float64Array.from(r)), V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-20) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q]; if (Math.abs(apq) < 1e-14) continue;
        const th = (A[q][q] - A[p][p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), sn = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - sn * akq; A[k][q] = sn * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - sn * aqk; A[q][k] = sn * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - sn * vkq; V[k][q] = sn * vkp + c * vkq; }
      }
    }
    const idx = [...Array(n).keys()].sort((i, j) => A[i][i] - A[j][j]);
    return { w: idx.map(i => A[i][i]), vec: idx.map(i => V.map(r => r[i])) };
  }
  function buildGraph(kind, pout) {
    const E = [], P = [];
    const add = (a, b) => { if (a !== b && !E.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) E.push([a, b]); };
    if (kind === "grid") {
      const m = 8;
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { P.push([-0.85 + 1.7 * j / (m - 1), -0.85 + 1.7 * i / (m - 1)]); if (j + 1 < m) add(i * m + j, i * m + j + 1); if (i + 1 < m) add(i * m + j, (i + 1) * m + j); }
    } else if (kind === "ring") {
      const n = 48;
      for (let i = 0; i < n; i++) { P.push([0.85 * Math.cos(2 * Math.PI * i / n), 0.85 * Math.sin(2 * Math.PI * i / n)]); add(i, (i + 1) % n); }
    } else {
      const r = rng(7), sz = 18, K = 3, lab = [];
      for (let c = 0; c < K; c++) {
        const a = Math.PI / 2 + 2 * Math.PI * c / K, cx = 0.5 * Math.cos(a), cy = 0.5 * Math.sin(a);
        for (let i = 0; i < sz; i++) { P.push([cx + 0.17 * gauss(r), cy + 0.17 * gauss(r)]); lab.push(c); }
      }
      const r2 = rng(11), n = sz * K;
      for (let c = 0; c < K; c++) for (let i = 0; i < sz; i++) add(c * sz + i, c * sz + (i + 1) % sz);   // a ring inside each block keeps it connected
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const u = r2(); if (u < (lab[a] === lab[b] ? 0.35 : pout)) add(a, b); }
      return { E, P, lab };
    }
    return { E, P, lab: null };
  }
  const gcache = {};
  function analyse(kind, pout) {
    const key = kind + (kind === "clusters" ? pout.toFixed(3) : "");
    if (gcache[key]) return gcache[key];
    const G = buildGraph(kind, pout), n = G.P.length, deg = new Float64Array(n);
    for (const [a, b] of G.E) { deg[a]++; deg[b]++; }
    const M = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
    for (const [a, b] of G.E) { const v = -1 / Math.sqrt(deg[a] * deg[b]); M[a][b] = v; M[b][a] = v; }
    const { w, vec } = jacobi(M);
    const rw = vec.map(u => u.map((x, i) => x / Math.sqrt(deg[i])));       // random-walk eigenvectors D^{-1/2} u
    // sweep cut on the Fiedler vector
    const order = [...Array(n).keys()].sort((i, j) => rw[1][i] - rw[1][j]), inS = new Uint8Array(n), vol = deg.reduce((s, d) => s + d, 0);
    let best = Infinity, bestK = 1, volS = 0, cut = 0;
    const nbr = Array.from({ length: n }, () => []); for (const [a, b] of G.E) { nbr[a].push(b); nbr[b].push(a); }
    for (let t = 0; t < n - 1; t++) {
      const v = order[t]; inS[v] = 1; volS += deg[v];
      for (const u of nbr[v]) cut += inS[u] ? -1 : 1;
      const phi = cut / Math.min(volS, vol - volS); if (phi < best) { best = phi; bestK = t + 1; }
    }
    const side = new Uint8Array(n); for (let t = 0; t < bestK; t++) side[order[t]] = 1;
    return (gcache[key] = { ...G, n, deg, w, rw, phi: best, side });
  }

  L.register("spectral-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { graph: "clusters", layout: "drawn", k: 2, pout: 0.01 };
    const show0 = knobs(root, S, 0), po = root.querySelector('[data-out="pout"]');
    const show = () => { show0(); if (po) po.textContent = fmt(S.pout, 3); };
    show();
    wire(root, S, {}, () => show());
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => show()));
    function draw() {
      const G = analyse(S.graph, S.pout), k = Math.min(Math.round(S.k), G.n) - 1, v = G.rw[k];
      const { k: ctx, a: pa, b: pb } = panes(cv, { frac: 0.52, wide: 0.44, narrow: 1.5 });
      // Left: the graph, nodes coloured by eigenvector k.
      const side = Math.min(pa.w, pa.h - 20) - 16, cx = pa.x + pa.w / 2, cy = pa.y + 20 + (pa.h - 20) / 2;
      let pos = G.P;
      if (S.layout === "spectral") {
        const a = G.rw[1], b = G.rw[2], sa = Math.max(...a.map(Math.abs)) || 1, sb = Math.max(...b.map(Math.abs)) || 1;
        pos = a.map((x, i) => [0.9 * x / sa, 0.9 * b[i] / sb]);
      }
      const X = p => cx + p[0] * side / 2, Y = p => cy - p[1] * side / 2;
      ctx.strokeStyle = alpha(C.ink, 0.16); ctx.lineWidth = 1; ctx.beginPath();
      for (const [a, b] of G.E) { ctx.moveTo(X(pos[a]), Y(pos[a])); ctx.lineTo(X(pos[b]), Y(pos[b])); }
      ctx.stroke();
      const vm = Math.max(...v.map(Math.abs)) || 1;
      for (let i = 0; i < G.n; i++) {
        const t = v[i] / vm, col = t >= 0 ? C.accent : C.data;
        dot(ctx, X(pos[i]), Y(pos[i]), 4.5, alpha(col, 0.15 + 0.85 * Math.abs(t)), alpha(C.ink, 0.5), 0.8);
      }
      label(ctx, S.layout === "spectral" ? `vertices placed at (v₂, v₃), coloured by v${k + 1}` : `colour = eigenvector v${k + 1} (orange +, blue −)`, pa.x + 6, pa.y + 12, { size: 11 });
      // Right: the spectrum of the normalised Laplacian.
      const n = G.n, B = boxIn(pb, 0, n + 1, 0, 2, 40, 26, 10, 34);
      axes(ctx, B, { xs: [1, Math.round(n / 2), n], ys: [0, 0.5, 1, 1.5, 2], xl: "index", yl: "", grid: true });
      label(ctx, "eigenvalues of the normalised Laplacian", B.left, B.top - 10, { size: 11 });
      const bw = Math.max(1, B.width / (n + 1) - 1);
      for (let j = 0; j < n; j++) {
        const x = B.X(j + 1), y = B.Y(Math.max(0, G.w[j]));
        ctx.fillStyle = j === k ? C.accent : alpha(C.data, 0.55);
        ctx.fillRect(x - bw / 2, y, bw, B.Y(0) - y);
      }
      const l2 = G.w[1];
      ctx.strokeStyle = alpha(C.ink, 0.5); ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(B.left, B.Y(Math.min(2, Math.sqrt(2 * l2)))); ctx.lineTo(B.left + B.width, B.Y(Math.min(2, Math.sqrt(2 * l2)))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.good || C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(B.left, B.Y(G.phi)); ctx.lineTo(B.left + B.width, B.Y(G.phi)); ctx.stroke();
      let small = 0; for (let j = 0; j < n; j++) if (G.w[j] < 0.2) small++;
      let acc = "";
      if (G.lab) {   // how cleanly the sweep cut respects the clusters: each cluster counted on its majority side
        const cin = [0, 0, 0], ctot = [0, 0, 0]; for (let i = 0; i < n; i++) { ctot[G.lab[i]]++; if (G.side[i]) cin[G.lab[i]]++; }
        const ok = cin.reduce((s, c, j) => s + Math.max(c, ctot[j] - c), 0);
        acc = ` · ${fmt(100 * ok / n, 0)}% of vertices are on their cluster's side of the sweep cut`;
      }
      out.innerHTML = `${n} vertices, ${G.E.length} edges · λ<sub>2</sub> = <b>${fmt(l2, 4)}</b>${k !== 1 ? `, λ<sub>${k + 1}</sub> = ${fmt(G.w[k], 4)}` : ""} · sweep-cut conductance φ = <b>${fmt(G.phi, 3)}</b>; Cheeger: ${fmt(l2 / 2, 3)} ≤ φ(G) ≤ φ ≤ ${fmt(Math.sqrt(2 * l2), 3)} · eigenvalues below 0.2: <b>${small}</b> · lazy walk relaxes in ≈ 2/λ<sub>2</sub> = ${fmt(2 / l2, 0)} steps${acc}`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- thresholds in G(n, p): P(no copy) against the Poisson limit, with the second-moment bound ----------
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const NT = 60;
  const MODES = {
    triangle: { name: "triangle", p: c => c / NT, cs: [0, 4], ticks: [0, 1, 2, 3, 4], pl: "p = c/n",
      E: p => binom(NT, 3) * p ** 3,
      V: p => binom(NT, 3) * (p ** 3 - p ** 6) + binom(NT, 3) * 3 * (NT - 3) * (p ** 5 - p ** 6) },
    isolated: { name: "isolated vertex", p: c => Math.min(1, Math.max(0, (Math.log(NT) + c) / NT)), cs: [-3, 4], ticks: [-3, -1, 1, 3], pl: "p = (log n + c)/n",
      E: p => NT * (1 - p) ** (NT - 1),
      V: p => { const q = (1 - p) ** (NT - 1); return NT * q + NT * (NT - 1) * (1 - p) ** (2 * NT - 3) - (NT * q) ** 2; } },
    k4: { name: "K₄", p: c => c * NT ** (-2 / 3), cs: [0, 3], ticks: [0, 1, 2, 3], pl: "p = c n^(−2/3)",
      E: p => binom(NT, 4) * p ** 6,
      V: p => { const N4 = binom(NT, 4); return N4 * (p ** 6 - p ** 12) + N4 * 6 * binom(NT - 4, 2) * (p ** 11 - p ** 12) + N4 * 4 * (NT - 4) * (p ** 9 - p ** 12); } },
  };
  function sampleG(p, r) {
    const nb = Array.from({ length: NT }, () => new Set()), E = [];
    for (let i = 0; i < NT; i++) for (let j = i + 1; j < NT; j++) if (r() < p) { nb[i].add(j); nb[j].add(i); E.push([i, j]); }
    return { nb, E };
  }
  function copies(mode, G, limit = Infinity) {   // list of copies (vertex sets), up to limit
    const out = [];
    if (mode === "isolated") { for (let i = 0; i < NT && out.length < limit; i++) if (!G.nb[i].size) out.push([i]); return out; }
    for (const [i, j] of G.E) {
      const common = [...G.nb[i]].filter(k => k > j && G.nb[j].has(k));
      if (mode === "triangle") { for (const k of common) { out.push([i, j, k]); if (out.length >= limit) return out; } }
      else for (let a = 0; a < common.length; a++) for (let b = a + 1; b < common.length; b++)
        if (G.nb[common[a]].has(common[b])) { out.push([i, j, common[a], common[b]]); if (out.length >= limit) return out; }
    }
    return out;
  }
  const mcCache = {};
  function monteCarlo(mode) {
    if (mcCache[mode]) return mcCache[mode];
    const M = MODES[mode], r = rng(2024), pts = [], T = 120;
    for (let t = 0; t <= 10; t++) {
      const c = M.cs[0] + (M.cs[1] - M.cs[0]) * t / 10; let z = 0;
      for (let k = 0; k < T; k++) if (!copies(mode, sampleG(M.p(c), r), 1).length) z++;
      pts.push([c, z / T]);
    }
    return (mcCache[mode] = pts);
  }

  L.register("threshold-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "triangle", c: 1.5, seed: 1 };
    const show = knobs(root, S, 2);
    let G = null, key = "";
    wire(root, S, { resample: () => { S.seed++; } }, key => { if (key === "mode") { const M = MODES[S.mode], sl = root.querySelector('input[data-k="c"]'); if (sl) { sl.min = M.cs[0]; sl.max = M.cs[1]; } S.c = { triangle: 1.5, isolated: 0, k4: 1 }[S.mode]; } show(); });
    function draw() {
      const M = MODES[S.mode];
      const sl = root.querySelector('input[data-k="c"]');
      if (sl && (+sl.min !== M.cs[0] || +sl.max !== M.cs[1])) { sl.min = M.cs[0]; sl.max = M.cs[1]; S.c = Math.min(M.cs[1], Math.max(M.cs[0], S.c)); show(); }
      const p = M.p(S.c), k = `${S.mode}|${S.c}|${S.seed}`;
      if (k !== key) { G = sampleG(p, rng(1000 + S.seed * 7919 + Math.round(S.c * 1000))); key = k; }
      const found = copies(S.mode, G, 500);
      const { k: ctx, a: pa, b: pb } = panes(cv, { frac: 0.48, wide: 0.44, narrow: 1.5 });
      // Left: the sampled graph on a circle, copies highlighted.
      const R = Math.min(pa.w, pa.h - 24) / 2 - 12, cx = pa.x + pa.w / 2, cy = pa.y + 24 + (pa.h - 24) / 2;
      const P = i => [cx + R * Math.cos(2 * Math.PI * i / NT - Math.PI / 2), cy + R * Math.sin(2 * Math.PI * i / NT - Math.PI / 2)];
      ctx.strokeStyle = alpha(C.ink, 0.14); ctx.lineWidth = 1; ctx.beginPath();
      for (const [i, j] of G.E) { const a = P(i), b = P(j); ctx.moveTo(...a); ctx.lineTo(...b); }
      ctx.stroke();
      const hot = new Set();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath();
      for (const S2 of found) { S2.forEach(v => hot.add(v)); for (let a = 0; a < S2.length; a++) for (let b = a + 1; b < S2.length; b++) { ctx.moveTo(...P(S2[a])); ctx.lineTo(...P(S2[b])); } }
      ctx.stroke();
      for (let i = 0; i < NT; i++) { const [x, y] = P(i); dot(ctx, x, y, hot.has(i) ? 4.5 : 3, hot.has(i) ? C.accent : C.data, hot.has(i) ? C.ink : null, 1); }
      label(ctx, `G(60, ${fmt(p, 3)}): ${G.E.length} edges, ${found.length} ${M.name}${found.length === 1 ? "" : "s"}`, pa.x + 6, pa.y + 12, { size: 11 });
      // Right: P(no copy) against c.
      const B = boxIn(pb, M.cs[0], M.cs[1], 0, 1, 40, 26, 10, 34);
      axes(ctx, B, { xs: M.ticks, ys: [0, 0.5, 1], xl: `c   (${M.pl})`, yl: "", grid: true });
      label(ctx, `P(no ${M.name})`, B.left, B.top - 10, { size: 11 });
      const curve = [], bound = [];
      for (let t = 0; t <= 120; t++) {
        const c = M.cs[0] + (M.cs[1] - M.cs[0]) * t / 120, pp = M.p(c), E = M.E(pp);
        curve.push([c, Math.exp(-E)]);
        bound.push([c, E > 0 ? Math.min(1, M.V(pp) / (E * E)) : 1]);
      }
      path(ctx, B, bound, C.muted, 1.5, [4, 3]);
      path(ctx, B, curve, C.accent, 2);
      for (const [c, f] of monteCarlo(S.mode)) dot(ctx, B.X(c), B.Y(f), 3.5, C.data);
      ctx.strokeStyle = alpha(C.ink, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(B.X(S.c), B.top); ctx.lineTo(B.X(S.c), B.top + B.height); ctx.stroke();
      const E = M.E(p), V = M.V(p);
      out.innerHTML = `${M.name}, n = 60, c = ${fmt(S.c, 2)}, p = ${fmt(p, 4)} · E[X] = <b>${fmt(E, 3)}</b> · this sample: <b>${found.length}</b> · Poisson e<sup>−E[X]</sup> = <b>${fmt(Math.exp(-E), 3)}</b> (orange) · second-moment bound Var X / E[X]² = ${E > 0 ? fmt(V / (E * E), 3) : "undefined (zero mean)"} (dashed) · dots: 120 random graphs per c`;
    }
    return { el: root, tick() { draw(); } };
  });
  L.register("ramsey-colouring", root => {
    const canvas = root.querySelector("canvas");
    const vertices = root.querySelector("[data-n]");
    const chooser = root.querySelector("[data-edge]");
    const readout = root.querySelector("[data-role=readout]");
    let edges = [], red = [], n = 5;

    function countTriangles() {
      let solid = 0, dashed = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        for (let k = j + 1; k < n; k++) {
          const total = Number(red[i][j]) + Number(red[j][k]) + Number(red[i][k]);
          if (total === 3) solid++;
          if (total === 0) dashed++;
        }
      }
      readout.textContent = 'Monochromatic triangles: ' + (solid + dashed) +
        ' (' + solid + ' solid, ' + dashed + ' dashed)';
    }

    function reset() {
      n = Number(vertices.value);
      edges = [];
      red = Array.from({length: n}, () => Array(n).fill(false));
      chooser.replaceChildren();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        red[i][j] = j < 5 && (j - i === 1 || j - i === 4);
        chooser.add(new Option((i + 1) + '–' + (j + 1), String(edges.length)));
        edges.push([i, j]);
      }
      countTriangles();
    }
    vertices.addEventListener("change", reset);
    root.querySelector("[data-reset]").addEventListener("click", reset);
    root.querySelector("[data-flip]").addEventListener("click", () => {
      const [i, j] = edges[Number(chooser.value)];
      red[i][j] = !red[i][j];
      countTriangles();
    });
    reset();
    return {el: root, tick() {
      const {k, W, H} = L.shape(canvas, 0.44, 0.82);
      const radius = Math.min(W, H) / 2 - 22;
      const points = Array.from({length: n}, (_, i) => {
        const angle = 2 * Math.PI * i / n - Math.PI / 2;
        return [W / 2 + radius * Math.cos(angle), H / 2 + radius * Math.sin(angle)];
      });
      edges.forEach(([i, j], index) => {
        k.strokeStyle = red[i][j] ? C.accent : C.data;
        k.lineWidth = index === Number(chooser.value) ? 4 : 2;
        k.setLineDash(red[i][j] ? [] : [5, 4]);
        k.beginPath(); k.moveTo(...points[i]); k.lineTo(...points[j]); k.stroke();
      });
      k.setLineDash([]);
      points.forEach(([x, y], i) => {
        dot(k, x, y, 10, C.panel, C.ink);
        label(k, String(i + 1), x, y + 4, {align: "center", size: 12});
      });
    }};
  });
  // All lab diagrams use normalised coordinates so the vertex labels fit at phone widths.
  function networkFrame(canvas, coordinates, edges, nodeLabels, highlighted = []) {
    const { k, W, H } = L.shape(canvas, 0.42, 0.78);
    const points = coordinates.map(([x, y]) => [24 + (W-48)*x, 22 + (H-44)*y]);
    edges.forEach(([u, v], i) => {
      k.strokeStyle = highlighted.includes(i) ? C.accent : C.muted;
      k.lineWidth = highlighted.includes(i) ? 4 : 1.5;
      k.beginPath(); k.moveTo(...points[u]); k.lineTo(...points[v]); k.stroke();
    });
    points.forEach(([x,y], i) => {
      dot(k, x, y, 11, C.panel, C.ink, 1.5);
      label(k, nodeLabels[i], x, y+4, {align:"center",size:12});
    });
  }

  L.register("graph-edge-audit", root => {
    const edges = [[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]];
    const coordinates = [[0.18,0.12],[0.82,0.12],[0.82,0.88],[0.18,0.88]];
    const slider = root.querySelector("input");
    const readout = root.querySelector("[data-role=readout]");
    function update() {
      const m = Number(slider.value);
      const used = edges.slice(0,m);
      const odd = [0,1,2,3].filter(v => used.filter(e => e.includes(v)).length % 2);
      readout.textContent = m + " edges · cycle rank " + (m-3) + " · odd vertices: " +
        (odd.map(v => v+1).join(", ") || "none") + " · Euler circuit: " + (odd.length ? "no" : "yes");
    }
    slider.addEventListener("input", update);
    update();
    return {el:root,tick() {
      networkFrame(root.querySelector("canvas"), coordinates, edges.slice(0,Number(slider.value)), ["1","2","3","4"]);
    }};
  });

  L.register("expander-walk", root => {
    const choice = root.querySelector("select"), slider = root.querySelector("input");
    const canvas = root.querySelector("canvas"), readout = root.querySelector("[data-role=readout]");
    let probabilities;
    function update() {
      const step = choice.value === "prism" ? 1 : 2;
      probabilities = [1,0,0,0,0,0,0,0,0,0];
      for (let t=0; t<Number(slider.value); t++) {
        probabilities = probabilities.map((mass, v, previous) => {
          const ring = v < 5 ? 0 : 5, stride = v < 5 ? 1 : step;
          const a = ring + (v+stride)%5, b = ring + (v+5-stride)%5;
          return mass/2 + (previous[a]+previous[b]+previous[(v+5)%10])/6;
        });
      }
      const tv = probabilities.reduce((sum,x) => sum + Math.abs(x-0.1), 0)/2;
      readout.textContent = choice.options[choice.selectedIndex].text + " · step " + slider.value +
        " · total variation distance " + tv.toFixed(6) + " · dashed line: uniform mass 0.1";
    }
    choice.addEventListener("change", update); slider.addEventListener("input", update); update();
    return {el:root,tick() {
      const {k,W,H} = L.shape(canvas, 0.4, 0.76);
      const B = L.box(0,10,0,1,26,14,W-40,H-46);
      axes(k,B,{xs:[],ys:[0,0.5,1],grid:true});
      probabilities.forEach((p,i) => {
        k.fillStyle=C.data; k.fillRect(B.X(i+0.12),B.Y(p),B.width*0.076,B.Y(0)-B.Y(p));
        label(k,String(i),B.X(i+0.5),B.Y(0)+17,{align:"center",size:11});
      });
      path(k,B,[[0,0.1],[10,0.1]],C.accent,2,[5,3]);
    }};
  });

  L.register("hall-witness", root => {
    const scenario = root.querySelector("select");
    const edges = [[0,3],[1,3],[2,4],[2,5],[1,4]];
    const coords = [[0.25,0],[0.25,0.5],[0.25,1],[0.75,0],[0.75,0.5],[0.75,1]];
    const readout = root.querySelector("[data-role=readout]");
    function update() {
      readout.textContent = scenario.value === "extra"
        ? "Maximum matching A–x, B–y, C–z (size 3). Cover: A, B, C."
        : "Maximum matching A–x, C–y (size 2). Cover: x, C. A and B share only x.";
    }
    scenario.addEventListener("change", update); update();
    return {el:root,tick() {
      const extra = scenario.value === "extra";
      networkFrame(root.querySelector("canvas"),coords,edges.slice(0,extra ? 5 : 4),
        ["A","B","C","x","y","z"],extra ? [0,4,3] : [0,2]);
    }};
  });

  L.register("walsh-noise", root => {
    const choice=root.querySelector("select"), slider=root.querySelector("input");
    const weights={majority:[0,0.75,0,0.25],parity:[0,0,0,1],dictator:[0,1,0,0]};
    const readout=root.querySelector("[data-role=readout]");
    const stability = rho => weights[choice.value].reduce((sum,w,k) => sum+w*rho**k,0);
    function update() {
      const rho = Number(slider.value);
      readout.textContent = "Input correlation " + rho.toFixed(2) + " · output disagreement " +
        ((1-stability(rho))/2).toFixed(4) + " · Fourier weights (degrees 0–3): " + weights[choice.value].join(", ");
    }
    choice.addEventListener("change",update); slider.addEventListener("input",update); update();
    return {el:root,tick() {
      const {k,W,H}=L.shape(root.querySelector("canvas"),0.43,0.8);
      const B=L.box(0,1,0,0.5,43,22,W-61,H-67);
      axes(k,B,{xs:[0,0.5,1],ys:[0,0.25,0.5],xl:"input correlation",grid:true});
      label(k,"P(outputs differ)",B.left,15,{size:12});
      const curve=Array.from({length:101},(_,i)=>[i/100,(1-stability(i/100))/2]);
      path(k,B,curve,C.data,2);
      const rho=Number(slider.value);
      dot(k,B.X(rho),B.Y((1-stability(rho))/2),5,C.accent,C.ink);
    }};
  });
})();
