// Scenes for the topology chapters (math/topology/*): topological spaces, compactness and connectedness,
// the fundamental group, homology, cohomology, fixed points, topological data analysis.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, buttons and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, knobs, wire, label, dot, shape, panes } = L;

  // A square box of half-width `half` centred on the data point `at`, inside pane p.
  const sqIn = (p, half, pad = 12, at = [0, 0]) => {
    const s = (Math.min(p.w, p.h) - 2 * pad) / (2 * half), cx = p.x + p.w / 2 - at[0] * s, cy = p.y + p.h / 2 + at[1] * s;
    return { s, half, cx, cy, X: x => cx + x * s, Y: y => cy - y * s, inv: (px, py) => [(px - cx) / s, (cy - py) / s], left: cx + (at[0] - half) * s, top: cy - (at[1] + half) * s, size: 2 * half * s };
  };
  const norms = { 1: ([x, y]) => Math.abs(x) + Math.abs(y), 2: ([x, y]) => Math.hypot(x, y), 9: ([x, y]) => Math.max(Math.abs(x), Math.abs(y)) };
  const nname = { 1: "d₁ (taxicab)", 2: "d₂ (Euclidean)", 9: "d∞ (max)" };
  // The boundary of the unit ball of norm p, as a polygon or circle, drawn at centre c and radius r.
  function ball(k, B, c, r, p, stroke, fill, lw = 2, dash = null) {
    k.beginPath();
    if (p === 2) k.arc(B.X(c[0]), B.Y(c[1]), r * B.s, 0, 2 * Math.PI);
    else { const v = p === 1 ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[1, 1], [-1, 1], [-1, -1], [1, -1]]; v.forEach(([x, y], i) => { const X = B.X(c[0] + r * x), Y = B.Y(c[1] + r * y); i ? k.lineTo(X, Y) : k.moveTo(X, Y); }); k.closePath(); }
    if (fill) { k.fillStyle = fill; k.fill(); }
    k.strokeStyle = stroke; k.lineWidth = lw; k.setLineDash(dash || []); k.stroke(); k.setLineDash([]);
  }

  // ---------- topological spaces · open sets are the ones with room round every point ----------
  // U = an open disc ∪ an open rectangle (or their closures). Drag p; the scene finds the largest ball round p inside U.
  L.register("pm-balls", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { metric: 2, closed: 0, p: [0.35, 0.2], mode: "open" };
    wire(root, S, { edge: () => { S.p = [1.6, 0.3]; } }, () => {});
    const disc = { c: [-0.4, 0.1], r: 1.1 }, rect = { x0: 0.2, x1: 1.6, y0: -0.9, y1: 0.6 };
    // signed "room": the largest r with B_r(p) inside the set, in the chosen metric (0 if p is outside or on the edge).
    const inU = q => Math.hypot(q[0] - disc.c[0], q[1] - disc.c[1]) < disc.r || (q[0] > rect.x0 && q[0] < rect.x1 && q[1] > rect.y0 && q[1] < rect.y1);
    const inCl = q => Math.hypot(q[0] - disc.c[0], q[1] - disc.c[1]) <= disc.r + 1e-9 || (q[0] >= rect.x0 - 1e-9 && q[0] <= rect.x1 + 1e-9 && q[1] >= rect.y0 - 1e-9 && q[1] <= rect.y1 + 1e-9);
    const ballOK = (p, r, m) => {
      for (let i = 0; i < 240; i++) {
        const t = 2 * Math.PI * i / 240; let u = [Math.cos(t), Math.sin(t)]; const nn = norms[m](u); u = [u[0] / nn, u[1] / nn];
        if (!inU([p[0] + r * u[0], p[1] + r * u[1]])) return false;
      }
      return true;
    };
    const room = (p, m) => { if (!inU(p)) return 0; let lo = 0, hi = 3; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; ballOK(p, mid, m) ? lo = mid : hi = mid; } return lo; };
    let B = null;
    L.drag(cv, { hit: (x, y) => B && Math.hypot(B.X(S.p[0]) - x, B.Y(S.p[1]) - y) < 26 ? "p" : null, move: (_, x, y) => { S.p = B.inv(x, y).map(v => Math.max(-1.75, Math.min(1.85, v))); } });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1);
      B = sqIn({ x: 0, y: 0, w: W < 600 ? W : W * 0.62, h: H }, 1.75, 10, [0.05, 0.12]);
      // the set U
      k.fillStyle = alpha(C.accent, 0.14);
      k.beginPath(); k.arc(B.X(disc.c[0]), B.Y(disc.c[1]), disc.r * B.s, 0, 2 * Math.PI); k.fill();
      k.fillRect(B.X(rect.x0), B.Y(rect.y1), (rect.x1 - rect.x0) * B.s, (rect.y1 - rect.y0) * B.s);
      k.strokeStyle = C.accent; k.lineWidth = 2; k.setLineDash(S.closed ? [] : [6, 5]);
      k.beginPath(); k.arc(B.X(disc.c[0]), B.Y(disc.c[1]), disc.r * B.s, 0, 2 * Math.PI); k.stroke();
      k.strokeRect(B.X(rect.x0), B.Y(rect.y1), (rect.x1 - rect.x0) * B.s, (rect.y1 - rect.y0) * B.s); k.setLineDash([]);
      label(k, S.closed ? "U with its edge (closed)" : "U, edge excluded (open)", 8, 16, { size: 12, color: C.ink });
      const m = S.metric, p = S.p, inside = S.closed ? inCl(p) : inU(p), r = room(p, m);
      if (S.mode === "compare") {
        const R = 0.7;
        ball(k, B, p, 2 * R, 1, alpha(C.muted, 0.8), null, 1.5, [4, 4]);
        ball(k, B, p, R, 9, C.data, alpha(C.data, 0.08), 2);
        ball(k, B, p, R, 2, C.ink, null, 2);
        ball(k, B, p, R, 1, C.accent, alpha(C.accent, 0.12), 2);
        dot(k, B.X(p[0]), B.Y(p[1]), 6, C.ink, C.panel, 2);
        out.innerHTML = `Balls of radius r round p: <b style="color:var(--accent)">taxicab</b> ⊂ <b>Euclidean</b> ⊂ <b style="color:var(--data)">max</b> ⊂ taxicab of radius 2r (dashed). ` +
          `So every ball of one metric contains a ball of each other: the three metrics have <b>the same open sets</b>, hence the same topology, though they disagree on every distance.`;
      } else {
        if (r > 0.005) ball(k, B, p, r, m, C.data, alpha(C.data, 0.16), 2.2);
        dot(k, B.X(p[0]), B.Y(p[1]), 7, inside ? C.ink : C.bad, C.panel, 2);
        label(k, "p", B.X(p[0]) + 10, B.Y(p[1]) - 9, { size: 13, color: C.ink, font: C.display });
        const onEdge = inCl(p) && !inU(p);
        out.innerHTML = `p = (${fmt(p[0], 2)}, ${fmt(p[1], 2)}), metric ${nname[m]}. ` +
          (onEdge && !S.closed ? `p is on the edge, and the edge is not part of U here, so there is nothing to check.` : !inside ? `p is outside the set.` : onEdge ? `<b>p is on the edge</b> and the edge belongs to the set, but every ball round p sticks out. So the closed set is <b>not open</b>.` : `The largest ${nname[m]} ball round p inside U has radius <b>${fmt(r, 3)}</b>. Every point of U has some room like this, so U is <b>open</b>.`) +
          ` Drag p towards the edge: the room shrinks to 0 but never reaches it while p is inside.`;
      }
      if (W >= 600) {
        const lx = W * 0.64 + 10; let ly = 34;
        ["Open: every point has", "a ball of room round it", "inside the set.", "", "The ball's shape depends", "on the metric. Whether", "one fits does not."].forEach(t => { label(k, t, lx, ly, { size: 13, color: C.ink }); ly += 21; });
      }
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- topological spaces · gluing the edges of a square ----------
  // A point moves in a straight line; leaving through an edge it comes back through the glued edge.
  // A small flag rides along, so you can see orientation flip on the Möbius band, Klein bottle and projective plane.
  const GLUE = {
    torus: { name: "torus", lr: 1, tb: 1, chi: 0, orient: true },
    klein: { name: "Klein bottle", lr: -1, tb: 1, chi: 0, orient: false },
    proj: { name: "projective plane", lr: -1, tb: -1, chi: 1, orient: false },
    cylinder: { name: "cylinder", lr: 1, tb: 0, chi: 0, orient: true },
    mobius: { name: "Möbius band", lr: -1, tb: 0, chi: 0, orient: false },
  };
  L.register("pm-glue", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { space: "torus", dir: 0.42, play: 1, pos: [0.2, 0.3], vel: null, flip: 1, trail: [], crossings: 0 };
    const show = knobs(root, S, 2);
    const reset = () => { S.pos = [0.2, 0.3]; S.vel = [Math.cos(S.dir), Math.sin(S.dir)]; S.flip = 1; S.trail = []; S.crossings = 0; };
    wire(root, S, { play: () => { S.play = 1 - S.play; }, reset }, () => { reset(); show(); });
    root.querySelectorAll("input[data-k=dir]").forEach(el => el.addEventListener("input", reset));
    reset();
    function step(dt) {
      const G = GLUE[S.space], sp = dt / 3200;
      let [x, y] = S.pos, [vx, vy] = S.vel;
      x += vx * sp; y += vy * sp; let jumped = false;
      if (x > 1 || x < 0) {
        if (G.lr === 1) x = x > 1 ? x - 1 : x + 1; else { x = x > 1 ? x - 1 : x + 1; y = 1 - y; vy = -vy; S.flip *= -1; }
        jumped = true;
      }
      if (y > 1 || y < 0) {
        if (G.tb === 0) { y = y > 1 ? 2 - y : -y; vy = -vy; } // a free edge: bounce
        else { if (G.tb === 1) y = y > 1 ? y - 1 : y + 1; else { y = y > 1 ? y - 1 : y + 1; x = 1 - x; vx = -vx; S.flip *= -1; } jumped = true; }
      }
      if (jumped) { S.trail.push(null); S.crossings++; }
      S.pos = [x, y]; S.vel = [vx, vy]; S.trail.push([x, y]); if (S.trail.length > 900) S.trail.shift();
    }
    function edgeArrows(k, x0, y0, s, G) {
      const arr = (ax, ay, bx, by, col, n) => {
        k.strokeStyle = col; k.lineWidth = 3; k.beginPath(); k.moveTo(ax, ay); k.lineTo(bx, by); k.stroke();
        const mx = (ax + bx) / 2, my = (ay + by) / 2, a = Math.atan2(by - ay, bx - ax);
        for (let i = 0; i < n; i++) { const ox = mx + Math.cos(a) * i * 9, oy = my + Math.sin(a) * i * 9; k.beginPath(); k.moveTo(ox + 7 * Math.cos(a), oy + 7 * Math.sin(a)); k.lineTo(ox - 7 * Math.cos(a - 0.6), oy - 7 * Math.sin(a - 0.6)); k.moveTo(ox + 7 * Math.cos(a), oy + 7 * Math.sin(a)); k.lineTo(ox - 7 * Math.cos(a + 0.6), oy - 7 * Math.sin(a + 0.6)); k.stroke(); }
      };
      // left edge goes up; the right edge goes up (same) or down (flipped)
      arr(x0, y0 + s, x0, y0, C.accent, 1);
      G.lr === 1 ? arr(x0 + s, y0 + s, x0 + s, y0, C.accent, 1) : arr(x0 + s, y0, x0 + s, y0 + s, C.accent, 1);
      if (G.tb === 0) { k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x0 + s, y0); k.moveTo(x0, y0 + s); k.lineTo(x0 + s, y0 + s); k.stroke(); }
      else { arr(x0, y0 + s, x0 + s, y0 + s, C.data, 2); G.tb === 1 ? arr(x0, y0, x0 + s, y0, C.data, 2) : arr(x0 + s, y0, x0, y0, C.data, 2); }
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 1.05);
      const G = GLUE[S.space], narrow = W < 600, s = Math.min(narrow ? W - 60 : W * 0.5, H - 60), x0 = narrow ? (W - s) / 2 : 30, y0 = 30;
      k.fillStyle = alpha(C.accent, 0.05); k.fillRect(x0, y0, s, s);
      const X = u => x0 + u * s, Y = v => y0 + (1 - v) * s;
      k.strokeStyle = alpha(C.data, 0.85); k.lineWidth = 2; k.beginPath(); let pen = false;
      for (const q of S.trail) { if (!q) { pen = false; continue; } pen ? k.lineTo(X(q[0]), Y(q[1])) : k.moveTo(X(q[0]), Y(q[1])); pen = true; }
      k.stroke();
      edgeArrows(k, x0, y0, s, G);
      // the flag: an L-shape that shows which way is "left"
      const [px, py] = S.pos, [vx, vy] = S.vel, f = S.flip, n = [-vy * f, vx * f];
      const P = [X(px), Y(py)], tip = [X(px + 0.1 * vx), Y(py + 0.1 * vy)], side = [X(px + 0.065 * n[0]), Y(py + 0.065 * n[1])];
      k.strokeStyle = C.ink; k.lineWidth = 3.5; k.beginPath(); k.moveTo(...P); k.lineTo(...tip); k.stroke();
      k.strokeStyle = C.bad; k.lineWidth = 3.5; k.beginPath(); k.moveTo(...P); k.lineTo(...side); k.stroke();
      dot(k, P[0], P[1], 5, C.ink);
      if (!narrow) {
        const lx = x0 + s + 40; let ly = 44;
        label(k, G.name, lx, ly, { size: 15, color: C.ink, font: C.display }); ly += 26;
        const desc = { torus: ["right edge = left edge", "top edge = bottom edge"], klein: ["right edge = left edge, flipped", "top edge = bottom edge"], proj: ["right = left, flipped", "top = bottom, flipped"], cylinder: ["right edge = left edge", "top and bottom stay free"], mobius: ["right edge = left edge, flipped", "top and bottom stay free"] }[S.space];
        desc.forEach(t => { label(k, t, lx, ly, { size: 12.5 }); ly += 19; });
        ly += 10; label(k, `Euler characteristic ${G.chi}`, lx, ly, { size: 12.5, color: C.ink }); ly += 19;
        label(k, G.orient ? "orientable" : "not orientable", lx, ly, { size: 12.5, color: C.ink }); ly += 19;
        label(k, `edge crossings: ${S.crossings}`, lx, ly, { size: 12.5 });
      }
      out.innerHTML = `The ${G.name} is the square with its edges glued as the arrows say (matching colours and arrow counts). The point never meets a wall on a glued edge: it reappears on the partner edge. ` +
        (G.orient ? `The red side of the flag stays on the same side: <b>orientable</b>.` : `Watch the red side of the flag: after crossing a flipped edge it is on the <b>other side</b>. Left and right can't be told apart globally: <b>not orientable</b>.` + (S.flip < 0 ? ` (Flipped now.)` : ""));
    }
    return { el: root, tick(dt) { if (S.play && !L.reduced()) step(dt); else if (S.play && L.reduced()) step(16); draw(); } };
  });

  // ---------- compactness · open covers and finite subcovers on the line ----------
  // [0, 1]: each point x gets an interval of radius δ(x); a greedy sweep picks a finite subcover.
  // (0, 1) with U_k = (1/(k+1), 1), and [0, ∞) with U_k = (k − 1, k + 1): no finite subfamily covers.
  L.register("pm-cover", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { space: "closed", size: 0.6, sets: 6 };
    const show = knobs(root, S, 2);
    const lab = key => root.querySelector(`input[data-k=${key}]`)?.closest("label");
    wire(root, S, {}, () => show());
    const delta = x => S.size * (0.03 + 0.12 * Math.abs(Math.sin(4 * x + 1)) + 0.1 * x * x);
    function draw() {
      if (lab("size")) lab("size").style.display = S.space === "closed" ? "" : "none";
      if (lab("sets")) lab("sets").style.display = S.space === "closed" ? "none" : "";
      const { k, W, H } = shape(cv, 0.42, 0.95);
      const L0 = 34, R0 = W - 24, base = H - 46;
      const [a, b] = S.space === "ray" ? [-0.3, 8.5] : [-0.12, 1.12];
      const X = x => L0 + (x - a) / (b - a) * (R0 - L0);
      // the space itself
      k.strokeStyle = C.ink; k.lineWidth = 4; k.beginPath();
      const right = S.space === "ray" ? b : 1;
      k.moveTo(X(0), base); k.lineTo(X(right), base); k.stroke();
      const endDot = (x, closed) => dot(k, X(x), base, 6, closed ? C.ink : C.panel, C.ink, 2.5);
      endDot(0, S.space !== "open"); if (S.space !== "ray") endDot(1, S.space === "closed"); else label(k, "→ ∞", X(b) - 4, base - 10, { align: "right", size: 12, color: C.ink });
      for (const t of S.space === "ray" ? [0, 2, 4, 6, 8] : [0, 0.25, 0.5, 0.75, 1]) label(k, String(t), X(t), base + 22, { align: "center", size: 11 });
      const bar = (lo, hi, row, col, lw, faint) => { const y = base - 18 - row * 13; k.strokeStyle = col; k.lineWidth = lw; k.globalAlpha = faint ? 0.35 : 1; k.beginPath(); k.moveTo(X(lo), y); k.lineTo(X(hi), y); k.stroke(); dot(k, X(lo), y, 3.2, C.panel, col, 1.5); dot(k, X(hi), y, 3.2, C.panel, col, 1.5); k.globalAlpha = 1; };
      let msg = "";
      if (S.space === "closed") {
        const centres = [...Array(41)].map((_, i) => i / 40), U = centres.map(c => [c - delta(c), c + delta(c)]);
        // greedy: from the left end, take the set containing the current point that reaches furthest right
        const chosen = []; let cur = 0, guard = 0;
        while (guard++ < 200) {
          let best = -1; U.forEach(([lo, hi], i) => { if (lo < cur && hi > cur && (best < 0 || hi > U[best][1])) best = i; });
          if (best < 0) break; chosen.push(best); if (U[best][1] > 1) break; cur = U[best][1];
        }
        const rows = Math.max(4, Math.floor((base - 40) / 13));
        U.forEach(([lo, hi], i) => { if (!chosen.includes(i)) bar(lo, hi, i % rows, C.muted, 1.5, true); });
        chosen.forEach((i, j) => bar(U[i][0], U[i][1], j % rows, C.accent, 3.5, false));
        const leb = Math.min(...centres.map(c => delta(c)));
        msg = `One open interval round every point (41 shown faint; really one for each of the uncountably many points). Sweeping from 0, always taking the set that reaches furthest, needs <b>${chosen.length}</b> sets to reach past 1: a <b>finite subcover</b>. Shrink the sets and the count grows, but it stays finite: [0, 1] is compact (Heine–Borel). In the full cover every interval has radius at least ${fmt(leb, 3)}, so any set of diameter below ${fmt(leb, 3)} fits inside one of them: a Lebesgue number.`;
      } else if (S.space === "open") {
        for (let j = 1; j <= S.sets; j++) bar(1 / (j + 1), 1.02, (j - 1) % 16, j === S.sets ? C.accent : C.data, 2.5, false);
        k.fillStyle = alpha(C.bad, 0.2); k.fillRect(X(0), base - 6, X(1 / (S.sets + 1)) - X(0), 12);
        msg = `U<sub>k</sub> = (1/(k+1), 1) for k = 1, 2, …: together they cover (0, 1), since every x > 0 has 1/(k+1) < x for some k. But any <b>finite</b> family stops at its largest k: the first ${S.sets} sets miss (0, ${fmt(1 / (S.sets + 1), 3)}] (red). No finite subcover: (0, 1) is <b>not compact</b>. Add 0 and 1 and a set round 0 would swallow the tail.`;
      } else {
        for (let j = 0; j < S.sets; j++) bar(j - 1, j + 1, j % 12, j === S.sets - 1 ? C.accent : C.data, 2.5, false);
        if (S.sets < 9.5) { k.fillStyle = alpha(C.bad, 0.2); k.fillRect(X(S.sets), base - 6, X(b) - X(S.sets), 12); }
        msg = `U<sub>k</sub> = (k − 1, k + 1) for k = 0, 1, 2, … cover [0, ∞). Any finite family has a largest k, and misses [k + 1, ∞) (red after ${S.sets} sets). Closed but <b>unbounded</b>, so not compact.`;
      }
      out.innerHTML = msg;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- compactness and connectedness · extreme and intermediate values ----------
  const FUNCS = {
    wave: { f: x => 0.55 * Math.sin(5 * x) + 0.4 * x, name: "0.55 sin 5x + 0.4x" },
    lin: { f: x => x, name: "x" },
    recip: { f: x => 1 / x, name: "1/x" },
    osc: { f: x => Math.sin(1 / x), name: "sin(1/x)" },
  };
  const DOMS = {
    closed: { parts: [[0, 1, true, true]], name: "[0, 1]", compact: true, connected: true },
    half: { parts: [[0, 1, false, true]], name: "(0, 1]", compact: false, connected: true },
    split: { parts: [[0, 1, true, true], [2, 3, true, true]], name: "[0, 1] ∪ [2, 3]", compact: true, connected: false },
  };
  L.register("pm-evt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { dom: "closed", fn: "wave", c: 0.5 };
    const show = knobs(root, S, 2);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 1.0);
      const D = DOMS[S.dom], F = FUNCS[S.fn], f = F.f;
      // sample each part; an open end is approached but not included
      const samp = D.parts.map(([lo, hi, cl, cr]) => { const n = 1200, pts = []; for (let i = 0; i <= n; i++) { const t = lo + (hi - lo) * (i / n); if (t === lo && !cl) continue; if (t === 0 && (S.fn === "recip" || S.fn === "osc")) continue; pts.push([t, f(t)]); } return pts; });
      const ys = samp.flat().map(p => p[1]).filter(isFinite), cap = 4;
      const ymin = Math.max(-cap, Math.min(...ys, S.c) - 0.15), ymax = Math.min(cap, Math.max(...ys, S.c) + 0.15);
      const xr = S.dom === "split" ? [-0.1, 3.1] : [-0.06, 1.06];
      const Bx = L.box(xr[0], xr[1], ymin, ymax, 64, 18, W - 80 - (W < 600 ? 0 : 40), H - 56);
      L.axes(k, Bx, { xs: S.dom === "split" ? [0, 1, 2, 3] : [0, 0.5, 1], ys: [ymin, ymax].map(v => +v.toFixed(1)), fy: v => fmt(v, 1) });
      // the image on the y-axis, one bar per part
      samp.forEach(pts => { const v = pts.map(p => p[1]).filter(isFinite); const lo = Math.max(ymin, Math.min(...v)), hi = Math.min(ymax, Math.max(...v)); k.strokeStyle = alpha(C.data, 0.55); k.lineWidth = 7; k.beginPath(); k.moveTo(Bx.left - 26, Bx.Y(lo)); k.lineTo(Bx.left - 26, Bx.Y(hi)); k.stroke(); });
      label(k, "f(X)", Bx.left - 26, Bx.top - 4, { align: "center", size: 11, color: C.data });
      samp.forEach(pts => L.path(k, Bx, pts.filter(p => p[1] > ymin - 1 && p[1] < ymax + 1), C.ink, 2.2));
      // open / closed end markers on the graph
      D.parts.forEach(([lo, hi, cl, cr]) => { for (const [x, closed] of [[lo, cl], [hi, cr]]) { const y = f(x); if (isFinite(y) && y >= ymin && y <= ymax) dot(k, Bx.X(x), Bx.Y(y), 4.5, closed ? C.ink : C.panel, C.ink, 2); } });
      // max and min
      const flat = samp.flat(); let iM = 0, im = 0; flat.forEach((p, i) => { if (p[1] > flat[iM][1]) iM = i; if (p[1] < flat[im][1]) im = i; });
      const nearOpen = x => D.parts.some(([lo, hi, cl]) => !cl && x - lo < 0.02);
      const attained = i => !nearOpen(flat[i][0]) && isFinite(flat[i][1]) && Math.abs(flat[i][1]) < cap;
      for (const [i, col, nm] of [[iM, C.good, "max"], [im, C.accent, "min"]]) {
        if (attained(i)) { dot(k, Bx.X(flat[i][0]), Bx.Y(flat[i][1]), 6, col, C.panel, 2); label(k, nm, Bx.X(flat[i][0]) + 8, Bx.Y(flat[i][1]) + (nm === "max" ? -6 : 14), { size: 11, color: col }); }
      }
      // the level c and the solutions of f(x) = c
      k.strokeStyle = C.bad; k.setLineDash([5, 4]); k.lineWidth = 1.3; k.beginPath(); k.moveTo(Bx.left, Bx.Y(S.c)); k.lineTo(Bx.left + Bx.width, Bx.Y(S.c)); k.stroke(); k.setLineDash([]);
      label(k, `c = ${fmt(S.c, 2)}`, Bx.left + Bx.width + 4, Bx.Y(S.c) + 4, { size: 11, color: C.bad });
      const sols = []; samp.forEach(pts => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if (isFinite(y0) && isFinite(y1) && Math.abs(y1 - y0) < 1 && (y0 - S.c) * (y1 - S.c) <= 0 && y0 !== y1) sols.push(x0 + (S.c - y0) / (y1 - y0) * (x1 - x0)); } });
      sols.slice(0, 40).forEach(x => dot(k, Bx.X(x), Bx.Y(S.c), 4, C.bad, C.panel, 1.5));
      const vals = flat.map(p => p[1]).filter(isFinite), sup = Math.max(...vals), inf = Math.min(...vals);
      const evt = attained(iM) && attained(im);
      out.innerHTML = `f(x) = ${F.name} on ${D.name} (${D.compact ? "compact" : "not compact"}, ${D.connected ? "connected" : "not connected"}). ` +
        (evt ? `Max and min are <b>attained</b>${D.compact ? ", as the extreme value theorem promises on a compact set" : " (luckily: on a non-compact set nothing guarantees it)"}. ` : `${S.fn === "recip" && S.dom === "half" ? "f is <b>unbounded</b>" : "The " + (attained(iM) ? "inf" : "sup") + " is <b>not attained</b>"}: the domain is not compact, so the extreme value theorem doesn't apply. `) +
        `f(x) = ${fmt(S.c, 2)} has <b>${sols.length > 40 ? "many" : sols.length}</b> solution${sols.length === 1 ? "" : "s"}` +
        (sols.length === 0 && S.c > inf && S.c < sup ? `, although c lies between values f takes: the domain is <b>not connected</b>, so the image has a gap.` : sols.length ? "." : `: c is outside the image.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- fundamental group · loops in the plane minus two points, as words in a and b ----------
  // π₁(ℝ² ∖ {A, B}) is the free group on a (once round A) and b (once round B). Build a word; the scene draws the
  // loop from the base point, cancels a a⁻¹ pairs, and compares with the winding numbers.
  L.register("pm-loops", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { word: ["a", "b", "A", "B"], t: 0, play: 1 };
    const push = g => { if (S.word.length < 12) S.word.push(g); };
    wire(root, S, {
      a: () => push("a"), ai: () => push("A"), b: () => push("b"), bi: () => push("B"),
      comm: () => { S.word = ["a", "b", "A", "B"]; }, clear: () => { S.word = []; }, undo: () => { S.word.pop(); },
      play: () => { S.play = 1 - S.play; },
    }, () => {});
    const inv = g => g === g.toLowerCase() ? g.toUpperCase() : g.toLowerCase();
    const reduce = w => { const st = []; for (const g of w) st.length && st[st.length - 1] === inv(g) ? st.pop() : st.push(g); return st; };
    const show = w => w.length ? w.map(g => g === "A" ? "a⁻¹" : g === "B" ? "b⁻¹" : g).join(" ") : "e";
    const PA = [-0.85, 0.15], PB = [0.85, 0.15], base = [0, -1.25];
    // One lobe: base → circle round the puncture (counter-clockwise for a, b; clockwise for a⁻¹, b⁻¹) → base.
    function lobe(g, i) {
      const c = g.toLowerCase() === "a" ? PA : PB, rho = 0.32 + 0.065 * (i % 6), ccw = g === g.toLowerCase();
      const th0 = Math.atan2(base[1] - c[1], base[0] - c[0]), st = [c[0] + rho * Math.cos(th0), c[1] + rho * Math.sin(th0)];
      const pts = []; const seg = (p, q, n) => { for (let j = 0; j < n; j++) pts.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); };
      seg(base, st, 20); for (let j = 0; j <= 80; j++) { const th = th0 + (ccw ? 1 : -1) * 2 * Math.PI * j / 80; pts.push([c[0] + rho * Math.cos(th), c[1] + rho * Math.sin(th)]); } seg(st, base, 20);
      return pts;
    }
    const windAbout = (pts, c) => { let w = 0; for (let i = 1; i < pts.length; i++) { let d = Math.atan2(pts[i][1] - c[1], pts[i][0] - c[0]) - Math.atan2(pts[i - 1][1] - c[1], pts[i - 1][0] - c[0]); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; w += d; } return Math.round(w / (2 * Math.PI)); };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.56, wide: 0.5, narrow: 1.3 });
      const B = sqIn(a, 1.75, 10, [0, -0.15]);
      k.strokeStyle = alpha(C.line, 0.5); k.lineWidth = 1; k.strokeRect(B.left, B.top, B.size, B.size);
      const lobes = S.word.map((g, i) => ({ g, pts: lobe(g, i) }));
      const all = lobes.flatMap(l => l.pts);
      lobes.forEach(l => { const col = l.g.toLowerCase() === "a" ? C.accent : C.data; k.strokeStyle = alpha(col, 0.8); k.lineWidth = 2.2; k.beginPath(); l.pts.forEach((p, j) => j ? k.lineTo(B.X(p[0]), B.Y(p[1])) : k.moveTo(B.X(p[0]), B.Y(p[1]))); k.stroke(); const m = l.pts[60], n2 = l.pts[64]; L.arrow(k, B.X(m[0]), B.Y(m[1]), B.X(n2[0]), B.Y(n2[1]), col, 2.2, 9); });
      for (const [p, nm] of [[PA, "A"], [PB, "B"]]) { dot(k, B.X(p[0]), B.Y(p[1]), 7, C.panel, C.bad, 2.5); k.strokeStyle = C.bad; k.lineWidth = 2; k.beginPath(); k.moveTo(B.X(p[0]) - 4, B.Y(p[1]) - 4); k.lineTo(B.X(p[0]) + 4, B.Y(p[1]) + 4); k.moveTo(B.X(p[0]) + 4, B.Y(p[1]) - 4); k.lineTo(B.X(p[0]) - 4, B.Y(p[1]) + 4); k.stroke(); label(k, nm, B.X(p[0]), B.Y(p[1]) - 14, { align: "center", size: 13, color: C.bad, font: C.display }); }
      dot(k, B.X(base[0]), B.Y(base[1]), 6, C.ink, C.panel, 2); label(k, "base point", B.X(base[0]) + 10, B.Y(base[1]) + 4, { size: 12, color: C.muted });
      if (all.length) { const p = all[Math.floor(S.t * all.length) % all.length]; dot(k, B.X(p[0]), B.Y(p[1]), 6, C.ink, C.panel, 2); }
      const red = reduce(S.word), wa = windAbout(all.length ? all : [base], PA), wb = windAbout(all.length ? all : [base], PB);
      // right pane: the word, its reduced form and the winding numbers
      const lx = b.x + (narrow ? 8 : 18); let ly = b.y + (narrow ? 18 : 34);
      const line = (t, col = C.ink, sz = 12) => { label(k, t, lx, ly, { size: sz, color: col }); ly += narrow ? 18 : 22; };
      line("the loop as a word", C.ink, 13);
      line(`word: ${show(S.word)}`, C.muted);
      line(`reduced: ${show(red)}`, red.length ? C.ink : C.good);
      line(`winding round A: ${wa} · round B: ${wb}`, C.muted);
      if (!narrow) { ly += 8; line("orange = a (round A)", C.accent); line("blue = b (round B)", C.data); line("a a⁻¹ cancels: shrink it away", C.muted); }
      out.innerHTML = `Loop ${show(S.word)} reduces to <b>${show(red)}</b>. Winding numbers: <b>${wa}</b> round A, <b>${wb}</b> round B. ` +
        (!red.length ? `Reduced to e: this loop can be shrunk to the base point without crossing A or B.` :
          wa === 0 && wb === 0 ? `<b>Both winding numbers are 0, yet the word is not e</b>, so the loop cannot be shrunk: π₁ here is the free group on a, b, which is not abelian, and winding numbers only see the abelian shadow.` :
          `Nonzero winding number, so it cannot be shrunk.`);
    }
    return { el: root, tick(dt) { if (S.play && !L.reduced() && dt > 0) S.t = (S.t + dt / Math.max(2500, 1500 * S.word.length)) % 1; draw(); } };
  });

  // ---------- fundamental group · lifting a loop on the circle to the helix above it ----------
  L.register("pm-lift", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 2, w: 1.2, t: 0, play: 1 };
    const show = knobs(root, S, 1);
    wire(root, S, { play: () => { S.play = 1 - S.play; } }, () => show());
    // θ(t) = 2πn·t + w·sin(6πt): a loop (θ(1) − θ(0) = 2πn) that wobbles back and forth on the way.
    const theta = t => 2 * Math.PI * S.n * t + S.w * Math.sin(6 * Math.PI * t);
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.48, narrow: 1.7 });
      const N = 400, tt = Math.min(1, S.t);
      { const o = root.querySelector("[data-out=n]"); if (o) o.textContent = S.n; }
      // left: the circle, with the loop drawn slightly spiralled so its turns can be told apart
      const R = Math.min(a.w, a.h) * 0.36, cx = a.x + a.w / 2, cy = a.y + a.h / 2 + 6;
      k.strokeStyle = alpha(C.muted, 0.7); k.lineWidth = 1.5; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      const sp = t => R * (0.62 + 0.38 * t);
      const pathTo = upto => { k.beginPath(); for (let i = 0; i <= N * upto; i++) { const t = i / N, th = theta(t); const x = cx + sp(t) * Math.cos(th), y = cy - sp(t) * Math.sin(th); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke(); };
      k.strokeStyle = alpha(C.accent, 0.3); k.lineWidth = 1.6; pathTo(1);
      k.strokeStyle = C.accent; k.lineWidth = 2.4; pathTo(tt);
      const thn = theta(tt);
      dot(k, cx + R * Math.cos(thn), cy - R * Math.sin(thn), 7, C.accent, C.panel, 2);
      dot(k, cx + R, cy, 5, C.ink);
      label(k, "loop γ on the circle (drawn spiralled)", a.x + 4, a.y + 14, { size: 12, color: C.ink });
      // right: the helix ℝ → S¹, s ↦ e^{2πis}, drawn in perspective; the lift s(t) = θ(t)/2π climbs it
      const smin = Math.min(-0.5, Math.floor(Math.min(...Array.from({ length: 41 }, (_, i) => theta(i / 40))) / (2 * Math.PI)) - 0.3);
      const smax = Math.max(0.5, Math.ceil(Math.max(...Array.from({ length: 41 }, (_, i) => theta(i / 40))) / (2 * Math.PI)) + 0.3);
      const rx = Math.min(b.w * 0.3, 120), ry = rx * 0.28, hx = b.x + b.w * 0.42, top = b.y + 30 + ry, bot = b.y + b.h - ry - 22;
      const pitch = (bot - top) / (smax - smin), Hp = s => [hx + rx * Math.cos(2 * Math.PI * s), bot - (s - smin) * pitch - ry * Math.sin(2 * Math.PI * s)];
      k.strokeStyle = alpha(C.muted, 0.55); k.lineWidth = 1.2; k.beginPath(); for (let i = 0; i <= 600; i++) { const s = smin + (smax - smin) * i / 600, [x, y] = Hp(s); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
      for (let m = Math.ceil(smin); m <= Math.floor(smax); m++) { const [x, y] = Hp(m); dot(k, x, y, 4, C.ink); label(k, String(m), x + 9, y + 4, { size: 12, color: C.ink }); }
      k.strokeStyle = C.data; k.lineWidth = 2.6; k.beginPath(); for (let i = 0; i <= N * tt; i++) { const [x, y] = Hp(theta(i / N) / (2 * Math.PI)); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
      const s = thn / (2 * Math.PI), [px, py] = Hp(s);
      dot(k, px, py, 7, C.data, C.panel, 2);
      if (!narrow) label(k, "p(s) = e^(2πis): helix → circle", b.x + 4, b.y + b.h - 6, { size: 11, color: C.muted });
      label(k, "the lift s(t) on the helix", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      out.innerHTML = `t = ${fmt(tt, 2)}: γ(t) is at angle ${fmt(thn, 2)} rad, and the lift is at height s(t) = θ(t)/2π = <b>${fmt(s, 2)}</b>. ` +
        `The lift starts at 0 and ends at <b>${S.n}</b>, whatever the wobble: the end point of the lift is the <b>degree</b> of the loop, and it names the loop's class in π₁(S¹) ≅ ℤ.`;
    }
    return { el: root, tick(dt) { if (S.play && !L.reduced() && dt > 0) S.t = (S.t + dt / 6000) % 1.15; draw(); } };
  });
})();
