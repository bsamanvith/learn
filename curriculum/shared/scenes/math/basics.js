// Scenes for the first probability chapters: counting (ctplay), inclusion–exclusion (ieplay), story proofs (spplay)
// and sample spaces (ssplay).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const lfact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
  const comb = (n, k) => (k < 0 || k > n ? 0 : Math.round(Math.exp(lfact(n) - lfact(k) - lfact(n - k))));
  const lcomb = (n, k) => lfact(n) - lfact(k) - lfact(n - k);
  const pNoMatch = (n, d) => { let p = 1; for (let k = 0; k < n; k++) p *= 1 - k / d; return p; };
  const halfN = d => { let n = 1; while (pNoMatch(n, d) > 0.5) n++; return n; };
  const fmtBig = x => (x < 1e6 ? Math.round(x).toLocaleString() : x.toExponential(2).replace("e+", " × 10^"));
  const bars = (k, B, xs, ys, w, col) => xs.forEach((x, i) => { k.fillStyle = col(i); k.fillRect(B.X(x - w / 2), B.Y(ys[i]), B.X(x + w / 2) - B.X(x - w / 2), B.Y(0) - B.Y(ys[i])); });
  const shuffle = (a, g) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const register = (name, init, draw) => L.register(name, root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = init; const st = { seed: 3 };
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { st.seed++; } });
    return { el: root, tick() { draw(panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.6 }), S, st, out, ou); } };
  });

  // ---------- counting ----------
  register("ctplay", { mode: "birthday", u: 0.28 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "birthday") {
      const n = Math.max(1, Math.round(80 * S.u)); if (ou) ou.textContent = `${n} people`;
      const g = rng(st.seed * 101 + n), days = Array.from({ length: n }, () => Math.floor(g() * 365)), cnt = new Array(365).fill(0); days.forEach(d => cnt[d]++);
      const cols = 19, rows = 20, cw = (a.w - 10) / cols, ch = Math.min(cw, (a.h - 30) / rows);
      for (let d = 0; d < 365; d++) { const x = a.x + 5 + (d % cols) * cw, y = a.y + 22 + Math.floor(d / cols) * ch;
        k.fillStyle = cnt[d] > 1 ? C.accent : cnt[d] ? alpha(C.data, 0.8) : alpha(C.muted, 0.12); k.fillRect(x + 1, y + 1, cw - 2, ch - 2); }
      const shared = cnt.filter(c => c > 1).length;
      label(k, "365 days · blue taken · orange shared", a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const B = boxIn(b, 0, 80, 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [0, 23, 40, 60, 80], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "people n", grid: true });
      curve(k, B, x => 1 - Math.exp(-x * (x - 1) / 730), 0, 80, C.ink, 1.4, { dash: [5, 4] });
      path(k, B, Array.from({ length: 81 }, (_, m) => [m, 1 - pNoMatch(m, 365)]), C.accent, 2.6);
      L.dot(k, B.X(n), B.Y(1 - pNoMatch(n, 365)), 6, C.accent, C.panel, 2);
      label(k, "P(some match) · e^(−pairs/365) dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `${n} people make ${n * (n - 1) / 2} pairs, each a 1-in-365 chance. P(at least one shared birthday) = <b>${fmt(1 - pNoMatch(n, 365), 3)}</b>; it passes ½ at 23 people. `
        + `This room has ${shared ? `<b>${shared}</b> shared day${shared > 1 ? "s" : ""}` : "no shared days"} (Resample for another room).`;
    } else if (S.mode === "sqrt") {
      const ld = 1 + 5 * S.u, d = Math.round(10 ** ld), nh = halfN(d); if (ou) ou.textContent = `d = ${d.toLocaleString()}`;
      const A = boxIn(a, 0, 3 * nh, 0, 1, 40, 18, 12, 38);
      axes(k, A, { xs: [0, nh, 2 * nh, 3 * nh], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "draws n", grid: true });
      curve(k, A, x => 1 - pNoMatch(Math.round(x), d), 0, 3 * nh, C.accent, 2.6, { n: 300 });
      L.dot(k, A.X(nh), A.Y(1 - pNoMatch(nh, d)), 6, C.accent, C.panel, 2);
      label(k, `P(collision) among ${d.toLocaleString()} values`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const B = boxIn(b, 1, 6, 0, 3.5, 40, 18, 12, 38);
      axes(k, B, { xs: [1, 2, 3, 4, 5, 6], ys: [0, 1, 2, 3], fx: v => `10^${v}`, fy: v => `10^${v}`, xl: "possibilities d", grid: true });
      curve(k, B, x => Math.log10(1.1774 * Math.sqrt(10 ** x)), 1, 6, C.ink, 1.6, { dash: [5, 4] });
      path(k, B, Array.from({ length: 26 }, (_, i) => { const x = 1 + i / 5; return [x, Math.log10(halfN(Math.round(10 ** x)))]; }), C.data, 2.4);
      L.dot(k, B.X(ld), B.Y(Math.log10(nh)), 6, C.data, C.panel, 2);
      label(k, "n for 50% · 1.18√d dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `With d = ${d.toLocaleString()} equally likely values, a repeat becomes more likely than not after only <b>${nh}</b> draws, about 1.18√d = ${fmt(1.1774 * Math.sqrt(d), 1)}. `
        + `Collisions arrive at the square root of the number of possibilities: a 128-bit hash collides after about 2⁶⁴ tries.`;
    } else {
      const n = 10, kk = Math.round(10 * S.u); if (ou) ou.textContent = `k = ${kk}`;
      const f = [j => n ** j, j => Math.exp(lfact(n) - lfact(n - j)), j => comb(n, j), j => comb(n + j - 1, j)];
      const names = ["ordered, with repl.", "ordered, without", "unordered, without", "unordered, with repl."], cols = [C.accent, C.data, C.ink, C.muted];
      const vals = f.map(g => g(kk));
      const A = boxIn(a, -0.5, 3.5, 0, 10.5, 40, 18, 12, 38);
      axes(k, A, { xs: [], ys: [0, 5, 10], fy: v => `10^${v}`, grid: true });
      bars(k, A, [0, 1, 2, 3], vals.map(v => Math.log10(Math.max(1, v))), 0.6, i => alpha(cols[i], 0.8));
      vals.forEach((v, i) => label(k, fmtBig(v), A.X(i), A.Y(Math.log10(Math.max(1, v))) - 5, { align: "center", size: 10, color: C.ink }));
      ["nᵏ", "n!/(n−k)!", "C(n, k)", "C(n+k−1, k)"].forEach((t, i) => label(k, t, A.X(i), A.Y(0) + 14, { align: "center", size: 10, color: C.muted }));
      label(k, `choose ${kk} of 10 (log scale)`, A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const B = boxIn(b, 0, 10, 0, 10.5, 40, 18, 12, 38);
      axes(k, B, { xs: [0, 5, 10], ys: [0, 5, 10], fx: v => fmt(v, 0), fy: v => `10^${v}`, xl: "k", grid: true });
      f.forEach((g, i) => path(k, B, Array.from({ length: 11 }, (_, j) => [j, Math.log10(Math.max(1, g(j)))]), cols[i], 2.2));
      label(k, "each rule against k, same colours", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = names.map((nm, i) => `${nm}: <b>${fmtBig(vals[i])}</b>`).join(" · ") + `. Unordered without replacement is ordered without replacement divided by ${kk}! = ${fmtBig(Math.exp(lfact(kk)))}: count in order, then divide out the order.`;
    }
  });

  // ---------- inclusion–exclusion ----------
  register("ieplay", { mode: "hats", u: 0.5 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "hats") {
      const n = Math.max(1, Math.round(1 + 11 * S.u)); if (ou) ou.textContent = `${n} guests`;
      const terms = []; let s = 0; for (let j = 1; j <= n; j++) { s += (j % 2 ? 1 : -1) / Math.exp(lfact(j)); terms.push([j, s]); }
      const A = boxIn(a, 0.5, 12.5, 0, 1.05, 40, 18, 12, 38);
      axes(k, A, { xs: [1, 4, 8, 12], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "terms kept", grid: true });
      curve(k, A, () => 1 - 1 / Math.E, 0.5, 12.5, C.ink, 1.4, { dash: [5, 4] });
      path(k, A, terms, C.accent, 2.4); terms.forEach(([x, y]) => L.dot(k, A.X(x), A.Y(y), 3.5, C.accent));
      label(k, "S₁ − S₂ + ⋯ · 1 − 1/e dashed", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const g = rng(st.seed * 13 + n), N = 4000, hist = new Array(n + 1).fill(0);
      for (let t = 0; t < N; t++) { const p = shuffle(Array.from({ length: n }, (_, i) => i), g); hist[p.filter((v, i) => v === i).length]++; }
      const m = Math.min(n, 6), B = boxIn(b, -0.5, 6.5, 0, 0.55, 40, 18, 12, 38);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5, 6], ys: [0, 0.25, 0.5], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "guests with own hat", grid: true });
      bars(k, B, Array.from({ length: m + 1 }, (_, i) => i), hist.slice(0, m + 1).map(h => h / N), 0.6, () => alpha(C.data, 0.75));
      for (let j = 0; j <= 6; j++) L.dot(k, B.X(j), B.Y(Math.exp(-1 - lfact(j))), 4, C.accent, C.panel, 2);
      label(k, `${N} shuffles · Poisson(1) dots`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Inclusion–exclusion over "guest i gets their own hat": S_k = C(n, k)·(n − k)!/n! = 1/k!. The partial sums zig-zag around the truth (Bonferroni) and P(someone gets their own hat) = <b>${fmt(s, 4)}</b>, so P(nobody) = ${fmt(1 - s, 4)} → 1/e = 0.3679. `
        + `Simulated: nobody in ${fmt(100 * hist[0] / N, 1)}% of ${N} nights.`;
    } else {
      const r = Math.round(6 + 34 * S.u); if (ou) ou.textContent = `${r} rolls`;
      const all = rr => { let p = 0; for (let j = 0; j <= 6; j++) p += (j % 2 ? -1 : 1) * comb(6, j) * ((6 - j) / 6) ** rr; return p; };
      const partial = []; let s = 0; for (let j = 1; j <= 6; j++) { s += (j % 2 ? 1 : -1) * comb(6, j) * ((6 - j) / 6) ** r; partial.push([j, s]); }
      const top = Math.max(1, Math.ceil(partial[0][1] * 2) / 2);
      const A = boxIn(a, 0.5, 6.5, 0, top, 40, 18, 12, 38);
      axes(k, A, { xs: [1, 2, 3, 4, 5, 6], ys: [0, top / 2, top], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "terms kept", grid: true });
      curve(k, A, () => 1 - all(r), 0.5, 6.5, C.ink, 1.4, { dash: [5, 4] });
      path(k, A, partial, C.accent, 2.4); partial.forEach(([x, y]) => L.dot(k, A.X(x), A.Y(y), 3.5, C.accent));
      label(k, "P(some face missing): partial sums", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const B = boxIn(b, 6, 40, 0, 1, 40, 18, 12, 38);
      axes(k, B, { xs: [6, 13, 20, 30, 40], ys: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1), xl: "rolls", grid: true });
      curve(k, B, x => all(Math.round(x)), 6, 40, C.data, 2.4, { n: 34 });
      L.dot(k, B.X(r), B.Y(all(r)), 6, C.data, C.panel, 2);
      label(k, "P(all six faces seen)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `In ${r} rolls, P(every face shows) = Σ (−1)ʲ C(6, j)(1 − j/6)^${r} = <b>${fmt(all(r), 4)}</b>. With few rolls the first terms overshoot badly (the union bound exceeds 1); with many, S₁ alone is nearly exact. `
        + `It takes 13 rolls for all six faces to be more likely than not.`;
    }
  });

  // ---------- story proofs ----------
  register("spplay", { mode: "paths", u: 0.5 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "paths") {
      const A_ = Math.max(1, Math.round(2 + 8 * S.u)), Bh = 6, n = A_ + Bh, kd = Math.floor(n / 2); if (ou) ou.textContent = `${A_} × ${Bh} grid`;
      const cs = Math.min((a.w - 50) / A_, (a.h - 50) / Bh), x0 = a.x + 30, y0 = a.y + 30 + Bh * cs;
      k.strokeStyle = alpha(C.muted, 0.4); k.lineWidth = 1;
      for (let i = 0; i <= A_; i++) { k.beginPath(); k.moveTo(x0 + i * cs, y0); k.lineTo(x0 + i * cs, y0 - Bh * cs); k.stroke(); }
      for (let j = 0; j <= Bh; j++) { k.beginPath(); k.moveTo(x0, y0 - j * cs); k.lineTo(x0 + A_ * cs, y0 - j * cs); k.stroke(); }
      const g = rng(st.seed * 7 + A_), steps = shuffle([...Array(A_).fill(1), ...Array(Bh).fill(0)], g);
      let x = 0, y = 0, cross = null; k.strokeStyle = C.accent; k.lineWidth = 3; k.beginPath(); k.moveTo(x0, y0);
      steps.forEach(s => { s ? x++ : y++; k.lineTo(x0 + x * cs, y0 - y * cs); if (x + y === kd) cross = x; }); k.stroke();
      for (let i = 0; i <= A_; i++) { const j = kd - i; if (j < 0 || j > Bh) continue; L.dot(k, x0 + i * cs, y0 - j * cs, i === cross ? 6 : 4, i === cross ? C.accent : C.data, C.panel, 2); }
      label(k, `a random route · diagonal x + y = ${kd}`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const xs = [], ys = []; for (let i = 0; i <= A_; i++) { const j = kd - i; if (j < 0 || j > Bh) continue; xs.push(i); ys.push(comb(kd, i) * comb(n - kd, A_ - i)); }
      const top = Math.max(...ys) * 1.15, B = boxIn(b, -0.5, A_ + 0.5, 0, top, 50, 18, 12, 38);
      axes(k, B, { xs: xs, ys: [0, Math.max(...ys)], fx: v => fmt(v, 0), fy: v => fmtBig(v), xl: "crossing point (x)", grid: true });
      bars(k, B, xs, ys, 0.6, i => (xs[i] === cross ? C.accent : alpha(C.data, 0.75)));
      label(k, "routes through each diagonal point", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `A route is a word of ${A_} R's and ${Bh} U's, so there are C(${n}, ${A_}) = <b>${comb(n, A_).toLocaleString()}</b> routes. Each crosses the diagonal at exactly one point; sorting by that point gives ${ys.map(v => v.toLocaleString()).join(" + ")} = ${ys.reduce((s, v) => s + v, 0).toLocaleString()}. That is Vandermonde's identity, by a story.`;
    } else if (S.mode === "pascal") {
      const R = Math.round(4 + 60 * S.u); if (ou) ou.textContent = `${R} rows`;
      const cs = Math.min((a.w - 10) / R, (a.h - 30) / R), cx = a.x + a.w / 2, y0 = a.y + 22;
      let row = [1];
      for (let r = 0; r < R; r++) { row.forEach((v, i) => { k.fillStyle = v % 2 ? C.accent : alpha(C.muted, 0.15); k.fillRect(cx + (i - r / 2) * cs - cs / 2, y0 + r * cs, Math.max(1, cs - 0.5), Math.max(1, cs - 0.5)); });
        const nx = [1]; for (let i = 1; i < row.length; i++) nx.push((row[i - 1] + row[i]) % 1024); nx.push(1); row = nx; }
      label(k, "odd entries orange", a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const n = R - 1, B = boxIn(b, 0, n, 0, Math.exp(lcomb(n, Math.floor(n / 2)) - n * Math.log(2)) * 1.15, 40, 18, 12, 38);
      axes(k, B, { xs: [0, Math.round(n / 2), n], ys: [0], fx: v => fmt(v, 0), xl: `row ${n}, divided by 2^${n}`, grid: true });
      bars(k, B, Array.from({ length: n + 1 }, (_, i) => i), Array.from({ length: n + 1 }, (_, i) => Math.exp(lcomb(n, i) - n * Math.log(2))), 0.8, () => alpha(C.data, 0.75));
      curve(k, B, x => Math.exp(-((x - n / 2) ** 2) / (n / 2)) / Math.sqrt(Math.PI * n / 2), 0, n, C.accent, 2);
      label(k, "row / 2ⁿ · normal curve", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Every entry is the sum of the two above it (Pascal's rule: a committee either includes a given person or not). Row ${n} sums to 2^${n}, the number of subsets, and divided by 2^${n} it is the Binomial(${n}, ½) distribution, already close to a normal curve. `
        + `Colour the odd entries and Sierpiński's triangle appears (Lucas's theorem).`;
    } else {
      const n = Math.round(3 + 9 * S.u), r = 2; if (ou) ou.textContent = `n = ${n}`;
      const R = 13, cs = Math.min((a.w - 10) / R, (a.h - 30) / R), cx = a.x + a.w / 2, y0 = a.y + 22;
      for (let row = 0; row < R; row++) for (let i = 0; i <= row; i++) {
        const stick = i === r && row >= r && row <= n, end = row === n + 1 && i === r + 1;
        k.fillStyle = stick ? alpha(C.data, 0.8) : end ? C.accent : alpha(C.muted, 0.13);
        const x = cx + (i - row / 2) * cs - cs / 2, y = y0 + row * cs; k.fillRect(x, y, cs - 1, cs - 1);
        if (cs > 16) label(k, String(comb(row, i)), x + cs / 2, y + cs / 2 + 1, { align: "center", base: "middle", size: cs > 24 ? 10 : 8, color: stick || end ? C.panel : C.muted });
      }
      label(k, "blue stick sums to the orange cell", a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const vals = []; for (let j = r; j <= n; j++) vals.push(comb(j, r));
      const cum = []; vals.reduce((s, v, i) => (cum.push([i + r, s + v]), s + v), 0);
      const B = boxIn(b, r - 0.5, n + 0.5, 0, comb(n + 1, r + 1) * 1.1, 50, 18, 12, 38);
      axes(k, B, { xs: [r, n], ys: [0, comb(n + 1, r + 1)], fx: v => fmt(v, 0), fy: v => fmtBig(v), xl: "largest element j + 1", grid: true });
      bars(k, B, cum.map(c => c[0]), cum.map(c => c[1]), 0.6, i => (i === cum.length - 1 ? C.accent : alpha(C.data, 0.7)));
      label(k, "running total of C(j, 2)", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Hockey stick: C(2,2) + C(3,2) + ⋯ + C(${n},2) = ${vals.join(" + ")} = <b>${comb(n + 1, 3)}</b> = C(${n + 1}, 3). The story: choose 3 numbers from 1 to ${n + 1} and sort by the largest; if it is j + 1, the other two come from the j numbers below it.`;
    }
  });

  // ---------- sample spaces ----------
  register("ssplay", { mode: "dice", u: 0.45 }, ({ k, a, b }, S, st, out, ou) => {
    if (S.mode === "dice") {
      const s = Math.round(2 + 10 * S.u); if (ou) ou.textContent = `sum = ${s}`;
      const cs = Math.min((a.w - 40) / 6, (a.h - 50) / 6), x0 = a.x + 30, y0 = a.y + 24;
      let nA = 0, nB = 0, nAB = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        const A_ = i + j === s, B_ = i === j; nA += A_; nB += B_; nAB += A_ && B_;
        k.fillStyle = A_ && B_ ? C.ink : A_ ? C.accent : B_ ? alpha(C.data, 0.75) : alpha(C.muted, 0.12);
        k.fillRect(x0 + (j - 1) * cs + 1, y0 + (i - 1) * cs + 1, cs - 2, cs - 2);
        label(k, `${i},${j}`, x0 + (j - 0.5) * cs, y0 + (i - 0.5) * cs + 1, { align: "center", base: "middle", size: 9, color: A_ || B_ ? C.panel : C.muted });
      }
      label(k, `A: sum ${s} orange · B: doubles blue`, a.x + 4, a.y + 12, { size: 11, color: C.muted });
      const B = boxIn(b, 1.5, 12.5, 0, 0.2, 40, 18, 12, 38);
      axes(k, B, { xs: [2, 4, 7, 10, 12], ys: [0, 0.1, 0.2], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "sum", grid: true });
      bars(k, B, Array.from({ length: 11 }, (_, i) => i + 2), Array.from({ length: 11 }, (_, i) => (6 - Math.abs(i - 5)) / 36), 0.7, i => (i + 2 === s ? C.accent : alpha(C.data, 0.6)));
      label(k, "P(sum): count the squares", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Ω has 36 equally likely ordered pairs. A = "sum is ${s}" has ${nA} squares, B = "doubles" has 6, A ∩ B has ${nAB}. `
        + `So P(A) = ${nA}/36, P(A ∪ B) = (${nA} + 6 − ${nAB})/36 = <b>${fmt((nA + 6 - nAB) / 36, 3)}</b>. An event is a region; "or" adds regions and subtracts the overlap.`;
    } else {
      const N = Math.round(10 ** (1 + 3 * S.u)); if (ou) ou.textContent = `${N.toLocaleString()} trials`;
      const g = rng(st.seed * 31 + N), seq = new Array(8).fill(0);
      for (let t = 0; t < N; t++) seq[(g() < 0.5 ? 4 : 0) + (g() < 0.5 ? 2 : 0) + (g() < 0.5 ? 1 : 0)]++;
      const names = ["TTT", "TTH", "THT", "THH", "HTT", "HTH", "HHT", "HHH"], heads = m => ((m >> 2) & 1) + ((m >> 1) & 1) + (m & 1);
      const A = boxIn(a, -0.5, 7.5, 0, 0.25, 40, 18, 12, 38);
      axes(k, A, { xs: [], ys: [0, 0.125, 0.25], fy: v => fmt(v, 3), grid: true });
      bars(k, A, [0, 1, 2, 3, 4, 5, 6, 7], seq.map(c => c / N), 0.7, i => (heads(i) === 2 ? C.accent : alpha(C.data, 0.7)));
      names.forEach((nm, i) => label(k, nm, A.X(i), A.top + A.height + 14, { align: "center", size: 9 }));
      label(k, "8 sequences, each about 1/8", A.left + 4, A.top - 4, { size: 11, color: C.muted });
      const hc = [0, 0, 0, 0]; seq.forEach((c, i) => (hc[heads(i)] += c));
      const B = boxIn(b, -0.5, 3.5, 0, 0.5, 40, 18, 12, 38);
      axes(k, B, { xs: [0, 1, 2, 3], ys: [0, 0.25, 0.5], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "number of heads", grid: true });
      bars(k, B, [0, 1, 2, 3], hc.map(c => c / N), 0.6, i => (i === 2 ? C.accent : alpha(C.data, 0.7)));
      curve(k, B, () => 0.25, -0.5, 3.5, C.ink, 1.4, { dash: [5, 4] });
      [1, 3, 3, 1].forEach((m, i) => L.dot(k, B.X(i), B.Y(m / 8), 4, C.accent, C.panel, 2));
      label(k, "frequencies · ¼ guess dashed · 3/8 dots", B.left + 4, B.top - 4, { size: 11, color: C.muted });
      out.innerHTML = `Three fair coins, flipped ${N.toLocaleString()} times. The 8 sequences are equally likely; the 4 head-counts are not. Two heads came up in <b>${fmt(100 * hc[2] / N, 1)}%</b> of trials, against 3/8 = 37.5% and the tempting 1/4.`;
    }
  });
})();
