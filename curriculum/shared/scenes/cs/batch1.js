// Tour and playground figures for CS core, batch 1: complexity, sorting and searching, arrays and lists,
// amortised analysis and hash tables. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, fmt, C, alpha, fit, panes, box, label, dot, knobs, wire, axes } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  const sup = n => String(n).replace(/[0-9-]/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(d)] ?? "⁻");
  const sci = x => { if (!isFinite(x)) return "∞"; if (x < 1e4) return x < 10 ? x.toFixed(1) : String(Math.round(x)); let e = Math.floor(Math.log10(x)), m = x / 10 ** e; if (m >= 9.95) { m /= 10; e++; } return `${m.toFixed(1)}×10${sup(e)}`; };
  // A duration in seconds, in the unit a person would use.
  function dur(s) {
    if (!isFinite(s)) return "forever";
    const u = [[1e-9, "ns"], [1e-6, "µs"], [1e-3, "ms"], [1, "s"], [60, "min"], [3600, "h"], [86400, "days"], [3.156e7, "years"]];
    if (s < 1e-9) return "< 1 ns";
    let i = 0; while (i + 1 < u.length && s >= u[i + 1][0]) i++;
    const v = s / u[i][0];
    if (u[i][1] === "years" && v > 1e4) return `${sci(v)} years`;
    return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${u[i][1]}`;
  }
  const palette = () => [C.data, C.accent, C.class1 || C.ink, C.good || C.data, C.bad || C.accent, C.muted];
  function frame(k, B, color = C.line, lw = 1) { k.strokeStyle = color; k.lineWidth = lw; k.strokeRect(B.left, B.top, B.width, B.height); }
  function clip(k, B, f) { k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); f(); k.restore(); }
  function poly(k, pts, color, lw = 2, dash = null) {
    k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath();
    let pen = false; pts.forEach(p => { if (!p || !isFinite(p[1])) { pen = false; return; } if (pen) k.lineTo(p[0], p[1]); else { k.moveTo(p[0], p[1]); pen = true; } });
    k.stroke(); k.setLineDash([]);
  }
  function rrect(k, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function cell(k, x, y, w, h, fill, stroke, text, tcolor) {
    rrect(k, x, y, w, h, Math.min(4, w / 5)); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = 1; k.stroke(); }
    if (text !== undefined && text !== null && w >= 16) label(k, String(text), x + w / 2, y + h / 2 + 0.5, { align: "center", base: "middle", size: Math.min(12, Math.max(9, w * 0.42)), color: tcolor || C.ink });
  }
  function onTap(cv, f) { cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(); f(e.clientX - r.left, e.clientY - r.top); }); }
  function setPlay(root, on, a = "play", t = ["Play", "Pause"]) { const b = root.querySelector(`[data-act="${a}"]`); if (b) b.textContent = on ? t[1] : t[0]; }

  // ---------- complexity tour: how running times grow ----------
  L.register("cs-growth", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lgn: 3, lc: 2, view: "log" };
    knobs(root, S, 1);
    const oN = root.querySelector("[data-out=lgn]"), oC = root.querySelector("[data-out=lc]");
    wire(root, S, {});
    const fns = [
      { name: "log₂ n", f: n => Math.log2(Math.max(n, 1)), lg: n => Math.log10(Math.max(Math.log2(Math.max(n, 1)), 1e-9)) },
      { name: "n", f: n => n, lg: n => Math.log10(n) },
      { name: "c·n log₂ n", f: (n, c) => c * n * Math.log2(Math.max(n, 2)), lg: (n, c) => Math.log10(c * n * Math.log2(Math.max(n, 2))) },
      { name: "n²", f: n => n * n, lg: n => 2 * Math.log10(n) },
      { name: "n³", f: n => n ** 3, lg: n => 3 * Math.log10(n) },
      { name: "2ⁿ", f: n => 2 ** n, lg: n => n * Math.log10(2) },
    ];
    // smallest n ≥ 2 with c n log2 n < n², i.e. n / log2 n > c
    function cross(c) { let lo = 2, hi = 2; while (hi / Math.log2(hi) <= c) hi *= 2; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (m / Math.log2(m) > c) hi = m; else lo = m; } return hi; }
    function draw() {
      const c = 10 ** S.lc, n = Math.round(10 ** S.lgn), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.46), col = [C.muted, C.data, C.accent, C.good || C.data, C.bad || C.accent, C.ink];
      if (oN) oN.textContent = n.toLocaleString("en"); if (oC) oC.textContent = c < 10 ? c.toFixed(1) : String(Math.round(c));
      const B = box(0, 1, 0, 1, 52, 26, W - (nr ? 64 : 150), H - 64);
      const nx = cross(c);
      if (S.view === "log") {
        const xr = [0, 7], yr = [0, 20], X = v => B.left + (v - xr[0]) / (xr[1] - xr[0]) * B.width, Y = v => B.top + (1 - (v - yr[0]) / (yr[1] - yr[0])) * B.height;
        k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1;
        for (let e = 0; e <= 7; e++) { k.beginPath(); k.moveTo(X(e), B.top); k.lineTo(X(e), B.top + B.height); k.stroke(); label(k, `10${sup(e)}`, X(e), B.top + B.height + 16, { align: "center", size: 11 }); }
        for (let e = 0; e <= 20; e += 4) { k.beginPath(); k.moveTo(B.left, Y(e)); k.lineTo(B.left + B.width, Y(e)); k.stroke(); label(k, `10${sup(e)}`, B.left - 6, Y(e) + 4, { align: "right", size: 11 }); }
        label(k, "input size n (log scale) →", B.left + B.width, B.top + B.height + 34, { align: "right", size: 11 });
        label(k, "operations (log scale)", B.left - 46, B.top - 12, { size: 11 });
        // time budgets at 10⁹ simple operations per second
        [[9, "1 second"], [9 + Math.log10(86400), "1 day"], [9 + Math.log10(3.156e9), "a century"]].forEach(([v, s]) => {
          k.strokeStyle = alpha(C.ink, 0.35); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.left, Y(v)); k.lineTo(B.left + B.width, Y(v)); k.stroke(); k.setLineDash([]);
          label(k, s, B.left + 6, Y(v) - 5, { size: 10.5, color: C.muted });
        });
        clip(k, B, () => fns.forEach((F, i) => {
          const pts = []; for (let j = 0; j <= 280; j++) { const v = j / 40, y = F.lg(10 ** v, c); pts.push([X(v), y > yr[1] + 1 ? NaN : Y(y)]); }
          poly(k, pts, col[i], i === 2 ? 3 : 2);
        }));
        if (!nr) fns.forEach((F, i) => {           // labels where each curve leaves the box
          let v = 7; const y = F.lg(10 ** 7, c); if (y > yr[1]) { let lo = 0, hi = 7; for (let t = 0; t < 40; t++) { const m = (lo + hi) / 2; if (F.lg(10 ** m, c) > yr[1]) hi = m; else lo = m; } v = lo; }
          const yy = clamp(F.lg(10 ** v, c), yr[0], yr[1]);
          label(k, F.name, v >= 6.99 ? B.left + B.width + 6 : X(v) + 4, v >= 6.99 ? Y(yy) + 4 : B.top + 12 + i * 2, { size: 11.5, color: col[i] });
        });
        const xv = Math.log10(n); k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(X(xv), B.top); k.lineTo(X(xv), B.top + B.height); k.stroke();
        fns.forEach((F, i) => { const y = F.lg(n, c); if (y <= yr[1]) dot(k, X(xv), Y(y), 4, col[i], C.panel, 1.5); });
        if (Math.log10(nx) <= 7) { const y = 2 * Math.log10(nx); dot(k, X(Math.log10(nx)), Y(y), 6, null, C.accent, 2); }
      } else {
        const N = Math.max(4, 2.2 * nx), ymax = N * N, Xl = v => B.left + v / N * B.width, Yl = v => B.top + (1 - v / ymax) * B.height;
        axes(k, { ...box(0, N, 0, ymax, B.left, B.top, B.width, B.height) }, { xs: [0, Math.round(N / 2), Math.round(N)], ys: [], xl: "input size n →", yl: "", grid: false });
        label(k, "operations (linear scale)", B.left - 46, B.top - 12, { size: 11 });
        [[n => n * n, col[3], "n²"], [n => c * n * Math.log2(Math.max(n, 2)), col[2], "c·n log₂ n"], [n => c * 4 * n, col[1], "4c·n"]].forEach(([f, cc, nm], i) => {
          const pts = []; for (let j = 1; j <= 300; j++) { const v = 2 + j / 300 * (N - 2); pts.push([Xl(v), Yl(f(v))]); }
          clip(k, B, () => poly(k, pts, cc, i === 1 ? 3 : 2)); if (!nr) { const y = clamp(f(N), 0, ymax); label(k, nm, B.left + B.width + 6, Yl(y) + 4, { size: 11.5, color: cc }); }
        });
        dot(k, Xl(nx), Yl(nx * nx), 6, null, C.accent, 2);
        label(k, `crossover n = ${nx.toLocaleString("en")}`, clamp(Xl(nx) - 60, B.left + 4, B.left + B.width - 150), Yl(nx * nx) - 12, { size: 11.5, color: C.ink });
      }
      const rows = fns.map((F, i) => { const ops = F.f(n, c); return `<span style="color:${col[i]}">■</span> ${F.name}: ${sci(ops)} ops ≈ <b>${dur(ops / 1e9)}</b>`; });
      out.innerHTML = `at n = ${n.toLocaleString("en")} and 10⁹ operations a second: ${rows.join(" · ")}<br>c·n log₂ n beats n² for every n ≥ <b>${nx.toLocaleString("en")}</b>, however large c is: raising c only moves the crossover.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- complexity playground: the recursion tree behind the master theorem ----------
  L.register("cs-recursion-tree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 2, c: 1 };
    knobs(root, S, 1);
    root.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => {
      const [a, b, c] = btn.dataset.preset.split(",").map(Number); Object.assign(S, { a, b, c });
      root.querySelectorAll("input[data-k]").forEach(el => { el.value = S[el.dataset.k]; const o = root.querySelector(`[data-out="${el.dataset.k}"]`); if (o) o.textContent = fmt(S[el.dataset.k], el.dataset.k === "c" ? 1 : 0); });
    }));
    function draw() {
      const a = Math.round(S.a), b = Math.round(S.b), c = S.c, D = 7;                // n = b^D
      [["a", a], ["b", b]].forEach(([q, v]) => { const o = root.querySelector(`[data-out="${q}"]`); if (o) o.textContent = String(v); });
      const P = panes(cv, { frac: 0.45, wide: 0.46, narrow: 1.3 }), k = P.k, col = palette();
      const crit = Math.log(a) / Math.log(b), r = a / b ** c;                         // per-level ratio of work
      // left: the top of the tree
      const pa = P.a, lv = Math.min(4, D), rowH = (pa.h - 30) / lv;
      label(k, `T(n) = ${a}·T(n/${b}) + n${c === 1 ? "" : sup(c % 1 ? "" : c)}${c % 1 ? "^" + c.toFixed(1) : ""}`, pa.x + 4, pa.y + 14, { size: 12, color: C.ink });
      const nodeAt = (i, j) => { const show = Math.min(a ** i, 81), w = pa.w - 8; return [pa.x + 4 + (j + 0.5) * w / show, pa.y + 34 + i * rowH + rowH / 2]; };
      for (let i = 1; i < lv; i++) {                                   // edges first, so nodes sit on top
        const show = Math.min(a ** i, 81), ps = Math.min(a ** (i - 1), 81);
        k.strokeStyle = alpha(C.ink, 0.2); k.lineWidth = 1;
        for (let j = 0; j < show; j++) { const [x, y] = nodeAt(i, j), [px, py] = nodeAt(i - 1, Math.floor(j * ps / show)); k.beginPath(); k.moveTo(px, py); k.lineTo(x, y); k.stroke(); }
      }
      for (let i = 0; i < lv; i++) {
        const cnt = a ** i, show = Math.min(cnt, 81), w = pa.w - 8, rad = clamp(Math.min(w / show / 2.6, rowH / 3.2), 1.6, 11);
        for (let j = 0; j < show; j++) { const [x, y] = nodeAt(i, j); dot(k, x, y, rad, alpha(col[0], 0.75), null); }
        const t = `${cnt > 81 ? sci(cnt) + " nodes (81 drawn)" : cnt + (cnt === 1 ? " node" : " nodes")}, size n/${b}${sup(i)}`, ty = nodeAt(i, 0)[1] - rad - 5;
        k.font = `10.5px ${C.mono}`; const tw = k.measureText(t).width; k.fillStyle = alpha(C.panel, 0.85); k.fillRect(pa.x + 2, ty - 10, tw + 4, 13);
        label(k, t, pa.x + 4, ty, { size: 10.5 });
      }
      // right: work per level, n^c (a/b^c)^i, for i = 0..D, plus the leaves
      const pb = P.b, B = box(0, 1, 0, D + 1, pb.x + 70, pb.y + 26, pb.w - 120, pb.h - 50);
      const works = []; for (let i = 0; i <= D; i++) works.push(r ** i);
      const mx = Math.max(...works), tot = works.reduce((s, v) => s + v, 0);
      label(k, "work at each level (share of the total)", pb.x + 4, pb.y + 14, { size: 12, color: C.ink });
      works.forEach((v, i) => {
        const y0 = B.Y(D + 1 - i), y1 = B.Y(D - i), h = (y1 - y0) * 0.72, w = Math.max(1.5, v / mx * B.width);
        k.fillStyle = alpha(i === D ? col[1] : col[0], 0.8); k.fillRect(B.left, y0 + (y1 - y0) * 0.14, w, h);
        label(k, i === D ? "leaves" : `level ${i}`, B.left - 8, y0 + (y1 - y0) / 2 + 4, { align: "right", size: 11 });
        label(k, `${(100 * v / tot).toFixed(v / tot < 0.1 ? 1 : 0)}%`, B.left + w + 6, y0 + (y1 - y0) / 2 + 4, { size: 10.5 });
      });
      const eq = Math.abs(crit - c) < 0.05;
      const ce = crit.toFixed(2), pw = x => (Math.abs(x - 1) < 1e-9 ? "n" : Math.abs(x) < 1e-9 ? "1" : Number.isInteger(Math.round(x * 10) / 10) && Math.abs(x - Math.round(x)) < 1e-9 ? "n" + sup(Math.round(x)) : `n^${x.toFixed(x % 1 ? 2 : 0)}`);
      const verdict = eq ? `every level does about the same work, so T(n) = Θ(${pw(c) === "1" ? "" : pw(c) + " "}log n). <b>Case 2</b>`
        : crit > c ? `work grows by ×${r.toFixed(2)} per level, so the leaves dominate: T(n) = Θ(${pw(crit)}). <b>Case 1</b>`
          : `work shrinks by ×${r.toFixed(2)} per level, so the root dominates: T(n) = Θ(${pw(c)}). <b>Case 3</b>`;
      out.innerHTML = `log<sub>${b}</sub> ${a} = <b>${ce}</b> against c = <b>${c.toFixed(1)}</b> · ${verdict}${!eq && Math.abs(crit - c) < 0.25 ? " · close to the boundary, so the ratio is near 1 and many levels matter for moderate n" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- sorting tour: binary search, one halving at a time ----------
  L.register("cs-binary-search", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 31, play: false, seed: 3 };
    knobs(root, S, 0);
    let arr = [], target = 0, st = null, geo = null, t = 0;
    function make() {
      const r = rng(S.seed * 7 + S.n), a = []; let v = Math.floor(r() * 4); for (let i = 0; i < S.n; i++) { v += 1 + Math.floor(r() * 4); a.push(v); }
      arr = a; target = a[Math.floor(r() * a.length)]; reset();
    }
    function reset() { st = { lo: 0, hi: arr.length - 1, steps: 0, done: false, found: -1, mid: null, log: [] }; }
    function step() {
      if (st.done) return;
      if (st.lo > st.hi) { st.done = true; return; }
      const m = (st.lo + st.hi) >> 1; st.mid = m; st.steps++;
      if (arr[m] === target) { st.found = m; st.done = true; st.log.push(`a[${m}] = ${arr[m]} = target`); }
      else if (arr[m] < target) { st.log.push(`a[${m}] = ${arr[m]} < ${target}: drop the left part`); st.lo = m + 1; }
      else { st.log.push(`a[${m}] = ${arr[m]} > ${target}: drop the right part`); st.hi = m - 1; }
      if (st.lo > st.hi && st.found < 0) st.done = true;
    }
    wire(root, S, {
      step: () => step(), reset: () => reset(),
      play: () => { S.play = !S.play; setPlay(root, S.play); },
      shuffle: () => { S.seed++; make(); },
      missing: () => { target = arr[0] + 1; while (arr.includes(target)) target++; if (target > arr[arr.length - 1]) target = arr[arr.length - 1] + 1; reset(); },
    });
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { S.n = Math.round(S.n); make(); }));
    onTap(cv, (x, y) => { if (!geo) return; const i = geo.hit(x, y); if (i !== null) { target = arr[i]; reset(); } });
    make();
    function draw(dt) {
      if (S.play) { t += dt || 0; if (t > 700) { t = 0; step(); if (st.done) { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), n = arr.length, Wc = cv.clientWidth || 300, perRow = nr ? Math.min(n, Wc < 420 ? 8 : 12) : n, rows = Math.ceil(n / perRow);
      const cw0 = Math.min(40, (Wc - 8) / perRow), ch0 = Math.min(36, cw0 * 1.1);
      const { k, W, H } = fit(cv, (34 + rows * (ch0 + 30)) / Wc), cw = Math.min(40, (W - 8) / perRow), ch = Math.min(36, cw * 1.1);
      const ox = (W - cw * perRow) / 2, oy = 34;
      geo = { hit: (x, y) => { const c = Math.floor((x - ox) / cw), rr = Math.floor((y - oy) / (ch + 30)); const i = rr * perRow + c; return c >= 0 && c < perRow && rr >= 0 && i < n ? i : null; } };
      for (let i = 0; i < n; i++) {
        const x = ox + (i % perRow) * cw, y = oy + Math.floor(i / perRow) * (ch + 30), live = i >= st.lo && i <= st.hi && !(st.done && st.found !== i);
        const isMid = st.mid === i, isT = st.found === i;
        cell(k, x + 1, y, cw - 2, ch, isT ? alpha(C.good || C.data, 0.35) : isMid ? alpha(C.accent, 0.3) : live ? alpha(C.data, 0.12) : alpha(C.ink, 0.03), live || isT ? alpha(C.ink, 0.5) : alpha(C.line, 1), arr[i], live || isT ? C.ink : alpha(C.muted, 0.7));
        if (cw >= 22 || i % 4 === 0) label(k, String(i), x + cw / 2, y + ch + 12, { align: "center", size: 9.5 });
        if (isMid) label(k, "mid", x + cw / 2, y - 6, { align: "center", size: 11, color: C.accent });
      }
      label(k, nr ? `target ${target} · tap a cell to change it` : `target ${target}   ·   tap a cell to search for it`, ox, 16, { size: 12, color: C.ink });
      const bound = Math.ceil(Math.log2(n + 1));
      out.innerHTML = `${n} sorted items · live range [${st.lo}, ${st.hi}] holds <b>${Math.max(0, st.hi - st.lo + 1)}</b> · comparisons <b>${st.steps}</b> of at most ⌈log₂(n+1)⌉ = <b>${bound}</b>` +
        (st.log.length ? ` · last: ${st.log[st.log.length - 1]}` : "") + (st.done ? (st.found >= 0 ? ` · <b>found at index ${st.found}</b>` : " · <b>not present</b>: the range is empty") : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- sorting playground: insertion sort, merge sort and quicksort, comparison by comparison ----------
  function traceSort(a0, alg, seed) {
    const a = a0.slice(), ev = []; let cmp = 0;
    const less = (i, j) => { cmp++; ev.push({ t: "c", i, j, n: cmp }); return a[i] < a[j]; };
    if (alg === "insertion") {
      for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && less(j, j - 1); j--) { [a[j], a[j - 1]] = [a[j - 1], a[j]]; ev.push({ t: "s", i: j, j: j - 1, a: a.slice() }); }
    } else if (alg === "merge") {
      const rec = (lo, hi) => {
        if (hi - lo < 1) return; const mid = (lo + hi) >> 1; rec(lo, mid); rec(mid + 1, hi);
        const L0 = a.slice(lo, mid + 1), R0 = a.slice(mid + 1, hi + 1); let p = 0, q = 0, w = lo;
        while (p < L0.length && q < R0.length) { cmp++; ev.push({ t: "c", i: lo + p, j: mid + 1 + q, n: cmp, range: [lo, hi] }); a[w++] = R0[q] < L0[p] ? R0[q++] : L0[p++]; }
        while (p < L0.length) a[w++] = L0[p++]; while (q < R0.length) a[w++] = R0[q++];
        ev.push({ t: "s", a: a.slice(), range: [lo, hi] });
      };
      rec(0, a.length - 1);
    } else {
      const r = rng(seed * 13 + 5);
      const rec = (lo, hi) => {
        if (hi <= lo) return; const pi = lo + Math.floor(r() * (hi - lo + 1)); [a[pi], a[hi]] = [a[hi], a[pi]]; ev.push({ t: "s", a: a.slice(), pivot: hi, range: [lo, hi] });
        let s = lo; for (let i = lo; i < hi; i++) if (less(i, hi)) { [a[s], a[i]] = [a[i], a[s]]; s++; ev.push({ t: "s", a: a.slice(), pivot: hi, range: [lo, hi] }); }
        [a[s], a[hi]] = [a[hi], a[s]]; ev.push({ t: "s", a: a.slice(), pivot: s, range: [lo, hi], placed: s }); rec(lo, s - 1); rec(s + 1, hi);
      };
      rec(0, a.length - 1);
    }
    return { ev, cmp, out: a };
  }
  L.register("cs-sort-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 24, speed: 12, alg: "merge", order: "random", seed: 1, play: false };
    knobs(root, S, 0);
    let base = [], tr = null, all = null, pos = 0, acc = 0, cur = null;
    function make() {
      const n = Math.round(S.n), r = rng(S.seed * 31 + n); base = Array.from({ length: n }, (_, i) => i + 1);
      if (S.order === "random") for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
      else if (S.order === "reversed") base.reverse();
      else if (S.order === "few") { for (let t = 0; t < Math.max(1, n / 12); t++) { const i = Math.floor(r() * n), j = Math.floor(r() * n); [base[i], base[j]] = [base[j], base[i]]; } }
      retrace();
      all = Object.fromEntries(["insertion", "merge", "quick"].map(g => [g, traceSort(base, g, S.seed).cmp]));
    }
    let pseed = 0;
    function retrace() { tr = traceSort(base, S.alg, S.seed * 1000 + pseed++); pos = 0; cur = { a: base.slice() }; }
    wire(root, S, {
      play: () => { if (pos >= tr.ev.length) retrace(); S.play = !S.play; setPlay(root, S.play); },
      step: () => { S.play = false; setPlay(root, false); adv(); },
      shuffle: () => { S.seed++; make(); S.play = false; setPlay(root, false); },
      finish: () => { while (pos < tr.ev.length) adv(); },
    }, key => { if (key === "alg") retrace(); else make(); S.play = false; setPlay(root, false); });
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { make(); S.play = false; setPlay(root, false); }));
    function adv() { if (pos >= tr.ev.length) return; const e = tr.ev[pos++]; cur = { ...cur, ...e, a: e.a || cur.a }; if (e.t === "c") cur.n = e.n; }
    make();
    function draw(dt) {
      if (S.play) { acc += (dt || 0) * S.speed / 1000; while (acc >= 1) { acc -= 1; adv(); } if (pos >= tr.ev.length) { S.play = false; setPlay(root, false); } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.34), n = base.length, a = cur.a;
      const B = { left: 8, top: 22, width: W - 16, height: H - 40 }, bw = B.width / n;
      if (cur.range) { k.fillStyle = alpha(C.ink, 0.05); k.fillRect(B.left + cur.range[0] * bw, B.top, (cur.range[1] - cur.range[0] + 1) * bw, B.height); }
      a.forEach((v, i) => {
        const h = v / n * (B.height - 4), x = B.left + i * bw + 1, y = B.top + B.height - h;
        const hot = cur.t === "c" && (cur.i === i || cur.j === i), piv = cur.pivot === i;
        k.fillStyle = piv ? alpha(C.accent, 0.95) : hot ? alpha(C.bad || C.accent, 0.85) : alpha(C.data, pos >= tr.ev.length ? 0.85 : 0.55);
        k.fillRect(x, y, Math.max(1, bw - 2), h);
      });
      label(k, narrowOf(cv) ? (S.alg === "quick" ? "orange: pivot · red: compared" : "red: compared · shaded: subproblem") : (S.alg === "quick" ? "orange = pivot · red = the two items being compared · shaded = current subproblem" : "red = the two items being compared · shaded = current subproblem"), B.left, 14, { size: 11 });
      const lgf = (() => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log2(i); return s; })();
      const done = pos >= tr.ev.length;
      out.innerHTML = `${S.alg} sort, n = ${n} · comparisons <b>${cur.n || 0}</b>${done ? " (done)" : ` of ${tr.cmp}`} · lower bound ⌈log₂ n!⌉ = <b>${Math.ceil(lgf)}</b> · n log₂ n = ${Math.round(n * Math.log2(n))} · n(n−1)/2 = ${n * (n - 1) / 2}<br>same input, all three: insertion <b>${all.insertion}</b> · merge <b>${all.merge}</b> · quick <b>${all.quick}</b>`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- arrays tour: a dynamic array grows ----------
  L.register("cs-dynamic-array", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { grow: "2", play: false };
    let st, acc = 0;
    function reset() { st = { size: 0, cap: 1, total: 0, copies: 0, hist: [0], last: 0, resized: false }; }
    function push() {
      if (st.size >= 400) return;
      let c = 1; st.resized = false;
      if (st.size === st.cap) { const nc = S.grow === "2" ? st.cap * 2 : S.grow === "1.5" ? Math.ceil(st.cap * 1.5) : st.cap + 4; c += st.size; st.copies += st.size; st.cap = nc; st.resized = true; }
      st.size++; st.total += c; st.last = c; st.hist.push(st.total);
    }
    reset(); for (let i = 0; i < 9; i++) push();      // start at the text's worked example: 9 appends, capacity 16
    wire(root, S, { push: () => push(), push10: () => { for (let i = 0; i < 10; i++) push(); }, reset: () => reset(), play: () => { S.play = !S.play; setPlay(root, S.play, "play", ["Keep appending", "Stop"]); } }, () => reset());
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 90) { acc = 0; push(); if (st.size >= 400) { S.play = false; setPlay(root, false, "play", ["Keep appending", "Stop"]); } } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.46), col = palette();
      // the array itself
      const top = 18, rowH = nr ? 26 : 30, cap = st.cap, perRow = cap <= 32 ? cap : 64, rows = Math.ceil(cap / perRow), cw = Math.min(34, (W - 16) / perRow);
      const used = Math.min(rows, 3), ox = 8;
      label(k, `capacity ${cap}, size ${st.size}${st.resized ? " · just resized: every item was copied" : ""}`, ox, 12, { size: 11.5, color: st.resized ? C.accent : C.ink });
      for (let i = 0; i < Math.min(cap, perRow * 3); i++) {
        const x = ox + (i % perRow) * cw, y = top + Math.floor(i / perRow) * (rowH * 0.8 + 4);
        const filled = i < st.size, fresh = i === st.size - 1;
        cell(k, x + 0.5, y, cw - 1, rowH * 0.8, fresh ? alpha(C.accent, 0.6) : filled ? alpha(C.data, st.resized ? 0.55 : 0.35) : alpha(C.ink, 0.03), alpha(C.line, 1), cw >= 20 && filled ? i : null);
      }
      if (cap > perRow * 3) label(k, `… ${cap - perRow * 3} more slots`, ox, top + 3 * (rowH * 0.8 + 4) + 10, { size: 10.5 });
      // cumulative cost
      const y0 = top + used * (rowH * 0.8 + 4) + (cap > perRow * 3 ? 26 : 14), N = Math.max(20, st.size);
      const ymax = Math.max(3 * N, st.total) * 1.05;
      const B = box(0, N, 0, ymax, 48, y0 + 10, W - 64, H - y0 - 44);
      axes(k, B, { xs: [0, Math.round(N / 2), N], ys: [0, Math.round(ymax / 2 / 10) * 10], xl: "appends so far →", yl: "", grid: true });
      label(k, "total work (writes + copies)", B.left + 4, B.top - 2, { size: 11 });
      const ref = S.grow === "4" ? null : S.grow === "2" ? 3 : 4;    // amortised constants: 3 for ×2, 1 + 1/(r−1)·r ≈ 4 for ×1.5 (bounded by 1 + r/(r−1))
      clip(k, B, () => {
        if (ref) { k.strokeStyle = alpha(C.ink, 0.45); k.setLineDash([5, 4]); k.lineWidth = 1.3; k.beginPath(); k.moveTo(B.X(0), B.Y(0)); k.lineTo(B.X(N), B.Y(ref * N)); k.stroke(); k.setLineDash([]); }
        else { k.strokeStyle = alpha(C.ink, 0.45); k.setLineDash([5, 4]); k.lineWidth = 1.3; k.beginPath(); for (let x = 0; x <= N; x++) { const y = x + x * x / 8; x ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); } k.stroke(); k.setLineDash([]); }
        k.strokeStyle = col[0]; k.lineWidth = 2.4; k.beginPath(); st.hist.forEach((v, i) => { i ? k.lineTo(B.X(i), B.Y(v)) : k.moveTo(B.X(i), B.Y(v)); }); k.stroke();
      });
      label(k, ref ? `dashed: ${ref}n` : "dashed: n + n²/8", B.left + B.width - 4, B.top + 12, { align: "right", size: 11 });
      const am = st.size ? st.total / st.size : 0;
      out.innerHTML = `growth ${S.grow === "4" ? "+4 slots" : "×" + S.grow} · appends <b>${st.size}</b> · total work <b>${st.total}</b> (${st.copies} copies) · per append <b>${am.toFixed(2)}</b>` +
        (S.grow === "2" ? " · never above 3: doubling makes append amortised O(1)" : S.grow === "1.5" ? " · bounded by 1 + r/(r−1) = 4 for r = 1.5: less spare space, a bit more copying" : " · grows like n/8: adding a constant makes append Θ(n) amortised");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- arrays playground: a ring buffer used as a deque ----------
  L.register("cs-ring-buffer", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    let cap = 8, buf = [null, null, null, null, null, 1, 2, 3], head = 5, size = 3, next = 4, msg = "three items, stored from slot 5: push at either end";
    const grow = () => { const nb = new Array(cap * 2).fill(null); for (let i = 0; i < size; i++) nb[i] = buf[(head + i) % cap]; buf = nb; cap *= 2; head = 0; msg = `full: copied ${size} items into a new ring of ${cap} slots, unrolled so the head is at 0`; };
    wire(root, {}, {
      pushback: () => { if (size === cap) grow(); else msg = ""; buf[(head + size) % cap] = next++; size++; msg = msg || `wrote at slot (head + size) mod ${cap}`; },
      pushfront: () => { if (size === cap) grow(); else msg = ""; head = (head - 1 + cap) % cap; buf[head] = next++; size++; msg = msg || `head moved back one slot, mod ${cap}`; },
      popfront: () => { if (!size) { msg = "empty"; return; } msg = `popped ${buf[head]} from the front`; buf[head] = null; head = (head + 1) % cap; size--; },
      popback: () => { if (!size) { msg = "empty"; return; } const t = (head + size - 1) % cap; msg = `popped ${buf[t]} from the back`; buf[t] = null; size--; },
      reset: () => { cap = 8; buf = new Array(8).fill(null); head = 0; size = 0; next = 1; msg = "reset"; },
    });
    function draw() {
      const nr = narrowOf(cv), P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.5 }), k = P.k, col = palette();
      // ring
      if (P.narrow) { const h = (P.H - 26) * 0.66; P.a = { x: 0, y: 0, w: P.W, h }; P.b = { x: 0, y: h + 26, w: P.W, h: P.H - 26 - h }; }
      const pa = P.a, avail = Math.min(pa.w, pa.h - 24), th = Math.min(34, 0.8 * (avail / 2 - 30) * 2 * Math.PI / cap), R = avail / 2 - th / 2 - 22, cx = pa.x + pa.w / 2, cy = pa.y + 24 + (pa.h - 24) / 2;
      label(k, "the ring (logical view)", pa.x + 4, pa.y + 14, { size: 11.5, color: C.ink });
      for (let i = 0; i < cap; i++) {
        const ang = -Math.PI / 2 + i / cap * 2 * Math.PI, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
        const live = buf[i] !== null, isH = i === head && size, isT = i === (head + size) % cap;
        cell(k, x - th / 2, y - th / 2, th, th, live ? alpha(C.data, 0.4) : alpha(C.ink, 0.03), isH ? C.accent : alpha(C.line, 1), live ? buf[i] : null);
        if (isH) label(k, "head", cx + (R + th * 0.9) * Math.cos(ang), cy + (R + th * 0.9) * Math.sin(ang) + 4, { align: "center", size: 10.5, color: C.accent });
        else if (isT && size < cap) label(k, "tail", cx + (R + th * 0.9) * Math.cos(ang), cy + (R + th * 0.9) * Math.sin(ang) + 4, { align: "center", size: 10.5, color: col[0] });
      }
      // physical array
      const pb = P.b, cw = Math.min(36, (pb.w - 10) / cap), oy = pb.y + pb.h / 2 - 10;
      label(k, "the same slots in memory (physical view)", pb.x + 4, pb.y + 14, { size: 11.5, color: C.ink });
      for (let i = 0; i < cap; i++) {
        const x = pb.x + 4 + i * cw, live = buf[i] !== null;
        cell(k, x + 1, oy, cw - 2, 30, live ? alpha(C.data, 0.4) : alpha(C.ink, 0.03), i === head && size ? C.accent : alpha(C.line, 1), live ? buf[i] : null);
        if (cw >= 18 || i % 2 === 0) label(k, String(i), x + cw / 2, oy + 44, { align: "center", size: 10 });
      }
      const wraps = size && head + size > cap;
      label(k, wraps ? "the live items wrap past the end: no copying needed" : "", pb.x + 4, oy + 66, { size: 11 });
      out.innerHTML = `capacity <b>${cap}</b> · size <b>${size}</b> · head <b>${head}</b> · tail = (head + size) mod cap = <b>${(head + size) % cap}</b> · ${msg}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- amortised tour: actual cost, potential and amortised cost ----------
  L.register("cs-potential", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ds: "counter", play: false, seed: 1 };
    let st, acc = 0;
    function reset() {
      const r = rng(S.seed * 17 + 3);
      st = { ops: [], bits: new Array(10).fill(0), size: 0, cap: 0, stack: 0, r };
    }
    function phi() { return S.ds === "counter" ? st.bits.reduce((s, b) => s + b, 0) : S.ds === "array" ? Math.max(0, 2 * st.size - st.cap) : st.stack; }
    function op() {
      if (st.ops.length >= 64) return;
      const p0 = phi(); let c = 0, name = "";
      if (S.ds === "counter") { let i = 0; while (i < st.bits.length && st.bits[i] === 1) { st.bits[i] = 0; c++; i++; } if (i < st.bits.length) { st.bits[i] = 1; c++; } name = "increment"; }
      else if (S.ds === "array") { if (st.size === st.cap) { c += st.size; st.cap = Math.max(1, 2 * st.cap); } st.size++; c += 1; name = "append"; }
      else { const r = st.r(); if (st.stack > 0 && r < 0.25) { const kk = Math.min(st.stack, 1 + Math.floor(st.r() * 6)); st.stack -= kk; c = kk; name = `multipop(${kk})`; } else { st.stack++; c = 1; name = "push"; } }
      const p1 = phi(); st.ops.push({ c, a: c + p1 - p0, phi: p1, name });
    }
    const warm = () => { reset(); for (let i = 0; i < 12; i++) op(); };
    warm();
    wire(root, S, { op: () => op(), op8: () => { for (let i = 0; i < 8; i++) op(); }, reset: () => { S.seed++; reset(); }, play: () => { S.play = !S.play; setPlay(root, S.play); } }, warm);
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 260) { acc = 0; op(); if (st.ops.length >= 64) { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.46), col = palette();
      // the state
      const sh = 54; label(k, "state", 8, 14, { size: 11.5, color: C.ink });
      if (S.ds === "counter") {
        const cw = Math.min(30, (W - 16) / 10); st.bits.slice().reverse().forEach((b, i) => cell(k, 8 + i * cw, 22, cw - 3, 26, b ? alpha(C.data, 0.5) : alpha(C.ink, 0.03), alpha(C.line, 1), b, C.ink));
        nr ? label(k, "Φ = number of 1 bits", 60, 14, { size: 11 }) : label(k, "Φ = number of 1 bits", 8 + 10 * cw + 8, 40, { size: 11 });
      } else if (S.ds === "array") {
        const cap = Math.max(1, st.cap), cw = Math.min(18, (W - (nr ? 16 : 180)) / Math.max(cap, 16));
        for (let i = 0; i < cap; i++) cell(k, 8 + i * cw, 22, cw - 1.5, 26, i < st.size ? alpha(C.data, 0.5) : alpha(C.ink, 0.03), alpha(C.line, 1));
        nr ? label(k, "Φ = 2·size − capacity", 60, 14, { size: 11 }) : label(k, "Φ = 2·size − capacity", Math.min(8 + cap * cw + 8, W - 150), 40, { size: 11 });
      } else {
        const cw = Math.min(14, (W - (nr ? 16 : 180)) / 40); for (let i = 0; i < st.stack; i++) cell(k, 8 + i * cw, 22, cw - 1.5, 26, alpha(C.data, 0.5), alpha(C.line, 1));
        nr ? label(k, `Φ = stack size = ${st.stack}`, 60, 14, { size: 11 }) : label(k, `Φ = stack size = ${st.stack}`, Math.min(8 + st.stack * cw + 8, W - 150), 40, { size: 11 });
      }
      // bars of actual cost per operation, amortised cost as dots, potential as a line
      const N = Math.max(16, st.ops.length), mx = Math.max(4, ...st.ops.map(o => Math.max(o.c, o.phi, o.a)));
      const lg = nr ? 14 : 0, B = box(0, N, 0, mx * 1.1, 40, sh + 24 + lg, W - 52, H - sh - 60 - lg);
      axes(k, B, { xs: [0, Math.round(N / 2), N], ys: [0, Math.round(mx / 2), mx], xl: "operation →", yl: "", grid: true });
      const bw = B.width / N;
      st.ops.forEach((o, i) => { k.fillStyle = alpha(col[0], 0.55); const y = B.Y(o.c); k.fillRect(B.X(i) + 1, y, Math.max(1, bw - 2), B.Y(0) - y); });
      k.strokeStyle = col[2]; k.lineWidth = 2; k.beginPath(); st.ops.forEach((o, i) => { const x = B.X(i + 0.5), y = B.Y(o.phi); i ? k.lineTo(x, y) : k.moveTo(x, y); }); k.stroke();
      st.ops.forEach((o, i) => dot(k, B.X(i + 0.5), B.Y(Math.max(0, o.a)), 3.5, C.accent, C.panel, 1));
      if (nr) { label(k, "bars: actual cost · line: Φ", 8, B.top - 22, { size: 11 }); label(k, "orange dots: amortised = actual + ΔΦ", 8, B.top - 8, { size: 11 }); }
      else label(k, "bars: actual cost · orange dots: amortised = actual + ΔΦ · line: Φ", B.left + 4, B.top - 8, { size: 11 });
      const ta = st.ops.reduce((s, o) => s + o.a, 0), tc = st.ops.reduce((s, o) => s + o.c, 0), last = st.ops[st.ops.length - 1];
      const bound = S.ds === "counter" ? 2 : S.ds === "array" ? 3 : 2;
      out.innerHTML = `${st.ops.length} operations · total actual <b>${tc}</b> ≤ total amortised <b>${ta}</b> (the gap is the final Φ = ${phi()}, and Φ started at 0) · every amortised cost ≤ <b>${bound}</b>` + (last ? ` · last: ${last.name}, actual ${last.c}, amortised ${last.a}` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- hash tables: chaining and linear probing at a chosen load factor ----------
  L.register("cs-hashing", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 64, alpha: 0.6, mode: "chain", hash: "random", seed: 1 };
    knobs(root, S, 2);
    wire(root, S, { reseed: () => { S.seed++; } });
    let cache = null;
    function build() {
      const m = Math.round(S.m), n = Math.min(Math.round(S.alpha * m), S.mode === "probe" ? m - 1 : 4 * m), key = `${m}|${n}|${S.mode}|${S.hash}|${S.seed}`;
      if (cache && cache.key === key) return cache;
      const r = rng(S.seed * 97 + 11);
      // keys: multiples of 8 (think of aligned addresses), so "k mod m" with m a power of two is a bad hash
      const keys = []; const seen = new Set(); while (keys.length < n) { const x = 8 * (1 + Math.floor(r() * 50000)); if (!seen.has(x)) { seen.add(x); keys.push(x); } }
      const a = 1 + 2 * Math.floor(r() * 1e6), b = Math.floor(r() * 1e6), p = 2147483647;
      const h = x => S.hash === "random" ? Number((BigInt(a) * BigInt(x) + BigInt(b)) % BigInt(p)) % m : x % m;
      let res;
      if (S.mode === "chain") {
        const ch = Array.from({ length: m }, () => []); keys.forEach(x => ch[h(x)].push(x));
        const succ = ch.reduce((s, c) => s + c.length * (c.length + 1) / 2, 0) / Math.max(1, n);
        const uns = ch.reduce((s, c) => s + c.length, 0) / m;
        res = { ch, succ, uns, longest: Math.max(...ch.map(c => c.length)) };
      } else {
        const T = new Array(m).fill(null), disp = new Array(m).fill(0); let tot = 0;
        keys.forEach(x => { let i = h(x), d = 0; while (T[i] !== null) { i = (i + 1) % m; d++; } T[i] = x; disp[i] = d; tot += d + 1; });
        let uns = 0; for (let s = 0; s < m; s++) { let i = s, c = 1; while (T[i] !== null) { i = (i + 1) % m; c++; } uns += c; } uns /= m;
        let run = 0, longest = 0; for (let i = 0; i < 2 * m; i++) { if (T[i % m] !== null) { run++; longest = Math.max(longest, Math.min(run, m)); } else run = 0; }
        res = { T, disp, succ: tot / Math.max(1, n), uns, longest };
      }
      return (cache = { key, n, m, ...res });
    }
    function draw() {
      const om = root.querySelector('[data-out="m"]'); if (om) om.textContent = String(Math.round(S.m));
      const d = build(), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.75 : 0.3), col = palette(), m = d.m, al = d.n / m;
      const ox = 8, cw = (W - 16) / m, base = H - 30;
      if (S.mode === "chain") {
        const mx = Math.max(4, d.longest), u = Math.min(nr ? 14 : 24, (base - 34) / mx);
        d.ch.forEach((c, i) => { c.forEach((_, j) => { cell(k, ox + i * cw + 0.5, base - (j + 1) * u, Math.max(1, cw - 1), u - 1.5, alpha(j === 0 ? col[0] : C.accent, j === 0 ? 0.55 : 0.4 + Math.min(0.5, j * 0.1)), null); }); });
        label(k, nr ? "column = slot · block = key in its chain" : "each column is a slot; each block is a key in that slot's chain", ox, 14, { size: 11 });
      } else {
        const mxd = Math.max(1, ...d.disp), u = Math.min(30, base - 50);
        for (let i = 0; i < m; i++) {
          const full = d.T[i] !== null, t = full ? d.disp[i] / Math.max(4, mxd) : 0;
          k.fillStyle = full ? (d.disp[i] === 0 ? alpha(col[0], 0.55) : alpha(C.accent, 0.35 + 0.6 * Math.min(1, t))) : alpha(C.ink, 0.04);
          k.fillRect(ox + i * cw + 0.5, base - u, Math.max(1, cw - 1), u);
          if (full && d.disp[i] > 0) { const hgt = Math.min(base - u - 38, d.disp[i] * 4); k.fillStyle = alpha(C.accent, 0.8); k.fillRect(ox + i * cw + cw * 0.3, base - u - hgt - 2, Math.max(1, cw * 0.4), hgt); }
        }
        if (nr) { label(k, "teal: key in its home slot", ox, 14, { size: 11 }); label(k, "orange: pushed along (stalk = how far)", ox, 28, { size: 11 }); }
        else label(k, "slots in a row · teal: key in its home slot · orange: pushed along (stalk = how far)", ox, 14, { size: 11 });
      }
      label(k, "0", ox, base + 16, { size: 10 }); label(k, String(m - 1), ox + W - 16, base + 16, { size: 10, align: "right" });
      const thS = S.mode === "chain" ? 1 + al / 2 : 0.5 * (1 + 1 / (1 - al)), thU = S.mode === "chain" ? al : 0.5 * (1 + 1 / (1 - al) ** 2);
      out.innerHTML = `${d.n} keys in ${m} slots: load α = <b>${al.toFixed(2)}</b> · ${S.mode === "chain" ? "chaining" : "linear probing"}, ${S.hash === "random" ? "random hash from a universal family" : "h(k) = k mod m on keys that are multiples of 8"}<br>` +
        `successful search: <b>${d.succ.toFixed(2)}</b> probes (theory ${thS.toFixed(2)}) · unsuccessful: <b>${d.uns.toFixed(2)}</b> ${S.mode === "chain" ? "keys scanned" : "probes"} (theory ${thU.toFixed(2)}) · longest ${S.mode === "chain" ? "chain" : "cluster"} <b>${d.longest}</b>` +
        (S.hash !== "random" ? " · <b>the bad hash only ever uses every 8th slot</b>, so the effective load is 8α" : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
