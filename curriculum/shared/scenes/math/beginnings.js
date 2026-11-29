// Scenes for the opening probability chapters: meanings of probability (mnplay), the history of chance (hsplay)
// and intuition puzzles (inplay).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const bars = (k, B, xs, ys, w, col) => xs.forEach((x, i) => { k.fillStyle = col(i); k.fillRect(B.X(x - w / 2), B.Y(ys[i]), B.X(x + w / 2) - B.X(x - w / 2), B.Y(0) - B.Y(ys[i])); });
  const lfact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
  const binom = (n, k, p) => (k < 0 || k > n ? 0 : Math.exp(lfact(n) - lfact(k) - lfact(n - k) + (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0)));
  const register = (name, init, draw) => L.register(name, root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = init; const st = { seed: 5 };
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { st.seed++; } });
    return { el: root, tick() { draw(panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 }), S, st, out, ou); } };
  });
  const pow10 = v => (v === 0 ? "1" : v === 1 ? "10" : `10^${v}`);

  // ---------- meanings of probability ----------
  register("mnplay", { mode: "freq", u: 0.6 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "freq") {
      const N = Math.round(10 ** (1 + 3 * S.u)); if (ou) ou.textContent = `${N.toLocaleString()} flips`;
      const R = 6, runs = [], errs = [];
      for (let r = 0; r < R; r++) {
        const g = rng(st.seed * 131 + r * 17); let h = 0; const pts = [];
        for (let n = 1; n <= N; n++) { h += g() < 0.5 ? 1 : 0; if (n < 50 || n % Math.max(1, Math.round(N / 400)) === 0 || n === N) pts.push([Math.log10(n), h / n]); }
        runs.push(pts); errs.push(Math.abs(h / N - 0.5));
      }
      const lx = Math.log10(N), A = boxIn(a, 0, lx, 0, 1, 40, 18, 12, 38);
      const xt = []; for (let v = 0; v <= Math.floor(lx); v++) xt.push(v);
      axes(k, A, { xs: xt, ys: [0, 0.5, 1], fx: pow10, fy: v => fmt(v, 1), xl: "flips n (log scale)", grid: true });
      curve(k, A, x => 0.5 + 1 / Math.sqrt(10 ** x), 0, lx, C.ink, 1.3, { dash: [5, 4] });
      curve(k, A, x => 0.5 - 1 / Math.sqrt(10 ** x), 0, lx, C.ink, 1.3, { dash: [5, 4] });
      runs.forEach((pts, r) => path(k, A, pts, r ? alpha(C.data, 0.6) : C.accent, r ? 1.4 : 2.2));
      label(k, "running fraction of heads · ±1/√n dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      // Right: typical error against n, many runs, with the 1/(2√n) law.
      const B = boxIn(b, 1, 4, -3, 0, 40, 18, 12, 38);
      axes(k, B, { xs: [1, 2, 3, 4], ys: [-3, -2, -1, 0], fx: pow10, fy: v => (v ? `10^${v}` : "1"), xl: "flips n", grid: true });
      curve(k, B, x => Math.log10(0.5 / Math.sqrt(10 ** x)), 1, 4, C.accent, 2);
      const g2 = rng(st.seed * 7 + 3);
      for (let j = 0; j <= 30; j++) { const x = 1 + 3 * j / 30, n = Math.round(10 ** x); let h = 0; for (let i = 0; i < n; i++) h += g2() < 0.5; const e = Math.max(1e-3, Math.abs(h / n - 0.5)); L.dot(k, B.X(x), B.Y(Math.log10(e)), 3, alpha(C.data, 0.8), C.panel, 1); }
      label(k, "|fₙ − ½| for one run · 1/(2√n)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Six runs of ${N.toLocaleString()} fair flips. The fractions wander early and settle near ½, but never stop wiggling: after ${N.toLocaleString()} flips the runs end between ${fmt(0.5 - Math.max(...errs), 3)} and ${fmt(0.5 + Math.max(...errs), 3)}. `
        + `The typical error is about 1/(2√n) = <b>${fmt(0.5 / Math.sqrt(N), 4)}</b>: one more decimal place costs 100 times more flips.`;
    } else if (S.mode === "swamp") {
      const lx = 2 + 4 * S.u, M = Math.round(10 ** lx); if (ou) ou.textContent = `${M.toLocaleString()} more flips`;
      // 100 flips gave 60 heads; continue fair. Show expected excess (flat at 10) and fraction (falls to 1/2).
      const A = boxIn(a, 2, 6, 0, 30, 40, 18, 12, 38);
      axes(k, A, { xs: [2, 3, 4, 5, 6], ys: [0, 10, 20, 30], fx: pow10, fy: v => fmt(v, 0), xl: "flips after the first 100", grid: true });
      const g = rng(st.seed * 53), pts = []; let ex = 10, done = 0;
      for (let j = 0; j <= 200; j++) { const target = Math.round(10 ** (2 + 4 * j / 200)); for (; done < target; done++) ex += g() < 0.5 ? 0.5 : -0.5; pts.push([2 + 4 * j / 200, ex]); }
      curve(k, A, () => 10, 2, 6, C.accent, 2.2);
      path(k, A, pts.map(([x, y]) => [x, Math.max(0, Math.min(30, y))]), alpha(C.data, 0.8), 1.6);
      L.dot(k, A.X(lx), A.Y(10), 6, C.accent, C.panel, 2);
      label(k, "excess heads: expected (orange), one run", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const B = boxIn(b, 2, 6, 0.5, 0.6, 46, 18, 12, 38);
      axes(k, B, { xs: [2, 3, 4, 5, 6], ys: [0.5, 0.55, 0.6], fx: pow10, fy: v => fmt(v, 2), xl: "flips after the first 100", grid: true });
      curve(k, B, x => 0.5 + 10 / (100 + 10 ** x), 2, 6, C.accent, 2.2);
      L.dot(k, B.X(lx), B.Y(0.5 + 10 / (100 + M)), 6, C.accent, C.panel, 2);
      label(k, "expected fraction of heads", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `The first 100 flips gave 60 heads, 10 more than expected. The coin has no memory, so after ${M.toLocaleString()} more fair flips the expected excess is <b>still 10</b>. `
        + `Yet the expected fraction is ${fmt(0.5 + 10 / (100 + M), 5)}: the past is not cancelled, it is swamped. That is the law of large numbers, and why "black is due" is wrong.`;
    } else {
      const q = Math.round(100 * (0.1 + 0.8 * S.u)) / 100, pr = 0.6, s = pr + q; if (ou) ou.textContent = `P(no rain) = ${fmt(q, 2)}`;
      // Left: the two prices against the coherent line.
      const A = boxIn(a, -0.5, 2.5, 0, 1.6, 40, 18, 12, 38);
      axes(k, A, { xs: [], ys: [0, 0.5, 1, 1.5], fy: v => fmt(v, 1), grid: true });
      bars(k, A, [0, 1, 2], [pr, q, s], 0.6, i => (i === 2 ? (Math.abs(s - 1) < 0.005 ? C.data : C.accent) : alpha(C.data, 0.7)));
      curve(k, A, () => 1, -0.5, 2.5, C.ink, 1.4, { dash: [5, 4] });
      ["rain", "no rain", "total"].forEach((t, i) => label(k, t, A.X(i), A.Y(0) + 14, { align: "center", size: 10, color: C.muted }));
      label(k, "your prices for £1 tickets · coherent = 1", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      // Right: your net result in each world, when a bookie trades both tickets with you at your prices.
      const sell = s > 1, net = sell ? 1 - s : s - 1, B = boxIn(b, -0.5, 1.5, -0.5, 0.5, 46, 18, 12, 38);
      axes(k, B, { xs: [], ys: [-0.5, 0, 0.5], fy: v => fmt(v, 2), grid: true });
      bars(k, B, [0, 1], [net, net], 0.5, () => (Math.abs(net) < 0.005 ? C.data : C.accent));
      ["it rains", "it stays dry"].forEach((t, i) => label(k, t, B.X(i), B.Y(-0.5) + 14, { align: "center", size: 10, color: C.muted }));
      label(k, "your net gain in each world", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = Math.abs(s - 1) < 0.005
        ? `Your prices add to 1: no combination of bets at these prices loses for sure. Coherence forces exactly the frequency rules, so the Bayesian and the frequentist end up with the same arithmetic.`
        : `Your prices add to ${fmt(s, 2)}. A bookie ${sell ? "sells you both tickets" : "buys both tickets from you"} for £${fmt(s, 2)}; exactly one pays £1. You lose <b>£${fmt(Math.abs(s - 1), 2)}</b> whatever the weather: a Dutch book. Set the price to 0.40 to escape.`;
    }
  });

  // ---------- history: the problem of points and Galileo's dice ----------
  register("hsplay", { mode: "points", u: 0.5 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "points") {
      const p = Math.round(100 * (0.2 + 0.6 * S.u)) / 100, T = 5; if (ou) ou.textContent = `p = ${fmt(p, 2)}`;
      // v[a][b]: A's chance to win from a–b in a first-to-T game, by Pascal's backward recursion.
      const v = Array.from({ length: T + 1 }, () => new Array(T + 1).fill(0));
      for (let x = T; x >= 0; x--) for (let y = T; y >= 0; y--) v[x][y] = x === T && y < T ? 1 : y === T ? 0 : p * v[x + 1][y] + (1 - p) * v[x][y + 1];
      const g = rng(st.seed * 41); let sa = Math.floor(g() * T), sb = Math.floor(g() * T);
      if (st.seed === 5) { sa = 2; sb = 1; }
      const cs = Math.min((a.w - 50) / T, (a.h - 56) / T), x0 = a.x + 36, y0 = a.y + 24;
      for (let x = 0; x < T; x++) for (let y = 0; y < T; y++) {
        const w = v[x][y], sel = x === sa && y === sb;
        k.fillStyle = alpha(C.accent, 0.12 + 0.75 * w); k.fillRect(x0 + y * cs + 1, y0 + x * cs + 1, cs - 2, cs - 2);
        if (sel) { k.strokeStyle = C.ink; k.lineWidth = 2.5; k.strokeRect(x0 + y * cs + 1, y0 + x * cs + 1, cs - 2, cs - 2); }
        label(k, fmt(w, 2), x0 + (y + 0.5) * cs, y0 + (x + 0.5) * cs + 1, { align: "center", base: "middle", size: 10, color: w > 0.55 ? C.panel : C.ink });
      }
      for (let i = 0; i < T; i++) { label(k, String(i), x0 + (i + 0.5) * cs, y0 + T * cs + 14, { align: "center", size: 10, color: C.muted }); label(k, String(i), x0 - 8, y0 + (i + 0.5) * cs, { align: "right", base: "middle", size: 10, color: C.muted }); }
      label(k, `A's chance · rows A's wins, cols B's`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
      // Right: Fermat's fiction for the selected score: wins of A in m imagined rounds.
      const i = T - sa, j = T - sb, m = i + j - 1, ks = Array.from({ length: m + 1 }, (_, t) => t), ps = ks.map(t => binom(m, t, p));
      const top = Math.max(...ps) * 1.15, B = boxIn(b, -0.5, m + 0.5, 0, top, 44, 18, 12, 38);
      axes(k, B, { xs: ks.filter(t => m < 10 || t % 2 === 0), ys: [0, top / 1.15], fx: t => fmt(t, 0), fy: t => fmt(t, 2), xl: `A's wins in ${m} imagined rounds`, grid: true });
      bars(k, B, ks, ps, 0.6, t => (t >= i ? C.accent : alpha(C.data, 0.7)));
      label(k, `orange: A reaches ${i} first`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
      const fer = ps.slice(i).reduce((s2, x) => s2 + x, 0);
      out.innerHTML = `First to ${T}, score ${sa}–${sb} (Resample picks another). A needs ${i}, B needs ${j}. Pascal works backwards: each cell is p·(below) + (1 − p)·(right). `
        + `Fermat plays all ${m} rounds anyway and counts the strings with at least ${i} A's. Both give <b>${fmt(v[sa][sb], 4)}</b> (Fermat: ${fmt(fer, 4)}), so A's fair share of a 64-coin pot is ${fmt(64 * v[sa][sb], 1)} coins.`;
    } else {
      const N = Math.round(10 ** (2 + 4 * S.u)); if (ou) ou.textContent = `${N.toLocaleString()} throws`;
      const cnt = new Array(19).fill(0); for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) for (let z = 1; z <= 6; z++) cnt[x + y + z]++;
      const A = boxIn(a, 2.5, 18.5, 0, 0.15, 44, 18, 12, 38);
      axes(k, A, { xs: [3, 6, 9, 10, 14, 18], ys: [0, 0.05, 0.1, 0.15], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "sum of three dice", grid: true });
      const xs = Array.from({ length: 16 }, (_, t) => t + 3);
      bars(k, A, xs, xs.map(s => cnt[s] / 216), 0.7, t => (xs[t] === 9 ? C.data : xs[t] === 10 ? C.accent : alpha(C.muted, 0.4)));
      label(k, "9: 25/216 (blue) · 10: 27/216 (orange)", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      // Right: running estimate of P(10) − P(9) from simulated throws, with ±2 standard errors.
      const g = rng(st.seed * 977), pts = []; let n9 = 0, n10 = 0;
      for (let n = 1; n <= N; n++) { const s = 3 + Math.floor(g() * 6) + Math.floor(g() * 6) + Math.floor(g() * 6); n9 += s === 9; n10 += s === 10; if (n >= 10 && (n % Math.max(1, Math.round(N / 300)) === 0 || n === N)) pts.push([Math.log10(n), (n10 - n9) / n]); }
      const sd = Math.sqrt((25 + 27) / 216 - (2 / 216) ** 2), lx = Math.log10(N);
      const B = boxIn(b, 1, 6, -0.1, 0.1, 50, 18, 12, 38);
      axes(k, B, { xs: [1, 2, 3, 4, 5, 6], ys: [-0.1, 0, 0.1], fx: pow10, fy: v => fmt(v, 2), xl: "throws (log scale)", grid: true });
      curve(k, B, x => 2 / 216 + 2 * sd / Math.sqrt(10 ** x), 1, 6, C.ink, 1.3, { dash: [5, 4] });
      curve(k, B, x => 2 / 216 - 2 * sd / Math.sqrt(10 ** x), 1, 6, C.ink, 1.3, { dash: [5, 4] });
      curve(k, B, () => 2 / 216, 1, 6, C.accent, 1.6);
      path(k, B, pts.map(([x, y]) => [x, Math.max(-0.1, Math.min(0.1, y))]), C.data, 2);
      label(k, "freq(10) − freq(9) · true 2/216", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      const need = Math.ceil((2 * sd / (2 / 216)) ** 2);
      out.innerHTML = `Both 9 and 10 split into six patterns, but the 216 ordered throws favour 10: 27 against 25, a gap of 2/216 ≈ 0.0093. After ${N.toLocaleString()} throws the observed gap is <b>${fmt((n10 - n9) / N, 4)}</b>. `
        + `To see it reliably (two standard errors) takes about ${need.toLocaleString()} throws, which is how many the gamblers of Florence must have watched.`;
    }
  });

  // ---------- intuition: Monty Hall, the medical test, streaks ----------
  register("inplay", { mode: "monty", u: 0.5 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "monty") {
      const N = Math.round(10 ** (1 + 3 * S.u)); if (ou) ou.textContent = `${N.toLocaleString()} games`;
      const g = rng(st.seed * 313), sw = [], rnd = []; let w1 = 0, w2 = 0, n2 = 0;
      for (let t = 1; t <= N; t++) {
        const prize = Math.floor(g() * 3), pick = Math.floor(g() * 3);
        // Knowing host: opens a door that is neither the pick nor the prize.
        const opts = [0, 1, 2].filter(d => d !== pick && d !== prize), opened = opts[Math.floor(g() * opts.length)];
        w1 += 3 - pick - opened === prize;
        // Ignorant host: opens a random other door; games where it reveals the prize are thrown away.
        const o2 = [0, 1, 2].filter(d => d !== pick)[Math.floor(g() * 2)];
        if (o2 !== prize) { n2++; w2 += 3 - pick - o2 === prize; }
        if (t % Math.max(1, Math.round(N / 300)) === 0 || t === N) { sw.push([Math.log10(t), w1 / t]); if (n2) rnd.push([Math.log10(t), w2 / n2]); }
      }
      const lx = Math.max(1, Math.log10(N)), A = boxIn(a, 0, lx, 0, 1, 40, 18, 12, 38);
      const xt = []; for (let v = 0; v <= Math.floor(lx); v++) xt.push(v);
      axes(k, A, { xs: xt, ys: [0, 1 / 3, 0.5, 2 / 3, 1], fx: pow10, fy: v => fmt(v, 2), xl: "games (log scale)", grid: true });
      path(k, A, sw, C.accent, 2.2); path(k, A, rnd, C.data, 2);
      label(k, "switch wins: knowing host orange, lucky blue", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const B = boxIn(b, -0.5, 1.5, 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [], ys: [0, 1 / 3, 0.5, 2 / 3, 1], fy: v => fmt(v, 2), grid: true });
      bars(k, B, [0, 1], [w1 / N, n2 ? w2 / n2 : 0], 0.5, i => (i ? C.data : C.accent));
      ["host knows", "host guessed"].forEach((t, i) => label(k, t, B.X(i), B.Y(0) + 14, { align: "center", size: 10, color: C.muted }));
      label(k, "fraction of wins by switching", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Switching won <b>${fmt(100 * w1 / N, 1)}%</b> of ${N.toLocaleString()} games against a host who knows where the prize is (exact: 2/3). Against a host who opened a door at random and happened to miss the prize, switching won ${fmt(100 * (n2 ? w2 / n2 : 0), 1)}% of the ${n2.toLocaleString()} surviving games (exact: 1/2). `
        + `Same doors, different information: the host's constraint is what helps you.`;
    } else if (S.mode === "test") {
      const prev = Math.round(10 ** (-3 + 2.3 * S.u) * 10000) / 10000, sens = 0.9, fpr = 0.09; if (ou) ou.textContent = `${fmt(100 * prev, 2)}% ill`;
      const ppv = q => (sens * q) / (sens * q + fpr * (1 - q));
      // Left: 1000 people. Sick and positive orange, sick and negative dark, healthy and positive blue.
      const g = rng(st.seed * 17), cols = 40, rows = 25, cw = (a.w - 10) / cols, ch = Math.min(cw, (a.h - 34) / rows);
      const nS = Math.round(1000 * prev), nTP = Math.round(nS * sens), nFP = Math.round((1000 - nS) * fpr);
      const kinds = [...Array(nTP).fill(0), ...Array(nS - nTP).fill(1), ...Array(nFP).fill(2), ...Array(1000 - nS - nFP).fill(3)];
      for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
      kinds.forEach((t, i) => { k.fillStyle = [C.accent, C.ink, alpha(C.data, 0.85), alpha(C.muted, 0.15)][t]; k.fillRect(a.x + 5 + (i % cols) * cw + 1, a.y + 22 + Math.floor(i / cols) * ch + 1, cw - 2, ch - 2); });
      label(k, "1000 people · ill and positive orange · healthy positive blue", a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const B = boxIn(b, -3, -0.7, 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [-3, -2, -1], ys: [0, 0.5, 1], fx: v => `${fmt(100 * 10 ** v, v < -2 ? 1 : 0)}%`, fy: v => fmt(v, 1), xl: "how common the disease is", grid: true });
      curve(k, B, x => ppv(10 ** x), -3, -0.7, C.accent, 2.2, { n: 200 });
      L.dot(k, B.X(Math.log10(prev)), B.Y(ppv(prev)), 6, C.accent, C.panel, 2);
      label(k, "P(ill | positive)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Of 1000 people, about ${nS} are ill and ${nTP} of them test positive; ${nFP} healthy people test positive too. So a positive result means illness with probability <b>${fmt(100 * ppv(prev), 1)}%</b>, not 90%. `
        + `The 9% false-positive rate, applied to the large healthy group, swamps the 90% hit rate applied to the small ill group. This is the base-rate fallacy; Bayes' rule is the cure.`;
    } else {
      const n = Math.round(10 + 190 * S.u); if (ou) ou.textContent = `${n} flips`;
      const noRun = (m, r) => { let s = new Array(r).fill(0); s[0] = 1; for (let t = 0; t < m; t++) { const tot = s.reduce((x, y) => x + y, 0), u = new Array(r).fill(0); u[0] = tot / 2; for (let j = 0; j < r - 1; j++) u[j + 1] += s[j] / 2; s = u; } return s.reduce((x, y) => x + y, 0); };
      const g = rng(st.seed * 271 + n), seq = Array.from({ length: n }, () => (g() < 0.5 ? 1 : 0));
      let best = 0, bs = 0, cur = 0; seq.forEach((v, i) => { cur = v ? cur + 1 : 0; if (cur > best) { best = cur; bs = i - cur + 1; } });
      const cols = 20, cw = (a.w - 10) / cols, ch = Math.min(cw, (a.h - 34) / Math.ceil(n / cols));
      seq.forEach((v, i) => { const inRun = i >= bs && i < bs + best; k.fillStyle = inRun ? C.accent : v ? alpha(C.data, 0.75) : alpha(C.muted, 0.15); k.fillRect(a.x + 5 + (i % cols) * cw + 1, a.y + 22 + Math.floor(i / cols) * ch + 1, cw - 2, ch - 2); });
      label(k, `heads blue · longest run of heads orange (${best})`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const B = boxIn(b, 0, 200, 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [0, 50, 100, 150, 200], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "flips", grid: true });
      [[4, alpha(C.muted, 0.7)], [5, C.data], [6, C.accent]].forEach(([r, col]) => curve(k, B, m => 1 - noRun(Math.round(m), r), 0, 200, col, r === 6 ? 2.4 : 1.6, { n: 100 }));
      L.dot(k, B.X(n), B.Y(1 - noRun(n, 6)), 6, C.accent, C.panel, 2);
      label(k, "P(a run of ≥ r heads): r = 4, 5, 6", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `In ${n} fair flips, a run of six or more heads somewhere has probability <b>${fmt(1 - noRun(n, 6), 3)}</b> (exact, by a recursion on the current run length). With 100 flips it is 0.546. `
        + `The longest run of heads in n flips is typically about log₂ n ≈ ${fmt(Math.log2(n), 1)}. People faking random sequences avoid streaks, which is how their fakes are caught.`;
    }
  });
})();
