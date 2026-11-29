// Tour and playground figures for CS core, batch 2: programming fundamentals, memory and C, search trees,
// heaps and union–find. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, C, alpha, fit, label, dot, knobs, wire } = L;
  const narrowOf = cv => cv.clientWidth < 600;
  const sup = n => String(n).replace(/[0-9]/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
  function rrect(k, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function cell(k, x, y, w, h, fill, stroke, text, tcolor, size) {
    rrect(k, x, y, w, h, Math.min(4, w / 5)); if (fill) { k.fillStyle = fill; k.fill(); } if (stroke) { k.strokeStyle = stroke; k.lineWidth = 1; k.stroke(); }
    if (text !== undefined && text !== null && w >= 14) label(k, String(text), x + w / 2, y + h / 2 + 0.5, { align: "center", base: "middle", size: size || Math.min(12, Math.max(9, w * 0.42)), color: tcolor || C.ink });
  }
  function setPlay(root, on, a = "play", t = ["Play", "Pause"]) { const b = root.querySelector(`[data-act="${a}"]`); if (b) b.textContent = on ? t[1] : t[0]; }
  function seg(k, x1, y1, x2, y2, color, lw = 1.5, dash = null) { k.strokeStyle = color; k.lineWidth = lw; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); k.setLineDash([]); }
  function arrow(k, x1, y1, x2, y2, color, lw = 1.6, dash = null) {
    seg(k, x1, y1, x2, y2, color, lw, dash);
    const a = Math.atan2(y2 - y1, x2 - x1), s = 7;
    k.fillStyle = color; k.beginPath(); k.moveTo(x2, y2); k.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)); k.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  // A curved pointer arrow, bowing to the right, for memory diagrams.
  function curveArrow(k, x1, y1, x2, y2, color, bow, dash) {
    const cx = Math.max(x1, x2) + bow, cy = (y1 + y2) / 2;
    k.strokeStyle = color; k.lineWidth = 1.6; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x1, y1); k.quadraticCurveTo(cx, cy, x2, y2); k.stroke(); k.setLineDash([]);
    const a = Math.atan2(y2 - cy, x2 - cx), s = 7;
    k.fillStyle = color; k.beginPath(); k.moveTo(x2, y2); k.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)); k.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)); k.closePath(); k.fill();
  }
  function node(k, x, y, r, text, fill, stroke, tcolor) {
    dot(k, x, y, r, C.panel || "#fff", null); dot(k, x, y, r, fill, stroke, 1.5);
    if (r >= 7) label(k, String(text), x, y + 0.5, { align: "center", base: "middle", size: Math.min(12, Math.max(8, r * 0.85)), color: tcolor || C.ink });
  }
  // A player for precomputed frames: Step, Play, Back, and a clock.
  function player(root, S, getN, onReset) {
    S.i = 0; S.play = false; let acc = 0;
    const api = {
      step: () => { if (S.i < getN() - 1) S.i++; else { S.play = false; setPlay(root, false); } },
      back: () => { if (S.i > 0) S.i--; },
      play: () => { if (S.i >= getN() - 1) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
      reset: () => { S.i = 0; S.play = false; setPlay(root, false); if (onReset) onReset(); },
      tick: (dt, ms) => { if (!S.play) return; acc += dt || 0; if (acc > ms) { acc = 0; api.step(); } },
    };
    return api;
  }

  // ---------- programming fundamentals: the call stack and the call tree of a recursive function ----------
  function traceCalls(fn, n) {
    const nodes = [], ev = [];
    function call(label, parent, depth, body) {
      const id = nodes.length, nd = { id, label, parent, depth, kids: [], val: null };
      nodes.push(nd); if (parent !== null) nodes[parent].kids.push(id);
      ev.push({ t: "call", id });
      const v = body(id); nd.val = v; ev.push({ t: "ret", id, v }); return v;
    }
    const fact = (m, p, d) => call(`fact(${m})`, p, d, id => m <= 1 ? 1 : m * fact(m - 1, id, d + 1));
    const fib = (m, p, d) => call(`fib(${m})`, p, d, id => m <= 1 ? m : fib(m - 1, id, d + 1) + fib(m - 2, id, d + 1));
    const pw = (m, p, d) => call(`pow(2, ${m})`, p, d, id => { if (m === 0) return 1; const h = pw(m >> 1, id, d + 1); return m % 2 ? 2 * h * h : h * h; });
    if (fn === "fact") fact(n, null, 0); else if (fn === "fib") fib(n, null, 0); else pw(n, null, 0);
    return { nodes, ev };
  }
  L.register("cs-call-stack", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { fn: "fib", n: 5 };
    let tr = null;
    const nOf = () => S.fn === "fib" ? Math.min(6, Math.round(S.n)) : S.fn === "pow" ? Math.round(S.n * 2.5) : Math.round(S.n);
    const build = () => { tr = traceCalls(S.fn, nOf()); };
    const start = () => { S.i = Math.min(9, tr.ev.length); };
    const P = player(root, S, () => tr.ev.length + 1);
    knobs(root, S, 0);
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { build(); P.reset(); }));
    wire(root, S, { step: P.step, back: P.back, play: P.play, reset: P.reset, finish: () => { S.i = tr.ev.length; } }, () => { build(); P.reset(); });
    build(); start();
    function draw(dt) {
      P.tick(dt, 520);
      const nr = narrowOf(cv), Wc = cv.clientWidth || 300, Dn = tr.nodes.reduce((m, d) => Math.max(m, d.depth + 1), 0);
      const spH = 40 + (Math.max(6, Dn) + 1) * 22, { k, W, H } = fit(cv, nr ? (spH + 250) / Wc : 0.38);
      // replay events 0..i-1
      const st = [], done = new Map(); let maxD = 0, calls = 0, last = null;
      for (let e = 0; e < Math.min(S.i, tr.ev.length); e++) {
        const x = tr.ev[e]; last = x;
        if (x.t === "call") { st.push(x.id); calls++; maxD = Math.max(maxD, st.length); } else { st.pop(); done.set(x.id, x.v); }
      }
      const seen = new Set(); for (let e = 0; e < Math.min(S.i, tr.ev.length); e++) seen.add(tr.ev[e].id);
      // left/top: the stack of frames, bottom = main
      const sp = nr ? { x: 0, y: 0, w: W, h: spH } : { x: 0, y: 0, w: W * 0.3, h: H };
      const tp = nr ? { x: 0, y: spH + 10, w: W, h: H - spH - 10 } : { x: W * 0.3 + 24, y: 0, w: W * 0.7 - 24, h: H };
      label(k, "call stack (top = running)", sp.x + 4, sp.y + 14, { size: 11, color: C.ink });
      const fh = Math.min(26, (sp.h - 30) / (Math.max(6, Dn) + 1)), fw = sp.w - 8;
      const frames = ["main", ...st.map(id => id)];
      frames.forEach((f, j) => {
        const y = sp.y + sp.h - 10 - (j + 1) * fh, top = j === frames.length - 1;
        const nd = f === "main" ? null : tr.nodes[f];
        const txt = f === "main" ? "main" : nd.label + (nd.kids.filter(c => done.has(c)).length ? "  ← " + nd.kids.filter(c => done.has(c)).map(c => `${tr.nodes[c].label} = ${done.get(c)}`).join(", ") : "");
        cell(k, sp.x + 4, y, fw, fh - 3, top ? alpha(C.accent, 0.25) : alpha(C.data, 0.12), alpha(C.line, 1));
        label(k, txt.length * 6.6 > fw - 10 ? txt.slice(0, Math.max(6, Math.floor((fw - 14) / 6.6))) + "…" : txt, sp.x + 10, y + (fh - 3) / 2 + 0.5, { base: "middle", size: 11, color: C.ink });
      });
      // right/bottom: the call tree; x by leaf order
      label(k, nr ? "call tree (orange = on the stack)" : "call tree (grey = not yet called, orange = on the stack)", tp.x + 4, tp.y + 14, { size: 11, color: C.ink });
      const leaves = []; (function walk(id) { const nd = tr.nodes[id]; if (!nd.kids.length) leaves.push(id); nd.kids.forEach(walk); })(0);
      const pos = new Map(); let li = 0; const nl = leaves.length, D = tr.nodes.reduce((m, d) => Math.max(m, d.depth), 0);
      (function place(id) { const nd = tr.nodes[id]; let x; if (!nd.kids.length) { x = (li++ + 0.5) / nl; } else { nd.kids.forEach(place); x = nd.kids.reduce((s, c) => s + pos.get(c).x, 0) / nd.kids.length; } pos.set(id, { x, y: nd.depth }); })(0);
      const bw = tp.w - 16, top = tp.y + 34, dy = Math.min(46, (tp.h - 62) / Math.max(1, D));
      const P2 = id => { const p = pos.get(id); return [tp.x + 8 + p.x * bw, top + p.y * dy]; };
      const onStack = new Set(st);
      tr.nodes.forEach(nd => { if (nd.parent !== null) { const [x1, y1] = P2(nd.parent), [x2, y2] = P2(nd.id); seg(k, x1, y1, x2, y2, seen.has(nd.id) ? alpha(C.ink, 0.45) : alpha(C.line, 1)); } });
      const r = Math.max(4, Math.min(19, bw / nl / 2.4, dy / 2.6));
      tr.nodes.forEach(nd => {
        const [x, y] = P2(nd.id), isDone = done.has(nd.id), isOn = onStack.has(nd.id);
        const fill = isOn ? alpha(C.accent, 0.35) : isDone ? alpha(C.data, 0.3) : alpha(C.ink, 0.04);
        const txt = isDone ? (done.get(nd.id) < 1000 ? String(done.get(nd.id)) : "2" + sup(+nd.label.match(/\d+\)$/)[0].slice(0, -1))) : nd.label.replace(/^[a-z]+\(/, "").replace(/\)$/, "").replace("2, ", "");
        node(k, x, y, r, txt, fill, isOn ? C.accent : seen.has(nd.id) ? alpha(C.ink, 0.5) : alpha(C.line, 1), seen.has(nd.id) ? C.ink : C.muted);
      });
      const total = tr.nodes.length, Dmax = D + 1;
      const what = !last ? "press Step to start" : last.t === "call" ? `called ${tr.nodes[last.id].label}` : `${tr.nodes[last.id].label} returned ${last.v}`;
      out.innerHTML = `${what} · calls so far <b>${calls}</b> of ${total} · deepest stack so far <b>${maxD}</b> frames (whole run: ${Dmax})` +
        (S.fn === "fib" ? " · fib makes 2·fib(n+1) − 1 calls but its stack is only n deep" : S.fn === "pow" ? " · halving the exponent: depth ⌊log₂ n⌋ + 2" : " · one frame per level: depth n");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- memory and C: stepping through small programs, with the stack, the heap and pointers ----------
  // Each program is a list of steps; each step is a snapshot of the stack, the heap and the output.
  function programs() {
    const P = {};
    const clone = o => JSON.parse(JSON.stringify(o));
    function script(code, f) {
      const st = { stack: [{ fn: "main", vars: [] }], heap: [], out: "" }, steps = [];
      const snap = (line, note, bad = false) => steps.push({ line, note, bad, ...clone(st) });
      f(st, snap); return { code, steps };
    }
    const frame = (st, fn) => { const f = { fn, vars: [] }; st.stack.push(f); return f; };
    const v = (f, n, val, ptr) => { const x = { n, v: val }; if (ptr) x.ptr = ptr; f.vars.push(x); return x; };
    P.ok = script([
      "int *make(int n) {", "  int *p = malloc(n * sizeof(int));", "  for (int i = 0; i < n; i++) p[i] = i * i;", "  return p;", "}",
      "int main(void) {", "  int *a = make(3);", "  printf(\"%d\\n\", a[2]);", "  free(a);", "  a = NULL;", "  return 0;", "}"], (st, snap) => {
      const m = st.stack[0]; const a = v(m, "a", "?");
      snap(6, "main starts: its frame holds the local a, not yet set (C does not zero it).");
      const f = frame(st, "make"); v(f, "n", 3); const p = v(f, "p", "?");
      snap(7, "Calling make pushes a new frame with its parameter n and local p.");
      st.heap.push({ id: "h1", cells: ["?", "?", "?"], state: "live", size: 12 }); p.v = "→"; p.ptr = "h1";
      snap(2, "malloc finds 12 free bytes on the heap and returns their address; p holds it.");
      st.heap[0].cells = [0, 1, 4]; snap(3, "Writing p[i] writes into the heap block, through the pointer.");
      st.stack.pop(); a.v = "→"; a.ptr = "h1";
      snap(4, "make returns: its frame is gone, but the heap block lives on, and a now holds its address.");
      st.out = "4"; snap(8, "a[2] is *(a + 2): the int 8 bytes past the block's start.");
      st.heap[0].state = "freed"; a.dang = true;
      snap(9, "free gives the block back. a still holds the old address: a dangling pointer, harmless only if never used.");
      a.v = "NULL"; delete a.ptr; delete a.dang; snap(10, "Setting a = NULL makes any later mistake crash loudly instead of corrupting memory.");
      snap(11, "Every malloc was matched by exactly one free, and no pointer was used after its free.");
    });
    P.dangling = script([
      "int *bad(void) {", "  int x = 42;", "  return &x;        // address of a local", "}", "void other(void) { int z = 7; }",
      "int main(void) {", "  int *q = bad();", "  other();", "  printf(\"%d\\n\", *q);   // undefined", "}"], (st, snap) => {
      const m = st.stack[0]; const q = v(m, "q", "?");
      snap(6, "main starts with the local q.");
      const f = frame(st, "bad"); const x = v(f, "x", "?"); snap(7, "Calling bad pushes its frame.");
      x.v = 42; snap(2, "x lives in bad's frame, on the stack.");
      f.dead = true; q.v = "→"; q.ptr = "bad.x"; q.dang = true;
      snap(3, "bad returns &x and its frame is popped. q points into stack memory that no longer belongs to anyone.", true);
      st.stack.pop(); const g = frame(st, "other"); g.vars.push({ n: "z", v: 7 }); q.ptr = "other.z";
      snap(8, "Calling other reuses the same stack bytes for its own local z. q now points at z.", true);
      st.stack.pop(); const ghost = frame(st, "other"); ghost.dead = true; ghost.vars.push({ n: "z", v: 7 }); st.out = "7";
      snap(9, "*q reads whatever is there now: 7 here, 42 or garbage elsewhere. The C standard calls this undefined behaviour.", true);
    });
    P.leak = script([
      "void work(void) {", "  char *buf = malloc(100);", "  strcpy(buf, \"hi\");", "  return;          // forgot free(buf)", "}",
      "int main(void) {", "  for (int i = 0; i < 3; i++)", "    work();", "}"], (st, snap) => {
      const m = st.stack[0]; const i = v(m, "i", 0);
      snap(7, "main loops three times.");
      for (let t = 0; t < 3; t++) {
        i.v = t; const f = frame(st, "work"); const b = v(f, "buf", "?"); snap(8, `Iteration ${t}: calling work.`);
        st.heap.push({ id: "h" + t, cells: ["…"], state: "live", size: 100 }); b.v = "→"; b.ptr = "h" + t; snap(2, "malloc(100) returns a fresh block.");
        st.heap[t].cells = ["\"hi\""]; snap(3, "The block now holds the string.");
        st.stack.pop(); st.heap[t].state = "leaked";
        snap(4, `work returns. The only pointer to the block was buf, which died with the frame: ${100 * (t + 1)} bytes now unreachable and never freed.`, true);
      }
      snap(9, "A leak doesn't crash. A long-running server leaking 100 bytes per request runs out of memory after a few million requests.", true);
    });
    P.uaf = script([
      "int main(void) {", "  int *p = malloc(sizeof(int));", "  *p = 5;", "  free(p);", "  int *r = malloc(sizeof(int));  // may reuse it",
      "  *r = 9;", "  printf(\"%d\\n\", *p);   // use after free", "}"], (st, snap) => {
      const m = st.stack[0]; const p = v(m, "p", "?"); snap(1, "main starts.");
      st.heap.push({ id: "h1", cells: ["?"], state: "live", size: 4 }); p.v = "→"; p.ptr = "h1"; snap(2, "p points to a new 4-byte block.");
      st.heap[0].cells = [5]; snap(3, "*p = 5 writes into the block.");
      st.heap[0].state = "freed"; p.dang = true; snap(4, "free returns the block to the allocator. p still holds its address.");
      const r = v(m, "r", "→", "h1"); st.heap[0].state = "live"; st.heap[0].cells = ["?"];
      snap(5, "The allocator hands the same block to the next malloc of the same size, which is typical. p and r now alias.", true);
      st.heap[0].cells = [9]; snap(6, "Writing through r changes what p sees.", true);
      st.out = "9"; snap(7, "p prints 9, not 5. In an attacker's hands, a use-after-free lets one object's data be read or written as another's.", true);
      void r;
    });
    P.overflow = script([
      "int main(void) {", "  int secret = 1234;", "  int a[4];", "  for (int i = 0; i <= 4; i++)  // one too many", "    a[i] = 0;",
      "  printf(\"%d\\n\", secret);", "}"], (st, snap) => {
      const m = st.stack[0];
      const s = v(m, "secret", "?"); snap(1, "main's frame. Assume (as many compilers do) that secret sits just past the end of a.");
      s.v = 1234; snap(2, "secret = 1234.");
      m.vars.unshift({ n: "a[3]", v: "?" }); m.vars.unshift({ n: "a[2]", v: "?" }); m.vars.unshift({ n: "a[1]", v: "?" }); m.vars.unshift({ n: "a[0]", v: "?" });
      snap(3, "int a[4] reserves 16 bytes: a[0] to a[3]. C stores no length anywhere.");
      for (let t = 0; t <= 4; t++) {
        if (t < 4) { m.vars[t].v = 0; snap(5, `a[${t}] = 0 writes 4 bytes at a + ${4 * t}.`); }
        else { s.v = 0; s.hit = true; snap(5, "a[4] = 0 writes at a + 16, past the array: C doesn't check, and the bytes there are secret's.", true); }
      }
      st.out = "0"; snap(6, "secret is now 0. Overwrite a return address instead and you have the classic stack-smashing attack.", true);
    });
    return P;
  }
  const PROGS = programs();
  L.register("cs-memory", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { prog: root.dataset.prog || "ok" };
    const cur = () => PROGS[S.prog];
    const P = player(root, S, () => cur().steps.length);
    wire(root, S, { step: P.step, back: P.back, play: P.play, reset: P.reset }, () => P.reset());
    S.i = Math.min(3, cur().steps.length - 1);
    function draw(dt) {
      P.tick(dt, 1500);
      const pr = cur(), s = pr.steps[Math.min(S.i, pr.steps.length - 1)], nr = narrowOf(cv);
      const lh = nr ? 15 : 17, codeH = pr.code.length * lh + 30;
      const { k, W, H } = fit(cv, nr ? (codeH + 330) / (cv.clientWidth || 300) : Math.max(0.34, (codeH + 20) / (cv.clientWidth || 800)));
      const cp = nr ? { x: 0, y: 0, w: W, h: codeH } : { x: 0, y: 0, w: W * 0.5, h: H };
      const mp = nr ? { x: 0, y: codeH + 10, w: W, h: H - codeH - 10 } : { x: W * 0.5 + 18, y: 0, w: W * 0.5 - 18, h: H };
      // code listing
      const maxLen = Math.max(...pr.code.map(l => l.length)), fs = Math.max(8, Math.min(12, (cp.w - 32 - 0.2 * maxLen) / (maxLen * 0.6)));
      label(k, "program", cp.x + 4, cp.y + 14, { size: 11, color: C.ink });
      pr.code.forEach((ln, j) => {
        const y = cp.y + 26 + j * lh, on = s.line === j + 1;
        if (on) { k.fillStyle = s.bad ? alpha(C.bad || C.accent, 0.2) : alpha(C.accent, 0.18); k.fillRect(cp.x, y - 1, cp.w, lh); }
        label(k, String(j + 1).padStart(2, " "), cp.x + 4, y + lh / 2, { base: "middle", size: fs - 1 });
        k.letterSpacing = "0.2px"; label(k, ln, cp.x + 26, y + lh / 2, { base: "middle", size: fs, color: on ? C.ink : alpha(C.ink, 0.75) }); k.letterSpacing = "0px";
      });
      // memory: stack frames from the top (stack grows down), heap blocks below
      label(k, "stack (grows down)", mp.x + 4, mp.y + 14, { size: 11, color: C.ink });
      const rowH = 22, vw = Math.min(140, mp.w * 0.42), nameW = Math.min(70, mp.w * 0.22);
      const where = new Map(); let y = mp.y + 24;
      s.stack.forEach(f => {
        const hgt = 20 + Math.max(1, f.vars.length) * rowH + 6;
        rrect(k, mp.x + 4, y, nameW + vw + 18, hgt, 6);
        k.fillStyle = f.dead ? alpha(C.ink, 0.02) : alpha(C.data, 0.08); k.fill();
        k.setLineDash(f.dead ? [4, 3] : []); k.strokeStyle = f.dead ? alpha(C.bad || C.accent, 0.8) : alpha(C.line, 1); k.lineWidth = 1; k.stroke(); k.setLineDash([]);
        label(k, f.fn + (f.dead ? " (popped)" : ""), mp.x + 10, y + 13, { size: 10.5, color: f.dead ? (C.bad || C.accent) : C.muted });
        f.vars.forEach((x, j) => {
          const yy = y + 20 + j * rowH;
          label(k, x.n, mp.x + 10, yy + rowH / 2, { base: "middle", size: 11, color: C.ink });
          cell(k, mp.x + 10 + nameW, yy + 2, vw, rowH - 5, x.hit ? alpha(C.bad || C.accent, 0.35) : alpha(C.ink, 0.04), alpha(C.line, 1), x.v, C.ink, 11);
          where.set(`${f.fn}.${x.n}`, [mp.x + 10 + nameW + vw, yy + rowH / 2]);
          if (x.ptr) x._at = [mp.x + 10 + nameW + vw - 8, yy + rowH / 2];
        });
        y += hgt + 8;
      });
      let hy = Math.max(y + 18, mp.y + mp.h * 0.45);
      label(k, s.heap.length ? "heap" : "heap (empty)", mp.x + 4, hy, { size: 11, color: C.ink }); hy += 8;
      let hx = mp.x + 4;
      s.heap.forEach(b => {
        const cw = Math.max(34, Math.min(46, (mp.w - 20) / 6)), w = b.cells.length * cw;
        if (hx + w > mp.x + mp.w - 4) { hx = mp.x + 4; hy += 52; }
        const col = b.state === "live" ? C.data : b.state === "freed" ? C.muted : (C.bad || C.accent);
        b.cells.forEach((c, j) => cell(k, hx + j * cw, hy, cw - 2, 24, alpha(col, b.state === "live" ? 0.22 : 0.1), b.state === "live" ? alpha(C.line, 1) : col, c, b.state === "freed" ? C.muted : C.ink, 11));
        label(k, `${b.size} B · ${b.state}`, hx, hy + 38, { size: 10, color: b.state === "live" ? C.muted : col });
        where.set(b.id, [hx + 2, hy + 12]);
        hx += w + 14;
      });
      // pointers
      s.stack.forEach(f => f.vars.forEach(x => {
        if (!x.ptr || !where.has(x.ptr)) return;
        const [x1, y1] = x._at, [x2, y2] = where.get(x.ptr), bad = x.dang;
        if (x.ptr.includes(".")) curveArrow(k, x1 + 8, y1, x2 + 2, y2, bad ? (C.bad || C.accent) : C.accent, 40, bad ? [5, 3] : null);
        else arrow(k, x1 + 8, y1, x2, y2 - 12, bad ? (C.bad || C.accent) : C.accent, 1.6, bad ? [5, 3] : null);
      }));
      out.innerHTML = `step ${S.i + 1} of ${pr.steps.length} · line ${s.line}: ${s.note}` + (s.out ? ` · output: <b>${s.out}</b>` : "");
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- search trees: a plain BST against an AVL tree, on random or sorted keys ----------
  function bstInsert(rt, key) { if (!rt) return { k: key, l: null, r: null }; if (key < rt.k) rt.l = bstInsert(rt.l, key); else rt.r = bstInsert(rt.r, key); return rt; }
  const ht = t => t ? t.h : 0;
  function avlInsert(t, key, cnt) {
    if (!t) return { k: key, l: null, r: null, h: 1 };
    if (key < t.k) t.l = avlInsert(t.l, key, cnt); else t.r = avlInsert(t.r, key, cnt);
    const up = x => { x.h = 1 + Math.max(ht(x.l), ht(x.r)); return x; };
    const rotR = y => { const x = y.l; y.l = x.r; x.r = y; up(y); cnt.rot++; return up(x); };
    const rotL = x => { const y = x.r; x.r = y.l; y.l = x; up(x); cnt.rot++; return up(y); };
    up(t); const b = ht(t.l) - ht(t.r);
    if (b > 1) { if (key >= t.l.k) t.l = rotL(t.l); return rotR(t); }
    if (b < -1) { if (key < t.r.k) t.r = rotR(t.r); return rotL(t); }
    return t;
  }
  const height = t => t ? 1 + Math.max(height(t.l), height(t.r)) : 0;
  function depthSum(t, d = 1) { return t ? d + depthSum(t.l, d + 1) + depthSum(t.r, d + 1) : 0; }
  L.register("cs-bst", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 15, kind: root.dataset.kind || "plain", order: "random", seed: 2, shown: 15, play: false };
    let keys = [], acc = 0;
    function make() { const n = Math.round(S.n), a = Array.from({ length: n }, (_, i) => i + 1); if (S.order === "random") { const r = rng(S.seed * 41 + n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } else if (S.order === "reversed") a.reverse(); keys = a; S.shown = n; }
    knobs(root, S, 0);
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", make));
    wire(root, S, {
      shuffle: () => { S.seed++; make(); },
      step: () => { S.shown = S.shown >= keys.length ? 1 : S.shown + 1; },
      play: () => { if (S.shown >= keys.length) S.shown = 0; S.play = !S.play; setPlay(root, S.play); },
    }, () => make());
    make();
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 380) { acc = 0; if (S.shown < keys.length) S.shown++; else { S.play = false; setPlay(root, false); } } }
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42);
      const ins = keys.slice(0, S.shown), cnt = { rot: 0 }; let t = null;
      ins.forEach(x => { t = S.kind === "avl" ? avlInsert(t, x, cnt) : bstInsert(t, x); });
      const h = height(t), n = ins.length, last = ins[ins.length - 1];
      // layout: x by rank (in-order), y by depth
      const pos = new Map(); let rank = 0;
      (function walk(x, d) { if (!x) return; walk(x.l, d + 1); pos.set(x.k, { r: rank++, d }); walk(x.r, d + 1); })(t, 0);
      const top = 34, dy = Math.min(48, (H - top - 22) / Math.max(1, h - 1)), cw = (W - 20) / Math.max(1, n);
      const P2 = key => { const p = pos.get(key); return [10 + (p.r + 0.5) * cw, top + p.d * dy]; };
      const rr = Math.max(3, Math.min(15, cw / 2.3, dy / 2.4));
      (function edges(x) { if (!x) return; [x.l, x.r].forEach(c => { if (c) { const [a, b] = P2(x.k), [c1, c2] = P2(c.k); seg(k, a, b, c1, c2, alpha(C.ink, 0.35)); } }); edges(x.l); edges(x.r); })(t);
      // the search path to the last key inserted
      const path = new Set(); let z = t; while (z) { path.add(z.k); if (z.k === last) break; z = last < z.k ? z.l : z.r; }
      (function nodes(x) { if (!x) return; const [a, b] = P2(x.k), isLast = x.k === last, onP = path.has(x.k); node(k, a, b, rr, x.k, isLast ? alpha(C.accent, 0.45) : onP ? alpha(C.accent, 0.15) : alpha(C.data, 0.25), isLast || onP ? C.accent : alpha(C.ink, 0.5)); nodes(x.l); nodes(x.r); })(t);
      const lg = Math.ceil(Math.log2(n + 1));
      label(k, (S.kind === "avl" ? "AVL tree" : "plain BST") + (nr ? ` · ${S.order} order` : ` · keys inserted in ${S.order} order · orange: path to the newest key`), 10, 16, { size: nr ? 10.5 : 11.5, color: C.ink });
      const avgDepth = n ? depthSum(t) / n : 0;
      out.innerHTML = `${n} keys · height <b>${h}</b> (best possible ⌈log₂(n+1)⌉ = ${lg}${S.kind === "avl" ? `, AVL bound 1.44·log₂(n+2) ≈ ${(1.4405 * Math.log2(n + 2) - 0.3277).toFixed(1)}` : ""}) · average search <b>${avgDepth.toFixed(2)}</b> comparisons` +
        (S.kind === "avl" ? ` · rotations <b>${cnt.rot}</b>` : (S.order !== "random" && n > 3 ? " · <b>sorted input made a linked list</b>" : ""));
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- heaps: a binary min-heap as a tree and as an array, with sift-up and sift-down ----------
  L.register("cs-heap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { seed: 4, play: false, i: 0 };
    let a = [], frames = [], acc = 0, opName = "";
    const r = rng(S.seed * 101);
    const rand = () => 1 + Math.floor(r() * 99);
    function siftDown(b, i, fr, n = b.length) {
      let c = 0;
      for (;;) {
        const l = 2 * i + 1, rr = l + 1; let m = i;
        if (l < n) { c++; if (b[l] < b[m]) m = l; }
        if (rr < n) { c++; if (b[rr] < b[m]) m = rr; }
        fr.push({ a: b.slice(), hi: [i, ...(l < n ? [l] : []), ...(rr < n ? [rr] : [])], note: m === i ? `${b[i]} is no bigger than its children: stop` : `swap ${b[i]} with its smaller child ${b[m]}` });
        if (m === i) return c;
        [b[i], b[m]] = [b[m], b[i]]; i = m;
      }
    }
    function op(kind) {
      const b = a.slice(), fr = []; let cmp = 0;
      if (kind === "insert") {
        if (b.length >= 31) return; const x = rand(); b.push(x); let i = b.length - 1;
        fr.push({ a: b.slice(), hi: [i], note: `insert ${x} at the end (index ${i})` });
        while (i > 0) { const p = (i - 1) >> 1; cmp++; if (b[p] <= b[i]) { fr.push({ a: b.slice(), hi: [p, i], note: `${b[p]} ≤ ${b[i]}: heap order holds, stop` }); break; } fr.push({ a: b.slice(), hi: [p, i], note: `${b[i]} < parent ${b[p]}: swap up` }); [b[p], b[i]] = [b[i], b[p]]; i = p; }
        fr.push({ a: b.slice(), hi: [i], note: "done" }); opName = "insert (sift up)";
      } else if (kind === "extract") {
        if (!b.length) return; const mn = b[0], lastV = b.pop();
        if (b.length) { b[0] = lastV; fr.push({ a: b.slice(), hi: [0], note: `removed the minimum ${mn}; moved the last item ${lastV} to the root` }); cmp = siftDown(b, 0, fr); }
        else fr.push({ a: [], hi: [], note: `removed ${mn}; the heap is empty` });
        opName = `extract-min (removed ${mn})`;
      } else {
        const n = 15; b.length = 0; for (let j = 0; j < n; j++) b.push(rand());
        fr.push({ a: b.slice(), hi: [], note: "15 random keys in array order: not yet a heap" });
        for (let j = (n >> 1) - 1; j >= 0; j--) cmp += siftDown(b, j, fr);
        fr.push({ a: b.slice(), hi: [], note: "every parent ≤ its children: a heap" }); opName = "heapify (bottom-up)";
      }
      a = b; frames = fr; S.i = 0; S.play = true; setPlay(root, true); S.cmp = cmp;
    }
    wire(root, S, {
      insert: () => op("insert"), extract: () => op("extract"), heapify: () => op("heapify"),
      step: () => { S.play = false; setPlay(root, false); if (S.i < frames.length - 1) S.i++; },
      play: () => { if (S.i >= frames.length - 1) S.i = 0; S.play = !S.play; setPlay(root, S.play); },
    });
    op("heapify"); S.i = frames.length - 1; S.play = false; setPlay(root, false);
    function draw(dt) {
      if (S.play) { acc += dt || 0; if (acc > 650) { acc = 0; if (S.i < frames.length - 1) S.i++; else { S.play = false; setPlay(root, false); } } }
      const f = frames[Math.min(S.i, frames.length - 1)] || { a, hi: [], note: "" }, b = f.a, n = b.length, hi = new Set(f.hi);
      const nr = narrowOf(cv), Wc = cv.clientWidth || 300, D = Math.max(1, Math.floor(Math.log2(Math.max(1, n))) + 1), arrH = 58, top = 22, dy = nr ? 46 : 54;
      const { k, W, H } = fit(cv, (top + (Math.max(4, D) - 1) * dy + 46 + arrH) / Wc);
      const P2 = i => { const d = Math.floor(Math.log2(i + 1)), p = i - (2 ** d - 1); return [10 + (p + 0.5) / 2 ** d * (W - 20), top + d * dy]; };
      const rr = Math.max(6, Math.min(15, (W - 20) / 2 ** Math.min(4, D - 1) / 2.4));
      for (let i = 1; i < n; i++) { const [x1, y1] = P2((i - 1) >> 1), [x2, y2] = P2(i); seg(k, x1, y1, x2, y2, alpha(C.ink, 0.3)); }
      for (let i = 0; i < n; i++) { const [x, y] = P2(i); node(k, x, y, rr, b[i], hi.has(i) ? alpha(C.accent, 0.4) : alpha(C.data, 0.25), hi.has(i) ? C.accent : alpha(C.ink, 0.5)); }
      // the same heap as an array
      const ay = H - arrH + 10, cw = Math.min(34, (W - 20) / Math.max(15, n));
      label(k, "array: children of i at 2i+1 and 2i+2", 10, ay - 6, { size: 10.5 });
      for (let i = 0; i < n; i++) { cell(k, 10 + i * cw, ay, cw - 2, 22, hi.has(i) ? alpha(C.accent, 0.4) : alpha(C.data, 0.18), alpha(C.line, 1), b[i], C.ink, cw < 22 ? 9 : 11); if (cw >= 20 || i % 4 === 0) label(k, String(i), 10 + i * cw + (cw - 2) / 2, ay + 34, { align: "center", size: 9 }); }
      out.innerHTML = `${opName}: ${f.note} · step ${S.i + 1} of ${frames.length} · comparisons <b>${S.cmp || 0}</b> · ${n} keys, height ${n ? Math.floor(Math.log2(n)) : 0} = ⌊log₂ n⌋`;
    }
    return { el: root, tick(dt) { draw(dt); } };
  });

  // ---------- union–find: a forest of parent pointers, with and without the two heuristics ----------
  L.register("cs-union-find", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 16, S = { link: root.dataset.link || "rank", compress: root.dataset.compress || "on", seq: "chain", seed: 1 };
    let par, rank, ops, cost, lastPath, steps, cursor;
    function reset() { par = Array.from({ length: N }, (_, i) => i); rank = new Array(N).fill(0); ops = 0; cost = 0; lastPath = []; cursor = 0; steps = plan(); }
    function plan() { // the sequence of unions to replay
      if (S.seq === "chain") return Array.from({ length: N - 1 }, (_, i) => [i, i + 1]);
      const r = rng(S.seed * 17 + 3), out = []; for (let i = 0; i < 40; i++) out.push([Math.floor(r() * N), Math.floor(r() * N)]); return out;
    }
    function find(x, rec) {
      const path = [x]; while (par[x] !== x) { x = par[x]; path.push(x); }
      cost += path.length - 1; if (rec) lastPath = path.slice();
      if (S.compress === "on") path.forEach(y => { par[y] = x; });
      return x;
    }
    function union(a, b) {
      let ra = find(a, true); const p1 = lastPath; let rb = find(b, true); lastPath = p1.concat(lastPath); ops++;
      if (ra === rb) return;
      if (S.link === "rank") { if (rank[ra] > rank[rb]) [ra, rb] = [rb, ra]; par[ra] = rb; if (rank[ra] === rank[rb]) rank[rb]++; }
      else par[ra] = rb;
    }
    const next = () => { if (cursor < steps.length) { const [a, b] = steps[cursor++]; union(a, b); } };
    wire(root, S, {
      union: next, all: () => { while (cursor < steps.length) next(); },
      find: () => { const x = S.seq === "chain" ? 0 : Math.floor(rng(ops * 7 + cost)() * N); find(x, true); ops++; },
      reset: () => { S.seed++; reset(); },
    }, () => reset());
    reset(); for (let j = 0; j < 8; j++) next();
    function depth(x) { let d = 0; while (par[x] !== x) { x = par[x]; d++; } return d; }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.38);
      const kids = Array.from({ length: N }, () => []); for (let i = 0; i < N; i++) if (par[i] !== i) kids[par[i]].push(i);
      const roots = [...Array(N).keys()].filter(i => par[i] === i);
      const pos = new Map(); let leaf = 0; const maxD = Math.max(...[...Array(N).keys()].map(depth));
      function place(x, d) { if (!kids[x].length) { pos.set(x, [leaf++, d]); return; } kids[x].forEach(c => place(c, d + 1)); const xs = kids[x].map(c => pos.get(c)[0]); pos.set(x, [(Math.min(...xs) + Math.max(...xs)) / 2, d]); }
      roots.forEach(rt => { place(rt, 0); leaf += 0.35; });
      const top = 46, cw = (W - 20) / Math.max(1, leaf - 0.35), dy = Math.min(56, (H - top - 22) / Math.max(1, maxD));
      const P2 = x => { const [a, d] = pos.get(x); return [10 + (a + 0.5) * cw, top + d * dy]; };
      const rr = Math.max(6, Math.min(14, cw / 2.3, dy / 2.4)), onPath = new Set(lastPath);
      for (let i = 0; i < N; i++) if (par[i] !== i) { const [x1, y1] = P2(i), [x2, y2] = P2(par[i]); arrow(k, x1, y1 - rr, x2, y2 + rr, onPath.has(i) ? C.accent : alpha(C.ink, 0.4), 1.4); }
      for (let i = 0; i < N; i++) { const [x, y] = P2(i), isR = par[i] === i; node(k, x, y, rr, i, onPath.has(i) ? alpha(C.accent, 0.4) : isR ? alpha(C.data, 0.4) : alpha(C.data, 0.15), isR ? C.data : alpha(C.ink, 0.5)); }
      label(k, nr ? "arrows: parent pointers · dark: roots" : "each arrow is a parent pointer · roots (dark) name their set · orange: the last find's path", 10, 16, { size: 11, color: C.ink });
      const done = cursor >= steps.length;
      out.innerHTML = `${roots.length} sets · tallest tree <b>${maxD}</b> · operations <b>${ops}</b> · pointer steps in all finds <b>${cost}</b>` +
        ` · ${S.link === "rank" ? "union by rank" : "naive linking"}, ${S.compress === "on" ? "path compression" : "no compression"}` + (done ? " · sequence finished" : ` · next union(${steps[cursor][0]}, ${steps[cursor][1]})`);
    }
    return { el: root, tick() { draw(); } };
  });
})();
