// Tour and playground figures for the distributed-systems and security-principles chapters:
// clocks and failure detectors, quorums and CRDTs, Raft elections, the tail at scale and checkpointing,
// password guessing and attack trees. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, label, knobs, wire, box, axes, curve, dot } = L;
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
  const setOut = (root, key, text) => { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = text; };
  const violet = () => { try { return getComputedStyle(document.documentElement).getPropertyValue("--event-both").trim() || "#6b4c9a"; } catch { return "#6b4c9a"; } };

  // ---------- Distributed basics tour: a space-time diagram with Lamport and vector clocks ----------
  // Events in real-time order: [process, kind, index of the matching send for a receive].
  const EVS = [[0, "l"], [0, "s"], [1, "l"], [1, "r", 1], [2, "l"], [1, "s"], [2, "s"], [2, "r", 5], [0, "r", 6], [0, "s"], [1, "l"], [1, "r", 9], [2, "l"]];
  function clocks() {
    const lam = [0, 0, 0], vec = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], out = [];
    EVS.forEach(([p, kind, src]) => {
      if (kind === "r") { lam[p] = Math.max(lam[p], out[src].lam) + 1; vec[p] = vec[p].map((v, i) => Math.max(v, out[src].vec[i])); vec[p][p]++; }
      else { lam[p]++; vec[p][p]++; }
      out.push({ lam: lam[p], vec: vec[p].slice() });
    });
    return out;
  }
  const CL = clocks();
  const vlt = (a, b) => a.every((x, i) => x <= b[i]) && a.some((x, i) => x < b[i]);
  L.register("dist-clocks", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ev: 8, clock: "vec" }; knobs(root, S, 0); ints(root, S, ["ev"]);
    wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const e = Math.min(EVS.length - 1, Math.max(0, Math.round(S.ev))); setOut(root, "ev", String(e + 1)); const lx = nr ? 30 : 48, rx = W - 16;
      const X = i => lx + (i + 0.5) * (rx - lx) / EVS.length, Y = p => (nr ? 34 : 30) + p * (H - (nr ? 60 : 56)) / 2;
      [0, 1, 2].forEach(p => { k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1.5; k.beginPath(); k.moveTo(lx, Y(p)); k.lineTo(rx, Y(p)); k.stroke(); label(k, `P${p}`, 8, Y(p), { base: "middle", size: 12, color: C.ink }); });
      EVS.forEach(([p, kind, src], i) => { if (kind === "r") { const sp = EVS[src][0]; arrow(k, X(src), Y(sp), X(i), Y(p) + (Y(p) > Y(sp) ? -7 : 7), alpha(C.ink, 0.5), 1.3); } });
      const sel = CL[e];
      EVS.forEach(([p], i) => {
        const c = CL[i], past = vlt(c.vec, sel.vec), fut = vlt(sel.vec, c.vec), me = i === e;
        const col = me ? C.accent : past ? C.good : fut ? C.data : C.muted;
        dot(k, X(i), Y(p), me ? 8 : 6, me || past || fut ? col : C.panel, col, 2);
        const t = S.clock === "lam" ? String(c.lam) : nr ? c.vec.join("") : `[${c.vec.join(",")}]`;
        label(k, t, X(i), Y(p) + (p === 0 ? -14 : 18), { align: "center", base: "middle", size: nr ? 9.5 : 10.5, color: me ? C.ink : C.muted });
      });
      const past = CL.filter(c => vlt(c.vec, sel.vec)).length, fut = CL.filter(c => vlt(sel.vec, c.vec)).length, conc = EVS.length - 1 - past - fut;
      const lamWrong = CL.filter((c, i) => i !== e && !vlt(c.vec, sel.vec) && !vlt(sel.vec, c.vec) && c.lam < sel.lam).length;
      out.innerHTML = `Event ${e + 1} on P${EVS[e][0]}: <b>${past}</b> events happened before it (green), <b>${fut}</b> after it (blue), and <b>${conc}</b> are concurrent (hollow): no chain of messages links them. ` +
        (S.clock === "lam" ? `Lamport clock ${sel.lam}. Every event before it has a smaller number, but so do ${lamWrong} concurrent events: a smaller Lamport time does not mean "happened before".` :
          `Vector clock [${sel.vec.join(", ")}]: entry i counts the events of P<sub>i</sub> it has heard of. An event happened before this one exactly when its vector is no larger in every entry (and not equal).`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Distributed basics playground: a timeout failure detector ----------
  L.register("dist-detector", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { to: 30, m: 5 }; knobs(root, S, 0); ints(root, S, ["to", "m"]);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.32);
      const T = S.to, m = S.m, xmax = 120, B = box(0, xmax, 0, 1.08 / m, 46, 18, W - 62, H - 58);
      axes(k, B, { xs: [0, 20, 40, 60, 80, 100, 120], ys: [], xl: "heartbeat delay (ms)" });
      const f = x => x < 10 ? 0 : Math.exp(-(x - 10) / m) / m;
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      k.fillStyle = alpha(C.bad, 0.3); k.beginPath(); k.moveTo(B.X(Math.max(T, 10)), B.Y(0));
      for (let x = Math.max(T, 10); x <= xmax; x += 0.5) k.lineTo(B.X(x), B.Y(f(x))); k.lineTo(B.X(xmax), B.Y(0)); k.closePath(); k.fill(); k.restore();
      curve(k, B, f, 10.01, xmax, C.data, 2.5);
      k.strokeStyle = C.bad; k.lineWidth = 2; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(B.X(T), B.top); k.lineTo(B.X(T), B.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "timeout", B.X(T) + 6, B.top + B.height * 0.45, { size: 11, color: C.bad });
      label(k, nr ? "10 ms + random queueing delay" : "10 ms of propagation, then exponential queueing delay", B.left + B.width - 4, B.top + 12, { align: "right", size: 10.5, color: C.muted });
      const p = T <= 10 ? 1 : Math.exp(-(T - 10) / m), perDay = 86400 * p;
      out.innerHTML = `Heartbeats every second; a node is suspected if one takes longer than <b>${T} ms</b>. With mean queueing delay ${m} ms, a live node's heartbeat is late with probability <b>${p < 1e-3 ? p.toExponential(1) : fmt(p, 3)}</b>, about <b>${perDay >= 10 ? Math.round(perDay).toLocaleString() : fmt(perDay, 2)}</b> false suspicions a day. A real crash is noticed within ${T} ms of the missing heartbeat. No timeout gets both to zero: in an asynchronous network a slow node and a dead one look the same.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Replication tour: read and write quorums ----------
  const comb = (n, r) => { if (r < 0 || r > n) return 0; let c = 1; for (let i = 0; i < r; i++) c = c * (n - i) / (i + 1); return c; };
  L.register("dist-quorum", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { w: 2, r: 2 }, N = 5; knobs(root, S, 0); ints(root, S, ["w", "r"]);
    let rng = L.rng(3), ws = [0, 1], rs = [3, 4];
    const pick = n => { const a = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    const go = () => { ws = pick(Math.round(S.w)); rs = pick(Math.round(S.r)); };
    wire(root, S, { go });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", go));
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.75 : 0.3);
      const Wn = Math.round(S.w), Rn = Math.round(S.r);
      if (ws.length !== Wn || rs.length !== Rn) go();
      const cx = nr ? W / 2 : W * 0.3, cy = H / 2 + 4, R = Math.min(H * 0.34, nr ? W * 0.3 : 110);
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), inW = ws.includes(i), inR = rs.includes(i);
        dot(k, x, y, 22, inR ? alpha(C.data, 0.35) : C.panel, inW ? C.accent : alpha(C.ink, 0.3), inW ? 3.5 : 1.5);
        label(k, inW ? "v2" : "v1", x, y, { align: "center", base: "middle", size: 12, color: C.ink });
        if (inW && inR) label(k, "✓", x + 18, y - 18, { size: 14, color: C.good });
      }
      if (nr) label(k, "ring: has the write · blue: asked by the read", W / 2, H - 8, { align: "center", size: 10, color: C.muted });
      if (!nr) {
        const lx = W * 0.58;
        label(k, "orange ring: in the write quorum (has v2)", lx, 40, { size: 11.5, color: C.accent });
        label(k, "blue fill: in the read quorum", lx, 62, { size: 11.5, color: C.data });
        label(k, "✓: read and write quorums overlap here", lx, 84, { size: 11.5, color: C.good });
      }
      const overlap = ws.filter(i => rs.includes(i)).length, stale = comb(N - Wn, Rn) / comb(N, Rn);
      out.innerHTML = `N = 5 replicas. A write of version 2 reaches <b>W = ${Wn}</b>, a later read asks <b>R = ${Rn}</b> and takes the newest version it sees. This time they share ${overlap} replica${overlap === 1 ? "" : "s"}, so the read returns <b>${overlap ? "v2" : "the stale v1"}</b>. ` +
        (Rn + Wn > N ? `Since R + W = ${Rn + Wn} > 5, every read quorum meets every write quorum: a stale read is impossible.` : `Since R + W = ${Rn + Wn} ≤ 5, the quorums can miss each other: a random read is stale with probability ${fmt(100 * stale, 0)}%. Press <b>New write and read</b> a few times.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Replication playground: a G-counter CRDT against a naive counter ----------
  L.register("dist-crdt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    let st, last = "";
    const reset = () => { st = { g: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], n: [0, 0, 0], total: 0 }; last = ""; };
    reset();
    const inc = i => () => { st.g[i][i]++; st.n[i]++; st.total++; last = `Replica ${"ABC"[i]} counted one more.`; };
    const merge = (i, j) => () => {
      const m = st.g[i].map((v, x) => Math.max(v, st.g[j][x])); st.g[i] = m.slice(); st.g[j] = m.slice();
      const n = Math.max(st.n[i], st.n[j]); st.n[i] = n; st.n[j] = n; last = `Replicas ${"ABC"[i]} and ${"ABC"[j]} exchanged state and merged.`;
    };
    wire(root, {}, { a: inc(0), b: inc(1), c: inc(2), ab: merge(0, 1), bc: merge(1, 2), ca: merge(2, 0), reset });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.26);
      const cw = nr ? W - 24 : (W - 48) / 3;
      for (let i = 0; i < 3; i++) {
        const x = nr ? 12 : 12 + i * (cw + 12), y = nr ? 10 + i * (H - 20) / 3 : 14, h = nr ? (H - 20) / 3 - 10 : H - 28;
        rbox(k, x, y, cw, h, { fill: alpha([C.accent, C.data, C.good][i], 0.12), stroke: alpha(C.ink, 0.25) });
        label(k, `replica ${"ABC"[i]}`, x + 10, y + 18, { size: 12, color: C.ink });
        const gv = st.g[i].reduce((a, b) => a + b, 0);
        label(k, `G-counter [${st.g[i].join(", ")}] = ${gv}`, x + 10, y + (nr ? 38 : 44), { size: 12, color: gv === st.total ? C.good : C.ink });
        label(k, `naive max-merge counter = ${st.n[i]}`, x + 10, y + (nr ? 58 : 68), { size: 12, color: st.n[i] === st.total ? C.good : C.bad });
      }
      const conv = st.g.every(v => v.join() === st.g[0].join());
      out.innerHTML = `${last} True total: <b>${st.total}</b>. The G-counter keeps one entry per replica and merges by taking the maximum of each entry, so merges can happen in any order, any number of times, and ${conv ? "all replicas now <b>agree on " + st.total + "</b>" : "replicas that have exchanged state agree"}. The naive counter merges two totals by taking the larger, and loses concurrent increments.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Consensus tour: Raft leader election and replication, animated ----------
  L.register("dist-raft", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const N = 5; let r, now, nodes, msgs, log;
    const rand = (a, b) => a + (b - a) * r();
    function reset() {
      r = L.rng(21); now = 0; msgs = []; log = ["start"];
      nodes = [...Array(N)].map((_, i) => ({ i, role: "follower", term: 0, voted: null, votes: new Set(), deadline: rand(1500, 3000), up: true, len: 0, match: [], nextHb: 0, nextEntry: 0, commit: 0 }));
    }
    reset();
    const send = (from, to, m) => msgs.push({ from, to, t0: now, t1: now + rand(450, 650), ...m });
    const note = s => { log.push(s); if (log.length > 3) log.shift(); };
    function crash() { const l = nodes.find(n => n.up && n.role === "leader"); if (l) { l.up = false; note(`node ${l.i + 1} (leader) crashed`); } }
    function restart() { nodes.forEach(n => { if (!n.up) { n.up = true; n.role = "follower"; n.deadline = now + rand(1500, 3000); note(`node ${n.i + 1} restarted`); } }); }
    wire(root, {}, { crash, restart, reset });
    function step(dt) {
      now += dt;
      for (const n of nodes) {
        if (!n.up) continue;
        if (n.role !== "leader" && now >= n.deadline) {
          n.term++; n.role = "candidate"; n.voted = n.i; n.votes = new Set([n.i]); n.deadline = now + rand(1500, 3000);
          note(`node ${n.i + 1} timed out: candidate for term ${n.term}`);
          nodes.forEach(o => { if (o !== n) send(n.i, o.i, { kind: "vote?", term: n.term, len: n.len }); });
        }
        if (n.role === "leader") {
          if (now >= n.nextEntry) { n.len++; n.match[n.i] = n.len; n.nextEntry = now + 2500; }
          if (now >= n.nextHb) { n.nextHb = now + 900; nodes.forEach(o => { if (o !== n) send(n.i, o.i, { kind: "append", term: n.term, len: n.len, commit: n.commit }); }); }
        }
      }
      const due = msgs.filter(m => m.t1 <= now); msgs = msgs.filter(m => m.t1 > now);
      for (const m of due) {
        const n = nodes[m.to]; if (!n.up) continue;
        if (m.term > n.term) { n.term = m.term; n.role = "follower"; n.voted = null; }
        if (m.kind === "vote?") {
          const ok = m.term === n.term && (n.voted === null || n.voted === m.from) && m.len >= n.len;
          if (ok) { n.voted = m.from; n.deadline = now + rand(1500, 3000); }
          send(n.i, m.from, { kind: "vote", term: n.term, ok });
        } else if (m.kind === "vote" && n.role === "candidate" && m.term === n.term && m.ok) {
          n.votes.add(m.from);
          if (n.votes.size > N / 2) { n.role = "leader"; n.match = []; n.match[n.i] = n.len; n.nextHb = now; n.nextEntry = now + 800; note(`node ${n.i + 1} won a majority: leader for term ${n.term}`); }
        } else if (m.kind === "append" && m.term === n.term) {
          n.role = "follower"; n.deadline = now + rand(1500, 3000); n.len = m.len; n.commit = Math.max(n.commit, Math.min(m.commit, m.len));
          send(n.i, m.from, { kind: "ack", term: n.term, len: n.len });
        } else if (m.kind === "ack" && n.role === "leader" && m.term === n.term) {
          n.match[m.from] = m.len;
          for (let c = n.len; c > n.commit; c--) if (n.match.filter(x => x >= c).length > N / 2) { n.commit = c; break; }
        }
      }
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.86 : 0.34);
      const cx = nr ? W / 2 : W * 0.3, cy = nr ? W * 0.44 : H / 2, R = nr ? W * 0.3 : Math.min(H * 0.36, 120);
      const pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      msgs.forEach(m => { const [x0, y0] = pos(m.from), [x1, y1] = pos(m.to), f = (now - m.t0) / (m.t1 - m.t0); dot(k, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 3.5, m.kind === "append" || m.kind === "ack" ? C.data : C.accent); });
      nodes.forEach(n => {
        const [x, y] = pos(n.i), col = !n.up ? C.muted : n.role === "leader" ? C.good : n.role === "candidate" ? C.accent : C.ink;
        dot(k, x, y, 22, n.up ? C.panel : alpha(C.muted, 0.25), col, n.role === "leader" ? 4 : 2);
        if (n.up && n.role !== "leader") { const f = Math.max(0, Math.min(1, (n.deadline - now) / 3000)); k.strokeStyle = alpha(C.accent, 0.7); k.lineWidth = 3; k.beginPath(); k.arc(x, y, 27, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * f); k.stroke(); }
        label(k, n.up ? `t${n.term}` : "down", x, y - 4, { align: "center", base: "middle", size: 11, color: C.ink });
        label(k, n.up ? `${n.len} log` : "", x, y + 9, { align: "center", base: "middle", size: 9.5, color: C.muted });
        const a = n.i === 0 ? Math.PI : -Math.PI / 2 + n.i * 2 * Math.PI / N;
        label(k, `node ${n.i + 1}`, x + 46 * Math.cos(a), y + 40 * Math.sin(a), { align: "center", base: "middle", size: 10.5, color: n.role === "leader" && n.up ? C.good : C.muted });
      });
      if (!nr) log.forEach((s, i) => label(k, s, W * 0.58, 40 + i * 22, { size: 11.5, color: i === log.length - 1 ? C.ink : C.muted }));
      const ld = nodes.find(n => n.up && n.role === "leader");
      out.innerHTML = `${nr ? log[log.length - 1] + ". " : ""}${ld ? `Leader: <b>node ${ld.i + 1}</b>, term ${ld.term}, ${ld.commit} of ${ld.len} log entries committed (stored on a majority).` : "<b>No leader</b> right now: followers wait for their timeouts (orange arcs) to run out."} Orange dots are vote requests and replies, blue dots log replication and acknowledgements. Crash the leader and watch a new one take over.`;
    }
    return { el: root, tick(dt) { step(Math.min(dt, 100)); draw(); } };
  });

  // ---------- Consensus playground: how long elections take, and split votes ----------
  L.register("dist-elect", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { spread: 150, delay: 20 }; knobs(root, S, 0); ints(root, S, ["spread", "delay"]);
    function simulate() {
      const r = L.rng(5), times = []; let splits = 0, rounds = 0;
      for (let e = 0; e < 3000; e++) {
        let t = 0;
        for (;;) {
          rounds++;
          const xs = [0, 1, 2, 3].map(() => 150 + S.spread * r()).sort((a, b) => a - b);
          if (xs[1] - xs[0] < S.delay) { splits++; t += xs[0] + S.delay; continue; }
          t += xs[0] + 2 * S.delay; break;
        }
        times.push(t);
      }
      return { times, pSplit: splits / rounds };
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const { times, pSplit } = simulate(), xmax = 1500, bins = 30, hist = Array(bins).fill(0);
      times.forEach(t => { hist[Math.min(bins - 1, Math.floor(t / xmax * bins))]++; });
      const ymax = Math.max(...hist) / times.length * 1.1, B = box(0, xmax, 0, ymax, 46, 16, W - 62, H - 56);
      axes(k, B, { xs: [0, 300, 600, 900, 1200, 1500], ys: [], xl: "time to elect a leader (ms)" });
      hist.forEach((c, i) => { const x0 = B.X(i * xmax / bins), x1 = B.X((i + 1) * xmax / bins); rbox(k, x0 + 1, B.Y(c / times.length), x1 - x0 - 2, B.Y(0) - B.Y(c / times.length), { fill: alpha(i === bins - 1 ? C.bad : C.data, 0.7), stroke: null, r: 2 }); });
      const mean = times.reduce((a, b) => a + b, 0) / times.length, p99 = times.slice().sort((a, b) => a - b)[Math.floor(0.99 * times.length)];
      out.innerHTML = `Four followers draw election timeouts uniformly from 150 to ${150 + Math.round(S.spread)} ms. If the first two fire within one message delay (${Math.round(S.delay)} ms) of each other, they split the vote and everyone waits again. Split votes: <b>${fmt(100 * pSplit, 0)}%</b> of rounds. Mean time to a leader <b>${Math.round(mean)} ms</b>, 99th percentile ${Math.round(p99)} ms${p99 >= xmax ? " (off the chart, last bar)" : ""}. A wider spread costs a little waiting but avoids repeated splits.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Cloud tour: the tail at scale ----------
  L.register("cloud-tail", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ln: 2, p: 1 }; knobs(root, S, 1);
    const outs = () => { setOut(root, "ln", Math.round(10 ** S.ln).toLocaleString()); setOut(root, "p", `${fmt(S.p, 1)}%`); };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", outs));
    function draw() {
      outs();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const p = S.p / 100, n = Math.round(10 ** S.ln), B = box(0, 4, 0, 1, 46, 16, W - 62, H - 56);
      axes(k, B, { xs: [0, 1, 2, 3, 4], ys: [0, 0.5, 1], fx: x => ["1", "10", "100", "1,000", "10k"][x], fy: y => `${y * 100}%`, xl: "servers per request (log scale)", grid: true });
      curve(k, B, x => 1 - (1 - p) ** (10 ** x), 0, 4, C.bad, 2.5);
      curve(k, B, x => 1 - (1 - p * p) ** (10 ** x), 0, 4, C.good, 2.5);
      const a = 1 - (1 - p) ** n, h = 1 - (1 - p * p) ** n;
      dot(k, B.X(S.ln), B.Y(a), 6, C.bad); dot(k, B.X(S.ln), B.Y(h), 6, C.good);
      label(k, nr ? "slow" : "P(at least one slow reply)", B.left + 8, B.top + 12, { size: 11, color: C.bad });
      label(k, nr ? "hedged" : "with hedged requests", B.left + 8, B.top + 28, { size: 11, color: C.good });
      out.innerHTML = `Each server is slow ${fmt(S.p, 1)}% of the time. A request that waits for all <b>${n.toLocaleString()}</b> servers is slow with probability <b>${fmt(100 * a, 1)}%</b>. Sending a backup copy of each straggling sub-request makes a sub-request slow only if both copies are, about p², and the request slow with probability <b>${fmt(100 * h, 2)}%</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Cloud playground: how often to checkpoint ----------
  L.register("cloud-checkpoint", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 5, lm: 1.38, lt: 2 }; knobs(root, S, 1);
    const outs = () => { setOut(root, "d", `${Math.round(S.d)} min`); setOut(root, "lm", `${fmt(10 ** S.lm, 0)} h`); setOut(root, "lt", `${Math.round(10 ** S.lt)} min`); };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", outs));
    function draw() {
      outs();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const d = Math.round(S.d), M = 60 * 10 ** S.lm, tau = 10 ** S.lt, f = t => d / t + t / (2 * M);
      const B = box(0, 4, 0, 0.6, 46, 16, W - 62, H - 56);
      axes(k, B, { xs: [0, 1, 2, 3, 4], ys: [0, 0.2, 0.4, 0.6], fx: x => ["1", "10", "100", "1,000", "10k"][x], fy: y => `${Math.round(y * 100)}%`, xl: "checkpoint interval (min, log scale)", grid: true });
      curve(k, B, x => d / 10 ** x, 0, 4, alpha(C.accent, 0.6), 1.5, { dash: [4, 4] });
      curve(k, B, x => 10 ** x / (2 * M), 0, 4, alpha(C.data, 0.6), 1.5, { dash: [4, 4] });
      curve(k, B, x => f(10 ** x), 0, 4, C.ink, 2.5);
      const opt = Math.sqrt(2 * d * M);
      k.strokeStyle = C.good; k.lineWidth = 1.5; k.setLineDash([3, 4]); k.beginPath(); k.moveTo(B.X(Math.log10(opt)), B.top); k.lineTo(B.X(Math.log10(opt)), B.Y(0)); k.stroke(); k.setLineDash([]);
      dot(k, B.X(S.lt), B.Y(Math.min(0.6, f(tau))), 6, C.accent);
      label(k, "time spent checkpointing", B.left + 8, B.top + 12, { size: 11, color: C.accent });
      label(k, "work lost to failures", B.left + 8, B.top + 28, { size: 11, color: C.data });
      out.innerHTML = `Checkpoint cost ${d} min, a failure every ${fmt(M / 60, 0)} h on average. Checkpointing every <b>${Math.round(tau)} min</b> wastes about <b>${fmt(100 * f(tau), 1)}%</b>: ${fmt(100 * d / tau, 1)}% writing checkpoints and ${fmt(100 * tau / (2 * M), 1)}% redoing lost work. Young's optimum (green) is √(2dM) = <b>${Math.round(opt)} min</b>, wasting ${fmt(100 * f(opt), 1)}%.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Security tour: guessing passwords, uniform against skewed ----------
  L.register("sec-guess", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { lg: 3 }; knobs(root, S, 1);
    const N = 1e6, HN = Math.log(N) + 0.5772156649 + 1 / (2 * N), Hg = g => g < 1 ? 0 : Math.log(g) + 0.5772156649 + 1 / (2 * g);
    const outs = () => setOut(root, "lg", Math.round(10 ** S.lg).toLocaleString());
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", outs));
    function draw() {
      outs();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const B = box(0, 6, 0, 1, 46, 16, W - 62, H - 56), g = 10 ** S.lg;
      axes(k, B, { xs: [0, 2, 4, 6], ys: [0, 0.5, 1], fx: x => x === 0 ? "1" : `10${["", "", "²", "", "⁴", "", "⁶"][x]}`, fy: y => `${y * 100}%`, xl: "guesses (log scale)", grid: true });
      curve(k, B, x => 10 ** x / N, 0, 6, C.data, 2.5);
      curve(k, B, x => Hg(10 ** x) / HN, 0, 6, C.bad, 2.5);
      dot(k, B.X(S.lg), B.Y(g / N), 6, C.data); dot(k, B.X(S.lg), B.Y(Hg(g) / HN), 6, C.bad);
      label(k, nr ? "skewed (Zipf), 13.4 bits" : "real-world-like (Zipf) choices, 13.4 bits", B.left + 8, B.top + 12, { size: 11, color: C.bad });
      label(k, nr ? "uniform, 19.9 bits" : "uniformly random choices, 19.9 bits", B.left + 8, B.top + 28, { size: 11, color: C.data });
      out.innerHTML = `Both populations choose from the same million passwords. After <b>${Math.round(g).toLocaleString()}</b> guesses in order of popularity, an attacker has cracked <b>${fmt(100 * Hg(g) / HN, 1)}%</b> of the skewed accounts but only <b>${fmt(100 * g / N, g < 1e4 ? 2 : 1)}%</b> of the random ones. The size of the space says little; what matters is how the choices are spread over it.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Security playground: the cheapest path through an attack tree ----------
  L.register("sec-tree", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 30, c: 15, d: 50, e: 10 }; knobs(root, S, 0); ints(root, S, ["a", "b", "c", "d", "e"]);
    const NAMES = { a: "phish a password", b: "bypass 2FA", c: "steal a session cookie (XSS)", d: "bribe an insider", e: "evade audit logs" };
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.82 : 0.27);
      const v = key => Math.round(S[key]), opts = [["AND", ["a", "b"]], ["LEAF", ["c"]], ["AND", ["d", "e"]]];
      const SHORT = { a: "phish password", b: "bypass 2FA", c: "steal cookie via XSS", d: "bribe insider", e: "evade audit logs" };
      const costs = opts.map(([, ks]) => ks.reduce((s, key) => s + v(key), 0)), best = costs.indexOf(Math.min(...costs));
      const rootY = 24, midY = H * (nr ? 0.42 : 0.47), leafY = H * (nr ? 0.8 : 0.84), rx = W / 2;
      const mids = opts.map((_, i) => W * (i + 0.5) / 3);
      const node = (x, y, w, text, on, strong) => { rbox(k, x - w / 2, y - 14, w, 28, { fill: strong ? alpha(C.bad, 0.15) : on ? alpha(C.accent, 0.2) : C.panel, stroke: strong ? alpha(C.bad, 0.6) : alpha(C.ink, on ? 0.5 : 0.3) }); label(k, text, x, y, { align: "center", base: "middle", size: nr ? 10.5 : 11.5, color: on || strong ? C.ink : C.muted }); };
      const edge = (x0, y0, x1, y1, on) => { k.strokeStyle = on ? C.accent : alpha(C.ink, 0.25); k.lineWidth = on ? 3 : 1.2; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); };
      opts.forEach(([kind, ks], i) => {
        const on = i === best, mx = mids[i];
        edge(rx, rootY + 14, mx, midY - 14, on);
        if (kind === "AND") {
          node(mx, midY, nr ? 64 : 80, `AND ${costs[i]}`, on);
          ks.forEach((key, j) => {
            const lx = mx + (j ? 1 : -1) * (nr ? W / 14 : W / 13), ly = leafY + (nr ? (j ? 34 : 0) : 0);
            edge(mx, midY + 14, lx, ly - 14, on);
            node(lx, ly, nr ? 44 : 140, nr ? `${key}: ${v(key)}` : `${key}: ${SHORT[key]} ${v(key)}`, on);
          });
        } else node(mx, midY, nr ? 64 : 190, nr ? `c: ${v("c")}` : `c: ${SHORT.c} ${v("c")}`, on);
      });
      node(rx, rootY, nr ? 170 : 210, `${nr ? "take over account" : "take over an account"}: ${Math.min(...costs)}`, true, true);
      label(k, "OR", rx + (nr ? 92 : 112), rootY, { base: "middle", size: 10, color: C.muted });
      const path = opts[best][1].map(key => NAMES[key]).join(" and ");
      out.innerHTML = `Costs are the attacker's effort (say, thousands of dollars). An OR node costs its cheapest child, an AND node the sum of its children. The cheapest attack is to <b>${path}</b>, costing <b>${costs[best]}</b>: a: ${NAMES.a}, b: ${NAMES.b}, c: ${NAMES.c}, d: ${NAMES.d}, e: ${NAMES.e}. Defending anything but the cheapest path changes nothing; raise its cost and see where the attacker goes next.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
