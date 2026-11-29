// Scenes for the number theory chapters (math/number-theory/*): divisibility and primes, modular arithmetic,
// quadratic reciprocity, analytic and algebraic number theory, elliptic curves.
// Each scene is an interactive figure: <figure class="plate" data-scene="name"> with a canvas, buttons and a readout.
(() => {
  const L = window.Learn; if (!L) return;
  const { C, alpha, knobs, wire, label, dot, panes, shape, boxIn, axes, path, fmt } = L;

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const mod = (a, n) => ((a % n) + n) % n;
  const tok = (n, d) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
  const kinds = () => [C.accent, C.data, tok("--event-both", C.class1), C.good, C.bad, C.muted];
  const sub = v => String(v).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[+c]).join("");
  // Extended Euclid: the division steps, and x, y with ax + by = gcd.
  function euclid(a, b) {
    const steps = []; let [r0, r1, s0, s1, t0, t1] = [a, b, 1, 0, 0, 1];
    while (r1) { const q = Math.floor(r0 / r1); steps.push({ a: r0, b: r1, q, r: r0 - q * r1 }); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; }
    return { g: r0, x: s0, y: t0, steps };
  }
  // Primes up to N by the sieve of Eratosthenes; spf[i] is the smallest prime factor of i.
  let SIEVE = null;
  function sieve(N) {
    if (SIEVE && SIEVE.N >= N) return SIEVE;
    const spf = new Uint32Array(N + 1);
    for (let i = 2; i <= N; i++) if (!spf[i]) for (let j = i; j <= N; j += i) if (!spf[j]) spf[j] = i;
    const pi = new Uint32Array(N + 1); for (let i = 2; i <= N; i++) pi[i] = pi[i - 1] + (spf[i] === i ? 1 : 0);
    return (SIEVE = { N, spf, pi });
  }
  // The logarithmic integral li(x) by Ramanujan's series.
  function li(x) {
    const g = 0.5772156649015329, lx = Math.log(x); let s = 0, term = 1, ins = 0;
    for (let n = 1; n < 160; n++) {
      term *= lx / n; // (ln x)^n / n!
      if ((n - 1) % 2 === 0) ins += 1 / n; // Σ_{k ≤ (n−1)/2} 1/(2k+1) gains 1/n when n is odd
      s += ((n - 1) % 2 ? -1 : 1) * term / 2 ** (n - 1) * ins;
      if (n > 2 * lx && Math.abs(term / 2 ** (n - 1)) < 1e-18) break;
    }
    return g + Math.log(lx) + Math.sqrt(x) * s;
  }

  // ---------- divisibility · the Euclidean algorithm as squares cut from a rectangle ----------
  L.register("pm-euclid", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 84, b: 30, shown: 99 };
    const show = knobs(root, S, 0);
    const P = { ex: [84, 30], fib: [89, 55], coprime: [97, 35], big: [144, 21] };
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => { [S.a, S.b] = P[b.dataset.preset]; S.shown = 0; show(); }));
    wire(root, S, { step: () => { S.shown++; }, all: () => { S.shown = 99; } });
    root.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => { S.shown = 99; }));
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.9);
      let a = Math.max(S.a, S.b), b = Math.min(S.a, S.b); if (b < 1) b = 1;
      const E = euclid(a, b);
      const narrow = W < 600, rw = narrow ? W - 24 : W * 0.6, rh = narrow ? H * 0.62 : H - 30;
      const s = Math.min(rw / a, rh / b), ox = 12, oy = 14 + (rh - b * s) / 2;
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.strokeRect(ox, oy, a * s, b * s);
      const K = kinds();
      let x = 0, y = 0, w = a, h = b, step = 0;
      while (w > 0 && h > 0 && step < S.shown) {
        const side = Math.min(w, h), q = Math.floor(Math.max(w, h) / side), col = K[step % K.length];
        for (let i = 0; i < q; i++) {
          const sx = w >= h ? x + i * side : x, sy = w >= h ? y : y + i * side;
          k.fillStyle = alpha(col, 0.22); k.fillRect(ox + sx * s, oy + sy * s, side * s, side * s);
          k.strokeStyle = col; k.lineWidth = 1.5; k.strokeRect(ox + sx * s, oy + sy * s, side * s, side * s);
          if (side * s > 26) label(k, String(side), ox + (sx + side / 2) * s, oy + (sy + side / 2) * s, { align: "center", base: "middle", size: 11, color: C.ink });
        }
        if (w >= h) { x += q * side; w -= q * side; } else { y += q * side; h -= q * side; }
        step++;
      }
      // the text column: division steps
      const tx = narrow ? 12 : W * 0.6 + 32; let ty = narrow ? oy + b * s + 26 : 26;
      const rows = E.steps.slice(0, Math.min(S.shown, E.steps.length));
      rows.forEach((r, i) => {
        if (ty > H - 6) return;
        label(k, `${r.a} = ${r.q}·${r.b} + ${r.r}`, tx, ty, { size: 12.5, color: i === rows.length - 1 ? C.ink : C.muted }); ty += 19;
      });
      const done = S.shown >= E.steps.length;
      out.innerHTML = `gcd(${a}, ${b}) = <b>${done ? E.g : "…"}</b>` + (done ? ` after <b>${E.steps.length}</b> division step${E.steps.length > 1 ? "s" : ""}: the last nonzero remainder, and the side of the smallest square that tiles the whole rectangle.` +
        `<br>Bézout, by running the steps backwards: ${a}·(${E.x}) + ${b}·(${E.y}) = <b>${a * E.x + b * E.y}</b>` +
        ` · Lamé's bound for b = ${b}: at most ${Math.floor(1 + Math.log(b) / Math.log((1 + Math.sqrt(5)) / 2) + 1e-9)} steps` : ` · press "step" to cut the next squares.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- primes · the sieve, and how primes thin out ----------
  L.register("pm-primes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "count", lg: 4, p: 7 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    const lab = key => root.querySelector(`input[data-k=${key}]`)?.closest("label");
    function draw() {
      const { k, W, H } = shape(cv, 0.44, 0.95);
      const lp = lab("p"), ll = lab("lg");
      if (lp) lp.style.display = S.mode === "sieve" ? "" : "none";
      if (ll) ll.style.display = S.mode === "sieve" ? "none" : "";
      const op = root.querySelector("[data-out=p]"); if (op) op.textContent = String(Math.round(S.p));
      if (S.mode === "sieve") return drawSieve(k, W, H);
      const N = Math.round(10 ** S.lg), T = sieve(Math.max(N, 1000));
      const nice = v => { const e = 10 ** Math.floor(Math.log10(v)), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };
      const ys = nice(li(N) / 4), top = Math.ceil(li(N) * 1.04 / ys) * ys, xsS = nice(N / 4);
      const B = boxIn({ x: 0, y: 0, w: W, h: H }, 0, N, 0, top, 58, 22, 34, 40);
      const xs = []; for (let v = 0; v <= N + 1e-9; v += xsS) xs.push(v);
      const yt = []; for (let v = 0; v <= top + 1e-9; v += ys) yt.push(v);
      axes(k, B, { xs: xs.filter((_, i) => W >= 600 || i % 2 === 0), fx: v => v.toLocaleString("en"), ys: yt, fy: v => v.toLocaleString("en"), grid: true });
      const M = 320, pts = [], pl = [], pr = [];
      for (let i = 0; i <= M; i++) { const x = 2 + (N - 2) * i / M, xi = Math.floor(x); pts.push([x, T.pi[xi]]); if (x > 2.5) { pl.push([x, x / Math.log(x)]); pr.push([x, li(x) - li(2)]); } }
      path(k, B, pr, C.data, 2, [6, 4]); path(k, B, pl, C.accent, 2, [2, 3]); path(k, B, pts, C.ink, 2.4);
      const lx = B.left + 10; let ly = B.top + 14;
      [["π(x), counted", C.ink, null], ["Li(x) = ∫₂ˣ dt/ln t", C.data, [6, 4]], ["x / ln x", C.accent, [2, 3]]].forEach(([t, c, d]) => {
        k.strokeStyle = c; k.lineWidth = 2; k.setLineDash(d || []); k.beginPath(); k.moveTo(lx, ly - 4); k.lineTo(lx + 22, ly - 4); k.stroke(); k.setLineDash([]);
        label(k, t, lx + 28, ly, { size: 12, color: C.ink }); ly += 18;
      });
      const p = T.pi[N], a1 = N / Math.log(N), a2 = li(N) - li(2);
      out.innerHTML = `x = <b>${N.toLocaleString("en")}</b>: π(x) = <b>${p.toLocaleString("en")}</b> primes · x/ln x = ${Math.round(a1).toLocaleString("en")} (ratio ${(p / a1).toFixed(3)}) · Li(x) = ${Math.round(a2).toLocaleString("en")} (ratio ${(p / a2).toFixed(4)})` +
        `<br>The prime number theorem says both ratios tend to 1. Li is far better: its error is about √x · ln x if the Riemann hypothesis holds.`;
    }
    function drawSieve(k, W, H) {
      const cols = W < 600 ? 10 : 20, rows = Math.ceil(119 / cols), n = cols * rows + 1;
      const T = sieve(1000), primes = []; for (let i = 2; i <= n; i++) if (T.spf[i] === i) primes.push(i);
      const upto = Math.round(S.p); // sieve with the first `upto` primes... as a prime value
      const cw = Math.min((W - 20) / cols, (H - 20) / rows), ox = (W - cw * cols) / 2, oy = 10;
      const K = kinds(), pIdx = p => primes.indexOf(p);
      for (let i = 2; i <= n; i++) {
        const r = Math.floor((i - 2) / cols), c = (i - 2) % cols, x = ox + c * cw, y = oy + r * cw;
        const sp = T.spf[i], crossed = sp <= upto && sp !== i, isP = sp === i;
        const col = K[pIdx(sp) % K.length];
        k.fillStyle = crossed ? alpha(col, 0.16) : isP && sp <= upto ? alpha(col, 0.85) : isP && (upto + 1) ** 2 > i ? alpha(C.accent, 0.12) : C.panel;
        k.fillRect(x + 1, y + 1, cw - 2, cw - 2);
        k.strokeStyle = isP && (sp <= upto || (upto + 1) ** 2 > i) ? C.ink : alpha(C.line, 0.8); k.lineWidth = 1; k.strokeRect(x + 1, y + 1, cw - 2, cw - 2);
        label(k, String(i), x + cw / 2, y + cw / 2 + 0.5, { align: "center", base: "middle", size: cw > 34 ? 12 : 10, color: crossed ? C.muted : C.ink });
        if (crossed) { k.strokeStyle = alpha(col, 0.9); k.lineWidth = 1.5; k.beginPath(); k.moveTo(x + 5, y + cw - 5); k.lineTo(x + cw - 5, y + 5); k.stroke(); }
      }
      const done = (upto + 1) ** 2 > n;
      out.innerHTML = `Crossing out multiples of every prime up to <b>${upto}</b>. ` + (done ? `Every composite up to ${n} has a prime factor ≤ √${n} ≤ ${upto}, so every number left is prime: there are <b>${T.pi[n]}</b> primes up to ${n}.` : `Survivors below ${(upto + 1) ** 2} are certainly prime (outlined); beyond that, wait for bigger primes.`) +
        ` A composite m always has a prime factor ≤ √m.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- modular arithmetic · powers and multiplication on a clock ----------
  L.register("pm-modclock", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "times", n: 12, a: 5 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    const phi = n => { let r = 0; for (let i = 1; i <= n; i++) if (gcd(i, n) === 1) r++; return r; };
    function draw() {
      const { k, W, H } = shape(cv, 0.46, 0.95);
      const n = S.n, a = mod(S.a, n), narrow = W < 600;
      const R = Math.min(narrow ? W * 0.42 : W * 0.3, H * 0.42), cx = narrow ? W / 2 : W * 0.32, cy = H / 2;
      const P = i => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)];
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      let info = "";
      const lit = new Set();
      if (S.mode === "times") {
        for (let x = 0; x < n; x++) {
          const y = mod(a * x, n), [x0, y0] = P(x), [x1, y1] = P(y);
          k.strokeStyle = alpha(gcd(a, n) === 1 ? C.data : C.bad, 0.55); k.lineWidth = 1.3;
          if (x !== y) L.arrow(k, x0, y0, x0 + (x1 - x0) * 0.94, y0 + (y1 - y0) * 0.94, alpha(gcd(a, n) === 1 ? C.data : C.bad, 0.6), 1.3, 7);
          lit.add(y);
        }
        const img = lit.size;
        info = `x ↦ ${a}x mod ${n} hits <b>${img}</b> of the ${n} residues. ` + (gcd(a, n) === 1 ? `gcd(${a}, ${n}) = 1, so it is a permutation and ${a} has an inverse mod ${n}: <b>${inv(a, n)}</b> (${a}·${inv(a, n)} = ${a * inv(a, n)} ≡ 1).` : `gcd(${a}, ${n}) = ${gcd(a, n)} > 1: not a permutation, so ${a} has no inverse mod ${n}.`);
      } else {
        // the cycle 1, a, a², … mod n
        const seen = new Map(); let x = 1 % n, e = 0;
        while (!seen.has(x) && e < 200) { seen.set(x, e); lit.add(x); const y = mod(x * a, n); const [x0, y0] = P(x), [x1, y1] = P(y); if (x !== y) L.arrow(k, x0, y0, x0 + (x1 - x0) * 0.93, y0 + (y1 - y0) * 0.93, C.accent, 2, 9); x = y; e++; }
        const loopsTo1 = x === 1 % n, ord = loopsTo1 ? e : null, ph = phi(n);
        info = gcd(a, n) !== 1 ? `gcd(${a}, ${n}) = ${gcd(a, n)}: the powers of ${a} never return to 1, they fall into a loop that misses it.` :
          `${a} has order <b>${ord}</b> mod ${n} (the smallest k with ${a}ᵏ ≡ 1). φ(${n}) = <b>${ph}</b>, and ${ord} divides ${ph}, as Euler's theorem needs. ` + (ord === ph ? `<b>${a} is a primitive root</b>: its powers reach every unit.` : `Not a primitive root.`);
      }
      for (let i = 0; i < n; i++) {
        const [x, y] = P(i), unit = gcd(i, n) === 1, on = lit.has(i);
        dot(k, x, y, n > 30 ? 8 : 11, on ? alpha(C.accent, 0.85) : C.panel, unit ? C.ink : alpha(C.muted, 0.7), unit ? 2 : 1);
        label(k, String(i), x, y + 0.5, { align: "center", base: "middle", size: n > 30 ? 9 : 11, color: on ? C.panel : unit ? C.ink : C.muted });
      }
      if (!narrow) {
        const lx = W * 0.64; let ly = 30;
        label(k, S.mode === "powers" ? `powers of ${a} mod ${n}` : `multiply by ${a} mod ${n}`, lx, ly, { size: 13, color: C.ink }); ly += 24;
        if (S.mode === "powers") {
          let x = 1 % n; for (let e = 0; e <= Math.min(12, n); e++) { label(k, `${a}${sup(e)} ≡ ${x}`, lx, ly, { size: 12, color: x === 1 && e ? C.ink : C.muted }); ly += 18; x = mod(x * a, n); if (ly > H - 10) break; }
        } else {
          label(k, `units (circled dark): ${phi(n)} of ${n}`, lx, ly, { size: 12 }); ly += 18;
          label(k, `non-units are faint: they`, lx, ly, { size: 12 }); label(k, `share a factor with ${n}`, lx, ly + 16, { size: 12 });
        }
      }
      out.innerHTML = info;
    }
    const inv = (a, n) => { const E = euclid(n, a); return mod(E.y, n); };
    const sup = k => String(k).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
    return { el: root, tick() { draw(); } };
  });

  // ---------- modular arithmetic · the Chinese remainder theorem as a walk on a torus grid ----------
  L.register("pm-crt", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { m: 3, n: 5, t: 15, play: 0, pick: null };
    const show = knobs(root, S, 0);
    wire(root, S, { play: () => { S.t = 0; S.play = 1; }, reset: () => { S.t = 0; S.play = 0; show(); } });
    root.querySelectorAll("input[data-k=m],input[data-k=n]").forEach(el => el.addEventListener("input", () => { S.t = S.m * S.n; S.pick = null; show(); }));
    let G = null;
    cv.addEventListener("pointerdown", e => {
      if (!G) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const i = Math.floor((x - G.ox) / G.c), j = Math.floor((y - G.oy) / G.c);
      if (i >= 0 && i < S.m && j >= 0 && j < S.n) S.pick = [i, S.n - 1 - j];
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.44, 0.95);
      const m = S.m, n = S.n, g = gcd(m, n), lcm = m * n / g, T = Math.min(Math.floor(S.t), lcm);
      const narrow = W < 600, c = Math.min((narrow ? W - 40 : W * 0.56) / m, (narrow ? H * 0.7 : H - 60) / n), ox = 30, oy = 22;
      G = { ox, oy, c };
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        const x = ox + i * c, y = oy + (n - 1 - j) * c;
        k.fillStyle = S.pick && S.pick[0] === i && S.pick[1] === j ? alpha(C.data, 0.3) : C.panel; k.fillRect(x, y, c, c);
        k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(x, y, c, c);
      }
      for (let i = 0; i < m; i++) label(k, String(i), ox + (i + 0.5) * c, oy + n * c + 15, { align: "center", size: 11 });
      for (let j = 0; j < n; j++) label(k, String(j), ox - 8, oy + (n - 1 - j + 0.5) * c, { align: "right", base: "middle", size: 11 });
      label(k, `x mod ${m} →`, ox + m * c, oy + n * c + 30, { align: "right", size: 11 });
      label(k, `↑ x mod ${n}`, ox - 26, oy - 2, { size: 11, base: "bottom" });
      for (let x = 0; x < T; x++) {
        const i = x % m, j = x % n, px = ox + (i + 0.5) * c, py = oy + (n - 1 - j + 0.5) * c;
        if (x > 0) { const pi = (x - 1) % m, pj = (x - 1) % n; if (pi + 1 === i && pj + 1 === j) { k.strokeStyle = alpha(C.accent, 0.45); k.lineWidth = 2; k.beginPath(); k.moveTo(ox + (pi + 0.5) * c, oy + (n - 1 - pj + 0.5) * c); k.lineTo(px, py); k.stroke(); } }
        dot(k, px, py, Math.min(15, c * 0.36), x === T - 1 ? C.accent : alpha(C.accent, 0.2), C.accent, 1.5);
        label(k, String(x), px, py + 0.5, { align: "center", base: "middle", size: c > 44 ? 12 : 10, color: x === T - 1 ? C.panel : C.ink });
      }
      if (!narrow) {
        const lx = W * 0.62 + 20; let ly = 30;
        label(k, `x ↦ (x mod ${m}, x mod ${n})`, lx, ly, { size: 13, color: C.ink }); ly += 22;
        label(k, `gcd(${m}, ${n}) = ${g}`, lx, ly, { size: 12 }); ly += 18;
        label(k, `cells reached: ${Math.min(T, lcm)} of ${m * n}`, lx, ly, { size: 12 }); ly += 18;
        label(k, "click a cell to solve for it", lx, ly, { size: 12 });
      }
      let msg = `Counting x = 0, 1, 2, … steps one right and one up, wrapping round: a straight line on a torus. `;
      msg += g === 1 ? `Since gcd(${m}, ${n}) = 1 it reaches all <b>${m * n}</b> cells before repeating, so every pair of remainders comes from exactly one x mod ${m * n}.` : `Since gcd(${m}, ${n}) = ${g}, it repeats after lcm = ${lcm} and only reaches cells with i ≡ j mod ${g}.`;
      if (S.pick) {
        const [i, j] = S.pick; let sol = null; for (let x = 0; x < lcm; x++) if (x % m === i && x % n === j) { sol = x; break; }
        msg += `<br>x ≡ ${i} (mod ${m}) and x ≡ ${j} (mod ${n}): ` + (sol === null ? `<b>no solution</b>, since ${i} ≢ ${j} mod ${g}.` : `<b>x ≡ ${sol} (mod ${lcm})</b>.`);
      }
      out.innerHTML = msg;
    }
    return { el: root, tick(dt) { if (S.play) { S.t += dt / 260; if (S.t >= S.m * S.n / gcd(S.m, S.n)) { S.t = S.m * S.n; S.play = 0; } } draw(); } };
  });

  // ---------- quadratic reciprocity · shared helpers ----------
  const ODDP = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const powmod = (b, e, n) => { let r = 1; b = mod(b, n); while (e > 0) { if (e & 1) r = r * b % n; b = b * b % n; e >>= 1; } return r; };
  // Legendre symbol by Euler's criterion: a^((p−1)/2) mod p is 1 or p − 1.
  const leg = (a, p) => { a = mod(a, p); if (!a) return 0; return powmod(a, (p - 1) / 2, p) === 1 ? 1 : -1; };
  const sym = v => v > 0 ? "+1" : v < 0 ? "−1" : "0";

  // ---------- quadratic reciprocity · the table of (q/p) over pairs of odd primes ----------
  L.register("pm-legendre", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "symbol", sort: 0, N: 14, hp: 3, hq: 1 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    let geo = null;
    cv.addEventListener("pointermove", e => {
      if (!geo) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const i = Math.floor((x - geo.x0) / geo.c), j = Math.floor((y - geo.y0) / geo.c);
      if (i >= 0 && j >= 0 && i < geo.P.length && j < geo.P.length) { S.hp = i; S.hq = j; }
    });
    cv.addEventListener("pointerdown", e => cv.dispatchEvent(new PointerEvent("pointermove", e)));
    function draw() {
      const { k, W, H } = shape(cv, 0.55, 1.05);
      let P = ODDP.slice(0, S.N);
      if (S.sort) P = [...P.filter(p => p % 4 === 1), ...P.filter(p => p % 4 === 3)];
      const narrow = W < 600, top = 34, left = 34;
      const side = Math.min(narrow ? W - left - 8 : W * 0.6 - left, H - top - (narrow ? 8 : 12));
      const c = side / P.length, x0 = left, y0 = top;
      geo = { x0, y0, c, P };
      const hp = Math.min(S.hp, P.length - 1), hq = Math.min(S.hq, P.length - 1);
      const val = (p, q) => S.mode === "product" ? leg(p, q) * leg(q, p) : leg(q, p);
      const fs = Math.max(9.5, Math.min(12, c * 0.42));
      for (let i = 0; i < P.length; i++) {
        label(k, String(P[i]), x0 + (i + 0.5) * c, y0 - 8, { align: "center", size: fs, color: P[i] % 4 === 3 ? C.accent : C.muted });
        label(k, String(P[i]), x0 - 6, y0 + (i + 0.5) * c, { align: "right", base: "middle", size: fs, color: P[i] % 4 === 3 ? C.accent : C.muted });
      }
      for (let i = 0; i < P.length; i++) for (let j = 0; j < P.length; j++) {
        const p = P[i], q = P[j], v = p === q ? 0 : val(p, q);
        k.fillStyle = v > 0 ? alpha(C.good, 0.75) : v < 0 ? alpha(C.bad, 0.75) : alpha(C.line, 0.6);
        k.fillRect(x0 + i * c + 0.5, y0 + j * c + 0.5, c - 1, c - 1);
        if (c > 17 && v) label(k, v > 0 ? "+" : "−", x0 + (i + 0.5) * c, y0 + (j + 0.5) * c + 0.5, { align: "center", base: "middle", size: fs, color: C.panel });
      }
      k.strokeStyle = C.ink; k.lineWidth = 2; k.strokeRect(x0 + hp * c, y0 + hq * c, c, c);
      // the mirror cell (q/p) ↔ (p/q)
      k.setLineDash([4, 3]); k.strokeRect(x0 + hq * c, y0 + hp * c, c, c); k.setLineDash([]);
      if (!narrow) {
        const lx = W * 0.64; let ly = top + 4;
        label(k, "column p, row q", lx, ly, { size: 13, color: C.ink }); ly += 22;
        label(k, S.mode === "product" ? "cell colour: (p/q)·(q/p)" : "cell colour: (q/p), is q a square mod p?", lx, ly, { size: 12 }); ly += 18;
        dot(k, lx + 6, ly + 6, 6, alpha(C.good, 0.75), null); label(k, "+1", lx + 18, ly + 10, { size: 12 });
        dot(k, lx + 66, ly + 6, 6, alpha(C.bad, 0.75), null); label(k, "−1", lx + 78, ly + 10, { size: 12 }); ly += 28;
        label(k, "orange labels: primes ≡ 3 mod 4", lx, ly, { size: 12, color: C.accent }); ly += 18;
        label(k, "dashed box: the mirror cell", lx, ly, { size: 12, color: C.muted });
      }
      const p = P[hp], q = P[hq];
      if (p === q) out.innerHTML = `p = q = ${p}: the diagonal is left blank. Hover or tap another cell.`;
      else {
        const a = leg(q, p), b = leg(p, q), sign = ((p - 1) / 2) * ((q - 1) / 2) % 2 ? -1 : 1;
        out.innerHTML = `(${q}/${p}) = <b>${sym(a)}</b> (${q}<sup>${(p - 1) / 2}</sup> ≡ ${powmod(q, (p - 1) / 2, p) === 1 ? 1 : -1} mod ${p}), (${p}/${q}) = <b>${sym(b)}</b>. Product ${sym(a * b)}; reciprocity predicts (−1)^((${p}−1)/2 · (${q}−1)/2) = ${sym(sign)}` +
          (p % 4 === 3 && q % 4 === 3 ? `: both are 3 mod 4, so the two symbols disagree.` : `: one of them is 1 mod 4, so the two symbols agree.`);
      }
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- quadratic reciprocity · squaring on the circle of residues, and Gauss's lemma ----------
  L.register("pm-squares", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "square", pi: 6, a: 2 };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => show());
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 1.0);
      const p = ODDP[Math.min(S.pi, ODDP.length - 1)], h = (p - 1) / 2, a = mod(S.a, p) || 1, narrow = W < 600;
      const pOut = root.querySelector("[data-out=pi]"); if (pOut) pOut.textContent = p;
      const R = Math.min(narrow ? W * 0.4 : W * 0.29, H * 0.4), cx = narrow ? W / 2 : W * 0.33, cy = H / 2 + 4;
      const P = (i, r = R) => [cx + r * Math.sin(2 * Math.PI * i / p), cy - r * Math.cos(2 * Math.PI * i / p)];
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, R, 0, 2 * Math.PI); k.stroke();
      const QR = new Set(); for (let x = 1; x < p; x++) QR.add(x * x % p);
      const lit = new Set(); let info = "", neg = 0;
      if (S.mode === "square") {
        for (let x = 1; x < p; x++) {
          const y = x * x % p, [x0, y0] = P(x), [x1, y1] = P(y);
          if (x !== y) L.arrow(k, x0, y0, x0 + (x1 - x0) * 0.93, y0 + (y1 - y0) * 0.93, alpha(x <= h ? C.data : C.accent, 0.55), 1.3, 7);
        }
        QR.forEach(v => lit.add(v));
        info = `x ↦ x² mod ${p} sends x and ${p} − x to the same place (blue arrows from 1…${h}, orange from ${h + 1}…${p - 1}), so exactly <b>${h}</b> of the ${p - 1} nonzero residues are squares: ${[...QR].sort((u, v) => u - v).join(", ")}. ` +
          `−1 is ${QR.has(p - 1) ? "<b>a square</b>" : "<b>not a square</b>"} mod ${p}, since ${p} ≡ ${p % 4} mod 4.`;
      } else {
        // Gauss's lemma: reduce a, 2a, …, h·a into (−p/2, p/2) and count the negatives.
        k.fillStyle = alpha(C.bad, 0.08); k.beginPath(); k.moveTo(cx, cy);
        k.arc(cx, cy, R * 1.12, -Math.PI / 2 + 2 * Math.PI * (h + 0.5) / p, -Math.PI / 2 + 2 * Math.PI * (p - 0.5) / p); k.closePath(); k.fill();
        const list = [];
        for (let j = 1; j <= h; j++) { const r = j * a % p; lit.add(r); list.push(r); if (r > h) neg++; const [x1, y1] = P(r, R * 0.82); label(k, String(j), x1, y1, { align: "center", base: "middle", size: 10, color: r > h ? C.bad : C.data }); }
        const L2 = leg(a, p);
        info = `Gauss's lemma for a = ${a}, p = ${p}: the multiples ${a}·1, …, ${a}·${h} land on ${list.join(", ")}. <b>${neg}</b> of them lie in the upper half ${h + 1}…${p - 1} (shaded), so (${a}/${p}) = (−1)<sup>${neg}</sup> = <b>${sym(neg % 2 ? -1 : 1)}</b>. ` +
          `Euler agrees: ${a}<sup>${h}</sup> ≡ ${L2 > 0 ? 1 : -1} mod ${p}.`;
      }
      for (let i = 0; i < p; i++) {
        const [x, y] = P(i), on = lit.has(i), sq = QR.has(i), r = p > 40 ? 7.5 : 10.5;
        dot(k, x, y, r, on ? alpha(S.mode === "gauss" && i > h ? C.bad : C.accent, 0.85) : C.panel, i === 0 ? alpha(C.muted, 0.6) : C.ink, 1.5);
        if (p <= 61 || i % 2 === 0) { const [lx, ly] = P(i, R + r + 9); label(k, String(i), lx, ly, { align: "center", base: "middle", size: 10, color: S.mode === "square" && sq ? C.ink : C.muted }); }
      }
      if (!narrow) {
        const lx = W * 0.66; let ly = 30;
        label(k, S.mode === "square" ? `squares mod ${p}` : `Gauss's lemma, a = ${a}`, lx, ly, { size: 13, color: C.ink }); ly += 24;
        const rows = S.mode === "square" ? Array.from({ length: Math.min(h, 12) }, (_, i) => `${i + 1}² ≡ ${(i + 1) ** 2 % p}  and  ${p - i - 1}² ≡ ${(i + 1) ** 2 % p}`)
          : Array.from({ length: Math.min(h, 12) }, (_, i) => { const r = (i + 1) * a % p; return `${i + 1}·${a} ≡ ${r}${r > h ? `  ≡ −${p - r}` : ""}`; });
        rows.forEach(t => { label(k, t, lx, ly, { size: 12, color: C.muted }); ly += 18; });
        if (h > 12) label(k, "…", lx, ly, { size: 12, color: C.muted });
      }
      out.innerHTML = info;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- elliptic curves · chords and tangents ----------
  // y² = x³ + ax + b over ℝ. Drag P and Q along the curve; the line through them meets the curve again at R, and P + Q is R reflected.
  L.register("pm-chord", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: -1, b: 1, mode: "add", P: [-1.0, 1], Q: [0.3, 1] };   // points stored as [x, sign of y]
    const show = knobs(root, S, 2);
    wire(root, S, { add: () => { S.mode = "add"; }, dbl: () => { S.mode = "double"; }, inv: () => { S.mode = "inverse"; } }, () => {});
    const X0 = -2.6, X1 = 3.2, Y0 = -4.6, Y1 = 4.6;
    const f = x => x * x * x + S.a * x + S.b;
    const samples = () => { const out = []; for (let x = X0; x <= X1; x += 0.004) { const v = f(x); if (v >= 0) { const y = Math.sqrt(v); out.push([x, y, 1], [x, -y, -1]); } } return out; };
    const snap = ([x, sg]) => { if (f(x) >= 0) return [x, Math.sqrt(f(x)) * sg]; let best = null, bd = 1e9; for (const s of samples()) { const d = Math.abs(s[0] - x) + (s[2] === sg ? 0 : 0.01); if (d < bd) { bd = d; best = s; } } return best ? [best[0], best[1]] : [x, 0]; };
    let B = null;
    L.drag(cv, {
      hit: (px, py) => { if (!B) return null; const P = snap(S.P), Q = snap(S.Q); if (Math.hypot(B.X(P[0]) - px, B.Y(P[1]) - py) < 24) return "P"; if (S.mode === "add" && Math.hypot(B.X(Q[0]) - px, B.Y(Q[1]) - py) < 24) return "Q"; return null; },
      move: (w, px, py) => { const x = X0 + (px - B.left) / B.width * (X1 - X0), y = Y1 - (py - B.top) / B.height * (Y1 - Y0); let best = null, bd = 1e9;
        for (const s of samples()) { const d = Math.hypot(s[0] - x, (s[1] - y) * 0.6); if (d < bd) { bd = d; best = s; } } if (best) S[w] = [best[0], best[2]]; },
    });
    const addPts = (P, Q) => {
      if (!P) return Q; if (!Q) return P;
      const [x1, y1] = P, [x2, y2] = Q;
      if (Math.abs(x1 - x2) < 1e-9 && Math.abs(y1 + y2) < 1e-9) return null;
      const lam = Math.abs(x1 - x2) < 1e-9 ? (3 * x1 * x1 + S.a) / (2 * y1) : (y2 - y1) / (x2 - x1);
      const x3 = lam * lam - x1 - x2; return [x3, lam * (x1 - x3) - y1, lam];
    };
    function draw() {
      const { k, W, H } = shape(cv, 0.52, 1.0);
      B = L.box(X0, X1, Y0, Y1, 10, 10, W - 20, H - 20);
      k.strokeStyle = alpha(C.muted, 0.5); k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(X0), B.Y(0)); k.lineTo(B.X(X1), B.Y(0)); k.moveTo(B.X(0), B.Y(Y0)); k.lineTo(B.X(0), B.Y(Y1)); k.stroke();
      // the curve: upper and lower halves over each interval where f ≥ 0
      k.strokeStyle = C.accent; k.lineWidth = 2.6;
      let seg = [];
      const flush = () => { if (seg.length > 1) { k.beginPath(); seg.forEach(([x, y], i) => i ? k.lineTo(B.X(x), B.Y(y)) : k.moveTo(B.X(x), B.Y(y))); for (let i = seg.length - 1; i >= 0; i--) k.lineTo(B.X(seg[i][0]), B.Y(-seg[i][1])); if (f(seg[0][0] - 0.004) < 0) k.lineTo(B.X(seg[0][0]), B.Y(seg[0][1])); k.stroke(); } seg = []; };
      for (let x = X0; x <= X1 + 1e-9; x += 0.002) { const v = f(x); if (v >= 0) seg.push([x, Math.sqrt(v)]); else flush(); } flush();
      const disc = -16 * (4 * S.a ** 3 + 27 * S.b ** 2);
      const P = snap(S.P), Q = S.mode === "add" ? snap(S.Q) : S.mode === "double" ? P : [P[0], -P[1]];
      const R = addPts(P, Q);
      // the line
      k.strokeStyle = C.data; k.lineWidth = 1.6;
      if (R) { const lam = R[2], c = P[1] - lam * P[0]; k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip(); k.beginPath(); k.moveTo(B.X(X0), B.Y(lam * X0 + c)); k.lineTo(B.X(X1), B.Y(lam * X1 + c)); k.stroke(); k.restore();
        k.setLineDash([4, 4]); k.strokeStyle = alpha(C.muted, 0.9); k.beginPath(); k.moveTo(B.X(R[0]), B.Y(-R[1])); k.lineTo(B.X(R[0]), B.Y(R[1])); k.stroke(); k.setLineDash([]);
        dot(k, B.X(R[0]), B.Y(-R[1]), 6, C.panel, C.ink, 2); label(k, "R", B.X(R[0]) + 9, B.Y(-R[1]) - 6, { size: 13, color: C.ink });
        dot(k, B.X(R[0]), B.Y(R[1]), 8, C.bad, C.panel, 2); label(k, S.mode === "double" ? "2P" : "P + Q", B.X(R[0]) + 10, B.Y(R[1]) + 16, { size: 13, color: C.bad }); }
      else { k.beginPath(); k.moveTo(B.X(P[0]), B.Y(Y0)); k.lineTo(B.X(P[0]), B.Y(Y1)); k.stroke(); }
      dot(k, B.X(P[0]), B.Y(P[1]), 8, C.data, C.panel, 2); label(k, "P", B.X(P[0]) - 18, B.Y(P[1]) - 8, { size: 13, color: C.data });
      if (S.mode !== "double") { dot(k, B.X(Q[0]), B.Y(Q[1]), 8, C.data, C.panel, 2); label(k, S.mode === "inverse" ? "−P" : "Q", B.X(Q[0]) - 22, B.Y(Q[1]) + 16, { size: 13, color: C.data }); }
      label(k, `y² = x³ ${S.a < 0 ? "−" : "+"} ${fmt(Math.abs(S.a), 2)}x ${S.b < 0 ? "−" : "+"} ${fmt(Math.abs(S.b), 2)}`, 16, 26, { size: 13, color: C.ink });
      const pf = q => `(${fmt(q[0], 3)}, ${fmt(q[1], 3)})`;
      out.innerHTML = (Math.abs(disc) < 0.05 ? "<b>Singular curve</b> (discriminant ≈ 0): the curve has a cusp or a node and the group law breaks there. " : "") +
        (R ? `P = ${pf(P)}${S.mode === "add" ? `, Q = ${pf(Q)}` : ""}. The ${S.mode === "double" ? "tangent at P" : "line through P and Q"} has slope λ = ${fmt(R[2], 3)} and meets the curve a third time at R = ${pf([R[0], -R[1]])}. ` +
          `Reflect in the x-axis: <b>${S.mode === "double" ? "2P" : "P + Q"} = ${pf(R)}</b>, with x = λ² − x₁ − x₂.` :
          `P and −P lie on a vertical line, which meets the curve "at infinity": <b>P + (−P) = O</b>, the identity of the group.`) +
        ` Δ = −16(4a³ + 27b²) = ${fmt(disc, 2)}.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- elliptic curves · over a finite field ----------
  // The points of y² = x³ + ax + b over F_p as a scatter in the p × p grid, and the multiples P, 2P, …, kP of a chosen point.
  const ECP = { c23: [2, 3], c11: [1, 1], cm1: [-1, 0], c07: [0, 7] };
  const ecpPrimes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  L.register("pm-ecfp", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { c: "c23", pi: 20, k: 7, sel: null };
    const show = knobs(root, S, 0);
    wire(root, S, {}, () => { S.sel = null; });
    root.querySelectorAll("input[data-k=pi]").forEach(el => el.addEventListener("input", () => { S.sel = null; }));
    const kIn = root.querySelector("input[data-k=k]");
    const curve = () => {
      const p = ecpPrimes[Math.round(S.pi)], [a, b] = ECP[S.c], inv = t => powmod(mod(t, p), p - 2, p);
      const add = (P, Q) => {
        if (!P) return Q; if (!Q) return P;
        if (P[0] === Q[0] && mod(P[1] + Q[1], p) === 0) return null;
        const lam = P[0] === Q[0] ? mod((3 * P[0] * P[0] + a) * inv(2 * P[1]), p) : mod((Q[1] - P[1]) * inv(Q[0] - P[0]), p);
        const x3 = mod(lam * lam - P[0] - Q[0], p); return [x3, mod(lam * (P[0] - x3) - P[1], p)];
      };
      const pts = []; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y - x * x * x - a * x - b, p) === 0) pts.push([x, y]);
      const order = P => { let Q = P, n = 1; while (Q) { Q = add(Q, P); n++; if (n > 4 * p) break; } return n; };
      return { p, a, b, add, pts, order, singular: mod(4 * a * a * a + 27 * b * b, p) === 0 };
    };
    let G = null, Bx = null;
    L.drag(cv, { hit: (x, y) => { if (!G || !Bx) return null; let best = null, bd = 1e9; G.pts.forEach((q, i) => { const d = Math.hypot(Bx.X(q[0]) - x, Bx.Y(q[1]) - y); if (d < bd) { bd = d; best = i; } }); return bd < 14 ? best : null; }, move: i => { S.sel = i; } });
    function draw() {
      G = curve(); const { p, pts } = G, N = pts.length + 1;
      const { k, W, H } = shape(cv, 0.5, 1.15), narrow = W < 600;
      const side = narrow ? Math.min(W - 40, H - 40) : Math.min(H - 40, W * 0.56), s = side / p, ox = narrow ? (W - side) / 2 : 30, oy = 20;
      Bx = { X: x => ox + (x + 0.5) * s, Y: y => oy + side - (y + 0.5) * s };
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(ox, oy, side, side);
      if (S.sel === null || S.sel >= pts.length) { let bi = 0, bo = 0; pts.forEach((q, i) => { const o = G.order(q); if (o > bo) { bo = o; bi = i; } }); S.sel = bi; }
      const P = pts[S.sel], ord = G.order(P);
      if (kIn) { kIn.max = String(ord); if (S.k > ord) { S.k = ord; show(); } }
      const mults = []; let Q = null; for (let i = 1; i <= Math.round(S.k); i++) { Q = G.add(Q, P); mults.push(Q); }
      k.strokeStyle = alpha(C.data, 0.35); k.lineWidth = 1; k.beginPath(); let started = false;
      mults.forEach(q => { if (!q) { started = false; return; } started ? k.lineTo(Bx.X(q[0]), Bx.Y(q[1])) : k.moveTo(Bx.X(q[0]), Bx.Y(q[1])); started = true; }); k.stroke();
      const r = Math.max(2, Math.min(5, s * 0.35));
      pts.forEach(q => dot(k, Bx.X(q[0]), Bx.Y(q[1]), r, alpha(C.accent, 0.8)));
      mults.forEach((q, i) => { if (q) dot(k, Bx.X(q[0]), Bx.Y(q[1]), r + 1, alpha(C.data, 0.35 + 0.65 * (i + 1) / mults.length)); });
      dot(k, Bx.X(P[0]), Bx.Y(P[1]), r + 4, null, C.ink, 2);
      const last = mults[mults.length - 1];
      if (last) dot(k, Bx.X(last[0]), Bx.Y(last[1]), r + 3, C.bad, C.panel, 1.5);
      label(k, "0", ox, oy + side + 14, { size: 10 }); label(k, String(p - 1), ox + side, oy + side + 14, { size: 10, align: "right" });
      if (!narrow) {
        const x0 = ox + side + 28, hb = 2 * Math.sqrt(p);
        [["p", p], ["points N (with O)", N], ["p + 1", p + 1], ["Hasse: |N − p − 1| ≤ 2√p", `${Math.abs(N - p - 1)} ≤ ${fmt(hb, 2)}`], ["order of P", ord], [`${Math.round(S.k)}P`, last ? `(${last[0]}, ${last[1]})` : "O"]].forEach(([t, v], i) => {
          label(k, t, x0, 40 + i * 24, { size: 12 }); label(k, String(v), W - 12, 40 + i * 24, { size: 13, color: C.ink, align: "right" }); });
      }
      out.innerHTML = `y² = x³ ${G.a < 0 ? "− " + (-G.a) : "+ " + G.a}x + ${G.b} over 𝔽<sub>${p}</sub>: <b>N = ${N}</b> points including O, and p + 1 = ${p + 1}, within Hasse's bound 2√p = ${fmt(2 * Math.sqrt(p), 2)}. ` +
        `The ringed point P = (${P[0]}, ${P[1]}) has order <b>${ord}</b>${N % ord === 0 ? ` (dividing N, as Lagrange says)` : ""}; ${Math.round(S.k)}P = <b>${last ? `(${last[0]}, ${last[1]})` : "O"}</b>. ` +
        `The multiples jump around the grid with no visible pattern: recovering k from P and kP is the discrete logarithm problem that elliptic-curve cryptography relies on. Tap a point to choose P.` + (G.singular ? " (This curve is singular mod p.)" : "");
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- Algebraic number theory · prime ideals in the ring of integers of ℚ(√d), d < 0 ----------
  // O_K = ℤ[ω], ω = √d (d ≡ 2, 3 mod 4) or (1 + √d)/2 (d ≡ 1 mod 4), drawn as a lattice in ℂ.
  // A prime p factors as the roots of the minimal polynomial of ω mod p (Dedekind–Kummer): P = (p, ω − r).
  const QFD = { m1: -1, m2: -2, m3: -3, m5: -5, m6: -6, m23: -23 };
  const qfield = d => { const one = mod(d, 4) === 1, t = one ? 1 : 0, n = one ? (1 - d) / 4 : -d; return { d, one, t, n, D: one ? d : 4 * d, w: one ? [0.5, Math.sqrt(-d) / 2] : [0, Math.sqrt(-d)] }; };
  const qnorm = (K, a, b) => a * a + K.t * a * b + K.n * b * b;
  const wname = K => K.one ? `(1 + √${K.d})/2` : `√${K.d}`;
  const IDEAL_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
  L.register("pm-ideals", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: "m5", pi: 0 };
    const show = knobs(root, S, 0); wire(root, S, {}, () => {});
    const pOut = root.querySelector("[data-out=pi]");
    function draw() {
      const K = qfield(QFD[S.d]), p = IDEAL_PRIMES[Math.round(S.pi)], { k, W, H } = shape(cv, 0.5, 1.1), narrow = W < 600;
      if (pOut) pOut.textContent = String(p);
      const roots = []; for (let r = 0; r < p; r++) if (mod(r * r - K.t * r + K.n, p) === 0) roots.push(r);
      const type = !roots.length ? "inert" : roots.length === 1 ? "ramified" : "split";
      const inP = (a, b, r) => r === null ? mod(a, p) === 0 && mod(b, p) === 0 : mod(a + b * r, p) === 0;
      const r1 = roots.length ? roots[0] : null, r2 = roots.length === 2 ? roots[1] : null;
      const NP = type === "inert" ? p * p : p;
      // a generator, if P is principal: an element of P of norm N(P)
      let gen = null; const lim = 12;
      for (let a = -lim; a <= lim && !gen; a++) for (let b = -lim; b <= lim; b++) if (qnorm(K, a, b) === NP && inP(a, b, r1)) { gen = [a, b]; break; }
      const pane = narrow ? { x: 0, y: 0, w: W, h: Math.min(W * 0.9, H - 20) } : { x: 0, y: 0, w: W * 0.62, h: H };
      const span = 7.5, sc = Math.min(pane.w, pane.h) / (2 * span), cx = pane.x + pane.w / 2, cy = pane.y + pane.h / 2;
      const P2 = (a, b) => [cx + (a + b * K.w[0]) * sc, cy - b * K.w[1] * sc];
      k.save(); k.beginPath(); k.rect(pane.x + 4, pane.y + 4, pane.w - 8, pane.h - 8); k.clip();
      k.strokeStyle = alpha(C.line, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(pane.x, cy); k.lineTo(pane.x + pane.w, cy); k.moveTo(cx, pane.y); k.lineTo(cx, pane.y + pane.h); k.stroke();
      const bmax = Math.ceil(span / K.w[1]) + 1;
      for (let b = -bmax; b <= bmax; b++) for (let a = -Math.ceil(span) - 4; a <= Math.ceil(span) + 4; a++) {
        const [x, y] = P2(a, b); if (x < pane.x - 5 || x > pane.x + pane.w + 5 || y < pane.y - 5 || y > pane.y + pane.h + 5) continue;
        const A = inP(a, b, r1), B2 = r2 !== null && inP(a, b, r2);
        if (A && B2) dot(k, x, y, 5.5, C.ink);
        else if (A) dot(k, x, y, 5, C.accent);
        else if (B2) dot(k, x, y, 4.5, null, C.data, 2);
        else dot(k, x, y, 2, alpha(C.muted, 0.55));
      }
      if (gen) { const units = K.d === -1 ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : K.d === -3 ? [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] : [[1, 0], [-1, 0]];
        units.forEach(([u, v]) => { const g = [gen[0] * u - K.n * gen[1] * v, gen[0] * v + gen[1] * u + K.t * gen[1] * v], [x, y] = P2(g[0], g[1]); dot(k, x, y, 10, null, C.ink, 2); }); }
      k.restore();
      k.strokeStyle = alpha(C.line, 0.9); k.strokeRect(pane.x + 4, pane.y + 4, pane.w - 8, pane.h - 8);
      label(k, "0", cx + 5, cy + 14, { size: 10 });
      const Pname = type === "inert" ? `(${p})` : `(${p}, ω − ${r1})`, poly = K.one ? `x² − x + ${K.n}` : `x² + ${K.n}`;
      const fact = type === "inert" ? "irreducible" : type === "ramified" ? `(x − ${r1})²` : `(x − ${r1})(x − ${r2})`;
      const ideal = type === "split" ? `(${p}) = P·P′` : type === "ramified" ? `(${p}) = P²` : `(${p}) stays prime`;
      if (!narrow) {
        const x0 = pane.w + 22;
        [["field", `ℚ(√${K.d})`], ["ω", wname(K)], ["disc D", K.D], [`${poly} mod ${p}`, fact], ["so", ideal], ["P", Pname], ["N(P)", NP], ["principal?", gen ? `yes: (${gen[0]} + ${gen[1]}ω)` : "no"]].forEach(([t, v], i) => {
          label(k, t, x0, 30 + i * 26, { size: 12 }); label(k, String(v), W - 10, 30 + i * 26, { size: 12, color: C.ink, align: "right" }); });
        label(k, "● P   ○ P′ (conjugate)   ◎ generator", x0, 30 + 8 * 26 + 10, { size: 11 });
      }
      out.innerHTML = `In ℤ[ω], ω = ${wname(K)}, the minimal polynomial ${poly} of ω is <b>${fact}</b> mod ${p}, so ${p} is <b>${type}</b>: ${ideal}` + (type === "inert" ? "." : `, with P = ${Pname} (orange points; ${type === "split" ? "the conjugate P′ is ringed" : "here P = P′"}).`) +
        ` N(P) = ${NP}. ` + (gen ? `P is principal, generated by ${gen[0]} + ${gen[1]}ω (ringed with its unit multiples), of norm ${NP}.`
          : `No element of P has norm ${NP}, so <b>P is not principal</b>: the class group of ℚ(√${K.d}) is nontrivial, and unique factorisation of elements fails, though ideals still factor uniquely.`);
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Algebraic number theory · reduced binary quadratic forms and the class number ----------
  const sqf = n => { n = Math.abs(n); for (let q = 2; q * q <= n; q++) if (n % (q * q) === 0) return false; return true; };
  const FUND = []; for (let D = -3; D >= -600; D--) { if ((mod(D, 4) === 1 && sqf(D)) || (mod(D, 4) === 0 && [2, 3].includes(mod(D / 4, 4)) && sqf(D / 4))) FUND.push(D); }
  function reducedForms(D) {
    const outF = [];
    for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) {
      if (mod(b * b - D, 4 * a)) continue; const c = (b * b - D) / (4 * a);
      if (c < a || (b < 0 && a === c) || gcd(gcd(a, b), c) !== 1) continue; outF.push([a, b, c]);
    }
    return outF;
  }
  L.register("pm-forms", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { di: FUND.indexOf(-23) };
    knobs(root, S, 0);
    const inp = root.querySelector("input[data-k=di]"); if (inp) inp.max = String(FUND.length - 1);
    const dOut = root.querySelector("[data-out=di]");
    function draw() {
      const D = FUND[Math.round(S.di)], F = reducedForms(D), h = F.length, { k, W, H } = shape(cv, 0.46, 1.0), narrow = W < 600;
      if (dOut) dOut.textContent = String(D).replace("-", "−");
      const ymax = Math.max(1.4, Math.sqrt(-D) / 2 * 1.25), y0 = 0.45;
      const E = { left: narrow ? 30 : 46, top: 20, width: (narrow ? W - 40 : W * 0.6 - 60), height: H - 50 };
      const X = x => E.left + (x + 0.75) / 1.5 * E.width, Y = y => E.top + E.height - (Math.log(y) - Math.log(y0)) / (Math.log(ymax) - Math.log(y0)) * E.height;
      // the fundamental domain |x| ≤ 1/2, |τ| ≥ 1, with a log scale on y
      k.fillStyle = alpha(C.accent, 0.08); k.beginPath(); k.moveTo(X(-0.5), Y(ymax));
      for (let i = 0; i <= 60; i++) { const th = Math.PI * 2 / 3 - i / 60 * Math.PI / 3; k.lineTo(X(Math.cos(th)), Y(Math.sin(th))); }
      k.lineTo(X(0.5), Y(ymax)); k.closePath(); k.fill();
      k.save(); k.beginPath(); k.rect(E.left, E.top, E.width, E.height); k.clip();
      k.strokeStyle = alpha(C.accent, 0.6); k.lineWidth = 1.2; k.beginPath(); for (let i = 0; i <= 90; i++) { const th = Math.PI * 0.9 - i / 90 * Math.PI * 0.8, y = Math.sin(th); if (y < y0) continue; const px = X(Math.cos(th)), py = Y(y); i ? k.lineTo(px, py) : k.moveTo(px, py); } k.stroke();
      [-0.5, 0.5].forEach(x => { k.beginPath(); k.moveTo(X(x), Y(Math.sqrt(3) / 2)); k.lineTo(X(x), Y(ymax)); k.stroke(); }); k.restore();
      k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(E.left, E.top, E.width, E.height);
      [-0.5, 0, 0.5].forEach(x => label(k, String(x).replace("-", "−"), X(x), E.top + E.height + 14, { size: 10, align: "center" }));
      [0.5, 1, 2, 5, 10, 20].filter(y => y < ymax).forEach(y => label(k, String(y), E.left - 5, Y(y) + 4, { size: 10, align: "right" }));
      label(k, "Re τ", E.left + E.width, E.top + E.height + 14, { size: 10, align: "right" });
      label(k, "Im τ (log scale)", E.left, E.top - 6, { size: 10 });
      F.forEach(([a, b, c], i) => { const x = -b / (2 * a), y = Math.sqrt(-D) / (2 * a); dot(k, X(x), Y(y), 6, a === 1 ? C.data : C.accent, C.panel, 1.5); if (h <= 12 && !narrow) label(k, `(${a}, ${b}, ${c})`.replace(/-/g, "−"), X(x) + 9, Y(y) + 4, { size: 11, color: C.ink }); });
      if (!narrow) {
        const x0 = W * 0.6 + 10;
        label(k, `D = ${D}`.replace("-", "−"), x0, 30, { size: 14, color: C.ink });
        label(k, `h(D) = ${h}`, x0, 56, { size: 14, color: C.accent });
        F.slice(0, 14).forEach(([a, b, c], i) => label(k, `${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}xy + ${c}y²`, x0, 86 + i * 20, { size: 11, color: C.ink }));
        if (F.length > 14) label(k, `… ${F.length - 14} more`, x0, 86 + 14 * 20, { size: 11 });
      }
      const heeg = [-3, -4, -7, -8, -11, -19, -43, -67, -163].includes(D);
      out.innerHTML = `Discriminant D = ${D} (the field ℚ(√${mod(D, 4) === 0 ? D / 4 : D})). Each reduced form ax² + bxy + cy² with b² − 4ac = D, |b| ≤ a ≤ c is one ideal class, the ideal (a, (−b + √D)/2), and sits at τ = (−b + √D)/2a in the shaded fundamental domain. ` +
        `There are <b>h(D) = ${h}</b>` + (h === 1 ? ` (class number one${heeg ? ": one of the nine Heegner discriminants, so ℤ[ω] has unique factorisation" : ""})` : "") + `. The blue point is the principal form x² + ⋯, the identity of the class group.`;
    }
    return { el: root, tick() { draw(); } };
  });
  // ---------- analytic number theory · Riemann's explicit formula: ψ(x) rebuilt from the zeros of ζ ----------
  const ZZ = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832,
    52.970321, 56.446248, 59.347044, 60.831779, 65.112544, 67.079811, 69.546402, 72.067158, 75.704691, 77.144840,
    79.337375, 82.910381, 84.735493, 87.425275, 88.809111, 92.491899, 94.651344, 95.870634, 98.831194, 101.317851];
  // ψ(x) = Σ_{p^k ≤ x} log p, as a step function on integers
  let PSI = null;
  const psiTab = N => { if (PSI && PSI.length > N) return PSI; const T = sieve(N), ps = new Float64Array(N + 1);
    for (let n = 2; n <= N; n++) { let m = n, p = T.spf[n]; while (m % p === 0) m /= p; ps[n] = ps[n - 1] + (m === 1 ? Math.log(p) : 0); } return (PSI = ps); };
  const psiExplicit = (x, nz) => { const lx = Math.log(x), r = Math.sqrt(x); let s = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - 1 / (x * x));
    for (let j = 0; j < nz; j++) { const g = ZZ[j]; s -= 2 * r * (0.5 * Math.cos(g * lx) + g * Math.sin(g * lx)) / (0.25 + g * g); } return s; };
  L.register("pm-explicit", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { nz: 10, X: 50 };
    knobs(root, S, 0);
    wire(root, S, {}, () => {});
    function draw() {
      const { k, W, H } = shape(cv, 0.42, 0.9), nz = Math.round(S.nz), X = Math.round(S.X), ps = psiTab(1000);
      const top = Math.ceil(X * 1.15 / 10) * 10, B = boxIn({ x: 0, y: 0, w: W, h: H }, 0, X, 0, top, 46, 22, 20, 40);
      const step = X <= 30 ? 5 : X <= 60 ? 10 : 20, xs = [], ys = [];
      for (let v = 0; v <= X; v += step) xs.push(v); for (let v = 0; v <= top; v += top <= 60 ? 10 : 20) ys.push(v);
      axes(k, B, { xs, ys, grid: true, xl: "x" });
      path(k, B, [[0, 0], [X, X]], alpha(C.muted, 0.8), 1.2, [4, 4]);
      const st = []; for (let n = 1; n <= X; n++) { st.push([n, ps[n - 1] || 0]); st.push([n, ps[n]]); } st.push([X, ps[X]]);
      path(k, B, st, C.ink, 2);
      const ap = []; for (let i = 0; i <= 900; i++) { const x = 1.02 + (X - 1.02) * i / 900; ap.push([x, psiExplicit(x, nz)]); }
      path(k, B, ap, C.accent, 1.8);
      const lx = B.left + 10; let ly = B.top + 12;
      [[W < 600 ? "ψ(x)" : "ψ(x) = Σ log p over prime powers pᵏ ≤ x", C.ink, null], [W < 600 ? `explicit formula, ${nz} zero pairs` : `x − Σ over ${nz} pairs of zeros − log 2π − ½ log(1 − x⁻²)`, C.accent, null], ["y = x", alpha(C.muted, 0.8), [4, 4]]].forEach(([t, c, d]) => {
        k.strokeStyle = c; k.lineWidth = 2; k.setLineDash(d || []); k.beginPath(); k.moveTo(lx, ly - 4); k.lineTo(lx + 20, ly - 4); k.stroke(); k.setLineDash([]);
        label(k, t, lx + 26, ly, { size: W < 600 ? 10 : 12, color: C.ink }); ly += 17; });
      const x0 = X + 0.5, err = Math.abs(psiExplicit(x0, nz) - ps[X]);
      out.innerHTML = `Riemann's explicit formula: ψ(x) = x − Σ<sub>ρ</sub> x<sup>ρ</sup>/ρ − log 2π − ½ log(1 − x<sup>−2</sup>), one term per zero ρ = ½ + iγ of ζ. ` +
        `Each pair ρ, ρ̄ adds a wave 2√x (½ cos(γ ln x) + γ sin(γ ln x))/(¼ + γ²). With <b>${nz}</b> pair${nz === 1 ? "" : "s"} (γ up to ${nz ? ZZ[nz - 1].toFixed(1) : "–"}), the smooth curve ` +
        (nz ? `already climbs the staircase: at x = ${x0}, ψ = ${ps[X].toFixed(2)} and the sum gives ${psiExplicit(x0, nz).toFixed(2)} (off by ${err.toFixed(2)}).` : `is just x: the primes are invisible without the zeros.`) +
        ` More zeros sharpen the jumps at prime powers. The waves have amplitude about √x because every zero found so far has real part ½.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- analytic number theory · prime races: primes in the residue classes mod q ----------
  const totient = q => { let r = 0; for (let a = 1; a <= q; a++) if (gcd(a, q) === 1) r++; return r; };
  L.register("pm-prime-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { q: "4", lg: 4 };
    const show = knobs(root, S, 1);
    wire(root, S, {}, () => show());
    const xo = root.querySelector("[data-out=lg]"), cache = {};
    function draw() {
      const q = +S.q, N = Math.round(10 ** S.lg), T = sieve(1000000), K = kinds(), ph = totient(q);
      if (xo) xo.textContent = N.toLocaleString("en");
      const cls = []; for (let a = 1; a < q; a++) if (gcd(a, q) === 1) cls.push(a);
      const key = `${q}:${N}`;
      if (cache.key !== key) {
        const cnt = new Map(cls.map(a => [a, 0])), M = 300, race = cls.map(() => []);
        let tot = 0, inCls = 0, nextS = 0;
        for (let n = 2; n <= N; n++) {
          if (T.spf[n] === n) { tot++; if (cnt.has(n % q)) { cnt.set(n % q, cnt.get(n % q) + 1); inCls++; } }
          if (n >= nextS) { cls.forEach((a, i) => race[i].push([n, cnt.get(a) - inCls / ph])); nextS += Math.max(1, N / M); }
        }
        Object.assign(cache, { key, cnt, race, tot, inCls });
      }
      const { cnt, race, tot, inCls } = cache;
      const { k, a, b, narrow } = panes(cv, { frac: 0.4, wide: 0.42, narrow: 1.4 });
      // bars
      const mx = Math.max(...cnt.values()) * 1.15, Bb = boxIn(a, 0, cls.length, 0, mx, 52, 26, 10, 34), bw = Bb.width / cls.length;
      axes(k, Bb, { ys: [0, mx / 2, mx].map(v => Math.round(v)), fy: v => v.toLocaleString("en") });
      cls.forEach((r, i) => { const v = cnt.get(r), x = Bb.left + i * bw + bw * 0.15; k.fillStyle = alpha(K[i % K.length], 0.8); k.fillRect(x, Bb.Y(v), bw * 0.7, Bb.Y(0) - Bb.Y(v));
        label(k, `${r}`, x + bw * 0.35, Bb.top + Bb.height + 15, { align: "center", size: 12, color: C.ink }); });
      k.setLineDash([5, 4]); k.strokeStyle = C.ink; k.lineWidth = 1.2; k.beginPath(); k.moveTo(Bb.left, Bb.Y(inCls / ph)); k.lineTo(Bb.left + Bb.width, Bb.Y(inCls / ph)); k.stroke(); k.setLineDash([]);
      label(k, `primes p ≤ x with p ≡ a (mod ${q})`, a.x + 6, a.y + 14, { size: 11 });
      // race: count minus fair share
      let lo = 0, hi = 0; race.forEach(r => r.forEach(([, v]) => { lo = Math.min(lo, v); hi = Math.max(hi, v); }));
      const pad = Math.max(1, (hi - lo) * 0.1), Br = boxIn(b, 0, N, lo - pad, hi + pad, 46, 26, 12, 34);
      const tick = v => Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v));
      axes(k, Br, { xs: [0, N / 2, N], fx: v => v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)), ys: [Math.round(lo), 0, Math.round(hi)].filter((v, i, A) => A.indexOf(v) === i), fy: tick });
      path(k, Br, [[0, 0], [N, 0]], alpha(C.muted, 0.8), 1, [3, 3]);
      race.forEach((r, i) => path(k, Br, r, K[i % K.length], 1.8));
      label(k, `π(x; ${q}, a) − π(x)/φ(${q}), as x grows`, b.x + 6, b.y + 14, { size: 11 });
      const qr = cls.filter(r => cls.some(t => (t * t) % q === r)), nqr = cls.filter(r => !qr.includes(r));
      out.innerHTML = `Up to x = ${N.toLocaleString("en")} there are ${tot.toLocaleString("en")} primes; φ(${q}) = ${ph}, so each class's fair share is ${(inCls / ph).toFixed(1)}. Counts: ` +
        cls.map(r => `${r}: <b>${cnt.get(r)}</b>`).join(", ") + `. ` +
        `Dirichlet's theorem says each class gets infinitely many primes, and the prime number theorem for progressions says each gets a share → 1/φ(q). ` +
        (nqr.length && qr.length > 0 ? `But the races are biased: the non-squares mod ${q} (${nqr.join(", ")}) usually lead the squares (${qr.join(", ")}). That is <b>Chebyshev's bias</b>: counting primes rather than prime powers leaves out the squares of primes, which all land in the square classes, and that correction, of size about √x/ln x, tips the race. The lead still changes hands infinitely often.` : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
