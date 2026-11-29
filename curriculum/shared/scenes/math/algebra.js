// Scenes for the abstract algebra chapters (math/algebra/*): groups, quotients, actions, rings, fields, Galois.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, buttons and a readout.
// Names start with "pm-" (pure maths) so they never collide with other families.
(() => {
  const L = window.Learn; if (!L) return;
  const { C, alpha, knobs, wire, label, dot, panes, shape, ease, reduced } = L;

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const mod = (a, n) => ((a % n) + n) % n;
  // Six token colours for "kinds" (cosets, orbits); beyond six they repeat with a dashed outline.
  const tok = (n, d) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
  const kinds = () => [C.accent, C.data, tok("--event-both", C.class1), C.good, C.bad, C.muted];

  // ---------- groups · the symmetries of a regular n-gon ----------
  // State g = r^k s^f acts on the plane. Pressing r gives r·g, pressing s gives s·g = r^{-k} s^{1-f}.
  // Left: the polygon with numbered corners and an asymmetric flag, animated between states.
  // Right: the Cayley table of D_n; the last press is looked up as (row = generator, column = old g).
  L.register("pm-dihedral", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 5, k: 0, f: 0, from: null, t: 1, word: [], last: null };
    const show = knobs(root, S, 0);
    const reset = () => { S.k = 0; S.f = 0; S.word = []; S.last = null; S.from = null; S.t = 1; };
    // The position of corner j (0-based) under r^k s^f: s sends angle θ to −θ, r adds 2π/n.
    const ang = (j, k, f, n) => (f ? -1 : 1) * (2 * Math.PI * j / n) + 2 * Math.PI * k / n;
    const press = g => {
      const n = S.n, old = { k: S.k, f: S.f };
      if (g === "r") S.k = mod(S.k + 1, n);
      else if (g === "s") { S.k = mod(-S.k, n); S.f = 1 - S.f; }
      else if (g === "ri") S.k = mod(S.k - 1, n);
      S.from = old; S.t = reduced() ? 1 : 0; S.last = { g, old };
      S.word.unshift(g === "ri" ? "r⁻¹" : g); if (S.word.length > 14) S.word.pop();
    };
    wire(root, S, { r: () => press("r"), s: () => press("s"), ri: () => press("ri"), reset });
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", reset));
    const name = (k, f) => (k === 0 && !f) ? "e" : (k ? (k === 1 ? "r" : `r${sup(k)}`) : "") + (f ? "s" : "");
    const sup = k => String(k).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
    const idx = (k, f) => f * S.n + k; // rotations first, then reflections
    const order = (k, f) => f ? 2 : S.n / gcd(k, S.n);
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.52, wide: 0.5, narrow: 1.5 });
      const n = S.n, t = ease(Math.min(1, S.t));
      // ---- left: the polygon ----
      const R = Math.min(a.w, a.h) * 0.36, cx = a.x + a.w / 2, cy = a.y + a.h / 2 + 4;
      const P = th => [cx + R * Math.cos(th - Math.PI / 2 + Math.PI / 2), cy - R * Math.sin(th + 0)];
      // reference outline (the fixed slots)
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.setLineDash([4, 4]); k.beginPath();
      for (let j = 0; j <= n; j++) { const [x, y] = P(2 * Math.PI * j / n + Math.PI / 2); j ? k.lineTo(x, y) : k.moveTo(x, y); }
      k.stroke(); k.setLineDash([]);
      // mirror axes, faint
      for (let j = 0; j < n; j++) {
        const th = Math.PI * j / n + Math.PI / 2;
        k.strokeStyle = alpha(C.muted, 0.18); k.beginPath(); k.moveTo(cx - 1.25 * R * Math.cos(th), cy + 1.25 * R * Math.sin(th)); k.lineTo(cx + 1.25 * R * Math.cos(th), cy - 1.25 * R * Math.sin(th)); k.stroke();
      }
      // interpolate each corner between its old and new positions (a reflection animates as a flip through the axis)
      const pos = j => {
        const th1 = ang(j, S.k, S.f, n) + Math.PI / 2;
        const p1 = P(th1);
        if (!S.from || t >= 1) return p1;
        const th0 = ang(j, S.from.k, S.from.f, n) + Math.PI / 2;
        if (S.from.f === S.f) { // a rotation: turn along the short way
          let d = th1 - th0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
          return P(th0 + d * t);
        }
        const p0 = P(th0); return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
      };
      const pts = [...Array(n)].map((_, j) => pos(j));
      k.fillStyle = alpha(C.accent, 0.13); k.strokeStyle = C.ink; k.lineWidth = 2; k.beginPath();
      pts.forEach(([x, y], j) => j ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); k.fill(); k.stroke();
      // the flag: a small asymmetric mark near corner 0, between corners 0 and 1, so reflections show
      const [x0, y0] = pts[0], [x1, y1] = pts[1 % n];
      const fx = cx + 0.62 * ((x0 * 0.72 + x1 * 0.28) - cx), fy = cy + 0.62 * ((y0 * 0.72 + y1 * 0.28) - cy);
      k.strokeStyle = C.data; k.fillStyle = alpha(C.data, 0.85); k.lineWidth = 2.5;
      k.beginPath(); k.moveTo(cx, cy); k.lineTo(fx, fy); k.stroke();
      k.beginPath(); k.moveTo(fx, fy); k.lineTo(cx + 0.45 * ((x1) - cx), cy + 0.45 * ((y1) - cy)); k.lineTo(cx + 0.4 * (fx - cx) / 0.62, cy + 0.4 * (fy - cy) / 0.62); k.closePath(); k.fill();
      pts.forEach(([x, y], j) => {
        dot(k, x, y, 12, C.panel, j === 0 ? C.accent : C.ink, 2);
        label(k, String(j + 1), x, y + 0.5, { align: "center", base: "middle", size: 12, color: C.ink });
      });
      label(k, `D${n}: ${2 * n} symmetries`, a.x + 6, a.y + 14, { size: 12, color: C.ink });
      // ---- right: the Cayley table ----
      const N = 2 * n, side = Math.min(b.w - 30, b.h - 46), cell = side / N, tx = b.x + (b.w - side) / 2 + 12, ty = b.y + 22;
      const els = [...Array(N)].map((_, i) => i < n ? { k: i, f: 0 } : { k: i - n, f: 1 });
      const prod = (g, h) => { // g·h with r^a s^b · r^c s^d = r^{a + (−1)^b c} s^{b+d}
        const kk = mod(g.k + (g.f ? -h.k : h.k), n); return { k: kk, f: (g.f + h.f) % 2 };
      };
      const fill = e => e.f ? alpha(C.data, 0.18 + 0.6 * e.k / n) : alpha(C.accent, e.k === 0 ? 0.06 : 0.18 + 0.6 * e.k / n);
      const hi = S.last ? { r: S.last.g === "r" ? idx(1 % n, 0) : S.last.g === "ri" ? idx(mod(-1, n), 0) : idx(0, 1), c: idx(S.last.old.k, S.last.old.f) } : null;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const p = prod(els[i], els[j]);
        k.fillStyle = fill(p); k.fillRect(tx + j * cell, ty + i * cell, cell - 1, cell - 1);
        if (cell >= 20) label(k, name(p.k, p.f), tx + j * cell + cell / 2, ty + i * cell + cell / 2 + 0.5, { align: "center", base: "middle", size: cell >= 30 ? 11 : 9.5, color: C.ink });
      }
      if (hi) {
        k.strokeStyle = C.ink; k.lineWidth = 1.5;
        k.strokeRect(tx, ty + hi.r * cell, side - 1, cell - 1); k.strokeRect(tx + hi.c * cell, ty, cell - 1, side - 1);
        k.lineWidth = 3; k.strokeStyle = C.accent; k.strokeRect(tx + hi.c * cell - 1, ty + hi.r * cell - 1, cell + 1, cell + 1);
      }
      // headers: every element when the cells are wide enough, otherwise only where rotations and flips start
      for (let i = 0; i < N; i++) {
        if (cell >= 22 || i === 0 || i === n) {
          label(k, name(els[i].k, els[i].f), tx - 4, ty + i * cell + cell / 2, { align: "right", base: "middle", size: 10 });
          label(k, name(els[i].k, els[i].f), tx + i * cell + cell / 2, ty - 6, { align: "center", size: 10 });
        }
      }
      label(k, cell >= 22 ? "row × column (orange: turns, blue: flips)" : "row × column", tx, ty + side + 16, { size: 11 });
      const g = { k: S.k, f: S.f };
      out.innerHTML = `now: <b>${name(g.k, g.f)}</b> (order ${order(g.k, g.f)}) · presses, latest first: ${S.word.length ? S.word.join(" · ") : "none yet"}` +
        `<br>${S.f ? `a flip: doing it twice gives e, and s r s = r⁻¹` : g.k === 0 ? `the identity: nothing moves` : `a turn by ${g.k} × 360°/${n} = ${Math.round(360 * g.k / n)}°`}` +
        (S.last ? ` · table: row <b>${S.last.g === "ri" ? "r⁻¹" : S.last.g}</b>, column <b>${name(S.last.old.k, S.last.old.f)}</b> gives <b>${name(g.k, g.f)}</b>` : "");
      void narrow;
    }
    return { el: root, tick(dt) { if (S.t < 1) S.t = Math.min(1, S.t + dt / 550); draw(); } };
  });

  // ---------- groups / quotients · cosets of a subgroup of Z_n ----------
  // n points on a circle; H = ⟨k⟩ is drawn as a star polygon; its cosets c + H are the other stars, one colour each.
  L.register("pm-cosets", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 12, g: 8, all: 1 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    root.querySelectorAll("input[data-k=n]").forEach(el => el.addEventListener("input", () => { if (S.g >= S.n) { S.g = S.n - 1; show(); } }));
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.95);
      const n = S.n, g = Math.min(S.g, n - 1), d = gcd(g, n), m = n / d; // |H| = m, index d
      const R = Math.min(W * (W < 600 ? 0.42 : 0.3), H * 0.4), cx = W < 600 ? W / 2 : W * 0.33, cy = H / 2;
      const P = i => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)];
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      const K = kinds();
      for (let c = 0; c < (S.all ? d : 1); c++) {
        const col = K[c % K.length];
        k.strokeStyle = alpha(col, c === 0 ? 0.95 : 0.6); k.lineWidth = c === 0 ? 2.6 : 1.6; if (c >= K.length) k.setLineDash([5, 4]);
        if (m > 1) { k.beginPath(); for (let j = 0; j <= m; j++) { const [x, y] = P(mod(c + j * g, n)); j ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke(); }
        k.setLineDash([]);
      }
      for (let i = 0; i < n; i++) {
        const c = i % d, inH = c === 0, [x, y] = P(i), col = K[c % K.length];
        const lit = inH || S.all;
        dot(k, x, y, n > 24 ? 8 : 11, lit ? alpha(col, inH ? 0.9 : 0.35) : C.panel, lit ? col : C.muted, 2);
        label(k, String(i), x, y + 0.5, { align: "center", base: "middle", size: n > 24 ? 9 : 11, color: inH ? C.panel : C.ink });
      }
      if (W >= 600) { // a legend of the cosets
        const lx = W * 0.64; let ly = 28;
        label(k, `H = ⟨${g}⟩ in Z${sub(n)}`, lx, ly, { size: 13, color: C.ink }); ly += 24;
        for (let c = 0; c < Math.min(d, 8); c++) {
          const mem = [...Array(m)].map((_, j) => mod(c + j * g, n)).sort((p, q) => p - q);
          dot(k, lx + 6, ly - 4, 6, alpha(K[c % K.length], c ? 0.35 : 0.9), K[c % K.length], 2);
          label(k, `${c} + H = {${mem.slice(0, 8).join(", ")}${m > 8 ? ", …" : ""}}`, lx + 20, ly, { size: 12, color: c === 0 || S.all ? C.ink : C.muted });
          ly += 21;
        }
        if (d > 8) label(k, `… and ${d - 8} more cosets`, lx + 20, ly, { size: 12 });
      }
      out.innerHTML = `⟨${g}⟩ = multiples of gcd(${g}, ${n}) = <b>${d}</b>, so |H| = ${n}/${d} = <b>${m}</b>. ` +
        `It has <b>${d}</b> coset${d > 1 ? "s" : ""}, each of size ${m}: ${m} × ${d} = ${n}. ` +
        (d === 1 ? `${g} generates all of Z${sub(n)}.` : `Lagrange: |H| divides ${n}.`);
    }
    const sub = v => String(v).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[+c]).join("");
    return { el: root, tick() { draw(); } };
  });
})();
