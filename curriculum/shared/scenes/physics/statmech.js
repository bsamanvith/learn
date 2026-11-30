// Live figures for the statistical-mechanics chapters (physics/thermal/*): the Boltzmann distribution
// and partition functions. Each registers with learn.js and is used as <figure class="plate"
// data-scene="name"> in a tour or a playground page. Every curve is computed exactly (by counting
// states or summing a partition function), and every simulation is checked against that exact answer.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, fmt, C, alpha, shape, panes, boxIn, label, dot, knobs, wire, axes, curve, path, reduced } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // log Γ(x) by Lanczos (g = 7), accurate to ~1e-13 for x > 0.
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = LG[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
  const logsumexp = a => { const m = Math.max(...a); return m + Math.log(a.reduce((s, v) => s + Math.exp(v - m), 0)); };
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 16, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 21, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 21 + k.measureText(text).width + 14;
    }
  }
  const bars = (k, B, xs, ys, w, color) => xs.forEach((x, i) => {
    const y = Math.max(ys[i], B.y0 ?? 0);
    k.fillStyle = color; k.fillRect(B.X(x - w / 2) + 0.5, B.Y(ys[i]), Math.max(1, B.X(x + w / 2) - B.X(x - w / 2) - 1), B.Y(0) - B.Y(ys[i]));
    return y;
  });

  // ---------- Boltzmann · one oscillator touching a bath, by exact counting ----------
  // The bath is an Einstein solid of N oscillators; system + bath share q quanta. Ω(N, q) = C(q+N−1, q).
  // P(system holds n) = Ω(N, q−n) / Ω(N+1, q), against Boltzmann (1 − e^{−β}) e^{−βn} with β = ln(1 + N/q).
  L.register("sm-bath", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lgN: 1.7, ratio: 2 };
    knobs(root, S, 1);
    function draw() {
      const N = Math.round(10 ** S.lgN), q = Math.max(1, Math.round(S.ratio * N));
      const lTot = lchoose(q + N, q), beta = Math.log(1 + N / q);
      const nmax = Math.min(q, Math.max(8, Math.ceil(5.5 / beta)));
      const ns = [...Array(nmax + 1).keys()];
      const lp = ns.map(n => lchoose(q - n + N - 1, q - n) - lTot);
      const lb = ns.map(n => Math.log(1 - Math.exp(-beta)) - beta * n);
      const P = panes(cv, { frac: 0.54, wide: 0.44, narrow: 1.15 }), { k } = P;
      const top = Math.exp(lp[0]) * 1.15;
      const A = boxIn(P.a, -0.6, nmax + 0.6, 0, top, 44, 26, 10, 36);
      const step = Math.max(1, Math.ceil(nmax / 8));
      axes(k, A, { xs: ns.filter(n => n % step === 0), ys: [0, top / 2.3, top / 1.15].map(v => +v.toFixed(2)), fy: v => v.toFixed(2), xl: "quanta n held by the system", yl: "P(n)" });
      bars(k, A, ns, lp.map(Math.exp), 0.7, alpha(C.data, 0.55));
      curve(k, A, x => Math.exp(Math.log(1 - Math.exp(-beta)) - beta * x), 0, nmax, C.accent, 2.4);
      legend(k, [["exact count", alpha(C.data, 0.8)], ["e^(−n/kT)/Z", C.accent]], A.left + 4, P.a.y + 9);
      const lo = Math.min(...lb) - 1;
      const B = boxIn(P.b, -0.6, nmax + 0.6, lo, 0.4, 44, 26, 10, 36);
      const yt = []; for (let y = 0; y >= lo; y -= Math.max(1, Math.round(-lo / 5))) yt.push(y);
      axes(k, B, { xs: ns.filter(n => n % step === 0), ys: yt, fy: v => v.toFixed(0), xl: "n", yl: "ln P(n)" });
      curve(k, B, x => Math.log(1 - Math.exp(-beta)) - beta * x, 0, nmax, C.accent, 2.2);
      ns.forEach(n => dot(k, B.X(n), B.Y(lp[n]), 3.6, C.data));
      label(k, `slope −1/kT = −${fmt(beta, 3)}`, B.left + B.width - 4, B.top + 8, { align: "right", size: 11, color: C.accent });
      let worst = 0; for (let n = 0; n <= Math.min(5, nmax); n++) worst = Math.max(worst, Math.abs(Math.exp(lp[n] - lb[n]) - 1));
      out.innerHTML = `bath of <b>${N}</b> oscillators holding <b>${q}</b> quanta · kT = 1/ln(1 + N/q) = <b>${fmt(1 / beta, 3)}</b> quanta · P(0): exact <b>${fmt(Math.exp(lp[0]), 4)}</b>, Boltzmann <b>${fmt(1 - Math.exp(-beta), 4)}</b> · worst error for n ≤ 5: <b>${fmt(100 * worst, 2)}%</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Boltzmann · temperature as a dial (and softmax with a temperature) ----------
  const LEVELS = [0, 0.5, 1.1, 1.6, 2.6];
  L.register("sm-levels", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lgT: 0, view: "energy" };
    knobs(root, S, 2);
    wire(root, S, {}, () => {});
    const probs = T => { const w = LEVELS.map(E => -E / T), z = logsumexp(w); return w.map(v => Math.exp(v - z)); };
    const cols = () => [C.accent, C.data, C.good, "#8d62b5", C.muted];
    function draw() {
      const T = 10 ** S.lgT, p = probs(T), col = cols();
      const P = panes(cv, { frac: 0.42, wide: 0.46, narrow: 1.2 }), { k } = P;
      // the ladder: one rung per level, a bar as long as its population
      const A = boxIn(P.a, 0, 1, -0.25, 2.95, 54, 22, 12, 30);
      const logits = S.view === "logits";
      label(k, logits ? "logit z = −E" : "energy E", A.left - 46, P.a.y + 8, { size: 11 });
      LEVELS.forEach((E, i) => {
        const y = A.Y(E);
        k.strokeStyle = alpha(C.ink, 0.55); k.lineWidth = 1.4; k.beginPath(); k.moveTo(A.left, y); k.lineTo(A.left + A.width, y); k.stroke();
        k.fillStyle = alpha(col[i], 0.8); k.fillRect(A.left, y - 9, Math.max(1.5, A.width * p[i]), 9);
        label(k, logits ? fmt(-E, 1) : fmt(E, 1), A.left - 8, y - 2, { align: "right", base: "middle", size: 11 });
        label(k, `${fmt(100 * p[i], 1)}%`, A.left + Math.max(1.5, A.width * p[i]) + 6, y - 5, { base: "middle", size: 11, color: C.ink });
      });
      const Em = p.reduce((s, v, i) => s + v * LEVELS[i], 0);
      k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.2;
      k.beginPath(); k.moveTo(A.left, A.Y(Em)); k.lineTo(A.left + A.width, A.Y(Em)); k.stroke(); k.setLineDash([]);
      label(k, "⟨E⟩", A.left + A.width, A.Y(Em) + 12, { align: "right", size: 11, color: C.ink });
      // populations against log T
      const B = boxIn(P.b, -1.5, 1.5, 0, 1, 40, 22, 12, 36);
      axes(k, B, { xs: [-1, 0, 1], fx: v => (10 ** v).toString(), ys: [0, 0.5, 1], fy: v => v.toFixed(1), xl: logits ? "temperature T (log scale)" : "kT (log scale)", yl: "P(level)" });
      LEVELS.forEach((_, i) => curve(k, B, x => probs(10 ** x)[i], -1.5, 1.5, col[i], 2));
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(S.lgT), B.top); k.lineTo(B.X(S.lgT), B.top + B.height); k.stroke();
      k.strokeStyle = alpha(C.muted, 0.7); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.left, B.Y(0.2)); k.lineTo(B.left + B.width, B.Y(0.2)); k.stroke(); k.setLineDash([]);
      label(k, "uniform 1/5", B.left + 4, B.Y(0.2) - 6, { size: 10 });
      const H = -p.reduce((s, v) => s + (v > 0 ? v * Math.log(v) : 0), 0);
      const Z = LEVELS.reduce((s, E) => s + Math.exp(-E / T), 0);
      out.innerHTML = (logits ? `softmax(z/T) at T = <b>${fmt(T, 2)}</b>` : `kT = <b>${fmt(T, 2)}</b>`) + ` · Z = <b>${fmt(Z, 3)}</b> · ⟨E⟩ = <b>${fmt(Em, 3)}</b> · entropy S/k = <b>${fmt(H, 3)}</b> nats (max ln 5 = 1.609) · ground state <b>${fmt(100 * p[0], 1)}%</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Boltzmann playground · the exchange game ----------
  // M agents each hold quanta. A move takes one quantum from a random agent that has one and gives it to
  // a random agent. Energy is conserved; the histogram relaxes to the geometric (Boltzmann) law.
  L.register("sm-exchange", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mean: 3, speed: 2, start: "equal", paused: false };
    let a, moves, hist, r = rng(3), Hs;
    const M = 1000;
    function reset() {
      r = rng((Math.random() * 1e9) | 0); moves = 0; Hs = [];
      const q = Math.round(S.mean * M);
      a = new Int32Array(M);
      if (S.start === "equal") { a.fill(Math.floor(S.mean)); let left = q - Math.floor(S.mean) * M; for (let i = 0; left > 0; i = (i + 1) % M, left--) a[i]++; }
      else if (S.start === "one") a[0] = q;
      else { for (let i = 0; i < q; i++) a[(r() * M) | 0]++; }
    }
    knobs(root, S, 1);
    root.querySelector("input[data-k=mean]")?.addEventListener("change", reset);
    wire(root, S, { reset, pause: e => { S.paused = !S.paused; e.target.textContent = S.paused ? "Play" : "Pause"; } }, reset);
    reset();
    const entropy = () => { const h = new Map(); for (const v of a) h.set(v, (h.get(v) || 0) + 1); let s = 0; for (const c of h.values()) { const p = c / M; s -= p * Math.log(p); } return s; };
    function draw() {
      if (!S.paused) {
        const n = reduced() ? 20000 : Math.round(10 ** S.speed);
        for (let t = 0; t < n; t++) { const i = (r() * M) | 0; if (a[i] === 0) continue; const j = (r() * M) | 0; a[i]--; a[j]++; }
        moves += n; if (Hs.length < 4000) Hs.push([moves, entropy()]); else Hs[Hs.length - 1] = [moves, entropy()];
      }
      const qb = S.mean, nmax = Math.max(10, Math.ceil(qb * 5));
      hist = new Array(nmax + 1).fill(0); for (const v of a) if (v <= nmax) hist[v]++;
      const P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.15 }), { k } = P;
      const geo = n => (1 / (1 + qb)) * (qb / (1 + qb)) ** n;
      const top = Math.max(geo(0), ...hist.map(c => c / M)) * 1.12;
      const A = boxIn(P.a, -0.6, nmax + 0.6, 0, top, 44, 26, 10, 36);
      const st = Math.ceil(nmax / 8);
      axes(k, A, { xs: hist.map((_, i) => i).filter(i => i % st === 0), ys: [0, +(top / 2).toFixed(2)], fy: v => v.toFixed(2), xl: "quanta held", yl: "fraction of agents" });
      bars(k, A, hist.map((_, i) => i), hist.map(c => c / M), 0.75, alpha(C.data, 0.6));
      curve(k, A, geo, 0, nmax, C.accent, 2.4);
      legend(k, [["agents now", alpha(C.data, 0.85)], ["Boltzmann (geometric)", C.accent]], A.left + 4, P.a.y + 9);
      const Hmax = (1 + qb) * Math.log(1 + qb) - qb * Math.log(qb);
      const xmax = Math.max(1e4, moves);
      const B = boxIn(P.b, 0, Math.log10(xmax), 0, Hmax * 1.15, 40, 26, 12, 36);
      const xt = []; for (let e = 0; e <= Math.log10(xmax); e++) xt.push(e);
      axes(k, B, { xs: xt, fx: v => "10" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[v], ys: [0, +(Hmax / 2).toFixed(1), +Hmax.toFixed(2)], fy: v => v.toFixed(1), xl: "moves (log)", yl: "entropy of histogram" });
      k.strokeStyle = alpha(C.accent, 0.8); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.left, B.Y(Hmax)); k.lineTo(B.left + B.width, B.Y(Hmax)); k.stroke(); k.setLineDash([]);
      label(k, "maximum, at fixed mean", B.left + 4, B.Y(Hmax) - 7, { size: 10, color: C.accent });
      path(k, B, Hs.map(([m, h]) => [Math.log10(Math.max(1, m)), h]), C.data, 2);
      const tv = 0.5 * hist.reduce((s, c, i) => s + Math.abs(c / M - geo(i)), 0);
      out.innerHTML = `${M} agents, mean <b>${fmt(qb, 1)}</b> quanta · moves <b>${moves.toLocaleString()}</b> · entropy <b>${fmt(Hs.at(-1)?.[1] ?? 0, 3)}</b> of max <b>${fmt(Hmax, 3)}</b> nats · distance from Boltzmann (total variation) <b>${fmt(tv, 3)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Partition functions · everything from log Z ----------
  // Systems: two-level (gap 1), quantum oscillator (spacing 1), and a five-level ladder.
  const SYS = {
    two: { name: "two-level", E: [0, 1] },
    osc: { name: "oscillator", E: [...Array(80).keys()] },
    ladder: { name: "5-level ladder", E: [0, 1, 2, 3, 4] },
  };
  function thermo(E, T) {
    const b = 1 / T, w = E.map(e => -b * e), lz = logsumexp(w), p = w.map(v => Math.exp(v - lz));
    const m = p.reduce((s, v, i) => s + v * E[i], 0), v2 = p.reduce((s, v, i) => s + v * (E[i] - m) ** 2, 0);
    return { lz, m, var: v2, c: v2 * b * b, F: -T * lz, S: lz + b * m };
  }
  L.register("sm-logz", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { T: 0.45, sys: "two" };
    knobs(root, S, 2); wire(root, S, {}, () => {});
    function draw() {
      const E = SYS[S.sys].E, th = thermo(E, S.T);
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.2 }), { k } = P;
      const Tmax = 3, Emax = S.sys === "two" ? 0.6 : S.sys === "osc" ? 3 : 2.2;
      const A = boxIn(P.a, 0, Tmax, 0, Emax, 40, 26, 10, 36);
      axes(k, A, { xs: [0, 1, 2, 3], ys: [0, +(Emax / 2).toFixed(2), Emax], fy: v => v.toFixed(1), xl: "kT", yl: "⟨E⟩ = −∂ ln Z/∂β" });
      curve(k, A, T => thermo(E, Math.max(T, 0.01)).m, 0.01, Tmax, C.accent, 2.6);
      dot(k, A.X(S.T), A.Y(th.m), 5, C.accent, C.panel, 2);
      // tangent: d⟨E⟩/dT = C
      const sl = th.c, dx = 0.35;
      k.strokeStyle = alpha(C.ink, 0.7); k.lineWidth = 1.3; k.beginPath(); k.moveTo(A.X(S.T - dx), A.Y(th.m - sl * dx)); k.lineTo(A.X(S.T + dx), A.Y(th.m + sl * dx)); k.stroke();
      label(k, "slope = heat capacity", A.X(S.T) + 10, A.Y(th.m) + 16, { size: 10, color: C.ink });
      const Cmax = S.sys === "two" ? 0.5 : 1.15;
      const B = boxIn(P.b, 0, Tmax, 0, Cmax, 40, 26, 10, 36);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, +(Cmax / 2).toFixed(2), +Cmax.toFixed(2)], fy: v => v.toFixed(2), xl: "kT", yl: "C/k = Var(E)/(kT)²" });
      curve(k, B, T => thermo(E, Math.max(T, 0.01)).c, 0.01, Tmax, C.data, 2.6);
      if (S.sys !== "two") { k.strokeStyle = alpha(C.muted, 0.8); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.left, B.Y(1)); k.lineTo(B.left + B.width, B.Y(1)); k.stroke(); k.setLineDash([]); label(k, "classical: C = k", B.left + B.width - 4, B.Y(1) - 7, { align: "right", size: 10 }); }
      dot(k, B.X(S.T), B.Y(th.c), 5, C.data, C.panel, 2);
      // numeric derivatives of ln Z, to show the identities hold
      const h = 1e-4, b = 1 / S.T, lz = bb => thermo(E, 1 / bb).lz;
      const d1 = -(lz(b + h) - lz(b - h)) / (2 * h), d2 = (lz(b + h) - 2 * lz(b) + lz(b - h)) / (h * h);
      out.innerHTML = `${SYS[S.sys].name} at kT = <b>${fmt(S.T, 2)}</b> · ln Z = <b>${fmt(th.lz, 4)}</b> · −∂lnZ/∂β = <b>${fmt(d1, 4)}</b> = ⟨E⟩ <b>${fmt(th.m, 4)}</b> · ∂²lnZ/∂β² = <b>${fmt(d2, 4)}</b> = Var E <b>${fmt(th.var, 4)}</b> · F = −kT ln Z = <b>${fmt(th.F, 4)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Partition functions · the variational principle (free energy of a trial q) ----------
  // Three levels 0, ε1, ε2. Trial q = softmax(−E'/kT) for a trial energy E' you choose; F[q] = ⟨E⟩_q − kT S[q] ≥ F.
  L.register("sm-variational", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const E = [0, 1, 1.8];
    const S = { T: 0.8, q1: 0.25, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S, { fit: () => { const b = 1 / S.T, z = E.reduce((s, e) => s + Math.exp(-b * e), 0); L.tweenTo(S, { q1: Math.exp(-b * E[1]) / z }, 800); } });
    // trial family: q = (q0, q1, q2) with q2/q0 fixed at its Boltzmann ratio, q1 free. One slider, exact minimum.
    function trial(q1, T) { const r = Math.exp(-E[2] / T), q0 = (1 - q1) / (1 + r); return [q0, q1, q0 * r]; }
    const Fq = (q, T) => q.reduce((s, v, i) => s + v * E[i], 0) + T * q.reduce((s, v) => s + (v > 0 ? v * Math.log(v) : 0), 0);
    function draw(dt = 0) {
      L.stepTween(S, dt, show);
      const T = S.T, b = 1 / T, z = E.reduce((s, e) => s + Math.exp(-b * e), 0), F = -T * Math.log(z);
      const p = E.map(e => Math.exp(-b * e) / z), q = trial(S.q1, T), fq = Fq(q, T);
      const P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.15 }), { k } = P;
      const f = x => Fq(trial(x, T), T), lo = F - 0.08, hi = Math.max(f(0.001), f(0.999)) + 0.05;
      const A = boxIn(P.a, 0, 1, lo, hi, 48, 26, 10, 36);
      axes(k, A, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [+F.toFixed(2), +((F + hi) / 2).toFixed(2)], fy: v => v.toFixed(2), xl: "trial weight q₁ on the middle level", yl: "⟨E⟩_q − kT·S[q]" });
      k.strokeStyle = alpha(C.accent, 0.8); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(A.left, A.Y(F)); k.lineTo(A.left + A.width, A.Y(F)); k.stroke(); k.setLineDash([]);
      label(k, "F = −kT ln Z", A.left + A.width - 4, A.Y(F) + 13, { align: "right", size: 11, color: C.accent });
      curve(k, A, f, 0.001, 0.999, C.data, 2.6);
      dot(k, A.X(p[1]), A.Y(F), 4, C.accent);
      k.strokeStyle = alpha(C.bad, 0.85); k.lineWidth = 2; k.beginPath(); k.moveTo(A.X(S.q1), A.Y(F)); k.lineTo(A.X(S.q1), A.Y(fq)); k.stroke();
      dot(k, A.X(S.q1), A.Y(fq), 5.5, C.data, C.panel, 2);
      label(k, "gap = kT·KL(q‖p)", A.X(S.q1) + 8, Math.min((A.Y(F) + A.Y(fq)) / 2, A.Y(F) - 14), { size: 11, color: C.bad, base: "middle" });
      // the two distributions as bars
      const B = boxIn(P.b, -0.5, 2.5, 0, 1, 36, 26, 10, 36);
      axes(k, B, { xs: [0, 1, 2], fx: i => `E=${E[i]}`, ys: [0, 0.5, 1], fy: v => v.toFixed(1), yl: "probability" });
      E.forEach((_, i) => {
        k.fillStyle = alpha(C.accent, 0.75); k.fillRect(B.X(i - 0.34), B.Y(p[i]), B.X(i) - B.X(i - 0.34) - 2, B.Y(0) - B.Y(p[i]));
        k.fillStyle = alpha(C.data, 0.75); k.fillRect(B.X(i), B.Y(q[i]), B.X(i + 0.34) - B.X(i) - 2, B.Y(0) - B.Y(q[i]));
      });
      legend(k, [["Boltzmann p", alpha(C.accent, 0.9)], ["trial q", alpha(C.data, 0.9)]], B.left + 4, P.b.y + 9);
      const kl = q.reduce((s, v, i) => s + (v > 0 ? v * Math.log(v / p[i]) : 0), 0);
      out.innerHTML = `kT = <b>${fmt(T, 2)}</b> · F[q] = <b>${fmt(fq, 4)}</b> ≥ F = <b>${fmt(F, 4)}</b> · F[q] − F = <b>${fmt(fq - F, 4)}</b> = kT·KL(q‖p) = <b>${fmt(T * kl, 4)}</b> · equality only at q₁ = <b>${fmt(p[1], 3)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- Partition functions playground · why Z is hard (1-D Ising ring, exact vs Monte Carlo) ----------
  // H = −J Σ s_i s_{i+1} on a ring of N spins, J = 1, no field. A state with k domain walls (k even) has
  // energy −N + 2k, and there are 2·C(N, k) of them. Z(β) = (2 cosh β)^N + (2 sinh β)^N.
  // Naive estimate: Z = 2^N · E_uniform[e^{−βH}]; its relative variance is 2^N Z(2β)/Z(β)² − 1, exactly.
  L.register("sm-hard-z", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { N: 40, beta: 1, paused: false };
    let r = rng(5), sumW = [], est = [], count = 0, logMax = -Infinity, acc = 0;
    const exactLZ = (N, b) => { const a = N * Math.log(2 * Math.cosh(b)), c = N * Math.log(2 * Math.sinh(Math.max(b, 1e-12))); return Math.max(a, c) + Math.log1p(Math.exp(Math.min(a, c) - Math.max(a, c))); };
    function reset() { r = rng((Math.random() * 1e9) | 0); est = []; count = 0; logMax = -Infinity; acc = 0; }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: e => { S.paused = !S.paused; e.target.textContent = S.paused ? "Play" : "Pause"; } });
    function sample() { // uniform random spins; count domain walls
      const N = S.N; let first = r() < 0.5, prev = first, walls = 0;
      for (let i = 1; i < N; i++) { const s = r() < 0.5; if (s !== prev) walls++; prev = s; }
      if (prev !== first) walls++;
      return -N + 2 * walls;
    }
    function draw() {
      const N = Math.round(S.N), b = S.beta;
      if (!S.paused && count < 2e6) {
        const n = reduced() ? 5000 : Math.max(20, Math.round(4000 / N * 10));
        for (let t = 0; t < n; t++) {
          const lw = -b * sample();
          if (lw > logMax) { acc = acc * Math.exp(logMax - lw) + 1; logMax = lw; } else acc += Math.exp(lw - logMax);
          count++;
          if ((count & (count - 1)) === 0 || count % 2000 === 0) est.push([count, N * Math.log(2) + logMax + Math.log(acc / count)]);
        }
      }
      const lz = exactLZ(N, b);
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.2 }), { k } = P;
      // where the samples land vs where Z's weight lives, over energy per spin
      const ks = []; for (let w = 0; w <= N; w += 2) ks.push(w);
      const lu = ks.map(w => Math.log(2) + lchoose(N, w) - N * Math.log(2));
      const lb = ks.map(w => Math.log(2) + lchoose(N, w) + b * (N - 2 * w) - lz);
      const A = boxIn(P.a, -1.05, 1.05, 0, 1.1, 34, 26, 10, 36);
      axes(k, A, { xs: [-1, -0.5, 0, 0.5, 1], fx: v => v.toFixed(1), xl: "energy per spin H/N", yl: "probability (scaled to peak 1)" });
      const mu = Math.max(...lu), mb = Math.max(...lb);
      path(k, A, ks.map((w, i) => [(-N + 2 * w) / N, Math.exp(lu[i] - mu)]), C.data, 2.4);
      path(k, A, ks.map((w, i) => [(-N + 2 * w) / N, Math.exp(lb[i] - mb)]), C.accent, 2.4);
      legend(k, [["uniform samples land", C.data], ["Z's weight lives", C.accent]], A.left + 4, P.a.y + 9);
      // overlap: total probability uniform sampling puts where Boltzmann has 99% of its mass
      const xmax = Math.max(2, Math.log10(Math.max(10, count)));
      const lo = Math.min(lz - 2, ...est.map(e => e[1])) - 0.5, hi = lz + 1.5;
      const B = boxIn(P.b, 0, xmax, lo, hi, 44, 26, 10, 36);
      const xt = []; for (let e = 0; e <= xmax; e++) xt.push(e);
      axes(k, B, { xs: xt, fx: v => "10" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[v], ys: [+lz.toFixed(1)], fy: v => v.toFixed(1), xl: "samples (log)", yl: "estimate of ln Z" });
      k.strokeStyle = C.accent; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.left, B.Y(lz)); k.lineTo(B.left + B.width, B.Y(lz)); k.stroke(); k.setLineDash([]);
      label(k, "exact", B.left + B.width - 4, B.Y(lz) - 7, { align: "right", size: 11, color: C.accent });
      path(k, B, est.map(([c, v]) => [Math.log10(c), v]), C.data, 2);
      const rel = N * Math.log(2) + exactLZ(N, 2 * b) - 2 * lz; // ln(1 + relative variance)
      const need = rel > 30 ? `10^${fmt((rel + Math.log(100)) / Math.LN10, 0)}` : Math.round(100 * Math.expm1(rel)).toLocaleString();
      const cur = est.at(-1)?.[1] ?? NaN;
      out.innerHTML = `N = <b>${N}</b> spins, β = <b>${fmt(b, 2)}</b> · exact ln Z = <b>${fmt(lz, 3)}</b> · estimate after <b>${count.toLocaleString()}</b> uniform samples: <b>${fmt(cur, 3)}</b> · samples needed for 10% accuracy in Z: <b>${need}</b>`;
    }
    return { el: root, tick: draw };
  });

  function blackbody(root) {
    const {knobs, wire, shape, box, axes, path, dot, C, fmt} = window.Learn;
    const S = {temp: 3000, domain: "wavelength"};
    knobs(root, S, 0);
    wire(root, S);
    const cv=root.querySelector("canvas"), out=root.querySelector("[data-role=readout]");
    const h=6.62607015e-34, c=299792458, k=1.380649e-23;
    function draw() {
      const wave=S.domain==="wavelength", {k:ctx,W,H}=shape(cv,0.46,0.85);
      // Keep a common vertical scale for the chosen spectral variable.
      const order=wave?5:3, peakX=wave?4.9651142317:2.8214393721;
      const unitPeak=wave?h*c*1e6/(k*peakX):k*peakX/(h*1e12);
      const peakAt=T=>wave?unitPeak/T:unitPeak*T;
      const maxT=6000, maxX=wave?4:800;
      const B=box(0,maxX,0,1.08,46,26,W-62,H-68);
      axes(ctx,B,{xs:[0,maxX/2,maxX],ys:[0,0.5,1],xl:wave?"wavelength (µm)":"frequency (THz)",yl:"relative radiance"});
      const prof=(x,T)=>{
        if(x===0) return 0;
        const u=peakX*(wave?peakAt(T)/x:x/peakAt(T));
        return u>700?0:Math.pow((T/maxT)*(u/peakX),order)*Math.expm1(peakX)/Math.expm1(u);
      };
      for(const [T,color] of [[maxT,C.muted],[S.temp,C.accent]]){
        const pts=Array.from({length:401},(_,i)=>[i*maxX/400,prof(i*maxX/400,T)]);
        path(ctx,B,pts,color,T===S.temp?2.4:1.4);
      }
      const peak=peakAt(S.temp);
      dot(ctx,B.X(peak),B.Y(prof(peak,S.temp)),5,C.accent);
      out.textContent="Temperature "+S.temp+" K · peak "+fmt(peak,wave?3:1)+(wave?" µm":" THz")+" · total flux relative to 6000 K: "+fmt((S.temp/maxT)**4,4)+". Grey curve: 6000 K reference.";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-planck",blackbody);
  L.register("thermal-spectrum-lab",blackbody);

  function countingBath(root) {
    const S = {sites:32, mode:"isolated", bias:0};
    const cv=root.querySelector("canvas"), out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    wire(root,S);
    function draw() {
      const N=S.sites, logCount=[0];
      for(let n=1;n<=N;n++) logCount.push(logCount[n-1]+Math.log((N-n+1)/n));
      const finite=S.mode==="isolated";
      // The isolated pair has N excitations among 2N sites; the complementary
      // block contributes another binomial multiplicity C(N,N-n)=C(N,n).
      const weights=logCount.map((v,n)=>finite?2*v:v+n*(S.mode==="open"?S.bias:0));
      const largest=Math.max(...weights), shifted=weights.map(v=>Math.exp(v-largest));
      const total=shifted.reduce((a,b)=>a+b,0), p=shifted.map(v=>v/total);
      const mean=p.reduce((s,v,n)=>s+n*v,0);
      const sd=Math.sqrt(p.reduce((s,v,n)=>s+v*(n-mean)**2,0));
      const peak=Math.max(...p), {k,W,H}=shape(cv,0.45,0.85);
      const B=L.box(-0.025,1.025,0,1.2*peak,48,30,W-68,H-74);
      axes(k,B,{xs:[0,0.5,1],ys:[0,peak/2,peak],fy:v=>fmt(v,2),xl:"fraction of sites",yl:"probability"});
      k.fillStyle=C.data;
      p.forEach((v,n)=>{
        const width=Math.max(1,B.width/(N+1)*0.8);
        k.fillRect(B.X(n/N)-width/2,B.Y(v),width,B.Y(0)-B.Y(v));
      });
      out.textContent=(finite?"Finite isolated pair":S.mode==="open"?"Particle reservoir":"Canonical, equal site weights")+
        " · mean count "+fmt(mean,2)+" · standard deviation "+fmt(sd,3)+" · relative width "+fmt(sd/mean,3)+
        (S.mode==="open"?" · bias is chemical potential in thermal units.":" · reservoir bias applies only in the particle-exchange view.");
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-ensembles",countingBath);
  L.register("thermal-bath-lab",countingBath);

  function mixingCount(root) {
    const S={n:32,t:0};
    const cv=root.querySelector("canvas"), out=root.querySelector("[data-role=readout]");
    let prob=[], equilibrium=[], logW=[];
    function update(){
      const n=S.n;
      logW=[0];
      for(let j=1;j<=n;j++) logW.push(logW[j-1]+Math.log((n-j+1)/j));
      equilibrium=logW.map(x=>Math.exp(x-n*Math.log(2)));
      prob=new Array(n+1).fill(0);prob[0]=1;
      for(let t=0;t<S.t;t++){
        const next=prob.map(x=>x/2);
        for(let j=0;j<=n;j++){
          if(j<n) next[j+1]+=prob[j]*(n-j)/(2*n);
          if(j>0) next[j-1]+=prob[j]*j/(2*n);
        }
        prob=next;
      }
    }
    knobs(root,S,0);
    root.querySelectorAll("input").forEach(el=>el.addEventListener("input",update));
    update();
    function draw(){
      const {k,W,H}=shape(cv,0.45,0.85), max=Math.max(...prob,...equilibrium);
      const B=L.box(-0.025,1.025,0,1.25*max,46,28,W-65,H-70);
      axes(k,B,{xs:[0,0.5,1],ys:[0,max/2,max],fy:v=>fmt(v,2),xl:"fraction on right",yl:"probability"});
      k.fillStyle=C.data;
      prob.forEach((p,j)=>{
        const width=B.width/(S.n+1)*0.7;
        k.fillRect(B.X(j/S.n)-width/2,B.Y(p),width,B.Y(0)-B.Y(p));
      });
      path(k,B,equilibrium.map((p,j)=>[j/S.n,p]),C.accent,2);
      const mean=prob.reduce((s,p,j)=>s+p*j,0);
      const entropy=prob.reduce((s,p,j)=>s+p*logW[j],0);
      out.textContent="Step "+S.t+" · mean right count "+fmt(mean,2)+" · mean Boltzmann entropy / kB "+fmt(entropy,3)+". Orange line joins equilibrium probabilities.";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-mixing",mixingCount);
  L.register("thermal-mixing-lab",mixingCount);

  function engineCycle(root) {
    const S={hot:500,cold:300,leak:0,mode:"engine"};
    const cv=root.querySelector("canvas"), out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    wire(root,S);
    function draw(){
      const engine=S.mode==="engine", work=S.hot-S.cold, leak=S.leak*S.cold;
      const cold=S.cold+(engine?leak:-leak), hot=S.hot+(engine?leak:-leak);
      const {k,W,H}=shape(cv,0.48,0.95);
      const B=L.box(-0.2,1.3,180,750,48,25,W-68,H-68);
      axes(k,B,{xs:[0,1],ys:[200,400,600],xl:"entropy (J/K)",yl:"temperature (K)"});
      // Rectangle area is the work of the reversible core in both directions.
      k.fillStyle=alpha(C.data,0.13);
      k.fillRect(B.X(0),B.Y(S.hot),B.X(1)-B.X(0),B.Y(S.cold)-B.Y(S.hot));
      path(k,B,[[0,S.hot],[1,S.hot],[1,S.cold],[0,S.cold],[0,S.hot]],C.data,2);
      for(const [T,dir] of [[S.hot,engine?1:-1],[S.cold,engine?-1:1]]){
        const x=B.X(0.5), y=B.Y(T);
        k.strokeStyle=C.accent;k.lineWidth=2;k.beginPath();
        k.moveTo(x-dir*6,y-5);k.lineTo(x,y);k.lineTo(x-dir*6,y+5);k.stroke();
      }
      const ratio=engine?work/hot:cold/work;
      out.textContent="Core rectangle: "+work+" J of work "+(engine?"out":"in")+
        " · heat leak "+fmt(leak,1)+" J · net hot transfer "+fmt(hot,1)+" J"+
        " · net cold transfer "+fmt(cold,1)+" J · "+(engine?"efficiency ":"refrigerator COP ")+fmt(ratio,3)+
        " · entropy produced "+fmt(leak*(1/S.cold-1/S.hot),3)+" J/K per cycle";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-carnot",engineCycle);
  L.register("thermal-cycle-lab",engineCycle);

  function gasModes(root) {
    const S={logT:2, species:"diatomic"};
    const cv=root.querySelector("canvas"), out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    wire(root,S);
    function modes(T) {
      let Z=0,sumE=0,sumE2=0;
      for(let j=0;j<300;j++){
        const E=2*j*(j+1), weight=(2*j+1)*Math.exp(-E/T);
        Z+=weight;sumE+=weight*E;sumE2+=weight*E*E;
        if(j>1 && E/T>48) break;
      }
      const x=3000/T;
      return [(sumE2/Z-(sumE/Z)**2)/(T*T),x*x*Math.exp(-x)/Math.expm1(-x)**2];
    }
    // Model curves depend on temperature only; build them once for the log axis.
    const points=Array.from({length:201},(_,i)=>{
      const logT=-1+5*i/200, [rot,vib]=modes(10**logT);
      return [logT,1.5+rot+vib];
    });
    function draw(){
      const diatomic=S.species==="diatomic", T=10**S.logT;
      const [rot,vib]=diatomic?modes(T):[0,0];
      const {k,W,H}=shape(cv,0.45,0.85), B=L.box(-1,4,0,4.25,44,25,W-62,H-68);
      axes(k,B,{xs:[-1,0,1,2,3,4],ys:[0,1,2,3,4],xl:"log₁₀(T / K)",yl:"Cᵥ / (N kB)"});
      path(k,B,[[-1,1.5],[4,1.5]],C.muted,1.5,[4,3]);
      if(diatomic) path(k,B,points,C.data,2);
      dot(k,B.X(S.logT),B.Y(1.5+rot+vib),5,C.accent);
      out.textContent="Temperature "+fmt(T,2)+" K · Cᵥ / (N kB): translation 1.5, rotation "+
        fmt(rot,3)+", vibration "+fmt(vib,3)+", total "+fmt(1.5+rot+vib,3)+
        ". Ideal dilute gas model; the dashed line is the translational contribution.";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-gas-modes",gasModes);
  L.register("thermal-gas-lab",gasModes);

  function informationEngine(root) {
    const S={left:0.5,error:0.1};
    const cv=root.querySelector("canvas"),out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    const entropy=p=>p<=0 || p>=1?0:-p*Math.log(p)-(1-p)*Math.log1p(-p);
    function values(p,e){
      const record=p*(1-e)+(1-p)*e;
      return [entropy(record)-entropy(e),entropy(record),record];
    }
    function draw(){
      const {k,W,H}=shape(cv,0.46,0.85);
      const B=L.box(0,0.5,0,0.84,42,28,W-62,H-68);
      axes(k,B,{xs:[0,0.25,0.5],ys:[0,0.35,0.7],xl:"readout error",yl:"energy / (kB T)"});
      const gain=[],cost=[];
      for(let i=0;i<=100;i++){
        const e=i/200,[work,reset]=values(S.left,e);
        gain.push([e,work]);cost.push([e,reset]);
      }
      path(k,B,cost,C.muted,1.5,[5,3]);path(k,B,gain,C.data,2.3);
      const [work,reset,record]=values(S.left,S.error);
      dot(k,B.X(S.error),B.Y(work),5,C.accent);
      out.textContent="Feedback work / (kB T) "+fmt(work,4)+" · independent reset bound "+fmt(reset,4)+
        " (dashed) · record reports left with probability "+fmt(record,3)+". Work is averaged over both sides and both reports.";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-feedback",informationEngine);
  L.register("thermal-demon-lab",informationEngine);

  function isingPatch(root) {
    const S={temp:2.3,method:"metro",sweeps:30,seed:1};
    const cv=root.querySelector("canvas"),out=root.querySelector("[data-role=readout]");
    const side=20;
    let spins, energy, mag;
    function sample(){
      const random=rng(S.seed), n=side*side;
      spins=Array.from({length:n},()=>random()<0.5?-1:1);
      const at=(x,y)=>spins[((y+side)%side)*side+((x+side)%side)];
      for(let attempt=0;attempt<S.sweeps*n;attempt++){
        const i=Math.floor(random()*n),y=Math.floor(i/side),x=i%side;
        const neighbours=at(x-1,y)+at(x+1,y)+at(x,y-1)+at(x,y+1);
        if(S.method==="gibbs"){
          spins[i]=random()<1/(1+Math.exp(-2*neighbours/S.temp))?1:-1;
        } else {
          const delta=2*spins[i]*neighbours;
          if(delta<=0 || random()<Math.exp(-delta/S.temp)) spins[i]*=-1;
        }
      }
      energy=0;
      mag=spins.reduce((a,b)=>a+b,0)/n;
      for(let y=0;y<side;y++) for(let x=0;x<side;x++) energy-=at(x,y)*(at(x+1,y)+at(x,y+1))/n;
    }
    knobs(root,S,1);
    root.querySelectorAll("input").forEach(el=>el.addEventListener("input",sample));
    wire(root,S,{},sample);
    sample();
    function draw(){
      const {k,W,H}=shape(cv,0.5,0.95), size=Math.min(W-40,H-30), cell=size/side;
      spins.forEach((s,i)=>{
        k.fillStyle=s>0?C.data:C.panel;
        k.fillRect((W-size)/2+(i%side)*cell,(H-size)/2+Math.floor(i/side)*cell,cell+0.3,cell+0.3);
      });
      out.textContent="20 × 20 torus · "+S.sweeps+" sweeps from seeded random spins · magnetisation per spin "+
        fmt(mag,3)+" · energy per spin / J "+fmt(energy,3)+". Blue is +1. This is one finite trajectory.";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-ising",isingPatch);
  L.register("thermal-spin-lab",isingPatch);

  function collisions(root){
    const S={horizontal:0.9,time:0};
    const cv=root.querySelector("canvas"),out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    function state(t){
      const a=0.25+(S.horizontal/2-0.25)*Math.exp(-t),b=0.5-a;
      return {a,b,H:2*(a*Math.log(a)+b*Math.log(b))};
    }
    function draw(){
      const {k,W,H}=shape(cv,0.45,0.85), B=L.box(0,5,-1.46,-0.68,46,26,W-66,H-70);
      axes(k,B,{xs:[0,2.5,5],ys:[-1.4,-1.1,-0.8],xl:"collision time",yl:"H = Σ f log f"});
      const pts=Array.from({length:101},(_,j)=>[j/20,state(j/20).H]);
      path(k,B,pts,C.data,2.2);
      const cur=state(S.time);
      dot(k,B.X(S.time),B.Y(cur.H),5,C.accent);
      out.textContent="East and west fractions "+fmt(cur.a,3)+" each · north and south "+fmt(cur.b,3)+
        " each · net E+W → N+S rate "+fmt(cur.a*cur.a-cur.b*cur.b,4)+" · H "+fmt(cur.H,4);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-collision",collisions);
  L.register("thermal-collision-lab",collisions);

  function thermalContact(root){
    const S={ratio:2,time:1};
    const cv=root.querySelector("canvas"),out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);
    function draw(){
      const hot=400,cold=280,Ch=100*S.ratio,Cc=100,Tf=(Ch*hot+Cc*cold)/(Ch+Cc);
      const pair=t=>[Tf+Cc/(Ch+Cc)*(hot-cold)*Math.exp(-t),Tf-Ch/(Ch+Cc)*(hot-cold)*Math.exp(-t)];
      const {k,W,H}=shape(cv,0.45,0.85),B=L.box(0,5,260,440,46,24,W-66,H-66);
      axes(k,B,{xs:[0,2.5,5],ys:[280,340,400],xl:"time / τ",yl:"temperature (K)"});
      const warm=[],cool=[];
      for(let n=0;n<=100;n++){
        const t=n/20,[a,b]=pair(t); warm.push([t,a]);cool.push([t,b]);
      }
      path(k,B,warm,C.accent,2);path(k,B,cool,C.data,2);
      const [a,b]=pair(S.time);
      dot(k,B.X(S.time),B.Y(a),4.5,C.accent);dot(k,B.X(S.time),B.Y(b),4.5,C.data);
      out.textContent="Hot block "+fmt(a,2)+" K · cold block "+fmt(b,2)+" K · common final temperature "+
        fmt(Tf,2)+" K · entropy gain "+fmt(Ch*Math.log(a/hot)+Cc*Math.log(b/cold),3)+" J/K";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-contact",thermalContact);
  L.register("thermal-contact-lab",thermalContact);

  function meanField(root){
    const S={temp:0.7,field:0,view:"energy"};
    const cv=root.querySelector("canvas"),out=root.querySelector("[data-role=readout]");
    knobs(root,S,2);wire(root,S);
    const xlog=x=>x>0?x*Math.log(x):0;
    function draw(){
      const energy=m=>-m*m/2-S.field*m+S.temp*(xlog((1+m)/2)+xlog((1-m)/2));
      const points=Array.from({length:501},(_,i)=>{const m=-1+i/250;return [m,energy(m)];});
      let best=points[0];
      for(const p of points) if(p[1]<best[1]-1e-12) best=p;
      const energyView=S.view==="energy";
      const {k,W,H}=shape(cv,0.45,0.85);
      const lo=energyView?best[1]-0.05:-1.2,hi=energyView?Math.max(...points.map(p=>p[1]))+0.15:1.25;
      const B=L.box(-1,1,lo,hi,48,25,W-68,H-68);
      axes(k,B,{xs:[-1,0,1],ys:energyView?[best[1],hi-0.1]:[-1,0,1],fy:v=>fmt(v,2),xl:"magnetisation m",yl:energyView?"trial free energy":"updated m"});
      if(energyView){
        path(k,B,points,C.data,2);dot(k,B.X(best[0]),B.Y(best[1]),5,C.accent);
      }else{
        path(k,B,[[-1,-1],[1,1]],C.muted,1.4,[4,3]);
        path(k,B,points.map(([m])=>[m,Math.tanh((m+S.field)/S.temp)]),C.data,2);
      }
      const symmetric=S.field===0 && S.temp<1;
      out.textContent="kB T / (zJ) "+fmt(S.temp,2)+" · h / (zJ) "+fmt(S.field,2)+" · "+
        (symmetric?"two equal minima at m ≈ ±"+fmt(Math.abs(best[0]),3):"minimum near m = "+fmt(best[0],3))+
        " · trial free energy per spin / (zJ) "+fmt(best[1],4);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-meanfield",meanField);
  L.register("thermal-meanfield-lab",meanField);


  function trapQuench(root) {
    const state = {shift: 2, offset: 0.5};
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    knobs(root, state, 2);
    function draw() {
      const {k, W, H} = shape(canvas, 0.44, 0.84);
      const {shift, offset} = state;
      const dissipation = shift * shift / 2;
      const extent = dissipation + 3 * shift;
      const peak = 1 / (Math.sqrt(2 * Math.PI) * shift);
      const left = offset - extent, right = offset + extent;
      const plot = L.box(left, right, 0, 1.25 * peak, 54, 26, W-74, H-72);
      axes(k, plot, {xs:[offset-dissipation, offset, offset+dissipation].filter((x,i)=>W>600 || i===1),
        ys:[0, peak], fx:x=>fmt(x,1), fy:y=>fmt(y,2), xl:"work / kB T", yl:"density"});
      function gaussian(mean) {
        return Array.from({length:241}, (_,i)=>{
          const x = left + (right-left)*i/240;
          return [x, peak*Math.exp(-0.5*((x-mean)/shift)**2)];
        });
      }
      path(k,plot,gaussian(offset+dissipation),C.data,2.4);
      path(k,plot,gaussian(offset-dissipation),C.accent,2.4,[5,3]);
      dot(k,plot.X(offset),plot.Y(peak*Math.exp(-shift*shift/8)),4,C.ink);
      readout.textContent = "Solid: forward work · dashed: reflected reverse work · crossing ΔF / kB T = "+
        fmt(offset,2)+" · mean dissipated work / kB T = "+fmt(dissipation,2);
    }
    return {el:root, tick:draw};
  }
  L.register("thermal-work-quench",trapQuench);
  L.register("thermal-work-quench-lab",trapQuench);


  function landauBranches(root) {
    const state = {r:0.1875, quartic:"negative"};
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    knobs(root,state,4);
    wire(root,state);
    function draw() {
      const {k,W,H} = shape(canvas,0.44,0.84);
      const b = state.quartic === "negative" ? -1 : 1;
      const f = m => state.r*m*m/2 + b*m**4/4 + m**6/6;
      const extrema = [0];
      const disc = b*b-4*state.r;
      if (disc >= 0) {
        for (const y of new Set([(-b+Math.sqrt(disc))/2,(-b-Math.sqrt(disc))/2])) {
          if (y>0) extrema.push(-Math.sqrt(y),Math.sqrt(y));
        }
      }
      extrema.sort((a,c)=>a-c);
      const best = Math.min(...extrema.map(f));
      const winners = extrema.filter(m=>Math.abs(f(m)-best)<1e-10);
      const span = Math.max(0.65, ...extrema.map(m=>Math.abs(m)+0.18));
      const height = Math.max(0.012,f(span),...extrema.map(f))-best;
      const plot = L.box(-span,span,best-0.12*height,best+1.22*height,60,26,W-82,H-72);
      axes(k,plot,{xs:[-span/1.2,0,span/1.2],ys:[best,best+height],fx:v=>fmt(v,2),fy:v=>fmt(v,3),xl:"order parameter m",yl:"free energy"});
      path(k,plot,Array.from({length:301},(_,i)=>{const m=span*(i/150-1);return [m,f(m)];}),C.data,2.4);
      for (const m of winners) dot(k,plot.X(m),plot.Y(f(m)),5,C.accent);
      readout.textContent = "r = "+fmt(state.r,4)+" · b = "+b+" · equilibrium m = "+winners.map(v=>fmt(v,3)).join(", ")+" · dots mark equal lowest energies";
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-landau",landauBranches);
  L.register("thermal-landau-lab",landauBranches);


  function quantumShells(root) {
    const state = {temp:1.5, statistics:"bose"};
    const cv = root.querySelector("canvas");
    const out = root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    wire(root,state);
    const levels = Array.from({length:37},(_,n)=>n);
    let previousKey, counts, mu;
    function draw() {
      const key = state.temp + "/" + state.statistics;
      if (key !== previousKey) {
        const bose = state.statistics==="bose";
        function populations(mu) {
          return levels.map(n=>{
            const x = (n-mu)/state.temp;
            const degeneracy = (n+1)*(n+2)/2;
            return degeneracy/(bose ? Math.expm1(x) : Math.exp(x)+1);
          });
        }
        let lo = -100, hi = bose ? -1e-12 : 36;
        for (let i=0;i<64;i++) {
          const mid = (lo+hi)/2;
          if (populations(mid).reduce((a,b)=>a+b,0)<50) lo=mid;
          else hi=mid;
        }
        mu = (lo+hi)/2;
        counts = populations(mu);
        previousKey = key;
      }
      const {k,W,H} = shape(cv,0.44,0.84);
      const peak = Math.max(...counts);
      const B = L.box(-0.8,36.8,0,1.18*peak,50,25,W-70,H-70);
      axes(k,B,{xs:[0,12,24,36],ys:[0,peak],fy:v=>fmt(v,1),xl:"energy shell n",yl:"particles per shell"});
      bars(k,B,levels,counts,0.88,C.data);
      out.textContent = "Mean total 50 · temperature "+fmt(state.temp,2)+" · chemical potential "+fmt(mu,3)+
        " · ground population "+fmt(counts[0],2)+" · most populated shell "+counts.indexOf(peak);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-quantum-shells",quantumShells);
  L.register("thermal-quantum-shells-lab",quantumShells);


  function isingDecimation(root) {
    const state = {coupling:1, step:1};
    const canvas = root.querySelector("canvas");
    const out = root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    function draw() {
      const {k,W,H} = shape(canvas,0.44,0.83);
      const spacing = 2**state.step;
      const t = Math.tanh(state.coupling);
      const corr = x=>Math.exp(x*Math.log(t));
      const B = L.box(0,32,0,1.16,48,26,W-70,H-70);
      axes(k,B,{xs:[0,8,16,24,32],ys:[0,0.5,1],xl:"distance in original sites",yl:"spin correlation"});
      path(k,B,Array.from({length:129},(_,i)=>[i/4,corr(i/4)]),C.data,2);
      for(let x=0;x<=32;x+=spacing) dot(k,B.X(x),B.Y(corr(x)),4.5,C.accent);
      const effective = Math.atanh(corr(spacing));
      out.textContent = "Spacing "+spacing+" · effective K "+fmt(effective,5)+
        " · ξ in original sites "+fmt(-1/Math.log(t),3)+" · ξ in retained sites "+fmt(-1/(spacing*Math.log(t)),3);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-decimation",isingDecimation);
  L.register("thermal-decimation-lab",isingDecimation);


  function frustratedLoop(root) {
    const state = {temp:1, flux:"negative"};
    const canvas = root.querySelector("canvas");
    const out = root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    wire(root,state);
    function draw() {
      const third = state.flux === "negative" ? -1 : 1;
      const counts = [0,0,0,0], levels = [-3,-1,1,3];
      for (const a of [-1,1]) for (const b of [-1,1]) for (const c of [-1,1]) {
        const energy = -a*b-b*c-third*c*a;
        counts[(energy+3)/2]++;
      }
      const weights = levels.map((e,i)=>counts[i]*Math.exp(-e/state.temp));
      const z = weights.reduce((a,b)=>a+b,0);
      const probs = weights.map(w=>w/z);
      const {k,W,H} = shape(canvas,0.44,0.83);
      const B = L.box(-4.3,4.3,0,1.39,46,26,W-66,H-72);
      axes(k,B,{xs:levels,ys:[0,0.5,1],xl:"energy / J",yl:"probability"});
      bars(k,B,levels,probs,0.72,C.data);
      for(let i=0;i<levels.length;i++){
        if(counts[i]) label(k,counts[i]+" states",B.X(levels[i]),B.Y(probs[i])-9,{align:"center",size:11});
      }
      out.textContent = "Bond product "+(third<0?"−1":"+1")+" · lowest energy "+levels[counts.findIndex(n=>n>0)]+
        " J · mean energy "+fmt(probs.reduce((sum,p,i)=>sum+p*levels[i],0),3)+" J · Z = "+fmt(z,3);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-frustrated-loop",frustratedLoop);
  L.register("thermal-frustrated-loop-lab",frustratedLoop);


  function capacityCrossover(root) {
    const state = {dim:"32", load:2};
    const cv = root.querySelector("canvas");
    const out = root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    wire(root,state);
    let cachedDim, probabilities;
    function draw() {
      const dim = Number(state.dim);
      if (dim!==cachedDim) {
        // At p=1 the binomial has zero trials. Grow its distribution one trial at a time.
        let masses = [1];
        probabilities = [1];
        for(let p=1;p<=4*dim;p++) {
          probabilities.push(Math.min(1,masses.slice(0,dim).reduce((a,b)=>a+b,0)));
          masses = Array.from({length:p+1},(_,j)=>((masses[j]||0)+(masses[j-1]||0))/2);
        }
        cachedDim = dim;
      }
      const {k,W,H} = shape(cv,0.45,0.84);
      const B = L.box(0,4,0,1.15,48,24,W-70,H-72);
      axes(k,B,{xs:[0,1,2,3,4],ys:[0,0.5,1],xl:"patterns / dimension",yl:"separation probability"});
      path(k,B,probabilities.slice(1).map((v,i)=>[(i+1)/dim,v]),C.data,2.4);
      const p = Math.max(1,Math.round(state.load*dim));
      dot(k,B.X(p/dim),B.Y(probabilities[p]),5,C.accent);
      out.textContent = "Dimension "+dim+" · patterns "+p+" · realised load "+fmt(p/dim,3)+
        " · probability of separability "+(probabilities[p]<1e-5 ? probabilities[p].toExponential(2) : fmt(probabilities[p],5));
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-capacity",capacityCrossover);
  L.register("thermal-capacity-lab",capacityCrossover);


  function gibbsPiston(root) {
    const state = {temp:1.5, pressure:1.25};
    const canvas = root.querySelector("canvas");
    const out = root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    function draw() {
      const {k,W,H} = shape(canvas,0.44,0.84);
      const volume = state.temp/state.pressure;
      const lo = Math.max(0.05,volume/4), hi = volume*2.2;
      // Subtract the equilibrium value so the physically relevant work penalty is visible.
      const excess = v => state.pressure*(v-volume)-state.temp*Math.log(v/volume);
      const height = Math.max(excess(lo),excess(hi));
      const B = L.box(lo,hi,-0.09*height,1.23*height,51,26,W-72,H-72);
      axes(k,B,{xs:[lo,volume,hi],ys:[0,height],fx:v=>fmt(v,2),fy:v=>fmt(v,2),xl:"trial volume",yl:"excess F + pV"});
      path(k,B,Array.from({length:201},(_,i)=>{const v=lo+(hi-lo)*i/200;return [v,excess(v)];}),C.data,2.4);
      dot(k,B.X(volume),B.Y(0),5,C.accent);
      out.textContent = "Equilibrium V = "+fmt(volume,3)+" · internal p = "+fmt(state.temp/volume,2)+
        " · curvature T/V² = "+fmt(state.temp/volume**2,3)+" · isothermal compressibility = "+fmt(1/state.pressure,3);
    }
    return {el:root,tick:draw};
  }
  L.register("thermal-gibbs-piston",gibbsPiston);
  L.register("thermal-gibbs-piston-lab",gibbsPiston);
})();
