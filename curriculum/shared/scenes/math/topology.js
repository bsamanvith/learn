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
})();
