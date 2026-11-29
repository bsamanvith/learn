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
})();
