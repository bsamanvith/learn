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

  // ---------- simplicial homology · ranks of boundary matrices ----------
  // Rank of an integer matrix (array of rows), over ℚ (floating point; entries are small integers) or over ℤ/2.
  const rankOf = (M, two) => {
    const A = M.map(r => r.map(x => two ? ((x % 2) + 2) % 2 : x)); let r = 0;
    const rows = A.length, cols = rows ? A[0].length : 0;
    for (let c = 0; c < cols && r < rows; c++) {
      let p = -1; for (let i = r; i < rows; i++) if (Math.abs(A[i][c]) > 1e-9) { p = i; break; }
      if (p < 0) continue;
      [A[r], A[p]] = [A[p], A[r]];
      for (let i = 0; i < rows; i++) if (i !== r && Math.abs(A[i][c]) > 1e-9) {
        const f = A[i][c] / A[r][c]; A[i] = A[i].map((v, j) => two ? (v + A[r][j]) % 2 : v - f * A[r][j]);
      }
      r++;
    }
    return r;
  };
  const betti = (nV, nE, nF, D1, D2, two) => {
    const r1 = nE ? rankOf(D1, two) : 0, r2 = nF ? rankOf(D2, two) : 0;
    return { r1, r2, b: [nV - r1, nE - r1 - r2, nF - r2] };
  };

  // Build a complex on a 4 × 3 grid: tap an edge to add or remove it, tap inside a triangle to fill it.
  L.register("pm-complex", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const NX = 4, NY = 3, vid = (i, j) => j * NX + i;
    const allE = [], allT = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      if (i + 1 < NX) allE.push([vid(i, j), vid(i + 1, j)]);
      if (j + 1 < NY) allE.push([vid(i, j), vid(i, j + 1)]);
      if (i + 1 < NX && j + 1 < NY) {
        allE.push([vid(i, j), vid(i + 1, j + 1)]);
        allT.push([vid(i, j), vid(i + 1, j), vid(i + 1, j + 1)], [vid(i, j), vid(i + 1, j + 1), vid(i, j + 1)]);
      }
    }
    const ekey = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
    const S = { E: new Set(), T: new Set() };
    const ring = () => { S.T.clear(); S.E.clear(); [[0, 1], [1, 2], [2, 3], [3, 7], [7, 11], [11, 10], [10, 9], [9, 8], [8, 4], [4, 0]].forEach(([a, b]) => S.E.add(ekey(a, b))); };
    const fillAll = () => { allE.forEach(([a, b]) => S.E.add(ekey(a, b))); allT.forEach((t, i) => S.T.add(i)); };
    const presets = {
      ring,
      holes: () => { S.E.clear(); S.T.clear(); fillAll(); [0, 1, 10, 11].forEach(i => S.T.delete(i)); },
      fill: () => { S.E.clear(); S.T.clear(); fillAll(); },
      clear: () => { S.E.clear(); S.T.clear(); },
    };
    ring();
    wire(root, S, presets, () => {});
    let P = null;
    L.drag(cv, {
      hit: (x, y) => {
        if (!P) return null;
        // nearest edge midpoint, or the triangle whose centroid is nearest, whichever is closer
        let best = null, bd = 1e9;
        allE.forEach(([a, b], i) => { const d = Math.hypot((P[a][0] + P[b][0]) / 2 - x, (P[a][1] + P[b][1]) / 2 - y); if (d < bd) { bd = d; best = ["e", i]; } });
        allT.forEach((t, i) => { const cx = (P[t[0]][0] + P[t[1]][0] + P[t[2]][0]) / 3, cy = (P[t[0]][1] + P[t[1]][1] + P[t[2]][1]) / 3, d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = ["t", i]; } });
        return bd < 40 ? best : null;
      },
      move: (h) => {
        if (S.lock) return; S.lock = 1;
        if (h[0] === "e") { const [a, b] = allE[h[1]], k = ekey(a, b);
          if (S.E.has(k)) { S.E.delete(k); allT.forEach((t, i) => { if ([[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].some(([p, q]) => ekey(p, q) === k)) S.T.delete(i); }); } else S.E.add(k); }
        else { const i = h[1], t = allT[i]; if (S.T.has(i)) S.T.delete(i); else { S.T.add(i); [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(([p, q]) => S.E.add(ekey(p, q))); } }
      },
      end: () => { S.lock = 0; },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95), narrow = W < 600;
      const gw = narrow ? W - 40 : W * 0.6, sx = gw / (NX - 1), sy = Math.min(sx, (H - 60) / (NY - 1)), ox = narrow ? 20 : 28, oy = 34;
      P = Array.from({ length: NX * NY }, (_, v) => [ox + (v % NX) * sx, oy + (NY - 1 - Math.floor(v / NX)) * sy]);
      // faint candidates
      k.setLineDash([3, 4]); k.strokeStyle = alpha(C.muted, 0.35); k.lineWidth = 1;
      allE.forEach(([a, b]) => { k.beginPath(); k.moveTo(...P[a]); k.lineTo(...P[b]); k.stroke(); }); k.setLineDash([]);
      allT.forEach((t, i) => { if (!S.T.has(i)) return; k.fillStyle = alpha(C.accent, 0.28); k.beginPath(); k.moveTo(...P[t[0]]); k.lineTo(...P[t[1]]); k.lineTo(...P[t[2]]); k.closePath(); k.fill(); });
      const E = allE.filter(([a, b]) => S.E.has(ekey(a, b)));
      k.strokeStyle = C.ink; k.lineWidth = 2.4; E.forEach(([a, b]) => { k.beginPath(); k.moveTo(...P[a]); k.lineTo(...P[b]); k.stroke(); });
      const used = new Set(E.flat());
      P.forEach((p, v) => dot(k, p[0], p[1], used.has(v) ? 5 : 3, used.has(v) ? C.ink : alpha(C.muted, 0.5)));
      label(k, "tap an edge, or inside a triangle", 8, 16, { size: 12, color: C.ink });
      // chain complex: vertices = used ones; boundary matrices
      const V = [...used].sort((a, b) => a - b), vi = new Map(V.map((v, i) => [v, i]));
      const D1 = V.map(() => E.map(() => 0)); E.forEach(([a, b], j) => { D1[vi.get(b)][j] += 1; D1[vi.get(a)][j] -= 1; });
      const ei = new Map(E.map(([a, b], j) => [ekey(a, b), j])), T = allT.filter((_, i) => S.T.has(i));
      const D2 = E.map(() => T.map(() => 0));
      T.forEach((t, j) => { const [a, b, c] = [...t].sort((x, y) => x - y); D2[ei.get(ekey(a, b))][j] += 1; D2[ei.get(ekey(b, c))][j] += 1; D2[ei.get(ekey(a, c))][j] -= 1; });
      const { r1, r2, b } = betti(V.length, E.length, T.length, D1, D2, false), chi = V.length - E.length + T.length;
      if (!narrow) {
        const x0 = W * 0.68, lines = [["V (vertices)", V.length], ["E (edges)", E.length], ["F (triangles)", T.length], ["rank ∂₁", r1], ["rank ∂₂", r2], ["b₀ = V − rank ∂₁", b[0]], ["b₁ = E − rank ∂₁ − rank ∂₂", b[1]], ["χ = V − E + F", chi], ["b₀ − b₁", b[0] - b[1]]];
        lines.forEach(([t, v], i) => { label(k, t, x0, 50 + i * 22, { size: 12, color: i >= 5 ? C.ink : C.muted }); label(k, String(v), W - 12, 50 + i * 22, { size: 13, color: i === 5 || i === 6 ? C.accent : C.ink, align: "right" }); });
      }
      out.innerHTML = `V = ${V.length}, E = ${E.length}, F = ${T.length}; rank ∂₁ = ${r1}, rank ∂₂ = ${r2}. ` +
        `<b>b₀ = ${b[0]}</b> piece${b[0] === 1 ? "" : "s"}, <b>b₁ = ${b[1]}</b> independent loop${b[1] === 1 ? "" : "s"} that bound nothing (holes). ` +
        `χ = V − E + F = ${chi} = b₀ − b₁. Fill a triangle and one cycle becomes a boundary; remove an edge and a cycle may break.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Surfaces as squares with sides glued, triangulated on a 3 × 3 grid; homology over ℚ and over ℤ/2.
  const SURF = {
    sphere: { name: "sphere", H: "H₀ = ℤ, H₁ = 0, H₂ = ℤ", sides: { b: ["a", 1], l: ["a", 1], t: ["b", 1], r: ["b", 1] } },
    torus: { name: "torus", H: "H₀ = ℤ, H₁ = ℤ², H₂ = ℤ", sides: { b: ["a", 1], t: ["a", 1], l: ["b", 1], r: ["b", 1] } },
    klein: { name: "Klein bottle", H: "H₀ = ℤ, H₁ = ℤ ⊕ ℤ/2, H₂ = 0", sides: { b: ["a", 1], t: ["a", 1], l: ["b", 1], r: ["b", -1] } },
    rp2: { name: "projective plane", H: "H₀ = ℤ, H₁ = ℤ/2, H₂ = 0", sides: { b: ["a", 1], t: ["a", -1], l: ["b", 1], r: ["b", -1] } },
    mobius: { name: "Möbius band", H: "H₀ = ℤ, H₁ = ℤ, H₂ = 0", sides: { l: ["b", 1], r: ["b", -1] } },
    cylinder: { name: "cylinder", H: "H₀ = ℤ, H₁ = ℤ, H₂ = 0", sides: { l: ["b", 1], r: ["b", 1] } },
  };
  const gluedSquare = (kind, n) => {
    const moves = ([i, j]) => {
      const o = [];
      if ((kind === "torus" || kind === "cylinder") && (i === 0 || i === n)) o.push([n - i, j]);
      if ((kind === "klein" || kind === "mobius") && (i === 0 || i === n)) o.push([n - i, n - j]);
      if ((kind === "torus" || kind === "klein") && (j === 0 || j === n)) o.push([i, n - j]);
      if (kind === "rp2" && (i === 0 || i === n || j === 0 || j === n)) o.push([n - i, n - j]);
      if (kind === "sphere") { if (j === 0) o.push([0, i]); if (i === 0) o.push([j, 0]); if (i === n) o.push([j, n]); if (j === n) o.push([n, i]); }
      return o;
    };
    const key = p => p[0] * 100 + p[1];
    const vc = new Map();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const seen = new Map([[key([i, j]), [i, j]]]), todo = [[i, j]];
      while (todo.length) { const q = todo.pop(); moves(q).forEach(r => { if (!seen.has(key(r))) { seen.set(key(r), r); todo.push(r); } }); }
      vc.set(key([i, j]), Math.min(...seen.keys()));
    }
    const sideMaps = (p, q) => {
      const m = [];
      const vert = p[0] === q[0] && (p[0] === 0 || p[0] === n), hor = p[1] === q[1] && (p[1] === 0 || p[1] === n);
      if ((kind === "torus" || kind === "cylinder") && vert) m.push(x => [n - x[0], x[1]]);
      if ((kind === "klein" || kind === "mobius") && vert) m.push(x => [n - x[0], n - x[1]]);
      if ((kind === "torus" || kind === "klein") && hor) m.push(x => [x[0], n - x[1]]);
      if (kind === "rp2" && (vert || hor)) m.push(x => [n - x[0], n - x[1]]);
      if (kind === "sphere") {
        if (p[1] === 0 && q[1] === 0) m.push(x => [0, x[0]]);
        if (p[0] === 0 && q[0] === 0) m.push(x => [x[1], 0]);
        if (p[0] === n && q[0] === n) m.push(x => [x[1], n]);
        if (p[1] === n && q[1] === n) m.push(x => [n, x[0]]);
      }
      return m;
    };
    const ecanon = (p, q) => {
      const reps = [[p, q], ...sideMaps(p, q).map(f => [f(p), f(q)])];
      let best = null;
      reps.forEach(([a, b]) => { const s = key(a) < key(b) ? `${key(a)}-${key(b)}` : `${key(b)}-${key(a)}`; if (best === null || s < best) best = s; });
      for (const [a, b] of reps) { if (`${key(a)}-${key(b)}` === best) return [best, 1]; if (`${key(b)}-${key(a)}` === best) return [best, -1]; }
    };
    const tris = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = [i, j], b = [i + 1, j], c = [i + 1, j + 1], d = [i, j + 1]; tris.push([a, b, c], [a, c, d]); }
    const V = [...new Set(vc.values())].sort((x, y) => x - y), vi = new Map(V.map((v, i) => [v, i])), E = new Map();
    tris.forEach(t => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(([p, q]) => { const [e] = ecanon(p, q); if (!E.has(e)) E.set(e, E.size); }));
    const D1 = V.map(() => Array(E.size).fill(0));
    [...E.keys()].forEach((e, j) => { const [a, b] = e.split("-").map(Number); D1[vi.get(vc.get(b))][j] += 1; D1[vi.get(vc.get(a))][j] -= 1; });
    const D2 = [...E.keys()].map(() => Array(tris.length).fill(0));
    tris.forEach((t, j) => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(([p, q]) => { const [e, s] = ecanon(p, q); D2[E.get(e)][j] += s; }));
    return { vc, key, V, nE: E.size, tris, D1, D2 };
  };
  L.register("pm-surfaces", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "torus" }, cache = {};
    wire(root, S, {}, () => {});
    const n = 3;
    const arrowOn = (k, x0, y0, x1, y1, dir, heads, color) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ux = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0) * dir, uy = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0) * dir;
      for (let h = 0; h < heads; h++) { const cx = mx + ux * (h * 9 - (heads - 1) * 4.5), cy = my + uy * (h * 9 - (heads - 1) * 4.5);
        k.fillStyle = color; k.beginPath(); k.moveTo(cx + ux * 7, cy + uy * 7); k.lineTo(cx - ux * 5 - uy * 6, cy - uy * 5 + ux * 6); k.lineTo(cx - ux * 5 + uy * 6, cy - uy * 5 - ux * 6); k.closePath(); k.fill(); }
    };
    function draw() {
      const Sf = SURF[S.f], G = cache[S.f] || (cache[S.f] = gluedSquare(S.f, n));
      const { k, W, H } = shape(cv, 0.5, 1.25), narrow = W < 600;
      const side = narrow ? Math.min(W - 60, H * 0.55) : Math.min(H - 70, W * 0.42), ox = narrow ? (W - side) / 2 : 36, oy = 40, st = side / n;
      const X = i => ox + i * st, Y = j => oy + side - j * st;
      G.tris.forEach(t => { k.fillStyle = alpha(C.accent, 0.1); k.beginPath(); k.moveTo(X(t[0][0]), Y(t[0][1])); k.lineTo(X(t[1][0]), Y(t[1][1])); k.lineTo(X(t[2][0]), Y(t[2][1])); k.closePath(); k.fill();
        k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.stroke(); });
      // sides and their gluing arrows
      const sides = { b: [0, 0, n, 0], t: [0, n, n, n], l: [0, 0, 0, n], r: [n, 0, n, n] };
      Object.entries(sides).forEach(([s, [i0, j0, i1, j1]]) => {
        const g = Sf.sides[s], col = g ? (g[0] === "a" ? C.accent : C.data) : C.ink;
        k.strokeStyle = col; k.lineWidth = g ? 3 : 2; k.beginPath(); k.moveTo(X(i0), Y(j0)); k.lineTo(X(i1), Y(j1)); k.stroke();
        if (g) { arrowOn(k, X(i0), Y(j0), X(i1), Y(j1), g[1], g[0] === "a" ? 1 : 2, col);
          const lx = (X(i0) + X(i1)) / 2 + (s === "l" ? -16 : s === "r" ? 12 : 0), ly = (Y(j0) + Y(j1)) / 2 + (s === "b" ? 18 : s === "t" ? -8 : 4);
          label(k, g[0], lx, ly, { size: 13, color: col, align: "center" }); }
      });
      // vertices labelled by their class after gluing
      const names = new Map(G.V.map((v, i) => [v, "PQRSTUVWXYZABCDEFGHIJK"[i]]));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
        const c = G.vc.get(G.key([i, j])); dot(k, X(i), Y(j), 9, C.panel, C.ink, 1.3);
        label(k, names.get(c), X(i), Y(j) + 4, { size: 11, color: C.ink, align: "center" });
      }
      label(k, `${Sf.name}: glue sides with matching letters and arrows`, 8, 18, { size: 12, color: C.ink });
      const nV = G.V.length, nE = G.nE, nF = G.tris.length, q = betti(nV, nE, nF, G.D1, G.D2, false), t2 = betti(nV, nE, nF, G.D1, G.D2, true), chi = nV - nE + nF;
      if (!narrow) {
        const x0 = ox + side + 40, rows = [["V, E, F", `${nV}, ${nE}, ${nF}`], ["χ = V − E + F", chi], ["rank ∂₁, ∂₂ over ℚ", `${q.r1}, ${q.r2}`], ["Betti over ℚ", q.b.join(", ")], ["Betti over ℤ/2", t2.b.join(", ")], ["b₀ − b₁ + b₂", q.b[0] - q.b[1] + q.b[2]]];
        rows.forEach(([a, v], i) => { label(k, a, x0, 70 + i * 26, { size: 12 }); label(k, String(v), W - 12, 70 + i * 26, { size: 13, color: C.ink, align: "right" }); });
        label(k, Sf.H, x0, 70 + rows.length * 26 + 10, { size: 13, color: C.accent });
      }
      const diff = t2.b[1] !== q.b[1];
      out.innerHTML = `The ${Sf.name} from 9 squares cut into 18 triangles: after gluing, V = ${nV}, E = ${nE}, F = ${nF}, so <b>χ = ${chi}</b>. ` +
        `Betti numbers over ℚ: <b>${q.b.join(", ")}</b>; over ℤ/2: <b>${t2.b.join(", ")}</b>. Integer homology: ${Sf.H}. ` +
        (diff ? "The two disagree because of the ℤ/2 in H₁: a loop that is not a boundary, but twice it is. " : "") + `And b₀ − b₁ + b₂ = ${q.b[0] - q.b[1] + q.b[2]} = χ, whatever the coefficients.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- fixed points · Banach's contraction principle as a cobweb ----------
  // Left: y = f(x) and y = x, with the cobweb of iterates from x₀. Right: log₁₀ of the error |xₙ − x*| against n.
  const FIX = {
    cos: { name: "cos x", f: Math.cos, d: x => -Math.sin(x), lo: 0, hi: 1.2, x0: 0.05, k: Math.sin(1), kTxt: "sin 1 ≈ 0.841 on [0, 1]",
      note: "cos maps [0, 1] into itself with |cos'| ≤ sin 1 < 1: a contraction, so the iterates converge to the unique fixed point 0.739085…" },
    newton: { name: "(x + 2/x)/2", f: x => (x + 2 / x) / 2, d: x => (1 - 2 / (x * x)) / 2, lo: 0.9, hi: 2.1, x0: 2, k: 0.5, kTxt: "½ on [1, 2]",
      note: "Newton's method for √2 is a contraction of [1, 2] with constant ½, and near √2 its derivative is 0, so the error is squared at each step: quadratic convergence." },
    half: { name: "x/2 + 1", f: x => x / 2 + 1, d: () => 0.5, lo: -0.5, hi: 3.5, x0: 0, k: 0.5, kTxt: "½ everywhere",
      note: "An affine map with slope ½: the error halves exactly at each step, the textbook contraction." },
    logistic: { name: "3.3x(1 − x)", f: x => 3.3 * x * (1 - x), d: x => 3.3 * (1 - 2 * x), lo: 0, hi: 1, x0: 0.2, k: 3.3, kTxt: "|f'(x*)| = 1.3 > 1",
      note: "Not a contraction: at the fixed point x* = 0.697 the slope is −1.3, so the iterates are pushed away and settle into a 2-cycle. Banach's hypothesis matters." },
  };
  L.register("pm-contraction", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "cos", x0: FIX.cos.x0, n: 0, t: 0 };
    const show = knobs(root, S, 2);
    const reset = () => { S.n = 0; S.t = 0; };
    wire(root, S, { run: reset }, () => { S.x0 = FIX[S.f].x0; show(); reset(); });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    function draw() {
      const F = FIX[S.f], { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.46, narrow: 1.6 });
      const steps = 14, nShow = Math.min(steps, Math.floor(S.n));
      const lo = F.lo, hi = F.hi, B = L.box(lo, hi, lo, hi, a.x + 34, a.y + 22, Math.min(a.w, a.h) - 50, Math.min(a.w, a.h) - 50);
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      k.strokeStyle = alpha(C.muted, 0.7); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(B.X(lo), B.Y(lo)); k.lineTo(B.X(hi), B.Y(hi)); k.stroke(); k.setLineDash([]);
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      k.strokeStyle = C.accent; k.lineWidth = 2.4; k.beginPath();
      for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * i / 200, y = F.f(x); i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y)); } k.stroke();
      // iterates
      const xs = [S.x0]; for (let i = 0; i < 60; i++) xs.push(F.f(xs[i]));
      let xstar = xs[59]; if (S.f === "logistic") xstar = 1 - 1 / 3.3;
      k.strokeStyle = C.data; k.lineWidth = 1.6; k.beginPath(); k.moveTo(B.X(xs[0]), B.Y(lo));
      for (let i = 0; i < nShow; i++) { k.lineTo(B.X(xs[i]), B.Y(xs[i + 1])); k.lineTo(B.X(xs[i + 1]), B.Y(xs[i + 1])); }
      k.stroke(); k.restore();
      dot(k, B.X(xs[0]), B.Y(lo), 5, C.data); dot(k, B.X(xstar), B.Y(xstar), 5, C.ink, C.panel, 1.5);
      label(k, `y = ${F.name}`, B.left + 4, B.top - 6, { size: 12, color: C.accent }); label(k, "y = x", B.X(hi) - 40, B.Y(hi) + 16, { size: 11 });
      label(k, fmt(lo, 1), B.left, B.top + B.height + 14, { size: 10 }); label(k, fmt(hi, 1), B.left + B.width, B.top + B.height + 14, { size: 10, align: "right" });
      // error plot
      const E = L.box(0, steps, -16, 1, b.x + 36, b.y + 22, b.w - 46, b.h - 52);
      k.strokeStyle = alpha(C.line, 0.9); k.strokeRect(E.left, E.top, E.width, E.height);
      [-15, -10, -5, 0].forEach(v => { label(k, `1e${v}`, E.left - 4, E.Y(v) + 4, { size: 10, align: "right" }); k.strokeStyle = alpha(C.line, 0.5); k.beginPath(); k.moveTo(E.left, E.Y(v)); k.lineTo(E.left + E.width, E.Y(v)); k.stroke(); });
      const err = i => Math.max(-16, Math.log10(Math.abs(xs[i] - xstar) + 1e-17));
      k.fillStyle = C.data; for (let i = 0; i <= nShow; i++) { dot(k, E.X(i), E.Y(err(i)), 3.5, C.data); }
      if (F.k < 1) { const e0 = Math.log10(Math.abs(xs[1] - xs[0]) / (1 - F.k)); k.strokeStyle = alpha(C.bad, 0.8); k.setLineDash([5, 4]); k.beginPath(); k.moveTo(E.X(0), E.Y(e0)); k.lineTo(E.X(steps), E.Y(Math.max(-16, e0 + steps * Math.log10(F.k)))); k.stroke(); k.setLineDash([]); }
      label(k, "error |xₙ − x*| (log scale)", b.x + 4, b.y + 14, { size: 12, color: C.ink });
      if (!narrow && F.k < 1) label(k, "dashed: Banach's bound", E.left + 4, E.top + E.height + 26, { size: 11, color: C.bad });
      out.innerHTML = `x₀ = ${fmt(S.x0, 2)}, x${nShow} = <b>${fmt(xs[nShow], 8)}</b>, fixed point x* = ${fmt(xstar, 8)}. Contraction constant: ${F.kTxt}. ${F.note}`;
    }
    return { el: root, tick(dt) { if (S.n < 14 && dt > 0) S.n = L.reduced() ? 14 : S.n + dt / 350; draw(); } };
  });

  // ---------- fixed points · Sperner's lemma finds Brouwer's fixed point ----------
  // The triangle {p ≥ 0, p₁ + p₂ + p₃ = 1} cut into n² small triangles. Each grid point p gets the colour of the first coordinate
  // that f decreases (a Sperner labelling); cells with all three colours are shaded. They cluster at the fixed point of f.
  const SPM = {
    markov: { name: "p ↦ pM (a Markov chain)", f: p => [0.6 * p[0] + 0.2 * p[1] + 0.3 * p[2], 0.3 * p[0] + 0.5 * p[1] + 0.2 * p[2], 0.1 * p[0] + 0.3 * p[1] + 0.5 * p[2]], fix: [0.38, 0.34, 0.28] },
    twist: { name: "a nonlinear map", f: p => { const q = [p[1] * p[1] + 0.2 * p[0], p[2] + 0.3 * p[0] * p[0], 0.1 + p[0] * p[1]], s = q[0] + q[1] + q[2]; return q.map(v => v / s); }, fix: null },
    random: { name: "random Sperner labels", f: null, fix: null },
  };
  L.register("pm-sperner", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "markov", n: 10, seed: 3 };
    const show = knobs(root, S, 0);
    wire(root, S, { relabel: () => { S.seed++; } }, () => {});
    const cols = () => [C.accent, C.data, C.good];
    function draw() {
      const M = SPM[S.f], n = Math.round(S.n), { k, W, H } = shape(cv, 0.5, 1.0), narrow = W < 600;
      const side = Math.min(narrow ? W - 40 : W * 0.56, (H - 50) / 0.87), ox = narrow ? (W - side) / 2 : 24, oy = H - 22;
      const corners = [[ox, oy], [ox + side, oy], [ox + side / 2, oy - side * 0.866]];
      const P = p => [p[0] * corners[0][0] + p[1] * corners[1][0] + p[2] * corners[2][0], p[0] * corners[0][1] + p[1] * corners[1][1] + p[2] * corners[2][1]];
      const r = L.rng(S.seed * 7919 + n), lab = new Map(), key = (i, j) => i * 1000 + j;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const p = [i / n, j / n, (n - i - j) / n];
        let l;
        if (M.f) { const q = M.f(p); l = [0, 1, 2].find(c => q[c] < p[c] - 1e-12); if (l === undefined) l = p.indexOf(Math.max(...p)); }
        else { const ok = [0, 1, 2].filter(c => p[c] > 0); l = ok[Math.floor(r() * ok.length)]; }
        lab.set(key(i, j), l);
      }
      const pt = (i, j) => P([i / n, j / n, (n - i - j) / n]);
      let full = [], fullC = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
        const cells = [[[i, j], [i + 1, j], [i, j + 1]]]; if (i + j + 1 < n) cells.push([[i + 1, j], [i, j + 1], [i + 1, j + 1]]);
        cells.forEach(c => {
          const ls = new Set(c.map(([a, b]) => lab.get(key(a, b)))), q = c.map(([a, b]) => pt(a, b));
          const isFull = ls.size === 3;
          k.fillStyle = isFull ? alpha(C.bad, 0.55) : alpha(C.muted, 0.06); k.beginPath(); k.moveTo(...q[0]); k.lineTo(...q[1]); k.lineTo(...q[2]); k.closePath(); k.fill();
          k.strokeStyle = alpha(C.muted, 0.45); k.lineWidth = 0.8; k.stroke();
          if (isFull) { full.push(q); fullC.push(c.reduce((s, [a, b]) => [s[0] + a / n / 3, s[1] + b / n / 3, s[2] + (n - a - b) / n / 3], [0, 0, 0])); }
        });
      }
      const rad = Math.max(2.2, Math.min(5, side / n / 4));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const [x, y] = pt(i, j); dot(k, x, y, rad, cols()[lab.get(key(i, j))]); }
      ["e₁", "e₂", "e₃"].forEach((t, c) => label(k, t, corners[c][0] + (c === 0 ? -16 : c === 1 ? 6 : -6), corners[c][1] + (c === 2 ? -8 : 4), { size: 12, color: cols()[c] }));
      let fixTxt = "";
      if (M.fix) { const [x, y] = P(M.fix); k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.arc(x, y, 8, 0, 2 * Math.PI); k.stroke();
        fixTxt = ` The ring marks the true fixed point (${M.fix.map(v => fmt(v, 2)).join(", ")}), the chain's stationary distribution.`; }
      else if (M.f) { let p = [1 / 3, 1 / 3, 1 / 3]; for (let t = 0; t < 4000; t++) { const q = M.f(p); p = p.map((v, c) => 0.9 * v + 0.1 * q[c]); } const [x, y] = P(p); k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath(); k.arc(x, y, 8, 0, 2 * Math.PI); k.stroke(); fixTxt = ` The ring marks the fixed point, about (${p.map(v => fmt(v, 2)).join(", ")}).`; }
      if (!narrow) {
        const x0 = ox + side + 30;
        [["colour of point p:", C.ink], ["first i with f(p)ᵢ < pᵢ", C.muted], ["", C.muted], ["fully coloured cells:", C.ink], [String(full.length) + (full.length % 2 ? " (odd)" : " (even?!)"), C.bad]].forEach(([t, c], i) => label(k, t, x0, 40 + i * 20, { size: 12, color: c }));
      }
      out.innerHTML = `${M.name}, n = ${n}: <b>${full.length}</b> fully coloured cell${full.length === 1 ? "" : "s"} (Sperner: always odd). ` +
        (M.f ? `A corner never gets the colours of the opposite side, because f cannot decrease a coordinate that is already 0. Every fully coloured cell has points where each coordinate goes down, so as n grows they shrink onto a point where none does: a fixed point.${fixTxt}` :
          "Any labelling where the points of each side use only that side's two corner colours has an odd number of fully coloured cells. Press relabel.");
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Cohomology · 1-cochains on an annulus: coboundary, closed vs exact, and the pairing with a loop ----------
  // Grid 4 × 4 vertices, the 3 × 3 squares minus the middle one, each square cut by the diagonal (i, j) → (i+1, j+1).
  const ANN = (() => {
    const V = (i, j) => 4 * j + i, E = [], key = {}, T = [];
    const edge = (u, v) => { const k = `${u}-${v}`; if (!(k in key)) { key[k] = E.length; E.push([u, v]); } return key[k]; };
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      if (i === 1 && j === 1) continue;
      const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1);
      // counterclockwise boundaries as [edge, sign]
      T.push({ v: [a, b, c], bd: [[edge(a, b), 1], [edge(b, c), 1], [edge(a, c), -1]] });
      T.push({ v: [a, c, d], bd: [[edge(a, c), 1], [edge(d, c), -1], [edge(a, d), -1]] });
    }
    const hole = [[key[`${V(1, 1)}-${V(2, 1)}`], 1], [key[`${V(2, 1)}-${V(2, 2)}`], 1], [key[`${V(1, 2)}-${V(2, 2)}`], -1], [key[`${V(1, 1)}-${V(1, 2)}`], -1]];
    const cut = [key[`${V(2, 1)}-${V(2, 2)}`], key[`${V(2, 1)}-${V(3, 2)}`], key[`${V(3, 1)}-${V(3, 2)}`]];
    return { V, E, T, hole, cut, pos: v => [v % 4, Math.floor(v / 4)] };
  })();
  L.register("pm-cochain", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: ANN.E.map(() => 0), seed: 3 };
    const rnd = () => { S.seed = (S.seed * 1103515245 + 12345) % 2147483648; return S.seed / 2147483648; };
    const addExact = () => { const g = Array.from({ length: 16 }, () => Math.floor(rnd() * 3) - 1); ANN.E.forEach(([u, v], i) => { S.f[i] += g[v] - g[u]; }); };
    wire(root, S, {
      clear: () => { S.f = ANN.E.map(() => 0); },
      exact: () => { S.f = ANN.E.map(() => 0); addExact(); },
      gen: () => { S.f = ANN.E.map(() => 0); ANN.cut.forEach(i => { S.f[i] = 1; }); },
      add: () => addExact(),
    });
    let G = null;
    cv.style.cursor = "pointer";
    cv.addEventListener("click", e => {
      if (!G) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = -1, bd = 1e9; ANN.E.forEach(([u, v], i) => { const [a, b] = ANN.pos(u), [c, d] = ANN.pos(v), mx = G.X((a + c) / 2), my = G.Y((b + d) / 2), dd = Math.hypot(mx - x, my - y); if (dd < bd) { bd = dd; best = i; } });
      if (bd < 22) S.f[best] = S.f[best] === 1 ? -1 : S.f[best] + 1;
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.12), narrow = W < 600;
      const side = narrow ? Math.min(W - 40, H - 80) : Math.min(H - 50, W * 0.55), ox = narrow ? (W - side) / 2 : 30, oy = 20, u = side / 3;
      G = { X: a => ox + a * u, Y: b => oy + side - b * u };
      const dval = ANN.T.map(t => t.bd.reduce((s, [e, sg]) => s + sg * S.f[e], 0));
      ANN.T.forEach((t, i) => { const P = t.v.map(ANN.pos); k.fillStyle = dval[i] ? alpha(C.bad, 0.25) : alpha(C.accent, 0.07); k.beginPath(); P.forEach(([a, b], j) => j ? k.lineTo(G.X(a), G.Y(b)) : k.moveTo(G.X(a), G.Y(b))); k.closePath(); k.fill();
        if (dval[i]) { const cx = P.reduce((s, p) => s + p[0], 0) / 3, cy = P.reduce((s, p) => s + p[1], 0) / 3; label(k, `δf=${dval[i]}`.replace("-", "−"), G.X(cx), G.Y(cy) + 4, { size: 10, color: C.bad, align: "center" }); } });
      k.setLineDash([5, 4]); k.strokeStyle = alpha(C.data, 0.8); k.lineWidth = 1.5; k.strokeRect(G.X(1) - 6, G.Y(2) - 6, u + 12, u + 12); k.setLineDash([]);
      ANN.E.forEach(([a, b], i) => {
        const [x0, y0] = ANN.pos(a), [x1, y1] = ANN.pos(b), v = S.f[i];
        k.strokeStyle = v ? (v > 0 ? C.accent : C.data) : alpha(C.line, 0.9); k.lineWidth = v ? 3 : 1.2;
        k.beginPath(); k.moveTo(G.X(x0), G.Y(y0)); k.lineTo(G.X(x1), G.Y(y1)); k.stroke();
        if (v) { const mx = (G.X(x0) + G.X(x1)) / 2, my = (G.Y(y0) + G.Y(y1)) / 2; L.arrow(k, mx - (G.X(x1) - G.X(x0)) * 0.08, my - (G.Y(y1) - G.Y(y0)) * 0.08, mx + (G.X(x1) - G.X(x0)) * 0.1, my + (G.Y(y1) - G.Y(y0)) * 0.1, v > 0 ? C.accent : C.data, 2, 8);
          dot(k, mx + 9, my - 9, 8, C.panel, v > 0 ? C.accent : C.data, 1.2); label(k, String(v).replace("-", "−"), mx + 9, my - 5, { size: 10, color: C.ink, align: "center" }); }
      });
      for (let v = 0; v < 16; v++) { const [a, b] = ANN.pos(v); dot(k, G.X(a), G.Y(b), 3.5, C.ink); }
      const closed = dval.every(x => !x), pair = ANN.hole.reduce((s, [e, sg]) => s + sg * S.f[e], 0), nz = S.f.filter(x => x).length;
      const verdict = !closed ? "not closed" : pair ? "closed, not exact" : "closed and exact";
      if (!narrow) {
        const x0 = ox + side + 30;
        [["edges with f ≠ 0", nz], ["triangles with δf ≠ 0", dval.filter(x => x).length], ["f around the hole (dashed)", closed ? pair : "—"], ["verdict", verdict]].forEach(([t, v], i) => {
          label(k, t, x0, 40 + i * 28, { size: 12 }); label(k, String(v), W - 12, 40 + i * 28, { size: 13, color: i === 3 ? C.accent : C.ink, align: "right" }); });
        label(k, "tap an edge: 0 → 1 → −1 → 0", x0, 40 + 4 * 28 + 12, { size: 11 });
        label(k, "(edges point right, up, or up-right)", x0, 40 + 4 * 28 + 30, { size: 11 });
      }
      out.innerHTML = `A 1-cochain f puts a number on each oriented edge; δf puts on each triangle the sum of f around its boundary. ` +
        (!closed ? `Here δf ≠ 0 on the red triangles, so f is <b>not a cocycle</b>.`
          : `δf = 0 everywhere, so f is a <b>cocycle</b>, and its sum around the dashed loop is <b>${pair}</b>. ` + (pair ? `A coboundary δg (f(u → v) = g(v) − g(u)) sums to 0 around every loop, so f is not exact: it represents ${pair} times the generator of H¹ ≅ ℤ, the class that detects the hole.` : `Since the loop around the hole is the only obstruction, f is exact: f = δg for a function g on the vertices.`)) +
        ` Try "add δg": the edge values change but the class does not.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Cohomology · the angle form dθ = (−y dx + x dy)/(x² + y²): closed, not exact on the punctured plane ----------
  const FORMS = {
    dth: { P: (x, y) => -y / (x * x + y * y), Q: (x, y) => x / (x * x + y * y), name: "dθ" },
    df: { P: (x, y) => y, Q: (x, y) => x, name: "d(xy)" },
    mix: { P: (x, y) => -y / (x * x + y * y) + 0.6 * y, Q: (x, y) => x / (x * x + y * y) + 0.6 * x, name: "dθ + 0.6 d(xy)" },
  };
  L.register("pm-windingform", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "dth", cx: 0.6, cy: 0.3, r: 1.4, shape: "circle" };
    knobs(root, S, 2); wire(root, S, {}, () => {});
    let B = null;
    L.drag(cv, { hit: (x, y) => B && Math.hypot(B.X(S.cx) - x, B.Y(S.cy) - y) < 20 ? 1 : null, move: (_, x, y) => { const [a, b] = B.inv(x, y); S.cx = Math.max(-2.4, Math.min(2.4, a)); S.cy = Math.max(-2.4, Math.min(2.4, b)); } });
    const curve = t => { const th = 2 * Math.PI * t, rr = S.shape === "circle" ? S.r : S.r * (1 + 0.35 * Math.cos(3 * th)); return S.shape === "twice" ? [S.cx + S.r * Math.cos(2 * th) * (1 + 0.25 * Math.cos(th)), S.cy + S.r * Math.sin(2 * th) * (1 + 0.25 * Math.cos(th))] : [S.cx + rr * Math.cos(th), S.cy + rr * Math.sin(th)]; };
    function draw() {
      const F = FORMS[S.f], { k, W, H } = shape(cv, 0.5, 1.1), narrow = W < 600;
      const pane = narrow ? { x: 0, y: 0, w: W, h: Math.min(W, H - 10) } : { x: 0, y: 0, w: Math.min(H, W * 0.58), h: H };
      const half = 3, s = (Math.min(pane.w, pane.h) - 20) / (2 * half), cx0 = pane.x + pane.w / 2, cy0 = pane.y + pane.h / 2;
      B = { X: x => cx0 + x * s, Y: y => cy0 - y * s, inv: (px, py) => [(px - cx0) / s, (cy0 - py) / s] };
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.strokeRect(B.X(-half), B.Y(half), 2 * half * s, 2 * half * s);
      // the dual vector field (P, Q), normalised arrows
      for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
        const x = i * 0.55, y = j * 0.55; if (Math.hypot(x, y) < 0.25) continue;
        const P = F.P(x, y), Q = F.Q(x, y), m = Math.hypot(P, Q); if (!m) continue;
        const len = Math.min(0.42, 0.18 + 0.12 * Math.log1p(m)), ux = P / m * len, uy = Q / m * len;
        L.arrow(k, B.X(x - ux / 2), B.Y(y - uy / 2), B.X(x + ux / 2), B.Y(y + uy / 2), alpha(C.muted, 0.75), 1.3, 6);
      }
      // the loop and the integral
      const n = 1200; let tot = 0, wind = 0; const pts = [];
      for (let q = 0; q <= n; q++) pts.push(curve(q / n));
      for (let q = 0; q < n; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1], xm = (x0 + x1) / 2, ym = (y0 + y1) / 2; tot += F.P(xm, ym) * (x1 - x0) + F.Q(xm, ym) * (y1 - y0); const d = Math.atan2(y1, x1) - Math.atan2(y0, x0); wind += Math.atan2(Math.sin(d), Math.cos(d)); }
      wind = Math.round(wind / (2 * Math.PI));
      k.save(); k.beginPath(); k.rect(B.X(-half), B.Y(half), 2 * half * s, 2 * half * s); k.clip();
      k.strokeStyle = C.accent; k.lineWidth = 2.5; k.beginPath(); pts.forEach(([x, y], q) => q ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y))); k.stroke();
      const [ax, ay] = pts[Math.floor(n * 0.1)], [bx, by] = pts[Math.floor(n * 0.1) + 8]; L.arrow(k, B.X(ax), B.Y(ay), B.X(bx), B.Y(by), C.accent, 2.5, 11);
      k.restore();
      dot(k, B.X(0), B.Y(0), 6, C.panel, C.bad, 2.5); label(k, "0 (removed)", B.X(0) + 9, B.Y(0) + 16, { size: 10, color: C.bad });
      dot(k, B.X(S.cx), B.Y(S.cy), 7, C.data, C.panel, 2);
      const per = tot / (2 * Math.PI);
      if (!narrow) {
        const x0 = pane.w + 24;
        [["form ω", F.name], ["closed?", "yes: dω = 0 off 0"], ["winding number of loop", wind], ["∮ ω", fmt(tot, 4)], ["∮ ω / 2π", fmt(per, 4)]].forEach(([t, v], i) => {
          label(k, t, x0, 40 + i * 28, { size: 12 }); label(k, String(v), W - 12, 40 + i * 28, { size: 13, color: C.ink, align: "right" }); });
      }
      out.innerHTML = `The loop winds <b>${wind}</b> time${Math.abs(wind) === 1 ? "" : "s"} around the removed origin, and ∮ ${F.name} = <b>${fmt(tot, 4)}</b>${S.f === "df" ? "" : ` = ${fmt(per, 3)} × 2π`}. ` +
        (S.f === "df" ? `d(xy) is exact, so its integral around every closed loop is 0, whatever the loop does.`
          : `dθ is closed (its "curl" vanishes), so the integral doesn't change as you deform the loop, but it is not exact: a loop around 0 gives 2π ≠ 0. ${S.f === "mix" ? "Adding the exact form 0.6 d(xy) changes the arrows but not a single integral: the same de Rham class. " : ""}Drag the loop's centre across the origin and the integral jumps by 2π, the generator of H¹ of the punctured plane.`);
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- topological data analysis · Vietoris–Rips complexes and persistent homology ----------
  // Point clouds, a Rips filtration (vertices at 0, an edge at its length, a triangle at its longest edge),
  // and the standard column reduction of the boundary matrix over Z/2, which pairs births with deaths.
  const CLOUDS = {
    circle: { name: "a noisy circle", make: r => Array.from({ length: 16 }, (_, i) => { const t = 2 * Math.PI * (i + 0.3 * r()) / 16, q = 1 + 0.08 * L.gauss(r); return [q * Math.cos(t), q * Math.sin(t)]; }) },
    two: { name: "two circles", make: r => Array.from({ length: 20 }, (_, i) => { const c = i < 10 ? -0.78 : 0.78, rad = i < 10 ? 0.62 : 0.5, t = 2 * Math.PI * (i % 10 + 0.3 * r()) / 10; return [c + rad * Math.cos(t), rad * Math.sin(t) + (i < 10 ? 0.2 : -0.2)]; }) },
    blobs: { name: "three clusters", make: r => Array.from({ length: 18 }, (_, i) => { const c = [[-0.8, -0.5], [0.85, -0.35], [0, 0.85]][i % 3]; return [c[0] + 0.16 * L.gauss(r), c[1] + 0.16 * L.gauss(r)]; }) },
    uniform: { name: "uniform noise", make: r => Array.from({ length: 18 }, () => [2.6 * r() - 1.3, 2.6 * r() - 1.3]) },
  };
  // Persistence pairs of the Rips filtration of pts (up to triangles): {h0: [[b, d]], h1: [[b, d]]}, d = Infinity if never killed.
  function rips(pts) {
    const n = pts.length, d = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    const S = [], eid = new Map();
    for (let i = 0; i < n; i++) S.push({ dim: 0, v: 0, f: [i] });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) S.push({ dim: 1, v: d(i, j), f: [i, j] });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let l = j + 1; l < n; l++) S.push({ dim: 2, v: Math.max(d(i, j), d(i, l), d(j, l)), f: [i, j, l] });
    S.sort((a, b) => a.v - b.v || a.dim - b.dim);
    S.forEach((s, o) => { if (s.dim === 1) eid.set(s.f[0] * n + s.f[1], o); s.o = o; });
    const vid = []; S.forEach(s => { if (!s.dim) vid[s.f[0]] = s.o; });
    const bd = s => (s.dim === 1 ? [vid[s.f[0]], vid[s.f[1]]] : s.dim === 2 ? [eid.get(s.f[0] * n + s.f[1]), eid.get(s.f[0] * n + s.f[2]), eid.get(s.f[1] * n + s.f[2])] : []).sort((a, b) => a - b);
    const owner = new Map(), R = [], paired = new Set(), h0 = [], h1 = [];
    for (const s of S) {
      let col = bd(s);
      while (col.length && owner.has(col[col.length - 1])) {
        const other = R[owner.get(col[col.length - 1])], out = []; let a = 0, b = 0;
        while (a < col.length || b < other.length) { // symmetric difference of sorted arrays
          if (b >= other.length || (a < col.length && col[a] < other[b])) out.push(col[a++]);
          else if (a >= col.length || other[b] < col[a]) out.push(other[b++]);
          else { a++; b++; }
        }
        col = out;
      }
      R[s.o] = col;
      if (col.length) { const lo = col[col.length - 1]; owner.set(lo, s.o); paired.add(lo); paired.add(s.o);
        const born = S[lo]; if (s.v > born.v) (born.dim === 0 ? h0 : h1).push([born.v, s.v]); }
    }
    S.forEach(s => { if (!paired.has(s.o) && s.dim < 2) (s.dim ? h1 : h0).push([s.v, Infinity]); });
    const cnt = e => { let V = n, E = 0, T = 0; S.forEach(s => { if (s.v <= e) { if (s.dim === 1) E++; else if (s.dim === 2) T++; } }); return [V, E, T]; };
    return { h0: h0.sort((a, b) => b[1] - a[1]), h1: h1.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])), cnt, d };
  }
  const bettiAt = (bars, e) => bars.filter(([b, dd]) => b <= e && e < dd).length;

  L.register("pm-rips", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { data: "circle", eps: 0.6, seed: 3 };
    let P = CLOUDS[S.data].make(L.rng(S.seed)), key = "", PH = null;
    const show = knobs(root, S, 2);
    wire(root, S, { shuffle: () => { S.seed++; P = CLOUDS[S.data].make(L.rng(S.seed)); } }, () => { P = CLOUDS[S.data].make(L.rng(S.seed)); show(); });
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 18; P.forEach((p, i) => { const dd = Math.hypot(B.X(p[0]) - x, B.Y(p[1]) - y); if (dd < bd) { bd = dd; best = i; } }); return best; },
      move: (i, x, y) => { const [a, b] = B.inv(x, y); P[i] = [Math.max(-1.6, Math.min(1.6, a)), Math.max(-1.6, Math.min(1.6, b))]; },
    });
    function draw() {
      const kk = P.map(p => p[0].toFixed(3) + "," + p[1].toFixed(3)).join(";"); if (kk !== key) { key = kk; PH = rips(P); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.58, wide: 0.5, narrow: 1.75 });
      const half = 1.7, side = Math.min(a.w, a.h) - 16, s = side / (2 * half), cx = a.x + a.w / 2, cy = a.y + a.h / 2;
      B = { X: x => cx + x * s, Y: y => cy - y * s, inv: (px, py) => [(px - cx) / s, (cy - py) / s] };
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(cx - half * s, cy - half * s, side, side);
      const e = S.eps, n = P.length;
      k.save(); k.beginPath(); k.rect(cx - half * s, cy - half * s, side, side); k.clip();
      P.forEach(p => { k.beginPath(); k.arc(B.X(p[0]), B.Y(p[1]), e / 2 * s, 0, 2 * Math.PI); k.fillStyle = alpha(C.data, 0.07); k.fill(); });
      // one path for all triangles, filled once, so overlaps don't darken
      k.fillStyle = alpha(C.accent, 0.25); k.beginPath();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (PH.d(i, j) <= e) for (let l = j + 1; l < n; l++) if (PH.d(i, l) <= e && PH.d(j, l) <= e) {
        const cw = (P[j][0] - P[i][0]) * (P[l][1] - P[i][1]) - (P[j][1] - P[i][1]) * (P[l][0] - P[i][0]) > 0, [u, v] = cw ? [j, l] : [l, j];
        k.moveTo(B.X(P[i][0]), B.Y(P[i][1])); k.lineTo(B.X(P[u][0]), B.Y(P[u][1])); k.lineTo(B.X(P[v][0]), B.Y(P[v][1])); k.closePath(); }
      k.fill("nonzero");
      k.strokeStyle = alpha(C.ink, 0.65); k.lineWidth = 1.4; k.beginPath();
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (PH.d(i, j) <= e) { k.moveTo(B.X(P[i][0]), B.Y(P[i][1])); k.lineTo(B.X(P[j][0]), B.Y(P[j][1])); }
      k.stroke(); k.restore();
      P.forEach(p => dot(k, B.X(p[0]), B.Y(p[1]), 5, C.data, C.panel, 1.5));
      const [V, E, T] = PH.cnt(e), b0 = bettiAt(PH.h0, e), b1 = bettiAt(PH.h1, e);
      const rows = [["scale ε", fmt(e, 2)], ["vertices V", V], ["edges E (length ≤ ε)", E], ["triangles T", T], ["V − E + T", V - E + T], ["β₀ components", b0], ["β₁ holes", b1]];
      const lx = b.x + 8, rx = b.x + Math.min(b.w - 8, 300); let ly = b.y + (narrow ? 16 : 30);
      rows.forEach(([t, v], i) => { label(k, t, lx, ly, { size: 12, color: i >= 5 ? C.accent : C.muted }); label(k, String(v), rx, ly, { size: 14, color: C.ink, align: "right" }); ly += narrow ? 22 : 30; });
      const big = PH.h1.filter(([bb, dd]) => dd - bb > 0.3);
      out.innerHTML = `${CLOUDS[S.data].name}: join two points when they are within ε, and fill a triangle when all three of its edges are present. ` +
        `At ε = ${fmt(e, 2)} the complex has ${b0} component${b0 === 1 ? "" : "s"} and ${b1} hole${b1 === 1 ? "" : "s"}. ` +
        (big.length ? `The long-lived hole${big.length > 1 ? "s live" : " lives"} for ε in ${big.map(([bb, dd]) => `[${fmt(bb, 2)}, ${fmt(dd, 2)})`).join(" and ")}: too small an ε sees only dust, too large fills everything in. ` : `No hole lives long here: whatever loops appear are filled in almost immediately. `) +
        `Drag the points, or slide ε.`;
    }
    return { el: root, tick() { draw(); } };
  });

  L.register("pm-persistence", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { data: "circle", noise: 0.08, eps: 0.6, view: "bars" };
    const show = knobs(root, S, 2);
    let base = null, PH0 = null, keyN = "", PH = null, dir = null;
    const reset = () => { base = CLOUDS[S.data].make(L.rng(3)); PH0 = rips(base); const r = L.rng(11); dir = base.map(() => { const t = 2 * Math.PI * r(); return [Math.cos(t), Math.sin(t)]; }); keyN = ""; };
    reset();
    wire(root, S, {}, () => { reset(); show(); });
    function diagram(k, p, bars0, bars, top, d) {
      const x0 = p.x + 40, y1 = p.y + p.h - 30, sz = Math.min(p.w - 56, p.h - 46), X = v => x0 + Math.min(v, top) / top * sz, Y = v => y1 - Math.min(v, top) / top * sz;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x0, y1 - sz, sz, sz);
      k.strokeStyle = alpha(C.muted, 0.7); k.beginPath(); k.moveTo(X(0), Y(0)); k.lineTo(X(top), Y(top)); k.stroke();
      label(k, "birth", x0 + sz / 2, y1 + 22, { size: 11, align: "center" });
      label(k, "death", x0 - 8, y1 - sz - 6, { size: 11 });
      [0, 1, 2].forEach(t => { if (t <= top) { label(k, String(t), X(t), y1 + 12, { size: 10, align: "center" }); label(k, String(t), x0 - 6, Y(t) + 3, { size: 10, align: "right" }); } });
      // the stability boxes: every finite point of the noisy diagram lies within 2δ (in the max norm) of the clean one, or of the diagonal
      const r = 2 * d;
      k.save(); k.beginPath(); k.rect(x0, y1 - sz, sz, sz); k.clip();
      [[bars0.h0, C.data], [bars0.h1, C.accent]].forEach(([bs, col]) => bs.forEach(([bb, dd]) => { if (dd === Infinity) return;
        if (r > 0) { k.strokeStyle = alpha(col, col === C.data ? 0.25 : 0.5); k.lineWidth = 1; k.strokeRect(X(bb - r), Y(dd + r), X(bb + r) - X(bb - r), Y(dd - r) - Y(dd + r)); }
        dot(k, X(bb), Y(dd), 4.5, C.panel, col, 1.6); }));
      k.restore();
      [[bars.h0, C.data], [bars.h1, C.accent]].forEach(([bs, col]) => bs.forEach(([bb, dd]) => dot(k, X(bb), Y(dd === Infinity ? top : dd), 3.6, col, null, 0)));
      k.setLineDash([4, 4]); k.strokeStyle = alpha(C.ink, 0.5); k.beginPath(); k.moveTo(X(S.eps), Y(S.eps)); k.lineTo(X(S.eps), y1 - sz); k.moveTo(x0, Y(S.eps)); k.lineTo(X(S.eps), Y(S.eps)); k.stroke(); k.setLineDash([]);
    }
    function barcode(k, p, bars, top) {
      const x0 = p.x + 44, x1 = p.x + p.w - 10, X = v => x0 + Math.min(v, top) / top * (x1 - x0);
      const all = [...bars.h0.map(b => [b, C.data, 0]), ...bars.h1.map(b => [b, C.accent, 1])], rows = all.length;
      const yTop = p.y + 22, h = Math.max(3, Math.min(9, (p.h - 50) / (rows + 1)));
      label(k, "H₀", p.x + 6, yTop + 8, { size: 12, color: C.data }); label(k, "H₁", p.x + 6, yTop + bars.h0.length * h + 18, { size: 12, color: C.accent });
      all.forEach(([[bb, dd], col, dim], i) => { const y = yTop + i * h + dim * 10; k.fillStyle = col; k.fillRect(X(bb), y, Math.max(2, X(dd) - X(bb)), h * 0.7); if (dd === Infinity) label(k, "→", X(top) + 2, y + h * 0.7, { size: 10, color: col }); });
      const yb = p.y + p.h - 18; k.strokeStyle = alpha(C.line, 0.9); k.beginPath(); k.moveTo(x0, yb); k.lineTo(x1, yb); k.stroke();
      [0, 0.5, 1, 1.5, 2].forEach(t => { if (t <= top) label(k, String(t), X(t), yb + 13, { size: 10, align: "center" }); });
      k.setLineDash([4, 4]); k.strokeStyle = alpha(C.ink, 0.55); k.beginPath(); k.moveTo(X(S.eps), yTop - 6); k.lineTo(X(S.eps), yb); k.stroke(); k.setLineDash([]);
      label(k, `ε = ${fmt(S.eps, 2)}`, Math.min(X(S.eps) + 4, x1 - 50), yTop - 8, { size: 11, color: C.ink });
    }
    function draw() {
      const kN = `${S.data}:${S.noise}`; if (kN !== keyN) { keyN = kN; PH = rips(base.map((p, i) => [p[0] + S.noise * dir[i][0], p[1] + S.noise * dir[i][1]])); }
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.7 });
      const top = 2.2;
      barcode(k, a, PH, top); diagram(k, b, PH0, PH, top, S.noise);
      const b0 = bettiAt(PH.h0, S.eps), b1 = bettiAt(PH.h1, S.eps), long = PH.h1.length ? PH.h1[0] : null;
      out.innerHTML = `Every bar is a feature: it is born at the ε where it first appears and dies where it is filled in or merges. At ε = ${fmt(S.eps, 2)} the bars crossing the dashed line count β₀ = ${b0} and β₁ = ${b1}. ` +
        (long ? `The longest H₁ bar, [${fmt(long[0], 2)}, ${fmt(long[1], 2)}), is the ${S.data === "two" ? "pair of circles' loops" : S.data === "circle" ? "circle" : "biggest loop the noise makes"}; short bars near the diagonal are noise. ` : "") +
        `Each point was moved by δ = ${fmt(S.noise, 2)}, so every distance moved by at most 2δ, and the stability theorem keeps each filled dot within 2δ (the boxes) of a hollow dot from the unmoved cloud, or of the diagonal.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
