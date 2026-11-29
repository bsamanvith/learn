// Tour and playground figures for the database chapters: the relational model, query processing,
// transactions, NoSQL stores and vector databases. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, label, knobs, wire, box, axes, path, dot } = L;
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
  function table(k, x, y, cols, rows, { cw = 70, rh = 20, title = "", hi = () => null, size = 11 } = {}) {
    if (title) label(k, title, x, y - 6, { size: 11, color: C.muted });
    cols.forEach((c, j) => label(k, c, x + j * cw + 6, y + rh * 0.68, { size, color: C.muted }));
    k.strokeStyle = alpha(C.ink, 0.3); k.lineWidth = 1; k.beginPath(); k.moveTo(x, y + rh); k.lineTo(x + cols.length * cw, y + rh); k.stroke();
    rows.forEach((r, i) => {
      const col = hi(i); if (col) rbox(k, x, y + rh * (i + 1) + 1, cols.length * cw, rh - 2, { fill: alpha(col, 0.22), stroke: null, r: 3 });
      r.forEach((v, j) => label(k, String(v), x + j * cw + 6, y + rh * (i + 1) + rh * 0.68, { size, color: C.ink }));
    });
  }

  // ---------- Relational tour: a nested-loop equijoin, one comparison at a time ----------
  const STU = [["ada", "maths"], ["bob", "physics"], ["cy", "maths"], ["dee", "history"]];
  const TAK = [["ada", "db"], ["ada", "ml"], ["bob", "db"], ["cy", "os"]];
  L.register("db-join", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    let s = -1; const total = STU.length * TAK.length;
    wire(root, {}, { step: () => { s = Math.min(total - 1, s + 1); }, all: () => { s = total - 1; }, reset: () => { s = -1; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.19);
      const i = s < 0 ? -1 : Math.floor(s / TAK.length), j = s < 0 ? -1 : s % TAK.length;
      const res = []; for (let a = 0; a < STU.length; a++) for (let b = 0; b < TAK.length; b++) if (a * TAK.length + b <= s && STU[a][0] === TAK[b][0]) res.push([STU[a][0], STU[a][1], TAK[b][1]]);
      const match = i >= 0 && STU[i][0] === TAK[j][0];
      const cw = nr ? 58 : 72;
      table(k, 12, 24, ["name", "dept"], STU, { cw, title: "student", hi: r => r === i ? C.accent : null });
      const tx = nr ? 12 + 2 * cw + 18 : 12 + 2 * cw + 40;
      table(k, tx, 24, ["name", "course"], TAK, { cw, title: "takes", hi: r => r === j ? (match ? C.good : C.data) : null });
      const rx = nr ? 12 : tx + 2 * cw + 40, ry = nr ? 24 + 5 * 20 + 40 : 24;
      table(k, rx, ry, ["name", "dept", "course"], res, { cw, title: "student ⋈ takes", hi: r => (match && r === res.length - 1) ? C.good : null });
      out.innerHTML = s < 0 ? `A join pairs every row of <b>student</b> with every row of <b>takes</b> and keeps the pairs whose names match: $\\sigma_{\\text{name} = \\text{name}}(\\text{student} \\times \\text{takes})$. Press <b>Step</b>.` :
        `Comparison ${s + 1} of ${total}: <b>${STU[i][0]}</b> against <b>${TAK[j][0]}</b>: ${match ? "equal, so the combined row is output." : "different, so nothing is output."} ${s === total - 1 ? `Done: ${total} comparisons for ${res.length} result rows. dee took nothing and so is absent; real databases avoid comparing every pair with indexes, hashing or sorting.` : ""}`;
      if (window.renderMathInElement) try { window.renderMathInElement(out, { delimiters: [{ left: "$", right: "$", display: false }] }); } catch {}
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Relational playground: attribute closure, keys and BCNF ----------
  L.register("db-closure", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const ATT = "SCTRG", NAMES = { S: "student", C: "course", T: "teacher", R: "room", G: "grade" };
    const F = [["C", "T"], ["T", "R"], ["SC", "G"]];
    const S = { X: new Set(["C"]) };
    const acts = {}; [...ATT].forEach(a => { acts[a.toLowerCase()] = () => { S.X.has(a) ? S.X.delete(a) : S.X.add(a); }; });
    wire(root, S, acts);
    const closure = X => { const Y = new Set(X), steps = []; let ch = true; while (ch) { ch = false; for (const [l, r] of F) if ([...l].every(c => Y.has(c)) && [...r].some(c => !Y.has(c))) { [...r].forEach(c => Y.add(c)); steps.push(`${l} → ${r}`); ch = true; } } return { Y, steps }; };
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.58 : 0.12);
      const { Y, steps } = closure(S.X), sup = Y.size === ATT.length;
      const minimal = sup && [...S.X].every(a => { const Z = new Set(S.X); Z.delete(a); return closure(Z).Y.size < ATT.length; });
      const bw = nr ? (W - 24 - 4 * 6) / 5 : 92;
      label(k, nr ? "attributes X and closure X⁺" : "chosen attributes X (toggle below) and their closure X⁺", 12, 16, { size: 11, color: C.muted });
      [...ATT].forEach((a, i) => {
        const x = 12 + i * (bw + 6), inX = S.X.has(a), inY = Y.has(a);
        rbox(k, x, 28, bw, 44, { fill: inX ? alpha(C.accent, 0.35) : inY ? alpha(C.good, 0.28) : C.panel, stroke: alpha(C.ink, inX || inY ? 0.5 : 0.2) });
        label(k, a, x + bw / 2, 46, { align: "center", base: "middle", size: 15, color: C.ink });
        label(k, NAMES[a], x + bw / 2, 63, { align: "center", base: "middle", size: 9.5, color: C.muted });
      });
      const fx = nr ? 12 : 12 + 5 * (bw + 6) + 30, fy = nr ? 100 : 28;
      label(k, "functional dependencies", fx, fy - 6, { size: 11, color: C.muted });
      F.forEach(([l, r], i) => { const used = steps.includes(`${l} → ${r}`); label(k, `${l} → ${r}`, fx, fy + 14 + i * 20, { size: 13, color: used ? C.good : C.muted }); if (used) label(k, `step ${steps.indexOf(`${l} → ${r}`) + 1}`, fx + 70, fy + 14 + i * 20, { size: 10.5, color: C.good }); });
      out.innerHTML = `X = {${[...S.X].sort().join(", ") || "∅"}}, closure X⁺ = {${[...Y].sort().join(", ") || "∅"}}${steps.length ? `, found by applying ${steps.join(", then ")}` : ""}. ` +
        (sup ? (minimal ? `X⁺ is every attribute and no smaller subset works, so <b>X is a candidate key</b>.` : `X⁺ is every attribute, so X is a <b>superkey</b>, but not minimal.`) : `X determines only part of the row, so it is not a key.`) +
        ` The dependency C → T has a left side that is not a key, which is a <b>BCNF violation</b>: a course's teacher is repeated in every row for that course.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Query processing tour: searching a B+-tree ----------
  L.register("db-btree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { key: 51 }; knobs(root, S, 0); ints(root, S, ["key"]);
    const keys = [...Array(32)].map((_, i) => 3 * i), F = 4;
    const leaves = []; for (let i = 0; i < keys.length; i += F) leaves.push(keys.slice(i, i + F));
    const mid = []; for (let i = 0; i < leaves.length; i += F) mid.push(leaves.slice(i, i + F).map(l => l[0]));
    const rootKeys = mid.map(m => m[0]);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.75 : 0.3);
      const q = Math.round(S.key);
      const mi = Math.max(0, rootKeys.filter(v => v <= q).length - 1), li = mi * F + Math.max(0, mid[mi].filter(v => v <= q).length - 1);
      const found = leaves[li].includes(q);
      const lw = (W - 24) / leaves.length, rows = [18, H * 0.38, H * 0.72], nh = nr ? 22 : 26;
      const node = (x, y, w, vals, on, col) => { rbox(k, x, y, w, nh, { fill: on ? alpha(col, 0.25) : C.panel, stroke: alpha(C.ink, on ? 0.6 : 0.25), r: 4 }); const cw = w / F; vals.forEach((v, j) => label(k, String(v), x + cw * j + cw / 2, y + nh / 2, { align: "center", base: "middle", size: nr ? 8.5 : 11, color: on && v === q ? C.accent : C.ink })); };
      const rw = Math.min(W * 0.3, 200), rxx = W / 2 - rw / 2;
      const mw = Math.min((W - 24) / 2 - 20, 260), mx = j => 12 + j * (W - 24) / 2 + ((W - 24) / 2 - mw) / 2;
      leaves.forEach((l, j) => { const x = 12 + j * lw + 2; const par = Math.floor(j / F); k.strokeStyle = alpha(C.ink, (par === mi && j === li) ? 0.8 : 0.15); k.lineWidth = (par === mi && j === li) ? 2 : 1; k.beginPath(); k.moveTo(mx(par) + mw * ((j % F) + 0.5) / F, rows[1] + nh); k.lineTo(x + (lw - 4) / 2, rows[2]); k.stroke(); });
      mid.forEach((m, j) => { k.strokeStyle = alpha(C.ink, j === mi ? 0.8 : 0.15); k.lineWidth = j === mi ? 2 : 1; k.beginPath(); k.moveTo(rxx + rw * (j + 0.5) / F, rows[0] + nh); k.lineTo(mx(j) + mw / 2, rows[1]); k.stroke(); });
      node(rxx, rows[0], rw, rootKeys, true, C.data);
      mid.forEach((m, j) => node(mx(j), rows[1], mw, m, j === mi, C.data));
      leaves.forEach((l, j) => {
        const x = 12 + j * lw + 2, on = j === li;
        if (!nr) { node(x, rows[2], lw - 4, l, on, found ? C.good : C.bad); return; }
        rbox(k, x, rows[2], lw - 4, nh, { fill: on ? alpha(found ? C.good : C.bad, 0.25) : C.panel, stroke: alpha(C.ink, on ? 0.6 : 0.25), r: 4 });
        label(k, on && found ? String(q) : `${l[0]}…`, x + (lw - 4) / 2, rows[2] + nh / 2, { align: "center", base: "middle", size: 9, color: on && found ? C.accent : C.ink });
      });
      label(k, "root", 12, rows[0] + nh / 2, { base: "middle", size: 10.5, color: C.muted });
      label(k, "leaves (linked, hold the rows)", 12, rows[2] + nh + 16, { size: 10.5, color: C.muted });
      const pos = keys.filter(v => v < q).length + 1;
      out.innerHTML = `Looking for <b>${q}</b>: the root sends us to child ${mi + 1}, that node to leaf ${li + 1}, where it is <b>${found ? "found" : "absent"}</b>. Three node reads, against ${Math.min(pos, keys.length)} rows for a scan from the start. With 512 keys per node, three levels hold over a hundred million keys.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Query processing playground: what each join algorithm costs in page reads ----------
  L.register("db-joincost", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lm: 3, ln: 2.7, lb: 2 };
    knobs(root, S, 1);
    const pg = v => { const n = Math.round(10 ** v); return n >= 1e6 ? `${fmt(n / 1e6, 1)}M` : n >= 1e3 ? `${fmt(n / 1e3, 1)}k` : String(n); };
    const outs = () => [["lm", "pages"], ["ln", "pages"], ["lb", "pages"]].forEach(([key, u]) => { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = `${pg(S[key])} ${u}`; });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", outs));
    function costs() {
      const M = Math.round(10 ** S.lm), N = Math.round(10 ** S.ln), B = Math.max(3, Math.round(10 ** S.lb)), sm = Math.min(M, N);
      const passes = n => n <= B ? 0 : 1 + Math.ceil(Math.log(Math.ceil(n / B)) / Math.log(B - 1));
      const sortCost = n => 2 * n * passes(n);
      const hashParts = sm <= B - 2 ? 0 : Math.max(1, Math.ceil(Math.log(sm / (B - 2)) / Math.log(B - 1)));
      return [
        ["block nested loop", sm <= B - 2 ? M + N : M + Math.ceil(M / (B - 2)) * N],
        ["sort-merge join", sortCost(M) + sortCost(N) + M + N],
        ["hash join", 2 * (M + N) * hashParts + M + N],
        ["read both once (lower bound)", M + N]];
    }
    function draw() {
      outs();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const cs = costs(), lmax = Math.log10(Math.max(...cs.map(c => c[1]))) + 0.15, lmin = Math.log10(Math.min(...cs.map(c => c[1]))) - 0.6;
      const x0 = nr ? 12 : 220, x1 = W - 70, rh = (H - 40) / cs.length, X = v => x0 + (x1 - x0) * (Math.log10(Math.max(1, v)) - lmin) / (lmax - lmin);
      const best = Math.min(...cs.slice(0, 3).map(c => c[1]));
      cs.forEach(([nm, c], i) => {
        const y = 14 + i * rh, by = nr ? y + 16 : y + rh * 0.2;
        label(k, nm, 12, nr ? y + 10 : y + rh / 2, { base: "middle", size: 11, color: C.ink });
        rbox(k, x0, by, Math.max(2, X(c) - x0), nr ? rh - 24 : rh * 0.6, { fill: alpha(i === 3 ? C.muted : c === best ? C.good : C.accent, 0.6), stroke: null, r: 3 });
        label(k, c.toLocaleString(), X(c) + 6, by + (nr ? rh - 24 : rh * 0.6) / 2, { base: "middle", size: 10.5, color: C.ink });
      });
      label(k, `page I/Os, log scale from ${Math.round(10 ** lmin).toLocaleString()}`, x0, H - 8, { size: 10, color: C.muted });
      const M = Math.round(10 ** S.lm), N = Math.round(10 ** S.ln), B = Math.round(10 ** S.lb), win = cs.slice(0, 3).find(c => c[1] === best)[0];
      out.innerHTML = `R has ${M.toLocaleString()} pages, S ${N.toLocaleString()}, and the buffer ${B.toLocaleString()}. Cheapest: <b>${win}</b>, ${fmt(best / (M + N), 1)}× the cost of reading both once. ${Math.min(M, N) <= B - 2 ? "The smaller input fits in memory, so every algorithm reads each input once." : B * B > Math.min(M, N) ? "The buffer exceeds the square root of the smaller input, so hashing needs only one partitioning pass: 3(M + N)." : "The buffer is small, so sorting and hashing need several passes, and block nested loop rescans S many times."}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Transactions tour: interleave two deposits, watch for a lost update ----------
  L.register("db-schedule", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const OPS = { 1: [["r", "read x"], ["w", "x ← x + 100"]], 2: [["r", "read x"], ["w", "x ← x + 50"]] };
    let st;
    const reset = () => { st = { x: 100, pc: { 1: 0, 2: 0 }, loc: { 1: null, 2: null }, sched: [] }; };
    reset();
    const go = t => { if (st.pc[t] >= 2) return; const [op] = OPS[t][st.pc[t]]; if (op === "r") st.loc[t] = st.x; else st.x = st.loc[t] + (t === 1 ? 100 : 50); st.sched.push([t, op, op === "r" ? st.loc[t] : st.x]); st.pc[t]++; };
    wire(root, {}, { t1: () => go(1), t2: () => go(2), reset });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.86 : 0.24);
      const colW = nr ? (W - 36) / 2 : W * 0.22, lx = 12, rx = 12 + colW + 12;
      label(k, "T1: deposit 100", lx, 16, { size: 11.5, color: C.accent }); label(k, "T2: deposit 50", rx, 16, { size: 11.5, color: C.data });
      st.sched.forEach(([t, op, v], i) => {
        const x = t === 1 ? lx : rx, y = 30 + i * 26;
        rbox(k, x, y, colW, 22, { fill: alpha(t === 1 ? C.accent : C.data, 0.18), stroke: null, r: 4 });
        label(k, op === "r" ? `read x = ${v}` : `write x = ${v}`, x + 8, y + 15, { size: 11.5, color: C.ink });
      });
      const gx = nr ? W / 2 : W * 0.66, gy = nr ? 30 + 4 * 26 + 50 : H * 0.45;
      // the precedence graph
      const e12 = [], e21 = [];
      for (let a = 0; a < st.sched.length; a++) for (let b = a + 1; b < st.sched.length; b++) { const [ta, oa] = st.sched[a], [tb, ob] = st.sched[b]; if (ta !== tb && (oa === "w" || ob === "w")) (ta === 1 ? e12 : e21).push(1); }
      label(k, "precedence graph", gx - 60, gy - 34, { size: 11, color: C.muted });
      dot(k, gx - 50, gy, 18, C.panel, C.accent, 2); label(k, "T1", gx - 50, gy, { align: "center", base: "middle", size: 12, color: C.ink });
      dot(k, gx + 50, gy, 18, C.panel, C.data, 2); label(k, "T2", gx + 50, gy, { align: "center", base: "middle", size: 12, color: C.ink });
      if (e12.length) arrow(k, gx - 30, gy - 6, gx + 30, gy - 6, C.ink, 1.5);
      if (e21.length) arrow(k, gx + 30, gy + 6, gx - 30, gy + 6, C.ink, 1.5);
      label(k, `x = ${st.x}`, gx, gy + 44, { align: "center", size: 15, color: C.ink });
      const done = st.pc[1] === 2 && st.pc[2] === 2, cyc = e12.length && e21.length;
      out.innerHTML = !st.sched.length ? `x starts at 100. Choose which transaction takes its next step. Any order that runs one transaction completely before the other ends with x = 250.` :
        done ? (cyc ? `x = <b>${st.x}</b>, not 250: a <b>lost update</b>. The precedence graph has edges both ways, a cycle, so no serial order explains this schedule: it is not serialisable.` : `x = <b>${st.x}</b>. The graph has edges one way only, so this schedule is equivalent to a serial one.`) :
        `Each conflicting pair (same item, at least one write, different transactions) adds an arrow from the earlier to the later transaction.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Transactions playground: anomalies under three isolation levels ----------
  const SCEN = {
    lost: { name: "lost update", ops: [[1, "read balance = 100"], [2, "read balance = 100"], [1, "write balance = 200"], [2, "write balance = 150"], [1, "commit"], [2, "commit"]],
      res: { rc: ["bad", "Both commit; balance ends at 150, so T1's deposit of 100 is lost."], si: ["ok", "T2 aborts at commit: T1 already committed a write to balance (first committer wins). Retried, T2 makes it 250."], ser: ["ok", "T2 is aborted, as under snapshot isolation; the retry gives 250."] } },
    skew: { name: "write skew", ops: [[1, "read: both on call"], [2, "read: both on call"], [1, "set alice off call"], [2, "set bob off call"], [1, "commit"], [2, "commit"]],
      res: { rc: ["bad", "Both commit, and nobody is on call, although each transaction alone kept the rule 'at least one doctor on call'."], si: ["bad", "Both commit: they wrote different rows, so first-committer-wins sees no conflict. Write skew is the anomaly snapshot isolation allows."], ser: ["ok", "Serialisable snapshot isolation detects that each read something the other then wrote (a dangerous structure) and aborts T2."] } },
    nonrep: { name: "non-repeatable read", ops: [[1, "read price = 10"], [2, "write price = 12"], [2, "commit"], [1, "read price again"], [1, "commit"]],
      res: { rc: ["bad", "T1's second read sees 12: each statement sees the latest committed data, so two reads in one transaction disagree."], si: ["ok", "T1 reads 10 both times, from the snapshot taken when it started."], ser: ["ok", "T1 reads 10 both times; the schedule is equivalent to T1 then T2."] } } };
  L.register("db-isolation", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { scen: "lost", level: "rc" };
    wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.0 : 0.21);
      const sc = SCEN[S.scen], [verdict, text] = sc.res[S.level];
      const colW = nr ? (W - 36) / 2 : W * 0.3, lx = 12, rx = lx + colW + 12, rh = nr ? 28 : 26;
      label(k, "T1", lx, 16, { size: 12, color: C.accent }); label(k, "T2", rx, 16, { size: 12, color: C.data });
      sc.ops.forEach(([t, txt], i) => {
        let t2 = txt;
        if (S.scen === "nonrep" && i === 3) t2 = S.level === "rc" ? "read price = 12" : "read price = 10";
        if (S.scen === "lost" && i === 5 && S.level !== "rc") t2 = "commit → ABORT";
        if (S.scen === "skew" && i === 5 && S.level === "ser") t2 = "commit → ABORT";
        const x = t === 1 ? lx : rx, y = 26 + i * rh, ab = t2.includes("ABORT");
        rbox(k, x, y, colW, rh - 4, { fill: alpha(ab ? C.bad : t === 1 ? C.accent : C.data, 0.18), stroke: null, r: 4 });
        label(k, t2, x + 8, y + rh / 2, { base: "middle", size: nr ? 10 : 11.5, color: C.ink });
      });
      const ox = nr ? 12 : W * 0.68, oy = nr ? 26 + sc.ops.length * rh + 16 : 30, ow = nr ? W - 24 : W * 0.3;
      rbox(k, ox, oy, ow, 64, { fill: alpha(verdict === "ok" ? C.good : C.bad, 0.18), stroke: alpha(verdict === "ok" ? C.good : C.bad, 0.6) });
      label(k, verdict === "ok" ? "prevented" : "anomaly", ox + 12, oy + 26, { size: 15, color: C.ink });
      label(k, sc.name, ox + 12, oy + 48, { size: 11, color: C.muted });
      out.innerHTML = `<b>${{ rc: "Read committed", si: "Snapshot isolation", ser: "Serialisable" }[S.level]}</b>, ${sc.name}: ${text}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- NoSQL tour: consistent hashing on a ring ----------
  const hash32 = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  L.register("db-ring", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { e: "off" };
    wire(root, S, {}, () => {});
    const NODES = ["A", "B", "C", "D", "E"], V = 3, KEYS = [...Array(60)].map((_, i) => hash32(`key${i}`));
    const pts = nodes => nodes.flatMap(n => [...Array(V)].map((_, v) => [hash32(`${n}#${v}`), n])).sort((a, b) => a[0] - b[0]);
    const own = (P, x) => (P.find(p => p[0] >= x) || P[0])[1];
    const P4 = pts(NODES.slice(0, 4)), P5 = pts(NODES);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.1 : 0.42);
      const cols = { A: C.accent, B: C.data, C: C.good, D: violet(), E: C.bad };
      const P = S.e === "on" ? P5 : P4, cx = nr ? W / 2 : W * 0.3, cy = nr ? W * 0.45 : H / 2, R = nr ? W * 0.36 : H * 0.38;
      const ang = x => -Math.PI / 2 + 2 * Math.PI * x;
      k.strokeStyle = alpha(C.ink, 0.25); k.lineWidth = 2; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      let moved = 0;
      KEYS.forEach(x => { const o4 = own(P4, x), o = own(P, x), mv = o !== o4; if (mv) moved++; const a = ang(x); dot(k, cx + (R - 14) * Math.cos(a), cy + (R - 14) * Math.sin(a), mv ? 5 : 3.5, alpha(cols[o], mv ? 1 : 0.7), mv ? C.ink : null, 1.5); });
      P.forEach(([x, n]) => { const a = ang(x); dot(k, cx + R * Math.cos(a), cy + R * Math.sin(a), 9, cols[n]); label(k, n, cx + (R + 18) * Math.cos(a), cy + (R + 18) * Math.sin(a), { align: "center", base: "middle", size: 11, color: C.ink }); });
      let modMoved = 0; KEYS.forEach(x => { if (Math.floor(x * 1e6) % 4 !== Math.floor(x * 1e6) % 5) modMoved++; });
      if (!nr) { const lx = W * 0.62; ["Each node sits at 3 points on the ring", "(virtual nodes). A key belongs to the", "first node point clockwise from it."].forEach((t, i) => label(k, t, lx, 40 + i * 18, { size: 11.5, color: C.ink })); }
      out.innerHTML = S.e === "off" ? `60 keys (small dots) on a ring of 4 nodes, coloured by owner. Add node E and see which keys move.` :
        `Adding E moved <b>${moved}</b> of 60 keys (circled), all of them to E, about 1/5 as expected. With "hash mod n", going from 4 to 5 nodes would move ${modMoved} of 60.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- NoSQL playground: a log-structured merge tree ----------
  L.register("db-lsm", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { bloom: "off" }, CAP = 4, L0MAX = 4, RATIO = 4;
    let st, r = L.rng(9);
    const reset = () => { st = { mem: new Map(), l0: [], l1: [], l2: [], user: 0, disk: 0, seq: 0 }; r = L.rng(9); };
    reset();
    const mergeRuns = runs => { const m = new Map(); for (const run of runs) for (const [kk, v] of run) if (!m.has(kk)) m.set(kk, v); return [...m.entries()].sort((a, b) => a[0] - b[0]); }; // newest first in input
    const put = () => {
      st.mem.set(Math.floor(r() * 64), ++st.seq); st.user++;
      if (st.mem.size >= CAP) { const run = [...st.mem.entries()].sort((a, b) => a[0] - b[0]); st.l0.unshift(run); st.disk += run.length; st.mem = new Map(); }
      if (st.l0.length >= L0MAX) { st.l1 = mergeRuns([...st.l0, st.l1]); st.disk += st.l1.length; st.l0 = []; }
      if (st.l1.length > CAP * L0MAX) { st.l2 = mergeRuns([st.l1, st.l2]); st.disk += st.l2.length; st.l1 = []; }
    };
    wire(root, S, { one: put, ten: () => { for (let i = 0; i < 10; i++) put(); }, reset }, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.72 : 0.24);
      const lx = nr ? 64 : 110, cw = Math.min(14, (W - lx - 16) / 64), cell = nr ? 10 : cw, rows = [["memtable", [[...st.mem.entries()]]], ["L0", st.l0], ["L1", [st.l1]], ["L2", [st.l2]]];
      let y = 20;
      rows.forEach(([nm, runs], i) => {
        label(k, nm, 12, y + 10, { size: 11, color: C.muted });
        if (i === 0) label(k, "(in memory)", 12, y + 24, { size: 9.5, color: C.muted });
        const n = Math.max(1, runs.length);
        runs.forEach((run, j) => {
          const yy = y + j * (cell + 4);
          rbox(k, lx, yy, 64 * cw, cell, { fill: C.panel, stroke: alpha(C.ink, 0.15), lw: 1, r: 2 });
          run.forEach(([kk]) => { k.fillStyle = alpha(i === 0 ? C.accent : i === 1 ? C.data : i === 2 ? violet() : C.good, 0.75); k.fillRect(lx + kk * cw + 0.25, yy + 0.5, Math.max(1, cw - 0.5), cell - 1); });
        });
        y += Math.max(1, n) * (cell + 4) + 18;
      });
      label(k, "key 0 → 63", lx, y, { size: 10, color: C.muted });
      const runsOnDisk = st.l0.length + (st.l1.length ? 1 : 0) + (st.l2.length ? 1 : 0);
      const reads = S.bloom === "on" ? `about 1 plus false positives (10 bits per key: 1% per run)` : `up to ${runsOnDisk}`;
      out.innerHTML = `${st.user} writes made; ${st.disk} entries written to disk, a write amplification of <b>${st.user ? fmt(st.disk / st.user, 2) : "0"}</b>. A memtable of ${CAP} keys is flushed as a sorted run to L0; ${L0MAX} L0 runs are merged into L1, and an L1 over ${CAP * L0MAX} keys is merged into L2, keeping only the newest value of each key. A read checks the memtable, then ${runsOnDisk} sorted runs newest first: ${reads} run reads. Turn the Bloom filters ${S.bloom === "on" ? "off" : "on"} to compare.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Vector databases: shared 2-D data ----------
  function vecData(seed = 4, n = 320, nc = 9) {
    const r = L.rng(seed), gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / Math.sqrt(0.5); };
    const cen = [...Array(nc)].map(() => [0.12 + 0.76 * r(), 0.12 + 0.76 * r()]);
    return [...Array(n)].map(() => { const c = cen[Math.floor(r() * nc)]; return [Math.min(0.99, Math.max(0.01, c[0] + 0.06 * gauss())), Math.min(0.99, Math.max(0.01, c[1] + 0.06 * gauss()))]; });
  }
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  function kmeans2(P, c, seed = 2) {
    const r = L.rng(seed); let Cs = [...Array(c)].map(() => P[Math.floor(r() * P.length)].slice()), as = [];
    for (let it = 0; it < 12; it++) {
      as = P.map(p => { let b = 0; Cs.forEach((q, j) => { if (d2(p, q) < d2(p, Cs[b])) b = j; }); return b; });
      Cs = Cs.map((q, j) => { const m = P.filter((_, i) => as[i] === j); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : q; });
    }
    return { Cs, as };
  }
  // ---------- Vector databases tour: an IVF index ----------
  L.register("db-ivf", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { probe: 1 }; knobs(root, S, 0); ints(root, S, ["probe"]);
    const P = vecData(), { Cs, as } = kmeans2(P, 16), K = 5; let q = [0.47, 0.52];
    cv.addEventListener("pointerdown", e => { const b = cv.getBoundingClientRect(), side = Math.min(b.width, b.height) - 20, ox = (b.width - side) / 2; q = [Math.min(0.99, Math.max(0.01, (e.clientX - b.left - ox) / side)), Math.min(0.99, Math.max(0.01, (e.clientY - b.top - 10) / side))]; });
    function draw() {
      const { k, W, H } = fit(cv, narrowOf(cv) ? 1.0 : 0.4);
      const side = Math.min(W, H) - 20, ox = (W - side) / 2, X = p => [ox + p[0] * side, 10 + p[1] * side];
      const probe = Math.round(S.probe), order = Cs.map((c, j) => [d2(c, q), j]).sort((a, b) => a[0] - b[0]).slice(0, probe).map(x => x[1]);
      const cand = P.map((p, i) => i).filter(i => order.includes(as[i]));
      const truth = P.map((p, i) => [d2(p, q), i]).sort((a, b) => a[0] - b[0]).slice(0, K).map(x => x[1]);
      const found = cand.map(i => [d2(P[i], q), i]).sort((a, b) => a[0] - b[0]).slice(0, K).map(x => x[1]);
      // cells: shade a coarse grid by nearest centroid
      const g = 40; for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) { const p = [(a + 0.5) / g, (b + 0.5) / g]; let j = 0; Cs.forEach((c, jj) => { if (d2(p, c) < d2(p, Cs[j])) j = jj; }); if (order.includes(j)) { k.fillStyle = alpha(C.accent, 0.12); const [x, y] = X([a / g, b / g]); k.fillRect(x, y, side / g + 0.5, side / g + 0.5); } }
      k.strokeStyle = alpha(C.ink, 0.25); k.strokeRect(ox, 10, side, side);
      P.forEach((p, i) => { const [x, y] = X(p); dot(k, x, y, 2.6, alpha(order.includes(as[i]) ? C.data : C.muted, order.includes(as[i]) ? 0.9 : 0.35)); });
      Cs.forEach(c => { const [x, y] = X(c); k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x - 4, y - 4); k.lineTo(x + 4, y + 4); k.moveTo(x + 4, y - 4); k.lineTo(x - 4, y + 4); k.stroke(); });
      truth.forEach(i => { const [x, y] = X(P[i]); dot(k, x, y, 6, null, found.includes(i) ? C.good : C.bad, 1.8); });
      const [qx, qy] = X(q); dot(k, qx, qy, 6, C.accent, C.ink, 1.5);
      const rec = truth.filter(i => found.includes(i)).length;
      out.innerHTML = `The ${P.length} vectors are split into 16 lists by k-means (× marks the centroids). A query searches only the <b>${probe}</b> list${probe > 1 ? "s" : ""} whose centroids are nearest (shaded), scanning ${cand.length} vectors (${fmt(100 * cand.length / P.length, 0)}%). Of the true 5 nearest neighbours (rings), it finds <b>${rec}</b>${rec < K ? "; the red ones sit just across a cell boundary" : ""}. Tap the square to move the query.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Vector databases playground: greedy search on a proximity graph ----------
  L.register("db-graph", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 4, ef: 4 }; knobs(root, S, 0); ints(root, S, ["m", "ef"]);
    const P = vecData(4, 260, 9), G0 = L.rng(11), qs = [17, 93, 151, 208, 240].map(i => [Math.min(0.98, Math.max(0.02, P[i][0] + 0.06 * (G0() - 0.5))), Math.min(0.98, Math.max(0.02, P[i][1] + 0.06 * (G0() - 0.5)))]);
    let q = qs[0], G = null, gm = -1, qi = 0;
    wire(root, S, { query: () => { qi = (qi + 1) % qs.length; q = qs[qi]; } });
    function build(m) {
      const r = L.rng(3), nb = P.map(() => new Set());
      P.forEach((p, i) => { P.map((o, j) => [d2(p, o), j]).filter(x => x[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, m).forEach(([, j]) => { nb[i].add(j); nb[j].add(i); }); const j = Math.floor(r() * P.length); if (j !== i) { nb[i].add(j); nb[j].add(i); } });
      return nb.map(s => [...s]);
    }
    function search(ef) {
      const start = 0, seen = new Set([start]), path = [];
      let cand = [[d2(P[start], q), start]], best = [[d2(P[start], q), start]];
      while (cand.length) {
        cand.sort((a, b) => a[0] - b[0]); const [du, u] = cand.shift();
        best.sort((a, b) => a[0] - b[0]);
        if (best.length >= ef && du > best[best.length - 1][0]) break;
        path.push(u);
        for (const v of G[u]) { if (seen.has(v)) continue; seen.add(v); const dv = d2(P[v], q); if (best.length < ef || dv < best[best.length - 1][0]) { cand.push([dv, v]); best.push([dv, v]); best.sort((a, b) => a[0] - b[0]); if (best.length > ef) best.pop(); } }
      }
      return { seen, path, res: best.slice(0, 3).map(x => x[1]) };
    }
    function draw() {
      const m = Math.round(S.m), ef = Math.round(S.ef); if (gm !== m) { G = build(m); gm = m; }
      const { k, W, H } = fit(cv, narrowOf(cv) ? 1.0 : 0.5);
      const side = Math.min(W, H) - 20, ox = (W - side) / 2, X = p => [ox + p[0] * side, 10 + p[1] * side];
      const { seen, path: pth, res } = search(Math.max(3, ef));
      k.lineWidth = 0.6; k.strokeStyle = alpha(C.ink, 0.12);
      G.forEach((ns, i) => ns.forEach(j => { if (j > i) { const [a, b] = X(P[i]), [c, d] = X(P[j]); k.beginPath(); k.moveTo(a, b); k.lineTo(c, d); k.stroke(); } }));
      P.forEach((p, i) => { const [x, y] = X(p); dot(k, x, y, seen.has(i) ? 3.2 : 2.2, seen.has(i) ? alpha(C.data, 0.9) : alpha(C.muted, 0.4)); });
      k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath(); pth.forEach((i, t) => { const [x, y] = X(P[i]); t ? k.lineTo(x, y) : k.moveTo(x, y); }); k.stroke();
      const truth = P.map((p, i) => [d2(p, q), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
      truth.forEach(i => { const [x, y] = X(P[i]); dot(k, x, y, 6, null, res.includes(i) ? C.good : C.bad, 1.8); });
      const [sx, sy] = X(P[0]); dot(k, sx, sy, 5, C.ink); label(k, "entry", sx + 8, sy - 6, { size: 10, color: C.muted });
      const [qx, qy] = X(q); dot(k, qx, qy, 6, C.accent, C.ink, 1.5);
      const rec = truth.filter(i => res.includes(i)).length;
      out.innerHTML = `Each vector links to its ${m} nearest neighbours plus one random long link. The search starts at the entry point and keeps the <b>${Math.max(3, ef)}</b> best candidates seen (ef), always expanding the closest unexpanded one (orange path). It computed ${seen.size} distances (${fmt(100 * seen.size / P.length, 0)}% of the vectors) and found <b>${rec} of the 3</b> true nearest neighbours (rings). Raise ef or m to trade speed for recall.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
