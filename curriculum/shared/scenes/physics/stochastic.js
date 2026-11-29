// Live figures for the stochastic-physics chapters (physics/stochastic/*): random walks, Brownian motion
// and Langevin dynamics. Each registers with learn.js and is used as <figure class="plate" data-scene>
// in a tour or a playground page. Every simulation is drawn next to the exact answer it should reach.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, shape, panes, boxIn, label, dot, knobs, wire, axes, curve, path, reduced } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const npdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", MINUS = "⁻";
  const pow10 = e => "10" + (e < 0 ? MINUS : "") + String(Math.abs(e)).split("").map(d => SUP[+d]).join("");
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 16, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 21, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 21 + k.measureText(text).width + 14;
    }
  }
  function hline(k, B, y, color, dash = [5, 4]) { k.strokeStyle = color; k.lineWidth = 1.3; k.setLineDash(dash); k.beginPath(); k.moveTo(B.left, B.Y(y)); k.lineTo(B.left + B.width, B.Y(y)); k.stroke(); k.setLineDash([]); }
  function histo(k, B, vals, lo, hi, bins, color, scale = 1) {
    const w = (hi - lo) / bins, h = new Array(bins).fill(0);
    for (const v of vals) { const i = Math.floor((v - lo) / w); if (i >= 0 && i < bins) h[i]++; }
    k.fillStyle = color;
    h.forEach((c, i) => { const y = c / (vals.length * w) * scale; k.fillRect(B.X(lo + i * w) + 0.5, B.Y(y), Math.max(1, B.X(lo + (i + 1) * w) - B.X(lo + i * w) - 1), B.Y(0) - B.Y(y)); });
    return h;
  }
  const pauser = S => e => { S.paused = !S.paused; e.target.textContent = S.paused ? "Play" : "Pause"; };

  // ======================= Random walks =======================

  // ---------- the spread grows like √n, whatever the step ----------
  L.register("sw-spread", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { step: "pm1", speed: 2, paused: false };
    const K = 4000, NMAX = 400, SHOW = 30;
    let r, x, n, paths;
    const draw1 = () => S.step === "pm1" ? (r() < 0.5 ? -1 : 1) : S.step === "uniform" ? (r() * 2 - 1) * Math.sqrt(3) : -Math.log(1 - r()) - 1;
    function reset() { r = rng((Math.random() * 1e9) | 0); x = new Float64Array(K); n = 0; paths = Array.from({ length: SHOW }, () => [[0, 0]]); }
    knobs(root, S, 0); wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    function draw() {
      if (!S.paused) {
        const steps = reduced() ? NMAX : S.speed;
        for (let s = 0; s < steps && n < NMAX; s++) { n++; for (let i = 0; i < K; i++) x[i] += draw1(); for (let j = 0; j < SHOW; j++) paths[j].push([n, x[j]]); }
        if (n >= NMAX && !reduced()) { S.hold = (S.hold || 0) + 1; if (S.hold > 120) { S.hold = 0; reset(); } }
      }
      const P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.15 }), { k } = P;
      const Y = 3.3 * Math.sqrt(NMAX);
      const A = boxIn(P.a, 0, NMAX, -Y, Y, 40, 22, 10, 36);
      axes(k, A, { xs: [0, 100, 200, 300, 400], ys: [-40, -20, 0, 20, 40].filter(v => Math.abs(v) < Y), xl: "step n", yl: "position" });
      paths.forEach(p => path(k, A, p, alpha(C.data, 0.35), 1.1));
      for (const c of [1, 2]) {
        curve(k, A, t => c * Math.sqrt(t), 0, NMAX, alpha(C.accent, c === 1 ? 0.95 : 0.55), 2, { dash: c === 2 ? [5, 4] : null });
        curve(k, A, t => -c * Math.sqrt(t), 0, NMAX, alpha(C.accent, c === 1 ? 0.95 : 0.55), 2, { dash: c === 2 ? [5, 4] : null });
      }
      label(k, "±√n", A.X(NMAX) - 4, A.Y(Math.sqrt(NMAX)) - 6, { align: "right", size: 11, color: C.accent });
      label(k, "±2√n", A.X(NMAX) - 4, A.Y(2 * Math.sqrt(NMAX)) - 6, { align: "right", size: 11, color: C.accent });
      // histogram of all K walkers now, against N(0, n)
      const sd = Math.sqrt(Math.max(n, 1)), lo = -4 * sd, hi = 4 * sd;
      const B = boxIn(P.b, lo, hi, 0, 1.25 / Math.sqrt(2 * Math.PI) / sd, 30, 22, 10, 36);
      const bw = S.step === "pm1" ? 2 * Math.max(1, Math.round(sd / 5)) : sd / 5;
      const lo2 = S.step === "pm1" ? (n % 2 ? -1 : 0) - bw * Math.ceil(4 * sd / bw) - bw / 2 : lo;
      const bins = Math.round((hi - lo2) / bw);
      axes(k, B, { xs: [-2, 0, 2].map(c => Math.round(c * sd)), xl: `position after ${n} steps` });
      histo(k, B, x, lo2, lo2 + bins * bw, bins, alpha(C.data, 0.55));
      curve(k, B, v => npdf(v, 0, Math.max(n, 1)), lo, hi, C.accent, 2.4);
      legend(k, [[`${K} walkers`, alpha(C.data, 0.8)], ["normal, variance n", C.accent]], B.left + 2, P.b.y + 8);
      let m = 0, v = 0; for (const xi of x) m += xi; m /= K; for (const xi of x) v += (xi - m) ** 2; v /= K;
      out.innerHTML = `n = <b>${n}</b> · mean <b>${fmt(m, 2)}</b> · spread (sd) <b>${fmt(Math.sqrt(v), 2)}</b> vs √n = <b>${fmt(Math.sqrt(n), 2)}</b> · every step has mean 0 and variance 1`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Pólya: return to the origin in 1, 2 and 3 dimensions ----------
  L.register("sw-polya", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { paused: false };
    const K = 1500, NMAX = 20000;
    let r, pos, back, frac, n, trail;
    function reset() {
      r = rng((Math.random() * 1e9) | 0); n = 0;
      pos = [1, 2, 3].map(d => new Int32Array(K * d)); back = [1, 2, 3].map(() => new Uint8Array(K));
      frac = [[], [], []]; trail = [[0, 0]];
    }
    wire(root, S, { reset, pause: pauser(S) }); reset();
    function stepAll() {
      n++;
      for (let d = 0; d < 3; d++) {
        const D = d + 1, P = pos[d], B = back[d];
        for (let i = 0; i < K; i++) {
          const ax = (r() * D) | 0, o = i * D + ax; P[o] += r() < 0.5 ? -1 : 1;
          if (!B[i]) { let z = true; for (let a = 0; a < D; a++) if (P[i * D + a]) { z = false; break; } if (z) B[i] = 1; }
        }
      }
      trail.push([pos[1][0], pos[1][1]]);
    }
    function draw() {
      if (!S.paused && n < NMAX) {
        const steps = reduced() ? 2000 : clamp(Math.round(n / 40), 4, 150);
        for (let s = 0; s < steps && n < NMAX; s++) {
          stepAll();
          if (n < 50 || n % Math.max(1, Math.round(n / 60)) === 0) for (let d = 0; d < 3; d++) frac[d].push([n, back[d].reduce((a, b) => a + b, 0) / K]);
        }
      }
      const P = panes(cv, { frac: 0.36, wide: 0.42, narrow: 1.25 }), { k } = P;
      // one 2-D walker's path
      let ext = 10; for (const [a, b] of trail) ext = Math.max(ext, Math.abs(a), Math.abs(b));
      const sq = Math.min(P.a.w, P.a.h) - 20, ox = P.a.x + (P.a.w - sq) / 2, oy = P.a.y + 18;
      const A = L.box(-ext, ext, -ext, ext, ox, oy, sq, sq - 10);
      k.strokeStyle = alpha(C.line, 0.9); k.strokeRect(A.left, A.top, A.width, A.height);
      path(k, A, trail.filter((_, i) => i % Math.max(1, Math.floor(trail.length / 4000)) === 0), alpha(C.data, 0.6), 1);
      dot(k, A.X(0), A.Y(0), 4, C.accent); const last = trail.at(-1); dot(k, A.X(last[0]), A.Y(last[1]), 3.5, C.ink);
      label(k, "one 2-D walker (orange: home)", A.left, P.a.y + 8, { size: 11 });
      // fraction returned by step n, log x
      const xm = Math.log10(NMAX);
      const B = boxIn(P.b, 0, xm, 0, 1, 40, 22, 10, 36);
      axes(k, B, { xs: [0, 1, 2, 3, 4], fx: pow10, ys: [0, 0.25, 0.5, 0.75, 1], fy: v => v.toFixed(2), xl: "steps n (log)", yl: "fraction that has come home" });
      const cols = [C.accent, C.data, C.good];
      // exact 1-D: P(returned by step n) = 1 − C(2m, m)/4^m with m = ⌊n/2⌋
      const u = m => { let v = 1; for (let j = 1; j <= m; j++) v *= (2 * j - 1) / (2 * j); return v; };
      path(k, B, Array.from({ length: 120 }, (_, i) => { const nn = Math.round(10 ** (xm * i / 119)); return [Math.log10(nn), 1 - u(Math.floor(nn / 2))]; }), alpha(cols[0], 0.5), 1.5, [4, 4]);
      hline(k, B, 0.3405, alpha(cols[2], 0.7));
      label(k, "3-D limit 0.3405", B.left + B.width - 4, B.Y(0.3405) - 6, { align: "right", size: 10, color: cols[2] });
      frac.forEach((f, d) => path(k, B, f.map(([m, v]) => [Math.log10(m), v]), cols[d], 2.4));
      legend(k, [["1-D", cols[0]], ["2-D", cols[1]], ["3-D", cols[2]]], B.left + B.width - 185, B.Y(0.1));
      const fr = frac.map(f => f.at(-1)?.[1] ?? 0);
      out.innerHTML = `${K} walkers per dimension · n = <b>${n.toLocaleString()}</b> · home at least once: 1-D <b>${fmt(100 * fr[0], 1)}%</b> (exact ${fmt(100 * (1 - u(Math.floor(n / 2))), 1)}%) · 2-D <b>${fmt(100 * fr[1], 1)}%</b> (→ 100%, very slowly) · 3-D <b>${fmt(100 * fr[2], 1)}%</b> (→ 34.05%)`;
    }
    return { el: root, tick: draw };
  });

  // ---------- gambler's ruin and first passage (playground) ----------
  L.register("sw-ruin", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { start: 10, target: 30, p: 0.5, wall: "finite", paused: false };
    const CAP = 2e5;
    let r, games, wins, durs, sumDur, cur, curPath, censored;
    function reset() { r = rng((Math.random() * 1e9) | 0); games = 0; wins = 0; durs = []; sumDur = 0; censored = 0; newGame(); }
    function newGame() { cur = { x: Math.round(S.start), t: 0 }; curPath = [[0, cur.x]]; }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    const top = () => S.wall === "finite" ? Math.max(Math.round(S.target), Math.round(S.start) + 1) : Infinity;
    function exact() {
      const k0 = Math.round(S.start), N = top(), p = S.p, q = 1 - p;
      if (N === Infinity) return { win: p > 0.5 ? 1 - (q / p) ** k0 : 0, dur: p < 0.5 ? k0 / (q - p) : Infinity };
      if (Math.abs(p - 0.5) < 1e-9) return { win: k0 / N, dur: k0 * (N - k0) };
      const rr = q / p, win = (1 - rr ** k0) / (1 - rr ** N);
      return { win, dur: k0 / (q - p) - (N / (q - p)) * win };
    }
    function draw() {
      if (!S.paused) {
        let budget = reduced() ? 2e6 : 6e4;
        const N = top();
        while (budget > 0) {
          const run = Math.min(budget, 4000);
          for (let s = 0; s < run; s++) {
            cur.x += r() < S.p ? 1 : -1; cur.t++;
            if (cur.x <= 0 || cur.x >= N || cur.t >= CAP) {
              games++; if (cur.x >= N) wins++; if (cur.t >= CAP && cur.x > 0 && cur.x < N) censored++;
              durs.push(cur.t); sumDur += cur.t; newGame();
            } else if (curPath.length < 3000) curPath.push([cur.t, cur.x]);
          }
          budget -= run;
        }
      }
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.2 }), { k } = P;
      const N = top(), hiX = N === Infinity ? Math.max(2 * S.start, ...curPath.map(p => p[1])) + 2 : N;
      const tmax = Math.max(50, curPath.at(-1)[0]);
      const A = boxIn(P.a, 0, tmax, 0, hiX, 36, 22, 10, 36);
      axes(k, A, { xs: [0, Math.round(tmax / 2), tmax], ys: N === Infinity ? [0, Math.round(S.start)] : [0, Math.round(S.start), N], xl: "time", yl: "fortune, the game in progress" });
      hline(k, A, 0, C.bad, []); if (N !== Infinity) hline(k, A, N, C.good, []);
      path(k, A, curPath, C.data, 1.4);
      // survival P(T > t), log-log
      const sorted = Float64Array.from(durs).sort(), G = sorted.length;
      const B = boxIn(P.b, 0, Math.log10(CAP), -4, 0, 40, 22, 10, 36);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5], fx: pow10, ys: [0, -1, -2, -3, -4], fy: v => pow10(v), xl: "duration t (log)", yl: "P(game lasts > t)" });
      if (G > 10) {
        const pts = []; for (let i = 0; i < 80; i++) { const t = 10 ** (Math.log10(CAP) * i / 79); let lo = 0, hi = G; while (lo < hi) { const mid = (lo + hi) >> 1; sorted[mid] <= t ? lo = mid + 1 : hi = mid; } const sv = (G - lo) / G; if (sv > 0) pts.push([Math.log10(t), Math.log10(sv)]); }
        path(k, B, pts, C.data, 2.4);
      }
      if (Math.abs(S.p - 0.5) < 1e-9 && N === Infinity) { curve(k, B, lt => Math.log10(Math.min(1, Math.round(S.start) * Math.sqrt(2 / (Math.PI * 10 ** lt)))), 0, Math.log10(CAP), alpha(C.accent, 0.8), 1.6, { dash: [5, 4] }); label(k, "k·√(2/πt), slope −½", B.left + B.width - 4, B.top + 10, { align: "right", size: 10, color: C.accent }); }
      const ex = exact(), mean = games ? sumDur / games : NaN;
      const won = N === Infinity ? (games ? fmt(100 * censored / games, 2) : "—") : (games ? fmt(100 * wins / games, 2) : "—");
      out.innerHTML = `games <b>${games.toLocaleString()}</b> · ${N === Infinity ? "never ruined (still going at the cut-off)" : `reached ${N}`}: <b>${won}%</b> (exact ${fmt(100 * ex.win, 2)}%) · mean duration <b>${fmt(mean, 1)}</b> (exact ${ex.dur === Infinity ? "∞" : fmt(ex.dur, 1)})` + (censored ? ` · <b>${censored}</b> games cut off at ${CAP.toLocaleString()} steps` : "");
    }
    return { el: root, tick: draw };
  });

  // ======================= Brownian motion =======================

  // ---------- a heavy disk among light molecules: kicks, a jagged path, equipartition ----------
  L.register("sw-pollen", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mass: 40, kT: 1, paused: false };
    const n = 500, R = 0.07, h = 0.0025;
    let r, px, py, vx, vy, X, Y, VX, VY, trail, samples, gasE;
    function reset() {
      r = rng((Math.random() * 1e9) | 0);
      px = new Float64Array(n); py = new Float64Array(n); vx = new Float64Array(n); vy = new Float64Array(n);
      X = 0.5; Y = 0.5; VX = 0; VY = 0; trail = [[X, Y]]; samples = [];
      const s = Math.sqrt(S.kT);
      for (let i = 0; i < n; i++) { do { px[i] = r(); py[i] = r(); } while ((px[i] - X) ** 2 + (py[i] - Y) ** 2 < R * R); vx[i] = s * gauss(r); vy[i] = s * gauss(r); }
    }
    knobs(root, S, 0);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    function step() {
      const M = S.mass;
      for (let i = 0; i < n; i++) {
        px[i] += vx[i] * h; py[i] += vy[i] * h;
        if (px[i] < 0) { px[i] = -px[i]; vx[i] = -vx[i]; } else if (px[i] > 1) { px[i] = 2 - px[i]; vx[i] = -vx[i]; }
        if (py[i] < 0) { py[i] = -py[i]; vy[i] = -vy[i]; } else if (py[i] > 1) { py[i] = 2 - py[i]; vy[i] = -vy[i]; }
        const dx = px[i] - X, dy = py[i] - Y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1e-9, nx = dx / d, ny = dy / d, u = (vx[i] - VX) * nx + (vy[i] - VY) * ny;
          if (u < 0) { const j = 2 * M / (1 + M) * u; vx[i] -= j * nx; vy[i] -= j * ny; VX += j / M * nx; VY += j / M * ny; }
        }
      }
      X += VX * h; Y += VY * h;
      if (X < R) { X = 2 * R - X; VX = -VX; } else if (X > 1 - R) { X = 2 * (1 - R) - X; VX = -VX; }
      if (Y < R) { Y = 2 * R - Y; VY = -VY; } else if (Y > 1 - R) { Y = 2 * (1 - R) - Y; VY = -VY; }
    }
    let ticks = 0;
    function draw() {
      if (!S.paused) {
        for (let s = 0; s < (reduced() ? 1 : 6); s++) { step(); ticks++; if (ticks % 3 === 0) { trail.push([X, Y]); if (trail.length > 1500) trail.shift(); if (ticks > 600) { samples.push(VX, VY); if (samples.length > 40000) samples.splice(0, 2); } } }
      }
      let ke = 0; for (let i = 0; i < n; i++) ke += vx[i] * vx[i] + vy[i] * vy[i];
      gasE = ke / (2 * n); // ⟨v_x²⟩ averaged over both components, with m = 1
      const kTg = gasE;   // equipartition for the gas: ½m⟨v_x²⟩ = ½kT, so kT = ⟨v_x²⟩
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.2 }), { k } = P;
      const sq = Math.min(P.a.w, P.a.h) - 6, ox = P.a.x + (P.a.w - sq) / 2;
      const A = L.box(0, 1, 0, 1, ox, P.a.y + 3, sq, sq);
      k.strokeStyle = C.line; k.lineWidth = 1; k.strokeRect(A.left, A.top, A.width, A.height);
      k.fillStyle = alpha(C.muted, 0.55);
      for (let i = 0; i < n; i++) { k.beginPath(); k.arc(A.X(px[i]), A.Y(py[i]), 1.5, 0, 2 * Math.PI); k.fill(); }
      path(k, A, trail, alpha(C.accent, 0.75), 1.3);
      dot(k, A.X(X), A.Y(Y), R * A.width, alpha(C.data, 0.85), C.ink, 1.2);
      // histogram of the big particle's velocity component vs N(0, kT/M)
      const varV = kTg / S.mass, sd = Math.sqrt(varV), lo = -4 * sd, hi = 4 * sd;
      const B = boxIn(P.b, lo, hi, 0, 1.3 * npdf(0, 0, varV), 30, 26, 10, 36);
      axes(k, B, { xs: [-2 * sd, 0, 2 * sd].map(v => +v.toFixed(2)), xl: "grain's velocity component" });
      if (samples.length > 50) histo(k, B, samples, lo, hi, 30, alpha(C.data, 0.55));
      curve(k, B, v => npdf(v, 0, varV), lo, hi, C.accent, 2.4);
      legend(k, [["grain, measured", alpha(C.data, 0.8)], ["equipartition: var = kT/M", C.accent]], B.left, P.b.y + 9);
      let mv = 0; for (const v of samples) mv += v * v; mv = samples.length ? mv / samples.length : NaN;
      out.innerHTML = `M/m = <b>${S.mass}</b> · gas kT (from the molecules' ⟨v²⟩) = <b>${fmt(kTg, 3)}</b> · grain's ⟨½MV²⟩ per direction = <b>${fmt(0.5 * S.mass * mv, 3)}</b> vs ½kT = <b>${fmt(kTg / 2, 3)}</b> · grain speed ≈ √(kT/M) = <b>${fmt(Math.sqrt(kTg / S.mass), 3)}</b>, molecules ≈ <b>${fmt(Math.sqrt(kTg), 3)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- mean squared displacement: ballistic t² to diffusive 2Dt ----------
  L.register("sw-msd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lg: 0, kT: 1, paused: false };
    const K = 600, TMAX = 300, G = 44;
    const grid = Array.from({ length: G }, (_, i) => 10 ** (-2 + 4.4 * i / (G - 1)));
    let r, x, v, t, gi, msd, h;
    function reset() {
      r = rng((Math.random() * 1e9) | 0); const g = 10 ** S.lg; h = Math.min(0.02, 0.05 / g);
      x = new Float64Array(K); v = new Float64Array(K); for (let i = 0; i < K; i++) v[i] = Math.sqrt(S.kT) * gauss(r);
      t = 0; gi = 0; msd = [];
    }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    function draw() {
      const g = 10 ** S.lg, tau = 1 / g, D = S.kT / g;
      if (!S.paused && t < TMAX) {
        const a = Math.exp(-g * h), sg = Math.sqrt(S.kT * (1 - a * a));
        const steps = reduced() ? 1e9 : clamp(Math.round(t / h / 30), 20, 600);
        for (let s = 0; s < steps && t < TMAX; s++) {
          for (let i = 0; i < K; i++) { const v0 = v[i]; v[i] = a * v0 + sg * gauss(r); x[i] += 0.5 * (v0 + v[i]) * h; }
          t += h;
          while (gi < G && grid[gi] <= t + 1e-12) {
            if (t - grid[gi] < 0.5 * h + 1e-12) { let m = 0; for (let i = 0; i < K; i++) m += x[i] * x[i]; msd.push([t, m / K]); }
            gi++;
          }
        }
      }
      const { k, W, H } = shape(cv, 0.44, 0.9);
      const B = L.box(-2, 2.4, -5, 3.3, 54, 22, W - 70, H - 64);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], fx: pow10, ys: [-4, -2, 0, 2], fy: pow10, xl: "time t (log)", yl: "mean squared displacement ⟨x²⟩ (log)" });
      const exact = s => 2 * D * (s - tau * (1 - Math.exp(-s / tau)));
      curve(k, B, lt => Math.log10(S.kT * (10 ** lt) ** 2), -2, 2.4, alpha(C.muted, 0.8), 1.4, { dash: [5, 4] });
      curve(k, B, lt => Math.log10(2 * D * 10 ** lt), -2, 2.4, alpha(C.muted, 0.8), 1.4, { dash: [2, 4] });
      curve(k, B, lt => Math.log10(exact(10 ** lt)), -2, 2.4, C.accent, 2.4);
      msd.forEach(([s, m]) => dot(k, B.X(Math.log10(s)), B.Y(Math.log10(m)), 3.4, C.data));
      const lt0 = Math.log10(tau);
      if (lt0 > -2 && lt0 < 2.4) { k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([2, 3]); k.beginPath(); k.moveTo(B.X(lt0), B.top); k.lineTo(B.X(lt0), B.top + B.height); k.stroke(); k.setLineDash([]); label(k, "τ = m/γ", B.X(lt0) + 5, B.top + B.height - 8, { size: 11, color: C.ink }); }
      legend(k, [["ballistic (kT/m)t²", alpha(C.muted, 0.9), [5, 4]], ["diffusive 2Dt", alpha(C.muted, 0.9), [2, 4]], ["exact", C.accent], [`${K} particles`, C.data]], B.left + 8, 10);
      const last = msd.at(-1), Dm = last && last[0] > 5 * tau ? last[1] / (2 * (last[0] - tau)) : NaN;
      out.innerHTML = `friction γ = <b>${fmt(g, 2)}</b> (m = 1) · τ = m/γ = <b>${fmt(tau, 3)}</b> · D = kT/γ = <b>${fmt(D, 3)}</b> · measured D from the late-time slope: <b>${fmt(Dm, 3)}</b> · t = <b>${fmt(t, 1)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Perrin's experiment: measure Avogadro's number (playground) ----------
  L.register("sw-perrin", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.5, T: 293, dt: 30, paused: false };
    const NA = 6.02214076e23, Rgas = 8.314462618, eta0 = 1.0e-3, FIELD = [100, 70];
    const visc = T => eta0 * Math.exp(-0.0205 * (T - 293)); // water, roughly, near room temperature
    let r, parts, dxs, timer;
    const Dtrue = () => Rgas * S.T / (NA * 6 * Math.PI * visc(S.T) * S.a * 1e-6) * 1e12; // μm²/s
    function reset() { r = rng((Math.random() * 1e9) | 0); parts = Array.from({ length: 24 }, () => ({ x: 10 + r() * 80, y: 8 + r() * 54, tr: [] })); parts.forEach(p => p.tr.push([p.x, p.y])); dxs = []; timer = 0; }
    knobs(root, S, 1);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("change", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    function draw(dtms = 16) {
      if (!S.paused) {
        timer += dtms;
        if (timer > (reduced() ? 0 : 350)) {
          timer = 0; const s = Math.sqrt(2 * Dtrue() * S.dt);
          for (const p of parts) {
            const dx = s * gauss(r), dy = s * gauss(r); p.x += dx; p.y += dy; dxs.push(dx, dy);
            if (p.x < 0 || p.x > FIELD[0] || p.y < 0 || p.y > FIELD[1]) { p.x = 10 + r() * 80; p.y = 8 + r() * 54; p.tr = []; }
            p.tr.push([p.x, p.y]); if (p.tr.length > 40) p.tr.shift();
          }
        }
      }
      const P = panes(cv, { frac: 0.58, wide: 0.44, narrow: 1.2 }), { k } = P;
      const w = P.a.w - 8, hh = Math.min(P.a.h - 30, w * FIELD[1] / FIELD[0]);
      const A = L.box(0, FIELD[0], FIELD[1], 0, P.a.x + 4, P.a.y + 20, w, hh);
      k.fillStyle = alpha(C.data, 0.06); k.fillRect(A.left, A.top, A.width, A.height);
      k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 0.6;
      for (let gx = 0; gx <= FIELD[0]; gx += 10) { k.beginPath(); k.moveTo(A.X(gx), A.top); k.lineTo(A.X(gx), A.top + A.height); k.stroke(); }
      for (let gy = 0; gy <= FIELD[1]; gy += 10) { k.beginPath(); k.moveTo(A.left, A.Y(gy)); k.lineTo(A.left + A.width, A.Y(gy)); k.stroke(); }
      label(k, `microscope field, grid 10 μm · positions every ${S.dt} s`, A.left, P.a.y + 8, { size: 11 });
      for (const p of parts) { path(k, A, p.tr, alpha(C.accent, 0.8), 1.2); p.tr.forEach(([x, y]) => dot(k, A.X(x), A.Y(y), 1.6, C.accent)); dot(k, A.X(p.x), A.Y(p.y), Math.max(2.5, S.a * 4), C.ink); }
      // displacement histogram and the inferred N_A
      const n = dxs.length; let m2 = 0; for (const d of dxs) m2 += d * d; m2 = n ? m2 / n : NaN;
      const Dm = m2 / (2 * S.dt), se = Dm * Math.sqrt(2 / Math.max(n, 1));
      const NAest = Rgas * S.T / (6 * Math.PI * visc(S.T) * S.a * 1e-6 * Dm * 1e-12);
      const sd = Math.sqrt(2 * Dtrue() * S.dt), lo = -4 * sd, hi = 4 * sd;
      const B = boxIn(P.b, lo, hi, 0, 1.35 * npdf(0, 0, sd * sd), 30, 26, 10, 36);
      axes(k, B, { xs: [-2 * sd, 0, 2 * sd].map(v => +v.toFixed(1)), xl: `displacement in ${S.dt} s (μm)` });
      if (n > 20) { histo(k, B, dxs, lo, hi, 28, alpha(C.data, 0.55)); curve(k, B, v => npdf(v, 0, m2), lo, hi, C.accent, 2.2); }
      legend(k, [["measured", alpha(C.data, 0.8)], ["normal, fitted variance", C.accent]], B.left, P.b.y + 9);
      out.innerHTML = `${(n).toLocaleString()} displacements · ⟨Δx²⟩ = <b>${fmt(m2, 2)}</b> μm² · D = ⟨Δx²⟩/2Δt = <b>${fmt(Dm, 3)} ± ${fmt(se, 3)}</b> μm²/s · viscosity ${fmt(visc(S.T) * 1e3, 2)} mPa·s · N_A = RT/(6πηaD) = <b>${n ? (NAest / 1e23).toFixed(2) + " × 10²³" : "—"}</b> ± ${n ? fmt(NAest * Math.sqrt(2 / n) / 1e23, 2) : "—"}`;
    }
    return { el: root, tick: draw };
  });

  // ======================= Langevin dynamics =======================

  // ---------- overdamped Langevin in a double well: the histogram finds e^{−U/kT} ----------
  L.register("sl-wells", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { kT: 0.35, speed: 1, paused: false };
    const K = 3000, eta = 0.002, TAG = 4, WIN = 3000;
    const U = x => (x * x - 1) ** 2, dU = x => 4 * x * (x * x - 1);
    let r, x, t, traces, hops, side;
    function reset() { r = rng((Math.random() * 1e9) | 0); x = new Float64Array(K).fill(-1); t = 0; traces = Array.from({ length: TAG }, () => []); hops = 0; side = new Int8Array(K).fill(-1); }
    knobs(root, S, 2);
    root.querySelector("input[data-k=kT]")?.addEventListener("change", reset);
    wire(root, S, { reset, pause: pauser(S) }); reset();
    let Zc = null, Zk = null;
    function Z() { if (Zk === S.kT) return Zc; let s = 0; for (let i = 0; i <= 4000; i++) { const xx = -2.5 + 5 * i / 4000; s += Math.exp(-U(xx) / S.kT); } Zc = s * 5 / 4000; Zk = S.kT; return Zc; }
    function draw() {
      if (!S.paused) {
        const steps = reduced() ? 200 : Math.round(10 ** S.speed * 4), sg = Math.sqrt(2 * S.kT * eta);
        for (let s = 0; s < steps; s++) {
          for (let i = 0; i < K; i++) {
            x[i] += -dU(x[i]) * eta + sg * gauss(r);
            if (x[i] > 0.6 && side[i] < 0) { side[i] = 1; hops++; } else if (x[i] < -0.6 && side[i] > 0) { side[i] = -1; hops++; }
          }
          t += eta;
          if (s % 4 === 0) traces.forEach((tr, j) => { tr.push(x[j]); if (tr.length > WIN) tr.shift(); });
        }
      }
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.2 }), { k } = P;
      const A = boxIn(P.a, 0, WIN, -2, 2, 34, 22, 10, 36);
      axes(k, A, { ys: [-1, 0, 1], xl: "time →", yl: "x of 4 tagged particles" });
      hline(k, A, 1, alpha(C.muted, 0.5)); hline(k, A, -1, alpha(C.muted, 0.5));
      const cols = [C.data, C.accent, C.good, C.ink];
      traces.forEach((tr, j) => path(k, A, tr.map((v, i) => [i + WIN - tr.length, v]), alpha(cols[j], 0.8), 1.1));
      const z = Z(), peak = 1 / z;
      const B = boxIn(P.b, -2, 2, 0, 1.25 * Math.max(peak, 0.6), 34, 22, 10, 36);
      axes(k, B, { xs: [-2, -1, 0, 1, 2], xl: "x" });
      curve(k, B, xx => U(xx) * 0.35 * Math.max(peak, 0.6), -2, 2, alpha(C.muted, 0.75), 1.5, { dash: [4, 4] });
      histo(k, B, x, -2, 2, 60, alpha(C.data, 0.55));
      curve(k, B, xx => Math.exp(-U(xx) / S.kT) / z, -2, 2, C.accent, 2.4);
      legend(k, [[`${K} particles`, alpha(C.data, 0.8)], ["e^(−U/kT)/Z", C.accent], ["U(x)", alpha(C.muted, 0.9), [4, 4]]], B.left, P.b.y + 8);
      let right = 0; for (const xi of x) if (xi > 0) right++;
      const kr = Math.sqrt(8 * 4) / (2 * Math.PI) * Math.exp(-1 / S.kT);
      out.innerHTML = `kT = <b>${fmt(S.kT, 2)}</b> (barrier = 1) · time <b>${fmt(t, 1)}</b> · in the right well <b>${fmt(100 * right / K, 1)}%</b> (equilibrium 50%) · well-to-well hops per particle per unit time: <b>${fmt(hops / K / Math.max(t, 1e-9), 4)}</b>, Kramers predicts <b>${fmt(kr, 4)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- underdamped Langevin in phase space: friction and noise, paired ----------
  L.register("sl-phase", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { gamma: 0.3, kT: 0.5, noise: "on", paused: false };
    const K = 900, h = 0.01;
    let r, x, v, t, hist;
    function reset() { r = rng((Math.random() * 1e9) | 0); x = new Float64Array(K).fill(2.2); v = new Float64Array(K).fill(0); t = 0; hist = []; }
    knobs(root, S, 2); wire(root, S, { reset, pause: pauser(S) }, () => {}); reset();
    function draw() {
      if (!S.paused) {
        const a = Math.exp(-S.gamma * h), sg = S.noise === "on" ? Math.sqrt(S.kT * (1 - a * a)) : 0;
        for (let s = 0; s < (reduced() ? 50 : 3); s++) {
          for (let i = 0; i < K; i++) { // BAOAB: half kick, half drift, O-U, half drift, half kick (m = k = 1)
            v[i] -= 0.5 * h * x[i]; x[i] += 0.5 * h * v[i]; v[i] = a * v[i] + sg * gauss(r); x[i] += 0.5 * h * v[i]; v[i] -= 0.5 * h * x[i];
          }
          t += h;
        }
        let ek = 0, ep = 0; for (let i = 0; i < K; i++) { ek += v[i] * v[i]; ep += x[i] * x[i]; }
        hist.push([t, ek / (2 * K), ep / (2 * K)]); if (hist.length > 1500) hist.shift();
      }
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.2 }), { k } = P;
      const sq = Math.min(P.a.w, P.a.h) - 10, ox = P.a.x + (P.a.w - sq) / 2;
      const A = L.box(-3, 3, -3, 3, ox + 26, P.a.y + 4, sq - 30, sq - 30);
      axes(k, A, { xs: [-2, 0, 2], ys: [-2, 0, 2], xl: "position x", yl: "velocity v" });
      for (const c of [1, 2]) { k.strokeStyle = alpha(C.accent, c === 1 ? 0.8 : 0.45); k.setLineDash([5, 4]); k.lineWidth = 1.4; k.beginPath(); k.ellipse(A.X(0), A.Y(0), (A.X(1) - A.X(0)) * c * Math.sqrt(S.kT), (A.Y(0) - A.Y(1)) * c * Math.sqrt(S.kT), 0, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]); }
      k.fillStyle = alpha(C.data, 0.5);
      for (let i = 0; i < K; i++) { k.beginPath(); k.arc(A.X(x[i]), A.Y(v[i]), 1.6, 0, 2 * Math.PI); k.fill(); }
      const tmin = hist.length ? hist[0][0] : 0, tmax2 = Math.max(tmin + 1, hist.at(-1)?.[0] ?? 1);
      const B = boxIn(P.b, tmin, tmax2, 0, Math.max(2.6, 1.2 * S.kT), 36, 22, 10, 36);
      axes(k, B, { ys: [0, 0.5, 1, 2], fy: v => v.toFixed(1), xl: "time →", yl: "energy per particle" });
      hline(k, B, S.kT / 2, alpha(C.accent, 0.9));
      label(k, "½kT", B.left + B.width - 4, B.Y(S.kT / 2) - 6, { align: "right", size: 11, color: C.accent });
      path(k, B, hist.map(([tt, ek]) => [tt, ek]), C.data, 2);
      path(k, B, hist.map(([tt, , ep]) => [tt, ep]), C.good, 2);
      legend(k, [["⟨½mv²⟩", C.data], ["⟨½kx²⟩", C.good]], B.left + 8, P.b.y + 8);
      const last = hist.at(-1) || [0, 0, 0];
      out.innerHTML = `γ = <b>${fmt(S.gamma, 2)}</b> · noise ${S.noise === "on" ? `<b>on</b>, strength √(2γkT) = <b>${fmt(Math.sqrt(2 * S.gamma * S.kT), 3)}</b>` : "<b>off</b> (friction only)"} · ⟨½mv²⟩ = <b>${fmt(last[1], 3)}</b>, ⟨½kx²⟩ = <b>${fmt(last[2], 3)}</b>, target ½kT = <b>${fmt(S.kT / 2, 3)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Langevin sampling in 2-D: ULA's bias and MALA's fix (playground) ----------
  const TARGETS = {
    gauss: { // N(0, Σ), Σ = [[1, .8],[.8, 1]]
      lp: (x, y) => -(x * x - 1.6 * x * y + y * y) / (2 * 0.36),
      g: (x, y) => [-(x - 0.8 * y) / 0.36, -(y - 0.8 * x) / 0.36],
      mx: x => npdf(x, 0, 1),
    },
    mix: { // ½ N((−1.5, 0), 0.35 I) + ½ N((1.5, 0.6), 0.35 I)
      comps: [[-1.5, 0], [1.5, 0.6]], s2: 0.35,
    },
  };
  TARGETS.mix.lp = (x, y) => { const { comps, s2 } = TARGETS.mix; return Math.log(comps.reduce((s, [a, b]) => s + 0.5 * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * s2)), 0)) ; };
  TARGETS.mix.g = (x, y) => { const { comps, s2 } = TARGETS.mix; let w = 0, gx = 0, gy = 0; for (const [a, b] of comps) { const e = Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * s2)); w += e; gx += e * (a - x) / s2; gy += e * (b - y) / s2; } return [gx / w, gy / w]; };
  TARGETS.mix.mx = x => 0.5 * npdf(x, -1.5, 0.35) + 0.5 * npdf(x, 1.5, 0.35);
  L.register("sl-sampler", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { target: "gauss", algo: "ula", lgEta: -1.3, paused: false };
    const K = 1500;
    let r, x, y, acc, tries, iters, grid, gridKey;
    function reset() { r = rng((Math.random() * 1e9) | 0); x = new Float64Array(K); y = new Float64Array(K); for (let i = 0; i < K; i++) { x[i] = 3 * gauss(r); y[i] = 3 * gauss(r); } acc = 0; tries = 0; iters = 0; }
    knobs(root, S, 2);
    wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    function step() {
      const T = TARGETS[S.target], eta = 10 ** S.lgEta, s = Math.sqrt(2 * eta);
      for (let i = 0; i < K; i++) {
        const [gx, gy] = T.g(x[i], y[i]);
        const nx = x[i] + eta * gx + s * gauss(r), ny = y[i] + eta * gy + s * gauss(r);
        if (S.algo === "ula") { x[i] = nx; y[i] = ny; continue; }
        const [hx, hy] = T.g(nx, ny);
        const lq = (ax, ay, bx, by, g) => -((bx - ax - eta * g[0]) ** 2 + (by - ay - eta * g[1]) ** 2) / (4 * eta);
        const la = T.lp(nx, ny) - T.lp(x[i], y[i]) + lq(nx, ny, x[i], y[i], [hx, hy]) - lq(x[i], y[i], nx, ny, [gx, gy]);
        tries++; if (Math.log(r()) < la) { x[i] = nx; y[i] = ny; acc++; }
      }
      iters++;
    }
    function density() {
      const key = S.target; if (gridKey === key) return grid;
      const nx = 90, ny = 70, T = TARGETS[key], g = []; let mx = -Infinity;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = T.lp(-3.5 + 7 * (i + 0.5) / nx, -2.7 + 5.4 * (j + 0.5) / ny); g.push(v); mx = Math.max(mx, v); }
      grid = { nx, ny, v: g.map(v => Math.exp(v - mx)) }; gridKey = key; return grid;
    }
    function draw() {
      if (!S.paused) for (let s = 0; s < (reduced() ? 20 : 2); s++) step();
      const P = panes(cv, { frac: 0.56, wide: 0.44, narrow: 1.2 }), { k } = P;
      const A = boxIn(P.a, -3.5, 3.5, -2.7, 2.7, 28, 10, 6, 30);
      const d = density(), cw = A.width / d.nx, ch = A.height / d.ny;
      for (let j = 0; j < d.ny; j++) for (let i = 0; i < d.nx; i++) { const v = d.v[j * d.nx + i]; if (v < 0.01) continue; k.fillStyle = alpha(C.accent, 0.32 * v); const x0 = Math.round(A.left + i * cw), x1 = Math.round(A.left + (i + 1) * cw), y0 = Math.round(A.top + A.height - (j + 1) * ch), y1 = Math.round(A.top + A.height - j * ch); k.fillRect(x0, y0, x1 - x0, y1 - y0); }
      axes(k, A, { xs: [-3, 0, 3], ys: [-2, 0, 2] });
      k.fillStyle = alpha(C.data, 0.6);
      for (let i = 0; i < K; i++) { const px = A.X(x[i]), py = A.Y(y[i]); if (px > A.left && px < A.left + A.width && py > A.top && py < A.top + A.height) k.fillRect(px - 1, py - 1, 2.2, 2.2); }
      const T = TARGETS[S.target];
      const B = boxIn(P.b, -3.5, 3.5, 0, 1.3 * (S.target === "gauss" ? npdf(0, 0, 1) : T.mx(1.5)), 30, 26, 10, 36);
      axes(k, B, { xs: [-3, -1.5, 0, 1.5, 3], xl: "x (first coordinate)" });
      histo(k, B, x, -3.5, 3.5, 50, alpha(C.data, 0.55));
      curve(k, B, T.mx, -3.5, 3.5, C.accent, 2.4);
      legend(k, [[`${K} chains`, alpha(C.data, 0.8)], ["exact marginal", C.accent]], B.left, P.b.y + 9);
      let m = 0, v = 0; for (const xi of x) m += xi; m /= K; for (const xi of x) v += (xi - m) ** 2; v /= K;
      const eta = 10 ** S.lgEta;
      let theory = "";
      if (S.target === "gauss" && S.algo === "ula") { // precision eigenvalues 1/0.2 and 1/1.8; ULA variance in each: 1/(λ(1 − ηλ/2))
        const l = [1 / 0.2, 1 / 1.8], ok = l.every(q => eta * q < 2);
        const vv = ok ? 0.5 * l.reduce((s, q) => s + 1 / (q * (1 - eta * q / 2)), 0) : Infinity;
        theory = ` (ULA theory: <b>${ok ? fmt(vv, 3) : "diverges"}</b>)`;
      }
      out.innerHTML = `${S.algo === "ula" ? "unadjusted Langevin (ULA)" : "Metropolis-adjusted (MALA)"} · step η = <b>${fmt(eta, 3)}</b> · iteration <b>${iters}</b> · var of x: <b>${fmt(v, 3)}</b>${theory}, exact <b>${S.target === "gauss" ? "1.000" : fmt(0.35 + 2.25, 3)}</b>` + (S.algo === "mala" ? ` · acceptance <b>${fmt(100 * acc / Math.max(tries, 1), 1)}%</b>` : "");
    }
    return { el: root, tick: draw };
  });
})();
