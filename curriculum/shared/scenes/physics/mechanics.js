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
  // ======================= Central forces and orbits =======================

  // Leapfrog for one body in a central field, acceleration a(r) = −r̂ F(r).
  function kepStep(st, h, acc) { let [x, y, vx, vy] = st; let [ax, ay] = acc(x, y); vx += h / 2 * ax; vy += h / 2 * ay; x += h * vx; y += h * vy; [ax, ay] = acc(x, y); vx += h / 2 * ax; vy += h / 2 * ay; return [x, y, vx, vy]; }
  const inv2 = (x, y) => { const r3 = Math.hypot(x, y) ** 3; return [-x / r3, -y / r3]; };
  // A square data box centred in a panel.
  function sqBox(P, x0, x1, y0, y1, pad = 30) { const side = Math.min(P.w - 2 * pad, P.h - 2 * pad); return box(x0, x1, y0, y1, P.x + (P.w - side) / 2, P.y + (P.h - side) / 2, side, side); }

  // ---------- equal areas in equal times ----------
  L.register("orb-areas", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ecc: 0.6, paused: false };
    const N = 1200, NS = 12;
    let pts, idx, acc;
    function reset() {
      const e = S.ecc, h = 2 * Math.PI / N; let st = [1 - e, 0, 0, Math.sqrt((1 + e) / (1 - e))]; pts = [st];
      for (let i = 0; i < N; i++) { st = kepStep(st, h, inv2); pts.push(st); }
      idx = 0; acc = 0;
    }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    const area = (a, b) => { let A = 0; for (let i = a; i < b; i++) A += 0.5 * Math.abs(pts[i][0] * pts[i + 1][1] - pts[i][1] * pts[i + 1][0]); return A; };
    function draw(dt) {
      if (!S.paused && !reduced()) { acc += clamp(dt, 0, 50) / 1000 * N / 6; const n = Math.floor(acc); acc -= n; idx = (idx + n) % N; }
      const { k, W, H } = shape(cv, 0.5, 0.95), e = S.ecc;
      const span = 1 + e + 0.15, bw = 2 * span, bh = 2 * Math.sqrt(1 - e * e) + 0.4;
      const sc = Math.min((W - 40) / bw, (H - 40) / bh);
      const X = x => W / 2 + (x + e) * sc, Y = y => H / 2 - y * sc;
      const cur = Math.floor(idx / (N / NS));
      for (let j = 0; j < NS; j++) {
        const a = j * N / NS, b = (j + 1) * N / NS;
        k.fillStyle = j === cur ? alpha(C.accent, 0.35) : alpha(j % 2 ? C.data : C.class1 || C.data, j % 2 ? 0.16 : 0.08);
        k.beginPath(); k.moveTo(X(0), Y(0)); for (let i = a; i <= b; i++) k.lineTo(X(pts[i][0]), Y(pts[i][1])); k.closePath(); k.fill();
      }
      k.strokeStyle = alpha(C.ink, 0.6); k.lineWidth = 1.4; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(X(p[0]), Y(p[1])) : k.moveTo(X(p[0]), Y(p[1]))); k.stroke();
      dot(k, X(0), Y(0), 7, C.ink);
      const p = pts[idx]; dot(k, X(p[0]), Y(p[1]), 6, C.accent, C.panel, 1.5);
      const v = Math.hypot(p[2], p[3]);
      arrow(k, X(p[0]), Y(p[1]), X(p[0] + 0.18 * p[2]), Y(p[1] + 0.18 * p[3]), C.accent, 1.8);
      const A0 = area(0, N / NS), A5 = area(5 * N / NS, 6 * N / NS);
      out.innerHTML = `eccentricity <b>${fmt(e, 2)}</b> · each wedge is one twelfth of the period · area of the wedge at perihelion <b>${fmt(A0, 4)}</b>, at aphelion <b>${fmt(A5, 4)}</b>, πab/12 = ${fmt(Math.PI * Math.sqrt(1 - e * e) / 12, 4)} · speed now <b>${fmt(v, 2)}</b> (from ${fmt(Math.sqrt((1 - e) / (1 + e)), 2)} at aphelion to ${fmt(Math.sqrt((1 + e) / (1 - e)), 2)} at perihelion) · r × v = <b>${fmt(p[0] * p[3] - p[1] * p[2], 4)}</b>, the same everywhere`;
    }
    return { el: root, tick: draw };
  });

  // ---------- the effective potential ----------
  const LAWS = {
    kepler: { name: "F = −1/r² (Kepler)", n: -2, U: r => -1 / r, F: r => 1 / (r * r), E0: -0.3, rmax: 6 },
    steep: { name: "F = −1/r^2.3", n: -2.3, U: r => -Math.pow(r, -1.3) / 1.3, F: r => Math.pow(r, -2.3), E0: -0.35, rmax: 6 },
    spring: { name: "F = −r (Hooke)", n: 1, U: r => r * r / 2, F: r => r, E0: 1.4, rmax: 3 },
  };
  L.register("orb-effpot", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { law: "kepler", Lm: 1, E: -0.3, paused: false };
    let st, trail, acc = 0, rmin, rmax, Umin, Eused;
    const Ueff = r => LAWS[S.law].U(r) + S.Lm * S.Lm / (2 * r * r);
    function turning() {
      const law = LAWS[S.law];
      const rc = S.Lm ** (2 / (law.n + 3));
      Umin = Ueff(rc);
      Eused = Math.max(S.E, Umin);
      if (Eused - Umin < 1e-12) { rmin = rmax = rc; return; }
      function root(a, b) {
        const rising = a >= rc;
        for (let i = 0; i < 60; i++) {
          const mid = (a + b) / 2;
          if ((Ueff(mid) < Eused) === rising) a = mid;
          else b = mid;
        }
        return (a + b) / 2;
      }
      rmin = root(0, rc);
      rmax = Infinity;
      if (S.law === "spring" || Eused < 0) {
        let outer = 2 * rc;
        while (Ueff(outer) < Eused) outer *= 2;
        rmax = root(rc, outer);
      }
    }
    function reset() { turning(); st = [rmin, 0, 0, S.Lm / rmin]; trail = [[st[0], st[1]]]; acc = 0; }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }, key => {
      if (key === "law") { S.E = LAWS[S.law].E0; const el = root.querySelector('input[data-k="E"]'); if (el) { el.value = S.E; el.dispatchEvent(new Event("input")); } }
      reset();
    }); reset();
    function draw(dt) {
      const g = LAWS[S.law], h = 0.002;
      const accf = (x, y) => { const r = Math.hypot(x, y), f = g.F(r) / r; return [-f * x, -f * y]; };
      if (!S.paused) { acc += clamp(dt, 0, 50) / 1000 * 2.5; let n = Math.floor(acc / h); acc -= n * h; if (reduced() && trail.length < 2) n = 20000;
        for (let i = 0; i < n; i++) { st = kepStep(st, h, accf); if (i % 10 === 0) { trail.push([st[0], st[1]]); if (trail.length > 3000) trail.shift(); } }
        if (!Number.isFinite(rmax) && Math.hypot(st[0], st[1]) > g.rmax * 1.3) reset(); }
      const P = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.6 }), { k } = P;
      // left: U_eff(r)
      const lo = Math.min(Umin - 0.15 * Math.abs(Umin) - 0.1, Eused - 0.2), hi = Math.max(Eused + 0.4, Umin + 1);
      const B = boxIn(P.a, 0, g.rmax, lo, hi, 44, 30, 12, 36);
      axes(k, B, { xs: [0, g.rmax / 2, g.rmax].map(v => +v.toFixed(1)), ys: [lo, 0, hi].filter((v, i, a) => i === 1 ? v > lo && v < hi : true).map(v => +v.toFixed(2)), xl: "r", yl: "energy" });
      curve(k, B, g.U, 0.05, g.rmax, alpha(C.muted, 0.8), 1.4, { dash: [4, 3] });
      curve(k, B, r => S.Lm * S.Lm / (2 * r * r), 0.05, g.rmax, alpha(C.data, 0.5), 1.2, { dash: [2, 3] });
      curve(k, B, Ueff, 0.05, g.rmax, C.data, 2.4);
      k.strokeStyle = C.accent; k.lineWidth = 1.6; k.beginPath(); k.moveTo(B.X(rmin), B.Y(Eused)); k.lineTo(B.X(Math.min(rmax, g.rmax)), B.Y(Eused)); k.stroke();
      const r = Math.hypot(st[0], st[1]); dot(k, B.X(Math.min(r, g.rmax)), B.Y(Ueff(r)), 6, C.accent, C.panel, 1.5);
      legend(k, [["U_eff", C.data], ["U", alpha(C.muted, 0.8), [4, 3]], ["L²/2r²", alpha(C.data, 0.5), [2, 3]]], B.left + 4, P.a.y + 10);
      // right: the orbit
      const extent = Number.isFinite(rmax) ? 1.12 * rmax : g.rmax * 1.3;
      const A = sqBox(P.b, -extent, extent, -extent, extent, 16);
      k.save(); k.beginPath(); k.rect(A.left, A.top, A.width, A.height); k.clip();
      if (isFinite(rmax)) { k.strokeStyle = alpha(C.line, 0.9); k.setLineDash([3, 4]); k.lineWidth = 1; [rmin, rmax].forEach(rr => { k.beginPath(); k.arc(A.X(0), A.Y(0), rr * (A.X(1) - A.X(0)), 0, 2 * Math.PI); k.stroke(); }); k.setLineDash([]); }
      path(k, A, trail, alpha(C.accent, 0.8), 1.4);
      k.restore();
      dot(k, A.X(0), A.Y(0), 5, C.ink); dot(k, A.X(st[0]), A.Y(st[1]), 5.5, C.accent, C.panel, 1.5);
      const kind = !isFinite(rmax) ? "unbound: one turning point, the body escapes" : rmin === rmax ? "circular: E sits at the bottom of U_eff" : `bound between r = ${fmt(rmin, 2)} and ${fmt(rmax, 2)}`;
      const closed = S.law === "steep" && isFinite(rmax) ? " · the orbit does not close: the radial and angular periods differ, so the ellipse precesses" : S.law !== "steep" && isFinite(rmax) ? " · the orbit closes: Kepler and Hooke are the only power laws where every bound orbit does (Bertrand)" : "";
      out.innerHTML = `${g.name} · L = <b>${fmt(S.Lm, 2)}</b>, E = <b>${fmt(Eused, 3)}</b>${Eused > S.E + 1e-9 ? " (raised to the minimum of U_eff)" : ""} · ${kind}${closed}`;
    }
    return { el: root, tick: draw };
  });

  // ---------- two bodies about their centre of mass ----------
  L.register("orb-twobody", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { q: 0.3, paused: false };
    let st, t, acc = 0, tr1, tr2;
    function reset() { const e = 0.5; st = [1 - e, 0, 0, Math.sqrt((1 + e) / (1 - e))]; t = 0; tr1 = []; tr2 = []; }
    knobs(root, S, 2);
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", reset));
    wire(root, S, { reset, pause: pauser(S) }); reset();
    function draw(dt) {
      const h = 0.003, m1 = 1, m2 = S.q, M = m1 + m2;
      if (!S.paused) { acc += clamp(dt, 0, 50) / 1000 * 2; let n = Math.floor(acc / h); acc -= n * h;
        for (let i = 0; i < n; i++) { st = kepStep(st, h, inv2); t += h; if (i % 4 === 0) { tr1.push([-m2 / M * st[0], -m2 / M * st[1]]); tr2.push([m1 / M * st[0], m1 / M * st[1]]); if (tr1.length > 900) { tr1.shift(); tr2.shift(); } } } }
      const { k, W, H } = shape(cv, 0.5, 0.9);
      const A = sqBox({ x: 0, y: 0, w: W, h: H }, -1.75, 1.15, -1.45, 1.45, 18);
      const rel = []; for (let i = 0; i <= 200; i++) { const th = 2 * Math.PI * i / 200, e = 0.5, rr = 0.75 / (1 + e * Math.cos(th)); rel.push([rr * Math.cos(th), rr * Math.sin(th)]); }
      path(k, A, rel.map(([x, y]) => [m1 / M * x, m1 / M * y]), alpha(C.data, 0.35), 1.2, [4, 4]);
      path(k, A, rel.map(([x, y]) => [-m2 / M * x, -m2 / M * y]), alpha(C.ink, 0.3), 1.2, [4, 4]);
      path(k, A, tr2, alpha(C.data, 0.9), 1.6); path(k, A, tr1, alpha(C.ink, 0.7), 1.6);
      const p1 = [-m2 / M * st[0], -m2 / M * st[1]], p2 = [m1 / M * st[0], m1 / M * st[1]];
      k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(p1[0]), A.Y(p1[1])); k.lineTo(A.X(p2[0]), A.Y(p2[1])); k.stroke();
      dot(k, A.X(p1[0]), A.Y(p1[1]), 9, C.ink, C.panel, 1.5); dot(k, A.X(p2[0]), A.Y(p2[1]), 3 + 6 * Math.sqrt(m2), C.data, C.panel, 1.5);
      k.strokeStyle = C.accent; k.lineWidth = 2; const cx = A.X(0), cy = A.Y(0); k.beginPath(); k.moveTo(cx - 6, cy); k.lineTo(cx + 6, cy); k.moveTo(cx, cy - 6); k.lineTo(cx, cy + 6); k.stroke();
      label(k, "centre of mass", cx + 8, cy - 8, { size: 11, color: C.accent });
      const mu = m1 * m2 / M;
      out.innerHTML = `mass ratio m₂/m₁ = <b>${fmt(m2, 2)}</b> · both bodies trace ellipses of the same shape about the fixed centre of mass, scaled by m₂/M = <b>${fmt(m2 / M, 3)}</b> and m₁/M = <b>${fmt(m1 / M, 3)}</b> · their separation obeys the one-body equation with reduced mass μ = m₁m₂/M = <b>${fmt(mu, 3)}</b> and G M in place of G m₁`;
    }
    return { el: root, tick: draw };
  });

  // ---------- three bodies: a periodic orbit, and chaos ----------
  const NB = {
    eight: { name: "figure eight (Chenciner–Montgomery)", m: [1, 1, 1], x: [[0.97000436, -0.24308753], [-0.97000436, 0.24308753], [0, 0]],
      v: [[0.466203685, 0.43236573], [0.466203685, 0.43236573], [-0.93240737, -0.86473146]], box: 1.4, nudge: 1e-3 },
    pyth: { name: "Pythagorean: masses 3, 4, 5 from rest", m: [3, 4, 5], x: [[1, 3], [-2, -1], [1, -1]], v: [[0, 0], [0, 0], [0, 0]], box: 4.5, nudge: 1e-6 },
    lagrange: { name: "Lagrange triangle, slightly disturbed", m: [1, 1, 1], x: [[1, 0], [-0.5, 0.8660254], [-0.5, -0.8660254]],
      v: [[0, 0.7598357], [-0.6580370, -0.3799178], [0.6580370, -0.3799178]], box: 1.8, nudge: 1e-3 },
  };
  function nbScene(root, opts) {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = Object.assign({ cfg: "eight", shadow: 1, paused: false }, opts.init);
    let A, B, t, trA, trB, acc = 0, sepMax;
    const COL = ["accent", "data", "ink"];
    const load = nudge => { const c = NB[S.cfg]; const s = []; c.x.forEach(p => s.push(...p)); c.v.forEach(p => s.push(...p)); s[0] += nudge; return s; };
    function reset() { A = load(0); B = load(NB[S.cfg].nudge); t = 0; trA = [[], [], []]; trB = [[], [], []]; acc = 0; sepMax = 0; }
    function f(s, m) {
      const d = new Array(12).fill(0); for (let i = 0; i < 6; i++) d[i] = s[6 + i];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) { const dx = s[2 * j] - s[2 * i], dy = s[2 * j + 1] - s[2 * i + 1], r3 = Math.pow(dx * dx + dy * dy + 1e-8, 1.5); d[6 + 2 * i] += m[j] * dx / r3; d[7 + 2 * i] += m[j] * dy / r3; }
      return d;
    }
    function rk(s, h, m) { const k1 = f(s, m), k2 = f(s.map((v, i) => v + h / 2 * k1[i]), m), k3 = f(s.map((v, i) => v + h / 2 * k2[i]), m), k4 = f(s.map((v, i) => v + h * k3[i]), m); return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
    const dmin = s => Math.min(Math.hypot(s[0] - s[2], s[1] - s[3]), Math.hypot(s[0] - s[4], s[1] - s[5]), Math.hypot(s[2] - s[4], s[3] - s[5]));
    knobs(root, S, 0);
    wire(root, S, { reset, pause: pauser(S) }, reset); reset();
    function advance(T) {
      const m = NB[S.cfg].m; let done = 0;
      while (done < T) { const h = Math.min(0.004, 0.004 * Math.pow(Math.min(dmin(A), dmin(B)), 1.5), T - done); A = rk(A, h, m); B = rk(B, h, m); done += h; t += h; }
      for (let i = 0; i < 3; i++) { trA[i].push([A[2 * i], A[2 * i + 1]]); trB[i].push([B[2 * i], B[2 * i + 1]]); if (trA[i].length > 700) { trA[i].shift(); trB[i].shift(); } }
      let s = 0; for (let i = 0; i < 6; i++) s = Math.max(s, Math.abs(A[i] - B[i])); sepMax = s;
    }
    function draw(dt) {
      if (!S.paused && t < 80) { acc += clamp(dt, 0, 50) / 1000 * 1.2; while (acc > 0.02) { acc -= 0.02; advance(0.02); } }
      const { k, W, H } = shape(cv, 0.6, 1.0), b = NB[S.cfg].box;
      const Ab = sqBox({ x: 0, y: 0, w: W, h: H }, -b, b, -b, b, 14);
      k.save(); k.beginPath(); k.rect(0, 0, W, H); k.clip();
      for (let i = 0; i < 3; i++) {
        if (S.shadow) path(k, Ab, trB[i], alpha(C[COL[i]], 0.3), 1.2, [3, 3]);
        path(k, Ab, trA[i], alpha(C[COL[i]], 0.85), 1.6);
      }
      for (let i = 0; i < 3; i++) { const mm = NB[S.cfg].m[i]; if (S.shadow) dot(k, Ab.X(B[2 * i]), Ab.Y(B[2 * i + 1]), 3 + 1.6 * Math.sqrt(mm), alpha(C[COL[i]], 0.35)); dot(k, Ab.X(A[2 * i]), Ab.Y(A[2 * i + 1]), 3 + 1.6 * Math.sqrt(mm), C[COL[i]], C.panel, 1.5); }
      k.restore();
      label(k, NB[S.cfg].name, 10, 14, { size: 11, color: C.ink });
      const nud = NB[S.cfg].nudge;
      out.innerHTML = `t = <b>${fmt(t, 1)}</b> · ${S.shadow ? `the faint copy started with one body moved by ${nud.toExponential(0)}; the copies now differ by <b>${sepMax < 1e-3 ? sepMax.toExponential(1) : fmt(sepMax, 3)}</b>` : "shadow copy hidden"}` +
        (S.cfg === "eight" ? " · a stable periodic orbit: the nudge stays small, and all three bodies chase each other round one curve" : S.cfg === "pyth" ? " · close encounters amplify the nudge until the two copies tell different stories; eventually one body is flung out" : " · the equilateral solution is unstable for equal masses: the small disturbance grows and the triangle breaks up");
    }
    return { el: root, tick: draw };
  }
  L.register("orb-threebody", root => nbScene(root, { init: { cfg: "eight" } }));
  L.register("orb-lab", root => nbScene(root, { init: { cfg: "pyth" } }));

  // The components of a fixed angular momentum in the rotating principal-axis frame.
  function racket(root) {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { axis: "middle", tilt: 0.03, t: 0 };
    const moments = [1, 2, 3], axisIndex = { least: 0, middle: 1, greatest: 2 };
    const dt = 0.02, duration = 24;
    let samples, points;
    function derivative(w) {
      const [a, b, c] = w;
      return [-b * c, a * c, -a * b / 3];
    }
    function displaced(w, k, dt) { return w.map((v, i) => v + dt * k[i]); }
    function reset() {
      let w = [S.tilt, S.tilt, S.tilt];
      w[axisIndex[S.axis]] = 1;
      samples = [w];
      for (let i = 0; i < Math.round(duration / dt); i++) {
        const k1 = derivative(w), k2 = derivative(displaced(w, k1, dt / 2));
        const k3 = derivative(displaced(w, k2, dt / 2)), k4 = derivative(displaced(w, k3, dt));
        w = w.map((v, j) => v + dt * (k1[j] + 2*k2[j] + 2*k3[j] + k4[j]) / 6);
        samples.push(w);
      }
      const j = axisIndex[S.axis];
      points = [];
      for (let i = 0; i < samples.length; i += 4) {
        const momentum = samples[i].map((v, n) => v * moments[n]);
        points.push([i * dt, momentum[j] / Math.hypot(...momentum)]);
      }
    }
    knobs(root, S, 2);
    wire(root, S, {}, reset);
    root.querySelector('input[data-k="tilt"]').addEventListener("input", reset);
    reset();
    function draw() {
      const j = axisIndex[S.axis], w = samples[Math.round(S.t / dt)];
      const l = w.map((v, i) => moments[i] * v);
      const norm = Math.hypot(...l);
      // Project the selected principal axis into a meridian containing the fixed L.
      // This view discards the azimuth about L and keeps the true inclination.
      const cosine = Math.max(-1, Math.min(1, l[j] / norm));
      const sine = Math.sqrt(1 - cosine * cosine);
      const P = panes(cv, { frac: 0.38, wide: 0.44, narrow: 1.12 }), { k } = P;
      const cx = P.a.x + P.a.w/2, cy = P.a.y + P.a.h/2;
      const radius = 0.31 * Math.min(P.a.w, P.a.h);
      arrow(k,cx,cy+radius,cx,cy-radius-12,C.ink,1.5,[3,3]);
      label(k,"fixed L",cx+8,cy-radius-9,{size:12});
      const dx = radius*sine, dy = -radius*cosine;
      k.strokeStyle=C.muted; k.lineWidth=5; k.beginPath();
      k.moveTo(cx-dx,cy-dy); k.lineTo(cx+dx,cy+dy); k.stroke();
      dot(k,cx+dx,cy+dy,7,C.accent);
      dot(k,cx-dx,cy-dy,6,C.data);
      label(k,"marked body axis",P.a.x+8,P.a.y+P.a.h-14,{size:12});
      const B = boxIn(P.b, 0,duration,-1.15,1.45,46,24,16,38);
      axes(k,B,{xs:[0,6,12,18,24],ys:[-1,0,1],xl:"time",yl:"cos(inclination)"});
      path(k,B,points,C.data,2);
      dot(k,B.X(S.t),B.Y(cosine),5,C.accent);
      out.textContent = "Time " + fmt(S.t,2) + " · marked " + S.axis + " axis · angle to fixed angular momentum " + fmt(Math.acos(cosine)*180/Math.PI,1) + "°";
    }
    return { el:root, tick:draw };
  }
  L.register("rigid-racket", racket);
  L.register("rigid-spin-lab", racket);
})();
