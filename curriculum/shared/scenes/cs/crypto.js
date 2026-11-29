// Tour and playground figures for the cryptography and security chapters: block-cipher modes and the two-time pad,
// birthday collisions and Merkle proofs, Diffie-Hellman and toy RSA, the TLS handshake and certificate chains,
// stack smashing and timing attacks, zero-knowledge rounds and secret sharing. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, fit, label, knobs, wire, box, axes, curve, dot } = L;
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
  const setOut = (root, key, text) => { const o = root.querySelector(`[data-out="${key}"]`); if (o) o.textContent = text; };
  // A small 32-bit mixing hash (not cryptographic), used only to label pictures.
  const mix = s => { let h = 0x811c9dc5; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
  const hex4 = s => mix(s).toString(16).padStart(8, "0").slice(0, 4);
  const powmod = (b, e, m) => { let r = 1n, x = BigInt(b) % BigInt(m), E = BigInt(e); const M = BigInt(m); while (E > 0n) { if (E & 1n) r = r * x % M; x = x * x % M; E >>= 1n; } return Number(r); };

  // ---------- Symmetric tour: ECB against CTR on a picture ----------
  const IW = 32, IH = 20, BW = 4;
  const pixel = (x, y) => { const d = Math.hypot(x - 9, y - 10); return (d < 7.5 && d > 3.2) || (x >= 16 && x <= 29 && y >= 9 && y <= 11) || ((x === 24 || x === 25 || x === 28 || x === 29) && y >= 12 && y <= 14) ? 1 : 0; };
  L.register("sym-ecb", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { mode: "ecb" }; wire(root, S, {}, () => {});
    const r = L.rng(9), perm = [...Array(16).keys()]; for (let i = 15; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const ks = [...Array(IW * IH / BW)].map(() => Math.floor(r() * 16));
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.25 : 0.34);
      const pw = nr ? W - 24 : (W - 60) / 2, cell = Math.min(pw / IW, (nr ? (H - 70) / 2 : H - 40) / IH), iw = cell * IW, ih = cell * IH;
      const ox1 = nr ? (W - iw) / 2 : 20 + (pw - iw) / 2, oy1 = 22, ox2 = nr ? ox1 : W / 2 + 10 + (pw - iw) / 2, oy2 = nr ? oy1 + ih + 36 : oy1;
      label(k, "plaintext image", ox1, oy1 - 8, { size: 11, color: C.muted });
      label(k, S.mode === "ecb" ? "encrypted, ECB mode" : "encrypted, CTR mode", ox2, oy2 - 8, { size: 11, color: C.muted });
      let distinct = new Set(), blocks = 0;
      for (let y = 0; y < IH; y++) for (let b = 0; b < IW / BW; b++) {
        let v = 0; for (let i = 0; i < BW; i++) v = v * 2 + pixel(b * BW + i, y);
        const idx = y * (IW / BW) + b, c = S.mode === "ecb" ? perm[v] : perm[(v ^ ks[idx]) & 15] ^ ks[(idx * 7 + 3) % ks.length];
        distinct.add(c); blocks++;
        for (let i = 0; i < BW; i++) {
          const x = b * BW + i;
          k.fillStyle = pixel(x, y) ? C.ink : alpha(C.ink, 0.06); k.fillRect(ox1 + x * cell, oy1 + y * cell, cell - 0.5, cell - 0.5);
          const bit = (c >> (BW - 1 - i)) & 1;
          k.fillStyle = bit ? alpha(C.data, 0.85) : alpha(C.accent, 0.35); k.fillRect(ox2 + x * cell, oy2 + y * cell, cell - 0.5, cell - 0.5);
        }
      }
      out.innerHTML = S.mode === "ecb" ? `Each row is cut into 4-pixel blocks, and ECB encrypts every block on its own with the same key. Equal plaintext blocks give equal ciphertext blocks, so the outline survives encryption: <b>${blocks}</b> blocks but only <b>${distinct.size}</b> different ciphertext values.` :
        `CTR mode encrypts a counter for each position and XORs the result into the block, so equal plaintext blocks at different positions encrypt differently. The picture is gone: <b>${distinct.size}</b> different values across ${blocks} blocks, with no pattern to follow.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Symmetric playground: dragging a guessed word across a two-time pad ----------
  const P1 = "attack the east gate at dawn....", P2 = "the password is swordfish today.";
  L.register("sym-crib", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pos: 0, crib: "password" }; knobs(root, S, 0); ints(root, S, ["pos"]); wire(root, S, {}, () => {});
    const X = [...P1].map((c, i) => c.charCodeAt(0) ^ P2.charCodeAt(i));
    const reveal = (crib, pos) => [...crib].map((c, i) => String.fromCharCode(X[pos + i] ^ c.charCodeAt(0)));
    const plaus = s => s.every(c => c === " " || (c >= "a" && c <= "z") || c === ".");
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.3);
      const crib = S.crib, maxp = P1.length - crib.length, pos = Math.max(0, Math.min(maxp, Math.round(S.pos)));
      const n = P1.length, cw = (W - 24) / n, x0 = 12, fs = Math.min(13, cw * 1.25);
      const row = (y, chars, color, hi = () => false) => chars.forEach((c, i) => { if (c == null) return; if (hi(i)) rbox(k, x0 + i * cw, y - 10, cw - 1, 20, { fill: alpha(C.accent, 0.18), stroke: null, r: 3 }); label(k, c, x0 + (i + 0.5) * cw, y, { align: "center", base: "middle", size: fs, color }); });
      label(k, "c1 ⊕ c2 = p1 ⊕ p2 (the key cancels), shown as hex digits", x0, 16, { size: 10.5, color: C.muted });
      row(36, X.map(v => (v >> 4).toString(16)), C.muted); row(52, X.map(v => (v & 15).toString(16)), C.muted);
      const cribRow = Array(n).fill(null); [...crib].forEach((c, i) => cribRow[pos + i] = c === " " ? "␣" : c);
      label(k, "guess for one message", x0, 80, { size: 10.5, color: C.muted });
      row(98, cribRow, C.data, i => i >= pos && i < pos + crib.length);
      const rev = reveal(crib, pos), revRow = Array(n).fill(null); rev.forEach((c, i) => revRow[pos + i] = c === " " ? "␣" : (c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126) ? "·" : c);
      label(k, "what it implies for the other", x0, 126, { size: 10.5, color: C.muted });
      row(144, revRow, plaus(rev) ? C.good : C.bad, i => i >= pos && i < pos + crib.length);
      const B = box(0, maxp, 0, 1, x0, 170, W - 2 * x0, H - 196);
      for (let p = 0; p <= maxp; p++) { const ok = plaus(reveal(crib, p)); rbox(k, B.X(p) - 3, ok ? B.top : B.top + B.height * 0.6, 6, ok ? B.height : B.height * 0.4, { fill: p === pos ? C.accent : ok ? alpha(C.good, 0.7) : alpha(C.muted, 0.3), stroke: null, r: 2 }); }
      label(k, "offsets where the result looks like lowercase text (tall bars)", x0, H - 8, { size: 10.5, color: C.muted });
      out.innerHTML = `Two messages were encrypted with the same pad. XORing the ciphertexts removes the key and leaves <b>p1 ⊕ p2</b>. Guess a word in one message at offset <b>${pos}</b>: XORing it in gives "<b>${rev.join("")}</b>" in the other, which ${plaus(rev) ? "<b>looks like English</b>, so the guess is probably right" : "is gibberish, so the guess is wrong here"}. Correct guesses extend each other until both messages are read.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Hashes tour: the birthday bound ----------
  L.register("hash-birthday", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { b: 64, t: 32 }; knobs(root, S, 0); ints(root, S, ["b", "t"]);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const b = Math.round(S.b), t = Math.min(b, Math.round(S.t)), B = box(0, b, 0, 1, 46, 16, W - 62, H - 56); setOut(root, "t", String(t));
      const coll = x => -Math.expm1(-(2 ** (2 * x - b - 1))), pre = x => -Math.expm1(-(2 ** (x - b)));
      axes(k, B, { xs: [0, b / 4, b / 2, 3 * b / 4, b], ys: [0, 0.5, 1], fx: x => `2^${Math.round(x)}`, fy: y => `${y * 100}%`, xl: "hashes computed (log scale)", grid: true });
      curve(k, B, coll, 0, b, C.bad, 2.5); curve(k, B, pre, 0, b, C.data, 2.5);
      dot(k, B.X(t), B.Y(coll(t)), 6, C.bad); dot(k, B.X(t), B.Y(pre(t)), 6, C.data);
      label(k, nr ? "some collision" : "P(some two inputs collide)", B.left + 8, B.top + 12, { size: 11, color: C.bad });
      label(k, nr ? "hit a given hash" : "P(hit one given output)", B.left + 8, B.top + 28, { size: 11, color: C.data });
      out.innerHTML = `A ${b}-bit hash has 2<sup>${b}</sup> outputs. After 2<sup>${t}</sup> hashes, some two inputs collide with probability <b>${fmt(100 * coll(t), coll(t) < 0.01 ? 3 : 1)}%</b>, but the chance of matching one given output is only <b>${pre(t) < 1e-4 ? pre(t).toExponential(1) : fmt(100 * pre(t), 1) + "%"}</b>. Collisions arrive around 2<sup>${b / 2}</sup>, the square root: that's why 256-bit hashes give 128-bit collision resistance.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Hashes playground: a Merkle proof ----------
  L.register("hash-merkle", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { leaf: 5, tamper: "off" }; knobs(root, S, 0); ints(root, S, ["leaf"]); wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.34);
      const li = Math.round(S.leaf), recs = [...Array(8)].map((_, i) => `record ${i}`);
      const honest = [recs.map(r => hex4("L" + r))]; while (honest[honest.length - 1].length > 1) { const lv = honest[honest.length - 1]; honest.push(lv.filter((_, j) => j % 2 === 0).map((h, j) => hex4("N" + h + lv[2 * j + 1]))); }
      const claimed = S.tamper === "on" ? `record ${li}!` : recs[li];
      let h = hex4("L" + claimed), idx = li; const comp = [h];
      for (let l = 0; l < 3; l++) { const sib = honest[l][idx ^ 1]; h = hex4("N" + (idx & 1 ? sib + h : h + sib)); idx >>= 1; comp.push(h); }
      const ok = h === honest[3][0], rowY = l => H - 30 - l * (H - 60) / 3;
      const pos = (l, j) => [W * (j + 0.5) / (8 >> l), rowY(l)];
      for (let l = 1; l <= 3; l++) honest[l].forEach((_, j) => { const [x, y] = pos(l, j); [2 * j, 2 * j + 1].forEach(c => { const [cx, cy] = pos(l - 1, c); k.strokeStyle = alpha(C.ink, 0.2); k.lineWidth = 1; k.beginPath(); k.moveTo(x, y + 11); k.lineTo(cx, cy - 11); k.stroke(); }); });
      const bw = nr ? Math.min(38, W / 8 - 4) : 64;
      for (let l = 0; l <= 3; l++) honest[l].forEach((hv, j) => {
        const [x, y] = pos(l, j), onPath = (li >> l) === j, sib = ((li >> l) ^ 1) === j && l < 3;
        const fill = onPath ? alpha(ok ? C.good : C.bad, 0.22) : sib ? alpha(C.data, 0.22) : C.panel;
        rbox(k, x - bw / 2, y - 11, bw, 22, { fill, stroke: alpha(C.ink, onPath || sib ? 0.5 : 0.2) });
        label(k, onPath ? comp[l] : hv, x, y, { align: "center", base: "middle", size: nr ? 9.5 : 11, color: onPath || sib ? C.ink : C.muted });
        if (l === 0 && !nr) label(k, j === li ? claimed : recs[j].replace("record ", "r"), x, y + 24, { align: "center", base: "middle", size: 10, color: j === li ? C.ink : C.muted });
      });
      label(k, `root on record: ${honest[3][0]}`, 10, 16, { size: 11, color: C.muted });
      out.innerHTML = `To prove record ${li} is in the tree, send it with the <b>3 blue sibling hashes</b>. The verifier hashes up the path (green or red) and compares with the published root ${honest[3][0]}: ${ok ? "<b>they match</b>, so the record is included" : `<b>mismatch</b> (${h}): the altered record is rejected`}. A tree of a billion records needs only 30 sibling hashes. (Hashes shortened to 4 hex digits for display.)`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Public-key tour: Diffie-Hellman in a small group ----------
  L.register("pk-dh", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 23, b: 61 }; knobs(root, S, 0); ints(root, S, ["a", "b"]);
    const p = 101, g = 2;
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.32);
      const a = Math.round(S.a), b = Math.round(S.b), A = powmod(g, a, p), Bv = powmod(g, b, p), s = powmod(Bv, a, p);
      const B = box(0, 100, 0, 100, 46, 14, W - 62, H - 54);
      axes(k, B, { xs: [0, 25, 50, 75, 100], ys: [0, 50, 100], xl: "exponent x", yl: "2^x mod 101" });
      for (let x = 0; x < 100; x++) dot(k, B.X(x), B.Y(powmod(g, x, p)), 2.6, alpha(C.ink, 0.35));
      dot(k, B.X(a), B.Y(A), 6, C.accent); dot(k, B.X(b), B.Y(Bv), 6, C.data);
      k.strokeStyle = alpha(C.good, 0.8); k.setLineDash([4, 4]); k.lineWidth = 1.5; k.beginPath(); k.moveTo(B.left, B.Y(s)); k.lineTo(B.left + B.width, B.Y(s)); k.stroke(); k.setLineDash([]);
      label(k, `shared secret ${s}`, B.left + B.width - 4, B.Y(s) - 6, { align: "right", size: 11, color: C.good });
      out.innerHTML = `Public: p = 101 and g = 2. Alice picks secret a = <b>${a}</b> and sends A = 2<sup>a</sup> mod 101 = <b>${A}</b> (orange); Bob picks b = <b>${b}</b> and sends B = <b>${Bv}</b> (blue). Each raises the other's number to their own secret: B<sup>a</sup> = A<sup>b</sup> = <b>${s}</b> (green line). An eavesdropper sees 101, 2, ${A} and ${Bv}, and must find a from 2<sup>a</sup>: the grey dots show how scrambled powers are. With a 2048-bit p, or an elliptic curve, no known method does it in reasonable time.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Public-key playground: toy RSA ----------
  const PR = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const inv = (a, m) => { let [r0, r1, s0, s1] = [a, m, 1, 0]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return ((s0 % m) + m) % m; };
  L.register("pk-rsa", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { p: 9, q: 12, m: 42 }; knobs(root, S, 0);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.9 : 0.3);
      let p = PR[Math.round(S.p)], q = PR[Math.round(S.q)]; if (p === q) q = PR[(Math.round(S.q) + 1) % PR.length];
      setOut(root, "p", String(p)); setOut(root, "q", String(q));
      const n = p * q, phi = (p - 1) * (q - 1); let e = 3; while (gcd(e, phi) !== 1) e += 2;
      const d = inv(e, phi), m = Math.round(S.m) % n; setOut(root, "m", String(m));
      const c = powmod(m, e, n), back = powmod(c, d, n);
      const cols = nr ? 1 : 2, bx = (i, j) => [16 + j * (W - 16) / cols, 24 + i * (nr ? 28 : 30)];
      const lines = [["public key", `n = p·q = ${p}·${q} = ${n}, e = ${e}`, C.data], ["private key", `d = e⁻¹ mod φ(n) = ${d}, φ(n) = ${phi}`, C.accent],
        ["encrypt", `c = m^e mod n = ${m}^${e} mod ${n} = ${c}`, C.data], ["decrypt", `c^d mod n = ${c}^${d} mod ${n} = ${back}`, C.accent],
        ["check", `e·d = ${e * d} = ${Math.floor(e * d / phi)}·φ(n) + ${(e * d) % phi}`, C.muted]];
      lines.forEach(([t, v, col], i) => { const [x, y] = nr ? bx(2 * i, 0) : bx(i, 0); label(k, t, x, y, { size: 11, color: col }); label(k, v, nr ? x : x + 110, nr ? y + 15 : y, { size: nr ? 11 : 12.5, color: C.ink }); });
      if (!nr) {
        const B = box(0, n - 1, 0, n - 1, W * 0.62, 12, W * 0.36 - 16, H - 40);
        k.strokeStyle = alpha(C.ink, 0.25); k.strokeRect(B.left, B.top, B.width, B.height);
        for (let x = 0; x < n; x += Math.max(1, Math.floor(n / 160))) dot(k, B.X(x), B.Y(powmod(x, e, n)), 1.6, alpha(C.data, 0.55));
        dot(k, B.X(m), B.Y(c), 5, C.accent);
        label(k, "m ↦ m^e mod n: a scrambling permutation", B.left, H - 10, { size: 10.5, color: C.muted });
      }
      out.innerHTML = `With primes ${p} and ${q}, anyone can encrypt with (n, e) = (${n}, ${e}), but decrypting needs d = ${d}, which comes from φ(n) = (p − 1)(q − 1) and so from the factors. Message ${m} encrypts to <b>${c}</b> and decrypts back to <b>${back}</b>. Real RSA uses primes of 1,024 bits or more, where factoring n is out of reach, and pads messages first.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Protocols tour: the TLS handshake, with and without an attacker ----------
  const MSGS = [["ClientHello: nonce, key share g^a, versions", 1], ["ServerHello: nonce, key share g^b", -1], ["Certificate: example.com's public key, signed by a CA", -1],
    ["CertificateVerify: signature over the whole transcript", -1], ["Finished: MAC over the transcript (both ways)", 0], ["Application data, encrypted with keys from g^ab", 0]];
  L.register("tls-handshake", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { step: 6, mitm: "off", check: "on" }; knobs(root, S, 0); ints(root, S, ["step"]); wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.15 : 0.36);
      const st = Math.round(S.step), mitm = S.mitm === "on", chk = S.check === "on";
      const xc = nr ? 30 : 70, xs = nr ? W - 30 : W - 70, xm = (xc + xs) / 2, top = 40, gap = (H - top - 30) / 6;
      [[xc, "client"], [xs, "server"]].forEach(([x, t]) => { label(k, t, x, 16, { align: "center", size: 12, color: C.ink }); k.strokeStyle = alpha(C.ink, 0.3); k.lineWidth = 1.5; k.beginPath(); k.moveTo(x, 26); k.lineTo(x, H - 10); k.stroke(); });
      if (mitm) { rbox(k, xm - 40, 4, 80, 22, { fill: alpha(C.bad, 0.15), stroke: alpha(C.bad, 0.6) }); label(k, "attacker", xm, 15, { align: "center", base: "middle", size: 11, color: C.bad }); k.strokeStyle = alpha(C.bad, 0.35); k.setLineDash([3, 4]); k.beginPath(); k.moveTo(xm, 26); k.lineTo(xm, H - 10); k.stroke(); k.setLineDash([]); }
      const abortAt = mitm && chk ? 2 : 99;
      MSGS.slice(0, st).forEach(([t, dir], i) => {
        const y = top + (i + 0.5) * gap, fromC = dir >= 0 && i !== 4 ? true : false;
        const dead = i > abortAt;
        const col = dead ? alpha(C.muted, 0.4) : mitm && i >= 1 && i <= 3 ? C.bad : i >= 4 ? C.good : C.data;
        if (dir === 0) { arrow(k, xc + 4, y - 4, xs - 4, y - 4, col, 1.6); arrow(k, xs - 4, y + 4, xc + 4, y + 4, col, 1.6); }
        else if (fromC) arrow(k, xc + 4, y, xs - 4, y, col, 1.6); else arrow(k, xs - 4, y, xc + 4, y, col, 1.6);
        let text = mitm && i === 1 ? "ServerHello: key share g^m (attacker's)" : mitm && i === 2 ? "Certificate: attacker's key, self-signed" : mitm && i === 3 ? "CertificateVerify: signed with attacker's key" : t;
        label(k, nr ? text.split(":")[0] : text, xm, y - 9, { align: "center", size: nr ? 10 : 11, color: dead ? alpha(C.muted, 0.6) : C.ink });
        if (i === 2 && mitm && chk) label(k, "✗ client: not signed by a trusted CA, abort", xc + 6, y + 14, { size: nr ? 9.5 : 10.5, color: C.bad });
      });
      const res = !mitm ? "Without an attacker the client checks the certificate chain and the transcript signature, both sides derive the same keys from g<sup>ab</sup>, and the Finished MACs confirm nobody altered the handshake." :
        chk ? "The attacker can replace the key share, but it can't produce a certificate for example.com signed by a CA the client trusts, so the client <b>aborts</b> at the certificate. This check is what defeats a man in the middle." :
          "With certificate checking off, the client accepts the attacker's key: the handshake <b>completes, with the attacker</b>, who decrypts everything and relays it to the real server on a second connection. Encryption without authentication protects against eavesdroppers only.";
      out.innerHTML = `Step ${st} of 6. ${res}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Protocols playground: validating a certificate chain ----------
  L.register("tls-chain", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { name: "ok", date: "ok", root: "ok", sig: "ok" }; wire(root, S, {}, () => {});
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.96 : 0.3);
      const certs = [["Root CA", S.root === "ok" ? "in the browser's trust store" : "unknown to the browser"], ["Intermediate CA", "signed by the root"], [S.name === "ok" ? "example.com" : "evil.example", S.date === "ok" ? "valid until 2027" : "expired in 2025"]];
      const checks = [[S.root === "ok", "chain ends at a trusted root"], [S.sig === "ok", "each signature verifies with the issuer's key"], [S.date === "ok", "every certificate is within its validity dates"], [S.name === "ok", "leaf name matches example.com"]];
      const bw = nr ? W - 40 : 220, bh = 44;
      certs.forEach(([t, sub], i) => {
        const x = nr ? 20 : 24, y = 14 + i * (bh + (nr ? 22 : 18)), bad = (i === 0 && S.root !== "ok") || (i === 2 && (S.name !== "ok" || S.date !== "ok")) || (i === 1 && S.sig !== "ok");
        rbox(k, x, y, bw, bh, { fill: bad ? alpha(C.bad, 0.14) : alpha(C.good, 0.1), stroke: alpha(bad ? C.bad : C.ink, 0.45) });
        label(k, t, x + 10, y + 17, { size: 12, color: C.ink }); label(k, i === 1 && S.sig !== "ok" ? "signature doesn't verify" : sub, x + 10, y + 34, { size: 10.5, color: C.muted });
        if (i < 2) arrow(k, x + bw / 2, y + bh + 2, x + bw / 2, y + bh + (nr ? 20 : 16), alpha(C.ink, 0.45), 1.3);
      });
      const cx = nr ? 20 : 290, cy = nr ? 14 + 3 * (bh + 22) + 4 : 26;
      checks.forEach(([ok, t], i) => label(k, `${ok ? "✓" : "✗"} ${t}`, cx, cy + i * 22, { size: nr ? 10.5 : 12, color: ok ? C.good : C.bad }));
      const all = checks.every(c => c[0]);
      out.innerHTML = all ? "Every check passes, so the browser trusts that the public key in the leaf belongs to <b>example.com</b> and continues the handshake." :
        `The browser <b>refuses the connection</b>: ${checks.filter(c => !c[0]).map(c => c[1].replace(/^./, s => s.toLowerCase())).join("; ")} fails. Each check stops a different attack: a self-made CA, a forged or altered certificate, a stolen old key, or a valid certificate for the wrong site.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Vulnerabilities tour: overflowing a stack buffer ----------
  L.register("vuln-stack", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { len: 12, canary: "off" }; knobs(root, S, 0); ints(root, S, ["len"]); wire(root, S, {}, () => {});
    const regions = [[0, 16, "buffer[16]", () => C.data], [16, 24, "canary", () => C.good], [24, 32, "return address", () => C.accent], [32, 40, "caller's frame", () => C.muted]];
    function draw() {
      const nr = narrowOf(cv), perRow = nr ? 20 : 40, rows = 40 / perRow, cw = cv.clientWidth || 800, ce = (cw - 24) / perRow;
      const { k, W, H } = fit(cv, (34 + rows * ce + (rows - 1) * 48 + 30) / cw);
      const len = Math.round(S.len), can = S.canary === "on", cell = (W - 24) / perRow;
      for (let i = 0; i < 40; i++) {
        const r = Math.floor(i / perRow), x = 12 + (i % perRow) * cell, y = 34 + r * (cell + 48), reg = regions.find(g => i >= g[0] && i < g[1]);
        const isCan = reg[2] === "canary";
        rbox(k, x + 1, y, cell - 2, cell, { fill: i < len ? alpha(C.bad, 0.55) : alpha(isCan && !can ? C.muted : reg[3](), 0.18), stroke: alpha(C.ink, 0.25), r: 3 });
        if (i < len && cell > 14) label(k, i < 16 ? "A" : "?", x + cell / 2, y + cell / 2, { align: "center", base: "middle", size: 10, color: C.ink });
      }
      regions.forEach(([a, b, t, col]) => { const r = Math.floor(a / perRow), x = 12 + (a % perRow) * cell, y = 34 + r * (cell + 48); label(k, t === "canary" && !can ? (nr ? "padding" : "padding (no canary)") : t, x + 2, y - 8, { size: nr ? 9.5 : 11, color: col() }); });
      label(k, nr ? "the copy writes left to right →" : "low addresses → high addresses; the copy writes left to right", 12, H - 8, { size: 10.5, color: C.muted });
      const hitCan = len > 16, hitRet = len > 24;
      out.innerHTML = `The function copies <b>${len}</b> bytes of input into a 16-byte buffer without checking the length. ` +
        (!hitCan ? "It fits; nothing else is touched." : !hitRet ? (can ? "It overwrites part of the <b>canary</b>, a random value placed before the return address; the check before returning sees the change and aborts the program." : "It spills into the padding, corrupting data but not yet control flow.") :
          can ? "It reaches the return address, but it had to overwrite the <b>canary</b> on the way; the function checks the canary before returning and <b>aborts</b> instead of jumping to the attacker's address." :
            "It overwrites the <b>return address</b>: when the function returns, the CPU jumps wherever the input says, so the attacker chooses the next code to run.");
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Vulnerabilities playground: a timing attack on string comparison ----------
  L.register("vuln-timing", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { noise: 1, reps: 30 }; knobs(root, S, 0); ints(root, S, ["noise", "reps"]);
    const secret = [0x5e, 0xc2, 0x3a, 0x91, 0x07, 0xd4];
    let known = [], last = null, r = L.rng(4), queries = 0;
    const measure = guess => { let t = 0, all = true; for (let i = 0; i < guess.length; i++) { t += 1; if (guess[i] !== secret[i]) { all = false; break; } } if (all) t += 1; return t + S.noise * 2 * (r() + r() + r() - 1.5); };
    function step() {
      if (known.length >= secret.length) return;
      const reps = Math.round(S.reps), times = [];
      for (let v = 0; v < 256; v++) { let s = 0; for (let j = 0; j < reps; j++) s += measure([...known, v, ...Array(secret.length - known.length - 1).fill(0)]); times.push(s / reps); queries += reps; }
      const best = times.indexOf(Math.max(...times)); last = { times, best, pos: known.length, right: best === secret[known.length] };
      known.push(best);
    }
    const reset = () => { known = []; last = null; queries = 0; r = L.rng(4); };
    wire(root, S, { step, all: () => { while (known.length < secret.length) step(); }, reset });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.8 : 0.3);
      const lo = last ? Math.min(...last.times) - 0.2 : 0, top = last ? Math.max(...last.times) - lo : 2;
      const B = box(0, 256, 0, Math.max(1.5, top * 1.08), 46, 34, W - 62, H - 74);
      axes(k, B, { xs: [0, 64, 128, 192, 256], ys: [], xl: nr ? "next byte's guessed value" : "guessed value of the next byte (bar: average time above the fastest)" });
      if (last) last.times.forEach((t, v) => rbox(k, B.X(v), B.Y(t - lo), Math.max(1, B.width / 256 - 0.3), B.Y(0) - B.Y(t - lo), { fill: v === last.best ? (last.right ? C.good : C.bad) : alpha(C.data, 0.55), stroke: null, r: 0 }));
      const shown = known.map((v, i) => { const ok = v === secret[i]; return { t: v.toString(16).padStart(2, "0"), ok }; });
      label(k, "recovered: ", 12, 18, { size: 12, color: C.muted });
      shown.forEach((s, i) => label(k, s.t, 100 + i * 28, 18, { size: 12, color: s.ok ? C.good : C.bad }));
      for (let i = shown.length; i < secret.length; i++) label(k, "??", 100 + i * 28, 18, { size: 12, color: C.muted });
      out.innerHTML = last ? `Byte ${last.pos + 1}: each of the 256 guesses was timed ${Math.round(S.reps)} times. A comparison that stops at the first wrong byte takes one step longer when this byte is right, so the slowest guess is <b>${last.right ? "the right one" : known.slice(0, last.pos).some((v, i) => v !== secret[i]) ? "meaningless: an earlier byte is already wrong, so every guess fails at the same place" : "wrong this time: the noise hid the signal"}</b>. ${queries.toLocaleString()} queries so far, against 256<sup>6</sup> ≈ 2.8 × 10<sup>14</sup> for blind guessing.${last.right ? "" : " Average over more repeats, or press Restart."}` :
        "A server checks a secret token with a comparison that stops at the first wrong byte. Press <b>Next byte</b> to time all 256 guesses for the first byte.";
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Zero-knowledge tour: the cave with a magic door ----------
  L.register("zk-cave", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { who: "knows" }; let r = L.rng(8), rounds = 0, alive = true, lastR = null;
    const round = () => { if (!alive) return; const side = r() < 0.5 ? "A" : "B", ask = r() < 0.5 ? "A" : "B"; const pass = S.who === "knows" || side === ask; rounds++; if (!pass) alive = false; lastR = { side, ask, pass }; };
    const reset = () => { r = L.rng(8 + Math.floor(Math.random() * 1000)); rounds = 0; alive = true; lastR = null; };
    wire(root, S, { round, ten: () => { for (let i = 0; i < 10; i++) round(); }, reset }, reset);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.32);
      const cx = nr ? W / 2 : W * 0.3, cy = H * (nr ? 0.45 : 0.48), R = Math.min(H * (nr ? 0.3 : 0.34), nr ? W * 0.32 : 120);
      k.strokeStyle = alpha(C.ink, 0.45); k.lineWidth = 16; k.lineCap = "round"; k.beginPath(); k.arc(cx, cy, R, Math.PI * 0.53, Math.PI * 2.47); k.stroke();
      k.strokeStyle = alpha(C.ink, 0.45); k.beginPath(); k.moveTo(cx, cy + R - 2); k.lineTo(cx, cy + R + 30); k.stroke();
      k.strokeStyle = C.panel; k.lineWidth = 12; k.beginPath(); k.arc(cx, cy, R, Math.PI * 0.53, Math.PI * 2.47); k.stroke();
      k.beginPath(); k.moveTo(cx, cy + R - 6); k.lineTo(cx, cy + R + 32); k.stroke(); k.lineCap = "butt";
      k.fillStyle = C.accent; k.fillRect(cx - 3, cy - R - 10, 6, 20); label(k, "door", cx, cy - R - 18, { align: "center", size: 10.5, color: C.accent });
      label(k, "A", cx - R - 22, cy, { align: "center", base: "middle", size: 13, color: C.ink }); label(k, "B", cx + R + 22, cy, { align: "center", base: "middle", size: 13, color: C.ink });
      label(k, "entrance", cx + 14, cy + R + 26, { size: 10.5, color: C.muted });
      if (lastR) {
        const ang = lastR.side === "A" ? Math.PI * 1.05 : -Math.PI * 0.05; dot(k, cx + R * Math.cos(ang), cy + R * Math.sin(ang), 8, lastR.pass ? C.good : C.bad);
        label(k, `Peggy went in by ${lastR.side}; Victor shouts "${lastR.ask}"`, nr ? 10 : W * 0.58, nr ? H - 8 : 40, { size: 11.5, color: C.ink });
      }
      if (!nr) {
        label(k, `rounds passed: ${alive ? rounds : rounds - 1}`, W * 0.58, 66, { size: 11.5, color: C.muted });
        const m = Math.max(0, alive ? rounds : rounds - 1);
        if (m) label(k, `a cheater survives ${m} round${m === 1 ? "" : "s"} with probability 2^-${m}`, W * 0.58, 88, { size: 11.5, color: C.muted });
      }
      const n = alive ? rounds : rounds - 1;
      out.innerHTML = (S.who === "knows" ? "Peggy knows the word that opens the door, so she can always come out the side Victor names." : "Peggy doesn't know the word: she can only come out the side she went in.") +
        ` ${alive ? `She has passed <b>${rounds}</b> round${rounds === 1 ? "" : "s"}.` : `<b>Caught</b> in round ${rounds}: Victor asked for the other side, so he knows she was bluffing.`} A cheater passes each round with probability 1/2${n && alive ? `, so after ${n} round${n === 1 ? "" : "s"} Victor is fooled with probability 2<sup>−${n}</sup> ≈ ${fmt(2 ** -n, n > 9 ? 5 : 3)}` : ""}. Yet Victor learns nothing he couldn't have staged himself: a video of the rounds proves nothing to anyone else.`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- Zero-knowledge playground: Shamir secret sharing ----------
  L.register("zk-shamir", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { t: 3, k: 2 }; knobs(root, S, 0); ints(root, S, ["t", "k"]);
    const lag = (pts, x) => pts.reduce((s, [xi, yi], i) => s + yi * pts.reduce((pr, [xj], j) => j === i ? pr : pr * (x - xj) / (xi - xj), 1), 0);
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.85 : 0.32);
      const t = Math.round(S.t), kk = Math.round(S.k), secret = 4;
      const coef = [secret, -2.4, 0.9, -0.12].slice(0, t), f = x => coef.reduce((s, a, i) => s + a * x ** i, 0);
      const shares = [1, 2, 3, 4, 5].map(x => [x, f(x)]), shown = shares.slice(0, kk);
      const ys = shares.map(s => s[1]).concat([secret, 0]), lo = Math.min(...ys, -6) - 1, hi = Math.max(...ys, 10) + 1;
      const B = box(-0.3, 5.5, lo, hi, 40, 14, W - 56, H - 50);
      axes(k, B, { xs: [0, 1, 2, 3, 4, 5], ys: [], xl: "x (share number)" });
      k.strokeStyle = alpha(C.ink, 0.2); k.beginPath(); k.moveTo(B.X(0), B.top); k.lineTo(B.X(0), B.top + B.height); k.stroke();
      if (kk < t) {
        [-4, 0, 8, 12].forEach((s2, i) => { const pts = [[0, s2], ...shown]; while (pts.length < t) pts.push([6 + pts.length, s2 / 2 + i]); curve(k, B, x => lag(pts.slice(0, t), x), -0.3, 5.5, alpha(C.data, 0.45), 1.5, { dash: [4, 4] }); dot(k, B.X(0), B.Y(s2), 4, alpha(C.data, 0.6)); });
      }
      curve(k, B, f, -0.3, 5.5, kk >= t ? C.good : alpha(C.good, 0.25), kk >= t ? 2.5 : 1.5);
      shares.forEach(([x, y], i) => dot(k, B.X(x), B.Y(y), 5, i < kk ? C.accent : C.panel, alpha(C.accent, i < kk ? 1 : 0.4), 2));
      dot(k, B.X(0), B.Y(secret), 6, kk >= t ? C.good : C.panel, C.good, 2);
      label(k, "secret = f(0)", B.X(0) + 8, B.Y(secret) - 8, { size: 11, color: C.good });
      out.innerHTML = `The secret ${secret} is f(0) for a random polynomial f of degree ${t - 1}, and share i is f(i). Any ${t} shares fix the polynomial, and so the secret. You hold <b>${kk}</b> share${kk === 1 ? "" : "s"} (orange). ` +
        (kk >= t ? `That's enough: the green curve through them is the only one of degree ${t - 1}, and it crosses x = 0 at <b>${secret}</b>.` : `That's not enough: for every candidate secret there is a curve of degree ${t - 1} through your shares (blue dashes show a few), so the shares are consistent with any secret. Over a finite field, as in practice, they are consistent with every secret equally.`);
    }
    return { el: root, tick() { draw(); } };
  });
})();
