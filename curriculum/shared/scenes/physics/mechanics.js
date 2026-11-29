// Live figures for the mechanics chapters (physics/mechanics/*): kinematics, forces, drag and frames.
// Each registers with learn.js and is used as <figure class="plate" data-scene> in a tour or a playground.
// Every simulation is drawn next to the exact answer it should reach.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, label, dot, knobs, wire, axes, curve, path, reduced } = L;
  const G = 9.81;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pauser = S => e => { S.paused = !S.paused; e.target.textContent = S.paused ? "Play" : "Pause"; };
  function legend(k, items, x, y) {
    let cx = x;
    for (const [text, color, dash] of items) {
      k.strokeStyle = color; k.lineWidth = 2.5; k.setLineDash(dash || []);
      k.beginPath(); k.moveTo(cx, y); k.lineTo(cx + 16, y); k.stroke(); k.setLineDash([]);
      label(k, text, cx + 21, y, { size: 11, base: "middle" });
      k.font = `11px ${C.mono}`; cx += 21 + k.measureText(text).width + 14;
    }
  }
  // An arrow from (x0, y0) to (x1, y1) in pixels.
  function arrow(k, x0, y0, x1, y1, color, lw = 2.2, dash = null) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy); if (n < 2) return;
    const ux = dx / n, uy = dy / n, h = Math.min(9, 0.4 * n);
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.setLineDash(dash || []);
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1 - ux * h * 0.8, y1 - uy * h * 0.8); k.stroke(); k.setLineDash([]);
    k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - ux * h - uy * h * 0.45, y1 - uy * h + ux * h * 0.45); k.lineTo(x1 - ux * h + uy * h * 0.45, y1 - uy * h - ux * h * 0.45); k.closePath(); k.fill();
  }

  // ---------- kinematics: x, v and a are slopes and areas of one another ----------
  const MOTIONS = {
    brake: { T: 6, x: t => { const s = Math.min(t, 5); return 10 * s - s * s; }, v: t => t < 5 ? 10 - 2 * t : 0, a: t => t < 5 ? -2 : 0, xr: [0, 30], vr: [-2, 12], ar: [-3, 1], name: "braking car: v₀ = 10 m/s, a = −2 m/s² until it stops" },
    throw: { T: 3, x: t => 15 * t - 4.9 * t * t, v: t => 15 - 9.8 * t, a: () => -9.8, xr: [-2, 13], vr: [-16, 16], ar: [-12, 2], name: "ball thrown up at 15 m/s" },
    spring: { T: 8.4, x: t => 2 * Math.cos(1.5 * t), v: t => -3 * Math.sin(1.5 * t), a: t => -4.5 * Math.cos(1.5 * t), xr: [-2.5, 2.5], vr: [-3.5, 3.5], ar: [-5, 5], name: "mass on a spring: x = 2 cos 1.5t" },
  };
  L.register("mk-derivs", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { motion: "throw", t: 0, paused: false };
    wire(root, S, { pause: pauser(S) }, () => { S.t = 0; });
    function draw(dt) {
      const M = MOTIONS[S.motion];
      if (!S.paused) S.t = reduced() ? M.T * 0.6 : (S.t + dt / 1000 * M.T / 5) % (M.T + 0.6);
      const t = Math.min(S.t, M.T);
      const { k, W, H } = shape(cv, 0.62, 1.35);
      const rows = [["position x (m)", M.x, M.xr, C.accent], ["velocity v = dx/dt (m/s)", M.v, M.vr, C.data], ["acceleration a = dv/dt (m/s²)", M.a, M.ar, C.good]];
      const h = (H - 8) / 3;
      rows.forEach(([name, f, [lo, hi], col], i) => {
        const B = box(0, M.T, lo, hi, 48, i * h + 16, W - 62, h - 40);
        const ticks = [lo, 0, hi].filter(v => v === 0 ? lo <= 0 && hi >= 0 : Math.abs(v) > 0.25 * (hi - lo));
        axes(k, B, { xs: i === 2 ? [0, M.T / 2, M.T].map(v => +v.toFixed(1)) : [], ys: ticks, fy: v => fmt(v, 0), xl: i === 2 ? "time t (s)" : "", yl: name });
        if (lo < 0 && hi > 0) { k.strokeStyle = alpha(C.line, 0.8); k.setLineDash([2, 4]); k.beginPath(); k.moveTo(B.left, B.Y(0)); k.lineTo(B.left + B.width, B.Y(0)); k.stroke(); k.setLineDash([]); }
        // area under v from 0 to t is the change in x
        if (i === 1) {
          k.save(); k.beginPath(); k.moveTo(B.X(0), B.Y(0));
          for (let s = 0; s <= 80; s++) { const u = t * s / 80; k.lineTo(B.X(u), B.Y(f(u))); }
          k.lineTo(B.X(t), B.Y(0)); k.closePath(); k.fillStyle = alpha(C.data, 0.18); k.fill(); k.restore();
        }
        curve(k, B, f, 0, M.T, alpha(col, 0.9), 2.2, { n: 300 });
        // tangent: its slope is the next row's value
        if (i < 2) {
          const s = rows[i + 1][1](t), w = M.T * 0.12;
          k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
          k.strokeStyle = C.ink; k.lineWidth = 1.4; k.beginPath(); k.moveTo(B.X(t - w), B.Y(f(t) - s * w)); k.lineTo(B.X(t + w), B.Y(f(t) + s * w)); k.stroke(); k.restore();
        }
        k.strokeStyle = alpha(C.muted, 0.5); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(t), B.top); k.lineTo(B.X(t), B.top + B.height); k.stroke(); k.setLineDash([]);
        dot(k, B.X(t), B.Y(f(t)), 4.5, col, C.panel, 1.5);
      });
      const area = M.x(t) - M.x(0);
      out.innerHTML = `${M.name} · t = <b>${fmt(t, 2)}</b> s · x = <b>${fmt(M.x(t), 2)}</b> · slope of x = v = <b>${fmt(M.v(t), 2)}</b> · slope of v = a = <b>${fmt(M.a(t), 2)}</b> · shaded area under v = Δx = <b>${fmt(area, 2)}</b>`;
    }
    return { el: root, tick: draw };
  });

  // ---------- free-body diagram: a block on an incline with friction ----------
  L.register("mk-incline", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { theta: 30, mus: 0.5, muk: 0.4, s: 0, v: 0 };
    const show = knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => {
      if (S.muk > S.mus) { if (el.dataset.k === "muk") S.mus = S.muk; else S.muk = S.mus; show(); }
      S.s = 0; S.v = 0;
    }));
    wire(root, S, { reset: () => { S.s = 0; S.v = 0; } });
    const LEN = 6;
    function accel(thDeg) { const th = thDeg * Math.PI / 180; return Math.tan(th) <= S.mus + 1e-12 ? 0 : G * (Math.sin(th) - S.muk * Math.cos(th)); }
    function draw(dt) {
      const th = S.theta * Math.PI / 180, a = accel(S.theta), slides = a > 0;
      if (slides && !reduced()) { const h = dt / 1000 * 0.5; S.v += a * h; S.s += S.v * h; if (S.s > LEN - 1.2) { S.s = 0; S.v = 0; } }
      const P = panes(cv, { frac: 0.56, wide: 0.46, narrow: 1.2 }), { k } = P;
      // left: the incline, drawn to scale
      const A = P.a, sc = Math.min((A.w - 40) / (LEN * Math.cos(th) + 1), (A.h - 50) / (LEN * Math.sin(th) + 2.2));
      const ox = A.x + 20, oy = A.y + A.h - 26;
      const P0 = [ox, oy], P1 = [ox + LEN * Math.cos(th) * sc, oy], P2 = [ox, oy - LEN * Math.sin(th) * sc];
      k.fillStyle = alpha(C.line, 0.5); k.strokeStyle = C.muted; k.lineWidth = 1.5;
      k.beginPath(); k.moveTo(...P0); k.lineTo(...P1); k.lineTo(...P2); k.closePath(); k.fill(); k.stroke();
      label(k, `θ = ${fmt(S.theta, 0)}°`, P1[0] - 60, P1[1] - 8, { size: 11 });
      // block: distance s down the slope from the top
      const ux = Math.cos(th), uy = Math.sin(th); // down-slope direction in pixels (y down)
      const bw = 0.9 * sc, bh = 0.6 * sc, d = 0.3 + S.s;
      const cx = P2[0] + ux * d * sc, cy = P2[1] + uy * d * sc; // contact point
      const nx = uy, ny = -ux; // outward normal (pixels)
      const mx = cx + nx * bh / 2, my = cy + ny * bh / 2;
      k.save(); k.translate(mx, my); k.rotate(th); k.fillStyle = alpha(C.data, 0.85); k.fillRect(-bw / 2, -bh / 2, bw, bh); k.restore();
      // forces, scaled so mg is 1.6 units
      const f = 1.6 * sc / G, N = G * Math.cos(th), fr = slides ? S.muk * N : G * Math.sin(th);
      arrow(k, mx, my, mx, my + G * f, C.ink); label(k, "mg", mx + 6, my + G * f - 4, { size: 11, color: C.ink });
      arrow(k, mx, my, mx + G * Math.sin(th) * f * ux, my + G * Math.sin(th) * f * uy, alpha(C.muted, 0.9), 1.4, [4, 3]);
      arrow(k, mx, my, mx - G * Math.cos(th) * f * nx, my - G * Math.cos(th) * f * ny, alpha(C.muted, 0.9), 1.4, [4, 3]);
      arrow(k, mx, my, mx + N * f * nx, my + N * f * ny, C.good); label(k, "N", mx + N * f * nx + 5, my + N * f * ny, { size: 11, color: C.good });
      if (fr > 1e-6) { arrow(k, mx, my, mx - fr * f * ux, my - fr * f * uy, C.bad); label(k, slides ? "μₖN" : "static f", mx - fr * f * ux - 6, my - fr * f * uy - 6, { size: 11, color: C.bad, align: "right" }); }
      // right: acceleration against angle
      const B = boxIn(P.b, 0, 60, -1, 8, 40, 22, 12, 36);
      axes(k, B, { xs: [0, 15, 30, 45, 60], ys: [0, 2, 4, 6, 8], xl: "incline angle θ (degrees)", yl: "acceleration down the slope (m/s²)" });
      curve(k, B, x => accel(x), 0, 60, C.accent, 2.4, { n: 600 });
      curve(k, B, x => G * Math.sin(x * Math.PI / 180), 0, 60, alpha(C.muted, 0.8), 1.4, { dash: [4, 4] });
      const thc = Math.atan(S.mus) * 180 / Math.PI;
      k.strokeStyle = alpha(C.bad, 0.6); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(thc), B.top); k.lineTo(B.X(thc), B.top + B.height); k.stroke(); k.setLineDash([]);
      label(k, `tan θ = μₛ`, B.X(thc) + 4, B.top + 40, { size: 10, color: C.bad });
      dot(k, B.X(S.theta), B.Y(a), 5, C.accent, C.panel, 1.5);
      legend(k, [["with friction", C.accent], ["no friction", alpha(C.muted, 0.9), [4, 4]]], B.left + 8, P.b.y + 8);
      out.innerHTML = `along the slope: mg sin θ = <b>${fmt(G * Math.sin(th), 2)}</b> · across: N = mg cos θ = <b>${fmt(N, 2)}</b> (per kg) · ` + (slides
        ? `tan θ = ${fmt(Math.tan(th), 3)} &gt; μₛ: it <b>slides</b> with a = g(sin θ − μₖ cos θ) = <b>${fmt(a, 2)}</b> m/s²`
        : `tan θ = ${fmt(Math.tan(th), 3)} ≤ μₛ = ${fmt(S.mus, 2)}: static friction <b>${fmt(fr, 2)}</b> holds it, a = <b>0</b>`);
    }
    return { el: root, tick: draw };
  });

  // ---------- projectiles with quadratic drag ----------
  const DRAG = { none: { km: 0, name: "vacuum" }, baseball: { km: 0.000903 / 0.145, name: "baseball" }, pingpong: { km: 0.000354 / 0.0027, name: "ping-pong ball" } };
  function fly(v, deg, km, dt = 0.004, keep = false) {
    const th = deg * Math.PI / 180; let x = 0, y = 0, vx = v * Math.cos(th), vy = v * Math.sin(th), t = 0, h = 0;
    const pts = keep ? [[0, 0]] : null;
    const f = (vx, vy) => { const s = Math.hypot(vx, vy); return [-km * s * vx, -G - km * s * vy]; };
    for (let i = 0; i < 20000; i++) {
      const [a1, b1] = f(vx, vy), [a2, b2] = f(vx + dt / 2 * a1, vy + dt / 2 * b1), [a3, b3] = f(vx + dt / 2 * a2, vy + dt / 2 * b2), [a4, b4] = f(vx + dt * a3, vy + dt * b3);
      const nx = x + dt * (vx + dt / 6 * (a1 + a2 + a3)), ny = y + dt * (vy + dt / 6 * (b1 + b2 + b3));
      const nvx = vx + dt / 6 * (a1 + 2 * a2 + 2 * a3 + a4), nvy = vy + dt / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
      if (ny < 0) { const fr = y / (y - ny); return { R: x + fr * (nx - x), T: t + fr * dt, H: h, pts: keep ? (pts.push([x + fr * (nx - x), 0]), pts) : null }; }
      x = nx; y = ny; vx = nvx; vy = nvy; t += dt; h = Math.max(h, y); if (keep) pts.push([x, y]);
    }
    return { R: x, T: t, H: h, pts };
  }
  L.register("mk-projectile", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { angle: 45, v0: 30, drag: "baseball", t: 0 };
    knobs(root, S, 0);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { launch: () => { S.t = 0; } }, () => { S.t = 0; });
    let key, cache;
    function compute() {
      const kk = `${S.angle}|${S.v0}|${S.drag}`; if (kk === key) return cache; key = kk;
      const km = DRAG[S.drag].km, cur = fly(S.v0, S.angle, km, 0.004, true), vac = fly(S.v0, S.angle, 0, 0.004, true);
      const curveR = [], curveV = []; let best = [0, 0];
      for (let d = 5; d <= 85; d += 1) { const R = fly(S.v0, d, km, 0.01).R; curveR.push([d, R]); curveV.push([d, S.v0 * S.v0 * Math.sin(2 * d * Math.PI / 180) / G]); if (R > best[0]) best = [R, d]; }
      cache = { cur, vac, curveR, curveV, best, km }; return cache;
    }
    function draw(dt) {
      const Q = compute();
      S.t = reduced() ? Q.cur.T : S.t + dt / 1000 * 1.2;
      if (S.t > Q.cur.T + 1.5) S.t = 0;
      const P = panes(cv, { frac: 0.6, wide: 0.44, narrow: 1.15 }), { k } = P;
      const vac = Q.vac, Rm = Math.max(vac.R, 10) * 1.05, Hm = Math.max(vac.H, Q.cur.H, 5) * 1.15;
      const sc = Math.min((P.a.w - 54) / Rm, (P.a.h - 56) / Hm);
      const A = box(0, (P.a.w - 54) / sc, 0, (P.a.h - 56) / sc, P.a.x + 44, P.a.y + 20, P.a.w - 54, P.a.h - 56);
      const step = Rm > 120 ? 50 : Rm > 40 ? 20 : 10;
      axes(k, A, { xs: Array.from({ length: Math.floor((P.a.w - 54) / sc / step) + 1 }, (_, i) => i * step), ys: Array.from({ length: Math.floor((P.a.h - 56) / sc / step) + 1 }, (_, i) => i * step), xl: "distance (m)", yl: "height (m)" });
      path(k, A, vac.pts, alpha(C.muted, 0.85), 1.6, [5, 4]);
      if (Q.km > 0) path(k, A, Q.cur.pts, C.accent, 2.4);
      const i = Math.min(Q.cur.pts.length - 1, Math.floor(S.t / 0.004));
      const [bx, by] = Q.cur.pts[i];
      dot(k, A.X(bx), A.Y(by), 5, C.data, C.panel, 1.5);
      legend(k, [["vacuum parabola", alpha(C.muted, 0.9), [5, 4]], ...(Q.km > 0 ? [[`with drag (${DRAG[S.drag].name})`, C.accent]] : [])], A.left + 8, P.a.y + 8);
      // right: range against launch angle
      const Rmax = Math.max(...Q.curveV.map(p => p[1])) * 1.1;
      const B = boxIn(P.b, 0, 90, 0, Rmax, 44, 22, 12, 36);
      axes(k, B, { xs: [0, 15, 30, 45, 60, 75, 90], ys: [0, Rmax / 2.2, Rmax / 1.1].map(v => Math.round(v)), xl: "launch angle (degrees)", yl: "range (m)" });
      path(k, B, Q.curveV, alpha(C.muted, 0.85), 1.6, [5, 4]);
      if (Q.km > 0) { path(k, B, Q.curveR, C.accent, 2.2); dot(k, B.X(Q.best[1]), B.Y(Q.best[0]), 4, C.panel, C.accent, 2); label(k, `best ${Q.best[1]}°`, B.X(Q.best[1]) + 6, B.Y(Q.best[0]) - 8, { size: 10, color: C.accent }); }
      dot(k, B.X(S.angle), B.Y(Q.km > 0 ? Q.cur.R : vac.R), 5, C.data, C.panel, 1.5);
      const vt = Q.km > 0 ? Math.sqrt(G / Q.km) : Infinity;
      out.innerHTML = `${DRAG[S.drag].name} · v₀ = <b>${S.v0}</b> m/s at <b>${S.angle}°</b> · range <b>${fmt(Q.cur.R, 1)}</b> m (vacuum ${fmt(vac.R, 1)}) · peak <b>${fmt(Q.cur.H, 1)}</b> m · flight <b>${fmt(Q.cur.T, 2)}</b> s` + (Q.km > 0 ? ` · terminal speed √(mg/k) = <b>${fmt(vt, 1)}</b> m/s · best angle <b>${Q.best[1]}°</b>` : " · best angle <b>45°</b>");
    }
    return { el: root, tick: draw };
  });

  // ---------- a ball rolled across a turning carousel, seen from the ground and from the carousel ----------
  L.register("mk-frames", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { omega: 1, u: 3, t: 0, paused: false };
    const R = 3;
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.t = 0; }));
    wire(root, S, { reset: () => { S.t = 0; }, pause: pauser(S) });
    function draw(dt) {
      const T = R / S.u;
      if (!S.paused) S.t = reduced() ? T : S.t + dt / 1000 * 0.6;
      if (S.t > T + 1.2) S.t = 0;
      const t = Math.min(S.t, T), w = S.omega;
      const P = panes(cv, { frac: 0.5, wide: 0.5, narrow: 2.0 }), { k } = P;
      const views = [[P.a, "seen from the ground (inertial)", 0], [P.b, "seen by a rider on the carousel", 1]];
      for (const [p, title, rot] of views) {
        const sz = Math.min(p.w, p.h - 30) / 2 - 10, cx = p.x + p.w / 2, cy = p.y + 26 + (p.h - 30) / 2, sc = sz / (R * 1.08);
        label(k, title, p.x + 4, p.y + 4, { base: "top", size: 11 });
        const phi = rot ? 0 : w * t; // carousel angle in this view
        k.fillStyle = alpha(C.line, 0.35); k.strokeStyle = C.muted; k.lineWidth = 1.2;
        k.beginPath(); k.arc(cx, cy, R * sc, 0, 2 * Math.PI); k.fill(); k.stroke();
        for (let j = 0; j < 6; j++) { const a = phi + j * Math.PI / 3; k.strokeStyle = alpha(C.muted, 0.4); k.beginPath(); k.moveTo(cx, cy); k.lineTo(cx + R * sc * Math.cos(a), cy - R * sc * Math.sin(a)); k.stroke(); }
        // the rider sits on the rim where the ball is aimed at t = 0
        dot(k, cx + R * sc * Math.cos(phi), cy - R * sc * Math.sin(phi), 7, C.good, C.panel, 1.5);
        // the ball's path: inertial r = (u s, 0); rotating frame: rotate by −ω s
        const pos = s => rot ? [S.u * s * Math.cos(-w * s), S.u * s * Math.sin(-w * s)] : [S.u * s, 0];
        k.strokeStyle = C.accent; k.lineWidth = 2.2; k.beginPath();
        for (let j = 0; j <= 120; j++) { const [x, y] = pos(t * j / 120); j ? k.lineTo(cx + x * sc, cy - y * sc) : k.moveTo(cx + x * sc, cy - y * sc); }
        k.stroke();
        k.strokeStyle = alpha(C.accent, 0.3); k.setLineDash([4, 4]); k.beginPath();
        for (let j = 0; j <= 120; j++) { const [x, y] = pos(T * j / 120); j ? k.lineTo(cx + x * sc, cy - y * sc) : k.moveTo(cx + x * sc, cy - y * sc); }
        k.stroke(); k.setLineDash([]);
        const [bx, by] = pos(t);
        if (rot && t > 0.02 && t < T) {
          // fictitious accelerations in the rotating frame: Coriolis −2ω×v, centrifugal ω²r
          const h = 1e-4, [x1, y1] = pos(t + h), vx = (x1 - bx) / h, vy = (y1 - by) / h;
          const cor = [2 * w * vy, -2 * w * vx], cen = [w * w * bx, w * w * by], fs = 0.12 * sc;
          arrow(k, cx + bx * sc, cy - by * sc, cx + (bx + cor[0] * fs / sc * 1) * sc, cy - (by + cor[1] * fs / sc) * sc, C.bad, 2);
          arrow(k, cx + bx * sc, cy - by * sc, cx + (bx + cen[0] * fs / sc) * sc, cy - (by + cen[1] * fs / sc) * sc, C.data, 2);
        }
        dot(k, cx + bx * sc, cy - by * sc, 6, C.accent, C.panel, 1.5);
      }
      legend(k, [["Coriolis −2ω×v", C.bad], ["centrifugal ω²r", C.data]], P.b.x + 4, P.b.y + P.b.h - 6);
      const miss = Math.abs(w * T) * R;
      out.innerHTML = `ω = <b>${fmt(w, 2)}</b> rad/s · ball speed <b>${fmt(S.u, 1)}</b> m/s · reaches the rim (radius ${R} m) after <b>${fmt(T, 2)}</b> s, while the carousel turns <b>${fmt(Math.abs(w * T) * 180 / Math.PI, 0)}°</b> · the rider sees it land <b>${fmt(miss, 2)}</b> m of rim away, curving ${w >= 0 ? "right" : "left"} the whole way · Coriolis acceleration 2ωu = <b>${fmt(2 * Math.abs(w) * S.u, 2)}</b> m/s²`;
    }
    return { el: root, tick: draw };
  });
  // ======================= Energy and momentum =======================

  // ---------- work along two paths: the same for a conservative field, different for a swirl ----------
  const FIELDS = {
    cons: { F: (x, y) => [-2 * x, -1 - 2 * y], U: (x, y) => x * x + y * y + y, name: "F = −∇U, U = x² + y² + y" },
    swirl: { F: (x, y) => [-y, x], name: "swirl F = (−y, x), curl 2" },
  };
  L.register("me-paths", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { field: "cons", bend: 0.6, t: 0 };
    knobs(root, S, 2); wire(root, S, {});
    const straight = s => [s, s];
    const bent = s => { const b = S.bend * 2 * s * (1 - s); return [s + b, s - b]; };
    function work(path, upto, n = 400) {
      const F = FIELDS[S.field].F, pts = [[0, 0]]; let W = 0, [px, py] = path(0);
      for (let i = 1; i <= n; i++) { const s = upto * i / n, [x, y] = path(s), [fx, fy] = F((x + px) / 2, (y + py) / 2); W += fx * (x - px) + fy * (y - py); px = x; py = y; pts.push([s, W]); }
      return pts;
    }
    function draw(dt) {
      S.t = reduced() ? 1 : (S.t + dt / 3000) % 1.4;
      const u = Math.min(S.t, 1);
      const P = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.9 }), { k } = P;
      const sz = Math.min(P.a.w - 50, P.a.h - 46);
      const A = box(-0.4, 1.4, -0.4, 1.4, P.a.x + 36, P.a.y + 14, sz, sz);
      axes(k, A, { xs: [0, 1], ys: [0, 1] });
      const F = FIELDS[S.field].F;
      for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) {
        const x = -0.4 + 1.8 * (i + 0.5) / 10, y = -0.4 + 1.8 * (j + 0.5) / 10, [fx, fy] = F(x, y), n = Math.hypot(fx, fy) || 1, l = 0.07 * Math.min(1, n / 2) / n * 1.6;
        arrow(k, A.X(x), A.Y(y), A.X(x + fx * l), A.Y(y + fy * l), alpha(C.muted, 0.55), 1.2);
      }
      const trace = (path, col) => { k.strokeStyle = col; k.lineWidth = 2.6; k.beginPath(); for (let i = 0; i <= 100; i++) { const [x, y] = path(i / 100); i ? k.lineTo(A.X(x), A.Y(y)) : k.moveTo(A.X(x), A.Y(y)); } k.stroke(); };
      trace(straight, C.data); trace(bent, C.accent);
      dot(k, A.X(straight(u)[0]), A.Y(straight(u)[1]), 5, C.data, C.panel, 1.5);
      dot(k, A.X(bent(u)[0]), A.Y(bent(u)[1]), 5, C.accent, C.panel, 1.5);
      label(k, "A", A.X(0) - 14, A.Y(0) + 14, { size: 12, color: C.ink }); label(k, "B", A.X(1) + 8, A.Y(1) - 8, { size: 12, color: C.ink });
      const w1 = work(straight, 1), w2 = work(bent, 1), W1 = w1.at(-1)[1], W2 = w2.at(-1)[1];
      const lo = Math.min(0, ...w1.map(p => p[1]), ...w2.map(p => p[1])) - 0.3, hi = Math.max(0, ...w1.map(p => p[1]), ...w2.map(p => p[1])) + 0.3;
      const B = boxIn(P.b, 0, 1, lo, hi, 44, 24, 12, 36);
      axes(k, B, { xs: [0, 0.5, 1], ys: [Math.ceil(lo), 0, Math.floor(hi)].filter((v, i, a) => a.indexOf(v) === i), xl: "fraction of the path travelled", yl: "work done so far, ∫F·dr" });
      path(k, B, w1.filter(p => p[0] <= u + 1e-9), C.data, 2.4); path(k, B, w2.filter(p => p[0] <= u + 1e-9), C.accent, 2.4);
      path(k, B, w1, alpha(C.data, 0.25), 1.2); path(k, B, w2, alpha(C.accent, 0.25), 1.2);
      legend(k, [["straight", C.data], ["bent", C.accent]], B.left + 8, P.b.y + 8);
      out.innerHTML = `${FIELDS[S.field].name} · work along the straight path <b>${fmt(W1, 3)}</b> · along the bent path <b>${fmt(W2, 3)}</b> · ` + (S.field === "cons"
        ? `both equal −[U(B) − U(A)] = <b>${fmt(-(FIELDS.cons.U(1, 1) - FIELDS.cons.U(0, 0)), 3)}</b>, whatever the bend`
        : `difference <b>${fmt(W2 - W1, 3)}</b> = curl × area enclosed: no potential energy can exist`);
    }
    return { el: root, tick: draw };
  });

  // ---------- motion in a potential: wells trap, barriers reflect ----------
  const POTS = {
    double: { U: x => (x * x - 1) ** 2, x0: -2, x1: 2, Emax: 3, E: 0.6, name: "double well (x² − 1)²" },
    pendulum: { U: x => 1 - Math.cos(x), x0: -4.4, x1: 4.4, Emax: 3, E: 1.6, wrap: Math.PI, name: "pendulum 1 − cos x" },
    morse: { U: x => (1 - Math.exp(-(x - 1))) ** 2 - 1, x0: 0.2, x1: 6, Emax: 0.8, E: -0.4, open: true, name: "molecule (Morse) (1 − e^{−(x−1)})² − 1" },
  };
  function roots(U, E, x0, x1, n = 2000) {
    const r = []; let px = x0, pf = U(x0) - E;
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, f = U(x) - E;
      if (pf === 0 || pf * f < 0) { let a = px, b = x; for (let j = 0; j < 50; j++) { const m = (a + b) / 2; ((U(a) - E) * (U(m) - E) <= 0) ? b = m : a = m; } r.push((a + b) / 2); }
      px = x; pf = f;
    }
    return r;
  }
  L.register("me-landscape", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pot: "double", E: 0.6, x: 0, v: 0, t: 0 };
    const show = knobs(root, S, 2);
    const input = root.querySelector('input[data-k="E"]');
    function start() {
      const Pp = POTS[S.pot], tp = roots(Pp.U, S.E, Pp.x0, Pp.x1);
      if (Pp.wrap && S.E > 2) { S.x = 0; S.v = Math.sqrt(2 * S.E); }
      else if (tp.length) { S.x = tp[0] + 1e-6; S.v = 0; }
      else { S.x = Pp.x0; S.v = Math.sqrt(Math.max(0, 2 * (S.E - Pp.U(Pp.x0)))); }
      S.t = 0;
    }
    function setPot() { const Pp = POTS[S.pot]; input.min = Pp.open ? -0.95 : 0.05; input.max = Pp.Emax; input.step = 0.01; S.E = Pp.E; show(); start(); }
    input.addEventListener("input", start);
    wire(root, S, { reset: start }, setPot); setPot();
    function period(Pp) {
      const tp = roots(Pp.U, S.E, Pp.x0, Pp.x1);
      if (Pp.wrap && S.E > 2) { let T = 0; const n = 4000; for (let i = 0; i < n; i++) { const x = -Math.PI + 2 * Math.PI * (i + 0.5) / n; T += 2 * Math.PI / n / Math.sqrt(2 * (S.E - Pp.U(x))); } return { T, tp: [] }; }
      if (tp.length < 2) return { T: Infinity, tp };
      // the well the ball starts in: between the first two turning points
      const a = tp[0], b = tp[1], c = (a + b) / 2, h = (b - a) / 2, n = 4000; let T = 0;
      for (let i = 0; i < n; i++) { const ph = -Math.PI / 2 + Math.PI * (i + 0.5) / n, x = c + h * Math.sin(ph), d = S.E - Pp.U(x); if (d > 0) T += h * Math.cos(ph) * Math.PI / n / Math.sqrt(2 * d); }
      return { T: 2 * T, tp };
    }
    function draw(dt) {
      const Pp = POTS[S.pot], U = Pp.U, dU = x => (U(x + 1e-5) - U(x - 1e-5)) / 2e-5;
      if (!reduced()) {
        const steps = 40, h = dt / 1000 * 1.0 / steps;
        for (let i = 0; i < steps; i++) { S.v -= dU(S.x) * h / 2; S.x += S.v * h; S.v -= dU(S.x) * h / 2; }
        if (Pp.wrap) S.x = ((S.x + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        if (Pp.open && S.x > Pp.x1) start();
      }
      const P = panes(cv, { frac: 0.55, wide: 0.44, narrow: 1.25 }), { k } = P;
      let ulo = Infinity, uhi = -Infinity; for (let i = 0; i <= 200; i++) { const u = U(Pp.x0 + (Pp.x1 - Pp.x0) * i / 200); ulo = Math.min(ulo, u); uhi = Math.max(uhi, u); }
      const ytop = Math.min(uhi, Pp.Emax * 1.15 + 0.2);
      const A = boxIn(P.a, Pp.x0, Pp.x1, ulo - 0.1, ytop, 40, 22, 12, 36);
      axes(k, A, { xs: [Pp.x0, 0, Pp.x1].map(v => +v.toFixed(1)).filter((v, i, a) => a.indexOf(v) === i), ys: [Math.ceil(ulo), Math.floor(ytop)].filter((v, i, a) => a.indexOf(v) === i), xl: "position x", yl: "energy" });
      // allowed region: U(x) ≤ E
      k.fillStyle = alpha(C.good, 0.12);
      for (let i = 0; i < 300; i++) { const xa = Pp.x0 + (Pp.x1 - Pp.x0) * i / 300, xb = Pp.x0 + (Pp.x1 - Pp.x0) * (i + 1) / 300; if (U((xa + xb) / 2) <= S.E) { const pa = Math.round(A.X(xa)), pb = Math.round(A.X(xb)); k.fillRect(pa, A.top, pb - pa, A.height); } }
      curve(k, A, U, Pp.x0, Pp.x1, C.ink, 2.2, { n: 400 });
      k.strokeStyle = C.accent; k.lineWidth = 1.6; k.setLineDash([6, 4]); k.beginPath(); k.moveTo(A.left, A.Y(S.E)); k.lineTo(A.left + A.width, A.Y(S.E)); k.stroke(); k.setLineDash([]);
      label(k, "E", A.left + A.width - 4, A.Y(S.E) - 6, { align: "right", size: 12, color: C.accent });
      const bx = A.X(S.x), by = A.Y(U(S.x));
      k.strokeStyle = C.data; k.lineWidth = 3; k.beginPath(); k.moveTo(bx, by); k.lineTo(bx, A.Y(S.E)); k.stroke();
      label(k, "½mv²", bx + 6, (by + A.Y(S.E)) / 2, { size: 10, color: C.data, base: "middle" });
      dot(k, bx, by, 6, C.accent, C.panel, 1.5);
      // phase portrait
      const vmax = Math.sqrt(2 * (Pp.Emax - ulo)) * 1.08;
      const B = boxIn(P.b, Pp.x0, Pp.x1, -vmax, vmax, 40, 22, 12, 36);
      axes(k, B, { xs: [Pp.x0, 0, Pp.x1].map(v => +v.toFixed(1)).filter((v, i, a) => a.indexOf(v) === i), ys: [-Math.floor(vmax), 0, Math.floor(vmax)], xl: "position x", yl: "velocity v" });
      const level = (E, col, lw) => { for (const sg of [1, -1]) curve(k, B, x => U(x) <= E ? sg * Math.sqrt(2 * (E - U(x))) : NaN, Pp.x0, Pp.x1, col, lw, { n: 500 }); };
      for (let i = 1; i <= 7; i++) level(ulo + (Pp.Emax - ulo) * i / 7.5, alpha(C.muted, 0.35), 1);
      level(S.E, C.accent, 2.2);
      dot(k, B.X(S.x), B.Y(S.v), 5, C.accent, C.panel, 1.5);
      const { T, tp } = period(Pp);
      const near = Pp.wrap ? "small swings: period 2π" : S.pot === "double" ? "small oscillations at the bottom: period 2π/√8 = 2.221" : "small oscillations: period 2π/√2 = 4.443";
      out.innerHTML = `${Pp.name} · E = <b>${fmt(S.E, 2)}</b> · ` + (Pp.wrap && S.E > 2 ? `above the top (U = 2): it swings all the way round, period <b>${fmt(T, 3)}</b>` : tp.length >= 2 ? `turning points <b>${tp.slice(0, 2).map(v => fmt(v, 3)).join("</b> and <b>")}</b> · period ∮dx/v = <b>${fmt(T, 3)}</b>` : `no turning point on the right: the molecule <b>dissociates</b>`) + ` · ${near}`;
    }
    return { el: root, tick: draw };
  });

  // ---------- collisions on a track: momentum always, kinetic energy only if elastic ----------
  L.register("me-collide", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m1: 1, m2: 3, u1: 4, u2: 0, e: 1, paused: false };
    let x1, x2, v1, v2, hit, ke0, p0;
    function reset() { x1 = 1.5; x2 = 6; v1 = S.u1; v2 = S.u2; hit = false; ke0 = 0.5 * S.m1 * v1 * v1 + 0.5 * S.m2 * v2 * v2; p0 = S.m1 * v1 + S.m2 * v2; }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    const w = m => 0.55 * Math.cbrt(m);
    function draw(dt) {
      if (!S.paused) {
        const h = (reduced() ? 2.5 : dt / 1000) * 0.6;
        x1 += v1 * h; x2 += v2 * h;
        if (!hit && x2 - x1 <= (w(S.m1) + w(S.m2)) / 2 && v1 > v2) {
          const vcm = (S.m1 * v1 + S.m2 * v2) / (S.m1 + S.m2);
          v1 = vcm - S.e * (v1 - vcm); v2 = vcm - S.e * (v2 - vcm); hit = true;
        }
        if (Math.min(x1, x2) < 0.2 || Math.max(x1, x2) > 9.8) { S.hold = (S.hold || 0) + 1; if (S.hold > 50) { S.hold = 0; reset(); } } else S.hold = 0;
      }
      const P = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.05 }), { k } = P;
      const A = boxIn(P.a, 0, 10, 0, 1, 14, 22, 14, Math.max(60, P.a.h * 0.38));
      k.save(); k.beginPath(); k.rect(P.a.x, P.a.y, P.a.w, P.a.h); k.clip();
      k.strokeStyle = C.muted; k.lineWidth = 2; k.beginPath(); k.moveTo(A.left, A.Y(0)); k.lineTo(A.left + A.width, A.Y(0)); k.stroke();
      for (let i = 0; i <= 10; i++) label(k, String(i), A.X(i), A.Y(0) + 15, { align: "center", size: 10 });
      label(k, "position (m)", A.left + A.width, A.Y(0) + 32, { align: "right", size: 11 });
      const cart = (x, m, col, name, v) => {
        const ww = w(m) * A.width / 10, hh = Math.min(ww * 0.8, A.height * 0.5);
        k.fillStyle = col; k.fillRect(A.X(x) - ww / 2, A.Y(0) - hh, ww, hh);
        label(k, `${name} ${fmt(m, 1)} kg`, A.X(x), A.Y(0) - hh - 18, { align: "center", size: 10, color: C.ink });
        label(k, `${fmt(v, 2)} m/s`, A.X(x), A.Y(0) - hh - 6, { align: "center", size: 10 });
      };
      cart(x1, S.m1, alpha(C.data, 0.85), "A", v1); cart(x2, S.m2, alpha(C.accent, 0.85), "B", v2);
      const xc = (S.m1 * x1 + S.m2 * x2) / (S.m1 + S.m2);
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.moveTo(A.X(xc), A.Y(0) + 2); k.lineTo(A.X(xc) - 6, A.Y(0) + 12); k.lineTo(A.X(xc) + 6, A.Y(0) + 12); k.closePath(); k.stroke();
      label(k, "centre of mass", A.X(xc), A.Y(0) + 46, { align: "center", size: 10, color: C.ink });
      k.restore();
      // bars: momentum and kinetic energy of A, B and the total
      const p1 = S.m1 * v1, p2 = S.m2 * v2, k1 = 0.5 * S.m1 * v1 * v1, k2 = 0.5 * S.m2 * v2 * v2;
      const pm = Math.max(Math.abs(p0), 1) * 1.6, km = Math.max(ke0, 0.5) * 1.15;
      const half = { ...P.b, w: P.b.w / 2 - 8 }, half2 = { ...P.b, x: P.b.x + P.b.w / 2 + 8, w: P.b.w / 2 - 8 };
      const B1 = boxIn(half, 0, 3, -pm, pm, 34, 30, 4, 36), B2 = boxIn(half2, 0, 3, 0, km, 34, 30, 4, 36);
      axes(k, B1, { ys: [-Math.round(pm), 0, Math.round(pm)] }); axes(k, B2, { ys: [0, +(km / 1.15).toFixed(1)] });
      label(k, "momentum p", B1.left, P.b.y + 8, { size: 11, base: "top" }); label(k, "kinetic energy", B2.left, P.b.y + 8, { size: 11, base: "top" });
      const bar = (B, i, v, col) => { const y0 = B.Y(Math.max(0, Math.min(v, B === B1 ? pm : km))), y1 = B.Y(Math.min(0, v)); k.fillStyle = col; k.fillRect(B.X(i + 0.15), Math.min(y0, B.Y(0)), B.X(i + 0.85) - B.X(i + 0.15), Math.abs(B.Y(v) - B.Y(0))); };
      [[p1, alpha(C.data, 0.85)], [p2, alpha(C.accent, 0.85)], [p1 + p2, C.ink]].forEach(([v, c], i) => bar(B1, i, v, c));
      [[k1, alpha(C.data, 0.85)], [k2, alpha(C.accent, 0.85)], [k1 + k2, C.ink]].forEach(([v, c], i) => bar(B2, i, v, c));
      k.strokeStyle = alpha(C.ink, 0.6); k.setLineDash([4, 3]); k.lineWidth = 1.2;
      k.beginPath(); k.moveTo(B1.X(2), B1.Y(p0)); k.lineTo(B1.X(3), B1.Y(p0)); k.stroke();
      k.beginPath(); k.moveTo(B2.X(2), B2.Y(ke0)); k.lineTo(B2.X(3), B2.Y(ke0)); k.stroke(); k.setLineDash([]);
      ["A", "B", "total"].forEach((t, i) => { label(k, t, B1.X(i + 0.5), B1.top + B1.height + 15, { align: "center", size: 10 }); label(k, t, B2.X(i + 0.5), B2.top + B2.height + 15, { align: "center", size: 10 }); });
      const vcm = p0 / (S.m1 + S.m2), kcm = 0.5 * (S.m1 + S.m2) * vcm * vcm;
      out.innerHTML = `e = <b>${fmt(S.e, 2)}</b> · total momentum <b>${fmt(p1 + p2, 3)}</b> (before ${fmt(p0, 3)}) · kinetic energy <b>${fmt(k1 + k2, 3)}</b> (before ${fmt(ke0, 3)})` + (hit ? ` · lost in the collision <b>${fmt(ke0 - k1 - k2, 3)}</b> = (1 − e²) × ${fmt(ke0 - kcm, 3)}` : "") + ` · centre of mass moves at <b>${fmt(vcm, 3)}</b> m/s throughout; ½Mv²_cm = ${fmt(kcm, 3)} can never be lost`;
    }
    return { el: root, tick: draw };
  });
})();
