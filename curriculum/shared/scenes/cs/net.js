// Tour and playground figures for the networking chapters: internet architecture, routing,
// TCP and congestion control, and the web. Each registers with learn.js.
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
  const human = (b) => b >= 1e9 ? `${fmt(b / 1e9, 1)} GB` : b >= 1e6 ? `${fmt(b / 1e6, 1)} MB` : b >= 1e3 ? `${fmt(b / 1e3, 1)} kB` : `${Math.round(b)} B`;
  const ms = t => t >= 1000 ? `${fmt(t / 1000, 2)} s` : `${fmt(t, t < 10 ? 2 : 1)} ms`;

  // ---------- Internet architecture tour: encapsulation down the stack, across the wire and up again ----------
  L.register("net-encap", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    let step = 0;
    wire(root, {}, { next: () => { step = Math.min(8, step + 1); }, reset: () => { step = 0; } });
    const layers = ["application", "transport (TCP)", "network (IP)", "link (Ethernet)"];
    const hdr = [null, ["TCP", 20], ["IP", 20], ["Eth", 14]];
    const notes = [
      "The browser hands 37 bytes of HTTP request to the operating system through a socket.",
      "TCP adds a 20-byte header: ports (which program), a sequence number and a checksum. 57 bytes: a segment.",
      "IP adds a 20-byte header: source and destination addresses and a time-to-live. 77 bytes: a packet.",
      "Ethernet adds a 14-byte header with hardware addresses and a 4-byte checksum trailer. 95 bytes: a frame.",
      "The frame crosses the wire to the next hop. Routers along the way read only the IP header and rewrite the link header.",
      "The receiver's network card checks the trailer and strips the Ethernet header.",
      "IP checks the destination address is its own, and passes the payload to TCP (protocol 6).",
      "TCP checks the checksum and sequence number, acknowledges, and delivers the bytes to the socket with port 80.",
      "The web server reads exactly the 37 bytes the browser wrote. Each layer only talked to its peer layer."];
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.36);
      const colW = nr ? (W - 36) / 2 : W * 0.32, lx = 12, rx = W - 12 - colW, lh = (H - 70) / 4, top = 26;
      label(k, "sender", lx, 16, { size: 11, color: C.muted }); label(k, "receiver", rx, 16, { size: 11, color: C.muted });
      // which layer is active on each side
      const sendL = step <= 3 ? step : -1, recvL = step >= 5 ? 3 - (step - 5) : -1;
      const cols = [C.muted, C.accent, C.data, violet()];
      layers.forEach((nm, i) => {
        [[lx, sendL], [rx, recvL]].forEach(([x, act]) => {
          rbox(k, x, top + i * lh, colW, lh - 8, { fill: act === i ? alpha(cols[i], 0.18) : C.panel, stroke: alpha(C.ink, act === i ? 0.6 : 0.2), r: 4 });
          label(k, nr ? nm.split(" ")[0] : nm, x + 8, top + i * lh + 14, { size: nr ? 10 : 11, color: act === i ? C.ink : C.muted });
        });
      });
      // the packet: nested boxes, drawn at the active layer (or on the wire)
      const n = step <= 3 ? step : step === 4 ? 3 : 3 - (step - 5);
      const px = step <= 3 ? lx + 8 : step === 4 ? W / 2 - (nr ? colW * 0.45 : colW * 0.5) : rx + 8;
      const py = step === 4 ? H - 34 : top + clamp(step <= 3 ? step : 3 - (step - 5), 0, 3) * lh + 22;
      const pw = (step === 4 ? (nr ? colW * 0.9 : colW) : colW - 16), ph = Math.min(18, lh - 34);
      const bytes = [37, 57, 77, 95][n], unit = pw / 95;
      let x = px;
      for (let j = n; j >= 1; j--) { const [h, b] = hdr[j]; const w = b * unit; rbox(k, x, py, w - 1, ph, { fill: alpha(cols[j], 0.45), stroke: null, r: 2 }); if (w > 22) label(k, h, x + w / 2, py + ph / 2, { align: "center", base: "middle", size: 9.5, color: C.ink }); x += w; }
      rbox(k, x, py, 37 * unit - 1, ph, { fill: alpha(C.ink, 0.12), stroke: null, r: 2 }); label(k, "data", x + 37 * unit / 2, py + ph / 2, { align: "center", base: "middle", size: 9.5, color: C.ink }); x += 37 * unit;
      if (n === 3) rbox(k, x, py, 4 * unit, ph, { fill: alpha(cols[3], 0.45), stroke: null, r: 1 });
      if (step === 4) label(k, `${bytes} B`, px, py + ph + 12, { size: 10, color: C.muted });
      else label(k, `${bytes} B`, px + pw, py - 8, { align: "right", size: 10, color: C.muted });
      // the wire
      k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 2; k.setLineDash([6, 4]); k.beginPath(); k.moveTo(lx + colW, top + 3 * lh + lh / 2); k.lineTo(rx, top + 3 * lh + lh / 2); k.stroke(); k.setLineDash([]);
      if (step === 4) arrow(k, lx + colW + 6, H - 44, rx - 6, H - 44, C.accent, 1.5, 6);
      out.innerHTML = `<b>Step ${step} of 8.</b> ${notes[step]}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Internet architecture playground: transfer time from latency and bandwidth ----------
  L.register("net-latency", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ls: 6, rtt: 80, lb: 2 };
    knobs(root, S, 0); ints(root, S, ["rtt"]);
    const outs = () => { const a = root.querySelector('[data-out="ls"]'), b = root.querySelector('[data-out="lb"]'); if (a) a.textContent = human(10 ** S.ls); if (b) b.textContent = `${fmt(10 ** S.lb, 10 ** S.lb < 10 ? 1 : 0)} Mb/s`; };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", outs));
    function draw() {
      outs();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.15 : 0.36);
      const bw = 10 ** S.lb * 1e6, T = lsz => 2 * S.rtt + 10 ** lsz * 8 / bw * 1000;
      const top = 30, B = box(3, 9, -0.5, 5, nr ? 46 : 60, top, nr ? W - 84 : W * 0.55, nr ? H * 0.5 : H - top - 40);
      label(k, "time to fetch an object (log scales)", B.left, top - 12, { size: 11, color: C.muted });
      axes(k, B, { xs: [3, 5, 7, 9], fx: v => human(10 ** v), ys: [0, 1, 2, 3, 4, 5], fy: v => ["1 ms", "10 ms", "0.1 s", "1 s", "10 s", "100 s"][v] });
      curve(k, B, x => Math.log10(T(x)), 3, 9, C.accent, 2.5);
      curve(k, B, () => Math.log10(2 * S.rtt), 3, 9, alpha(C.data, 0.7), 1.3, { dash: [5, 4] });
      curve(k, B, x => Math.log10(10 ** x * 8 / bw * 1000), 3, 9, alpha(violet(), 0.8), 1.3, { dash: [5, 4] });
      dot(k, B.X(S.ls), B.Y(Math.log10(T(S.ls))), 5, C.accent);
      label(k, "latency bound 2·RTT", B.left + 6, B.Y(Math.log10(2 * S.rtt)) - 6, { size: 10, color: C.data });
      // the pipe: bandwidth-delay product in packets
      const bdp = bw * S.rtt / 1000 / 8, pk = bdp / 1500;
      const px = nr ? 14 : W * 0.66, py = nr ? B.top + B.height + 54 : top + 10, pw = nr ? W - 28 : W * 0.31;
      label(k, "the pipe, one RTT long:", px, py, { size: 11, color: C.muted });
      const n = Math.min(60, Math.ceil(pk)), cell = pw / 30;
      for (let i = 0; i < n; i++) rbox(k, px + (i % 30) * cell, py + 10 + Math.floor(i / 30) * (cell + 4), cell - 2, cell, { fill: alpha(C.data, 0.55), stroke: null, r: 1 });
      label(k, `${human(bdp)} in flight = ${pk >= 10 ? Math.round(pk).toLocaleString() : fmt(pk, 1)} full-size packets${pk > 60 ? " (60 drawn)" : ""}`, px, py + 10 + 2 * (cell + 4) + 16, { size: nr ? 10 : 11, color: C.ink });
      const t = T(S.ls), lat = 2 * S.rtt / t;
      out.innerHTML = `Fetching <b>${human(10 ** S.ls)}</b> takes <b>${ms(t)}</b>: ${ms(2 * S.rtt)} of round trips (connect, then request) and ${ms(t - 2 * S.rtt)} of transmission. ${lat > 0.5 ? "This fetch is <b>latency-bound</b>: a faster link would barely help." : "This fetch is <b>bandwidth-bound</b>: a shorter RTT would barely help."} To keep the link busy a sender needs ${human(bdp)} unacknowledged at once.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Routing tour: Dijkstra's algorithm on a small network ----------
  const NODES = { A: [0.06, 0.5], B: [0.3, 0.18], C: [0.3, 0.82], D: [0.56, 0.5], E: [0.78, 0.82], F: [0.94, 0.3] };
  const EDGES = [["A", "B", 2], ["A", "C", 5], ["B", "C", 1], ["B", "D", 4], ["C", "D", 1], ["C", "E", 6], ["D", "E", 2], ["D", "F", 7], ["E", "F", 1]];
  function dijkstraSteps(src) {
    const dist = { [src]: 0 }, prev = {}, done = [], snaps = [];
    const nb = u => EDGES.filter(e => e[0] === u || e[1] === u).map(e => [e[0] === u ? e[1] : e[0], e[2]]);
    snaps.push({ dist: { ...dist }, prev: { ...prev }, done: [], cur: null });
    while (done.length < 6) {
      let u = null; for (const v in dist) if (!done.includes(v) && (u === null || dist[v] < dist[u])) u = v;
      done.push(u);
      for (const [v, w] of nb(u)) if (!done.includes(v) && dist[u] + w < (dist[v] ?? Infinity)) { dist[v] = dist[u] + w; prev[v] = u; }
      snaps.push({ dist: { ...dist }, prev: { ...prev }, done: done.slice(), cur: u });
    }
    return snaps;
  }
  L.register("net-dijkstra", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const snaps = dijkstraSteps("A"); let i = 0;
    wire(root, {}, { next: () => { i = Math.min(snaps.length - 1, i + 1); }, reset: () => { i = 0; }, all: () => { i = snaps.length - 1; } });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.38);
      const s = snaps[i], P = n => [24 + NODES[n][0] * (W - 48), 26 + NODES[n][1] * (H - 60)];
      EDGES.forEach(([a, b, w]) => {
        const tree = s.prev[b] === a || s.prev[a] === b, [x0, y0] = P(a), [x1, y1] = P(b);
        k.strokeStyle = tree ? C.accent : alpha(C.ink, 0.25); k.lineWidth = tree ? 3 : 1.5; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; rbox(k, mx - 9, my - 9, 18, 18, { fill: C.panel, stroke: null, r: 9 }); label(k, String(w), mx, my, { align: "center", base: "middle", size: 11, color: C.muted });
      });
      Object.keys(NODES).forEach(n => {
        const [x, y] = P(n), settled = s.done.includes(n), cur = s.cur === n;
        dot(k, x, y, nr ? 15 : 18, C.panel);
        dot(k, x, y, nr ? 15 : 18, settled ? alpha(C.accent, cur ? 0.55 : 0.25) : C.panel, cur ? C.accent : alpha(C.ink, 0.5), cur ? 3 : 1.5);
        label(k, n, x, y, { align: "center", base: "middle", size: 13, color: C.ink });
        const d = s.dist[n], below = NODES[n][1] > 0.6; label(k, d === undefined ? "∞" : String(d), x, y + (below ? 1 : -1) * (nr ? 22 : 26), { align: "center", base: "middle", size: 11.5, color: settled ? C.accent : C.ink });
      });
      out.innerHTML = i === 0 ? `Start: A is at distance 0, everyone else ∞. Each step <b>settles</b> the unsettled router with the smallest tentative distance and relaxes its links. Press <b>Next</b>.` :
        `Settled <b>${s.cur}</b> at distance ${s.dist[s.cur]}${s.prev[s.cur] ? ` (via ${s.prev[s.cur]})` : ""}. ${i === snaps.length - 1 ? "Done: the orange edges are the shortest-path tree, and A forwards everything to B, its first hop on every path." : "Its neighbours' tentative distances were updated wherever the route through it is shorter."}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Routing playground: distance vector and count to infinity ----------
  L.register("net-dv", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { poison: "off" }, INF = 16;
    let D, via, hist, cut, round;
    const nodes = ["X", "Y", "Z"];
    const links = () => cut ? { X: { Y: 1 }, Y: { X: 1 }, Z: {} } : { X: { Y: 1 }, Y: { X: 1, Z: 1 }, Z: { Y: 1 } };
    const reset = () => { D = { X: { X: 0, Y: 1, Z: 2 }, Y: { X: 1, Y: 0, Z: 1 }, Z: { X: 2, Y: 1, Z: 0 } }; via = { X: { Z: "Y", Y: "Y" }, Y: { Z: "Z", X: "X" }, Z: { X: "Y", Y: "Y" } }; hist = [[2, 1]]; cut = false; round = 0; };
    const stepRound = () => {
      const G = links(), N = {}, V = {};
      for (const u of nodes) { N[u] = { ...D[u] }; V[u] = { ...via[u] }; for (const v of nodes) { if (u === v) continue; let best = INF, hop = null; for (const n in G[u]) { let adv = D[n][v]; if (S.poison === "on" && via[n][v] === u) adv = INF; if (G[u][n] + adv < best) { best = G[u][n] + adv; hop = n; } } N[u][v] = Math.min(best, INF); V[u][v] = hop; } }
      D = N; via = V; round++; hist.push([D.X.Z, D.Y.Z]);
    };
    reset();
    wire(root, S, { cut: () => { if (!cut) { cut = true; hist = [[D.X.Z, D.Y.Z]]; round = 0; } }, step: () => { if (cut) stepRound(); }, run: () => { if (cut) for (let j = 0; j < 20 && !(hist.length > 1 && hist[hist.length - 1][0] === hist[hist.length - 2][0] && hist[hist.length - 1][1] === hist[hist.length - 2][1]); j++) stepRound(); }, reset }, () => reset());
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.1 : 0.34);
      // the chain
      const cy = 40, xs = nr ? [40, W / 2, W - 40] : [60, 200, 340];
      [[0, 1], [1, 2]].forEach(([a, b]) => { const broken = cut && a === 1; k.strokeStyle = broken ? C.bad : alpha(C.ink, 0.5); k.lineWidth = 2; if (broken) k.setLineDash([4, 4]); k.beginPath(); k.moveTo(xs[a] + 16, cy); k.lineTo(xs[b] - 16, cy); k.stroke(); k.setLineDash([]); if (broken) label(k, "✗", (xs[a] + xs[b]) / 2, cy - 8, { align: "center", size: 14, color: C.bad }); });
      nodes.forEach((n, j) => { dot(k, xs[j], cy, 16, C.panel, alpha(C.ink, 0.6), 1.5); label(k, n, xs[j], cy, { align: "center", base: "middle", size: 13, color: C.ink }); });
      label(k, `X thinks Z is ${D.X.Z >= INF ? "unreachable" : D.X.Z + " away, via " + via.X.Z}`, xs[0] - 20, cy + 38, { size: 11, color: C.accent });
      label(k, `Y thinks Z is ${D.Y.Z >= INF ? "unreachable" : D.Y.Z + " away, via " + via.Y.Z}`, xs[0] - 20, cy + 56, { size: 11, color: C.data });
      // history
      const top = nr ? cy + 96 : 30, B = box(0, Math.max(16, hist.length - 1), 0, 16, nr ? 40 : W * 0.5, top, nr ? W - 56 : W * 0.46, H - top - 34);
      label(k, nr ? "distance to Z per round (16 = ∞)" : "distance to Z after each round (16 = unreachable)", B.left, top - 10, { size: 11, color: C.muted });
      axes(k, B, { xs: [0, 4, 8, 12, 16].filter(x => x <= Math.max(16, hist.length - 1)), ys: [0, 4, 8, 12, 16] });
      path(k, B, hist.map((h, j) => [j, h[0]]), C.accent, 2); path(k, B, hist.map((h, j) => [j, h[1]]), C.data, 2);
      hist.forEach((h, j) => { dot(k, B.X(j), B.Y(h[0]), 3, C.accent); dot(k, B.X(j), B.Y(h[1]), 3, C.data); });
      const settled = hist.length > 1 && hist[hist.length - 1][0] === hist[hist.length - 2][0] && hist[hist.length - 1][1] === hist[hist.length - 2][1];
      out.innerHTML = !cut ? `X, Y and Z have converged: X reaches Z in 2 hops through Y. Press <b>Cut Y–Z</b>, then step round by round.` :
        settled ? `After ${hist.findIndex(h => h[0] === hist[hist.length - 1][0] && h[1] === hist[hist.length - 1][1])} rounds both know Z is unreachable. ${S.poison === "off" ? "Each round Y believed X's stale route to Z (through Y itself!), and X believed Y's: they <b>counted to infinity</b>, 16 in RIP." : "With <b>poisoned reverse</b>, X tells Y that its route to Z is infinite because it goes through Y, so Y learns the truth at once."}` :
        `Round ${round}: Y has lost its link to Z, so it uses the best route a neighbour advertises. ${S.poison === "off" ? "X still advertises distance " + (hist[hist.length - 1][0]) + " to Z, which Y can't know goes back through Y." : "X advertises ∞ to Y for Z, because X's route goes through Y."}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- TCP tour: a sliding window, with go-back-N recovery from one lost packet ----------
  L.register("net-window", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { w: 4, loss: "off" }, N = 24, HOP = 14, RTO = 40;
    knobs(root, S, 0); ints(root, S, ["w"]);
    let st;
    const reset = () => { st = { t: 0, base: 0, next: 0, exp: 0, pk: [], acks: [], lostOnce: false, lastAdv: 0, delivered: 0, sends: 0, done: null, acc: 0 }; };
    reset();
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset }, reset);
    function tickSim() {
      if (st.done !== null) return;
      st.t++;
      // sender: fill the window, one packet per tick
      if (st.next < Math.min(N, st.base + S.w)) { st.pk.push({ seq: st.next, pos: 0, lost: S.loss === "on" && st.next === 6 && !st.lostOnce }); if (S.loss === "on" && st.next === 6) st.lostOnce = true; st.next++; st.sends++; }
      st.pk.forEach(p => p.pos++);
      st.pk.filter(p => p.pos === HOP).forEach(p => { if (p.lost) return; if (p.seq === st.exp) { st.exp++; st.delivered++; } st.acks.push({ ack: st.exp, pos: 0 }); });
      st.pk = st.pk.filter(p => p.pos < HOP && !(p.lost && p.pos > HOP / 2));
      st.acks.forEach(a => a.pos++);
      st.acks.filter(a => a.pos === HOP).forEach(a => { if (a.ack > st.base) { st.base = a.ack; st.lastAdv = st.t; } });
      st.acks = st.acks.filter(a => a.pos < HOP);
      if (st.base < st.next && st.t - st.lastAdv > RTO) { st.next = st.base; st.lastAdv = st.t; } // timeout: go back N
      if (st.base >= N) st.done = st.t;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.05 : 0.36);
      const cw = (W - 24) / N, sy = 28, ry = H - 64, laneX = (i) => 12 + i * cw;
      label(k, "sender: sequence numbers", 12, sy - 10, { size: 11, color: C.muted });
      for (let i = 0; i < N; i++) {
        const state = i < st.base ? "acked" : i < st.next ? "flight" : i < st.base + S.w ? "ok" : "wait";
        const fill = { acked: alpha(C.good, 0.35), flight: alpha(C.accent, 0.35), ok: alpha(C.data, 0.15), wait: C.panel }[state];
        rbox(k, laneX(i) + 1, sy, cw - 2, 18, { fill, stroke: alpha(C.ink, 0.2), lw: 1, r: 2 });
        if (cw > 16) label(k, String(i), laneX(i) + cw / 2, sy + 9, { align: "center", base: "middle", size: 9.5, color: C.ink });
      }
      k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(laneX(st.base), sy - 3, Math.min(S.w, N - st.base) * cw, 24);
      label(k, "receiver: delivered in order", 12, ry - 8, { size: 11, color: C.muted });
      for (let i = 0; i < N; i++) rbox(k, laneX(i) + 1, ry, cw - 2, 18, { fill: i < st.exp ? alpha(C.good, 0.35) : C.panel, stroke: alpha(C.ink, 0.2), lw: 1, r: 2 });
      const y0 = sy + 30, y1 = ry - 22;
      st.pk.forEach(p => { const y = y0 + (y1 - y0) * p.pos / HOP, x = laneX(p.seq) + cw / 2; rbox(k, x - cw * 0.4, y - 7, cw * 0.8, 14, { fill: alpha(p.lost ? C.bad : C.accent, 0.8), stroke: null, r: 3 }); if (p.lost && p.pos >= HOP / 2 - 1) label(k, "lost", x + cw * 0.5, y, { base: "middle", size: 10, color: C.bad }); });
      st.acks.forEach(a => { const y = y1 - (y1 - y0) * a.pos / HOP, x = laneX(Math.min(N - 1, a.ack)) + cw / 2; dot(k, x, y, 4.5, C.data); });
      const thr = st.done ? N / st.done : null;
      out.innerHTML = st.done ? `All ${N} packets delivered in ${st.done} ticks with ${st.sends} transmissions (one round trip is ${2 * HOP} ticks). A window of ${S.w} keeps ${S.w} packets in flight per round trip; ${S.loss === "on" ? "the lost packet stalled the window until the timeout, and go-back-N resent everything after it." : "doubling the window roughly halves the time, until the pipe is full."} Press <b>Restart</b> to run it again.` :
        `Orange packets travel to the receiver, blue dots are cumulative ACKs coming back. The orange frame is the window: at most ${S.w} unacknowledged packets. Delivered ${st.exp} of ${N}.`;
      void thr;
    }
    return { el: root, tick(dt) { st.acc += dt; while (st.acc > 70) { st.acc -= 70; tickSim(); } draw(); } };
  });

  // ---------- TCP playground: AIMD and fairness (the Chiu–Jain phase plot) ----------
  L.register("net-aimd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { x1: 80, x2: 10, rule: "aimd" };
    knobs(root, S, 0);
    wire(root, S, {}, () => {});
    function run() {
      let x = [S.x1, S.x2]; const pts = [x.slice()];
      for (let t = 0; t < 300; t++) {
        const over = x[0] + x[1] > 100;
        if (S.rule === "aimd") x = over ? x.map(v => v / 2) : x.map(v => v + 1);
        else if (S.rule === "aiad") x = over ? x.map(v => Math.max(0, v - 8)) : x.map(v => v + 1);
        else x = over ? x.map(v => v / 2) : x.map(v => v * 1.08);
        pts.push(x.slice());
      }
      return pts;
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.55 : 0.44);
      const pts = run(), side = nr ? W - 70 : Math.min(H - 60, W * 0.42);
      const B = box(0, 110, 0, 110, 46, 26, side, side);
      label(k, "flow 2's rate against flow 1's", B.left, 14, { size: 11, color: C.muted });
      axes(k, B, { xs: [0, 50, 100], ys: [0, 50, 100] });
      path(k, B, [[0, 100], [100, 0]], alpha(C.bad, 0.7), 1.5, [5, 4]); label(k, "capacity", B.X(80), B.Y(24), { size: 10, color: C.bad });
      path(k, B, [[0, 0], [110, 110]], alpha(C.good, 0.8), 1.5, [5, 4]); label(k, "fair", B.X(96), B.Y(104), { size: 10, color: C.good });
      dot(k, B.X(50), B.Y(50), 4, C.good);
      path(k, B, pts.map(p => [Math.min(110, p[0]), Math.min(110, p[1])]), alpha(C.accent, 0.8), 1.2);
      dot(k, B.X(pts[0][0]), B.Y(pts[0][1]), 5, C.ink);
      // time series
      const T = nr ? box(0, 300, 0, 110, 46, B.top + B.height + 62, W - 70, H - (B.top + B.height + 62) - 30) : box(0, 300, 0, 110, B.left + side + 70, 26, W - (B.left + side + 70) - 16, side);
      label(k, "rates over 300 round trips", T.left, T.top - 12, { size: 11, color: C.muted });
      axes(k, T, { xs: [0, 100, 200, 300], ys: [0, 50, 100] });
      path(k, T, pts.map((p, t) => [t, Math.min(110, p[0])]), C.accent, 1.5); path(k, T, pts.map((p, t) => [t, Math.min(110, p[1])]), C.data, 1.5);
      const last = pts.slice(-60), gap = last.reduce((s, p) => s + Math.abs(p[0] - p[1]), 0) / last.length;
      const note = { aimd: "Additive increase moves along the 45° line, keeping the gap; multiplicative decrease halves the gap. So every cycle shrinks it, and AIMD converges to fair sharing.", aiad: "Additive increase and additive decrease both move parallel to the fair line, so the gap between the flows never changes: AIAD is efficient but never fair.", mimd: "Multiplicative steps move along the ray through the origin, so the ratio of the rates never changes: MIMD is not fair either." }[S.rule];
      out.innerHTML = `${note} Average gap between the flows over the last 60 round trips: <b>${fmt(gap, 1)}</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Web tour: round trips before the first byte, and loading a page's resources ----------
  L.register("net-waterfall", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { proto: "h1", rtt: 50 };
    knobs(root, S, 0); ints(root, S, ["rtt"]);
    wire(root, S, {}, () => {});
    // phases in RTTs: DNS, TCP, TLS, then HTML request, then 12 sub-resources
    const P = { h1: { tcp: 1, tls: 2, sub: 2, name: "HTTP/1.1, TLS 1.2, 6 connections" }, h2: { tcp: 1, tls: 1, sub: 1, name: "HTTP/2 over TCP, TLS 1.3" }, h3: { tcp: 0, tls: 1, sub: 1, name: "HTTP/3 over QUIC" }, h30: { tcp: 0, tls: 0, sub: 1, name: "HTTP/3 resumed, 0-RTT" } };
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.3);
      const p = P[S.proto], rows = [["DNS lookup", 1], ["TCP handshake", p.tcp], ["TLS handshake", p.tls], ["request HTML", 1], [`12 images, scripts${nr ? "" : ", styles"}`, p.sub]];
      const total = rows.reduce((s, r) => s + r[1], 0), maxT = 7, x0 = nr ? 110 : 170, x1 = W - 14, X = t => x0 + (x1 - x0) * t / maxT, rh = (H - 50) / rows.length;
      let t = 0; const cols = [C.muted, C.data, violet(), C.accent, C.good];
      rows.forEach(([nm, n], i) => {
        const y = 14 + i * rh;
        label(k, nm, 12, y + rh / 2, { base: "middle", size: nr ? 10 : 11.5, color: n ? C.ink : alpha(C.muted, 0.6) });
        if (n) { rbox(k, X(t), y + rh * 0.2, X(t + n) - X(t) - 2, rh * 0.6, { fill: alpha(cols[i], 0.6), stroke: null, r: 3 }); const bw = X(t + n) - X(t) - 2; label(k, `${n} RTT`, bw < 46 && X(t + n) + 44 < W ? X(t + n) + 3 : X(t) + 6, y + rh / 2, { base: "middle", size: 10.5, color: C.ink }); }
        else label(k, i === 1 ? "none: QUIC runs over UDP" : "none", X(t) + 4, y + rh / 2, { base: "middle", size: 10.5, color: C.muted });
        t += n;
      });
      for (let s = 0; s <= maxT; s++) { const x = X(s); k.strokeStyle = alpha(C.ink, 0.08); k.beginPath(); k.moveTo(x, 10); k.lineTo(x, H - 30); k.stroke(); label(k, `${s * S.rtt}`, x, H - 14, { align: "center", size: 10, color: C.muted }); }
      label(k, "ms", x1, H - 2, { align: "right", size: 10, color: C.muted });
      out.innerHTML = `<b>${p.name}</b>: page loaded after <b>${total} round trips = ${total * S.rtt} ms</b>, before counting any transmission time. ${S.proto === "h1" ? "Each HTTP/1.1 connection carries one request at a time, so even with 6 connections opened in parallel at the start, 12 resources take 2 rounds, and TLS 1.2 adds two round trips." : S.proto === "h2" ? "One connection carries all 12 resources at once (multiplexing), and TLS 1.3 needs one round trip instead of two." : S.proto === "h3" ? "QUIC combines the transport and TLS handshakes into one round trip." : "A returning visitor can send the request with the very first packet."} At a ${S.rtt} ms RTT, round trips, not bandwidth, decide how fast the page feels.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Web playground: a CDN edge cache under Zipf-distributed requests ----------
  L.register("net-cdn", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: 0.9, lc: 1.5 }, N = 2000, R = 30000;
    knobs(root, S, 2);
    const oc = () => { const o = root.querySelector('[data-out="lc"]'); if (o) o.textContent = `${Math.round(10 ** S.lc)} objects`; };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { oc(); cache = null; }));
    let cache = null;
    function simulate() {
      const r = L.rng(5), w = [...Array(N)].map((_, i) => 1 / (i + 1) ** S.s), tot = w.reduce((a, b) => a + b, 0), cdf = []; let acc = 0;
      w.forEach(v => { acc += v / tot; cdf.push(acc); });
      const reqs = new Int32Array(R);
      for (let j = 0; j < R; j++) { const u = r(); let lo = 0, hi = N - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m + 1; else hi = m; } reqs[j] = lo; }
      const sizes = [1, 3, 10, 30, 100, 300, 1000, 2000], res = sizes.map(sz => { const m = new Map(); let h = 0; for (const q of reqs) { if (m.has(q)) { h++; m.delete(q); m.set(q, 1); } else { m.set(q, 1); if (m.size > sz) m.delete(m.keys().next().value); } } return [sz, h / R]; });
      const cur = Math.round(10 ** S.lc), m = new Map(); let h = 0;
      for (const q of reqs) { if (m.has(q)) { h++; m.delete(q); m.set(q, 1); } else { m.set(q, 1); if (m.size > cur) m.delete(m.keys().next().value); } }
      // popularity of the top objects, for the bar chart
      return { res, hit: h / R, top: w.slice(0, 40).map(v => v / tot) };
    }
    function draw() {
      oc(); if (!cache) cache = simulate();
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.2 : 0.4);
      const B1 = box(0, 40, 0, cache.top[0] * 1.1, nr ? 40 : 50, 30, nr ? W - 56 : W * 0.38, nr ? H * 0.32 : H - 70);
      label(k, nr ? "share of requests, top 40 objects" : "share of requests for the 40 most popular objects", B1.left, 16, { size: 11, color: C.muted });
      axes(k, B1, { xs: [0, 10, 20, 30, 40], ys: [0, cache.top[0]], fy: v => `${fmt(v * 100, 0)}%` });
      cache.top.forEach((v, i) => { k.fillStyle = alpha(i < 10 ** S.lc ? C.accent : C.data, 0.7); k.fillRect(B1.X(i) + 1, B1.Y(v), Math.max(1, B1.X(1) - B1.X(0) - 2), B1.Y(0) - B1.Y(v)); });
      const top2 = nr ? B1.top + B1.height + 60 : 30, B2 = box(0, Math.log10(2000), 0, 1, nr ? 40 : W * 0.55 + 20, top2, nr ? W - 56 : W * 0.4, nr ? H - top2 - 34 : H - 70);
      label(k, "LRU hit rate against cache size (log)", B2.left, top2 - 14, { size: 11, color: C.muted });
      axes(k, B2, { xs: [0, 1, 2, 3], fx: v => String(10 ** v), ys: [0, 0.5, 1], fy: v => `${v * 100}%` });
      path(k, B2, cache.res.map(([sz, h]) => [Math.log10(sz), h]), C.accent, 2);
      cache.res.forEach(([sz, h]) => dot(k, B2.X(Math.log10(sz)), B2.Y(h), 3, C.accent));
      dot(k, B2.X(S.lc), B2.Y(cache.hit), 6, null, C.ink, 2);
      const lat = cache.hit * 10 + (1 - cache.hit) * 120;
      out.innerHTML = `Zipf exponent ${fmt(S.s, 2)}: the most popular object gets ${fmt(cache.top[0] * 100, 1)}% of requests. An edge cache holding <b>${Math.round(10 ** S.lc)}</b> of the ${N.toLocaleString()} objects (${fmt(100 * 10 ** S.lc / N, 1)}%) serves <b>${fmt(cache.hit * 100, 1)}%</b> of requests, so the mean latency is ${fmt(lat, 0)} ms (10 ms from the edge, 120 ms from the origin). Skewed popularity is why small caches work.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
