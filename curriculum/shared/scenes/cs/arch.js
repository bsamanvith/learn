// Tour and playground figures for the computer-architecture chapters: digital logic, instruction sets,
// pipelines, caches and parallel hardware. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, label, knobs, wire, box, axes, path } = L;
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
  // knobs() prints every slider with the same digits; show integer sliders as integers.
  function ints(root, S, keys) {
    const paint = () => keys.forEach(k => { const o = root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = String(Math.round(S[k])); });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", paint)); paint();
  }
  const hex = (v, d = 2) => "0x" + (v >>> 0).toString(16).padStart(d, "0");

  // ---------- Digital logic tour: an 8-bit adder, ripple carry against a prefix (Kogge–Stone) carry ----------
  L.register("ripple-adder", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 100, b: 27, mode: "ripple", t: 0 };
    const show = knobs(root, S, 0);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { add: () => { S.t = 0; } }, () => { S.t = 0; });
    const n = 8;
    // gate delays: 1 for the generate/propagate layer, then 2 (AND, OR) per carry stage
    function carryDelay(i) { // when the carry INTO bit i is settled
      if (i === 0) return 0;
      if (S.mode === "ripple") return 1 + 2 * i;
      let d = 0; while ((1 << d) < i) d++; // Kogge–Stone needs ceil(log2 i) combine levels for the carry into bit i
      return 1 + 2 * d;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.78 : 0.3);
      const a = S.a & 255, b = S.b & 255, sum = a + b;
      const carries = [0]; for (let i = 0; i < n; i++) carries.push((((a >> i) & 1) + ((b >> i) & 1) + carries[i]) >> 1);
      const done = Math.max(carryDelay(n), carryDelay(n - 1) + 1);
      const pad = nr ? 8 : 26, gap = nr ? 6 : 12, bw = (W - 2 * pad - (n - 1) * gap) / n, bh = nr ? 46 : 54;
      const top = nr ? 44 : 50, y = top + 26;
      label(k, nr ? (S.mode === "ripple" ? "ripple carry" : "prefix carry") : S.mode === "ripple" ? "ripple carry: each full adder waits for the carry from its right" : "prefix carry: carries computed by a log-depth tree, in parallel", W / 2, 16, { align: "center", size: nr ? 11 : 12, color: C.muted });
      for (let j = 0; j < n; j++) { // j = 0 is the leftmost box = bit 7
        const i = n - 1 - j, x = pad + j * (bw + gap);
        const cin = carryDelay(i) <= S.t, sOK = carryDelay(i) + 1 <= S.t;
        label(k, nr ? `${(a >> i) & 1}+${(b >> i) & 1}` : `a${i}=${(a >> i) & 1}  b${i}=${(b >> i) & 1}`, x + bw / 2, top + 14, { align: "center", size: nr ? 10.5 : 11.5, color: C.ink });
        rbox(k, x, y, bw, bh, { fill: sOK ? alpha(C.accent, 0.1) : C.panel, stroke: sOK ? C.accent : alpha(C.ink, 0.4) });
        label(k, nr ? `s${i}` : "FA", x + bw / 2, y + bh / 2 - 8, { align: "center", base: "middle", size: nr ? 9.5 : 12, color: C.muted });
        label(k, nr ? (sOK ? String((sum >> i) & 1) : "?") : sOK ? `s${i}=${(sum >> i) & 1}` : `s${i}=?`, x + bw / 2, y + bh / 2 + 10, { align: "center", base: "middle", size: nr ? 13 : 13, color: sOK ? C.ink : C.muted });
        const cx0 = x + bw + gap, cy = y + bh + 16;
        const col = cin ? (carries[i] ? C.accent : alpha(C.ink, 0.55)) : alpha(C.ink, 0.18);
        k.strokeStyle = col; k.lineWidth = cin && carries[i] ? 2.2 : 1.3;
        k.beginPath(); k.moveTo(j === n - 1 ? x + bw + gap / 2 : cx0, cy); k.lineTo(x + bw / 2 + 4, cy); k.stroke();
        arrow(k, x + bw / 2 + 4, cy, x + bw / 2 + 4, y + bh + 2, col, k.lineWidth, 5);
        label(k, nr ? (cin ? String(carries[i]) : "") : cin ? `c${i}=${carries[i]}` : `c${i}`, x + bw / 2 + (nr ? 0 : 8), cy + 13, { align: nr ? "center" : "left", size: nr ? 10 : 10.5, color: cin ? C.ink : alpha(C.muted, 0.7) });
      }
      if (nr) label(k, "top: aᵢ+bᵢ · bottom: carry in", W / 2, y + bh + 46, { align: "center", size: 10, color: C.muted });
      // timeline
      const ty = H - 22, tx0 = pad, tx1 = W - pad, maxT = 17;
      k.strokeStyle = C.line; k.lineWidth = 6; k.lineCap = "round"; k.beginPath(); k.moveTo(tx0, ty); k.lineTo(tx1, ty); k.stroke();
      k.strokeStyle = C.accent; k.beginPath(); k.moveTo(tx0, ty); k.lineTo(tx0 + (tx1 - tx0) * Math.min(S.t, done) / maxT, ty); k.stroke(); k.lineCap = "butt";
      const mk = tx0 + (tx1 - tx0) * done / maxT;
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(mk, ty - 9); k.lineTo(mk, ty + 9); k.stroke();
      if (nr) label(k, `${Math.min(Math.floor(S.t), done)} gate delays · all settled at ${done}`, tx0, ty - 12, { size: 10.5, color: C.ink });
      else {
        label(k, `${Math.min(Math.floor(S.t), done)} gate delays`, tx0, ty - 12, { size: 11, color: C.muted });
        label(k, `carry out and every sum bit settled at ${done}`, Math.min(mk, tx1 - 4), ty - 12, { align: mk > W * 0.6 ? "right" : "left", size: 11, color: C.ink });
      }
      const sg = v => v >= 128 ? v - 256 : v, s8 = sum & 255;
      const ov = (sg(a) >= 0) === (sg(b) >= 0) && (sg(s8) >= 0) !== (sg(a) >= 0);
      out.innerHTML = `unsigned: ${a} + ${b} = <b>${s8}</b>${sum > 255 ? " with carry out 1 (the true sum " + sum + " needs 9 bits)" : ""} · signed: ${sg(a)} + ${sg(b)} = <b>${sg(s8)}</b>${ov ? " — <b>overflow</b>: two operands of the same sign gave the other sign" : ""} · bits ${s8.toString(2).padStart(8, "0")}`;
      return done;
    }
    let done = 17;
    return { el: root, tick(dt) { if (S.t < done + 1) S.t += dt / 260; done = draw(); } };
  });

  // ---------- Digital logic playground: two's complement on a wheel ----------
  L.register("twos-wheel", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 4, a: 5, b: 4 };
    const ins = [...root.querySelectorAll("input[data-k]")];
    const show = knobs(root, S, 0);
    function ranges() {
      const lo = -(1 << (S.n - 1)), hi = (1 << (S.n - 1)) - 1;
      ins.forEach(el => { el.min = lo; el.max = hi; });
      S.a = clamp(S.a, lo, hi); S.b = clamp(S.b, lo, hi); show();
    }
    wire(root, S, {}, () => ranges());
    ranges();
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.42 : 0.5);
      const N = 1 << S.n, R = Math.min(nr ? W * 0.36 : H * 0.38, nr ? H * 0.3 : W * 0.25);
      const cx = nr ? W / 2 : W * 0.3, cy = nr ? R + 46 : H / 2;
      const ang = v => -Math.PI / 2 + 2 * Math.PI * (((v % N) + N) % N) / N;
      const P = (v, r) => [cx + r * Math.cos(ang(v)), cy + r * Math.sin(ang(v))];
      k.strokeStyle = C.line; k.lineWidth = 2; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      const ua = ((S.a % N) + N) % N, ub = ((S.b % N) + N) % N, us = (ua + ub) % N;
      // the arc a -> a + b
      const steps = ub; k.strokeStyle = C.accent; k.lineWidth = 5; k.beginPath();
      for (let s = 0; s <= steps * 8; s++) { const v = ua + s / 8, [x, y] = [cx + (R - 12) * Math.cos(-Math.PI / 2 + 2 * Math.PI * v / N), cy + (R - 12) * Math.sin(-Math.PI / 2 + 2 * Math.PI * v / N)]; s ? k.lineTo(x, y) : k.moveTo(x, y); }
      k.stroke();
      // the two seams: unsigned wraps between N-1 and 0, signed between 2^(n-1)-1 and -2^(n-1)
      const seam = (v, color, txt, dy) => {
        const a0 = -Math.PI / 2 + 2 * Math.PI * (v + 0.5) / N;
        k.strokeStyle = color; k.lineWidth = 2; k.setLineDash([4, 3]);
        k.beginPath(); k.moveTo(cx + (R - 26) * Math.cos(a0), cy + (R - 26) * Math.sin(a0)); k.lineTo(cx + (R + 26) * Math.cos(a0), cy + (R + 26) * Math.sin(a0)); k.stroke(); k.setLineDash([]);
        label(k, txt, cx + (R + 32) * Math.cos(a0), cy + (R + 32) * Math.sin(a0) + dy, { align: "center", base: "middle", size: 10.5, color });
      };
      seam(N - 1, C.muted, "carry", -8);
      seam(N / 2 - 1, C.bad, "overflow", 8);
      const every = N <= 16 ? 1 : N <= 32 ? 2 : 4;
      for (let v = 0; v < N; v++) {
        const [x, y] = P(v, R), hot = v === ua || v === us || v === ub;
        L.dot(k, x, y, hot ? 6 : 3.2, v === us ? C.accent : v === ua ? C.ink : v === ub ? alpha(C.ink, 0.5) : alpha(C.ink, 0.35));
        if (v % every === 0 || hot) {
          const sv = v >= N / 2 ? v - N : v;
          const [ox, oy] = P(v, R + (N <= 16 ? 20 : 16)), [ix, iy] = P(v, R - (N <= 16 ? 24 : 26));
          label(k, S.n <= 4 ? v.toString(2).padStart(S.n, "0") : String(v), ox, oy, { align: "center", base: "middle", size: S.n <= 4 ? 11 : 10, color: hot ? C.ink : C.muted });
          label(k, (sv > 0 ? "+" : "") + sv, ix, iy, { align: "center", base: "middle", size: 10.5, color: hot ? C.accent : alpha(C.muted, 0.9) });
        }
      }
      label(k, "outside: bits / unsigned", cx, cy - 6, { align: "center", size: 10.5, color: C.muted });
      label(k, "inside: signed", cx, cy + 10, { align: "center", size: 10.5, color: C.accent });
      // a little table on the side
      const tx = nr ? 16 : W * 0.6, ty = nr ? cy + R + 64 : H * 0.22, lh = nr ? 20 : 24;
      const bits = v => (((v % N) + N) % N).toString(2).padStart(S.n, "0");
      const sv = us >= N / 2 ? us - N : us, ov = (S.a >= 0) === (S.b >= 0) && (sv >= 0) !== (S.a >= 0);
      const rows = [[`a`, bits(S.a), `${S.a}`], [`b`, bits(S.b), `${S.b}`], [`a + b`, bits(us), `${sv}`], [`true sum`, "", `${S.a + S.b}`]];
      rows.forEach(([nm, bt, val], r) => {
        label(k, nm, tx, ty + r * lh, { size: 12.5, color: C.muted });
        label(k, bt, tx + (nr ? 80 : 90), ty + r * lh, { size: 12.5, color: C.ink });
        label(k, val, tx + (nr ? 170 : 200), ty + r * lh, { size: 12.5, color: r === 2 ? C.accent : C.ink });
      });
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(tx, ty + lh + 7); k.lineTo(tx + (nr ? W - 32 : W * 0.3), ty + lh + 7); k.stroke();
      out.innerHTML = `Adding b walks b steps around the wheel: ${S.n}-bit arithmetic is arithmetic mod ${N}. ` +
        (ov ? `<b>Signed overflow</b>: the walk crossed the red seam, so ${S.a} + ${S.b} = ${S.a + S.b} doesn't fit in [${-N / 2}, ${N / 2 - 1}] and wraps to ${sv}.` : `No signed overflow: ${S.a} + ${S.b} = ${sv} fits.`) +
        ((((S.a % N) + N) % N) + ub >= N ? ` The walk crossed the carry seam, so the unsigned add carried out.` : ``);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- A tiny RISC-V interpreter shared by the two instruction-set figures ----------
  const RN = { zero: 0, ra: 1, sp: 2, t0: 5, t1: 6, t2: 7, a0: 10, a1: 11 };
  function assemble(lines) {
    const labels = {}, prog = [];
    lines.forEach(l => { const m = l.match(/^(\w+):/); if (m) labels[m[1]] = prog.length * 4; if (l.replace(/^\w+:\s*/, "").trim()) prog.push(l); });
    return prog.map((l, i) => {
      const src = l.replace(/^\w+:\s*/, "").replace(/#.*$/, "").trim(), [op, ...rest] = src.split(/[\s,()]+/).filter(Boolean);
      const lab = l.match(/^(\w+):/)?.[1] ?? "", comment = (l.match(/#\s*(.*)$/) || [])[1] || "";
      const r = x => RN[x], v = x => x in labels ? labels[x] : +x;
      return { pc: i * 4, op, args: rest, lab, text: src, comment, r, v, labels };
    });
  }
  function step(m, prog) {
    const ins = prog[m.pc / 4]; if (!ins || ins.op === "ecall") { m.halted = true; return null; }
    const R = m.reg, a = ins.args, rd = RN[a[0]], g = x => R[RN[x]], set = (i, val) => { if (i) R[i] = val | 0; };
    let next = m.pc + 4, touched = { reg: rd, mem: null, kind: "" };
    switch (ins.op) {
      case "addi": set(rd, g(a[1]) + +a[2]); break;
      case "add": set(rd, g(a[1]) + g(a[2])); break;
      case "mul": set(rd, Math.imul(g(a[1]), g(a[2]))); break;
      case "lw": { const ad = g(a[2]) + +a[1]; set(rd, m.mem[ad] ?? 0); touched.mem = ad; touched.kind = "load"; break; }
      case "sw": { const ad = g(a[2]) + +a[1]; m.mem[ad] = g(a[0]); touched = { reg: null, mem: ad, kind: "store" }; break; }
      case "bne": touched.reg = null; if (g(a[0]) !== g(a[1])) next = ins.labels[a[2]]; break;
      case "blt": touched.reg = null; if (g(a[0]) < g(a[1])) next = ins.labels[a[2]]; break;
      case "jal": set(rd, m.pc + 4); next = ins.labels[a[1]]; break;
      case "jalr": next = g(a[2]) + +a[1]; touched.reg = null; break;
    }
    m.pc = next; m.count++; return { ins, touched };
  }

  // ---------- Instruction sets tour: step a loop that sums an array ----------
  const SUM_SRC = [
    "addi a0, zero, 0     # sum = 0",
    "addi t0, zero, 256   # p = address of arr[0]",
    "addi t1, zero, 5     # n = 5",
    "loop: lw t2, 0(t0)   # t2 = *p (a load)",
    "add a0, a0, t2       # sum += t2",
    "addi t0, t0, 4       # p += 4 (words are 4 bytes)",
    "addi t1, t1, -1      # n -= 1",
    "bne t1, zero, loop   # if n != 0, jump back",
    "ecall                # done: the sum is in a0",
  ];
  function codePanel(k, prog, pc, x, y, w, lh, size, hotLine = null) {
    prog.forEach((ins, i) => {
      const yy = y + i * lh, cur = ins.pc === pc;
      if (cur) { k.fillStyle = alpha(C.accent, 0.14); k.fillRect(x - 4, yy - lh * 0.72, w, lh); }
      label(k, hex(ins.pc), x, yy, { size: size - 1, color: C.muted });
      label(k, (ins.lab ? ins.lab + ": " : "") + ins.text, x + size * 3.6, yy, { size, color: cur ? C.ink : alpha(C.ink, 0.8) });
      if (w > 440 && ins.comment) label(k, "# " + ins.comment, x + size * 18.5, yy, { size: size - 1, color: C.muted });
    });
    void hotLine;
  }
  L.register("tiny-cpu", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const prog = assemble(SUM_SRC);
    let m, last, play = false, acc = 0;
    const reset = () => { m = { pc: 0, reg: new Array(32).fill(0), mem: { 256: 3, 260: 1, 264: 4, 268: 1, 272: 5 }, count: 0, halted: false }; last = null; play = false; };
    reset();
    wire(root, {}, { step: () => { play = false; last = step(m, prog) || last; }, run: () => { if (m.halted) reset(); play = true; }, reset });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.25 : 0.34);
      const size = nr ? 11 : 12.5, lh = nr ? 19 : 22;
      codePanel(k, prog, m.pc, 14, 26, nr ? W - 20 : W * 0.58, lh, size);
      const rx = nr ? 14 : W * 0.63, ry = nr ? 26 + prog.length * lh + 16 : 26;
      label(k, "registers", rx, ry, { size: 11, color: C.muted });
      const regs = [["pc", m.pc, true], ["a0 (sum)", m.reg[10]], ["t0 (p)", m.reg[5], true], ["t1 (n)", m.reg[6]], ["t2", m.reg[7]]];
      regs.forEach(([nm, v, isHex], i) => {
        const yy = ry + 20 + i * lh, hot = last && last.touched.reg != null && ((nm.startsWith("a0") && last.touched.reg === 10) || (nm.startsWith("t0") && last.touched.reg === 5) || (nm.startsWith("t1") && last.touched.reg === 6) || (nm.startsWith("t2") && last.touched.reg === 7));
        if (hot) { k.fillStyle = alpha(C.accent, 0.14); k.fillRect(rx - 4, yy - lh * 0.72, nr ? W * 0.44 : W * 0.17, lh); }
        label(k, nm, rx, yy, { size, color: C.muted });
        label(k, isHex ? hex(v, 3) : String(v), rx + (nr ? 82 : 92), yy, { size, color: C.ink });
      });
      const mx = nr ? W * 0.55 : W * 0.83, my = ry;
      label(k, "memory", mx, my, { size: 11, color: C.muted });
      [256, 260, 264, 268, 272].forEach((ad, i) => {
        const yy = my + 20 + i * lh, hot = last && last.touched.mem === ad;
        rbox(k, mx - 4, yy - lh * 0.74, nr ? W * 0.42 : W * 0.15, lh - 3, { fill: hot ? alpha(C.accent, 0.16) : C.panel, stroke: alpha(C.ink, 0.25), r: 3 });
        label(k, hex(ad, 3), mx, yy, { size: size - 1, color: C.muted });
        label(k, String(m.mem[ad]), mx + (nr ? 60 : 64), yy, { size, color: C.ink });
      });
      const msg = m.halted ? `Done after <b>${m.count}</b> instructions: a0 = ${m.reg[10]}. Three set-up instructions, then 5 per element for 5 elements.` :
        last ? `Executed <code>${last.ins.text}</code>: ${last.ins.comment}. ${m.count} instructions so far.` : `The program counter starts at 0x00. Press <b>Step</b> to execute one instruction.`;
      out.innerHTML = msg;
    }
    return { el: root, tick(dt) { if (play && !m.halted) { acc += dt; if (acc > 380) { acc = 0; last = step(m, prog) || last; } } draw(); } };
  });

  // ---------- Instruction sets playground: the call stack of a recursive factorial ----------
  const FACT_SRC = [
    "main: addi a0, zero, 4  # argument n",
    "jal ra, fact          # call: ra = return address",
    "ecall                 # a0 = n!",
    "fact: addi t0, zero, 2",
    "blt a0, t0, base      # if n < 2, return 1",
    "addi sp, sp, -8       # push a frame of two words",
    "sw ra, 4(sp)          # save the return address",
    "sw a0, 0(sp)          # save n",
    "addi a0, a0, -1",
    "jal ra, fact          # a0 = (n-1)!",
    "lw t1, 0(sp)          # restore n",
    "lw ra, 4(sp)          # restore the return address",
    "addi sp, sp, 8        # pop the frame",
    "mul a0, a0, t1        # a0 = n * (n-1)!",
    "jalr zero, 0(ra)      # return",
    "base: addi a0, zero, 1",
    "jalr zero, 0(ra)      # return 1",
  ];
  L.register("call-stack", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 4 };
    const show = knobs(root, S, 0);
    let prog, m, last, play = false, acc = 0, maxDepth = 0;
    const TOP = 1024;
    const reset = () => {
      const src = FACT_SRC.slice(); src[0] = `main: addi a0, zero, ${S.n}  # argument n`; prog = assemble(src);
      m = { pc: 0, reg: new Array(32).fill(0), mem: {}, count: 0, halted: false }; m.reg[2] = TOP; last = null; play = false; maxDepth = 0;
    };
    reset();
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { reset(); show(); }));
    const one = () => { last = step(m, prog) || last; maxDepth = Math.max(maxDepth, (TOP - m.reg[2]) / 8); };
    wire(root, S, { step: () => { play = false; one(); }, over: () => { play = false; for (let i = 0; i < 400 && !m.halted; i++) { one(); if (m.pc === 4 * 10 || m.pc === 4 * 2) break; } }, run: () => { if (m.halted) reset(); play = true; }, reset });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.6 : 0.4);
      const size = nr ? 10.5 : 12, lh = nr ? 17.5 : 20;
      codePanel(k, prog, m.pc, 12, 22, nr ? W - 16 : W * 0.56, lh, size);
      const sx = nr ? 14 : W * 0.62, sw = nr ? W - 64 : W * 0.34, sy = nr ? 22 + prog.length * lh + 18 : 22;
      label(k, `stack (grows down from ${hex(TOP, 3)})`, sx, sy, { size: 11, color: C.muted });
      const depth = (TOP - m.reg[2]) / 4, cellH = nr ? 19 : 21;
      const shown = Math.max(depth, 2 * maxDepth);
      for (let w = 0; w < Math.min(shown, nr ? 14 : 16); w++) {
        const ad = TOP - 4 * (w + 1), y = sy + 12 + w * cellH, live = w < depth;
        const isRa = w % 2 === 0;
        rbox(k, sx, y, sw, cellH - 3, { fill: live ? (isRa ? alpha(C.accent, 0.09) : C.panel) : "transparent", stroke: live ? alpha(C.ink, 0.35) : alpha(C.ink, 0.12), r: 3 });
        label(k, hex(ad, 3), sx + 6, y + cellH * 0.62, { size: size - 1, color: C.muted });
        if (live) label(k, isRa ? `saved ra = ${hex(m.mem[ad] ?? 0)}` : `saved n = ${m.mem[ad]}`, sx + (nr ? 62 : 66), y + cellH * 0.62, { size, color: C.ink });
        if (live && w % 2 === 1) label(k, `frame ${(w + 1) / 2}`, sx + sw - 6, y + cellH * 0.62, { align: "right", size: 10, color: C.muted });
      }
      const spY = sy + 12 + depth * cellH;
      arrow(k, sx + sw + 30, spY, sx + sw + 4, spY, C.accent, 2);
      label(k, "sp", sx + sw + 17, spY - 6, { align: "center", size: 11, color: C.accent });
      const regs = `a0 = ${m.reg[10]} · ra = ${hex(m.reg[1])} · sp = ${hex(m.reg[2], 3)} · t1 = ${m.reg[6]}`;
      out.innerHTML = (m.halted ? `Returned <b>${S.n}! = ${m.reg[10]}</b> after ${m.count} instructions, with at most ${maxDepth} frames (${8 * maxDepth} bytes) on the stack. ` : last ? `<code>${last.ins.text}</code> · ` : `Press Step. `) + regs;
    }
    return { el: root, tick(dt) { if (play && !m.halted) { acc += dt; if (acc > 160) { acc = 0; one(); } } draw(); } };
  });

  // ---------- Pipelines tour: a five-stage pipeline diagram with and without forwarding ----------
  const PIPE_PROG = [
    { t: "lw  x1, 0(x2)", w: 1, r: [2], load: true },
    { t: "add x3, x1, x4", w: 3, r: [1, 4] },
    { t: "sub x5, x3, x6", w: 5, r: [3, 6] },
    { t: "or  x7, x8, x9", w: 7, r: [8, 9] },
    { t: "and x10, x5, x7", w: 10, r: [5, 7] },
    { t: "sw  x10, 8(x2)", w: 0, r: [10, 2] },
  ];
  function schedule(prog, mode) { // returns stage entry cycles s[i][0..4] (IF ID EX MEM WB), cycles start at 1
    const s = [];
    prog.forEach((ins, i) => {
      if (mode === "none") { s.push([0, 1, 2, 3, 4].map(k => 5 * i + k + 1)); return; }
      const st = [];
      for (let k = 0; k < 5; k++) {
        let c = k === 0 ? 1 : st[k - 1] + 1;
        if (i > 0) { c = Math.max(c, s[i - 1][k] + 1); if (k < 4) c = Math.max(c, s[i - 1][k + 1]); }
        if (k === 2) for (let p = 0; p < i; p++) if (prog[p].w && ins.r.includes(prog[p].w)) {
          if (mode === "stall") c = Math.max(c, s[p][4] + 1); // read registers in ID during the producer's WB, so EX one cycle after
          else c = Math.max(c, prog[p].load ? s[p][3] + 1 : s[p][2] + 1);
        }
        st.push(c);
      }
      s.push(st);
    });
    return s;
  }
  L.register("pipeline-diagram", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "stall" };
    wire(root, S, {}, () => {});
    const names = ["IF", "ID", "EX", "MEM", "WB"];
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.4);
      const s = schedule(PIPE_PROG, S.mode), last = s[s.length - 1][4], cols = Math.max(last, 14);
      const lw = nr ? 0 : 150, top = nr ? 22 : 30, rowH = nr ? (H - top - 20) / (PIPE_PROG.length * 2) : (H - top - 20) / PIPE_PROG.length;
      const cw = (W - lw - 10) / (S.mode === "none" ? 30 : cols);
      for (let c = 1; c <= (S.mode === "none" ? 30 : cols); c++) if (c % (S.mode === "none" ? 5 : nr ? 2 : 1) === 0 || c === 1) label(k, String(c), lw + (c - 0.5) * cw, top - 8, { align: "center", size: 10, color: C.muted });
      PIPE_PROG.forEach((ins, i) => {
        const y = nr ? top + i * 2 * rowH : top + i * rowH, ch = nr ? rowH * 0.9 : rowH * 0.72, cy = nr ? y + rowH : y;
        label(k, ins.t, nr ? 2 : 4, nr ? y + rowH * 0.7 : y + ch * 0.68, { size: nr ? 10.5 : 12, color: C.ink });
        for (let st = 0; st < 5; st++) {
          const c0 = s[i][st], c1 = st < 4 ? s[i][st + 1] : c0 + 1;
          for (let c = c0; c < c1; c++) {
            const stall = c > c0, x = lw + (c - 1) * cw + 1;
            rbox(k, x, cy + 1, cw - 2, ch, { fill: stall ? alpha(C.bad, 0.12) : st === 2 ? alpha(C.accent, 0.18) : alpha(C.ink, 0.07), stroke: stall ? alpha(C.bad, 0.5) : alpha(C.ink, 0.3), lw: 1, r: 3 });
            if (cw > 11) label(k, stall ? "·" : cw > 30 ? names[st] : "FDXMW"[st], x + (cw - 2) / 2, cy + 1 + ch / 2, { align: "center", base: "middle", size: cw > 30 ? 10.5 : 9.5, color: stall ? C.bad : C.ink });
          }
        }
      });
      // dependence arrows: producer's result stage to consumer's EX
      if (S.mode !== "none") PIPE_PROG.forEach((ins, i) => PIPE_PROG.forEach((p, j) => {
        if (j >= i || !p.w || !ins.r.includes(p.w)) return;
        const rowY = r => (nr ? top + r * 2 * rowH + rowH : top + r * rowH);
        const srcStage = S.mode === "stall" ? 4 : p.load ? 3 : 2, srcC = s[j][srcStage];
        const x0 = lw + (srcC - (S.mode === "stall" ? 0.5 : 0.1)) * cw, y0 = rowY(j) + (nr ? rowH * 0.9 : rowH * 0.72), x1 = lw + (s[i][2] - 0.9) * cw, y1 = rowY(i) + 2;
        arrow(k, x0, y0, Math.max(x1, x0 + 2), y1, alpha(C.accent, 0.85), 1.4, 5);
      }));
      const n = PIPE_PROG.length, stalls = last - (n + 4);
      out.innerHTML = S.mode === "none" ? `Without pipelining each instruction takes all 5 cycles alone: <b>${5 * n}</b> cycles for ${n} instructions, CPI 5.` :
        `<b>${last}</b> cycles for ${n} instructions: ${n + 4} if nothing stalled, plus <b>${stalls}</b> stall cycle${stalls === 1 ? "" : "s"} (red). ` +
        (S.mode === "stall" ? `Without forwarding, a dependent instruction waits until its producer writes back.` : `With forwarding, ALU results go straight to the next EX; only the load-use pair still stalls once.`) +
        ` If this mix repeated, the CPI would be about ${(1 + stalls / n).toFixed(2)}.` + (nr ? " (F D X M W = IF ID EX MEM WB.)" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Pipelines playground: branch predictors racing on a branch pattern ----------
  L.register("branch-predictor", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pattern: "loop", n: 6, p: 0.7, speed: 1 };
    knobs(root, S, 2); ints(root, S, ["n"]);
    let r = L.rng(7), t = 0, acc = 0, hist = [], preds;
    const makePreds = () => [
      { name: "always taken", st: 0, guess: () => 1, upd() {} },
      { name: "1-bit", st: 1, guess() { return this.st; }, upd(o) { this.st = o; } },
      { name: "2-bit counter", st: 2, guess() { return this.st >= 2 ? 1 : 0; }, upd(o) { this.st = clamp(this.st + (o ? 1 : -1), 0, 3); } },
      { name: "history (8 bits)", h: 0, tab: new Map(), guess() { return (this.tab.get(this.h) ?? 2) >= 2 ? 1 : 0; }, upd(o) { const c = this.tab.get(this.h) ?? 2; this.tab.set(this.h, clamp(c + (o ? 1 : -1), 0, 3)); this.h = ((this.h << 1) | o) & 255; } },
    ].map(p => Object.assign(p, { hits: 0, row: [] }));
    const reset = () => { r = L.rng(7); t = 0; hist = []; preds = makePreds(); };
    reset();
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset }, reset);
    const outcome = () => S.pattern === "loop" ? ((t % S.n) === S.n - 1 ? 0 : 1) : S.pattern === "alt" ? (t % 2) : (r() < S.p ? 1 : 0);
    function stepOnce() {
      const o = outcome();
      preds.forEach(p => { const g = p.guess(); const ok = g === o; p.hits += ok; p.row.push(ok); if (p.row.length > 64) p.row.shift(); p.upd(o); });
      hist.push(o); if (hist.length > 64) hist.shift(); t++;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.05 : 0.3);
      const lw = nr ? 0 : 150, top = 20, cells = nr ? 32 : 64, cw = (W - lw - 70) / cells, rh = nr ? 34 : 34;
      const row = (y, arr, fn, title) => {
        label(k, title, nr ? 0 : 4, nr ? y - 3 : y + rh * 0.45, { size: 11.5, color: C.ink, base: nr ? "alphabetic" : "middle" });
        const yy = nr ? y + 2 : y;
        arr.slice(-cells).forEach((v, i) => { const [f, s] = fn(v); rbox(k, lw + i * cw, yy, cw - 1.5, nr ? 14 : rh * 0.55, { fill: f, stroke: s, lw: 1, r: 2 }); });
      };
      row(top, hist, v => [v ? alpha(C.ink, 0.55) : "transparent", alpha(C.ink, 0.5)], "outcome (■ taken)");
      preds.forEach((p, i) => {
        const y = top + (i + 1) * (nr ? rh + 6 : rh + 2) + 4;
        row(y, p.row, ok => [ok ? alpha(C.good, 0.55) : alpha(C.bad, 0.75), "transparent"], p.name);
        const a = t ? p.hits / t : 0;
        label(k, `${(100 * a).toFixed(1)}%`, W - 4, nr ? y + 12 : y + rh * 0.4, { align: "right", base: "middle", size: 12.5, color: C.ink });
      });
      // 2-bit counter state diagram
      const sy = H - (nr ? 46 : 52), names = ["strong NT", "weak NT", "weak T", "strong T"], st = preds[2].st;
      label(k, "2-bit counter state", nr ? 0 : 4, sy - 16, { size: 11, color: C.muted });
      const sw = (W - (nr ? 8 : 160)) / 4;
      names.forEach((nm, i) => {
        const x = (nr ? 4 : 156) + i * sw;
        rbox(k, x, sy, sw - 14, 30, { fill: i === st ? alpha(C.accent, 0.2) : C.panel, stroke: i === st ? C.accent : alpha(C.ink, 0.3) });
        label(k, nm, x + (sw - 14) / 2, sy + 15, { align: "center", base: "middle", size: nr ? 9.5 : 11, color: C.ink });
        if (i < 3) arrow(k, x + sw - 13, sy + 15, x + sw - 1, sy + 15, alpha(C.ink, 0.4), 1, 4);
      });
      const ss = S.pattern === "loop" ? ` For a loop of ${S.n} the 1-bit predictor misses twice per loop (${(100 * (S.n - 2) / S.n).toFixed(1)}%), the 2-bit counter once (${(100 * (S.n - 1) / S.n).toFixed(1)}%), and a long enough history learns the exit${S.n <= 8 ? " exactly" : ", but only if the loop fits in 8 bits of history: this one doesn't"}.` :
        S.pattern === "alt" ? ` Alternating N, T, N, T defeats both counters: the 1-bit predictor is always one step behind, and the 2-bit counter flips between its two weak states and is always wrong too. Two bits of history learn it at once.` : ` Independent random branches can't be predicted better than max(p, 1 − p) = ${(100 * Math.max(S.p, 1 - S.p)).toFixed(0)}%.`;
      out.innerHTML = `${t} branches.` + ss;
    }
    return { el: root, tick(dt) { acc += dt * S.speed; while (acc > 90) { acc -= 90; stepOnce(); } draw(); } };
  });

  // ---------- Caches tour: walk a matrix row by row or column by column through a small cache ----------
  L.register("cache-walk", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lines: 8, order: "row" };
    const show = knobs(root, S, 0);
    const N = 16, LINE = 4; // 16 x 16 matrix of 4-byte words, stored row-major, 4 words per cache line
    let pos = 0, cache = [], marks = new Array(N * N).fill(0), misses = 0, acc = 0;
    const reset = () => { pos = 0; cache = []; marks.fill(0); misses = 0; };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset }, reset);
    function access() {
      if (pos >= N * N) return;
      const i = S.order === "row" ? Math.floor(pos / N) : pos % N, j = S.order === "row" ? pos % N : Math.floor(pos / N);
      const addr = i * N + j, line = Math.floor(addr / LINE), at = cache.indexOf(line);
      if (at >= 0) { cache.splice(at, 1); cache.push(line); marks[addr] = 1; }
      else { misses++; cache.push(line); if (cache.length > S.lines) cache.shift(); marks[addr] = 2; }
      pos++;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.45 : 0.46);
      const side = nr ? Math.min(W - 20, H * 0.6) : Math.min(H - 40, W * 0.45), cs = side / N, x0 = nr ? (W - side) / 2 : 16, y0 = 24;
      label(k, nr ? "16 × 16, row-major, 4 words per line" : "the matrix in memory order: a line is 4 neighbours in a row", x0, 14, { size: 10.5, color: C.muted });
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const m = marks[i * N + j], line = Math.floor((i * N + j) / LINE), inC = cache.includes(line);
        k.fillStyle = m === 2 ? alpha(C.bad, 0.7) : m === 1 ? alpha(C.good, 0.55) : alpha(C.ink, 0.06);
        k.fillRect(x0 + j * cs + 0.5, y0 + i * cs + 0.5, cs - 1, cs - 1);
        if (inC) { k.strokeStyle = C.accent; k.lineWidth = 1.2; k.strokeRect(x0 + j * cs + 1, y0 + i * cs + 1, cs - 2, cs - 2); }
      }
      k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1;
      for (let i = 0; i <= N; i++) for (let q = 0; q <= N / LINE; q++) { k.beginPath(); k.moveTo(x0 + q * LINE * cs, y0 + i * cs); k.lineTo(x0 + q * LINE * cs, y0 + Math.min(N, i + 1) * cs); k.stroke(); }
      // cache contents
      const cx = nr ? 16 : x0 + side + 40, cy = nr ? y0 + side + 30 : y0 + 4, bw = nr ? (W - 32) / 4 : Math.min(80, (W - cx - 16) / 4), bh = 22;
      label(k, nr ? `cache: ${S.lines} lines, LRU` : `cache: ${S.lines} lines, least recently used evicted first`, cx, cy - 6, { size: 10.5, color: C.muted });
      for (let s = 0; s < S.lines; s++) {
        const per = 4, x = cx + (s % per) * bw, y = cy + 4 + Math.floor(s / per) * (bh + 6), ln = cache[s];
        rbox(k, x, y, bw - 6, bh, { fill: ln != null ? alpha(C.accent, 0.12) : "transparent", stroke: alpha(C.ink, 0.3), r: 3 });
        if (ln != null) label(k, `r${Math.floor(ln * LINE / N)} c${(ln * LINE) % N}–${(ln * LINE) % N + 3}`, x + (bw - 6) / 2, y + bh / 2, { align: "center", base: "middle", size: nr ? 8.5 : 10, color: C.ink });
      }
      const done = pos, rate = done ? misses / done : 0;
      const legY = nr ? H - 14 : H - 18;
      const lx = nr ? 16 : cx, legend = [[alpha(C.bad, 0.7), "miss"], [alpha(C.good, 0.55), "hit"], [null, "in cache now"]];
      legend.reduce((xx, [col, txt]) => {
        if (col) { k.fillStyle = col; k.fillRect(xx, legY - 9, 10, 10); } else { k.strokeStyle = C.accent; k.lineWidth = 1.5; k.strokeRect(xx + 0.5, legY - 8.5, 9, 9); }
        label(k, txt, xx + 15, legY, { size: 10.5, color: C.muted }); return xx + 24 + txt.length * 6.6;
      }, lx);
      out.innerHTML = `${S.order === "row" ? "Row by row" : "Column by column"}: <b>${misses}</b> misses in ${done} accesses (${(100 * rate).toFixed(1)}%). ` +
        (S.order === "row" ? `Each miss brings a line of 4 words and the next 3 accesses hit it: 25%, whatever the cache size.` : S.lines >= N ? `A column touches 16 different lines; with ${S.lines} lines they all stay until the next 3 columns reuse them, so it's 25% again.` : `A column touches 16 different lines but only ${S.lines} fit, so each line is evicted before the next column comes back for it: every access misses.`);
    }
    return { el: root, tick(dt) { acc += dt; while (acc > 40) { acc -= 40; access(); } draw(); } };
  });

  // ---------- Caches playground: cache misses of matrix multiply, naive against blocked ----------
  L.register("blocking-misses", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { logM: 9, order: "ijk" };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => {});
    const n = 32, LINE = 8, memo = new Map();
    function sim(Mwords, b, order) { // fully associative LRU cache of Mwords words, LINE-word lines; returns misses
      const key = `${Mwords}|${b}|${order}`; if (memo.has(key)) return memo.get(key);
      const cap = Mwords / LINE, lru = new Map(); let miss = 0;
      const touch = (base, i, j) => { const l = (base + i * n + j) / LINE | 0; if (lru.has(l)) lru.delete(l); else { miss++; if (lru.size >= cap) lru.delete(lru.keys().next().value); } lru.set(l, 1); };
      const A = 0, B = n * n, Cm = 2 * n * n;
      for (let ii = 0; ii < n; ii += b) for (let jj = 0; jj < n; jj += b) for (let kk = 0; kk < n; kk += b)
        for (let x = 0; x < b; x++) for (let y = 0; y < b; y++) for (let z = 0; z < b; z++) {
          let i, j, kx; if (order === "ijk") { i = ii + x; j = jj + y; kx = kk + z; } else { i = ii + x; kx = kk + y; j = jj + z; }
          touch(A, i, kx); touch(B, kx, j); touch(Cm, i, j);
        }
      memo.set(key, miss); return miss;
    }
    const bs = [1, 2, 4, 8, 16, 32];
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.4);
      const M = 1 << S.logM, ms = bs.map(b => sim(M, b, S.order)), lower = 3 * n * n / LINE;
      const top = Math.max(...ms) * 1.08;
      const y0 = Math.floor(Math.log10(lower) * 2) / 2 - 0.3;
      const B = box(-0.5, bs.length - 0.5, y0, Math.log10(top), 64, 36, W - 84, H - 86);
      axes(k, B, { ys: [2, 3, 4, 5].filter(v => v <= Math.log10(top) && v >= y0), fy: v => "10" + "⁰¹²³⁴⁵"[v] });
      label(k, "misses (log scale)", B.left, 14, { size: 11, color: C.muted });
      ms.forEach((m, i) => {
        const x = B.X(i), w = B.width / bs.length * 0.6, fits = bs[i] * bs[i] <= M / 2;
        k.fillStyle = fits ? alpha(C.accent, 0.75) : alpha(C.ink, 0.3);
        k.fillRect(x - w / 2, B.Y(Math.log10(m)), w, B.top + B.height - B.Y(Math.log10(m)));
        label(k, `b=${bs[i]}`, x, B.top + B.height + 15, { align: "center", size: 11, color: C.ink });
        label(k, m >= 1e4 ? (m / 1000).toFixed(0) + "k" : String(m), x, B.Y(Math.log10(m)) - 5, { align: "center", size: 10.5, color: C.ink });
      });
      const ly = B.Y(Math.log10(lower)); k.strokeStyle = C.good; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.left, ly); k.lineTo(B.left + B.width, ly); k.stroke(); k.setLineDash([]);
      label(k, `dashed: compulsory misses, each line read once (${lower})`, B.left, H - 26, { size: 10.5, color: C.good });
      label(k, "orange: a b×b tile fills at most half the cache", B.left, H - 10, { size: 10.5, color: C.muted });
      const best = Math.min(...ms), bi = ms.indexOf(best);
      out.innerHTML = `C = AB with n = 32 (3 × 1024 words), cache of <b>${M} words</b> (${M / LINE} lines of 8 words), loop order ${S.order}. Naive (b = 1): ${ms[0]} misses. Best tile b = ${bs[bi]}: <b>${best}</b>, ${(ms[0] / best).toFixed(1)}× fewer. Bigger tiles mean more reuse per miss, until the tile being reused no longer fits and the misses jump back to naive.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Parallel hardware tour: an output-stationary systolic array multiplying two matrices ----------
  L.register("systolic-array", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 3 };
    let A, B, t = 0, play = false, acc = 0, seed = 3;
    const reseed = () => { const r = L.rng(seed++); A = [...Array(S.n)].map(() => [...Array(S.n)].map(() => Math.floor(r() * 5))); B = [...Array(S.n)].map(() => [...Array(S.n)].map(() => Math.floor(r() * 5))); t = 0; };
    reseed();
    wire(root, S, { step: () => { play = false; if (t < 3 * S.n - 2) t++; }, run: () => { if (t >= 3 * S.n - 2) t = 0; play = true; }, reset: () => { t = 0; play = false; }, shuffle: () => { reseed(); play = false; } }, () => { reseed(); play = false; });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.05 : 0.45), n = S.n;
      const cell = Math.min((nr ? W - 60 : W * 0.5) / (n + 1.4), (H - 60) / (n + 1.6)), x0 = nr ? 48 + cell * 0.6 : W * 0.2 + cell, y0 = 24 + cell * 1.1;
      // at step t (1-based), PE(i,j) multiplies A[i][k] * B[k][j] with k = t - 1 - i - j
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = x0 + j * cell, y = y0 + i * cell, kk = t - 1 - i - j;
        let accv = 0; for (let q = 0; q <= Math.min(kk, n - 1); q++) accv += A[i][q] * B[q][j];
        const active = kk >= 0 && kk < n, fin = kk >= n - 1;
        rbox(k, x + 3, y + 3, cell - 6, cell - 6, { fill: active ? alpha(C.accent, 0.18) : fin ? alpha(C.good, 0.12) : C.panel, stroke: active ? C.accent : alpha(C.ink, 0.35) });
        label(k, String(accv), x + cell / 2, y + cell / 2 + 4, { align: "center", base: "middle", size: Math.min(18, cell * 0.3), color: C.ink });
        if (active) {
          label(k, `${A[i][kk]}`, x + 8, y + 15, { size: Math.min(12, cell * 0.2), color: C.data });
          label(k, `${B[kk][j]}`, x + cell - 8, y + 15, { align: "right", size: Math.min(12, cell * 0.2), color: C.class1 });
        }
      }
      // incoming streams: A row i enters from the left, skewed by i; B column j from the top, skewed by j
      for (let i = 0; i < n; i++) for (let q = 0; q < n; q++) {
        const enters = q + i + 1; // step at which A[i][q] reaches PE(i,0)
        const off = enters - t; if (off <= 0 || off > n + 1) continue;
        label(k, String(A[i][q]), x0 - off * cell * 0.42, y0 + i * cell + cell / 2 + 4, { align: "center", base: "middle", size: Math.min(13, cell * 0.24), color: C.data });
      }
      for (let j = 0; j < n; j++) for (let q = 0; q < n; q++) {
        const off = q + j + 1 - t; if (off <= 0 || off > n + 1) continue;
        label(k, String(B[q][j]), x0 + j * cell + cell / 2, y0 - off * cell * 0.3, { align: "center", base: "middle", size: Math.min(13, cell * 0.24), color: C.class1 });
      }
      label(k, "A →", x0 - cell * 0.42 * (n + 1.5), y0 - 6, { size: 11, color: C.data });
      label(k, "B ↓", x0 + n * cell + 4, y0 - cell * 0.6, { size: 11, color: C.class1 });
      if (!nr) {
        const tx = x0 + n * cell + cell * 0.9, ty = y0 + 6;
        label(k, "C = AB (target)", tx, ty, { size: 11, color: C.muted });
        for (let i = 0; i < n; i++) label(k, [...Array(n)].map((_, j) => String(A[i].reduce((s, a, q) => s + a * B[q][j], 0)).padStart(3)).join(" "), tx, ty + 22 + i * 18, { size: 12.5, color: C.ink });
      }
      const T = 3 * n - 2;
      out.innerHTML = `Step <b>${t}</b> of ${T}. Each cell keeps one entry of C and adds one product per step, from an A value arriving from the left and a B value from above, then passes both on. ${n * n} cells do ${n ** 3} multiply-adds in ${T} steps, reading each input from memory only once.`;
    }
    return { el: root, tick(dt) { if (play && t < 3 * S.n - 2) { acc += dt; if (acc > 700) { acc = 0; t++; } } draw(); } };
  });

  // ---------- Parallel hardware playground: litmus tests under SC, TSO and a relaxed model ----------
  const TESTS = {
    sb: { name: "store buffering", T: [[["st", "x", 1], ["ld", "y", "r1"]], [["st", "y", 1], ["ld", "x", "r2"]]] },
    mp: { name: "message passing", T: [[["st", "data", 1], ["st", "flag", 1]], [["ld", "flag", "r1"], ["ld", "data", "r2"]]] },
  };
  function enumerate(test, model) { // returns Map outcome "r1 r2" -> one witness trace (array of strings)
    const res = new Map();
    const rec = (T, st) => {
      if (st.pc.every((p, i) => p >= T[i].length) && st.buf.every(b => !b.length)) { const o = `${st.reg.r1} ${st.reg.r2}`; if (!res.has(o)) res.set(o, st.trace); return; }
      for (let th = 0; th < 2; th++) {
        if (st.pc[th] < T[th].length) {
          const [op, v, r] = T[th][st.pc[th]], ns = { pc: st.pc.slice(), mem: { ...st.mem }, buf: st.buf.map(b => b.slice()), reg: { ...st.reg }, trace: st.trace.slice() };
          if (op === "st") {
            if (model === "tso") { ns.buf[th].push(v); ns.trace.push(`T${th}: ${v} = 1 goes into its store buffer`); }
            else { ns.mem[v] = 1; ns.trace.push(`T${th}: ${v} = 1`); }
          } else {
            const own = ns.buf[th].includes(v), val = own ? 1 : (ns.mem[v] || 0);
            ns.reg[r] = val; ns.trace.push(`T${th}: ${r} = ${v}, reads ${val}${own ? " (from its own buffer)" : ""}`);
          }
          ns.pc[th]++; rec(T, ns);
        }
        if (model === "tso" && st.buf[th].length) {
          const ns = { pc: st.pc.slice(), mem: { ...st.mem }, buf: st.buf.map(b => b.slice()), reg: { ...st.reg }, trace: st.trace.slice() };
          const v = ns.buf[th].shift(); ns.mem[v] = 1; ns.trace.push(`T${th}'s buffer drains: ${v} = 1 reaches memory`); rec(T, ns);
        }
      }
    };
    const start = { pc: [0, 0], mem: {}, buf: [[], []], reg: { r1: 0, r2: 0 }, trace: [] };
    if (model === "relaxed") { // each core may perform its two accesses (to different addresses) in either order
      const perms = p => [p, [p[1], p[0]]];
      for (const a of perms(test.T[0])) for (const b of perms(test.T[1])) rec([a, b], { ...start, trace: a === test.T[0] && b === test.T[1] ? [] : [`(reordered: ${a !== test.T[0] ? "T0" : ""}${a !== test.T[0] && b !== test.T[1] ? " and " : ""}${b !== test.T[1] ? "T1" : ""} swapped its two accesses)`] });
    } else rec(test.T, start);
    return res;
  }
  L.register("litmus", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { test: "sb", model: "sc", pick: "0 0" };
    wire(root, S, {}, () => {});
    const pickAt = []; // hit boxes
    cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const h = pickAt.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (h) S.pick = h.o; });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.2 : 0.4);
      const test = TESTS[S.test], res = enumerate(test, S.model);
      // the two threads
      const colW = nr ? (W - 24) / 2 : W * 0.22;
      test.T.forEach((prog, th) => {
        const x = 12 + th * (colW + 8);
        label(k, `thread ${th}`, x, 18, { size: 11, color: C.muted });
        prog.forEach(([op, v, r], q) => label(k, op === "st" ? `${v} = 1` : `${r} = ${v}`, x, 40 + q * 22, { size: 13.5, color: C.ink }));
      });
      label(k, `initially every variable is 0`, 12, 96, { size: 10.5, color: C.muted });
      // outcome grid
      const gx = nr ? 12 : W * 0.5, gy = nr ? 128 : 20, cs = nr ? (W - 24) / 4 : Math.min(84, (W * 0.5 - 20) / 4);
      label(k, `possible (r1, r2)? click one`, gx, gy, { size: 11, color: C.muted });
      pickAt.length = 0;
      ["0 0", "0 1", "1 0", "1 1"].forEach((o, i) => {
        const x = gx + i * cs, y = gy + 10, ok = res.has(o), sel = S.pick === o;
        rbox(k, x, y, cs - 8, 52, { fill: ok ? alpha(C.good, 0.16) : alpha(C.bad, 0.1), stroke: sel ? C.accent : alpha(C.ink, 0.3), lw: sel ? 2.5 : 1 });
        label(k, `(${o.replace(" ", ", ")})`, x + (cs - 8) / 2, y + 20, { align: "center", base: "middle", size: 13, color: C.ink });
        label(k, ok ? "✓ allowed" : "✗ never", x + (cs - 8) / 2, y + 39, { align: "center", base: "middle", size: 10.5, color: ok ? C.good : C.bad });
        pickAt.push({ x, y, w: cs - 8, h: 52, o });
      });
      // witness
      const wx = nr ? 12 : W * 0.5, wy = gy + 86;
      const tr = res.get(S.pick);
      label(k, tr ? `one execution that gives (${S.pick.replace(" ", ", ")}):` : `no execution gives (${S.pick.replace(" ", ", ")}) under this model`, wx, wy, { size: 11.5, color: tr ? C.ink : C.bad });
      (tr || []).forEach((s, i) => label(k, `${i + 1}. ${s}`, wx + 6, wy + 22 + i * (nr ? 19 : 20), { size: nr ? 11 : 12, color: C.ink }));
      const model = { sc: "Sequential consistency: some interleaving of the two programs, each in its own order.", tso: "TSO (x86): each core's stores wait in a FIFO store buffer before reaching memory; a core sees its own buffered stores.", relaxed: "Relaxed (Arm, RISC-V without fences, simplified): a core may perform two accesses to different addresses in either order." }[S.model];
      out.innerHTML = `<b>${test.name}</b>: ${res.size} of 4 outcomes allowed. ${model}`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
