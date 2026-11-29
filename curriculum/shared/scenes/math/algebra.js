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

  // ---------- shared: small groups as r^k s^f (dihedral) or k (cyclic) ----------
  const supS = k => String(k).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
  const subS = v => String(v).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[+c]).join("");
  const dGroup = (n, cyc) => {
    const els = []; for (let f = 0; f < (cyc ? 1 : 2); f++) for (let k = 0; k < n; k++) els.push({ k, f });
    const id = e => e.f * n + e.k;
    const mul = (g, h) => ({ k: mod(g.k + (g.f ? -h.k : h.k), n), f: (g.f + h.f) % 2 });
    const name = e => cyc ? String(e.k) : (e.k === 0 && !e.f) ? "e" : (e.k ? (e.k === 1 ? "r" : `r${supS(e.k)}`) : "") + (e.f ? "s" : "");
    const closure = gens => { const seen = new Map([[0, els[0]]]); const q = [els[0]]; while (q.length) { const x = q.shift(); for (const g of gens) { const y = mul(g, x); if (!seen.has(id(y))) { seen.set(id(y), y); q.push(y); } } } return [...seen.values()].sort((a, b) => id(a) - id(b)); };
    return { n, cyc, els, id, mul, name, closure, order: els.length };
  };

  // ---------- quotients · the Cayley table sorted into cosets ----------
  // Rows and columns are listed coset by coset. N is normal exactly when every block is one colour;
  // then each block can be shrunk to one cell, and the small table is the quotient group G/N.
  const QGROUPS = [
    { label: "D₃", n: 3, cyc: false, subs: [["⟨r⟩", [[1, 0]]], ["⟨s⟩", [[0, 1]]], ["⟨rs⟩", [[1, 1]]]] },
    { label: "D₄", n: 4, cyc: false, subs: [["⟨r²⟩", [[2, 0]]], ["⟨r⟩", [[1, 0]]], ["⟨r², s⟩", [[2, 0], [0, 1]]], ["⟨s⟩", [[0, 1]]], ["⟨rs⟩", [[1, 1]]]] },
    { label: "Z₁₂", n: 12, cyc: true, subs: [["⟨4⟩", [[4, 0]]], ["⟨3⟩", [[3, 0]]], ["⟨6⟩", [[6, 0]]], ["⟨2⟩", [[2, 0]]]] },
  ];
  L.register("pm-quotient", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { grp: 1, sub: 0, collapse: 0 };
    const nextBtn = root.querySelector("[data-act=next]");
    const syncBtn = () => { if (nextBtn) nextBtn.textContent = `N = ${QGROUPS[S.grp].subs[S.sub][0]} (next)`; };
    wire(root, S, { next: () => { S.sub = (S.sub + 1) % QGROUPS[S.grp].subs.length; syncBtn(); } }, key => { if (key === "grp") S.sub = 0; syncBtn(); });
    syncBtn();
    function draw() {
      const Gd = QGROUPS[S.grp], G = dGroup(Gd.n, Gd.cyc), [nName, gens] = Gd.subs[S.sub];
      const N = G.closure(gens.map(([k, f]) => ({ k, f })));
      const cos = new Map(), cosets = [];
      for (const g of G.els) if (!cos.has(G.id(g))) { const c = N.map(h => G.mul(g, h)); c.forEach(x => cos.set(G.id(x), cosets.length)); cosets.push(c); }
      const setOf = arr => arr.map(G.id).sort((a, b) => a - b).join(",");
      let witness = null;
      for (const g of G.els) { if (setOf(N.map(h => G.mul(g, h))) !== setOf(N.map(h => G.mul(h, g)))) { witness = g; break; } }
      const normal = !witness, q = cosets.length;
      const order = cosets.flat(), K = kinds();
      const narrow = cv.clientWidth < 600;
      const { k, W, H } = shape(cv, 0.5, 1.45);
      const side = narrow ? Math.min(W - 36, H * 0.62) : Math.min(H - 44, W * 0.5), tx = narrow ? 30 : 34, ty = 26;
      const col = (c, a) => alpha(K[c % K.length], a);
      const cname = c => { const r = cosets[c][0]; return (r.k === 0 && !r.f) ? "N" : `${G.name(r)}${G.cyc ? " + N" : "N"}`; };
      if (S.collapse && normal) {
        const cell = side / q;
        for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) {
          const p = cos.get(G.id(G.mul(cosets[i][0], cosets[j][0])));
          k.fillStyle = col(p, 0.55); k.fillRect(tx + j * cell, ty + i * cell, cell - 2, cell - 2);
          label(k, cname(p), tx + j * cell + cell / 2, ty + i * cell + cell / 2, { align: "center", base: "middle", size: cell > 60 ? 13 : 11, color: C.ink });
        }
        for (let i = 0; i < q; i++) {
          label(k, cname(i), tx - 5, ty + i * cell + cell / 2, { align: "right", base: "middle", size: 10 });
          label(k, cname(i), tx + i * cell + cell / 2, ty - 7, { align: "center", size: 10 });
        }
        label(k, `G/N: ${q} cosets, one cell each`, tx, ty + side + 16, { size: 11 });
      } else {
        const n = order.length, cell = side / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const p = cos.get(G.id(G.mul(order[i], order[j])));
          k.fillStyle = col(p, 0.5); k.fillRect(tx + j * cell, ty + i * cell, cell - 1, cell - 1);
          if (cell >= 22) label(k, G.name(G.mul(order[i], order[j])), tx + j * cell + cell / 2, ty + i * cell + cell / 2 + 0.5, { align: "center", base: "middle", size: cell >= 30 ? 11 : 9.5, color: C.ink });
        }
        // block borders; a mixed block (two colours) gets a red outline
        const m = N.length;
        for (let bi = 0; bi < q; bi++) for (let bj = 0; bj < q; bj++) {
          const seen = new Set(); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) seen.add(cos.get(G.id(G.mul(order[bi * m + i], order[bj * m + j]))));
          k.strokeStyle = seen.size > 1 ? C.bad : C.ink; k.lineWidth = seen.size > 1 ? 2.5 : 1.5;
          k.strokeRect(tx + bj * m * cell, ty + bi * m * cell, m * cell - 1, m * cell - 1);
        }
        for (let i = 0; i < n; i++) {
          if (cell < 16 && i % m) continue;
          label(k, G.name(order[i]), tx - 4, ty + i * cell + cell / 2, { align: "right", base: "middle", size: 10, color: cos.get(G.id(order[i])) === 0 ? C.ink : C.muted });
          label(k, G.name(order[i]), tx + i * cell + cell / 2, ty - 7, { align: "center", size: 10, color: cos.get(G.id(order[i])) === 0 ? C.ink : C.muted });
        }
        label(k, S.collapse ? "N is not normal: nothing to collapse" : "row · column, sorted into cosets of N", tx, ty + side + 16, { size: 11, color: S.collapse ? C.bad : C.muted });
      }
      // legend: the cosets
      const lx = narrow ? tx : tx + side + 40; let ly = narrow ? ty + side + 44 : 34;
      label(k, `G = ${Gd.label}, N = ${nName}`, lx, ly, { size: 13, color: C.ink }); ly += 22;
      for (let c = 0; c < q; c++) {
        dot(k, lx + 6, ly - 4, 6, col(c, 0.55), K[c % K.length], 2);
        label(k, `${cname(c)} = {${cosets[c].map(G.name).join(", ")}}`, lx + 20, ly, { size: 12, color: C.ink }); ly += 20;
      }
      ly += 6;
      label(k, normal ? "normal: gN = Ng for every g" : "not normal", lx, ly, { size: 12, color: normal ? C.good : C.bad });
      const what = !normal ? "" : q === 1 ? "the trivial group" : (() => {
        const r = cosets.map(c => c[0]); let cyc = false;
        for (const g of r) { let x = g, t = 1; while (cos.get(G.id(x)) !== 0) { x = G.mul(g, x); t++; } if (t === q) cyc = true; }
        return cyc ? `Z${subS(q)}` : q === 4 ? "Z₂ × Z₂" : `a group of order ${q}`;
      })();
      if (normal) label(k, `G/N ≅ ${what}`, lx, ly + 18, { size: 12, color: C.ink });
      const w = witness;
      out.innerHTML = `N = ${nName} = {${N.map(G.name).join(", ")}} has <b>${q}</b> cosets of size ${N.length}. ` + (normal
        ? `It is <b>normal</b>: every block of the sorted table is one colour, so "coset × coset" is a well-defined coset and G/N is a group of order ${q} (≅ ${what}). Press <i>collapse</i> to see its table.`
        : `It is <b>not normal</b>: ${G.name(w)}N = {${N.map(h => G.name(G.mul(w, h))).join(", ")}} but N${G.name(w)} = {${N.map(h => G.name(G.mul(h, w))).join(", ")}}. The red blocks mix colours: multiplying two cosets does not give one coset.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- quotients · the first isomorphism theorem for φ: Z_n → Z_m, x ↦ a·x ----------
  L.register("pm-firstiso", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 12, m: 8, a: 2 };
    const show = knobs(root, S, 0);
    const clamp = () => { if (S.a >= S.m) { S.a = S.m - 1; show(); } };
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", clamp));
    function draw() {
      const { k, a: pa, b: pb, narrow } = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.5 });
      const { n, m } = S, a = Math.min(S.a, m - 1), ok = (n * a) % m === 0;
      const img = [...new Set([...Array(n)].map((_, x) => mod(a * x, m)))].sort((p, q) => p - q);
      const K = kinds(), cIdx = v => img.indexOf(v), colOf = v => K[cIdx(v) % K.length];
      const circ = (p, cnt) => { const R = Math.min(p.w, p.h) * 0.36, cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 8; return { R, P: i => [cx + R * Math.sin(2 * Math.PI * i / cnt), cy - R * Math.cos(2 * Math.PI * i / cnt)], cx, cy }; };
      const A = circ(pa, n), B = circ(pb, m);
      for (const [Cc] of [[A], [B]]) { k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.arc(Cc.cx, Cc.cy, Cc.R, 0, 2 * Math.PI); k.stroke(); }
      // arrows for the kernel (to 0) when valid; faint chords for everything else
      if (ok) for (let x = 0; x < n; x++) {
        const v = mod(a * x, m), [x0, y0] = A.P(x), [x1, y1] = B.P(v);
        k.strokeStyle = alpha(colOf(v), v === 0 ? 0.55 : 0.16); k.lineWidth = v === 0 ? 1.6 : 1;
        k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
      }
      const rr = n > 24 ? 8 : 11;
      for (let x = 0; x < n; x++) {
        const v = mod(a * x, m), [px, py] = A.P(x), c = ok ? colOf(v) : C.muted;
        dot(k, px, py, rr, alpha(c, v === 0 && ok ? 0.9 : 0.35), c, v === 0 && ok ? 3 : 2);
        label(k, String(x), px, py + 0.5, { align: "center", base: "middle", size: n > 24 ? 9 : 11, color: v === 0 && ok ? C.panel : C.ink });
      }
      for (let y = 0; y < m; y++) {
        const hit = img.includes(y), [px, py] = B.P(y), c = ok && hit ? colOf(y) : C.muted;
        dot(k, px, py, rr, ok && hit ? alpha(c, 0.75) : C.panel, ok && hit ? c : alpha(C.muted, 0.6), 2);
        label(k, String(y), px, py + 0.5, { align: "center", base: "middle", size: m > 24 ? 9 : 11, color: ok && hit ? C.panel : C.muted });
      }
      label(k, `Z${subS(n)}, coloured by where x goes`, pa.x + 6, pa.y + 14, { size: 12, color: C.ink });
      label(k, `Z${subS(m)}: the image is coloured`, pb.x + 6, pb.y + 14, { size: 12, color: C.ink });
      void narrow;
      const g = gcd(a, m), im = img.length, ker = n / im;
      out.innerHTML = !ok
        ? `<b>Not a homomorphism.</b> In Z${subS(n)}, ${n} = 0, so φ(${n}) must equal φ(0) = 0; but ${a}·${n} = ${a * n} ≡ ${mod(a * n, m)} (mod ${m}). A map x ↦ a·x is well defined only when m divides n·a. Move a or m.`
        : `φ(x) = ${a}x mod ${m}. Kernel (dark, all sent to 0): {${[...Array(n)].map((_, x) => x).filter(x => mod(a * x, m) === 0).join(", ")}}, size <b>${ker}</b>. ` +
          `Image: multiples of gcd(${a}, ${m}) = ${g}, size <b>${im}</b>. Each colour on the left is one coset of the kernel and goes to one point: ` +
          `Z${subS(n)}/ker φ ≅ im φ, and ${n} = ${ker} × ${im}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- actions · necklaces up to symmetry, and Burnside's count ----------
  L.register("pm-orbits", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 6, c: 2, grp: "D" };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    let cache = null;
    const compute = () => {
      const { n, c, grp } = S, key = `${n},${c},${grp}`;
      if (cache && cache.key === key) return cache;
      const perms = []; // each group element as a permutation of bead positions, with a name
      for (let r = 0; r < n; r++) perms.push({ p: [...Array(n)].map((_, i) => (i + r) % n), nm: r ? `turn ${r}` : "e", flip: false });
      if (grp === "D") for (let r = 0; r < n; r++) perms.push({ p: [...Array(n)].map((_, i) => mod(r - i, n)), nm: `flip ${r}`, flip: true });
      const total = c ** n, digits = x => { const d = []; for (let i = 0; i < n; i++) { d.push(x % c); x = Math.floor(x / c); } return d; };
      const enc = d => d.reduceRight((s, v) => s * c + v, 0);
      const canon = new Int32Array(total).fill(-1), orbits = [];
      for (let x = 0; x < total; x++) {
        if (canon[x] >= 0) continue;
        const d = digits(x), mem = new Set();
        for (const g of perms) { const e = Array(n); for (let i = 0; i < n; i++) e[g.p[i]] = d[i]; mem.add(enc(e)); }
        mem.forEach(y => canon[y] = orbits.length); orbits.push({ rep: d, size: mem.size });
      }
      const cycles = p => { const seen = Array(n).fill(false); let t = 0; for (let i = 0; i < n; i++) if (!seen[i]) { t++; let j = i; while (!seen[j]) { seen[j] = true; j = p[j]; } } return t; };
      perms.forEach(g => { g.cyc = cycles(g.p); g.fix = c ** g.cyc; });
      cache = { key, perms, orbits, total };
      return cache;
    };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.58, wide: 0.48, narrow: 1.7 });
      const { n, c } = S, { perms, orbits, total } = compute();
      const bead = [C.panel, C.accent, C.data];
      // left: one necklace per orbit, with the orbit size under it
      const cols = Math.max(4, Math.floor(a.w / 58)), cw = a.w / cols, rows = Math.floor((a.h - 22) / 62), maxN = cols * rows;
      label(k, `${orbits.length} different necklaces (one per orbit)`, a.x + 4, a.y + 12, { size: 12, color: C.ink });
      orbits.slice(0, orbits.length > maxN ? maxN - 1 : maxN).forEach((o, idx) => {
        const cx = a.x + (idx % cols) * cw + cw / 2, cy = a.y + 46 + Math.floor(idx / cols) * 62, R = 15;
        k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
        for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n; dot(k, cx + R * Math.sin(t), cy - R * Math.cos(t), 4.5, bead[o.rep[i]], C.ink, 1.2); }
        label(k, `×${o.size}`, cx, cy + R + 13, { align: "center", size: 10 });
      });
      if (orbits.length > maxN) { const idx = maxN - 1; label(k, `+${orbits.length - idx} more`, a.x + (idx % cols) * cw + cw / 2, a.y + 46 + Math.floor(idx / cols) * 62, { align: "center", base: "middle", size: 11, color: C.ink }); }
      // right: fixed points of each group element, and their average
      const G = perms.length, maxF = c ** n, bx = b.x + 44, bw = b.w - 56, by = b.y + 30, bh = b.h - 70;
      const Y = v => by + bh - bh * Math.log(v) / Math.log(maxF) * 0.98, bwid = bw / G;
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(bx, by); k.lineTo(bx, by + bh); k.lineTo(bx + bw, by + bh); k.stroke();
      perms.forEach((g, i) => {
        k.fillStyle = alpha(g.flip ? C.data : C.accent, 0.6); const y = Y(Math.max(1, g.fix));
        k.fillRect(bx + i * bwid + 1, y, bwid - 2, by + bh - y);
        if (bwid > 16) label(k, String(g.fix), bx + i * bwid + bwid / 2, y - 4, { align: "center", size: 9 });
      });
      const avg = orbits.length; k.strokeStyle = C.ink; k.setLineDash([5, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(bx, Y(avg)); k.lineTo(bx + bw, Y(avg)); k.stroke(); k.setLineDash([]);
      { const t = `average = ${avg}`, tw = k.measureText ? 8 + 7 * t.length : 100; k.fillStyle = C.panel; k.fillRect(bx + bw - tw, Y(avg) - 19, tw, 15); label(k, t, bx + bw - 3, Y(avg) - 7, { align: "right", size: 11, color: C.ink }); }
      label(k, "fixed colourings (log scale)", bx - 40, b.y + 12, { size: 12, color: C.ink });
      label(k, S.grp === "D" ? "turns (orange), then flips (blue)" : "the n turns", bx, by + bh + 16, { size: 11 });
      void narrow;
      const sum = perms.reduce((s, g) => s + g.fix, 0);
      out.innerHTML = `${c} colours, ${n} beads: ${c}${supS(n)} = ${total} colourings fall into <b>${orbits.length}</b> orbits under the ${G} symmetries of ${S.grp === "D" ? `D${subS(n)}` : `C${subS(n)}`} (the ×k under each is its orbit size; they add up to ${total}). ` +
        `Burnside: count the colourings each symmetry fixes (a symmetry with j cycles fixes ${c}ʲ) and average: ${sum}/${G} = <b>${sum / G}</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- actions · orbit and stabiliser of a 3 × 3 pattern under the square's symmetries ----------
  L.register("pm-orbitstab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { cells: [1, 0, 0, 1, 1, 0, 0, 0, 0] };
    const PRESETS = { corner: [1, 0, 0, 0, 0, 0, 0, 0, 0], cross: [0, 1, 0, 1, 1, 1, 0, 1, 0], ell: [1, 0, 0, 1, 1, 0, 0, 0, 0], diag: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
    wire(root, S, { corner: () => S.cells = [...PRESETS.corner], cross: () => S.cells = [...PRESETS.cross], ell: () => S.cells = [...PRESETS.ell], diag: () => S.cells = [...PRESETS.diag], random: () => S.cells = S.cells.map(() => Math.random() < 0.4 ? 1 : 0) });
    // g = r^q s^f: s reflects x → −x, r turns 90° anticlockwise. Cell (i, j) has x = j − 1, y = 1 − i.
    const act = (q, f, i, j) => { let x = j - 1, y = 1 - i; if (f) x = -x; for (let t = 0; t < q; t++) [x, y] = [-y, x]; return (1 - y) * 3 + (x + 1); };
    const imageOf = (q, f, P) => { const Q = Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) Q[act(q, f, i, j)] = P[i * 3 + j]; return Q; };
    const NAMES = ["e", "r", "r²", "r³", "s", "rs", "r²s", "r³s"];
    let big = null;
    cv.addEventListener("pointerdown", e => {
      if (!big) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const j = Math.floor((x - big.x) / big.c), i = Math.floor((y - big.y) / big.c);
      if (i >= 0 && i < 3 && j >= 0 && j < 3) { S.cells[i * 3 + j] ^= 1; e.preventDefault(); }
    });
    cv.addEventListener("pointermove", e => { if (!big) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left - big.x, y = e.clientY - r.top - big.y; cv.style.cursor = x >= 0 && y >= 0 && x < 3 * big.c && y < 3 * big.c ? "pointer" : ""; });
    const grid = (k, x, y, c, P, edge, lw) => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { k.fillStyle = P[i * 3 + j] ? alpha(C.accent, 0.85) : alpha(C.line, 0.25); k.fillRect(x + j * c + 1, y + i * c + 1, c - 2, c - 2); }
      k.strokeStyle = edge; k.lineWidth = lw; k.strokeRect(x - 1, y - 1, 3 * c + 2, 3 * c + 2);
    };
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.34, wide: 0.42, narrow: 1.35 });
      const P = S.cells, key = Q => Q.join("");
      const c0 = Math.min(a.w - 20, a.h - 50) / 3; big = { x: a.x + (a.w - 3 * c0) / 2, y: a.y + 30, c: c0 };
      grid(k, big.x, big.y, c0, P, C.ink, 2);
      label(k, "your pattern (tap cells)", a.x + a.w / 2, a.y + 14, { align: "center", size: 12, color: C.ink });
      const imgs = [...Array(8)].map((_, t) => imageOf(t % 4, t >= 4 ? 1 : 0, P));
      const distinct = [...new Set(imgs.map(key))], K = kinds();
      const cols = 4, cw = b.w / cols, sc = Math.min(cw - 18, (b.h - 30) / 2 - 30) / 3;
      imgs.forEach((Q, t) => {
        const gx = b.x + (t % cols) * cw + (cw - 3 * sc) / 2, gy = b.y + 24 + Math.floor(t / cols) * (3 * sc + 36);
        const fixed = key(Q) === key(P), di = distinct.indexOf(key(Q));
        grid(k, gx, gy, sc, Q, fixed ? C.good : alpha(K[di % K.length], 0.9), fixed ? 3.5 : 1.5);
        label(k, `${NAMES[t]}${fixed && !narrow ? "  fixes it" : ""}`, gx, gy + 3 * sc + 15, { size: 11, color: fixed ? C.good : C.muted });
      });
      label(k, "its images under the 8 symmetries", b.x + 4, b.y + 10, { size: 12, color: C.ink });
      void narrow;
      const stab = imgs.map((Q, t) => key(Q) === key(P) ? NAMES[t] : null).filter(Boolean);
      out.innerHTML = `Orbit: <b>${distinct.length}</b> different patterns. Stabiliser: {${stab.join(", ")}}, <b>${stab.length}</b> symmetries (green). ` +
        `${distinct.length} × ${stab.length} = <b>8</b> = |D₄|, whatever pattern you draw: each image appears exactly |stabiliser| times, once for each element of a coset of the stabiliser.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- rings · the Gaussian integers, an ideal (β), and the Gaussian primes ----------
  const isPrime = p => { if (p < 2) return false; for (let d = 2; d * d <= p; d++) if (p % d === 0) return false; return true; };
  const gaussPrime = (x, y) => { const N = x * x + y * y; if (x === 0 || y === 0) { const p = Math.abs(x + y); return isPrime(p) && p % 4 === 3; } return isPrime(N); };
  L.register("pm-gaussian", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 1, mode: "ideal" };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.05), narrow = W < 600;
      const R = S.mode === "ideal" ? Math.max(6, Math.abs(S.a) + Math.abs(S.b) + 1) : 7, side = Math.min(narrow ? W - 20 : W * 0.6, H - 20), s = side / (2 * R + 1), ox = (narrow ? W / 2 : side / 2 + 10), oy = H / 2;
      const X = x => ox + x * s, Y = y => oy - y * s;
      k.strokeStyle = alpha(C.muted, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(X(-R - 0.5), Y(0)); k.lineTo(X(R + 0.5), Y(0)); k.moveTo(X(0), Y(-R - 0.5)); k.lineTo(X(0), Y(R + 0.5)); k.stroke();
      const { a, b } = S, N = a * a + b * b;
      if (S.mode === "ideal" && N > 0) {
        // the lattice βZ[i], spanned by β = a + bi and iβ = −b + ai
        k.save(); k.beginPath(); k.rect(X(-R - 0.5), Y(R + 0.5), (2 * R + 1) * s, (2 * R + 1) * s); k.clip();
        k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1;
        for (let t = -20; t <= 20; t++) {
          k.beginPath(); k.moveTo(X(t * a - 20 * (-b)), Y(t * b - 20 * a)); k.lineTo(X(t * a + 20 * (-b)), Y(t * b + 20 * a)); k.stroke();
          k.beginPath(); k.moveTo(X(-20 * a + t * (-b)), Y(-20 * b + t * a)); k.lineTo(X(20 * a + t * (-b)), Y(20 * b + t * a)); k.stroke();
        }
        k.fillStyle = alpha(C.accent, 0.14); k.beginPath(); k.moveTo(X(0), Y(0)); k.lineTo(X(a), Y(b)); k.lineTo(X(a - b), Y(b + a)); k.lineTo(X(-b), Y(a)); k.closePath(); k.fill();
        k.restore();
      }
      // residues: lattice points in the half-open square {sβ + tiβ : 0 ≤ s, t < 1}
      const inSq = (x, y) => { const s1 = (x * a + y * b) / N, t1 = (-x * b + y * a) / N; return s1 >= -1e-9 && s1 < 1 - 1e-9 && t1 >= -1e-9 && t1 < 1 - 1e-9; };
      let res = 0;
      for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) {
        let fill = alpha(C.line, 0.6), stroke = alpha(C.muted, 0.6), r = 2.6;
        if (S.mode === "ideal" && N > 0) {
          const inI = ((x * a + y * b) % N === 0) && ((-x * b + y * a) % N === 0);
          if (inSq(x, y)) res++;
          if (inI) { fill = C.accent; stroke = C.accent; r = 4.5; }
          else if (inSq(x, y)) { fill = alpha(C.data, 0.8); stroke = C.data; r = 4.5; }
        } else if (S.mode === "primes" && gaussPrime(x, y)) { const Np = x * x + y * y; fill = x && y ? alpha(C.data, 0.85) : alpha(C.accent, 0.9); stroke = fill; r = 4.2; void Np; }
        dot(k, X(x), Y(y), r, fill, stroke, 1);
      }
      if (S.mode === "ideal") { dot(k, X(a), Y(b), 7, C.panel, C.ink, 2.5); label(k, "β", X(a) + 9, Y(b) - 8, { size: 13, color: C.ink, font: C.display }); }
      const lx = narrow ? 12 : side + 40; let ly = narrow ? H - 40 : 34;
      if (!narrow) {
        const lines = S.mode === "ideal"
          ? [[`β = ${a}${b < 0 ? " − " : " + "}${Math.abs(b)}i`, C.ink], [`N(β) = ${a}² + ${b}² = ${N}`, C.ink], ["", C.muted], ["orange: the ideal (β) = βZ[i]", C.accent], [`${res} residues (blue, and 0), one per coset`, C.data], ["", C.muted], [isPrime(N) || (b === 0 && isPrime(Math.abs(a)) && Math.abs(a) % 4 === 3) ? "β is prime: Z[i]/(β) is a field" : N <= 1 ? "β is a unit: (β) is everything" : "β is not prime: Z[i]/(β) has zero divisors", C.ink]]
          : [["Gaussian primes up to |x|, |y| ≤ 7", C.ink], ["", C.muted], ["blue: a + bi with a² + b² prime", C.data], ["orange: ±p, ±ip with p ≡ 3 mod 4", C.accent], ["", C.muted], ["2 = −i(1 + i)² ramifies", C.muted], ["5 = (2 + i)(2 − i) splits", C.muted], ["3, 7, 11 stay prime", C.muted]];
        lines.forEach(([t, cl]) => { label(k, t, lx, ly, { size: 12, color: cl }); ly += 20; });
      }
      const isPr = gaussPrime(a, b);
      out.innerHTML = S.mode === "ideal"
        ? (N === 0 ? `β = 0: the ideal (0) is just {0}, and Z[i]/(0) is Z[i] itself.` : `The ideal (β) is the orange square lattice spanned by β and iβ; it has area N(β) = ${N} per square, so Z[i]/(β) has <b>${N}</b> elements (0 and the blue points in the shaded square). ` +
          (isPr ? `β is a Gaussian prime, so (β) is maximal and Z[i]/(β) is a field with ${N} elements.` : N === 1 ? `β is a unit.` : `β is not prime, so Z[i]/(β) is not even a domain.`))
        : `An odd prime p splits as (a + bi)(a − bi) exactly when p = a² + b², which happens exactly when p ≡ 1 (mod 4) (Fermat). Primes p ≡ 3 (mod 4) stay prime. The picture has the 8-fold symmetry of the units ±1, ±i and conjugation.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- rings · factorisations in Z[√−d], where uniqueness can fail ----------
  L.register("pm-ufd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 5, x: 6 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    // elements are [x, y] meaning x + y√−d; norm x² + d y²
    const nrm = (d, [x, y]) => x * x + d * y * y;
    const mulE = (d, [a, b], [c, e]) => [a * c - d * b * e, a * e + b * c];
    const divE = (d, [a, b], [c, e]) => { const N = c * c + d * e * e, re = a * c + d * b * e, im = b * c - a * e; return re % N === 0 && im % N === 0 ? [re / N, im / N] : null; };
    const units = d => d === 1 ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0]];
    const canon = (d, z) => units(d).map(u => mulE(d, u, z)).sort((p, q) => q[0] - p[0] || q[1] - p[1])[0];
    const elemsOfNorm = (d, N) => { const r = []; for (let y = 0; d * y * y <= N; y++) { const x2 = N - d * y * y, x = Math.round(Math.sqrt(x2)); if (x * x === x2) for (const sx of x ? [x, -x] : [0]) for (const sy of y ? [y, -y] : [0]) r.push([sx, sy]); } return r; };
    const irreducible = (d, z) => { const N = nrm(d, z); if (N <= 1) return false; for (let m = 2; m < N; m++) if (N % m === 0) for (const w of elemsOfNorm(d, m)) if (divE(d, z, w)) return false; return true; };
    const fmtE = (d, [x, y]) => y === 0 ? String(x) : `${x ? x : ""}${x ? (y < 0 ? " − " : " + ") : (y < 0 ? "−" : "")}${Math.abs(y) === 1 ? "" : Math.abs(y)}${d === 1 ? "i" : `√−${d}`}`;
    const factorisations = (d, z) => {
      const res = new Set(), list = [];
      const rec = (w, acc) => {
        if (nrm(d, w) === 1) { const key = acc.map(f => f.join(",")).sort().join("|"); if (!res.has(key)) { res.add(key); list.push([...acc].sort((p, q) => nrm(d, p) - nrm(d, q) || q[0] - p[0])); } return; }
        const N = nrm(d, w);
        for (let m = 2; m <= N; m++) if (N % m === 0) for (const f of elemsOfNorm(d, m)) { const c = canon(d, f); if (c[0] !== f[0] || c[1] !== f[1]) continue; if (!irreducible(d, f)) continue; const q = divE(d, w, f); if (q) rec(q, [...acc, f]); }
      };
      rec(z, []); return list;
    };
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 1.05), narrow = W < 600;
      const { d, x } = S, fs = factorisations(d, [x, 0]).slice(0, 6), K = kinds();
      // plot elements x + y√−d at (x, y√d), with the factors of each factorisation in its own colour
      const sq = Math.sqrt(d), R = Math.max(4, Math.ceil(Math.sqrt(x)) + 2), pw = narrow ? W : W * 0.5, s = Math.min(pw - 20, H - 30) / (2 * R), ox = pw / 2, oy = H / 2;
      const X = a => ox + a * s, Y = b => oy - b * sq * s;
      k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(X(-R), Y(0)); k.lineTo(X(R), Y(0)); k.moveTo(X(0), oy - R * s); k.lineTo(X(0), oy + R * s); k.stroke();
      for (let a = -R; a <= R; a++) for (let b = -Math.floor(R / sq); b <= Math.floor(R / sq); b++) dot(k, X(a), Y(b), 2.2, alpha(C.line, 0.8), alpha(C.muted, 0.5), 1);
      for (const r of [Math.sqrt(x)]) { k.strokeStyle = alpha(C.muted, 0.5); k.setLineDash([3, 4]); k.beginPath(); k.arc(ox, oy, r * s, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]); }
      fs.forEach((f, i) => f.forEach(z => { dot(k, X(z[0]), Y(z[1]), 6 + 2 * (fs.length - 1 - i), alpha(K[i % K.length], 0.25), K[i % K.length], 2.5); }));
      if (x <= R) { dot(k, X(x), Y(0), 6, C.ink, C.ink, 1); label(k, String(x), X(x) + 8, Y(0) - 8, { size: 12, color: C.ink }); }
      else label(k, `${x} →`, X(R), Y(0) - 8, { align: "right", size: 12, color: C.ink });
      label(k, `Z[${d === 1 ? "i" : `√−${d}`}]`, 10, 16, { size: 13, color: C.ink });
      if (!narrow) {
        let ly = 34; const lx = W * 0.54;
        label(k, `factorisations of ${x} into irreducibles`, lx, ly, { size: 12, color: C.ink }); ly += 24;
        fs.forEach((f, i) => { dot(k, lx + 6, ly - 4, 6, alpha(K[i % K.length], 0.3), K[i % K.length], 2); label(k, f.map(z => z[1] ? `(${fmtE(d, z)})` : fmtE(d, z)).join(" · "), lx + 20, ly, { size: 12, color: C.ink }); ly += 20; label(k, `norms ${f.map(z => nrm(d, z)).join(" · ")} = ${x * x}`, lx + 20, ly, { size: 11 }); ly += 24; });
        label(k, "(up to order and units)", lx, ly, { size: 11 });
      }
      out.innerHTML = `${x} in Z[${d === 1 ? "i" : `√−${d}`}] has <b>${fs.length}</b> factorisation${fs.length === 1 ? "" : "s"} into irreducibles: ` +
        fs.map(f => f.map(z => z[1] ? `(${fmtE(d, z)})` : fmtE(d, z)).join("·")).join(" &nbsp;=&nbsp; ") + ". " +
        (fs.length > 1 ? `<b>Unique factorisation fails.</b> The norm N(x + y√−${d}) = x² + ${d}y² is multiplicative, and no element has the norm needed to split these factors further.` : d <= 2 ? `Z[${d === 1 ? "i" : "√−2"}] is Euclidean, so factorisation is always unique.` : `Unique here, but try 6, 9, 14 or 21.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- fields · an algebraic number, its conjugates and its minimal polynomial ----------
  const c2 = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  const ALG = {
    sqrt2: { name: "√2", poly: "x² − 2", roots: [[Math.SQRT2, 0], [-Math.SQRT2, 0]], cons: true, tower: ["ℚ", "ℚ(√2)"] },
    cbrt2: { name: "∛2", poly: "x³ − 2", roots: [0, 1, 2].map(k => c2(Math.cbrt(2), 2 * Math.PI * k / 3)), cons: false, tower: ["ℚ", "ℚ(∛2)"] },
    s23: { name: "√2 + √3", poly: "x⁴ − 10x² + 1", roots: [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [a * Math.SQRT2 + b * Math.sqrt(3), 0]), cons: true, tower: ["ℚ", "ℚ(√2)", "ℚ(√2, √3)"] },
    qrt2: { name: "∜2", poly: "x⁴ − 2", roots: [0, 1, 2, 3].map(k => c2(Math.pow(2, 0.25), Math.PI * k / 2)), cons: true, tower: ["ℚ", "ℚ(√2)", "ℚ(∜2)"] },
    zeta5: { name: "ζ₅ = e^(2πi/5)", poly: "x⁴ + x³ + x² + x + 1", roots: [1, 2, 3, 4].map(k => c2(1, 2 * Math.PI * k / 5)), cons: true, tower: ["ℚ", "ℚ(√5)", "ℚ(ζ₅)"] },
    hept: { name: "2cos(2π/7)", poly: "x³ + x² − 2x − 1", roots: [1, 2, 3].map(k => [2 * Math.cos(2 * Math.PI * k / 7), 0]), cons: false, tower: ["ℚ", "ℚ(2cos 2π/7)"] },
    tri: { name: "2cos 20°", poly: "x³ − 3x − 1", roots: [20, 140, 260].map(d => [2 * Math.cos(d * Math.PI / 180), 0]), cons: false, tower: ["ℚ", "ℚ(cos 20°)"] },
  };
  L.register("pm-minpoly", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: "cbrt2" };
    wire(root, S, {});
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.5 });
      const A = ALG[S.a], deg = A.roots.length;
      const half = 2.4, s = (Math.min(a.w, a.h) - 24) / (2 * half), cx = a.x + a.w / 2, cy = a.y + a.h / 2;
      const X = x => cx + x * s, Y = y => cy - y * s;
      k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1; k.beginPath(); k.moveTo(X(-half), Y(0)); k.lineTo(X(half), Y(0)); k.moveTo(X(0), Y(-half)); k.lineTo(X(0), Y(half)); k.stroke();
      k.strokeStyle = alpha(C.muted, 0.35); k.setLineDash([3, 4]); k.beginPath(); k.arc(cx, cy, s, 0, 2 * Math.PI); k.stroke(); k.setLineDash([]);
      for (const t of [-2, -1, 1, 2]) label(k, String(t), X(t), Y(0) + 14, { align: "center", size: 10 });
      // the polygon through the conjugates when they lie on a circle
      A.roots.forEach(([x, y], i) => { dot(k, X(x), Y(y), i === 0 ? 8 : 6.5, i === 0 ? C.accent : alpha(C.data, 0.85), i === 0 ? C.ink : C.data, 2); });
      label(k, A.name, X(A.roots[0][0]) + 10, Y(A.roots[0][1]) - 10, { size: 12, color: C.ink });
      label(k, a.w < 420 ? "α and its conjugates in ℂ" : "α (orange) and its conjugates (blue), in ℂ", a.x + 6, a.y + 14, { size: 12, color: C.ink });
      // the tower of fields with degrees
      const steps = A.tower.length, top = b.y + 30, bot = b.y + b.h - 30, xm = b.x + b.w / 2;
      const yAt = i => bot - (bot - top) * i / Math.max(1, steps - 1);
      for (let i = 0; i < steps; i++) {
        if (i) { k.strokeStyle = C.line; k.lineWidth = 2; k.beginPath(); k.moveTo(xm, yAt(i - 1) - 12); k.lineTo(xm, yAt(i) + 12); k.stroke(); label(k, `degree ${steps === 2 ? deg : 2}`, xm + 10, (yAt(i - 1) + yAt(i)) / 2 + 4, { size: 11 }); }
        k.fillStyle = C.panel; k.strokeStyle = i === steps - 1 ? C.accent : C.ink; k.lineWidth = 1.5;
        const w = 12 + 8 * A.tower[i].length; k.fillRect(xm - w / 2, yAt(i) - 12, w, 24); k.strokeRect(xm - w / 2, yAt(i) - 12, w, 24);
        label(k, A.tower[i], xm, yAt(i) + 4, { align: "center", size: 12, color: C.ink });
      }
      label(k, `[ℚ(α) : ℚ] = ${deg}`, b.x + 6, b.y + 14, { size: 12, color: C.ink });
      out.innerHTML = `α = ${A.name} has minimal polynomial <b>${A.poly}</b> over ℚ (monic, irreducible, α is a root), so [ℚ(α) : ℚ] = <b>${deg}</b>. Its roots, the conjugates of α, are the blue points. ` +
        (A.cons ? `The degree is a power of 2, and α is reached by a chain of square roots: it is <b>constructible</b> with ruler and compass.` : `A constructible number lies in a tower of degree-2 steps, so its degree is a power of 2. ${deg} is not: <b>not constructible</b>` + (S.a === "cbrt2" ? ` (the cube can't be doubled).` : S.a === "tri" ? ` (60° can't be trisected).` : ` (the regular heptagon can't be drawn).`));
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- fields · the finite field with q = pⁿ elements, as powers of a generator ----------
  // Elements are polynomials in α of degree < n over F_p; α is a root of a primitive polynomial, so α has order q − 1
  // and the nonzero elements sit on a circle as α⁰, α¹, …: multiplication turns the circle, addition is coefficientwise.
  const FF = {};
  const ffBuild = (p, n) => {
    const key = `${p},${n}`; if (FF[key]) return FF[key];
    const q = p ** n;
    const mulX = (v, f) => { const top = v[n - 1], w = [0, ...v.slice(0, n - 1)]; return w.map((c, i) => mod(c - top * f[i], p)); }; // x·v mod (xⁿ + Σ f_i xⁱ)
    for (let code = 0; code < p ** n; code++) {
      const f = [...Array(n)].map((_, i) => Math.floor(code / p ** i) % p); if (f[0] === 0) continue;
      const pw = []; let v = [1, ...Array(n - 1).fill(0)], ok = true;
      for (let e = 0; e < q - 1; e++) { pw.push(v); v = mulX(v, f); if (e < q - 2 && v.every((c, i) => c === (i === 0 ? 1 : 0))) { ok = false; break; } }
      if (!ok) continue;
      const idx = new Map(pw.map((w, e) => [w.join(","), e]));
      return (FF[key] = { p, n, q, f, pw, idx });
    }
  };
  const polyName = (v, x = "α") => { const t = []; v.forEach((c, i) => { if (c) t.push(i === 0 ? String(c) : `${c === 1 ? "" : c}${x}${i > 1 ? supS(i) : ""}`); }); return t.length ? t.join(" + ") : "0"; };
  const FFQ = { 4: [2, 2], 8: [2, 3], 9: [3, 2], 16: [2, 4], 25: [5, 2], 27: [3, 3] };
  L.register("pm-finitefield", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { q: 8, a: 3, b: 5 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const [p, n] = FFQ[S.q], F = ffBuild(p, n), q = F.q, m = q - 1, ea = S.a % m, eb = S.b % m;
      const { k, W, H } = shape(cv, 0.5, 1.1), narrow = W < 600;
      const R = Math.min(narrow ? W * 0.4 : W * 0.27, H * 0.38), cx = narrow ? W / 2 : W * 0.3, cy = narrow ? R + 34 : H / 2;
      const P = e => [cx + R * Math.sin(2 * Math.PI * e / m), cy - R * Math.cos(2 * Math.PI * e / m)];
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      const prod = (ea + eb) % m, sumV = F.pw[ea].map((c, i) => mod(c + F.pw[eb][i], p)), sumE = F.idx.get(sumV.join(","));
      // the product as a turn: arc from α^a by b steps
      k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 3; k.beginPath(); k.arc(cx, cy, R + 14, -Math.PI / 2 + 2 * Math.PI * ea / m, -Math.PI / 2 + 2 * Math.PI * (ea + eb) / m); k.stroke();
      const rr = m > 20 ? 9 : 12;
      for (let e = 0; e < m; e++) {
        const [x, y] = P(e), hit = e === ea || e === eb, isP = e === prod, isS = e === sumE;
        dot(k, x, y, rr, isP ? C.accent : isS ? C.data : hit ? alpha(C.ink, 0.85) : C.panel, isP ? C.accent : isS ? C.data : C.ink, 1.5);
        label(k, String(e), x, y + 0.5, { align: "center", base: "middle", size: m > 20 ? 9 : 11, color: hit || isP || isS ? C.panel : C.ink });
      }
      dot(k, cx, cy, rr, sumE === undefined ? C.data : C.panel, sumE === undefined ? C.data : C.muted, 1.5); label(k, "0", cx, cy + 0.5, { align: "center", base: "middle", size: 11, color: sumE === undefined ? C.panel : C.muted });
      label(k, `F${subS(q)}: point e is α${"ᵉ"}`, narrow ? 8 : 8, 16, { size: 12, color: C.ink });
      if (!narrow) {
        const lx = W * 0.6; let ly = 30;
        label(k, `α is a root of ${polyName([...F.f, 1].map((c, i) => i < n ? mod(-c, p) * 0 + c : c), "x").replace(/^/, "")}`, lx, ly, { size: 12, color: C.ink }); ly += 22;
        const show2 = (t, v, col) => { label(k, t, lx, ly, { size: 12, color: col }); label(k, `= ${polyName(v)}`, lx + 90, ly, { size: 12, color: col }); ly += 20; };
        show2(`α${supS(ea)}`, F.pw[ea], C.ink); show2(`α${supS(eb)}`, F.pw[eb], C.ink);
        ly += 6; show2(`product α${supS(prod)}`, F.pw[prod], C.accent); show2("sum", sumV, C.data);
        ly += 10; label(k, `the ${m} nonzero elements:`, lx, ly, { size: 11 }); ly += 16;
        label(k, `a cyclic group`, lx, ly, { size: 11 }); ly += 18;
        label(k, `every element has x${String(q).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("")} = x`, lx, ly, { size: 11 });
      }
      out.innerHTML = `F${subS(q)} = F${subS(p)}[x]/(${polyName([...F.f, 1], "x")}), with α = x. The ${m} nonzero elements are α⁰, …, α${supS(m - 1)} round the circle. ` +
        `Multiply by adding exponents (a turn): α${supS(ea)} · α${supS(eb)} = <b>α${supS(prod)}</b> = ${polyName(F.pw[prod])} (orange). ` +
        `Add coefficientwise mod ${p}: (${polyName(F.pw[ea])}) + (${polyName(F.pw[eb])}) = <b>${polyName(sumV)}</b>` + (sumE === undefined ? " = 0 (centre)." : ` = α${supS(sumE)} (blue).`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Galois theory · automorphisms permute the roots ----------
  // Roots of the chosen polynomial in the complex plane. The buttons apply generators of the Galois group: each label k moves
  // from root k to root g(k). The scene keeps the permutation built so far and the set of group elements reached.
  const GAL = {
    cubic: { name: "x³ − 2", order: 6, group: "S₃", roots: () => { const a = Math.cbrt(2); return [0, 1, 2].map(j => [a * Math.cos(2 * Math.PI * j / 3), a * Math.sin(2 * Math.PI * j / 3)]); },
      labels: ["∛2", "ω∛2", "ω²∛2"], gens: { s: [1, 2, 0], t: [0, 2, 1] }, gname: { s: "σ: ∛2 ↦ ω∛2, ω ↦ ω", t: "τ: complex conjugation" },
      note: "Every permutation of the 3 roots occurs: Gal = S₃, of order 6 = [ℚ(∛2, ω) : ℚ]." },
    quartic: { name: "x⁴ − 2", order: 8, group: "D₄", roots: () => { const a = Math.pow(2, 0.25); return [[a, 0], [0, a], [-a, 0], [0, -a]]; },
      labels: ["α", "iα", "−α", "−iα"], gens: { s: [1, 2, 3, 0], t: [0, 3, 2, 1] }, gname: { s: "r: α ↦ iα, i ↦ i", t: "s: complex conjugation" },
      note: "Only 8 of the 24 permutations occur: −α must stay opposite α, since (−α) = −1·α. The group is the symmetry group D₄ of the square the roots form." },
    v4: { name: "(x² − 2)(x² − 3)", order: 4, group: "V₄", roots: () => [[Math.SQRT2, 0], [-Math.SQRT2, 0], [Math.sqrt(3), 0], [-Math.sqrt(3), 0]],
      labels: ["√2", "−√2", "√3", "−√3"], gens: { s: [1, 0, 2, 3], t: [0, 1, 3, 2] }, gname: { s: "σ: √2 ↦ −√2", t: "τ: √3 ↦ −√3" },
      note: "Swapping √2 with √3 is not allowed: it would turn the true equation (√2)² = 2 into (√3)² = 2. Gal = V₄ = ℤ/2 × ℤ/2." },
    cyclo: { name: "x⁴ + x³ + x² + x + 1", order: 4, group: "C₄ ≅ (ℤ/5)ˣ", roots: () => [1, 2, 3, 4].map(k => [Math.cos(2 * Math.PI * k / 5), Math.sin(2 * Math.PI * k / 5)]),
      labels: ["ζ", "ζ²", "ζ³", "ζ⁴"], gens: { s: [1, 3, 0, 2], t: [3, 2, 1, 0] }, gname: { s: "σ: ζ ↦ ζ² (a generator)", t: "τ = σ²: ζ ↦ ζ⁴ = ζ̄" },
      note: "Roots of unity ζᵏ ↦ ζᵃᵏ: the group is (ℤ/5)ˣ, cyclic of order 4, generated by 2. Its subgroup {1, 4} fixes ζ + ζ⁴ = (−1 + √5)/2." },
    quintic: { name: "x⁵ − 4x + 2", order: 120, group: "S₅", roots: null,
      labels: ["r₁", "r₂", "r₃", "r₄", "r₅"], gens: { s: [1, 2, 3, 4, 0], t: [0, 1, 2, 4, 3] }, gname: { s: "a 5-cycle (exists: irreducible mod 3)", t: "τ: complex conjugation" },
      note: "Irreducible of degree 5 with exactly 3 real roots: Gal contains a 5-cycle and a transposition, so it is all of S₅, which is not solvable. No formula in radicals." },
  };
  // the roots of x⁵ − 4x + 2 (3 real, then a conjugate pair), by Durand–Kerner, ordered for the picture
  const quinticRoots = (() => {
    const cf = [1, 0, 0, 0, -4, 2], n = 5, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    const ev = z => cf.reduce((acc, c) => [mul(acc, z)[0] + c, mul(acc, z)[1]], [0, 0]);
    let z = Array.from({ length: n }, (_, k) => { const r = 1.2, t = 2 * Math.PI * k / n + 0.4; return [r * Math.cos(t), r * Math.sin(t)]; });
    for (let it = 0; it < 200; it++) z = z.map((zi, i) => {
      let d = [1, 0]; z.forEach((zj, j) => { if (j !== i) d = mul(d, [zi[0] - zj[0], zi[1] - zj[1]]); });
      const f = ev(zi), m = d[0] * d[0] + d[1] * d[1], q = [(f[0] * d[0] + f[1] * d[1]) / m, (f[1] * d[0] - f[0] * d[1]) / m];
      return [zi[0] - q[0], zi[1] - q[1]];
    });
    const re = z.filter(w => Math.abs(w[1]) < 1e-8).map(w => [w[0], 0]).sort((a, b) => a[0] - b[0]);
    const cx = z.filter(w => w[1] > 1e-8)[0];
    return [...re, cx, [cx[0], -cx[1]]];
  })();
  const cycles = p => {
    const seen = new Set(), out = [];
    p.forEach((_, i) => { if (seen.has(i)) return; const c = []; let j = i; while (!seen.has(j)) { seen.add(j); c.push(j + 1); j = p[j]; } if (c.length > 1) out.push("(" + c.join(" ") + ")"); });
    return out.length ? out.join("") : "identity";
  };
  L.register("pm-galois", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "quartic", perm: null, prev: null, t: 1, reached: null, last: "" };
    const reset = () => { const n = GAL[S.f].labels.length; S.perm = [...Array(n).keys()]; S.prev = S.perm.slice(); S.t = 1; S.reached = new Set([S.perm.join()]); S.last = ""; };
    const apply = g => { const P = GAL[S.f]; S.prev = S.perm.slice(); S.perm = S.perm.map(k => P.gens[g][k]); S.t = reduced() ? 1 : 0; S.reached.add(S.perm.join()); S.last = P.gname[g]; };
    reset();
    wire(root, S, { s: () => apply("s"), t: () => apply("t"), reset }, () => reset());
    function draw() {
      const P = GAL[S.f], R = P.roots ? P.roots() : quinticRoots, n = R.length;
      const { k, W, H } = shape(cv, 0.46, 0.95);
      const half = 2.05, sc = Math.min(W, H) / (2 * half + 0.5), cx = W / 2, cy = H / 2 + 8, X = x => cx + x * sc, Y = y => cy - y * sc;
      k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1;
      k.beginPath(); k.moveTo(X(-half), Y(0)); k.lineTo(X(half), Y(0)); k.moveTo(X(0), Y(-half)); k.lineTo(X(0), Y(half)); k.stroke();
      label(k, "Re", X(half) - 18, Y(0) - 6, { size: 11 }); label(k, "Im", X(0) + 6, Y(half) + 10, { size: 11 });
      if (S.f === "quartic" || S.f === "cyclo") { k.strokeStyle = alpha(C.accent, 0.35); k.lineWidth = 1.5; k.beginPath(); R.forEach(([x, y], i) => i ? k.lineTo(X(x), Y(y)) : k.moveTo(X(x), Y(y))); k.closePath(); k.stroke(); }
      R.forEach(([x, y], i) => { dot(k, X(x), Y(y), 6, alpha(C.accent, 0.25), C.accent, 1.5); label(k, P.labels[i], X(x) + 9, Y(y) + (y < -0.01 ? 16 : -9), { size: 12, color: C.muted }); });
      // label j (a token) sits on root perm[j]; animate from prev[j]
      const e = ease(Math.min(1, S.t));
      for (let j = 0; j < n; j++) {
        const a = R[S.prev[j]], b = R[S.perm[j]], x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e;
        dot(k, X(x), Y(y), 11, C.data, C.panel, 2);
        label(k, String(j + 1), X(x), Y(y) + 4, { size: 12, color: C.panel, align: "center" });
      }
      label(k, `roots of ${P.name}`, 8, 16, { size: 12, color: C.ink });
      out.innerHTML = `${S.last ? `Applied ${S.last}. ` : "Press σ and τ to apply automorphisms. "}The blue token k sits on the image of root k: the permutation so far is <b>${cycles(S.perm)}</b>. ` +
        `Elements reached: <b>${S.reached.size}</b> of |Gal| = ${P.order} (${P.group}). ${P.note}`;
    }
    return { el: root, tick(dt) { if (S.t < 1 && dt > 0) S.t = Math.min(1, S.t + dt / 650); draw(); } };
  });

  // ---------- Galois theory · the fundamental theorem: subgroups ↔ intermediate fields, inclusion reversed ----------
  // Two lattices at matching heights: subgroups of Gal(L/ℚ) with {1} at the top, intermediate fields with L at the top.
  // Click (or tap) a node to highlight it and its partner.
  const LAT = {
    cubic: { L: "ℚ(∛2, ω)", G: "S₃",
      nodes: [ { h: "{1}", f: "ℚ(∛2, ω)", o: 1, lv: 0, x: 0.5 },
        { h: "⟨τ⟩", f: "ℚ(∛2)", o: 2, lv: 1, x: 0.18 }, { h: "⟨σ²τ⟩", f: "ℚ(ω∛2)", o: 2, lv: 1, x: 0.39 }, { h: "⟨στ⟩", f: "ℚ(ω²∛2)", o: 2, lv: 1, x: 0.6 },
        { h: "⟨σ⟩ = A₃", f: "ℚ(ω)", o: 3, lv: 1.5, x: 0.86, normal: 1 }, { h: "S₃", f: "ℚ", o: 6, lv: 3, x: 0.5, normal: 1 } ],
      edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]] },
    quartic: { L: "ℚ(⁴√2, i)", G: "D₄",
      nodes: [ { h: "{1}", f: "ℚ(⁴√2, i)", o: 1, lv: 0, x: 0.5, normal: 1 },
        { h: "⟨s⟩", f: "ℚ(⁴√2)", o: 2, lv: 0.8, x: 0.08 }, { h: "⟨r²s⟩", f: "ℚ(i⁴√2)", o: 2, lv: 1.25, x: 0.29 }, { h: "⟨r²⟩", f: "ℚ(√2, i)", o: 2, lv: 0.8, x: 0.5, normal: 1 },
        { h: "⟨rs⟩", f: "ℚ((1+i)⁴√2)", o: 2, lv: 1.25, x: 0.71 }, { h: "⟨r³s⟩", f: "ℚ((1−i)⁴√2)", o: 2, lv: 0.8, x: 0.92 },
        { h: "⟨r², s⟩", f: "ℚ(√2)", o: 4, lv: 2, x: 0.22, normal: 1 }, { h: "⟨r⟩", f: "ℚ(i)", o: 4, lv: 2, x: 0.5, normal: 1 }, { h: "⟨r², rs⟩", f: "ℚ(i√2)", o: 4, lv: 2, x: 0.78, normal: 1 },
        { h: "D₄", f: "ℚ", o: 8, lv: 3, x: 0.5, normal: 1 } ],
      edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 6], [3, 6], [3, 7], [3, 8], [4, 8], [5, 8], [6, 9], [7, 9], [8, 9]] },
    v4: { L: "ℚ(√2, √3)", G: "V₄",
      nodes: [ { h: "{1}", f: "ℚ(√2, √3)", o: 1, lv: 0, x: 0.5, normal: 1 },
        { h: "⟨τ⟩", f: "ℚ(√2)", o: 2, lv: 1.5, x: 0.18, normal: 1 }, { h: "⟨στ⟩", f: "ℚ(√6)", o: 2, lv: 1.5, x: 0.5, normal: 1 }, { h: "⟨σ⟩", f: "ℚ(√3)", o: 2, lv: 1.5, x: 0.82, normal: 1 },
        { h: "V₄", f: "ℚ", o: 4, lv: 3, x: 0.5, normal: 1 } ],
      edges: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]] },
  };
  L.register("pm-galois-lattice", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { f: "quartic", sel: 1 };
    wire(root, S, {}, () => { S.sel = 1; });
    let hits = [];
    L.drag(cv, { hit: (x, y) => { const h = hits.find(q => Math.abs(q.x - x) < q.w / 2 + 4 && Math.abs(q.y - y) < 14); return h ? h.i : null; }, move: i => { S.sel = i; } });
    function draw() {
      const T = LAT[S.f], { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.8 });
      const Gord = T.nodes[T.nodes.length - 1].o, size = narrow ? 10 : 12; hits = [];
      const place = (p, n, side) => [p.x + 14 + n.x * (p.w - 28), p.y + 40 + (n.lv / 3) * (p.h - 66)];
      const drawLat = (p, side) => {
        const pos = T.nodes.map(n => place(p, n, side));
        const on = new Set([S.sel]);
        k.lineWidth = 1.4;
        T.edges.forEach(([i, j]) => { k.strokeStyle = alpha(C.muted, 0.6); k.beginPath(); k.moveTo(pos[i][0], pos[i][1]); k.lineTo(pos[j][0], pos[j][1]); k.stroke(); });
        T.nodes.forEach((n, i) => {
          const txt = side ? n.f : n.h, y = pos[i][1];
          k.font = `${size}px ${C.mono}`; const w = k.measureText(txt).width + 12;
          const x = Math.min(Math.max(pos[i][0], p.x + w / 2 + 2), p.x + p.w - w / 2 - 2);
          k.fillStyle = on.has(i) ? (side ? C.data : C.accent) : C.panel; k.strokeStyle = side ? C.data : C.accent; k.lineWidth = n.normal ? 2 : 1.2;
          k.setLineDash(n.normal ? [] : [4, 3]); k.beginPath(); k.roundRect ? k.roundRect(x - w / 2, y - 11, w, 22, 6) : k.rect(x - w / 2, y - 11, w, 22); k.fill(); k.stroke(); k.setLineDash([]);
          label(k, txt, x, y + 4, { size, color: on.has(i) ? C.panel : C.ink, align: "center" });
          hits.push({ i, x, y, w });
        });
      };
      drawLat(a, 0); drawLat(b, 1);
      label(k, `subgroups of Gal = ${T.G}`, a.x + 4, a.y + 14, { size: 12, color: C.ink });
      label(k, `fields between ℚ and ${T.L}`, b.x + 4, b.y + 14, { size: 12, color: C.ink });
      if (!narrow) label(k, "solid = normal subgroup / Galois over ℚ", a.x + 4, a.y + a.h - 4, { size: 11 });
      const n = T.nodes[S.sel], idx = Gord / n.o;
      out.innerHTML = `<b>${n.h}</b> (order ${n.o}) fixes exactly <b>${n.f}</b>. Degrees: [${T.L} : ${n.f}] = |H| = ${n.o} and [${n.f} : ℚ] = index = ${idx}. ` +
        (n.normal ? `H is normal, so ${n.f} is Galois over ℚ, with group Gal/H of order ${idx}.` : `H is not normal, so ${n.f} is not Galois over ℚ: it contains one root of the minimal polynomial of its generator but not the conjugates.`) +
        ` Bigger subgroup ↔ smaller field: the lattice turns upside down.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Modules · Smith normal form over ℤ by row and column operations ----------
  // Records every elementary operation, so the scene can step through them. Returns the steps and the final P (P·A·Q = D).
  function smithSteps(A0) {
    const A = A0.map(r => r.slice()), m = A.length, n = A[0].length, P = A.map((_, i) => A.map((_, j) => +(i === j)));
    const steps = [{ A: A.map(r => r.slice()), text: "start", hi: [] }];
    const rec = (text, hi) => steps.push({ A: A.map(r => r.slice()), text, hi });
    const R = i => `R${i + 1}`, Cc = j => `C${j + 1}`;
    const rswap = (i, j) => { if (i === j) return; [A[i], A[j]] = [A[j], A[i]]; [P[i], P[j]] = [P[j], P[i]]; rec(`swap ${R(i)} and ${R(j)}`, [["r", i], ["r", j]]); };
    const cswap = (i, j) => { if (i === j) return; A.forEach(r => { [r[i], r[j]] = [r[j], r[i]]; }); rec(`swap ${Cc(i)} and ${Cc(j)}`, [["c", i], ["c", j]]); };
    const radd = (i, j, q) => { if (!q) return; A[i] = A[i].map((a, c) => a - q * A[j][c]); P[i] = P[i].map((a, c) => a - q * P[j][c]); rec(`${R(i)} ← ${R(i)} ${q > 0 ? "−" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q) + "·"}${R(j)}`, [["r", i]]); };
    const cadd = (i, j, q) => { if (!q) return; A.forEach(r => { r[i] -= q * r[j]; }); rec(`${Cc(i)} ← ${Cc(i)} ${q > 0 ? "−" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q) + "·"}${Cc(j)}`, [["c", i]]); };
    for (let t = 0, guard = 0; t < Math.min(m, n) && guard < 400; t++) {
      let best = null;
      for (let i = t; i < m; i++) for (let j = t; j < n; j++) if (A[i][j] && (!best || Math.abs(A[i][j]) < best[0])) best = [Math.abs(A[i][j]), i, j];
      if (!best) break;
      rswap(t, best[1]); cswap(t, best[2]);
      while (guard++ < 400) {
        let done = true;
        for (let i = t + 1; i < m; i++) { radd(i, t, Math.floor(A[i][t] / A[t][t])); if (A[i][t]) done = false; }
        for (let j = t + 1; j < n; j++) { cadd(j, t, Math.floor(A[t][j] / A[t][t])); if (A[t][j]) done = false; }
        if (!done) {
          let b = null;
          for (let i = t; i < m; i++) if (A[i][t] && (!b || Math.abs(A[i][t]) < b[0])) b = [Math.abs(A[i][t]), i, t];
          for (let j = t; j < n; j++) if (A[t][j] && (!b || Math.abs(A[t][j]) < b[0])) b = [Math.abs(A[t][j]), t, j];
          rswap(t, b[1]); cswap(t, b[2]); continue;
        }
        let bad = null;
        for (let i = t + 1; i < m && !bad; i++) for (let j = t + 1; j < n; j++) if (A[i][j] % A[t][t]) { bad = i; break; }
        if (bad !== null) { radd(t, bad, -1); continue; }
        break;
      }
      if (A[t][t] < 0) { A[t] = A[t].map(a => -a); P[t] = P[t].map(a => -a); rec(`${R(t)} ← −${R(t)}`, [["r", t]]); }
    }
    const d = []; for (let i = 0; i < Math.min(m, n); i++) d.push(A[i][i]);
    return { steps, P, d, m, n };
  }
  const cyc = (d, m) => { const f = d.concat(Array(Math.max(0, m - d.length)).fill(0)).filter(x => x !== 1); return f.length ? f.map(x => x === 0 ? "ℤ" : `ℤ/${x}`).join(" ⊕ ") : "0"; };
  const SMITH = {
    a2: { A: [[2, 6], [4, 8]], note: "relations 2x + 4y = 0 and 6x + 8y = 0" },
    b3: { A: [[2, 4, 4], [-6, 6, 12], [10, -4, -16]], note: "three generators, three relations" },
    tri: { A: [[-1, 0, 1], [1, -1, 0], [0, 1, -1]], note: "∂₁ of a triangle: H₀ = ℤ³ / im ∂₁" },
    f6: { A: [[4, 6], [6, 4]], note: "the faded example in the text" },
  };
  L.register("pm-smith", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: "b3", i: 0 };
    let R = smithSteps(SMITH[S.m].A);
    wire(root, S, {
      step: () => { S.i = Math.min(R.steps.length - 1, S.i + 1); },
      back: () => { S.i = Math.max(0, S.i - 1); },
      end: () => { S.i = R.steps.length - 1; },
      reset: () => { S.i = 0; },
    }, () => { R = smithSteps(SMITH[S.m].A); S.i = 0; });
    function draw() {
      const { k, W, H } = shape(cv, 0.4, 0.95), narrow = W < 600;
      const st = R.steps[S.i], A = st.A, m = A.length, n = A[0].length, last = S.i === R.steps.length - 1;
      const areaW = narrow ? W - 40 : W * 0.5, cell = Math.min(64, areaW / n, (H - (narrow ? 150 : 70)) / m);
      const x0 = narrow ? (W - cell * n) / 2 : 40, y0 = 40;
      label(k, last ? "Smith normal form" : `step ${S.i} of ${R.steps.length - 1}`, x0, 22, { size: 12, color: C.ink });
      st.hi.forEach(([t, i]) => { k.fillStyle = alpha(C.accent, 0.14); t === "r" ? k.fillRect(x0, y0 + i * cell, n * cell, cell) : k.fillRect(x0 + i * cell, y0, cell, m * cell); });
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        const v = A[i][j], diag = i === j, settled = diag && (last || (i < m - 1 && A[i].every((x, c) => c === i || !x) && A.every((r, c) => c === i || !r[i])));
        if (diag && v && settled) { k.fillStyle = alpha(C.data, 0.16); k.fillRect(x0 + j * cell + 3, y0 + i * cell + 3, cell - 6, cell - 6); }
        label(k, String(v), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell + 5, { size: Math.min(18, cell * 0.36), color: v ? C.ink : alpha(C.muted, 0.7), align: "center" });
      }
      k.strokeStyle = C.ink; k.lineWidth = 1.5;
      [[x0 - 2, 1], [x0 + n * cell + 2, -1]].forEach(([x, s]) => { k.beginPath(); k.moveTo(x + 6 * s, y0); k.lineTo(x, y0); k.lineTo(x, y0 + m * cell); k.lineTo(x + 6 * s, y0 + m * cell); k.stroke(); });
      const tx = narrow ? 16 : x0 + n * cell + 40, ty = narrow ? y0 + m * cell + 34 : 60;
      label(k, st.text === "start" ? SMITH[S.m].note : st.text, tx, ty, { size: narrow ? 12 : 14, color: C.accent });
      if (last) {
        label(k, `d = (${R.d.join(", ")})`, tx, ty + 30, { size: 13, color: C.ink });
        label(k, `ℤ${"⁰¹²³⁴⁵"[R.m]} / (columns) ≅ ${cyc(R.d, R.m)}`, tx, ty + 56, { size: 13, color: C.ink });
      } else label(k, "press step: row and column operations over ℤ", tx, ty + 30, { size: 12 });
      out.innerHTML = last
        ? `Done in ${R.steps.length - 1} operations: <b>diag(${R.d.join(", ")})</b>, each entry dividing the next. Row operations change the generators and column operations change the relations, so the group ℤ<sup>${R.m}</sup> / (column span) is <b>${cyc(R.d, R.m)}</b>. Check: d₁ is the gcd of all entries, and d₁d₂⋯d<sub>k</sub> is the gcd of the k × k minors, which the operations do not change.`
        : `Step ${S.i}: <b>${st.text === "start" ? "the relation matrix" : st.text}</b>. The rule: move the smallest nonzero entry to the pivot, clear its row and column by division with remainder, repeat until the pivot divides everything left, then move on.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Modules · ℤ² modulo the lattice spanned by the columns of a 2 × 2 matrix ----------
  L.register("pm-zlattice", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 2, b: 1, c: 0, d: 3 };
    knobs(root, S, 0);
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.15), narrow = W < 600;
      const M = [[S.a, S.b], [S.c, S.d]], R = smithSteps(M), P = R.P, [d1, d2] = R.d, det = S.a * S.d - S.b * S.c;
      const side = narrow ? Math.min(W - 24, H - 24) : Math.min(H - 24, W * 0.6), span = 6.5, s = side / (2 * span);
      const ox = narrow ? (W - side) / 2 : 12, oy = 12, X = x => ox + side / 2 + x * s, Y = y => oy + side / 2 - y * s;
      const K = 6, cls = (x, y) => {
        const u = P[0][0] * x + P[0][1] * y, v = P[1][0] * x + P[1][1] * y;
        const a = d1 ? mod(u, d1) : mod(u, K), b = d2 ? mod(v, d2) : mod(v, K);
        return a * (d2 || K) + b;
      };
      const ncls = (d1 || K) * (d2 || K);
      const col = i => `hsl(${Math.round((i * 137.508) % 360)}, 55%, 52%)`;
      k.save(); k.beginPath(); k.rect(ox, oy, side, side); k.clip();
      k.strokeStyle = alpha(C.line, 0.6); k.lineWidth = 1;
      k.beginPath(); k.moveTo(X(-span), Y(0)); k.lineTo(X(span), Y(0)); k.moveTo(X(0), Y(-span)); k.lineTo(X(0), Y(span)); k.stroke();
      if (det) { k.fillStyle = alpha(C.accent, 0.12); k.beginPath(); k.moveTo(X(0), Y(0)); k.lineTo(X(S.a), Y(S.c)); k.lineTo(X(S.a + S.b), Y(S.c + S.d)); k.lineTo(X(S.b), Y(S.d)); k.closePath(); k.fill(); k.strokeStyle = alpha(C.accent, 0.7); k.stroke(); }
      const r = Math.max(2.5, Math.min(6, s * 0.2)), zero = cls(0, 0);
      for (let x = -Math.ceil(span); x <= Math.ceil(span); x++) for (let y = -Math.ceil(span); y <= Math.ceil(span); y++) {
        const c = cls(x, y); dot(k, X(x), Y(y), c === zero ? r + 1.5 : r, ncls > 1 ? col(c) : C.data, c === zero ? C.ink : null, 1.5);
      }
      k.restore();
      if (S.a || S.c) L.arrow(k, X(0), Y(0), X(S.a), Y(S.c), C.ink, 2.2);
      if (S.b || S.d) L.arrow(k, X(0), Y(0), X(S.b), Y(S.d), C.ink, 2.2);
      label(k, "v₁", X(S.a) + 6, Y(S.c) - 6, { size: 12, color: C.ink }); label(k, "v₂", X(S.b) + 6, Y(S.d) - 6, { size: 12, color: C.ink });
      k.strokeStyle = alpha(C.line, 0.9); k.strokeRect(ox, oy, side, side);
      const grp = cyc(R.d, 2);
      if (!narrow) {
        const x0 = ox + side + 28;
        [["v₁ = (a, c)", `(${S.a}, ${S.c})`], ["v₂ = (b, d)", `(${S.b}, ${S.d})`], ["det", det], ["Smith form", `diag(${d1}, ${d2})`], ["cosets", det ? Math.abs(det) : "∞"], ["ℤ² / ⟨v₁, v₂⟩", grp]].forEach(([t, v], i) => {
          label(k, t, x0, 36 + i * 26, { size: 12 }); label(k, String(v), W - 12, 36 + i * 26, { size: 13, color: C.ink, align: "right" }); });
        label(k, "ringed: the lattice ⟨v₁, v₂⟩ itself", x0, 36 + 6 * 26 + 8, { size: 11 });
      }
      out.innerHTML = `v₁ = (${S.a}, ${S.c}), v₂ = (${S.b}, ${S.d}). Points of ℤ² get the same colour when they differ by an integer combination of v₁ and v₂; the ringed points are that sublattice. ` +
        (det ? `There are |det| = <b>${Math.abs(det)}</b> colours, one lattice point of each in the shaded parallelogram (counting it half-open), and the Smith form diag(${d1}, ${d2}) says ℤ² / ⟨v₁, v₂⟩ ≅ <b>${grp}</b>${d1 === 1 ? ", a cyclic group" : ""}.`
             : `det = 0, so v₁ and v₂ span at most a line and there are infinitely many cosets: ℤ² / ⟨v₁, v₂⟩ ≅ <b>${grp}</b> (colours repeat with period ${K} along the free direction).`);
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Representation theory · a symmetry group acting on a polygon, as matrices ----------
  L.register("pm-rep-act", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { g: "s3", M: [1, 0, 0, 1], prev: [1, 0, 0, 1], op: null, t: 1, word: "" };
    const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
    const nOf = () => S.g === "s3" ? 3 : 4;
    const rot = th => [Math.cos(th), -Math.sin(th), Math.sin(th), Math.cos(th)], REF = [1, 0, 0, -1];
    const apply = op => { S.prev = S.M; S.op = op; S.t = reduced() ? 1 : 0; S.M = mul(op === "r" ? rot(2 * Math.PI / nOf()) : REF, S.M).map(v => Math.round(v * 1e9) / 1e9); S.word = (op + S.word).slice(0, 12); };
    wire(root, S, { r: () => apply("r"), s: () => apply("s"), reset: () => { S.M = S.prev = [1, 0, 0, 1]; S.t = 1; S.word = ""; } }, () => { S.M = S.prev = [1, 0, 0, 1]; S.t = 1; S.word = ""; });
    function draw() {
      const n = nOf(), { k, a, b, narrow } = panes(cv, { frac: 0.46, wide: 0.46, narrow: 1.5 });
      const f = ease(Math.min(1, S.t));
      const shown = S.t >= 1 || !S.op ? S.M : mul(S.op === "r" ? rot(2 * Math.PI / n * f) : [1, 0, 0, 1 - 2 * f], S.prev);
      const cx = a.x + a.w / 2, cy = a.y + a.h / 2 + 6, R = Math.min(a.w, a.h) * 0.34;
      const V = i => [Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n)];
      const at = (A, v) => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]];
      const px = v => [cx + R * v[0], cy - R * v[1]];
      k.setLineDash([4, 4]); k.strokeStyle = alpha(C.muted, 0.6); k.lineWidth = 1;
      k.beginPath(); k.moveTo(cx - R * 1.25, cy); k.lineTo(cx + R * 1.25, cy); k.stroke(); k.setLineDash([]);
      label(k, "mirror", cx - R * 1.25, cy - 6, { size: 10 });
      k.fillStyle = alpha(C.accent, 0.12); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      for (let i = 0; i < n; i++) { const [x, y] = px(at(shown, V(i))); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.closePath(); k.fill(); k.stroke();
      for (let i = 0; i < n; i++) { const [x, y] = px(V(i)); dot(k, x, y, 15, null, alpha(C.line, 0.9), 1); }
      for (let i = 0; i < n; i++) { const [x, y] = px(at(shown, V(i))); dot(k, x, y, 13, C.data, C.panel, 2); label(k, String(i + 1), x, y + 4, { size: 12, color: C.panel, align: "center" }); }
      label(k, S.word ? `g = ${S.word.split("").join("·")}` : "g = e", a.x + 4, a.y + 16, { size: 12, color: C.ink });
      // the matrices
      const perm = []; for (let i = 0; i < n; i++) { const w = at(S.M, V(i)); let j = 0, bd = 9; for (let q = 0; q < n; q++) { const v = V(q), d = Math.hypot(v[0] - w[0], v[1] - w[1]); if (d < bd) { bd = d; j = q; } } perm.push(j); }
      const fixed = perm.filter((j, i) => i === j).length, chiStd = S.M[0] + S.M[3];
      const f2 = v => { const r = Math.round(v * 1000) / 1000; return Math.abs(r - Math.round(r)) < 1e-6 ? String(Math.round(r)) : (Math.abs(Math.abs(r) - 0.866) < 0.001 ? (r < 0 ? "−" : "") + "√3/2" : (r < 0 ? "−" : "") + fmtP(Math.abs(r))); };
      const fmtP = v => Math.abs(v - 0.5) < 1e-6 ? "1/2" : v.toFixed(2);
      const bx = b.x + (narrow ? 8 : 4), by = b.y + 18, cs = narrow ? 26 : 30;
      label(k, "2-dimensional: ρ(g)", bx, by, { size: 12, color: C.ink });
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([i, j]) => label(k, f2(S.M[2 * i + j]).replace("-", "−"), bx + 34 + j * 66, by + 30 + i * 26, { size: 13, color: C.ink, align: "center" }));
      k.strokeStyle = C.ink; k.lineWidth = 1.3; [[bx + 6, 1], [bx + 128, -1]].forEach(([x, s]) => { k.beginPath(); k.moveTo(x + 5 * s, by + 12); k.lineTo(x, by + 12); k.lineTo(x, by + 62); k.lineTo(x + 5 * s, by + 62); k.stroke(); });
      label(k, `trace = ${f2(chiStd).replace("-", "−")}`, bx + 148, by + 42, { size: 12, color: C.accent });
      const py = by + 92;
      label(k, `permutation of the ${n} vertices`, bx, py, { size: 12, color: C.ink });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const on = perm[j] === i; k.fillStyle = on ? (i === j ? C.accent : C.data) : alpha(C.line, 0.35); k.fillRect(bx + 8 + j * cs, py + 12 + i * cs, cs - 4, cs - 4); }
      label(k, `trace = ${fixed}`, bx + 20 + n * cs, py + 12 + n * cs / 2, { size: 12, color: C.accent });
      label(k, "(fixed vertices)", bx + 20 + n * cs, py + 28 + n * cs / 2, { size: 10 });
      const extra = fixed - 1 - Math.round(chiStd);
      out.innerHTML = `g = ${S.word ? S.word.split("").join("·") : "e"} acts on the plane by ρ(g), with trace <b>${f2(chiStd).replace("-", "−")}</b>, and on ℂ<sup>${n}</sup> by permuting the vertices, with trace = number of fixed vertices = <b>${fixed}</b>. ` +
        (S.g === "s3" ? `For every g, ${fixed} = 1 + (${f2(chiStd).replace("-", "−")}): the permutation representation is the trivial one (the line through (1, 1, 1)) plus the 2-dimensional one (the plane x + y + z = 0).`
          : `Here ${fixed} = 1 + (${f2(chiStd).replace("-", "−")}) + (${extra < 0 ? "−1" : extra}): the permutation representation of the square's symmetries is trivial + the 2-dimensional one + a 1-dimensional character that is −1 on the rotations by 90° and the edge reflections.`) +
        ` Press r and s: the traces depend only on the conjugacy class of g.`;
    }
    return { el: root, tick(dt) { if (S.t < 1 && dt > 0) S.t = Math.min(1, S.t + dt / 450); draw(); } };
  });

  // ---------- Representation theory · character tables, orthogonality and decomposition ----------
  const W3 = [-0.5, Math.sqrt(3) / 2], W3b = [-0.5, -Math.sqrt(3) / 2];
  const CHT = {
    s3: { name: "S₃", order: 6, cls: ["e", "(12)", "(123)"], size: [1, 3, 2], irr: ["1", "sgn", "ρ"], rows: [[1, 1, 1], [1, -1, 1], [2, 0, -1]], perm: [3, 1, 0], permName: "on 3 points", std: 2 },
    d4: { name: "D₄", order: 8, cls: ["e", "r²", "r", "s", "rs"], size: [1, 1, 2, 2, 2], irr: ["1", "χ₂", "χ₃", "χ₄", "ρ"], rows: [[1, 1, 1, 1, 1], [1, 1, 1, -1, -1], [1, 1, -1, 1, -1], [1, 1, -1, -1, 1], [2, -2, 0, 0, 0]], perm: [4, 0, 0, 2, 0], permName: "on the 4 vertices", std: 4 },
    q8: { name: "Q₈", order: 8, cls: ["1", "−1", "±i", "±j", "±k"], size: [1, 1, 2, 2, 2], irr: ["1", "χ_i", "χ_j", "χ_k", "ρ"], rows: [[1, 1, 1, 1, 1], [1, 1, 1, -1, -1], [1, 1, -1, 1, -1], [1, 1, -1, -1, 1], [2, -2, 0, 0, 0]], perm: [4, 4, 0, 0, 0], permName: "on the 4 cosets of {±1}", std: 4 },
    a4: { name: "A₄", order: 12, cls: ["e", "(12)(34)", "(123)", "(132)"], size: [1, 3, 4, 4], irr: ["1", "χ_ω", "χ_ω²", "ρ"], rows: [[1, 1, 1, 1], [1, 1, W3, W3b], [1, 1, W3b, W3], [3, -1, 0, 0]], perm: [4, 0, 1, 1], permName: "on 4 points", std: 3 },
    s4: { name: "S₄", order: 24, cls: ["e", "(12)", "(12)(34)", "(123)", "(1234)"], size: [1, 6, 3, 8, 6], irr: ["1", "sgn", "ρ₂", "ρ₃", "ρ₃′"], rows: [[1, 1, 1, 1, 1], [1, -1, 1, 1, -1], [2, 0, 2, -1, 0], [3, 1, -1, 0, -1], [3, -1, -1, 0, 1]], perm: [4, 2, 0, 1, 0], permName: "on 4 points", std: 3 },
  };
  const cx_ = v => Array.isArray(v) ? v : [v, 0];
  const cfmt = v => { const [re, im] = cx_(v); if (Math.abs(im) < 1e-9) return String(Math.round(re)).replace("-", "−"); return Math.abs(re + 0.5) < 1e-9 ? (im > 0 ? "ω" : "ω²") : `${re.toFixed(2)}${im < 0 ? "−" : "+"}${Math.abs(im).toFixed(2)}i`; };
  L.register("pm-chartable", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { g: "s4", rep: "perm", sel: [3, 3] };
    wire(root, S, {}, key => { if (key === "g") S.sel = [CHT[S.g].std, CHT[S.g].std]; });
    let hits = [];
    cv.style.cursor = "pointer";
    cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(), y = e.clientY - r.top, h = hits.find(q => y > q.y0 && y < q.y1); if (h) S.sel = [S.sel[1], h.i]; });
    const inner = (T, u, v) => { let re = 0, im = 0; T.size.forEach((s, c) => { const [a, b] = cx_(u[c]), [p, q] = cx_(v[c]); re += s * (a * p + b * q); im += s * (b * p - a * q); }); return [re / T.order, im / T.order]; };
    function draw() {
      const T = CHT[S.g], nc = T.cls.length, { k, W, H } = shape(cv, 0.42, 1.0), narrow = W < 600;
      const repChar = S.rep === "reg" ? T.cls.map((_, i) => i ? 0 : T.order) : S.rep === "perm" ? T.perm : T.rows[T.std].map(v => { const [a, b] = cx_(v); return a * a + b * b; });
      const mult = T.rows.map(r => Math.round(inner(T, repChar, r)[0] * 1000) / 1000);
      const left = narrow ? 50 : 90, colW = Math.min(narrow ? (W - left - 46) / nc : 96, 110), rowH = narrow ? 30 : 32, top = 46, fs = narrow ? 11 : 13;
      const mx = left + nc * colW + (narrow ? 22 : 40);
      T.cls.forEach((c, j) => { label(k, c, left + (j + 0.5) * colW, top - 22, { size: narrow ? 9 : fs, color: C.ink, align: "center" }); label(k, `×${T.size[j]}`, left + (j + 0.5) * colW, top - 6, { size: 10, align: "center" }); });
      label(k, "mult.", mx, top - 6, { size: 10, align: "center" });
      hits = [];
      T.rows.forEach((r, i) => {
        const y = top + i * rowH, on = S.sel.includes(i);
        if (on) { k.fillStyle = alpha(S.sel[1] === i ? C.accent : C.data, 0.16); k.fillRect(4, y + 2, mx - 16, rowH - 4); }
        label(k, T.irr[i], 10, y + rowH / 2 + 5, { size: fs, color: C.ink });
        r.forEach((v, j) => label(k, cfmt(v), left + (j + 0.5) * colW, y + rowH / 2 + 5, { size: fs + 1, color: C.ink, align: "center" }));
        label(k, String(mult[i]), mx, y + rowH / 2 + 5, { size: fs + 1, color: mult[i] ? C.accent : alpha(C.muted, 0.7), align: "center" });
        hits.push({ i, y0: y, y1: y + rowH });
      });
      const yr = top + T.rows.length * rowH + 10;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.moveTo(4, yr - 4); k.lineTo(mx + 16, yr - 4); k.stroke();
      const rn = S.rep === "reg" ? "regular" : S.rep === "perm" ? "perm." : `${T.irr[T.std]}⊗${T.irr[T.std]}`;
      label(k, rn, 10, yr + rowH / 2 + 5, { size: fs, color: C.accent });
      repChar.forEach((v, j) => label(k, cfmt(v), left + (j + 0.5) * colW, yr + rowH / 2 + 5, { size: fs + 1, color: C.accent, align: "center" }));
      const [a, b2] = S.sel, ip = inner(T, T.rows[b2], T.rows[a]);
      label(k, `⟨${T.irr[b2]}, ${T.irr[a]}⟩ = ${cfmt([Math.round(ip[0] * 1e6) / 1e6, Math.round(ip[1] * 1e6) / 1e6])}`, 10, yr + rowH + 34, { size: 13, color: C.ink });
      const sumsq = T.rows.reduce((s, r) => s + cx_(r[0])[0] ** 2, 0);
      if (!narrow) label(k, `Σ (dim)² = ${T.rows.map(r => cx_(r[0])[0] + "²").join(" + ")} = ${sumsq} = |G|`, W - 12, yr + rowH + 34, { size: 12, align: "right" });
      const parts = mult.map((m, i) => m ? (m === 1 ? T.irr[i] : `${m}·${T.irr[i]}`) : null).filter(Boolean).join(" ⊕ ");
      out.innerHTML = `Character table of ${T.name} (order ${T.order}): ${nc} conjugacy classes, so ${nc} irreducible characters. Tap two rows: ⟨${T.irr[b2]}, ${T.irr[a]}⟩ = (1/|G|) Σ |class| χ·ψ̄ = <b>${cfmt([Math.round(ip[0] * 1e6) / 1e6, Math.round(ip[1] * 1e6) / 1e6])}</b> (1 for a row with itself, 0 otherwise). ` +
        `The bottom row is the ${S.rep === "reg" ? "regular representation" : S.rep === "perm" ? `permutation representation ${T.permName}` : `tensor square of ${T.irr[T.std]}`}; taking its inner product with each row gives the multiplicities: it is <b>${parts}</b>.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Lie groups · 3×3 rotation helpers ----------
  const m3 = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const mv3 = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const rotAx = (ax, t) => { const c = Math.cos(t), s = Math.sin(t);
    return ax === 0 ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === 1 ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  const f3 = v => (Math.abs(v) < 5e-5 ? 0 : v).toFixed(4).replace("-", "−");

  // ---------- Lie groups · the bracket as the group commutator of two small rotations ----------
  const PAIRS = { xy: [0, 1, 2], yz: [1, 2, 0], zx: [2, 0, 1] };
  L.register("pm-liebracket", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eps: 0.3, pair: "xy", yaw: -0.6, pitch: 0.35 };
    knobs(root, S, 2);
    wire(root, S, {}, () => {});
    let G = null;
    L.drag(cv, { hit: (x, y) => (G && Math.hypot(x - G.cx, y - G.cy) < G.R * 1.1) ? { x, y, yaw: S.yaw, pitch: S.pitch } : null,
      move: (h, x, y) => { S.yaw = h.yaw + (x - h.x) / 120; S.pitch = Math.max(-1.2, Math.min(1.2, h.pitch + (y - h.y) / 120)); h.x = x; h.y = y; h.yaw = S.yaw; h.pitch = S.pitch; } });
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.55, wide: 0.48, narrow: 1.7 });
      const [ia, ib, ic] = PAIRS[S.pair], eps = S.eps, names = ["x", "y", "z"];
      const R = Math.min(a.w, a.h) * 0.4, cx = a.x + a.w / 2, cy = a.y + a.h / 2;
      G = { cx, cy, R };
      const V = m3(rotAx(0, S.pitch), rotAx(2, S.yaw));
      const P = v => { const w = mv3(V, v); return [cx + R * w[0], cy - R * w[2], w[1]]; };
      // sphere, equator and meridians
      k.fillStyle = alpha(C.data, 0.05); k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1.2; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.fill(); k.stroke();
      const circ = (f, col, lw, dashBack = true) => { let prev = null; for (let i = 0; i <= 96; i++) { const q = P(f(2 * Math.PI * i / 96)); if (prev) { k.strokeStyle = q[2] > 0 && dashBack ? alpha(col, 0.25) : col; k.lineWidth = lw; k.beginPath(); k.moveTo(prev[0], prev[1]); k.lineTo(q[0], q[1]); k.stroke(); } prev = q; } };
      circ(t => [Math.cos(t), Math.sin(t), 0], alpha(C.line, 0.9), 1);
      circ(t => [Math.cos(t), 0, Math.sin(t)], alpha(C.line, 0.7), 1);
      circ(t => [0, Math.cos(t), Math.sin(t)], alpha(C.line, 0.7), 1);
      // axes
      [0, 1, 2].forEach(i => { const e = [0, 0, 0]; e[i] = 1.25; const [x1, y1] = P(e), [x0, y0] = P([0, 0, 0]); const on = i === ia || i === ib;
        L.arrow(k, x0, y0, x1, y1, on ? (i === ia ? C.accent : C.data) : i === ic ? C.ink : alpha(C.muted, 0.7), on || i === ic ? 1.8 : 1.2, 7);
        label(k, names[i], x1 + 6, y1 - 4, { size: 12, color: C.ink }); });
      // the four moves
      const p0 = (() => { const v = [0.45, -0.55, 0.7], n = Math.hypot(...v); return v.map(x => x / n); })();
      const moves = [[ia, eps], [ib, eps], [ia, -eps], [ib, -eps]];
      let p = p0; const pts = [p0];
      moves.forEach(([ax, t], mi) => { const col = ax === ia ? C.accent : C.data; let prev = P(p);
        for (let j = 1; j <= 30; j++) { const q = mv3(rotAx(ax, t * j / 30), p), sp = P(q);
          k.strokeStyle = sp[2] > 0 ? alpha(col, 0.35) : col; k.lineWidth = 2.4; k.setLineDash(t < 0 ? [5, 3] : []); k.beginPath(); k.moveTo(prev[0], prev[1]); k.lineTo(sp[0], sp[1]); k.stroke(); prev = sp; }
        k.setLineDash([]); p = mv3(rotAx(ax, t), p); pts.push(p); });
      const s0 = P(p0), s4 = P(p);
      dot(k, s0[0], s0[1], 6, C.ink, C.panel, 2); dot(k, s4[0], s4[1], 6, C.bad, C.panel, 2);
      k.strokeStyle = C.bad; k.lineWidth = 2; k.beginPath(); k.moveTo(s0[0], s0[1]); k.lineTo(s4[0], s4[1]); k.stroke();
      // numbers: commutator matrix vs exp(eps^2 [X, Y])
      const Cm = m3(m3(rotAx(ib, -eps), rotAx(ia, -eps)), m3(rotAx(ib, eps), rotAx(ia, eps)));
      const ang = Math.acos(Math.max(-1, Math.min(1, (Cm[0][0] + Cm[1][1] + Cm[2][2] - 1) / 2)));
      const axv = [Cm[2][1] - Cm[1][2], Cm[0][2] - Cm[2][0], Cm[1][0] - Cm[0][1]], axn = Math.hypot(...axv) || 1;
      const gap = Math.hypot(p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]);
      const ez = [0, 0, 0]; ez[ic] = 1; const cr = [ez[1] * p0[2] - ez[2] * p0[1], ez[2] * p0[0] - ez[0] * p0[2], ez[0] * p0[1] - ez[1] * p0[0]], pred = eps * eps * Math.hypot(...cr);
      const rows = [["ε", eps.toFixed(2)], ["gap |p₄ − p₀|", gap.toFixed(4)], ["ε² |e" + names[ic] + " × p₀|", pred.toFixed(4)], ["net rotation angle", ang.toFixed(4)], ["ε²", (eps * eps).toFixed(4)],
        ["net axis", `(${axv.map(v => f3(v / axn).replace(/0+$/, "").replace(/\.$/, "")).join(", ")})`]];
      const x0 = b.x + 8; let y0 = b.y + (narrow ? 16 : 30);
      rows.forEach(([t, v]) => { label(k, t, x0, y0, { size: 12 }); label(k, v, b.x + b.w - 8, y0, { size: 13, color: C.ink, align: "right" }); y0 += narrow ? 22 : 26; });
      label(k, `[L${names[ia]}, L${names[ib]}] = L${names[ic]}`, x0, y0 + 10, { size: 14, color: C.accent });
      out.innerHTML = `Start at the black point, rotate by ε about ${names[ia]} (orange), by ε about ${names[ib]} (blue), then undo both in the same order (dashed). In a commutative group you would be back where you started. ` +
        `Here you miss by the red gap, ${gap.toFixed(4)}, close to ε²|e${names[ic]} × p₀| = ${pred.toFixed(4)}: the four moves compose to a rotation by about ε² about the ${names[ic]}-axis (up to sign), because ` +
        `e<sup>−εY</sup>e<sup>−εX</sup>e<sup>εY</sup>e<sup>εX</sup> = exp(ε²[Y, X] + O(ε³)) and [L${names[ia]}, L${names[ib]}] = L${names[ic]}. Shrink ε: the ratio of gap to ε² settles. Drag the sphere to turn it.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Lie groups · SU(2) double covers SO(3): rotate by θ, the spinor turns by θ/2 ----------
  L.register("pm-spin", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { th: 1.2 * Math.PI, target: null };
    const show = knobs(root, S, 2);
    wire(root, S, { turn: () => { S.target = Math.min(4 * Math.PI, S.th + 2 * Math.PI); if (reduced()) { S.th = S.target; S.target = null; } }, reset: () => { S.th = 0; S.target = null; show(); } }, () => {});
    const out_th = root.querySelector("[data-out=th]");
    function draw() {
      const { k, a, b, narrow } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.5 });
      const th = S.th; if (out_th) out_th.textContent = `${(th / Math.PI).toFixed(2)}π`;
      // left: the object, a plate seen from above rotating about z
      const R = Math.min(a.w, a.h) * 0.36, cx = a.x + a.w / 2, cy = a.y + a.h / 2 + 8;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R * 1.15, 0, 2 * Math.PI); k.stroke();
      const rot = (x, y) => [cx + x * Math.cos(th) - y * Math.sin(th), cy - (x * Math.sin(th) + y * Math.cos(th))];
      k.fillStyle = alpha(C.accent, 0.16); k.strokeStyle = C.accent; k.lineWidth = 2; k.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], i) => { const [u, v] = rot(x * R * 0.6, y * R * 0.6); i ? k.lineTo(u, v) : k.moveTo(u, v); }); k.closePath(); k.fill(); k.stroke();
      { const [x0, y0] = rot(0, 0), [x1, y1] = rot(R * 0.95, 0); L.arrow(k, x0, y0, x1, y1, C.accent, 2.4, 9); }
      label(k, "rotation R(θ) ∈ SO(3), about z", a.x + 6, a.y + 16, { size: 11 });
      // turns counter: the arc swept
      k.strokeStyle = alpha(C.accent, 0.5); k.lineWidth = 3; k.beginPath(); for (let i = 0; i <= 120; i++) { const t = th * i / 120, r = R * (1.2 + 0.07 * t / (2 * Math.PI)); const x = cx + r * Math.cos(t), y = cy - r * Math.sin(t); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
      // right: the SU(2) element e^{−iθσz/2} = diag(e^{−iθ/2}, e^{iθ/2}); its top-left entry on the unit circle
      const r2 = Math.min(b.w, b.h) * 0.3, bx = b.x + b.w / 2, by = b.y + b.h / 2 + (narrow ? 0 : 8);
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.beginPath(); k.arc(bx, by, r2, 0, 2 * Math.PI); k.stroke();
      k.beginPath(); k.moveTo(bx - r2 * 1.2, by); k.lineTo(bx + r2 * 1.2, by); k.moveTo(bx, by - r2 * 1.2); k.lineTo(bx, by + r2 * 1.2); k.stroke();
      label(k, "1", bx + r2 + 4, by - 4, { size: 11 }); label(k, "−1", bx - r2 - 18, by - 4, { size: 11 });
      const z = [Math.cos(-th / 2), Math.sin(-th / 2)];
      k.strokeStyle = alpha(C.data, 0.5); k.lineWidth = 3; k.beginPath(); for (let i = 0; i <= 120; i++) { const t = -th / 2 * i / 120, x = bx + r2 * 1.08 * Math.cos(t), y = by - r2 * 1.08 * Math.sin(t); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
      L.arrow(k, bx, by, bx + r2 * z[0], by - r2 * z[1], C.data, 2.4, 9);
      label(k, "U(θ) = diag(e^{−iθ/2}, e^{iθ/2}) ∈ SU(2)".replace("e^{−iθ/2}", "e⁻ⁱᶿᐟ²").replace("e^{iθ/2}", "eⁱᶿᐟ²"), b.x + 6, b.y + 16, { size: 11 });
      const turns = th / (2 * Math.PI), Rid = Math.abs(Math.cos(th) - 1) < 1e-3, Usign = Math.cos(th / 2);
      const st = Math.abs(Usign - 1) < 1e-3 ? "U = +I" : Math.abs(Usign + 1) < 1e-3 ? "U = −I" : "";
      label(k, `θ = ${(th / Math.PI).toFixed(2)}π  (${turns.toFixed(2)} turns)`, a.x + 6, a.y + a.h - 8, { size: 12, color: C.ink });
      if (st) label(k, (Rid ? "R = I,  " : "") + st, b.x + 6, b.y + b.h - 8, { size: 13, color: st === "U = −I" ? C.bad : C.good });
      out.innerHTML = `Rotating by θ about z is R(θ) in SO(3); it lifts to U(θ) = exp(−iθσ<sub>z</sub>/2) in SU(2), which acts on vectors by v·σ ↦ U(v·σ)U<sup>†</sup>. The lift turns at half speed. ` +
        `At θ = 2π the rotation is back to the identity, but U = −I: the path in SU(2) has not closed. Only at θ = 4π is U = I again. ` +
        `So the map SU(2) → SO(3) is 2-to-1 (U and −U give the same rotation), SU(2) ≅ S³ is the simply connected double cover, and π₁(SO(3)) = ℤ/2. A spin-½ state picks up the sign: it is a representation of SU(2) that is not one of SO(3).`;
    }
    return { el: root, tick(dt) { if (S.target != null && dt > 0) { S.th = Math.min(S.target, S.th + dt / 1000 * 2.2); if (S.th >= S.target) S.target = null; const inp = root.querySelector("input[data-k=th]"); if (inp) inp.value = String(S.th); } draw(); } };
  });
  // ---------- commutative algebra · polynomials over ℚ in x, y with exact arithmetic, and Buchberger's algorithm ----------
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qm = (a, b) => Q(a.n * b.n, a.d * b.d), qdv = (a, b) => Q(a.n * b.d, a.d * b.n), qng = a => Q(-a.n, a.d);
  const qs = a => a.d === 1n ? String(a.n) : `${a.n}/${a.d}`, qf = a => Number(a.n) / Number(a.d);
  // a polynomial is an array of [[i, j], q] (x^i y^j), sorted by the monomial order, no zero terms
  const ORD = { lex: (a, b) => a[0] - b[0] || a[1] - b[1], grlex: (a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[0] - b[0] };
  const pnorm = (terms, ord) => { const m = new Map(); terms.forEach(([e, c]) => { const k = e.join(","); m.set(k, m.has(k) ? qa(m.get(k), c) : c); });
    return [...m].filter(([, c]) => c.n !== 0n).map(([k, c]) => [k.split(",").map(Number), c]).sort((a, b) => ord(b[0], a[0])); };
  const psub = (f, g, ord) => pnorm([...f, ...g.map(([e, c]) => [e, qng(c)])], ord);
  const pmulT = (f, e, c) => f.map(([e2, c2]) => [[e2[0] + e[0], e2[1] + e[1]], qm(c, c2)]);
  const divides = (a, b) => a[0] <= b[0] && a[1] <= b[1];
  function premainder(f, G, ord) {
    let p = f.slice(), r = [];
    while (p.length) { const [e, c] = p[0]; const g = G.find(g => g.length && divides(g[0][0], e));
      if (g) { const t = [e[0] - g[0][0][0], e[1] - g[0][0][1]], k = qdv(c, g[0][1]); p = psub(p, pmulT(g, t, k), ord); }
      else { r.push(p[0]); p = p.slice(1); } }
    return pnorm(r, ord);
  }
  const spoly = (f, g, ord) => { const a = f[0][0], b = g[0][0], l = [Math.max(a[0], b[0]), Math.max(a[1], b[1])];
    return psub(pmulT(f, [l[0] - a[0], l[1] - a[1]], qdv(Q(1), f[0][1])), pmulT(g, [l[0] - b[0], l[1] - b[1]], qdv(Q(1), g[0][1])), ord); };
  // Buchberger with a log of every S-pair, then the reduced basis
  function buchberger(F, ord) {
    const G = F.map(f => pnorm(f, ord)), log = [], pairs = [];
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) pairs.push([i, j]);
    while (pairs.length && log.length < 60) {
      const [i, j] = pairs.shift(), a = G[i][0][0], b = G[j][0][0];
      if (Math.min(a[0], b[0]) === 0 && Math.min(a[1], b[1]) === 0) { log.push({ i, j, skip: true, G: G.slice() }); continue; } // coprime leading monomials: S reduces to 0
      const S = spoly(G[i], G[j], ord), r = premainder(S, G, ord);
      log.push({ i, j, S, r, G: G.slice() });
      if (r.length) { G.push(r); for (let k = 0; k < G.length - 1; k++) pairs.push([k, G.length - 1]); }
    }
    // reduced basis: monic, drop elements whose leading monomial is divisible by another's, interreduce
    let H = G.map(g => pmulT(g, [0, 0], qdv(Q(1), g[0][1])));
    H = H.filter((g, i) => !H.some((h, j) => j !== i && divides(h[0][0], g[0][0]) && (h[0][0].join() !== g[0][0].join() || j < i)));
    H = H.map((g, i) => { const rest = H.filter((_, j) => j !== i), r = premainder(g.slice(1), rest, ord); return pnorm([g[0], ...r], ord); }).sort((a, b) => ord(b[0][0], a[0][0]));
    return { G, log, H };
  }
  const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = n => n === 1 ? "" : String(n).split("").map(c => SUPD[+c]).join("");
  const mono = e => (e[0] ? "x" + sup(e[0]) : "") + (e[1] ? "y" + sup(e[1]) : "");
  const pstr = f => !f.length ? "0" : f.map(([e, c], i) => { const neg = c.n < 0n, a = neg ? qng(c) : c, m = mono(e), cs = m && a.n === 1n && a.d === 1n ? "" : qs(a);
    return (i ? (neg ? " − " : " + ") : (neg ? "−" : "")) + cs + m; }).join("");
  const peval = (f, x, y) => f.reduce((s, [e, c]) => s + qf(c) * x ** e[0] * y ** e[1], 0);
  const P2 = (...terms) => terms.map(([i, j, c, d]) => [[i, j], Q(c, d ?? 1)]);
  // the zero set of f in a box, by marching squares
  function zeroCurve(k, f, X, Y, x0, x1, y0, y1, col, lw = 2, n = 90) {
    const hx = (x1 - x0) / n, hy = (y1 - y0) / n, v = [];
    for (let i = 0; i <= n; i++) { v.push([]); for (let j = 0; j <= n; j++) v[i].push(peval(f, x0 + i * hx, y0 + j * hy)); }
    k.strokeStyle = col; k.lineWidth = lw; k.beginPath();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
      for (let e = 0; e < 4; e++) { const [a1, b1] = c[e], [a2, b2] = c[(e + 1) % 4], f1 = v[a1][b1], f2 = v[a2][b2];
        if ((f1 < 0) !== (f2 < 0)) { const t = f1 / (f1 - f2); pts.push([x0 + (a1 + t * (a2 - a1)) * hx, y0 + (b1 + t * (b2 - b1)) * hy]); } }
      for (let q = 0; q + 1 < pts.length; q += 2) { k.moveTo(X(pts[q][0]), Y(pts[q][1])); k.lineTo(X(pts[q + 1][0]), Y(pts[q + 1][1])); }
    }
    k.stroke();
  }
  // real solutions of a zero-dimensional system from a lex basis (last element univariate in y)
  function roots1(g) { // real roots in [−4, 4] of a one-variable function given by a polynomial: sign changes, plus touching zeros
    const h = 0.002, out = [], add = r => { if (!out.some(q => Math.abs(q - r) < 1e-3)) out.push(r); };
    let prev = g(-4), pprev = Infinity;
    for (let t = -4 + h; t <= 4; t += h) { const v = g(t);
      if (v === 0) add(t);
      else if ((v < 0) !== (prev < 0) && prev !== 0) { let lo = t - h, hi = t; for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; ((g(lo) < 0) !== (g(m) < 0)) ? hi = m : lo = m; } add((lo + hi) / 2); }
      else if (Math.abs(prev) < Math.abs(v) && Math.abs(prev) < Math.abs(pprev) && Math.abs(prev) < 1e-5) add(t - h);
      pprev = prev; prev = v; }
    return out;
  }
  // real solutions of a zero-dimensional system from a lex basis (one element is univariate in y)
  function realPoints(H) {
    const uni = H.find(h => h.every(([e]) => e[0] === 0)); if (!uni) return [];
    const out = [];
    roots1(y => peval(uni, 0, y)).forEach(y0 => {
      const inX = H.filter(h => h.some(([e]) => e[0] > 0)).sort((a, b) => Math.max(...a.map(([e]) => e[0])) - Math.max(...b.map(([e]) => e[0])));
      const xs = inX.length ? roots1(x => peval(inX[0], x, y0)) : [0];
      xs.forEach(x0 => { if (H.every(h => Math.abs(peval(h, x0, y0)) < 1e-6)) out.push([x0, y0]); });
    });
    return out;
  }
  // number of standard monomials (dimension of k[x, y]/I) from the leading monomials of a Gröbner basis
  const quotDim = H => { const lm = H.map(h => h[0][0]), px = lm.find(e => e[1] === 0), py = lm.find(e => e[0] === 0); if (!px || !py) return Infinity;
    let c = 0; for (let i = 0; i < px[0]; i++) for (let j = 0; j < py[1]; j++) if (!lm.some(e => divides(e, [i, j]))) c++; return c; };

  const GB_PRESETS = {
    line: { name: "circle and line", F: [P2([2, 0, 1], [0, 2, 1], [0, 0, -1]), P2([1, 0, 1], [0, 1, -2])], box: 1.6 },
    hyp: { name: "circle and hyperbola", F: [P2([2, 0, 1], [0, 2, 1], [0, 0, -4]), P2([1, 1, 1], [0, 0, -1])], box: 2.6 },
    cubic: { name: "y = x³ and x = y³", F: [P2([3, 0, 1], [0, 1, -1]), P2([0, 3, 1], [1, 0, -1])], box: 1.6 },
  };
  L.register("pm-groebner", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: "hyp", i: 0 };
    let R = null; const run = () => { R = buchberger(GB_PRESETS[S.p].F, ORD.lex); S.i = 0; };
    run();
    wire(root, S, { step: () => { S.i = Math.min(R.log.length + 1, S.i + 1); }, back: () => { S.i = Math.max(0, S.i - 1); }, end: () => { S.i = R.log.length + 1; }, reset: () => { S.i = 0; } }, () => run());
    function draw() {
      const pr = GB_PRESETS[S.p], { k, a, b, narrow } = panes(cv, { frac: 0.44, wide: 0.5, narrow: 1.6 });
      const done = S.i > R.log.length, ev = S.i ? R.log[Math.min(S.i, R.log.length) - 1] : null;
      const basis = done ? R.H : ev ? (ev.r && ev.r.length ? [...ev.G, ev.r] : ev.G) : R.G.slice(0, pr.F.length);
      // left: curves of the current basis elements
      const side = Math.min(a.w, a.h) - 20, x0 = a.x + (a.w - side) / 2, y0 = a.y + (a.h - side) / 2, B = pr.box;
      const X = x => x0 + (x + B) / (2 * B) * side, Y = y => y0 + side - (y + B) / (2 * B) * side;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x0, y0, side, side);
      k.beginPath(); k.moveTo(X(-B), Y(0)); k.lineTo(X(B), Y(0)); k.moveTo(X(0), Y(-B)); k.lineTo(X(0), Y(B)); k.stroke();
      const K = kinds();
      k.save(); k.beginPath(); k.rect(x0, y0, side, side); k.clip();
      basis.forEach((g, i) => zeroCurve(k, g, X, Y, -B, B, -B, B, alpha(K[i % K.length], i < pr.F.length && !done ? 0.95 : 0.8), i === basis.length - 1 && S.i ? 2.6 : 1.8));
      k.restore();
      if (done) realPoints(R.H).forEach(([px, py]) => dot(k, X(px), Y(py), 6, C.ink, C.panel, 2));
      // right: the basis and the current step
      const lx = b.x + 6; let ly = b.y + 18, fs = narrow ? 11 : 12;
      label(k, done ? "reduced Gröbner basis (lex, x > y)" : "basis so far", lx, ly, { size: 11 }); ly += 20;
      basis.forEach((g, i) => { k.fillStyle = K[i % K.length]; k.fillRect(lx, ly - 9, 10, 10); label(k, `g${"₁₂₃₄₅₆₇₈₉"[i] || i + 1} = ${pstr(g)}`, lx + 16, ly, { size: fs, color: C.ink }); ly += 19; });
      ly += 8;
      if (ev && !done) {
        label(k, `step ${S.i} of ${R.log.length}: S(g${"₁₂₃₄₅₆₇₈₉"[ev.i]}, g${"₁₂₃₄₅₆₇₈₉"[ev.j]})`, lx, ly, { size: 12, color: C.accent }); ly += 20;
        if (ev.skip) label(k, "coprime leading terms: remainder 0 (Buchberger)", lx, ly, { size: 11 });
        else { label(k, `S = ${pstr(ev.S)}`.slice(0, 64), lx, ly, { size: 11 }); ly += 18; label(k, ev.r.length ? `remainder ${pstr(ev.r)}: new element` : "remainder 0: nothing to add", lx, ly, { size: 11, color: ev.r.length ? C.bad : C.good }); }
      } else if (done) {
        const pts = realPoints(R.H), dim = quotDim(R.H);
        label(k, `last element involves y only: eliminate x`, lx, ly, { size: 11, color: C.accent }); ly += 18;
        label(k, `${dim} solutions over ℂ (with multiplicity),`, lx, ly, { size: 11, color: C.ink }); ly += 16; label(k, `${pts.length} of them real`, lx, ly, { size: 11, color: C.ink });
      } else label(k, "press step: S-polynomials and remainders", lx, ly, { size: 11 });
      out.innerHTML = `${pr.name}: the ideal generated by ${pr.F.map(pstr).join(" and ")}. Buchberger's algorithm forms the S-polynomial of each pair (cancel the leading terms), reduces it by the basis, and adds any nonzero remainder; it stops when every S-polynomial reduces to 0. ` +
        (done ? `The reduced lex basis is triangular: its last element is a polynomial in y alone, whose real roots are the horizontal lines through the solutions, and the others give x from y. The black dots are the real points of V(I). That is elimination, the algebraic version of Gaussian elimination.` : `Each new element's zero set (bold) passes through the same intersection points, because it lies in the same ideal.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- commutative algebra · the Nullstellensatz: ideals, zero sets and radicals ----------
  const NS = {
    fat: { name: "(x², y)", F: [P2([2, 0, 1]), P2([0, 1, 1])], rad: [P2([1, 0, 1]), P2([0, 1, 1])], radName: "(x, y)", note: "V = {(0, 0)}, but x ∉ I while x² ∈ I: I is not radical. The quotient k[x, y]/I has basis 1, x: a point with multiplicity 2, a 'fat point' that remembers a tangent direction." },
    tan: { name: "(y − x², y)", F: [P2([0, 1, 1], [2, 0, -1]), P2([0, 1, 1])], rad: [P2([1, 0, 1]), P2([0, 1, 1])], radName: "(x, y)", note: "The parabola and its tangent line meet only at 0, but with multiplicity 2: the ideal is (x², y) again, and the extra dimension of the quotient is the tangency." },
    two: { name: "(x² + y² − 1, x − y)", F: [P2([2, 0, 1], [0, 2, 1], [0, 0, -1]), P2([1, 0, 1], [0, 1, -1])], rad: null, radName: "I itself", note: "Two transverse intersection points; the ideal is radical and the quotient has dimension 2, one for each point." },
    none: { name: "(x² + y² + 1, x)", F: [P2([2, 0, 1], [0, 2, 1], [0, 0, 1]), P2([1, 0, 1])], rad: null, radName: "I itself", note: "No real points at all, yet I ≠ (1) and the quotient has dimension 2: the points are (0, ±i). The Nullstellensatz needs an algebraically closed field; over ℝ, V(I) = ∅ does not force 1 ∈ I." },
    unit: { name: "(x² + y² − 1, x − 2)", F: [P2([2, 0, 1], [0, 2, 1], [0, 0, -1]), P2([1, 0, 1], [0, 0, -2])], rad: null, radName: "I itself", note: "The line x = 2 misses the circle over ℝ but meets it over ℂ at (2, ±√3 i): two complex points, quotient dimension 2. Only an ideal containing 1 has no points over ℂ." },
  };
  L.register("pm-nullstellensatz", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: "tan" };
    wire(root, S, {}, () => {});
    const cache = {};
    const get = p => cache[p] || (cache[p] = { H: buchberger(NS[p].F, ORD.lex).H, Hr: NS[p].rad ? buchberger(NS[p].rad, ORD.lex).H : null });
    function draw() {
      const pr = NS[S.p], { H, Hr } = get(S.p), { k, a, b, narrow } = panes(cv, { frac: 0.44, wide: 0.5, narrow: 1.7 });
      const side = Math.min(a.w, a.h) - 20, x0 = a.x + (a.w - side) / 2, y0 = a.y + (a.h - side) / 2, B = 2.4;
      const X = x => x0 + (x + B) / (2 * B) * side, Y = y => y0 + side - (y + B) / (2 * B) * side;
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x0, y0, side, side);
      k.beginPath(); k.moveTo(X(-B), Y(0)); k.lineTo(X(B), Y(0)); k.moveTo(X(0), Y(-B)); k.lineTo(X(0), Y(B)); k.stroke();
      const K = kinds(); k.save(); k.beginPath(); k.rect(x0, y0, side, side); k.clip();
      // a pure power like x² has no sign change: draw its zero set x = 0 as a thick (doubled) line
      pr.F.forEach((f, i) => { const pow = f.length === 1 && f[0][0][0] + f[0][0][1] > 1, g = pow ? P2(f[0][0][0] ? [1, 0, 1] : [0, 1, 1]) : f;
        zeroCurve(k, g, X, Y, -B, B, -B, B, K[i % K.length], pow ? 4.5 : 2); });
      k.restore();
      realPoints(H).forEach(([px, py]) => dot(k, X(px), Y(py), 6, C.ink, C.panel, 2));
      const d = quotDim(H), dr = Hr ? quotDim(Hr) : d;
      const lx = b.x + 6; let ly = b.y + 20;
      const rows = [["I", pr.name], ["Gröbner basis", H.map(pstr).join(", ")], ["√I", pr.radName], ["dim k[x, y]/I", String(d)], ["dim k[x, y]/√I = #points over ℂ", String(dr)], ["real points", String(realPoints(H).length)]];
      rows.forEach(([t, v]) => { label(k, t, lx, ly, { size: 11 }); ly += 16; label(k, v, lx + 10, ly, { size: 13, color: C.ink }); ly += narrow ? 22 : 26; });
      out.innerHTML = `${pr.note} The Nullstellensatz over ℂ: the polynomials vanishing on V(I) are exactly √I = {f : fⁿ ∈ I for some n}, and V(I) = ∅ only if 1 ∈ I.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- category theory · universal properties in the divisor poset of 60 ----------
  // Objects: divisors of 60; one arrow a → b exactly when a | b. Product = gcd, coproduct = lcm.
  const DIV60 = [[1], [2, 3, 5], [4, 6, 10, 15], [12, 20, 30], [60]];
  const gcdN = (a, b) => b ? gcdN(b, a % b) : a, lcmN = (a, b) => a / gcdN(a, b) * b;
  L.register("pm-universal", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "product", pick: "c", a: 12, b: 20, c: 2 };
    wire(root, S, {}, () => {});
    let pos = {};
    L.drag(cv, {
      hit: (x, y) => { let best = null, bd = 22; for (const d in pos) { const q = Math.hypot(pos[d][0] - x, pos[d][1] - y); if (q < bd) { bd = q; best = +d; } } return best; },
      move: (d) => { S[S.pick] = d; },
    });
    function draw() {
      const { k, a: A, b: B, narrow } = panes(cv, { frac: 0.56, wide: 0.5, narrow: 1.55 });
      const prod = S.mode === "product", u = prod ? gcdN(S.a, S.b) : lcmN(S.a, S.b);
      const cone = d => prod ? (S.a % d === 0 && S.b % d === 0) : (d % S.a === 0 && d % S.b === 0);
      pos = {};
      DIV60.forEach((row, r) => row.forEach((d, i) => { pos[d] = [A.x + A.w * (i + 1) / (row.length + 1), A.y + A.h - 26 - r * (A.h - 52) / 4]; }));
      const all = DIV60.flat(), R = narrow ? 14 : 17;
      // covering arrows d → dp
      all.forEach(d => [2, 3, 5].forEach(p => { const e = d * p; if (60 % e === 0) {
        const [x0, y0] = pos[d], [x1, y1] = pos[e], t = R / Math.hypot(x1 - x0, y1 - y0);
        L.arrow(k, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x1 - (x1 - x0) * t, y1 - (y1 - y0) * t, alpha(C.muted, 0.55), 1.2, 6); } }));
      // projections u → a, u → b (or injections a → u, b → u), and the unique arrow from the test object
      const arr = (p, q, col, lw) => { const [x0, y0] = pos[p], [x1, y1] = pos[q], dd = Math.hypot(x1 - x0, y1 - y0); if (dd < 1) return; const t = R / dd;
        L.arrow(k, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x1 - (x1 - x0) * t, y1 - (y1 - y0) * t, col, lw, 10); };
      if (prod) { arr(u, S.a, C.accent, 2.6); arr(u, S.b, C.accent, 2.6); } else { arr(S.a, u, C.accent, 2.6); arr(S.b, u, C.accent, 2.6); }
      const ok = cone(S.c);
      if (ok && S.c !== u) { k.setLineDash([6, 4]); prod ? arr(S.c, u, C.good, 2.4) : arr(u, S.c, C.good, 2.4); k.setLineDash([]); }
      all.forEach(d => {
        const [x, y] = pos[d], sel = d === S.a || d === S.b, isU = d === u, isC = d === S.c;
        k.beginPath(); k.arc(x, y, R, 0, 2 * Math.PI);
        k.fillStyle = isU ? alpha(C.accent, 0.25) : cone(d) ? alpha(C.good, 0.14) : C.panel; k.fill();
        k.lineWidth = sel || isU ? 2.6 : isC ? 2.4 : 1.2; k.strokeStyle = sel ? C.data : isU ? C.accent : isC ? (ok ? C.good : C.bad) : alpha(C.line, 1);
        if (isC && !sel && !isU) k.setLineDash([4, 3]); k.stroke(); k.setLineDash([]);
        label(k, String(d), x, y + 4, { size: narrow ? 11 : 12, color: C.ink, align: "center" });
      });
      const lx = B.x + 8; let ly = B.y + (narrow ? 14 : 26); const gap = narrow ? 19 : 24;
      const rows = [
        [prod ? "product a × b" : "coproduct a ⊔ b", `${u} = ${prod ? "gcd" : "lcm"}(${S.a}, ${S.b})`, C.accent],
        [prod ? "projections" : "injections", prod ? `${u} → ${S.a},  ${u} → ${S.b}` : `${S.a} → ${u},  ${S.b} → ${u}`, C.ink],
        ["test object c", `${S.c}`, C.ink],
        [prod ? `c → ${S.a} and c → ${S.b}?` : `${S.a} → c and ${S.b} → c?`, ok ? "yes: c is a cone" : "no", ok ? C.good : C.bad],
        ["unique factoring arrow", ok ? (prod ? `${S.c} → ${u}` : `${u} → ${S.c}`) : "none needed", ok ? C.good : C.muted],
      ];
      rows.forEach(([t, v, col]) => { label(k, t, lx, ly, { size: 11 }); ly += 16; label(k, v, lx + 8, ly, { size: 13, color: col }); ly += gap; });
      out.innerHTML = `An arrow a → b means a divides b, so a poset is a category with at most one arrow between two objects. ` +
        (prod ? `A product of ${S.a} and ${S.b} is an object with arrows to both (a common divisor) through which every other such object factors uniquely: the green cone is the common divisors, and every one of them divides ${u}, the gcd.`
          : `A coproduct of ${S.a} and ${S.b} is an object with arrows from both (a common multiple) through which every other such object factors: the green cone is the common multiples, and ${u}, the lcm, divides every one of them.`) +
        ` The same definition gives the cartesian product in sets, the direct product in groups, and the meet in a lattice. Pick a, b or c, then tap a number.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- category theory · naturality: η ∘ map f = map f ∘ η ----------
  const ETAS = {
    reverse: { name: "reverse", nat: true, f: xs => [...xs].reverse() },
    take2: { name: "take 2", nat: true, f: xs => xs.slice(0, 2) },
    double: { name: "xs ++ xs", nat: true, f: xs => [...xs, ...xs] },
    sort: { name: "sort", nat: false, f: xs => [...xs].sort((a, b) => a - b) },
    drop1: { name: "remove the 1s", nat: false, f: xs => xs.filter(x => x !== 1) },
  };
  const FS = { sq: { name: "x ↦ x²", f: x => x * x }, mod3: { name: "x ↦ x mod 3", f: x => ((x % 3) + 3) % 3 }, neg: { name: "x ↦ −x", f: x => -x }, pred: { name: "x ↦ x − 1", f: x => x - 1 } };
  L.register("pm-natural", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { eta: "reverse", fn: "mod3", xs: [3, 1, 4, 1, 5] };
    const r = L.rng(5);
    wire(root, S, { shuffle: () => { S.xs = Array.from({ length: 5 }, () => Math.floor(r() * 7)); } }, () => {});
    function list(k, xs, x, y, sz, col, ref) {
      xs.forEach((v, i) => { const bad = ref && ref[i] !== v;
        k.fillStyle = bad ? alpha(C.bad, 0.22) : alpha(col, 0.14); k.strokeStyle = bad ? C.bad : col; k.lineWidth = bad ? 2 : 1.2;
        k.beginPath(); k.roundRect ? k.roundRect(x + i * (sz + 3), y - sz / 2, sz, sz, 4) : k.rect(x + i * (sz + 3), y - sz / 2, sz, sz); k.fill(); k.stroke();
        label(k, String(v), x + i * (sz + 3) + sz / 2, y + 4, { size: Math.min(13, sz * 0.5), color: C.ink, align: "center" }); });
      if (!xs.length) label(k, "[ ]", x, y + 4, { size: 12, color: C.muted });
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 1.05), narrow = W < 600;
      const E = ETAS[S.eta], F = FS[S.fn], xs = S.xs, fx = xs.map(F.f);
      const p1 = E.f(fx), p2 = E.f(xs).map(F.f);   // η_B ∘ map f   versus   map f ∘ η_A
      const same = p1.length === p2.length && p1.every((v, i) => v === p2[i]);
      if (narrow) {
        // five rows: xs, η xs, map f (η xs), map f xs, η (map f xs)
        const sz = Math.max(16, Math.min(26, (W - 16) / 10 - 3)), step = (H - 40) / 5;
        const rows = [["xs", xs, C.data], [`η xs   (η = ${E.name})`, E.f(xs), C.data], ["map f (η xs)", p2, C.accent], ["map f xs", fx, C.accent], ["η (map f xs)", p1, C.good, p2]];
        rows.forEach(([t, l, col, ref], i) => { const y = 14 + i * step; label(k, t, 8, y, { size: 11 }); list(k, l, 8, y + 6 + sz / 2, sz, col, ref); });
        label(k, `f: ${F.name}`, 8, H - 8, { size: 12, color: C.accent });
        label(k, same ? "the two routes agree" : "the routes disagree", W - 8, H - 8, { size: 12, color: same ? C.good : C.bad, align: "right" });
      } else {
        const colW = W / 2, sz = Math.max(13, Math.min(28, (colW - 30) / 11 - 3)), lw = n => n * (sz + 3);
        const x0 = 12, x1 = colW + 12, y0 = 52, y1 = H - 2 * sz - 62;
        label(k, "List A", x0, y0 - sz / 2 - 8, { size: 11 }); label(k, "List A", x1, y0 - sz / 2 - 8, { size: 11 });
        label(k, "List B", x0, y1 - sz / 2 - 8, { size: 11 }); label(k, "List B", x1, y1 - sz / 2 - 8, { size: 11 });
        list(k, xs, x0, y0, sz, C.data); list(k, E.f(xs), x1, y0, sz, C.data);
        list(k, fx, x0, y1, sz, C.accent);
        list(k, p2, x1, y1, sz, C.accent);
        list(k, p1, x1, y1 + sz + 8, sz, C.good, p2);
        const ax = Math.min(x0 + lw(Math.max(xs.length, 1)) + 8, colW - 6);
        L.arrow(k, ax, y0, x1 - 8, y0, C.ink, 1.8, 9); label(k, `η = ${E.name}`, (ax + x1) / 2, y0 - 10, { size: 11, color: C.ink, align: "center" });
        L.arrow(k, ax, y1, x1 - 8, y1, C.ink, 1.8, 9); label(k, `η`, (ax + x1) / 2, y1 - 10, { size: 11, color: C.ink, align: "center" });
        L.arrow(k, x0 + 10, y0 + sz / 2 + 6, x0 + 10, y1 - sz / 2 - 18, C.ink, 1.8, 9); label(k, `map f`, x0 + 18, (y0 + y1) / 2, { size: 11, color: C.ink });
        L.arrow(k, x1 + 10, y0 + sz / 2 + 6, x1 + 10, y1 - sz / 2 - 18, C.ink, 1.8, 9); label(k, `map f`, x1 + 18, (y0 + y1) / 2, { size: 11, color: C.ink });
        label(k, "orange: η, then map f.  green: map f, then η.", x1, y1 + 1.5 * sz + 24, { size: 11, color: C.muted });
        label(k, `f: ${F.name}`, x0, H - 10, { size: 12, color: C.accent });
        label(k, same ? "the square commutes" : "the square does not commute", W - 10, H - 10, { size: 13, color: same ? C.good : C.bad, align: "right" });
      }
      out.innerHTML = `A natural transformation η: List ⇒ List picks a function η<sub>A</sub>: List A → List A for every type A, such that η<sub>B</sub> ∘ map f = map f ∘ η<sub>A</sub> for <i>every</i> f: A → B. ` +
        (E.nat ? `${E.name} only rearranges, copies or forgets positions, never looks at the values, so it commutes with every f: it is natural.`
          : same ? `${E.name} happens to commute with ${F.name} on this list, but it inspects the values, so try another f (x ↦ −x, or x ↦ x − 1): naturality has to hold for all of them, and it fails.`
            : `${E.name} inspects the values, and for f = ${F.name} the two routes disagree (red): it is not natural. In a typed language, a function of type ∀a. [a] → [a] can't inspect values, so it is automatically natural ("theorems for free").`);
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- homological algebra · a chain complex of vector spaces: boundaries, homology, coimages ----------
  // C_k has dimension c_k; d_k: C_k → C_{k−1} has rank r_k. d∘d = 0 forces r_k + r_{k+1} ≤ c_k, and h_k = c_k − r_k − r_{k+1}.
  const CX = {
    circle: { name: "a hollow triangle (circle)", c: [3, 3, 0, 0], r: [0, 2, 0, 0] },
    sphere: { name: "a hollow tetrahedron (sphere)", c: [4, 6, 4, 0], r: [0, 3, 3, 0] },
    ball: { name: "a solid tetrahedron (ball)", c: [4, 6, 4, 1], r: [0, 3, 3, 1] },
    exact: { name: "a short exact sequence 0 → 2 → 5 → 3 → 0", c: [3, 5, 2, 0], r: [0, 3, 2, 0] },
    torus: { name: "a torus with 1 vertex, 3 edges, 2 triangles", c: [1, 3, 2, 0], r: [0, 0, 1, 0] },
  };
  L.register("pm-chaincx", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: "sphere", r1: 3, r2: 3, r3: 0 };
    const show = knobs(root, S, 0);
    const load = () => { const P = CX[S.p]; S.r1 = P.r[1]; S.r2 = P.r[2]; S.r3 = P.r[3]; show(); };
    wire(root, S, {}, () => load());
    const clamp = () => { const c = CX[S.p].c, r = [0, S.r1, S.r2, S.r3, 0];
      for (let k = 1; k <= 3; k++) r[k] = Math.max(0, Math.min(r[k], c[k], c[k - 1]));
      // d∘d = 0: r_k + r_{k+1} ≤ c_k; lower the later rank if needed
      for (let k = 0; k <= 3; k++) if (r[k] + r[k + 1] > c[k]) r[k + 1] = Math.max(0, c[k] - r[k]);
      const changed = r[1] !== S.r1 || r[2] !== S.r2 || r[3] !== S.r3; S.r1 = r[1]; S.r2 = r[2]; S.r3 = r[3]; if (changed) show(); return r; };
    function draw() {
      const c = CX[S.p].c, r = clamp(), h = c.map((ck, k) => ck - r[k] - r[k + 1]);
      const { k, W, H } = shape(cv, 0.46, 1.05), narrow = W < 600;
      const cell = Math.min(narrow ? 30 : 40, (H - 90) / 6.5), colW = W / 4, base = H - 58;
      const xOf = kk => W - colW * (kk + 0.5);            // C₃ on the left, C₀ on the right, arrows point right
      for (let kk = 0; kk <= 3; kk++) {
        const x = xOf(kk) - cell / 2;
        for (let i = 0; i < c[kk]; i++) {
          const y = base - (i + 1) * cell, kind = i < r[kk + 1] ? "B" : i < r[kk + 1] + h[kk] ? "H" : "D";
          k.fillStyle = kind === "B" ? alpha(C.data, 0.35) : kind === "H" ? alpha(C.accent, 0.55) : alpha(C.muted, 0.18);
          k.fillRect(x, y + 2, cell, cell - 4); k.strokeStyle = alpha(C.ink, 0.35); k.lineWidth = 1; k.strokeRect(x, y + 2, cell, cell - 4);
        }
        label(k, `C${"₀₁₂₃"[kk]}`, xOf(kk), base + 18, { size: 13, color: C.ink, align: "center" });
        label(k, `dim ${c[kk]}`, xOf(kk), base + 34, { size: 10, align: "center" });
        label(k, `H${"₀₁₂₃"[kk]} = ${h[kk]}`, xOf(kk), base - c[kk] * cell - 10, { size: 12, color: h[kk] ? C.accent : C.muted, align: "center" });
        // d_k: the top r_k cells of C_k map isomorphically onto the bottom r_k cells of C_{k−1}
        if (kk >= 1 && r[kk]) {
          const xa = xOf(kk) + cell / 2, xb = xOf(kk - 1) - cell / 2;
          for (let i = 0; i < r[kk]; i++) {
            const ya = base - (c[kk] - i - 0.5) * cell, yb = base - (r[kk] - i - 0.5) * cell;
            k.strokeStyle = alpha(C.data, 0.55); k.lineWidth = 1.4; k.beginPath(); k.moveTo(xa + 2, ya);
            k.bezierCurveTo((xa + xb) / 2, ya, (xa + xb) / 2, yb, xb - 2, yb); k.stroke();
          }
          label(k, narrow ? `rank ${r[kk]}` : `d${"₀₁₂₃"[kk]}, rank ${r[kk]}`, (xa + xb) / 2, 18, { size: 11, color: C.ink, align: "center" });
        } else if (kk >= 1) label(k, narrow ? "0" : `d${"₀₁₂₃"[kk]} = 0`, (xOf(kk) + xOf(kk - 1)) / 2, 18, { size: 11, align: "center" });
      }
      const chi = c[0] - c[1] + c[2] - c[3], chiH = h[0] - h[1] + h[2] - h[3];
      // legend
      const lg = [[alpha(C.data, 0.35), narrow ? "boundaries" : "boundaries (image of d)"], [alpha(C.accent, 0.55), "homology"], [alpha(C.muted, 0.18), narrow ? "mapped by d" : "mapped onward by d"]];
      let lx = 8; const ly = H - 10;
      lg.forEach(([col, t]) => { k.fillStyle = col; k.fillRect(lx, ly - 9, 10, 10); label(k, t, lx + 14, ly, { size: narrow ? 9 : 11 }); lx += (narrow ? 8 : 12) + t.length * (narrow ? 5.2 : 6.6) + 14; });
      const exact = h.every(x => x === 0);
      out.innerHTML = `${CX[S.p].name}. Each C<sub>k</sub> splits into the boundaries im d<sub>k+1</sub> (blue, bottom), a complement of them inside the cycles ker d<sub>k</sub> (orange: that is H<sub>k</sub> = ker/im), and the part d<sub>k</sub> carries isomorphically onto the boundaries one step down (grey). ` +
        `d∘d = 0 says the boundaries lie inside the cycles, so r<sub>k</sub> + r<sub>k+1</sub> ≤ dim C<sub>k</sub>; the sliders are clamped to respect it. ` +
        `Euler characteristic: Σ(−1)<sup>k</sup> dim C<sub>k</sub> = ${chi} = Σ(−1)<sup>k</sup> dim H<sub>k</sub> = ${chiH}, whatever the ranks. ${exact ? "All homology vanishes: the complex is <b>exact</b>." : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- homological algebra · Tor and Ext of cyclic groups from the resolution 0 → ℤ →m ℤ → ℤ/m → 0 ----------
  L.register("pm-tor", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 4, n: 6 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const m = S.m, n = S.n, d = gcdN(m, n);
      const { k, a: A, b: B, narrow } = panes(cv, { frac: 0.5, wide: 0.5, narrow: 1.7 });
      const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R1 = Math.min(A.w, A.h) / 2 - 26, R0 = R1 * 0.58;
      const at = (i, R) => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)];
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; [R1, R0].forEach(R => { k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke(); });
      for (let x = 0; x < n; x++) { const y = (m * x) % n, [x0, y0] = at(x, R1), [x1, y1] = at(y, R0), ker = y === 0;
        L.arrow(k, x0 + (x1 - x0) * 0.08, y0 + (y1 - y0) * 0.08, x1 - (x1 - x0) * 0.1, y1 - (y1 - y0) * 0.1, ker ? C.accent : alpha(C.muted, 0.7), ker ? 2 : 1.2, 7); }
      for (let x = 0; x < n; x++) { const [px, py] = at(x, R1), ker = (m * x) % n === 0;
        dot(k, px, py, 10, ker ? C.accent : C.panel, C.ink, 1.2); label(k, String(x), px, py + 4, { size: 10, color: ker ? C.panel : C.ink, align: "center" }); }
      for (let y = 0; y < n; y++) { const [px, py] = at(y, R0), im = y % d === 0;
        dot(k, px, py, 8, im ? alpha(C.good, 0.8) : C.panel, C.ink, 1); label(k, String(y), px, py + 3.5, { size: 9, color: C.ink, align: "center" }); }
      label(k, `ℤ/${n} (outer) → ℤ/${n} (inner), x ↦ ${m}x`, A.x + 6, A.y + 14, { size: 11 });
      const lx = B.x + 8; let ly = B.y + (narrow ? 14 : 22); const g = narrow ? 18 : 22;
      const rows = [
        ["resolve ℤ/" + m + ":", `0 → ℤ —${m}→ ℤ → ℤ/${m} → 0`, C.ink],
        ["apply − ⊗ ℤ/" + n + ":", `ℤ/${n} —${m}→ ℤ/${n}`, C.ink],
        [`kernel (orange): ${d} element${d > 1 ? "s" : ""}`, `Tor₁(ℤ/${m}, ℤ/${n}) ≅ ℤ/${d}`, C.accent],
        [`cokernel ℤ/${n} / image (green, ${n / d}):`, `ℤ/${m} ⊗ ℤ/${n} ≅ ℤ/${d}`, C.good],
        ["apply Hom(−, ℤ/" + n + "):", `ℤ/${n} —${m}→ ℤ/${n}, the same map`, C.ink],
        ["kernel and cokernel:", `Hom ≅ ℤ/${d},  Ext¹ ≅ ℤ/${d}`, C.data],
      ];
      rows.forEach(([t, v, col]) => { label(k, t, lx, ly, { size: 11 }); ly += 16; label(k, v, lx + 8, ly, { size: 13, color: col }); ly += g; });
      out.innerHTML = `To compute derived functors of ℤ/${m}, replace it by the free resolution 0 → ℤ → ℤ → ℤ/${m} → 0 (multiplication by ${m}, then reduce), apply the functor, drop ℤ/${m}, and take homology. ` +
        `Tensoring with ℤ/${n} gives multiplication by ${m} on ℤ/${n}: its cokernel is ℤ/${m} ⊗ ℤ/${n} and its kernel is Tor₁, both ℤ/gcd(${m}, ${n}) = ℤ/${d}. ` +
        (d === 1 ? `Here gcd = 1, so ${m} is invertible mod ${n}, the map is a bijection, and everything vanishes. ` : `The orange elements are the ${m}-torsion of ℤ/${n}: exactly what tensoring with ℤ/${m} fails to see injectively. `) +
        `Hom(−, ℤ/${n}) gives the same map, read the other way: Hom = kernel, Ext¹ = cokernel.`;
    }
    return { el: root, tick() { draw(); } };
  });
})();
