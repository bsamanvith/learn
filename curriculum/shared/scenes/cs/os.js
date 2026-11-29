// Tour and playground figures for the operating-systems chapters: processes, scheduling, virtual memory,
// concurrency and file systems. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, label, knobs, wire, box, axes, path, curve, dot } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  function rbox(k, x, y, w, h, { fill = C.panel, stroke = alpha(C.ink, 0.4), lw = 1.2, r = 6 } = {}) {
    k.fillStyle = fill; k.strokeStyle = stroke; k.lineWidth = lw;
    k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); if (stroke) k.stroke();
  }
  function arrow(k, x0, y0, x1, y1, color, lw = 1.5, head = 6) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw;
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - head * Math.cos(a - 0.45), y1 - head * Math.sin(a - 0.45)); k.lineTo(x1 - head * Math.cos(a + 0.45), y1 - head * Math.sin(a + 0.45)); k.closePath(); k.fill();
  }
  function ints(root, S, keys) {
    const paint = () => keys.forEach(k => { const o = root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = String(Math.round(S[k])); });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", paint)); paint();
  }
  const violet = () => { try { return getComputedStyle(document.documentElement).getPropertyValue("--event-both").trim() || "#6b4c9a"; } catch { return "#6b4c9a"; } };
  const palette = () => [C.accent, C.data, C.class1, violet(), C.bad, C.muted];
  const hex = (v, d = 8) => "0x" + (v >>> 0).toString(16).padStart(d, "0");

  // ---------- Processes tour: fork() in a loop builds a binomial tree of processes ----------
  L.register("os-fork-tree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 3, shown: 3 };
    knobs(root, S, 0); ints(root, S, ["k"]);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.shown = 0; }));
    wire(root, S, { step: () => { S.shown = Math.min(S.k, S.shown + 1); }, reset: () => { S.shown = 0; }, all: () => { S.shown = S.k; } });
    function build() {
      const procs = [{ pid: 100, parent: null, born: -1, kids: [] }]; let next = 101;
      for (let s = 0; s < S.k; s++) { const alive = procs.filter(p => p.born < s); for (const p of alive) { const c = { pid: next++, parent: p, born: s, kids: [] }; p.kids.push(c); procs.push(c); } }
      // rows: a process, then its children latest-born first, each followed by its own subtree (no crossings)
      const rows = []; const visit = p => { rows.push(p); [...p.kids].sort((a, b) => b.born - a.born).forEach(visit); }; visit(procs[0]);
      return rows;
    }
    function draw() {
      const nr = narrowOf(cv), rows = build(), n = rows.length, cw0 = cv.clientWidth || 800;
      const { k, W, H } = fit(cv, nr ? Math.min(1.4, Math.max(0.5, (60 + n * 22) / cw0)) : Math.min(0.62, Math.max(0.22, (60 + n * 24) / cw0)));
      const left = nr ? 58 : 90, right = W - 16, top = 34, rh = Math.min(26, (H - top - 18) / n);
      const X = s => left + (s + 1) * (right - left) / (S.k + 1);
      for (let s = 0; s < S.k; s++) {
        const on = s < S.shown;
        label(k, `fork #${s + 1}`, X(s), 16, { align: "center", size: 11, color: on ? C.ink : alpha(C.muted, 0.6) });
        k.strokeStyle = alpha(C.ink, 0.1); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(X(s), 24); k.lineTo(X(s), H - 8); k.stroke(); k.setLineDash([]);
      }
      const col = palette();
      rows.forEach((p, r) => {
        const y = top + r * rh + rh / 2, visible = p.born < S.shown;
        if (!visible) return;
        const x0 = p.born < 0 ? left - 6 : X(p.born);
        k.strokeStyle = col[Math.max(0, p.born + 1) % col.length]; k.lineWidth = 2.5;
        k.beginPath(); k.moveTo(x0, y); k.lineTo(right, y); k.stroke();
        if (p.parent) { const pr = rows.indexOf(p.parent), py = top + pr * rh + rh / 2; k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 1.2; k.beginPath(); k.moveTo(x0, py); k.lineTo(x0, y); k.stroke(); dot(k, x0, py, 3.5, C.ink); }
        label(k, `pid ${p.pid}`, left - 10, y, { align: "right", base: "middle", size: rh < 16 ? 9.5 : 11, color: C.ink });
        if (rh >= 14) label(k, "hi", right - 4, y - 4, { align: "right", size: 10, color: C.muted });
      });
      const m = 2 ** S.shown;
      out.innerHTML = `<code>for (i = 0; i &lt; ${S.k}; i++) fork();</code> After ${S.shown} of ${S.k} forks there are <b>${m}</b> processes: every process alive at a fork, parent and children alike, makes one more copy. ${S.shown === S.k ? `Each runs the <code>printf</code> after the loop, so "hi" appears ${m} times.` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Processes playground: the quantum trade-off between context-switch overhead and response time ----------
  L.register("os-switch-cost", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lq: 0.5, cost: 20, n: 4 };
    knobs(root, S, 2); ints(root, S, ["cost", "n"]);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.25 : 0.42);
      const q = 10 ** S.lq, c = S.cost / 1000; // ms
      // timeline of n threads round robin for ~ a few quanta
      const tlH = nr ? 120 : 110, span = Math.max(3 * S.n * (q + c), 1e-3), tx0 = nr ? 8 : 40, tx1 = W - 12;
      label(k, nr ? `q = ${fmt(q, q < 1 ? 2 : 1)} ms, c = ${S.cost} µs, ${S.n} threads` : `round robin, quantum ${fmt(q, q < 1 ? 2 : 1)} ms, switch ${S.cost} µs, ${S.n} threads (grey = switching)`, tx0, 14, { size: 11, color: C.muted });
      const T = t => tx0 + (tx1 - tx0) * t / span, cols = palette();
      let t = 0, i = 0;
      while (t < span) {
        const th = i % S.n, y = 26 + (th % 6) * ((tlH - 30) / Math.min(6, S.n));
        const hh = Math.max(6, (tlH - 34) / Math.min(6, S.n) - 3);
        k.fillStyle = alpha(cols[th % cols.length], 0.75); k.fillRect(T(t), y, Math.max(1, T(t + q) - T(t)), hh);
        t += q; k.fillStyle = alpha(C.ink, 0.35); k.fillRect(T(t), 24, Math.max(1, T(t + c) - T(t)), tlH - 26); t += c; i++;
      }
      // efficiency and worst-case wait against the quantum
      const top = tlH + 22, B1 = box(-1, 2, 0, 1, nr ? 44 : 56, top + 28, nr ? W - 80 : W * 0.37, H - top - 66);
      const B2 = nr ? null : box(-1, 2, -1, 3, W * 0.55 + 20, top + 28, W * 0.37, H - top - 66);
      label(k, "CPU time doing useful work", B1.left, top + 12, { size: 11, color: C.muted });
      if (B2) label(k, "worst wait before running again (ms, log scale)", B2.left, top + 12, { size: 11, color: C.muted });
      axes(k, B1, { xs: [-1, 0, 1, 2], fx: v => ["0.1", "1", "10", "100"][v + 1] + " ms", ys: [0, 0.5, 1], fy: v => `${v * 100}%` });
      curve(k, B1, x => 10 ** x / (10 ** x + c), -1, 2, C.accent);
      dot(k, B1.X(S.lq), B1.Y(q / (q + c)), 5, C.accent);
      if (B2) {
        axes(k, B2, { xs: [-1, 0, 1, 2], fx: v => ["0.1", "1", "10", "100"][v + 1] + " ms", ys: [-1, 0, 1, 2, 3], fy: v => ["0.1", "1", "10", "100", "1000"][v + 1] });
        curve(k, B2, x => Math.log10((S.n - 1) * (10 ** x + c)), -1, 2, C.data);
        dot(k, B2.X(S.lq), B2.Y(Math.log10((S.n - 1) * (q + c))), 5, C.data);
      }
      out.innerHTML = `Useful fraction q/(q + c) = <b>${(100 * q / (q + c)).toFixed(1)}%</b>. A thread that just lost the CPU waits up to (n − 1)(q + c) = <b>${fmt((S.n - 1) * (q + c), 2)} ms</b> to run again. Short quanta feel responsive but waste time switching; long ones are efficient but sluggish. The direct cost of a switch is a few microseconds; refilling caches and the TLB afterwards can cost more.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Scheduling tour: a Gantt chart for FIFO, SJF, STCF and round robin ----------
  const JOBS = [{ n: "A", a: 0, b: 8 }, { n: "B", a: 1, b: 4 }, { n: "C", a: 2, b: 9 }, { n: "D", a: 3, b: 5 }];
  function schedule(jobs, policy, q = 2) {
    const left = jobs.map(j => j.b), first = jobs.map(() => null), done = jobs.map(() => null), segs = [];
    let t = 0, queue = [], cur = null, slice = 0; const arrived = new Set();
    const admit = () => jobs.forEach((j, i) => { if (j.a <= t && !arrived.has(i)) { arrived.add(i); queue.push(i); } });
    admit();
    while (done.some(d => d === null)) {
      if (cur === null || (policy === "stcf") || (policy === "rr" && slice >= q)) {
        if (cur !== null && left[cur] > 0) queue.push(cur);
        if (!queue.length) { t++; admit(); continue; }
        if (policy === "fifo" || policy === "rr") cur = queue.shift();
        else { queue.sort((x, y) => left[x] - left[y] || jobs[x].a - jobs[y].a); cur = queue.shift(); }
        if (policy === "sjf" && cur !== null) { /* non-preemptive: runs to completion */ }
        slice = 0;
      }
      if (first[cur] === null) first[cur] = t;
      const last = segs[segs.length - 1];
      if (last && last.j === cur && last.e === t) last.e = t + 1; else segs.push({ j: cur, s: t, e: t + 1 });
      left[cur]--; t++; slice++; admit();
      if (left[cur] === 0) { done[cur] = t; cur = null; }
      if (policy === "sjf" || policy === "fifo") { /* keep running cur until done */ }
    }
    return { segs, first, done };
  }
  L.register("os-gantt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { policy: "fifo", q: 2 };
    knobs(root, S, 0); ints(root, S, ["q"]);
    wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.74 : 0.34);
      const { segs, first, done } = schedule(JOBS, S.policy, S.q), end = Math.max(...done);
      const x0 = nr ? 14 : 40, x1 = W - 14, X = t => x0 + (x1 - x0) * t / 26, cols = palette();
      // arrivals
      label(k, nr ? "arrivals at 0, 1, 2, 3" : "arrivals", x0, 14, { size: 10.5, color: C.muted });
      JOBS.forEach((j, i) => { arrow(k, X(j.a), 20, X(j.a), 34, cols[i], 1.5, 4); if (!nr) label(k, j.n, X(j.a) + 4, 30, { size: 10.5, color: cols[i] }); });
      const gy = 44, gh = nr ? 34 : 38;
      segs.forEach(sg => { k.fillStyle = alpha(cols[sg.j], 0.78); k.fillRect(X(sg.s), gy, X(sg.e) - X(sg.s) - 1, gh); if (X(sg.e) - X(sg.s) > 14) label(k, JOBS[sg.j].n, (X(sg.s) + X(sg.e)) / 2, gy + gh / 2, { align: "center", base: "middle", size: 12, color: C.panel }); });
      for (let t = 0; t <= 26; t += 2) label(k, String(t), X(t), gy + gh + 14, { align: "center", size: 10, color: C.muted });
      // table
      const ty = gy + gh + 40, cw = (x1 - x0) / (nr ? 4.4 : 6);
      const head = nr ? ["job", "a · run", "turn.", "resp."] : ["job", "arrives", "runs for", "finishes", "turnaround", "response"];
      head.forEach((h, c) => label(k, h, x0 + c * cw, ty, { size: 10.5, color: C.muted }));
      JOBS.forEach((j, i) => {
        const y = ty + 20 + i * 19, row = nr ? [j.n, `${j.a} · ${j.b}`, done[i] - j.a, first[i] - j.a] : [j.n, j.a, j.b, done[i], done[i] - j.a, first[i] - j.a];
        row.forEach((v, c) => label(k, String(v), x0 + c * cw, y, { size: 12, color: c === 0 ? cols[i] : C.ink }));
      });
      const tA = done.reduce((s, d, i) => s + d - JOBS[i].a, 0) / 4, rA = first.reduce((s, f, i) => s + f - JOBS[i].a, 0) / 4;
      const avgY = ty + 20 + 4 * 19 + 4;
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(x0, avgY - 14); k.lineTo(x1, avgY - 14); k.stroke();
      label(k, "average", x0, avgY, { size: 12, color: C.muted });
      label(k, tA.toFixed(2), x0 + (nr ? 2 : 4) * cw, avgY, { size: 12, color: C.ink });
      label(k, rA.toFixed(2), x0 + (nr ? 3 : 5) * cw, avgY, { size: 12, color: C.ink });
      const note = { fifo: "First come, first served: the long job A makes everyone wait (the convoy effect).", sjf: "Shortest job first, non-preemptive: once A starts it finishes, then the shortest waiting job runs.", stcf: "Shortest time-to-completion first: a newly arrived shorter job preempts. This minimises average turnaround.", rr: `Round robin with quantum ${S.q}: everyone gets a turn quickly (low response time), but every job finishes late.` }[S.policy];
      out.innerHTML = `${note} Average turnaround <b>${tA.toFixed(2)}</b>, average response <b>${rA.toFixed(2)}</b>, all done at ${end}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Scheduling playground: an M/M/1 queue, simulated live against the formula ----------
  L.register("os-mm1", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { rho: 0.7, speed: 1 };
    knobs(root, S, 2);
    let r, now, nextArr, nextDep, queue, trace, done, sumT, pts;
    const exp = rate => -Math.log(1 - r()) / rate;
    const reset = () => { r = L.rng(11); now = 0; nextArr = exp(S.rho); nextDep = Infinity; queue = []; trace = []; done = 0; sumT = 0; };
    pts = new Map(); reset();
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { if (el.dataset.k === "rho") reset(); }));
    wire(root, S, { reset: () => { reset(); pts = new Map(); } });
    function advance(until) {
      while (Math.min(nextArr, nextDep) <= until) {
        if (nextArr <= nextDep) { now = nextArr; queue.push(now); if (queue.length === 1) nextDep = now + exp(1); nextArr = now + exp(S.rho); }
        else { now = nextDep; const a = queue.shift(); done++; sumT += now - a; nextDep = queue.length ? now + exp(1) : Infinity; }
        trace.push([now, queue.length]);
      }
      now = until; while (trace.length > 2 && trace[0][0] < now - 200) trace.shift();
      if (done > 50) pts.set(S.rho.toFixed(2), sumT / done);
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.2 : 0.4);
      const top = 34, h1 = nr ? H * 0.42 : H - 60, w1 = nr ? W - 70 : W * 0.5;
      const maxQ = Math.max(8, ...trace.map(p => p[1]));
      const B = box(now - 200, now, 0, maxQ, 50, top, w1, h1 - top - 20);
      label(k, "jobs in the system, last 200 time units", 50, top - 14, { size: 11, color: C.muted });
      axes(k, B, { ys: [0, Math.round(maxQ / 2), maxQ] });
      const pp = []; let prev = trace.length ? trace[0][1] : 0;
      trace.forEach(([t, q]) => { pp.push([Math.max(t, now - 200), prev]); pp.push([Math.max(t, now - 200), q]); prev = q; }); pp.push([now, prev]);
      path(k, B, pp, C.data, 1.6);
      const B2 = box(0, 1, 0, 20, nr ? 50 : W * 0.6 + 30, nr ? h1 + 40 : top, nr ? W - 70 : W * 0.36, nr ? H - h1 - 76 : h1 - top - 20);
      label(k, "mean time in system against ρ", B2.left, B2.top - 14, { size: 11, color: C.muted });
      axes(k, B2, { xs: [0, 0.5, 1], ys: [0, 10, 20], fx: v => `ρ=${v}` });
      curve(k, B2, x => 1 / (1 - x), 0, 0.97, C.accent, 2);
      pts.forEach((v, key) => dot(k, B2.X(+key), B2.Y(Math.min(v, 20)), 4, alpha(C.data, 0.8)));
      dot(k, B2.X(S.rho), B2.Y(Math.min(20, 1 / (1 - S.rho))), 6, null, C.ink, 1.5);
      const sim = done ? sumT / done : NaN;
      out.innerHTML = `Arrivals at rate λ = ρ = ${S.rho.toFixed(2)}, service at rate μ = 1, one server. Theory: mean time in system 1/(μ − λ) = <b>${(1 / (1 - S.rho)).toFixed(2)}</b>; simulated over ${done} jobs: <b>${isFinite(sim) ? sim.toFixed(2) : "—"}</b>. Dots: your earlier runs. Waiting explodes as ρ → 1.`;
    }
    let last = 0;
    return { el: root, tick(dt) { advance(now + dt / 1000 * 25 * S.speed); draw(); void last; } };
  });

  // ---------- Virtual memory tour: a two-level page-table walk with a TLB ----------
  L.register("os-page-walk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const seq = [0x00403a10, 0x00403a14, 0x00403a18, 0x0040410c, 0x00403a1c, 0x7ffde2c8, 0x00404110, 0x00403a20, 0x10002000, 0x00403a24];
    let i = -1, tlb = [], last = null, hits = 0, misses = 0;
    const pfn = vpn => ((vpn * 2654435761) >>> 0) % 0x3ffff;
    const access = () => {
      i = (i + 1) % seq.length; const va = seq[i], vpn = va >>> 12, hit = tlb.includes(vpn);
      if (hit) { hits++; tlb.splice(tlb.indexOf(vpn), 1); } else { misses++; if (tlb.length >= 4) tlb.shift(); }
      tlb.push(vpn); last = { va, vpn, hit, pa: (pfn(vpn) << 12 | (va & 0xfff)) >>> 0 };
    };
    wire(root, {}, { next: access, reset: () => { i = -1; tlb = []; last = null; hits = misses = 0; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.34);
      const va = last ? last.va : seq[0], d = va >>> 22, t = (va >>> 12) & 0x3ff, off = va & 0xfff;
      // bits
      const bx = nr ? 8 : 30, bw = (nr ? W - 16 : W * 0.62) / 32, by = 26;
      label(k, `virtual address ${hex(va)}`, bx, 14, { size: 11, color: C.muted });
      const fields = [[0, 10, C.data, "directory index"], [10, 20, C.class1, "table index"], [20, 32, C.accent, "offset in page"]];
      for (let b = 0; b < 32; b++) {
        const bit = (va >>> (31 - b)) & 1, f = fields.find(f => b >= f[0] && b < f[1]);
        rbox(k, bx + b * bw, by, bw - 1, 20, { fill: alpha(f[2], 0.18), stroke: alpha(f[2], 0.6), lw: 1, r: 2 });
        label(k, String(bit), bx + b * bw + bw / 2 - 0.5, by + 10, { align: "center", base: "middle", size: nr ? 8.5 : 10.5, color: C.ink });
      }
      fields.forEach(([a, b, col, nm], j) => label(k, nr ? ["dir", "table", "offset"][j] + ` = ${[d, t, off][j]}` : `${nm} = ${[d, t, off][j]}`, bx + (a + b) / 2 * bw, by + 36, { align: "center", size: nr ? 9.5 : 11, color: col }));
      // walk
      const wy = by + 62, boxW = nr ? (W - 40) / 3 : W * 0.17, gap = nr ? 12 : W * 0.05, bh = nr ? 120 : H - wy - 30;
      const names = ["page directory", "page table", "physical page"], cols = [C.data, C.class1, C.accent];
      for (let j = 0; j < 3; j++) {
        const x = bx + j * (boxW + gap), skip = last && last.hit && j < 2;
        rbox(k, x, wy, boxW, bh, { fill: skip ? alpha(C.ink, 0.03) : C.panel, stroke: skip ? alpha(C.ink, 0.15) : alpha(C.ink, 0.4) });
        label(k, names[j], x + boxW / 2, wy + 14, { align: "center", size: nr ? 9.5 : 11, color: skip ? alpha(C.muted, 0.6) : C.muted });
        const ey = wy + 28 + (j === 0 ? d : j === 1 ? t : off) / (j === 2 ? 4096 : 1024) * (bh - 44);
        k.fillStyle = alpha(cols[j], skip ? 0.15 : 0.55); k.fillRect(x + 6, ey, boxW - 12, 9);
        if (j < 2) arrow(k, x + boxW - 6, ey + 4, x + boxW + gap - 2, wy + 30, alpha(C.ink, skip ? 0.15 : 0.6), 1.3, 5);
        label(k, j === 2 ? `byte ${off}` : `entry ${j === 0 ? d : t}`, x + boxW / 2, wy + bh - 8, { align: "center", size: nr ? 9.5 : 10.5, color: C.ink });
      }
      // TLB
      const tx = nr ? bx : bx + 3 * (boxW + gap) + 10, ty = nr ? wy + bh + 26 : wy;
      label(k, "TLB (4 entries)", tx, ty, { size: 11, color: C.muted });
      tlb.forEach((v, j) => { const hot = last && v === last.vpn; rbox(k, tx + (nr ? j * ((W - 16) / 4) : 0), ty + 8 + (nr ? 0 : j * 26), nr ? (W - 16) / 4 - 6 : W - tx - 16, 22, { fill: hot ? alpha(last.hit ? C.good : C.bad, 0.2) : C.panel, stroke: alpha(C.ink, 0.3), r: 3 }); label(k, nr ? `${hex(v, 5)}` : `page ${hex(v, 5)} → frame ${hex(pfn(v), 5)}`, tx + (nr ? j * ((W - 16) / 4) + 4 : 6), ty + 23 + (nr ? 0 : j * 26), { size: nr ? 9 : 10.5, color: C.ink }); });
      out.innerHTML = last ? `${last.hit ? `<b>TLB hit</b>: the translation was cached, so no page-table reads.` : `<b>TLB miss</b>: the hardware reads the directory entry, then the table entry (two extra memory accesses), then caches the translation.`} Physical address ${hex(last.pa)}. So far ${hits} hit${hits === 1 ? "" : "s"}, ${misses} miss${misses === 1 ? "" : "es"}: neighbouring accesses share a page, so most hit.` : `A 32-bit address with 4 KiB pages: 10 bits pick a directory entry, 10 bits a page-table entry, 12 bits the byte. Press <b>Next access</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Virtual memory playground: page replacement policies and Belady's anomaly ----------
  const REFS = { belady: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], loop: [1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5], local: [1, 2, 1, 3, 1, 2, 4, 2, 1, 5, 1, 2, 6, 2, 1, 3] };
  function replace(refs, frames, policy) {
    let mem = [], faults = 0, used = new Map(), ref = new Map(), hand = 0; const rows = [];
    refs.forEach((p, t) => {
      let fault = false;
      if (mem.includes(p)) { used.set(p, t); ref.set(p, 1); }
      else {
        fault = true; faults++;
        if (mem.length < frames) mem.push(p);
        else {
          let v;
          if (policy === "fifo") v = 0;
          else if (policy === "lru") v = mem.reduce((b, q, j) => used.get(q) < used.get(mem[b]) ? j : b, 0);
          else if (policy === "opt") v = mem.reduce((b, q, j) => { const nq = refs.indexOf(q, t + 1), nb = refs.indexOf(mem[b], t + 1); return (nq < 0 ? 1e9 : nq) > (nb < 0 ? 1e9 : nb) ? j : b; }, 0);
          else { while (ref.get(mem[hand % frames])) { ref.set(mem[hand % frames], 0); hand++; } v = hand % frames; hand++; }
          if (policy === "fifo") { mem.shift(); mem.push(p); } else mem[v] = p;
        }
        used.set(p, t); ref.set(p, 1);
      }
      rows.push({ mem: mem.slice(), fault });
    });
    return { faults, rows };
  }
  L.register("os-page-replace", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { refs: "belady", policy: "fifo", frames: 3 };
    knobs(root, S, 0); ints(root, S, ["frames"]);
    wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.3 : 0.25);
      const refs = REFS[S.refs], { rows, faults } = replace(refs, S.frames, S.policy);
      const gw = nr ? W - 16 : W * 0.6, cw = Math.min(40, (gw - 30) / refs.length), gx = 8 + 30, gy = 30, ch = nr ? 20 : 24;
      label(k, "page", 8, gy - 8, { size: 10, color: C.muted });
      refs.forEach((p, t) => {
        const x = gx + t * cw, rw = rows[t];
        label(k, String(p), x + cw / 2, gy - 8, { align: "center", size: 12, color: C.ink });
        for (let f = 0; f < S.frames; f++) {
          const v = rw.mem[f], isNew = rw.fault && v === p;
          rbox(k, x + 1, gy + f * ch, cw - 2, ch - 2, { fill: isNew ? alpha(C.bad, 0.25) : C.panel, stroke: alpha(C.ink, 0.2), lw: 1, r: 2 });
          if (v != null) label(k, String(v), x + cw / 2, gy + f * ch + ch / 2 - 1, { align: "center", base: "middle", size: 11.5, color: C.ink });
        }
        label(k, rw.fault ? "✗" : "✓", x + cw / 2, gy + S.frames * ch + 12, { align: "center", size: 11, color: rw.fault ? C.bad : C.good });
      });
      for (let f = 0; f < S.frames; f++) label(k, `f${f}`, 8, gy + f * ch + ch / 2, { base: "middle", size: 10, color: C.muted });
      // faults vs frames, all policies
      const B = nr ? box(1, 6, 0, refs.length, 40, gy + 6 * ch + 48, W - 60, H - (gy + 6 * ch + 48) - 34) : box(1, 6, 0, refs.length, W * 0.68 + 20, 34, W * 0.29, H - 78);
      label(k, "page faults against frames", B.left, B.top - 14, { size: 11, color: C.muted });
      k.strokeStyle = alpha(C.ink, 0.25); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(S.frames), B.top); k.lineTo(B.X(S.frames), B.top + B.height); k.stroke(); k.setLineDash([]);
      axes(k, B, { xs: [1, 2, 3, 4, 5, 6], ys: [0, Math.round(refs.length / 2), refs.length] });
      const pol = [["fifo", C.bad, "FIFO"], ["lru", C.data, "LRU"], ["clock", C.class1, "clock"], ["opt", C.ink, "OPT"]];
      pol.forEach(([p, col, nm], j) => {
        const pts = [1, 2, 3, 4, 5, 6].map(f => [f, replace(refs, f, p).faults]);
        path(k, B, pts.map(([f, v]) => [f, v + (j - 1.5) * 0.12]), col, p === S.policy ? 2.6 : 1.3, p === "opt" ? [5, 4] : null);
        pts.forEach(([f, v]) => dot(k, B.X(f), B.Y(v + (j - 1.5) * 0.12), p === S.policy ? 3.5 : 2, col));
        label(k, nm, B.left + B.width - 2, B.top + 4 + j * 14, { align: "right", size: 10.5, color: col });
      });
      const fifo3 = replace(refs, 3, "fifo").faults, fifo4 = replace(refs, 4, "fifo").faults;
      out.innerHTML = `${S.policy.toUpperCase()} with ${S.frames} frames: <b>${faults}</b> faults on ${refs.length} references.` + (S.refs === "belady" ? ` Belady's anomaly: FIFO makes ${fifo3} faults with 3 frames but ${fifo4} with 4. LRU and OPT never get worse with more memory.` : S.refs === "loop" ? ` A loop over 5 pages with fewer than 5 frames is LRU's worst case: it always evicts the page needed next.` : ` With locality, LRU and clock come close to OPT, the clairvoyant optimum.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Concurrency tour: two threads incrementing a shared counter, interleaved by hand ----------
  L.register("os-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lock: "off" };
    const progs = { off: ["r = count", "r = r + 1", "count = r"], on: ["lock(m)", "r = count", "r = r + 1", "count = r", "unlock(m)"] };
    let st; const reset = () => { st = { count: 0, pc: [0, 0], r: [null, null], holder: null, log: [] }; };
    reset();
    const step = th => {
      const P = progs[S.lock]; if (st.pc[th] >= P.length) return;
      const ins = P[st.pc[th]];
      if (ins === "lock(m)") { if (st.holder !== null && st.holder !== th) { st.log.push(`T${th} blocks: T${st.holder} holds the lock`); return; } st.holder = th; }
      else if (ins === "unlock(m)") st.holder = null;
      else if (ins === "r = count") st.r[th] = st.count;
      else if (ins === "r = r + 1") st.r[th]++;
      else if (ins === "count = r") st.count = st.r[th];
      st.log.push(`T${th}: ${ins}`); st.pc[th]++;
    };
    wire(root, S, { t0: () => step(0), t1: () => step(1), reset, bad: () => { reset(); [0, 1, 0, 1, 0, 1, 0, 1, 0, 1].forEach(step); } }, () => reset());
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.27);
      const P = progs[S.lock], colW = nr ? (W - 24) / 2 : W * 0.25, lh = 22;
      [0, 1].forEach(th => {
        const x = 12 + th * (colW + 12);
        label(k, `thread ${th}  (r = ${st.r[th] ?? "–"})`, x, 18, { size: 11.5, color: th ? C.data : C.accent });
        P.forEach((ins, j) => {
          const y = 34 + j * lh, cur = st.pc[th] === j, doneI = st.pc[th] > j;
          if (cur) { k.fillStyle = alpha(th ? C.data : C.accent, 0.16); k.fillRect(x - 4, y, colW, lh - 2); }
          label(k, ins, x, y + lh * 0.65, { size: 12.5, color: doneI ? alpha(C.ink, 0.45) : C.ink });
        });
      });
      const sx = nr ? 12 : W * 0.56, sy = nr ? 34 + P.length * lh + 20 : 18;
      label(k, "shared memory", sx, sy, { size: 11, color: C.muted });
      rbox(k, sx, sy + 8, 150, 36, { fill: C.panel });
      label(k, `count = ${st.count}`, sx + 10, sy + 31, { size: 14, color: C.ink });
      if (S.lock === "on") label(k, `lock: ${st.holder === null ? "free" : "held by T" + st.holder}`, sx + 165, sy + 31, { size: 12, color: C.muted });
      st.log.slice(nr ? -4 : -6).forEach((s, j) => label(k, s, sx, sy + 68 + j * 18, { size: 11, color: C.muted }));
      const fin = st.pc.every(p => p >= P.length);
      out.innerHTML = fin ? (st.count === 2 ? `Both threads finished and <b>count = 2</b>, correct.` : `Both threads finished but <b>count = ${st.count}</b>: one increment was lost. Both read 0 before either wrote.`) + (S.lock === "off" ? ` Of the 20 possible interleavings, 18 lose an update: only running one thread entirely before the other is safe.` : ` With the lock, every interleaving gives 2.`) : `Click the two threads' buttons in any order to interleave their steps. Try to make an increment disappear.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Concurrency playground: dining philosophers, deadlock and two fixes ----------
  L.register("os-philosophers", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { strategy: "naive", speed: 1 };
    const N = 5; let r, ph, forks, meals, steps, dead, acc = 0, seed = 1;
    const reset = () => { r = L.rng(seed++); ph = [...Array(N)].map(() => ({ st: "think", hold: [] })); forks = Array(N).fill(null); meals = Array(N).fill(0); steps = 0; dead = false; };
    reset();
    wire(root, S, { reset }, reset);
    const firstFork = i => S.strategy === "ordered" ? Math.min(i, (i + 1) % N) : i, secondFork = i => S.strategy === "ordered" ? Math.max(i, (i + 1) % N) : (i + 1) % N;
    function act() {
      if (dead) return;
      const i = Math.floor(r() * N), p = ph[i];
      if (p.st === "think") { if (r() < 0.6) { if (S.strategy === "waiter" && ph.filter(q => q.st !== "think").length >= N - 1) return; p.st = "hungry"; } }
      else if (p.st === "hungry") {
        const f = p.hold.length === 0 ? firstFork(i) : secondFork(i);
        if (forks[f] === null) { forks[f] = i; p.hold.push(f); if (p.hold.length === 2) p.st = "eat"; }
      } else if (p.st === "eat") { if (r() < 0.5) { meals[i]++; p.hold.forEach(f => forks[f] = null); p.hold = []; p.st = "think"; } }
      steps++;
      // deadlock: everyone hungry holding one fork and the fork each needs is held
      dead = ph.every((q, j) => q.st === "hungry" && q.hold.length === 1 && forks[secondFork(j)] !== null);
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.46);
      const cx = nr ? W / 2 : W * 0.3, cy = H / 2 + (nr ? -6 : 0), R = Math.min(W, H) * (nr ? 0.34 : 0.33);
      k.strokeStyle = alpha(C.ink, 0.2); k.lineWidth = 1.5; k.beginPath(); k.arc(cx, cy, R * 0.62, 0, 2 * Math.PI); k.stroke();
      const ang = i => -Math.PI / 2 + 2 * Math.PI * i / N;
      for (let f = 0; f < N; f++) {
        const a = ang(f + 0.5), h = forks[f];
        const rr = h === null ? R * 0.5 : R * 0.64, aa = h === null ? a : ang(h) + (f === h ? 0.28 : -0.28);
        const x = cx + rr * Math.cos(aa), y = cy + rr * Math.sin(aa);
        k.strokeStyle = h === null ? C.muted : C.ink; k.lineWidth = 3; k.beginPath(); k.moveTo(x - 7 * Math.cos(aa), y - 7 * Math.sin(aa)); k.lineTo(x + 7 * Math.cos(aa), y + 7 * Math.sin(aa)); k.stroke();
        label(k, `f${f}`, cx + R * 0.38 * Math.cos(a), cy + R * 0.38 * Math.sin(a), { align: "center", base: "middle", size: 10, color: C.muted });
      }
      ph.forEach((p, i) => {
        const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i));
        const col = p.st === "eat" ? C.good : p.st === "hungry" ? (dead ? C.bad : C.accent) : alpha(C.ink, 0.35);
        dot(k, x, y, 25, alpha(col, 0.25), col, 2);
        label(k, `P${i}`, x, y - 6, { align: "center", base: "middle", size: 12, color: C.ink });
        label(k, p.st, x, y + 8, { align: "center", base: "middle", size: 9.5, color: C.ink });
        label(k, `${meals[i]} meal${meals[i] === 1 ? "" : "s"}`, x, y + 39, { align: "center", size: 10, color: C.muted });
      });
      if (dead) { // the wait-for cycle
        k.strokeStyle = C.bad; k.lineWidth = 1.5; k.setLineDash([4, 3]);
        for (let i = 0; i < N; i++) { const a0 = ang(i), a1 = ang((i + 1) % N); arrow(k, cx + R * 0.85 * Math.cos(a0 + 0.25), cy + R * 0.85 * Math.sin(a0 + 0.25), cx + R * 0.85 * Math.cos(a1 - 0.25), cy + R * 0.85 * Math.sin(a1 - 0.25), C.bad, 1.4, 6); }
        k.setLineDash([]);
      }
      if (!nr) {
        const tx = W * 0.62; label(k, "strategy", tx, 30, { size: 11, color: C.muted });
        const lines = { naive: ["Each philosopher picks up the left fork,", "then the right. If all five grab their left", "fork at once, all wait forever."], ordered: ["Each picks up the lower-numbered fork first.", "P4 reaches for f0 before f4, which breaks", "the circle: no cycle of waiting can form."], waiter: ["A waiter lets at most four sit down", "at once. Then some philosopher can always", "get both forks."] }[S.strategy];
        lines.forEach((s, j) => label(k, s, tx, 54 + j * 20, { size: 12, color: C.ink }));
      }
      out.innerHTML = dead ? `<b>Deadlock</b> after ${steps} steps: every philosopher holds one fork and waits for the next, a cycle of waiting (dashed). Nothing can ever change. Restart, or switch strategy.` : `${steps} steps, ${meals.reduce((a, b) => a + b, 0)} meals. ${S.strategy === "naive" ? "Run long enough and this will deadlock." : "This strategy can never deadlock."}`;
    }
    return { el: root, tick(dt) { acc += dt * S.speed; while (acc > 60) { acc -= 60; act(); } draw(); } };
  });

  // ---------- File systems tour: an inode's direct and indirect pointers ----------
  L.register("os-inode", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: 20 }; // log2 of file size in bytes
    knobs(root, S, 0);
    const o = root.querySelector('[data-out="ls"]');
    const human = b => b >= 2 ** 40 ? `${fmt(b / 2 ** 40, 1)} TiB` : b >= 2 ** 30 ? `${fmt(b / 2 ** 30, 1)} GiB` : b >= 2 ** 20 ? `${fmt(b / 2 ** 20, 1)} MiB` : b >= 1024 ? `${fmt(b / 1024, 1)} KiB` : `${b} B`;
    root.querySelector("input[data-k]")?.addEventListener("input", () => { if (o) o.textContent = human(2 ** S.ls); });
    function draw() {
      if (o) o.textContent = human(2 ** S.ls);
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.37);
      const B = 4096, P = 1024, size = 2 ** S.ls, nb = Math.ceil(size / B);
      const d = Math.min(nb, 12), s1 = Math.min(Math.max(nb - 12, 0), P), s2 = Math.min(Math.max(nb - 12 - P, 0), P * P), s3 = Math.max(nb - 12 - P - P * P, 0);
      const ind = (s1 ? 1 : 0) + (s2 ? 1 + Math.ceil(s2 / P) : 0) + (s3 ? 1 + Math.ceil(s3 / (P * P)) + Math.ceil(s3 / P) : 0);
      const ix = 14, iy = 24, iw = nr ? W * 0.42 : 170, sh = nr ? 15 : 19;
      label(k, "inode", ix, iy - 8, { size: 11, color: C.muted });
      const slots = [...Array(12)].map((_, j) => [`direct ${j}`, j < d]).concat([["single indirect", s1 > 0], ["double indirect", s2 > 0], ["triple indirect", s3 > 0]]);
      slots.forEach(([nm, used], j) => {
        const y = iy + j * sh;
        rbox(k, ix, y, iw, sh - 2, { fill: used ? alpha(j < 12 ? C.accent : j === 12 ? C.data : j === 13 ? C.class1 : C.bad, 0.25) : C.panel, stroke: alpha(C.ink, 0.25), lw: 1, r: 2 });
        label(k, nm, ix + 6, y + sh / 2 - 1, { base: "middle", size: nr ? 9 : 10.5, color: used ? C.ink : C.muted });
      });
      // right side: a schematic of what's reachable
      const rx = nr ? ix + iw + 14 : ix + iw + 40, rw = W - rx - 14;
      const rows = [["data blocks via direct pointers", d, 12, C.accent], ["via the single indirect block", s1, P, C.data], ["via the double indirect tree", s2, P * P, C.class1], ["via the triple indirect tree", s3, P * P * P, C.bad]];
      rows.forEach(([nm, n, cap, col], j) => {
        const y = iy + 6 + j * (nr ? 44 : 52);
        label(k, nr ? ["direct", "single indirect", "double indirect", "triple indirect"][j] : nm, rx, y, { size: nr ? 9.5 : 11, color: C.muted });
        k.fillStyle = alpha(C.ink, 0.08); k.fillRect(rx, y + 6, rw, 12);
        const f = n ? Math.max(0.004, Math.log2(1 + n) / Math.log2(1 + cap)) : 0;
        k.fillStyle = alpha(col, 0.7); k.fillRect(rx, y + 6, rw * f, 12);
        label(k, `${n.toLocaleString()} of ${cap.toLocaleString()}`, rx, y + 32, { size: nr ? 9.5 : 11, color: C.ink });
      });
      label(k, "bars are on a log scale", rx, iy + 6 + 4 * (nr ? 44 : 52), { size: 10, color: C.muted });
      out.innerHTML = `A ${human(size)} file needs <b>${nb.toLocaleString()}</b> data blocks of 4 KiB, plus <b>${ind.toLocaleString()}</b> block${ind === 1 ? "" : "s"} of pointers (1,024 pointers each). Small files are reached in one step; the triple-indirect tree raises the maximum to about 4 TiB.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- File systems playground: crash in the middle of an append, with and without a journal ----------
  const PLANS = {
    none: [["I", "inode → new block"], ["B", "bitmap: block used"], ["D", "data block"]],
    ordered: [["D", "data block"], ["Tb", "journal: begin"], ["Ji", "journal: inode"], ["Jb", "journal: bitmap"], ["Te", "journal: commit"], ["I", "checkpoint inode"], ["B", "checkpoint bitmap"]],
    data: [["Tb", "journal: begin"], ["Jd", "journal: data"], ["Ji", "journal: inode"], ["Jb", "journal: bitmap"], ["Te", "journal: commit"], ["D", "checkpoint data"], ["I", "checkpoint inode"], ["B", "checkpoint bitmap"]],
  };
  L.register("os-journal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "none", crash: 2 };
    const inp = root.querySelector('input[data-k="crash"]');
    knobs(root, S, 0); ints(root, S, ["crash"]);
    const fix = () => { const n = PLANS[S.mode].length; if (inp) inp.max = n; S.crash = Math.min(S.crash, n); if (inp) inp.value = S.crash; const o = root.querySelector('[data-out="crash"]'); if (o) o.textContent = S.crash; };
    wire(root, S, {}, fix); fix();
    function outcome(mode, n) {
      const done = new Set(PLANS[mode].slice(0, n).map(p => p[0]));
      const committed = done.has("Te");
      let D = done.has("D"), I = done.has("I"), Bm = done.has("B");
      if (committed) { I = true; Bm = true; if (mode === "data") D = true; } // recovery replays the journal
      const txt = !I && !Bm ? (D ? "The data was written but nothing points to it: the append is lost, but the file system is consistent." : "Nothing happened: the append is lost, the file system is consistent.") :
        I && Bm && D ? "The append completed: consistent and correct." :
        I && Bm && !D ? "<b>Garbage</b>: the inode points to a block that never received the new data (old contents of the disk)." :
        I && !Bm ? "<b>Inconsistent</b>: the inode uses a block the bitmap says is free; it may be handed out again to another file." :
        "<b>Inconsistent</b>: the bitmap marks a block used that no file points to (a space leak).";
      return { D, I, Bm, committed, txt, ok: (I === Bm) && (!I || D) };
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.78 : 0.27);
      const plan = PLANS[S.mode], n = S.crash, cw = (W - 24) / plan.length;
      label(k, nr ? "disk writes, in order" : "the disk writes, in order; the crash happens after the highlighted ones", 12, 14, { size: nr ? 10 : 11, color: C.muted });
      plan.forEach(([id, nm], j) => {
        const x = 12 + j * cw, did = j < n;
        rbox(k, x + 2, 24, cw - 6, nr ? 44 : 50, { fill: did ? alpha(id.startsWith("J") || id.startsWith("T") ? C.data : C.accent, 0.22) : C.panel, stroke: alpha(C.ink, did ? 0.5 : 0.2) });
        label(k, id, x + cw / 2, 40, { align: "center", base: "middle", size: 13, color: did ? C.ink : C.muted });
        if (!nr) label(k, nm, x + cw / 2, 60, { align: "center", base: "middle", size: 9.5, color: C.muted });
      });
      if (n < plan.length) { const x = 12 + n * cw; k.strokeStyle = C.bad; k.lineWidth = 3; k.beginPath(); k.moveTo(x - 1, 18); k.lineTo(x - 1, nr ? 74 : 80); k.stroke(); label(k, "crash", x + 3, nr ? 84 : 92, { size: 11, color: C.bad }); }
      const o = outcome(S.mode, n), sy = nr ? 112 : 120;
      label(k, `after reboot${o.committed ? " (journal replayed)" : S.mode !== "none" ? " (uncommitted journal ignored)" : ""}:`, 12, sy, { size: 11.5, color: C.ink });
      [["data block", o.D], ["inode", o.I], ["bitmap", o.Bm]].forEach(([nm, v], j) => {
        const x = 12 + j * (nr ? (W - 24) / 3 : 170);
        rbox(k, x, sy + 12, nr ? (W - 24) / 3 - 8 : 160, 34, { fill: v ? alpha(C.good, 0.18) : C.panel, stroke: alpha(C.ink, 0.3) });
        label(k, `${nr ? nm.split(" ")[0] : nm}: ${v ? "new" : "old"}`, x + 8, sy + 33, { size: nr ? 10.5 : 11.5, color: C.ink });
      });
      // a little grid: every crash point in this mode
      const gy = sy + 72; label(k, "every crash point (writes completed):", 12, gy, { size: 11, color: C.muted });
      for (let c = 0; c <= plan.length; c++) {
        const oc = outcome(S.mode, c), x = 12 + c * Math.min(44, (W - 24) / (plan.length + 1));
        rbox(k, x, gy + 8, Math.min(40, (W - 24) / (plan.length + 1) - 4), 24, { fill: alpha(oc.ok ? C.good : C.bad, c === n ? 0.5 : 0.2), stroke: c === n ? C.ink : "transparent", lw: 1.5, r: 3 });
        label(k, oc.ok ? "✓" : "✗", x + Math.min(40, (W - 24) / (plan.length + 1) - 4) / 2, gy + 20, { align: "center", base: "middle", size: 11, color: C.ink });
        label(k, String(c), x + Math.min(40, (W - 24) / (plan.length + 1) - 4) / 2, gy + 46, { align: "center", size: 10, color: C.muted });
      }
      out.innerHTML = o.txt + (S.mode === "none" ? " Without a journal, fsck must scan the whole disk after a crash to find and repair such damage." : S.mode === "ordered" ? " Ordered mode writes data in place first, then journals only metadata: no garbage, and data isn't written twice." : " Full data journaling writes everything twice, but every crash point leaves the old or the new state.");
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Virtualisation tour: trap-and-emulate, and the x86 instruction that broke it ----------
  L.register("virt-trap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { hw: "classic" };
    const prog = [["add r1, r2", "plain"], ["cli", "priv"], ["mov cr3, r4", "priv"], ["popf", "sens"], ["add r3, 1", "plain"], ["sti", "priv"]];
    let i = -1, vif = true, pt = "0x1000", log = [];
    const reset = () => { i = -1; vif = true; pt = "0x1000"; log = []; };
    const step = () => {
      if (i >= prog.length - 1) return; i++;
      const [ins, kind] = prog[i];
      if (kind === "plain") log.push(`${ins}: runs directly on the CPU at full speed`);
      else if (kind === "priv") { if (ins === "cli") vif = false; else if (ins === "sti") vif = true; else pt = "0x5000"; log.push(`${ins}: privileged, so it traps; the VMM emulates it on the virtual CPU`); }
      else if (S.hw === "classic") log.push(`popf: runs in user mode, where it silently ignores the interrupt flag. No trap, so the VMM never sees it: the guest's state is now wrong`);
      else { vif = true; log.push(`popf: with VT-x, the VMM can make it exit to the VMM, which emulates it correctly`); }
    };
    wire(root, S, { step, reset }, reset);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.32 : 0.27);
      const gx = 12, gw = nr ? W - 24 : W * 0.34, lh = 24;
      label(k, "guest kernel code (runs deprivileged)", gx, 16, { size: 11, color: C.muted });
      prog.forEach(([ins, kind], j) => {
        const y = 26 + j * lh, cur = j === i;
        if (cur) { k.fillStyle = alpha(kind === "plain" ? C.good : kind === "priv" ? C.accent : (S.hw === "classic" ? C.bad : C.accent), 0.2); k.fillRect(gx - 4, y, gw, lh - 2); }
        label(k, ins, gx, y + lh * 0.66, { size: 12.5, color: j <= i ? C.ink : C.muted, font: C.mono });
        label(k, kind === "plain" ? "" : kind === "priv" ? "privileged" : "sensitive", gx + gw - 8, y + lh * 0.66, { align: "right", size: 10, color: C.muted });
      });
      const vx = nr ? 12 : W * 0.44, vy = nr ? 26 + prog.length * lh + 18 : 26, vw = nr ? W - 24 : W * 0.24;
      rbox(k, vx, vy, vw, 86, { fill: alpha(C.accent, 0.08) });
      label(k, "VMM: the guest's virtual CPU", vx + 10, vy + 18, { size: 11, color: C.muted });
      label(k, `interrupts ${vif ? "enabled" : "disabled"}`, vx + 10, vy + 44, { size: 12, color: C.ink });
      label(k, `page table ${pt}`, vx + 10, vy + 66, { size: 12, color: C.ink });
      if (i >= 0 && prog[i][1] !== "plain" && !(prog[i][1] === "sens" && S.hw === "classic")) arrow(k, gx + gw, 26 + i * lh + lh / 2, vx - 4, vy + 40, C.accent, 1.5, 6);
      const lx = nr ? 12 : W * 0.72, ly = nr ? vy + 106 : 26;
      label(k, "what happened", lx, ly - 10, { size: 11, color: C.muted });
      let yy = ly + 6; log.slice(nr ? -1 : -3).forEach(t => { const maxC = nr ? 40 : 32, words = t.split(" "); let line = ""; for (const w of words) { if ((line + " " + w).length > maxC) { label(k, line, lx, yy, { size: 10.5, color: C.ink }); yy += 14; line = w; } else line = line ? line + " " + w : w; } label(k, line, lx, yy, { size: 10.5, color: C.ink }); yy += 22; });
      const bad = S.hw === "classic" && (i === 3 || i === 4);
      out.innerHTML = i < 0 ? `The guest kernel thinks it controls the machine, but the VMM runs it in user mode. Press <b>Step</b>.` : bad ? `The guest's <code>popf</code> was meant to re-enable interrupts, but in user mode it is silently ignored and doesn't trap, so the virtual CPU still says <b>disabled</b>. An instruction that is <b>sensitive but not privileged</b> breaks trap-and-emulate (Popek and Goldberg). Restart and switch to VT-x.` : `Ordinary instructions run natively; privileged ones trap and the VMM applies them to the virtual CPU. That is <b>trap-and-emulate</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Virtualisation playground: the two-dimensional page walk of nested paging ----------
  L.register("virt-2d-walk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 4, m: 4, h: 0.98, t: 0 };
    knobs(root, S, 3); ints(root, S, ["n", "m"]);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { replay: () => { S.t = 0; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.1 : 0.4);
      const n = Math.round(S.n), m = Math.round(S.m), refs = (n + 1) * (m + 1) - 1;
      const gx = nr ? 70 : 150, gy = 40, gw = (nr ? W - 90 : W * 0.5), gh = H - 90, cw = gw / (m + 1), ch = gh / (n + 1);
      label(k, "host page-table levels →", gx, 18, { size: 11, color: C.muted });
      for (let c = 0; c < m; c++) label(k, `L${m - c}`, gx + c * cw + cw / 2, gy - 6, { align: "center", size: 10.5, color: C.muted });
      label(k, "read", gx + m * cw + cw / 2, gy - 6, { align: "center", size: 10.5, color: C.muted });
      const shown = Math.min(refs, Math.floor(S.t / 180)); let cnt = 0;
      for (let r = 0; r <= n; r++) {
        label(k, r < n ? `guest L${n - r}` : "guest data", gx - 8, gy + r * ch + ch / 2, { align: "right", base: "middle", size: nr ? 9.5 : 10.5, color: C.muted });
        for (let c = 0; c <= m; c++) {
          if (r === n && c === m) { rbox(k, gx + c * cw + 3, gy + r * ch + 3, cw - 6, ch - 6, { fill: alpha(C.good, 0.3), stroke: alpha(C.ink, 0.3), r: 4 }); label(k, "data", gx + c * cw + cw / 2, gy + r * ch + ch / 2, { align: "center", base: "middle", size: 10, color: C.ink }); continue; }
          cnt++; const on = cnt <= shown, isGuest = c === m;
          rbox(k, gx + c * cw + 3, gy + r * ch + 3, cw - 6, ch - 6, { fill: on ? alpha(isGuest ? C.accent : C.data, 0.35) : C.panel, stroke: alpha(C.ink, 0.2), r: 4 });
          if (on) label(k, String(cnt), gx + c * cw + cw / 2, gy + r * ch + ch / 2, { align: "center", base: "middle", size: Math.min(13, ch * 0.4), color: C.ink });
        }
      }
      if (!nr) {
        const tx = gx + gw + 30; const lines = ["Each guest page-table entry", "lives at a guest-physical", "address, which the host", "must translate first: each", "row is a host walk (blue)", "then the read (orange)."];
        lines.forEach((t, j) => label(k, t, tx, gy + 10 + j * 18, { size: 11.5, color: C.ink }));
      }
      const eff = S.h * 1 + (1 - S.h) * (refs + 1), nat = S.h * 1 + (1 - S.h) * (n + 1);
      out.innerHTML = `A TLB miss under nested paging needs <b>${refs}</b> memory references, (n + 1)(m + 1) − 1, against ${n} natively. With a ${fmt(S.h * 100, 0)}% TLB hit rate the average access costs <b>${fmt(eff, 2)}</b> memory references, against ${fmt(nat, 2)} natively. Huge pages in the host remove a host level: try m = 3.`;
    }
    return { el: root, tick(dt) { S.t += dt; draw(); } };
  });
})();
