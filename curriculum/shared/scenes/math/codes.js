// Scene for the error-correcting codes tour (math/information/error-correcting-codes): syndrome decoding of the
// Hamming [7, 4] code, LDPC peeling against density evolution on the erasure channel, and channel polarisation.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const col = j => [(j >> 2) & 1, (j >> 1) & 1, j & 1]; // column j of H, top row = 4s bit
  function encode(d) { // data at positions 3, 5, 6, 7 (1-indexed); parity at 1, 2, 4
    const c = [0, 0, d[0], 0, d[1], d[2], d[3]];
    for (const b of [0, 1, 2]) { let s = 0; for (let j = 1; j <= 7; j++) if (((j >> b) & 1) && j !== (1 << b)) s ^= c[j - 1]; c[(1 << b) - 1] = s; }
    return c;
  }
  const blkHam = p => 1 - (1 - p) ** 7 - 7 * p * (1 - p) ** 6, blkRaw = p => 1 - (1 - p) ** 4, blkRep = p => 1 - (1 - (3 * p * p * (1 - p) + p ** 3)) ** 4;
  const DE = e => { const xs = [e]; let x = e; for (let i = 0; i < 60; i++) { x = e * (1 - (1 - x) ** 5) ** 2; xs.push(x); } return xs; };
  function peel(n, eps, seed) {
    const g = rng(seed), m = n / 2, sock = []; for (let v = 0; v < n; v++) sock.push(v, v, v);
    for (let i = sock.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [sock[i], sock[j]] = [sock[j], sock[i]]; }
    const er = new Uint8Array(n); let left = 0; for (let v = 0; v < n; v++) if (g() < eps) { er[v] = 1; left++; }
    const frac = [left / n];
    for (let it = 0; it < 60 && left > 0; it++) {
      const fix = [];
      for (let c = 0; c < m; c++) { let cnt = 0, who = -1; for (let s = 0; s < 6; s++) { const v = sock[6 * c + s]; if (er[v]) { cnt++; who = v; } } if (cnt === 1) fix.push(who); }
      if (!fix.length) break;
      for (const v of fix) if (er[v]) { er[v] = 0; left--; }
      frac.push(left / n);
    }
    return frac;
  }
  function polar(m, eps) { let z = [eps]; for (let i = 0; i < m; i++) { const nz = []; for (const v of z) nz.push(2 * v - v * v, v * v); z = nz; } return z; }
  const GOOD = Array.from({ length: 17 }, (_, m) => { const z = polar(m, 0.5); return z.filter(v => v < 1e-3).length / z.length; });

  L.register("ecplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "hamming", u: 0.71 };
    let seed = 4, pKey = "", pRun = null, zKey = -1, zSorted = null;
    knobs(root, S, 2);
    wire(root, S, { fresh: () => { seed++; } });
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.52, wide: 0.42, narrow: 1.6 });
      if (S.mode === "hamming") {
        const e = Math.round(7 * S.u); if (ou) ou.textContent = e ? `flip bit ${e}` : "no error";
        const g = rng(seed * 101), d = [0, 1, 2, 3].map(() => (g() < 0.5 ? 1 : 0)), c = encode(d), r = c.slice(); if (e) r[e - 1] ^= 1;
        const syn = [0, 0, 0]; for (let j = 1; j <= 7; j++) if (r[j - 1]) col(j).forEach((v, i) => (syn[i] ^= v));
        const sv = syn[0] * 4 + syn[1] * 2 + syn[2];
        // Left: H, the codeword, the received word and the syndrome as grids of cells.
        const x0 = a.x + 70, cw = Math.min(34, (a.w - 90) / 8), y0 = a.y + 30, ch = Math.min(26, (a.h - 60) / 7.5);
        const cell = (x, y, v, hot) => { k.fillStyle = v ? (hot ? C.accent : alpha(C.data, 0.75)) : alpha(C.muted, 0.12); k.fillRect(x + 1, y + 1, cw - 2, ch - 2); label(k, String(v), x + cw / 2, y + ch / 2 + 1, { align: "center", base: "middle", size: 11, color: v ? C.panel : C.muted }); };
        for (let j = 1; j <= 7; j++) label(k, String(j), x0 + (j - 1) * cw + cw / 2, y0 - 6, { align: "center", size: 10, color: C.muted });
        for (let i = 0; i < 3; i++) { label(k, i === 0 ? "H" : "", x0 - 8, y0 + i * ch + ch / 2 + 4, { align: "right", size: 12, color: C.ink }); for (let j = 1; j <= 7; j++) cell(x0 + (j - 1) * cw, y0 + i * ch, col(j)[i], j === sv && sv > 0); }
        const yc = y0 + 3.6 * ch, yr = y0 + 4.8 * ch, ys = y0 + 6.2 * ch;
        label(k, "sent", x0 - 8, yc + ch / 2 + 4, { align: "right", size: 11, color: C.muted });
        label(k, "received", x0 - 8, yr + ch / 2 + 4, { align: "right", size: 11, color: C.muted });
        for (let j = 1; j <= 7; j++) { cell(x0 + (j - 1) * cw, yc, c[j - 1], false); cell(x0 + (j - 1) * cw, yr, r[j - 1], j === e); if (j === e) { k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(x0 + (j - 1) * cw, yr, cw, ch); } }
        label(k, "syndrome", x0 - 8, ys + ch / 2 + 4, { align: "right", size: 11, color: C.muted });
        syn.forEach((v, i) => cell(x0 + i * cw, ys, v, sv > 0));
        label(k, `= ${sv}${sv ? " → flip it back" : " → accept"}`, x0 + 3 * cw + 8, ys + ch / 2 + 4, { size: 12, color: C.ink });
        // Right: block error against p.
        const B = boxIn(b, -3, -0.5, -6, 0, 40, 18, 12, 38);
        axes(k, B, { xs: [-3, -2, -1], ys: [-6, -4, -2, 0], fx: v => `10^${v}`, fy: v => (v ? `10^${v}` : "1"), xl: "bit-flip probability p", grid: true });
        const lg = f => x => Math.log10(Math.max(f(10 ** x), 1e-9));
        curve(k, B, lg(blkRaw), -3, -0.5, C.muted, 2, { dash: [5, 4] });
        curve(k, B, lg(blkRep), -3, -0.5, C.data, 2);
        curve(k, B, lg(blkHam), -3, -0.5, C.accent, 2.6);
        label(k, "raw dashed · rep-3 blue · [7,4] orange", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `The data ${d.join("")} sits in positions 3, 5, 6, 7 of the codeword ${c.join("")}; positions 1, 2, 4 make every row of H sum to zero. `
          + (e ? `Flipping bit ${e} gives a syndrome equal to column ${e} of H, which is ${e} in binary: <b>${syn.join("")}</b>. The decoder flips bit ${sv} back.` : `With no error the syndrome is <b>000</b>, so the word is accepted.`)
          + ` On the right: at p = 0.01 the [7,4] code fails on 0.20% of blocks (raw: 3.9%), at rate 4/7; repetition does slightly better at rate 1/3.`;
      } else if (S.mode === "ldpc") {
        const eps = 0.3 + 0.2 * S.u; if (ou) ou.textContent = `ε = ${fmt(eps, 3)}`;
        const key = `${eps.toFixed(3)},${seed}`; if (key !== pKey) { pRun = peel(6000, eps, seed * 7 + 1); pKey = key; }
        // Left: cobweb of the density-evolution map.
        const A = boxIn(a, 0, 0.5, 0, 0.5, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 0.25, 0.5], ys: [0, 0.25, 0.5], fx: v => fmt(v, 2), fy: v => fmt(v, 2), xl: "x (erased message fraction)", grid: true });
        curve(k, A, x => x, 0, 0.5, alpha(C.muted, 0.9), 1.4);
        curve(k, A, x => eps * (1 - (1 - x) ** 5) ** 2, 0, 0.5, C.data, 2.4);
        const xs = DE(eps), web = [[xs[0], 0]]; for (let i = 0; i < 40; i++) { web.push([xs[i], xs[i + 1]]); web.push([xs[i + 1], xs[i + 1]]); }
        path(k, A, web, C.accent, 1.4);
        label(k, "ε(1 − (1 − x)⁵)² · cobweb from ε", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        // Right: erased bits per iteration, simulation against density evolution.
        const B = boxIn(b, 0, 40, 0, 0.5, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 10, 20, 30, 40], ys: [0, 0.25, 0.5], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "iteration", grid: true });
        const pred = xs.slice(0, 41).map((x, i) => [i, i === 0 ? eps : eps * (1 - (1 - xs[i - 1]) ** 5) ** 3]);
        path(k, B, pred, C.ink, 1.8, [5, 4]);
        path(k, B, pRun.map((y, i) => [i, y]).filter(p => p[0] <= 40), C.accent, 2.4);
        label(k, "erased: 6000 bits orange · theory dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        const fin = pRun[pRun.length - 1];
        out.innerHTML = `A random (3,6) LDPC code of rate ½ with 6000 bits; each bit is erased with probability ${fmt(eps, 3)}. Each round, every check with exactly one erased bit fills it in. `
          + `${fin === 0 ? `Here everything was recovered in <b>${pRun.length - 1}</b> rounds.` : `Here decoding stalled with <b>${fmt(100 * fin, 1)}%</b> of bits still erased.`} Density evolution predicts success exactly when the blue curve stays below the diagonal, that is for ε below <b>0.4294</b>; capacity allows up to 0.5.`;
      } else {
        const m = Math.round(16 * S.u); if (zKey !== m) { zSorted = polar(m, 0.5).sort((p, q) => p - q); zKey = m; } const z = zSorted, N = z.length; if (ou) ou.textContent = `n = 2^${m}`;
        const A = boxIn(a, 0, 1, 0, 1, 40, 18, 12, 38);
        axes(k, A, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1), xl: "synthetic channels, sorted", grid: true });
        const step = Math.max(1, Math.floor(N / 600)), pts = [];
        for (let i = 0; i < N; i += step) pts.push([(i + 0.5) / N, z[i]]);
        if (N === 1) pts.push([0, z[0]], [1, z[0]]);
        path(k, A, pts.sort((p, q) => p[0] - q[0]), C.accent, 2.6);
        label(k, "erasure prob. of each channel, sorted", A.left + 4, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 16, 0, 0.55, 40, 18, 12, 38);
        axes(k, B, { xs: [0, 4, 8, 12, 16], ys: [0, 0.25, 0.5], fx: v => fmt(v, 0), fy: v => fmt(v, 2), xl: "levels m (n = 2^m)", grid: true });
        curve(k, B, () => 0.5, 0, 16, C.ink, 1.6, { dash: [5, 4] });
        path(k, B, GOOD.map((g, i) => [i, g]), C.data, 2.4);
        L.dot(k, B.X(m), B.Y(GOOD[m]), 6, C.data, C.panel, 2);
        label(k, "fraction good · capacity ½ dashed", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Start from an erasure channel that loses half its bits. Each level pairs channels with erasure probability z into a worse one (2z − z²) and a better one (z²), keeping the total capacity. `
          + `After ${m} level${m === 1 ? "" : "s"}, <b>${fmt(100 * GOOD[m], 1)}%</b> of the ${N.toLocaleString()} synthetic channels lose fewer than 1 bit in 1000, heading to 50% = C. A polar code sends data on those and freezes the rest.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
