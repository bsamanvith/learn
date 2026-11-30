// Tour and playground figures for the NLP chapters: text processing, n-gram language models, text
// classification, word embeddings and recurrent networks. Each registers with learn.js.
(() => {
  const L = window.Learn; if (!L) return;
  const { rng, gauss, fmt, C, alpha, fit, panes, boxIn, box, label, dot, knobs, wire, axes, path } = L;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const narrowOf = cv => cv.clientWidth < 600;
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ======================================================================================
  // Text processing
  // ======================================================================================

  // Tour: a string as characters, code points and UTF-8 bytes, under each normalisation form.
  L.register("utf8-bytes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), inp = root.querySelector("input[type=text]");
    const S = { form: "none" };
    wire(root, S, {}, () => draw());
    root.querySelectorAll("[data-text]").forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.text; draw(); }));
    inp.addEventListener("input", () => draw());
    function utf8(cp) {
      if (cp < 0x80) return [cp];
      if (cp < 0x800) return [0xc0 | cp >> 6, 0x80 | cp & 63];
      if (cp < 0x10000) return [0xe0 | cp >> 12, 0x80 | cp >> 6 & 63, 0x80 | cp & 63];
      return [0xf0 | cp >> 18, 0x80 | cp >> 12 & 63, 0x80 | cp >> 6 & 63, 0x80 | cp & 63];
    }
    function draw() {
      const raw = inp.value.slice(0, 40), s = S.form === "none" ? raw : raw.normalize(S.form);
      const cps = Array.from(s), nr = narrowOf(cv);
      const bw = nr ? 17 : 21, gap = 8, rowH = 98;
      // lay the code points out in rows that wrap at the canvas width
      const W0 = cv.clientWidth || 300, cells = []; let x = 8, row = 0;
      for (const ch of cps) {
        const cp = ch.codePointAt(0), bytes = utf8(cp), w = Math.max(bytes.length * bw, 44);
        if (x + w > W0 - 8 && x > 8) { x = 8; row++; }
        cells.push({ ch, cp, bytes, x, row, w }); x += w + gap;
      }
      const rows = Math.max(1, row + 1), { k, W } = fit(cv, (rows * rowH + 34) / W0);
      label(k, nr ? "code points and UTF-8 bytes" : "character · code point · UTF-8 bytes (lead byte orange, continuation teal)", 8, 14, { size: 11 });
      for (const c of cells) {
        const y = 26 + c.row * rowH, comb = /\p{M}/u.test(c.ch);
        k.fillStyle = alpha(comb ? C.accent : C.ink, 0.06); k.fillRect(c.x, y, c.w, 34);
        k.strokeStyle = alpha(C.line, 0.9); k.lineWidth = 1; k.strokeRect(c.x + 0.5, y + 0.5, c.w - 1, 33);
        const glyph = comb ? "◌" + c.ch : c.ch === " " ? "␠" : c.ch;
        label(k, glyph, c.x + c.w / 2, y + 18, { align: "center", base: "middle", size: 19, color: C.ink, font: C.body });
        label(k, "U+" + c.cp.toString(16).toUpperCase().padStart(4, "0"), c.x + c.w / 2, y + 48, { align: "center", size: nr ? 9.5 : 10.5, color: comb ? C.accent : C.muted });
        c.bytes.forEach((b, i) => {
          const bx = c.x + (c.w - c.bytes.length * bw) / 2 + i * bw, col = c.bytes.length > 1 && i === 0 ? C.accent : c.bytes.length > 1 ? C.data : C.muted;
          k.fillStyle = alpha(col, 0.16); k.fillRect(bx + 1, y + 56, bw - 2, 20);
          label(k, b.toString(16).toUpperCase().padStart(2, "0"), bx + bw / 2, y + 66, { align: "center", base: "middle", size: nr ? 9.5 : 10.5, color: C.ink });
        });
      }
      const nb = cells.reduce((t, c) => t + c.bytes.length, 0);
      let graphemes = cps.length;
      try { graphemes = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].length; } catch {}
      const nfc = raw.normalize("NFC") === raw, nfd = raw.normalize("NFD") === raw;
      out.innerHTML = `${S.form === "none" ? "as typed" : S.form}: <b>${graphemes}</b> user-perceived characters · <b>${cps.length}</b> code points · <b>${nb}</b> UTF-8 bytes · JavaScript's .length says ${s.length} (UTF-16 units) · the typed string ${nfc && nfd ? "is the same in NFC and NFD" : nfc ? "is in NFC, not NFD" : nfd ? "is in NFD, not NFC" : "is in neither NFC nor NFD"}${cps.some(ch => /\p{M}/u.test(ch)) ? " · orange boxes are combining marks, which attach to the character before them" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Tour: one sentence through several tokenisers, each result drawn as a row of chips.
  L.register("tokenisers", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { ex: 0 }; wire(root, S, {}, () => {});
    const EX = [
      "Dr. O'Neil paid $3.50 (a 12.5% tip) in the U.S.",
      "I can't believe it's only £4.99 — #bargain :-)",
      "We're re-reading the state-of-the-art e-mail.",
      "我喜欢自然语言处理。",
    ];
    // JavaScript's \w is ASCII-only even with the u flag, so letters are spelled out as Unicode classes,
    // which matches the behaviour of Python's re in the chapter's code.
    const w = String.raw`[\p{L}\p{N}_]`, re = src => new RegExp(src.replaceAll("WW", w), "gu");
    const RX = re(String.raw`https?://\S+|[\w.+-]+@\w+(?:\.\w+)+|[$£€]?\d+(?:[.,]\d+)*%?|(?:[A-Z]\.){2,}|WW+(?:'WW+)?|[^\p{L}\p{N}_\s]`);
    const PENN = re(String.raw`n't\b|'(?:s|re|ve|ll|d|m)\b|[$£€]?\d+(?:[.,]\d+)*%?|(?:[A-Z]\.){2,}|WW+?(?=n't\b)|WW+(?='(?:s|re|ve|ll|d|m)\b)|WW+(?:'WW+)?|[^\p{L}\p{N}_\s]`);
    const tok = {
      "split on spaces": s => s.split(/\s+/).filter(Boolean),
      "regex tokeniser": s => s.match(RX) || [],
      "Penn-style clitics": s => s.match(PENN) || [],
      "characters": s => Array.from(s).filter(c => !/\s/.test(c)),
    };
    function draw() {
      const s = EX[S.ex], nr = narrowOf(cv), W0 = cv.clientWidth || 300, rows = [], ch = nr ? 22 : 24, fs = nr ? 12 : 13;
      const meas = document.createElement("canvas").getContext("2d"); meas.font = `${fs}px ${C.mono}`;
      let y = 22;
      for (const [name, f] of Object.entries(tok)) {
        const ts = f(s), chips = []; let x = 8; y += 18; const y0 = y;
        for (const t of ts) { const w = meas.measureText(t).width + 12; if (x + w > W0 - 8 && x > 8) { x = 8; y += ch + 6; } chips.push({ t, x, y, w }); x += w + 5; }
        rows.push({ name, y0, chips, n: ts.length }); y += ch + 16;
      }
      const { k } = fit(cv, (y + 4) / W0);
      label(k, s, 8, 14, { size: nr ? 12 : 13, color: C.ink });
      rows.forEach((r, i) => {
        label(k, `${r.name}: ${r.n} tokens`, 8, r.y0 - 5, { size: 11, color: i === 1 ? C.accent : C.muted });
        r.chips.forEach(c => { k.fillStyle = alpha(i === 1 ? C.accent : C.data, 0.14); k.fillRect(c.x, c.y, c.w, ch); k.strokeStyle = alpha(i === 1 ? C.accent : C.data, 0.5); k.lineWidth = 1; k.strokeRect(c.x + 0.5, c.y + 0.5, c.w - 1, ch - 1); label(k, c.t, c.x + 6, c.y + ch / 2 + 0.5, { base: "middle", size: fs, color: C.ink }); });
      });
      const notes = ["the regex keeps $3.50, 12.5% and U.S. whole but splits Dr. from its full stop", "only the Penn-style rules separate the negation n't, which a sentiment model wants as its own token", "hyphens and apostrophes: every tokeniser makes a different choice, and none is wrong", "Chinese has no spaces: a word pattern swallows the whole sentence, and characters (or a dictionary segmenter) are the fallback"];
      out.innerHTML = `${notes[S.ex]} · orange: the chapter's regex tokeniser`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Zipf-distributed word draws: cumulative table over R ranks for exponent s.
  function zipfTable(s, R) { const c = new Float64Array(R); let t = 0; for (let r = 0; r < R; r++) { t += Math.pow(r + 1, -s); c[r] = t; } for (let r = 0; r < R; r++) c[r] /= t; return c; }
  function draw1(c, u) { let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < u) lo = m + 1; else hi = m; } return lo; }

  // Tour: Zipf's law (rank against frequency) and Heaps' law (vocabulary against text length).
  L.register("zipf-heaps", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { s: 1.1, logn: 4.5, seed: 1 }; knobs(root, S, 2);
    const oN = root.querySelector("[data-out=logn]");
    wire(root, S, { regen: () => { S.seed++; key = ""; } });
    const R = 100000; let key = "", res = null;
    function compute() {
      const n = Math.round(Math.pow(10, S.logn)), kk = `${S.s}|${n}|${S.seed}`; if (kk === key) return res; key = kk;
      const c = zipfTable(S.s, R), r = rng(3 + S.seed * 17), cnt = new Map(), growth = [];
      let next = 10;
      for (let t = 1; t <= n; t++) { const w = draw1(c, r()); cnt.set(w, (cnt.get(w) || 0) + 1); if (t === next || t === n) { growth.push([t, cnt.size]); next = Math.ceil(next * 1.25); } }
      const freq = [...cnt.values()].sort((a, b) => b - a);
      // expected vocabulary, sum_r 1 - (1 - p_r)^n, at the same lengths
      const p = new Float64Array(R); for (let i = 0; i < R; i++) p[i] = c[i] - (i ? c[i - 1] : 0);
      const theory = growth.map(([t]) => { let v = 0; for (let i = 0; i < R; i++) v -= Math.expm1(t * Math.log1p(-p[i])); return [t, v]; });
      const hapax = freq.filter(f => f === 1).length;
      return (res = { n, freq, growth, theory, p, hapax });
    }
    function draw() {
      const R1 = compute(), P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.2 }), k = P.k; if (oN) oN.textContent = R1.n.toLocaleString();
      const lf = Math.log10(R1.freq[0]), lr = Math.log10(R1.freq.length);
      const A = boxIn(P.a, 0, Math.max(1, Math.ceil(lr)), 0, Math.ceil(lf), 40, 26, 10, 36);
      const ax = [...Array(A.width ? Math.ceil(lr) + 1 : 1).keys()], ay = [...Array(Math.ceil(lf) + 1).keys()];
      axes(k, A, { xs: ax, ys: ay, fx: v => v ? "10^" + v : "1", fy: v => v ? "10^" + v : "1", xl: "rank r", grid: true });
      label(k, "count of the r-th most frequent word", P.a.x + 4, P.a.y + 12, { size: 11 });
      const pts = []; for (let i = 0; i < R1.freq.length; i = i < 50 ? i + 1 : Math.ceil(i * 1.04)) pts.push([Math.log10(i + 1), Math.log10(R1.freq[i])]);
      pts.forEach(([x, y]) => dot(k, A.X(x), A.Y(y), 2.2, alpha(C.data, 0.85)));
      path(k, A, [[0, Math.log10(R1.n * R1.p[0])], [lr, Math.log10(R1.n * R1.p[0]) - S.s * lr]], C.accent, 1.6, [5, 4]);
      label(k, `slope −s = −${fmt(S.s, 2)}`, A.X(lr * 0.55), A.Y(Math.log10(R1.n * R1.p[0]) - S.s * lr * 0.55) - 10, { color: C.accent, size: 11 });
      const lv = Math.log10(Math.max(...R1.theory.map(t => t[1]), R1.growth.at(-1)[1]));
      const B = boxIn(P.b, 1, Math.ceil(S.logn), 0, Math.ceil(lv), 40, 26, 10, 36);
      axes(k, B, { xs: [...Array(Math.ceil(S.logn)).keys()].map(v => v + 1), ys: [...Array(Math.ceil(lv) + 1).keys()], fx: v => "10^" + v, fy: v => v ? "10^" + v : "1", xl: "tokens read n", grid: true });
      label(k, "distinct words seen, V(n)", P.b.x + 4, P.b.y + 12, { size: 11 });
      path(k, B, R1.theory.map(([t, v]) => [Math.log10(t), Math.log10(v)]), C.accent, 1.6, [5, 4]);
      R1.growth.forEach(([t, v]) => dot(k, B.X(Math.log10(t)), B.Y(Math.log10(v)), 2.4, C.data));
      const g = R1.growth, i0 = Math.floor(g.length / 2), beta = Math.log(g.at(-1)[1] / g[i0][1]) / Math.log(g.at(-1)[0] / g[i0][0]);
      out.innerHTML = `${R1.n.toLocaleString()} draws from a Zipf law with exponent s = ${fmt(S.s, 2)} over 100,000 word types · <b>${R1.freq.length.toLocaleString()}</b> distinct words seen, ${fmt(100 * R1.hapax / R1.freq.length, 0)}% of them only once · vocabulary growing like n^<b>${fmt(beta, 2)}</b> at the end${S.s > 1 ? ` (Heaps' exponent 1/s = ${fmt(1 / S.s, 2)} in the limit)` : " (for s ≤ 1 nearly every draw is new until the 100,000 types run out)"} · dashed: the expected values`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: a regular-expression tester that highlights matches and lists their groups.
  L.register("regex-lab", root => {
    const pat = root.querySelector("[data-role=pattern]"), txt = root.querySelector("[data-role=text]"), view = root.querySelector("[data-role=view]"), out = root.querySelector("[data-role=readout]");
    const S = { preset: "" };
    const presets = {
      tokens: String.raw`https?://\S+|[\w.+-]+@\w+(?:\.\w+)+|\$?\d+(?:[.,]\d+)*%?|(?:[A-Z]\.){2,}|\w+(?:'\w+)?|[^\w\s]`,
      numbers: String.raw`[-+]?\d+(?:,\d{3})*(?:\.\d+)?%?`,
      dates: String.raw`(\d{4})-(\d{2})-(\d{2})`,
      emails: String.raw`([\w.+-]+)@(\w+(?:\.\w+)+)`,
      capitals: String.raw`\b[A-Z][a-z]+\b`,
      ing: String.raw`\b(\w+?)ing\b`,
    };
    wire(root, S, {}, () => { if (presets[S.preset]) { pat.value = presets[S.preset]; run(); } });
    pat.addEventListener("input", () => { S.preset = ""; root.querySelectorAll('[data-opt=preset] button').forEach(b => b.setAttribute("aria-pressed", "false")); run(); });
    txt.addEventListener("input", run);
    function run() {
      let re;
      try { re = new RegExp(pat.value, "gu"); } catch (e) { view.textContent = txt.value; out.innerHTML = `<b>not a valid pattern:</b> ${esc(e.message)}`; return; }
      if (!pat.value) { view.textContent = txt.value; out.textContent = "type a pattern"; return; }
      const s = txt.value, ms = []; let m, guard = 0;
      re.lastIndex = 0;
      while ((m = re.exec(s)) && guard++ < 5000) { if (m[0] === "") { re.lastIndex++; continue; } ms.push(m); }
      let html = "", at = 0;
      ms.forEach((m, i) => { html += esc(s.slice(at, m.index)) + `<mark class="rx-m rx-${i % 2}">${esc(m[0])}</mark>`; at = m.index + m[0].length; });
      view.innerHTML = html + esc(s.slice(at));
      const groups = ms.slice(0, 8).filter(m => m.length > 1).map(m => `<span class="mono">${esc(m[0])}</span> → ${m.slice(1).map((g, j) => `\\${j + 1} = <span class="mono">${g === undefined ? "∅" : esc(g)}</span>`).join(", ")}`);
      out.innerHTML = `<b>${ms.length}</b> match${ms.length === 1 ? "" : "es"}${ms.length ? ` · first: ${ms.slice(0, 12).map(m => `<span class="mono">${esc(m[0])}</span>`).join(" · ")}` : ""}${groups.length ? `<br>groups: ${groups.join("; ")}` : ""}`;
    }
    pat.value = presets.tokens; S.preset = "tokens"; root.querySelectorAll('[data-opt=preset] button').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === "tokens")));
    run();
    return { el: root, tick() {} };
  });

  // ======================================================================================
  // N-gram language models
  // ======================================================================================

  // The chapter's toy English: subjects agree with verbs across an optional prepositional phrase.
  const TOY = {
    nouns: { cat: "cats", dog: "dogs", bird: "birds", child: "children", teacher: "teachers", farmer: "farmers", fox: "foxes", horse: "horses", river: "rivers", house: "houses", garden: "gardens", letter: "letters", tree: "trees", box: "boxes" },
    det: [["the", "a", "this", "every"], ["the", "these", "some", "two"]], adj: ["big", "small", "old", "red", "quiet", "happy"],
    vt: { sees: "see", likes: "like", finds: "find", chases: "chase", watches: "watch", follows: "follow" }, vi: { sleeps: "sleep", runs: "run", sings: "sing", waits: "wait" },
    prep: ["near", "behind", "with", "under"], adv: ["quietly", "today", "again"],
  };
  function toySentences(count, seed) {
    const r = rng(seed), pick = xs => xs[Math.floor(r() * xs.length)], N = Object.keys(TOY.nouns), anim = N.slice(0, 8), out = [];
    const np = (ns, pl, adj = 0.3) => { const n = pick(ns); return [pick(TOY.det[pl]), ...(r() < adj ? [pick(TOY.adj)] : []), pl ? TOY.nouns[n] : n]; };
    for (let i = 0; i < count; i++) {
      const pl = +(r() < 0.5); let s = np(anim, pl);
      if (r() < 0.4) s = s.concat([pick(TOY.prep)], np(N, +(r() < 0.5), 0));
      if (r() < 0.6) { const v = pick(Object.keys(TOY.vt)); s = s.concat([pl ? TOY.vt[v] : v], np(N, +(r() < 0.5))); }
      else { const v = pick(Object.keys(TOY.vi)); s.push(pl ? TOY.vi[v] : v); if (r() < 0.3) s.push(pick(TOY.adv)); }
      s.push("."); out.push(s);
    }
    return out;
  }
  // Counts for every order up to n, with interpolated Kneser-Ney and add-k estimates (as in the chapter's code).
  class NGram {
    constructor(sents, n) {
      this.n = n; this.c = new Map(); this.ctx = new Map(); this.follow = new Map(); this.left = new Map(); this.mid = new Map();
      const V = new Set(["</s>"]), inc = (m, k, d = 1) => m.set(k, (m.get(k) || 0) + d), add = (m, k, v) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(v); };
      for (const s of sents) {
        s.forEach(w => V.add(w));
        const t = Array(n - 1).fill("<s>").concat(s, ["</s>"]);
        for (let i = n - 1; i < t.length; i++) for (let k = 1; k <= n; k++) {
          const g = t.slice(i - k + 1, i + 1), key = g.join(" "), h = g.slice(0, -1).join(" ");
          inc(this.c, key); inc(this.ctx, h); add(this.follow, h, g[k - 1]);
          if (k >= 2) add(this.left, g.slice(1).join(" "), g[0]);
        }
      }
      for (const [g, st] of this.left) { const h = g.split(" ").slice(0, -1).join(" "); inc(this.mid, h, st.size); }
      this.V = [...V].sort();
    }
    get(m, k) { return m.get(k) || 0; }
    addk(w, h, k) { const hk = h.join(" "); return (this.get(this.c, (hk ? hk + " " : "") + w) + k) / (this.get(this.ctx, hk) + k * this.V.length); }
    kn(w, h, D = 0.75, top = true) {
      const hk = h.join(" "), gk = (hk ? hk + " " : "") + w;
      if (!h.length && top) return this.get(this.c, w) / this.get(this.ctx, "");
      if (!h.length) { const l = this.left.get(w); return l ? l.size / this.get(this.mid, "") : 1 / this.V.length; }
      const lower = this.kn(w, h.slice(1), D, false);
      const cnt = top ? this.get(this.c, gk) : (this.left.get(gk)?.size || 0), tot = top ? this.get(this.ctx, hk) : this.get(this.mid, hk);
      if (!tot) return lower;
      return Math.max(cnt - D, 0) / tot + D * (this.follow.get(hk)?.size || 0) / tot * lower;
    }
    prob(w, h, method, a) { if (method === "mle") { const t = this.get(this.ctx, h.join(" ")); return t ? this.get(this.c, (h.length ? h.join(" ") + " " : "") + w) / t : 0; } return method === "add" ? this.addk(w, h, a) : this.kn(w, h, a); }
    dist(h, method, a) { return this.V.map(w => [w, this.prob(w, h, method, a)]); }
    sample(r, method = "kn", a = 0.75, max = 30) {
      const t = Array(this.n - 1).fill("<s>"), out = [];
      for (let i = 0; i < max; i++) {
        const h = t.slice(t.length - this.n + 1), d = this.dist(h, method, a); let u = r() * d.reduce((s, x) => s + x[1], 0), w = d[d.length - 1][0];
        for (const [x, p] of d) { u -= p; if (u <= 0) { w = x; break; } }
        if (w === "</s>") break; out.push(w); t.push(w);
      }
      return out;
    }
    perplexity(sents, method, a) {
      let ll = 0, N = 0;
      for (const s of sents) { const t = Array(this.n - 1).fill("<s>").concat(s, ["</s>"]); for (let i = this.n - 1; i < t.length; i++) { const p = this.prob(t[i], t.slice(i - this.n + 1, i), method, a); if (!(p > 0)) return Infinity; ll += Math.log2(p); N++; } }
      return 2 ** (-ll / N);
    }
  }
  const sortDist = d => d.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);

  // Tour: train n-gram models on the toy language, generate from them, and see the next-word distribution after a prompt.
  L.register("ngram-generate", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { n: 2, seed: 1 }, models = {}, train = toySentences(5000, 11);
    wire(root, S, { regen: () => { S.seed++; samples = null; } }, () => { samples = null; });
    const prompt = ["the", "dog", "near", "the", "cats"]; let samples = null;
    function draw() {
      const m = models[S.n] || (models[S.n] = new NGram(train, S.n)), nr = narrowOf(cv);
      if (!samples) { const r = rng(5 + S.seed * 13); samples = Array.from({ length: 4 }, () => m.sample(r).join(" ")); }
      const P = panes(cv, { frac: 0.55, wide: 0.4, narrow: 1.25 }), k = P.k;
      label(k, `${S.n}-gram samples (Kneser–Ney)`, P.a.x + 4, P.a.y + 14, { size: 11 });
      const meas = k; meas.font = `${nr ? 12 : 13}px ${C.mono}`; let y = P.a.y + 38;
      for (const s of samples) {
        const words = s.split(" "); let line = "", x = P.a.x + 4;
        for (const w of words) { const t = line ? line + " " + w : w; if (meas.measureText(t).width > P.a.w - 12 && line) { label(k, line, x, y, { size: nr ? 12 : 13, color: C.ink }); y += 18; line = "  " + w; } else line = t; }
        label(k, line, x, y, { size: nr ? 12 : 13, color: C.ink }); y += 26;
      }
      const h = S.n > 1 ? prompt.slice(prompt.length - S.n + 1) : [], d = sortDist(m.dist(h, "kn", 0.75)).slice(0, 8);
      const B = boxIn(P.b, 0, Math.max(0.05, d[0][1]) * 1.1, 0, d.length, 74, 30, 34, 10);
      label(k, `P(next | ${h.length ? h.join(" ") : "nothing"})`, P.b.x + 4, P.b.y + 14, { size: 11 });
      d.forEach(([w, p], i) => {
        const yy = B.top + i * B.height / d.length, hh = B.height / d.length - 4, verb = (w in TOY.vt) || (w in TOY.vi) || Object.values(TOY.vt).includes(w) || Object.values(TOY.vi).includes(w), sg = (w in TOY.vt) || (w in TOY.vi);
        k.fillStyle = alpha(verb ? (sg ? C.accent : C.data) : C.muted, verb ? 0.8 : 0.35); k.fillRect(B.left, yy, B.X(p) - B.left, hh);
        label(k, w, B.left - 6, yy + hh / 2, { align: "right", base: "middle", size: 11.5, color: C.ink });
        label(k, fmt(p, 2), B.X(p) + 4, yy + hh / 2, { base: "middle", size: 10.5 });
      });
      const sgMass = m.V.filter(w => (w in TOY.vt) || (w in TOY.vi)).reduce((t, w) => t + m.kn(w, h), 0), plMass = m.V.filter(w => Object.values(TOY.vt).includes(w) || Object.values(TOY.vi).includes(w)).reduce((t, w) => t + m.kn(w, h), 0);
      out.innerHTML = `trained on 5,000 toy sentences · after "${prompt.join(" ")}" the subject is singular, so the verb should be too · the ${S.n}-gram model gives singular verbs (orange) <b>${fmt(sgMass, 2)}</b> and plural verbs (teal) <b>${fmt(plMass, 2)}</b>${S.n <= 4 ? ": it can't see the subject, so it agrees with the nearer noun" : ": its context reaches the subject, though with 5,000 sentences its counts are thin"}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text figure: where smoothing moves probability, and what it does to held-out perplexity.
  L.register("smoothing-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { method: "add", logk: 0, D: 0.75, ctx: "red" }; knobs(root, S, 2);
    const oK = root.querySelector("[data-out=logk]");
    wire(root, S, {}, () => {});
    const train = toySentences(1500, 21), held = toySentences(400, 22), m = new NGram(train, 2), cache = {};
    function curve(method) {
      if (cache[method]) return cache[method];
      const xs = method === "add" ? Array.from({ length: 31 }, (_, i) => -3 + i * 0.15) : Array.from({ length: 21 }, (_, i) => 0.02 + i * 0.048);
      return (cache[method] = xs.map(x => [x, m.perplexity(held, method, method === "add" ? 10 ** x : x)]));
    }
    function draw() {
      const kk = 10 ** S.logk; if (oK) oK.textContent = fmt(kk, kk < 0.1 ? 3 : 2);
      const lk = root.querySelector("#sm-k")?.closest("label"), ld = root.querySelector("#sm-d")?.closest("label");
      if (lk) lk.style.display = S.method === "add" ? "" : "none"; if (ld) ld.style.display = S.method === "kn" ? "" : "none";
      const a = S.method === "add" ? kk : S.D, P = panes(cv, { frac: 0.56, wide: 0.42, narrow: 1.25 }), k = P.k, nr = P.narrow;
      const d = m.V.filter(w => w !== "<s>").map(w => [w, m.prob(w, [S.ctx], "mle"), m.prob(w, [S.ctx], S.method, a)]).sort((x, y) => y[1] - x[1] || y[2] - x[2]);
      const seen = d.filter(x => x[1] > 0), uns = d.filter(x => x[1] === 0), cap = nr ? 18 : 26, nu = Math.min(uns.length, nr ? 4 : 6);
      const shown = seen.slice(0, cap - nu).concat(uns.slice(0, nu)), mx = Math.max(...shown.map(x => Math.max(x[1], x[2])));
      if (seen.length > cap - nu || uns.length > nu) label(k, `(${seen.length - Math.min(seen.length, cap - nu)} seen and ${uns.length - nu} unseen words not shown)`, P.a.x + P.a.w - 4, P.a.y + 28, { align: "right", size: 10 });
      const A = boxIn(P.a, 0, shown.length, 0, mx * 1.1, 10, 30, 8, 60), bw = A.width / shown.length;
      label(k, `P(w | ${S.ctx}): MLE (outline) and smoothed (fill)`, P.a.x + 4, P.a.y + 14, { size: 11 });
      shown.forEach(([w, pm, ps], i) => {
        const x = A.left + i * bw, col = pm > 0 ? C.data : C.accent;
        k.fillStyle = alpha(col, 0.75); k.fillRect(x + 1, A.Y(ps), bw - 2, A.Y(0) - A.Y(ps));
        if (pm > 0) { k.strokeStyle = C.ink; k.lineWidth = 1; k.strokeRect(x + 1.5, A.Y(pm), bw - 3, A.Y(0) - A.Y(pm)); }
        k.save(); k.translate(x + bw / 2 + 3, A.Y(0) + 6); k.rotate(Math.PI / 2.6); label(k, w, 0, 0, { size: 9.5, color: pm > 0 ? C.ink : C.muted }); k.restore();
      });
      const unseen = d.filter(x => x[1] === 0).reduce((t, x) => t + x[2], 0);
      const cu = curve(S.method), best = cu.reduce((b, x) => x[1] < b[1] ? x : b);
      const lo = Math.min(...cu.map(x => x[1])), hi = Math.max(...cu.map(x => x[1]));
      const B = boxIn(P.b, cu[0][0], cu.at(-1)[0], lo - 0.05 * (hi - lo), hi + 0.05 * (hi - lo), 44, 30, 10, 36);
      axes(k, B, { xs: S.method === "add" ? [-3, -2, -1, 0, 1, 2] : [0, 0.25, 0.5, 0.75, 1], ys: [lo, (lo + hi) / 2, hi].map(v => +v.toFixed(1)), fx: v => S.method === "add" ? (v ? "10^" + v : "1") : String(v), fy: v => fmt(v, 1), xl: S.method === "add" ? "k (log scale)" : "discount D", grid: true });
      label(k, "held-out perplexity of the bigram model", P.b.x + 4, P.b.y + 14, { size: 11 });
      path(k, B, cu, C.data, 2);
      const here = [S.method === "add" ? S.logk : S.D, m.perplexity(held, S.method, a)];
      dot(k, B.X(here[0]), B.Y(here[1]), 5, C.accent);
      out.innerHTML = `context "${S.ctx}": ${seen.length} of ${d.length} words seen after it in training · smoothed mass on unseen words (orange) <b>${fmt(unseen, 3)}</b> · held-out perplexity <b>${fmt(here[1], 2)}</b> (best on this curve ${fmt(best[1], 2)} at ${S.method === "add" ? "k = " + fmt(10 ** best[0], 3) : "D = " + fmt(best[0], 2)})${S.method === "add" && kk >= 0.99 ? " · add-1 hands a big share of the mass to the many words never seen in this context" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: train an n-gram model on any text, generate from it, and measure held-out perplexity.
  L.register("ngram-lab", root => {
    const txt = root.querySelector("[data-role=text]"), view = root.querySelector("[data-role=view]"), out = root.querySelector("[data-role=readout]");
    const S = { n: 3, method: "kn", seed: 1 };
    let model = null, key = "";
    const toy = toySentences(3000, 31).map(s => s.join(" ")).join("\n");
    txt.value = toy;
    wire(root, S, { gen: () => { S.seed++; show(); }, toy: () => { txt.value = toy; show(); } }, () => show());
    txt.addEventListener("change", show);
    function sentences(text) {
      return text.toLowerCase().split(/\n+|(?<=[.!?])\s+/).map(l => l.match(/[\p{L}\p{N}']+|[.,!?;:]/gu) || []).filter(s => s.length);
    }
    function show() {
      const all = sentences(txt.value), cut = Math.max(1, Math.floor(all.length * 0.9)), train = all.slice(0, cut), held = all.slice(cut);
      const kk = `${txt.value.length}|${txt.value.slice(0, 200)}|${S.n}`;
      if (kk !== key) { model = new NGram(train, S.n); key = kk; }
      const a = S.method === "kn" ? 0.75 : 0.01, r = rng(3 + S.seed * 7);
      const gens = Array.from({ length: 5 }, () => model.sample(r, S.method, a, 40).join(" "));
      view.innerHTML = gens.map(g => `<div>${esc(g)}</div>`).join("");
      const pp = held.length ? model.perplexity(held, S.method, a) : NaN, tok = train.reduce((t, s) => t + s.length, 0);
      out.innerHTML = `${train.length.toLocaleString()} training sentences, ${tok.toLocaleString()} tokens, vocabulary ${model.V.length.toLocaleString()} · held-out perplexity on the last ${held.length} sentences: <b>${isFinite(pp) ? fmt(pp, 2) : "∞ (an unseen word or n-gram got probability 0)"}</b> with ${S.method === "kn" ? "interpolated Kneser–Ney, D = 0.75" : "add-k, k = 0.01"}`;
    }
    show();
    return { el: root, tick() {} };
  });

  // ======================================================================================
  // Text classification
  // ======================================================================================

  // The chapter's synthetic reviews: sentiment slots that agree with the label 80% of the time,
  // a third of them negated opposites ("not bad"), and Zipf-distributed topic words.
  const REV = {
    pos: "good great excellent wonderful love best fun perfect enjoyed brilliant".split(" "),
    neg: "bad awful boring terrible worst hate poor dull waste disappointing".split(" "),
    topic: ("the a and of to is it this film movie was in that with for as but on plot story actor acting scene scenes music director character characters time ending script camera cast one all just very really even about more some what there than his her they out who so most only also much first two then still too way").split(" "),
  };
  const revZipf = (() => { const z = REV.topic.map((_, i) => 1 / (i + 1)), t = z.reduce((a, b) => a + b, 0); let c = 0; return z.map(v => (c += v / t)); })();
  function reviews(n, seed, prior = 0.5) {
    const r = rng(seed), docs = [], ys = [], pick = xs => xs[Math.floor(r() * xs.length)];
    for (let i = 0; i < n; i++) {
      const y = +(r() < prior), d = [], L = 12 + Math.floor(r() * 28);
      for (let t = 0; t < L; t++) {
        if (r() < 0.2) { const pol = r() < 0.8 ? y : 1 - y; if (r() < 0.3) d.push("not", pick(pol ? REV.neg : REV.pos)); else d.push(pick(pol ? REV.pos : REV.neg)); }
        else { const u = r(); let j = 0; while (revZipf[j] < u) j++; d.push(REV.topic[j]); }
      }
      docs.push(d); ys.push(y);
    }
    return { docs, ys };
  }
  const feats = (d, bi) => bi ? d.concat(d.slice(1).map((w, i) => d[i] + "_" + w)) : d;
  const tokenizeReview = s => (s.toLowerCase().match(/[a-z']+/g) || []);
  // A sparse text classifier: multinomial naive Bayes or L2 logistic regression on count features.
  function trainText(docs, ys, { bi = true, model = "nb", minCount = 3 } = {}) {
    const cnt = new Map(); docs.forEach(d => feats(d, bi).forEach(t => cnt.set(t, (cnt.get(t) || 0) + 1)));
    const vocab = new Map(); [...cnt].filter(([, c]) => c >= minCount).map(([t]) => t).sort().forEach((t, j) => vocab.set(t, j));
    const D = vocab.size, rows = docs.map(d => { const m = new Map(); feats(d, bi).forEach(t => { const j = vocab.get(t); if (j !== undefined) m.set(j, (m.get(j) || 0) + 1); }); return [...m]; });
    const w = new Float64Array(D); let b = 0;
    if (model === "nb") {
      const tot = [new Float64Array(D), new Float64Array(D)], sum = [0, 0];
      rows.forEach((row, i) => row.forEach(([j, c]) => { tot[ys[i]][j] += c; sum[ys[i]] += c; }));
      for (let j = 0; j < D; j++) w[j] = Math.log((tot[1][j] + 1) / (sum[1] + D)) - Math.log((tot[0][j] + 1) / (sum[0] + D));
      const p1 = ys.reduce((a, v) => a + v, 0) / ys.length; b = Math.log(p1 / (1 - p1));
    } else {
      const m = new Float64Array(D + 1), v = new Float64Array(D + 1), g = new Float64Array(D + 1), lam = 1e-2, n = ys.length;
      for (let t = 1; t <= 300; t++) {
        g.fill(0);
        rows.forEach((row, i) => { let z = b; row.forEach(([j, c]) => { z += w[j] * c; }); const e = 1 / (1 + Math.exp(-z)) - ys[i]; row.forEach(([j, c]) => { g[j] += e * c / n; }); g[D] += e / n; });
        for (let j = 0; j <= D; j++) {
          const gj = j < D ? g[j] + lam * w[j] : g[j];
          m[j] = 0.9 * m[j] + 0.1 * gj; v[j] = 0.999 * v[j] + 0.001 * gj * gj;
          const st = 0.1 * (m[j] / (1 - 0.9 ** t)) / (Math.sqrt(v[j] / (1 - 0.999 ** t)) + 1e-8);
          if (j < D) w[j] -= st; else b -= st;
        }
      }
    }
    const score = d => { let z = b; feats(d, bi).forEach(t => { const j = vocab.get(t); if (j !== undefined) z += w[j]; }); return z; };
    const weight = t => { const j = vocab.get(t); return j === undefined ? null : w[j]; };
    return { score, weight, b, D, bi };
  }
  // Draw a review as coloured word chips (orange pushes positive, teal negative), plus negation bigrams.
  function drawReview(k, words, M, x0, y0, W, size) {
    let x = x0, y = y0; const h = size + 10;
    words.forEach((t, i) => {
      const wt = M.weight(t), bg = i && M.bi ? M.weight(words[i - 1] + "_" + t) : null;
      k.font = `${size}px ${C.mono}`; const tw = k.measureText(t).width + 10;
      if (x + tw > x0 + W && x > x0) { x = x0; y += h + 18; }
      if (wt !== null) { k.fillStyle = alpha(wt > 0 ? C.accent : C.data, clamp(Math.abs(wt) / 1.2, 0.06, 0.85)); k.fillRect(x, y, tw, h); }
      label(k, t, x + 5, y + h / 2 + 0.5, { base: "middle", size, color: wt === null ? C.muted : C.ink });
      if (bg !== null && Math.abs(bg) > 0.6) { k.strokeStyle = bg > 0 ? C.accent : C.data; k.lineWidth = 2; k.beginPath(); k.moveTo(x - 8, y + h + 4); k.lineTo(x + tw - 2, y + h + 4); k.stroke(); label(k, (bg > 0 ? "+" : "") + fmt(bg, 1), x - 6, y + h + 15, { size: 9.5, color: bg > 0 ? C.accent : C.data }); }
      x += tw + 4;
    });
    return y + h + 20;
  }

  // Tour: naive Bayes reads a review word by word; the log-odds is a sum.
  L.register("nb-explain", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), inp = root.querySelector("input[type=text]");
    const { docs, ys } = reviews(2000, 41), M = trainText(docs, ys, { bi: true, model: "nb" });
    root.querySelectorAll("[data-text]").forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.text; }));
    function draw() {
      const words = tokenizeReview(inp.value).slice(0, 40), W0 = cv.clientWidth || 300, nr = narrowOf(cv);
      // measure how tall the chips need to be, then size the canvas
      const probe = document.createElement("canvas").getContext("2d"); let lines = 1, x = 0;
      words.forEach(t => { probe.font = `${nr ? 13 : 14}px ${C.mono}`; const tw = probe.measureText(t).width + 14; if (x + tw > W0 - 16 && x > 0) { lines++; x = 0; } x += tw; });
      const { k, W } = fit(cv, (lines * 52 + 110) / W0);
      label(k, nr ? "word weight log P(w|+) − log P(w|−); underline: bigram" : "each word adds its weight log P(word | +) − log P(word | −); underlines: bigram weights", 8, 14, { size: nr ? 10 : 11 });
      const yEnd = drawReview(k, words, M, 8, 28, W - 16, nr ? 13 : 14);
      const z = M.score(words), p = 1 / (1 + Math.exp(-z)), B = box(-8, 8, 0, 1, 40, yEnd + 22, W - 80, 16);
      k.fillStyle = alpha(C.line, 0.5); k.fillRect(B.left, B.top, B.width, 16);
      k.fillStyle = alpha(z > 0 ? C.accent : C.data, 0.85); const zc = clamp(z, -8, 8); k.fillRect(Math.min(B.X(0), B.X(zc)), B.top, Math.abs(B.X(zc) - B.X(0)), 16);
      k.strokeStyle = C.ink; k.lineWidth = 1; k.beginPath(); k.moveTo(B.X(0), B.top - 4); k.lineTo(B.X(0), B.top + 20); k.stroke();
      label(k, "−", B.left - 14, B.top + 12, { size: 14, color: C.data }); label(k, "+", B.left + B.width + 6, B.top + 12, { size: 14, color: C.accent });
      label(k, `log-odds ${fmt(z, 2)}`, B.X(0) + (z > 0 ? -6 : 6), B.top + 34, { align: z > 0 ? "right" : "left", size: 11 });
      out.innerHTML = `naive Bayes trained on 2,000 synthetic reviews, words and bigrams · log-odds <b>${fmt(z, 2)}</b> = prior ${fmt(M.b, 2)} + the sum of the word and bigram weights · P(positive) = <b>${fmt(p, 3)}</b> · grey words carry no weight (unseen or too rare)`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text figure: a threshold on classifier scores, with rare positives.
  L.register("threshold-pr", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { thr: 0, logprior: Math.log10(0.05), sep: 2 }; knobs(root, S, 2);
    const oP = root.querySelector("[data-out=logprior]");
    const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
    function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
    function draw() {
      const pi = 10 ** S.logprior; if (oP) oP.textContent = fmt(100 * pi, pi < 0.1 ? 1 : 0) + "%";
      const P = panes(cv, { frac: 0.55, wide: 0.42, narrow: 1.15 }), k = P.k, mu = S.sep / 2;
      const pdf = (x, m) => Math.exp(-0.5 * (x - m) ** 2) / Math.sqrt(2 * Math.PI);
      const A = boxIn(P.a, -4, 4, 0, 0.42, 14, 30, 10, 36);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [], xl: "classifier score" });
      label(k, "score densities, scaled by class size", P.a.x + 4, P.a.y + 14, { size: 11 });
      const fill = (m, w, col, from, to) => { k.fillStyle = alpha(col, 0.35); k.beginPath(); k.moveTo(A.X(from), A.Y(0)); for (let x = from; x <= to + 1e-9; x += 0.04) k.lineTo(A.X(x), A.Y(w * pdf(x, m))); k.lineTo(A.X(to), A.Y(0)); k.closePath(); k.fill(); };
      const neg = 1 - pi, pos = pi, sc = 1 / Math.max(neg, pos);
      fill(-mu, neg * sc, C.data, -4, 4); fill(mu, pos * sc, C.accent, -4, 4);
      fill(mu, pos * sc, C.accent, S.thr, 4); fill(-mu, neg * sc, C.data, S.thr, 4);
      k.strokeStyle = C.ink; k.lineWidth = 1.5; k.setLineDash([5, 4]); k.beginPath(); k.moveTo(A.X(S.thr), A.top); k.lineTo(A.X(S.thr), A.Y(0)); k.stroke(); k.setLineDash([]);
      label(k, "predict +", A.X(S.thr) + 4, A.top + 10, { size: 10.5 });
      const tpr = 1 - Phi(S.thr - mu), fpr = 1 - Phi(S.thr + mu), tp = pi * tpr, fp = neg * fpr, prec = tp / Math.max(tp + fp, 1e-12), rec = tpr, f1 = 2 * prec * rec / Math.max(prec + rec, 1e-12), accu = tp + neg * (1 - fpr);
      // right: precision-recall curve for this prior, with the current point
      const B = boxIn(P.b, 0, 1, 0, 1, 40, 30, 10, 36), pts = [];
      for (let t = -6; t <= 6; t += 0.05) { const r = 1 - Phi(t - mu), f = 1 - Phi(t + mu); pts.push([r, pi * r / Math.max(pi * r + neg * f, 1e-12)]); }
      axes(k, B, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], xl: "recall", grid: true });
      label(k, "precision against recall", P.b.x + 4, P.b.y + 14, { size: 11 });
      path(k, B, pts, C.accent, 2); path(k, B, [[0, pi], [1, pi]], C.muted, 1, [4, 4]);
      label(k, "base rate", B.X(1) - 4, B.Y(pi) - 5, { align: "right", size: 10 });
      dot(k, B.X(rec), B.Y(prec), 5, C.ink);
      out.innerHTML = `positives ${fmt(100 * pi, pi < 0.1 ? 1 : 0)}% · threshold ${fmt(S.thr, 2)} · accuracy <b>${fmt(accu, 3)}</b> (always predicting − gets ${fmt(neg, 3)}) · precision <b>${fmt(prec, 3)}</b> · recall <b>${fmt(rec, 3)}</b> · F1 <b>${fmt(f1, 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: naive Bayes against logistic regression as the training set grows, and your own review.
  L.register("sentiment-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), inp = root.querySelector("input[type=text]");
    const S = { n: 300, model: "nb", bi: 1 };
    wire(root, S, {}, () => {});
    const sizes = [10, 30, 100, 300, 1000, 3000], test = reviews(1500, 999), pool = reviews(3000, 77), cache = new Map(), queue = [];
    sizes.forEach(n => ["nb", "lr"].forEach(m => [1, 0].forEach(bi => queue.push([n, m, bi]))));
    const get = (n, m, bi) => {
      const key = `${n}|${m}|${bi}`; if (cache.has(key)) return cache.get(key);
      const M = trainText(pool.docs.slice(0, n), pool.ys.slice(0, n), { bi: !!bi, model: m, minCount: n < 100 ? 1 : 3 });
      let ok = 0; test.docs.forEach((d, i) => { ok += (M.score(d) > 0) === (test.ys[i] === 1); });
      const r = { M, acc: ok / test.docs.length }; cache.set(key, r); return r;
    };
    function draw() {
      // train one queued model per frame, so the page stays responsive
      const cur = get(S.n, S.model, S.bi); for (let i = 0; i < queue.length; i++) { const [n, m, bi] = queue[i]; if (!cache.has(`${n}|${m}|${bi}`)) { get(n, m, bi); break; } }
      const P = panes(cv, { frac: 0.45, wide: 0.42, narrow: 1.35 }), k = P.k, nr = P.narrow;
      const A = boxIn(P.a, 0, sizes.length - 1, 0.5, 1, 40, 30, 24, 36);
      axes(k, A, { xs: sizes.map((_, i) => i), ys: [0.5, 0.75, 1], fx: i => String(sizes[i]), xl: "training reviews", grid: true });
      label(k, `test accuracy, ${S.bi ? "words + bigrams" : "words only"}`, P.a.x + 4, P.a.y + 14, { size: 11 });
      [["nb", C.data, "naive Bayes"], ["lr", C.accent, "logistic regression"]].forEach(([m, col, nm], r) => {
        const pts = sizes.map((n, i) => cache.has(`${n}|${m}|${S.bi}`) ? [i, cache.get(`${n}|${m}|${S.bi}`).acc] : null).filter(Boolean);
        path(k, A, pts, col, 2); pts.forEach(([i, a]) => dot(k, A.X(i), A.Y(a), 3.5, col));
        label(k, nm, A.left + 8, A.top + 14 + 16 * r, { size: 11, color: col });
      });
      dot(k, A.X(sizes.indexOf(S.n)), A.Y(cur.acc), 6, C.ink);
      label(k, "your review, scored by the selected model", P.b.x + 4, P.b.y + 14, { size: 11 });
      const words = tokenizeReview(inp.value).slice(0, 30), yEnd = drawReview(k, words, cur.M, P.b.x + 4, P.b.y + 28, P.b.w - 8, nr ? 12.5 : 13.5);
      const z = cur.M.score(words);
      label(k, `log-odds ${fmt(z, 2)} → P(positive) = ${fmt(1 / (1 + Math.exp(-z)), 3)}`, P.b.x + 4, Math.min(yEnd + 10, P.b.y + P.b.h - 6), { size: 12, color: z > 0 ? C.accent : C.data });
      out.innerHTML = `${S.model === "nb" ? "naive Bayes" : "logistic regression"} on ${S.n.toLocaleString()} reviews, ${S.bi ? "words + bigrams" : "words only"}, ${cur.M.D.toLocaleString()} features · test accuracy <b>${fmt(cur.acc, 3)}</b> on 1,500 reviews${cache.size < queue.length ? ` · training the other models for the curves (${cache.size}/${queue.length})` : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Word embeddings
  // ======================================================================================

  // The chapter's toy language: eight person words with three hidden attributes; the words around
  // a person depend on its attributes only.
  const PEOPLE = { king: "m royal adult", queen: "f royal adult", prince: "m royal child", princess: "f royal child", man: "m common adult", woman: "f common adult", boy: "m common child", girl: "f common child" };
  const CTX = { m: ["he", "his", "him"], f: ["she", "her", "hers"], royal: ["palace", "crown", "throne", "rules"], common: ["village", "farm", "market", "works"], adult: ["old", "tall", "married"], child: ["young", "small", "school"] };
  const FILLER = ["the", "a", "and", "then", "very", "today"], PNAMES = Object.keys(PEOPLE);
  const CWORDS = [...new Set(Object.values(CTX).flat())];
  function peopleCorpus(n, seed) {
    const r = rng(seed), pick = xs => xs[Math.floor(r() * xs.length)], out = [];
    for (let i = 0; i < n; i++) {
      const w = pick(PNAMES), words = [];
      PEOPLE[w].split(" ").forEach(a => { words.push(pick(CTX[a]), pick(CTX[a])); });
      for (let j = 0; j < 3; j++) words.push(pick(FILLER));
      for (let j = words.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [words[j], words[q]] = [words[q], words[j]]; }
      words.splice(Math.floor(r() * (words.length + 1)), 0, w); out.push(words);
    }
    return out;
  }
  // Co-occurrence counts within a window of 2, and PPMI for rows (people) against all context words.
  function ppmiPeople(corpus) {
    const vocab = [...new Set(corpus.flat())].sort(), id = new Map(vocab.map((w, i) => [w, i])), V = vocab.length;
    const C = Array.from({ length: V }, () => new Float64Array(V)); let tot = 0;
    for (const s of corpus) for (let i = 0; i < s.length; i++) for (let j = Math.max(0, i - 2); j < Math.min(s.length, i + 3); j++) if (j !== i) { C[id.get(s[i])][id.get(s[j])]++; tot++; }
    const rs = C.map(r => r.reduce((a, b) => a + b, 0)), cs = vocab.map((_, j) => C.reduce((a, r) => a + r[j], 0));
    const cols = CWORDS.concat(FILLER).filter(w => id.has(w));
    const M = PNAMES.map(w => cols.map(c => { const n = C[id.get(w)][id.get(c)]; return n > 0 ? Math.max(0, Math.log(n * tot / (rs[id.get(w)] * cs[id.get(c)]))) : 0; }));
    return { M, cols };
  }
  // Eigenvalues and eigenvectors of a small symmetric matrix (cyclic Jacobi).
  function eigSym(M) {
    const n = M.length, A = M.map(r => r.slice()), Q = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
    for (let sw = 0; sw < 60; sw++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2; if (off < 1e-20) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < n; r++) { const a = A[r][p], b = A[r][q]; A[r][p] = c * a - s * b; A[r][q] = s * a + c * b; }
        for (let r = 0; r < n; r++) { const a = A[p][r], b = A[q][r]; A[p][r] = c * a - s * b; A[q][r] = s * a + c * b; }
        for (let r = 0; r < n; r++) { const a = Q[r][p], b = Q[r][q]; Q[r][p] = c * a - s * b; Q[r][q] = s * a + c * b; }
      }
    }
    return A.map((r, i) => i).sort((i, j) => A[j][j] - A[i][i]).map(i => ({ val: A[i][i], vec: Q.map(r => r[i]) }));
  }
  // Row embeddings U_d Σ_d^(1/2) of the row-centred matrix M, via the eigen-decomposition of M Mᵀ.
  function svdRows(M, d) {
    const mu = M[0].map((_, j) => M.reduce((a, r) => a + r[j], 0) / M.length), X = M.map(r => r.map((v, j) => v - mu[j]));
    const G = X.map(a => X.map(b => a.reduce((t, v, j) => t + v * b[j], 0))), E = eigSym(G).slice(0, d);
    return { emb: X.map((_, i) => E.map(e => e.vec[i] * Math.pow(Math.max(e.val, 0), 0.25))), sv: E.map(e => Math.sqrt(Math.max(e.val, 0))) };
  }
  const cosv = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((v, i) => { d += v * b[i]; na += v * v; nb += b[i] * b[i]; }); return d / Math.sqrt(na * nb + 1e-30); };

  // Tour: count co-occurrences, take PPMI, compress with the SVD.
  L.register("pmi-svd", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { logn: 3, axes: "01" }; knobs(root, S, 1); const oN = root.querySelector("[data-out=logn]");
    wire(root, S, {}, () => {});
    let key = "", R = null;
    function draw() {
      const n = Math.round(10 ** S.logn); if (oN) oN.textContent = n.toLocaleString();
      if (key !== String(n)) { key = String(n); const pm = ppmiPeople(peopleCorpus(n, 5)); R = { ...pm, ...svdRows(pm.M, 3) }; }
      const P = panes(cv, { frac: 0.6, wide: 0.42, narrow: 1.35 }), k = P.k, nr = P.narrow;
      // left: the PPMI heatmap
      const cols = R.cols, cw = (P.a.w - 64) / cols.length, ch = Math.min(18, (P.a.h - 80) / 8), x0 = P.a.x + 60, y0 = P.a.y + 26, mx = Math.max(...R.M.flat());
      label(k, "PPMI(person, context word)", P.a.x + 4, P.a.y + 14, { size: 11 });
      R.M.forEach((row, i) => { label(k, PNAMES[i], x0 - 6, y0 + (i + 0.5) * ch, { align: "right", base: "middle", size: 10.5, color: C.ink }); row.forEach((v, j) => { k.fillStyle = alpha(C.accent, 0.05 + 0.9 * v / mx); k.fillRect(x0 + j * cw, y0 + i * ch, cw - 1, ch - 1); }); });
      cols.forEach((c, j) => { k.save(); k.translate(x0 + (j + 0.5) * cw + 3, y0 + 8 * ch + 4); k.rotate(Math.PI / 2.4); label(k, c, 0, 0, { size: nr ? 8.5 : 9.5 }); k.restore(); });
      // right: two of the three SVD coordinates
      const [ax, ay] = S.axes.split("").map(Number), pts = R.emb.map(e => [e[ax], e[ay]]), lim = Math.max(...pts.flat().map(Math.abs)) * 1.25 || 1;
      const B = boxIn(P.b, -lim, lim, -lim, lim, 10, 26, 10, 10);
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.strokeRect(B.left, B.top, B.width, B.height);
      label(k, `SVD coordinates ${ax + 1} and ${ay + 1} of the people`, P.b.x + 4, P.b.y + 14, { size: 11 });
      [["king", "queen", "man", "woman"], ["prince", "princess", "boy", "girl"], ["king", "prince", "queen", "princess"], ["man", "boy", "woman", "girl"]].forEach(([a, b, c, d]) => {
        const I = w => pts[PNAMES.indexOf(w)]; k.strokeStyle = alpha(C.data, 0.45); k.lineWidth = 1.2;
        k.beginPath(); k.moveTo(B.X(I(a)[0]), B.Y(I(a)[1])); k.lineTo(B.X(I(b)[0]), B.Y(I(b)[1])); k.moveTo(B.X(I(c)[0]), B.Y(I(c)[1])); k.lineTo(B.X(I(d)[0]), B.Y(I(d)[1])); k.stroke();
      });
      pts.forEach((p, i) => { dot(k, B.X(p[0]), B.Y(p[1]), 4.5, PEOPLE[PNAMES[i]].includes("royal") ? C.accent : C.data); label(k, PNAMES[i], B.X(p[0]) + 7, B.Y(p[1]) + 4, { size: 11, color: C.ink }); });
      const e = R.emb, I = w => e[PNAMES.indexOf(w)], off = (a, b) => I(b).map((v, j) => v - I(a)[j]);
      const par = cosv(off("man", "king"), off("woman", "queen"));
      out.innerHTML = `${n.toLocaleString()} sentences of the toy language · singular values ${R.sv.map(v => fmt(v, 2)).join(", ")} (three attributes, three directions) · the offsets man→king and woman→queen have cosine <b>${fmt(par, 3)}</b>: lines joining pairs that differ in one attribute are nearly parallel${n < 300 ? " · with so few sentences the PPMI counts are noisy and the parallelogram distorts" : ""}`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text figure: analogies as vector arithmetic in the SVD embedding, in an oblique 3-D view.
  L.register("analogy-geometry", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { q: 0, logn: 3.3, turn: 0.6 }; knobs(root, S, 2); const oN = root.querySelector("[data-out=logn]");
    wire(root, S, {}, () => {});
    const Q = [["man", "king", "woman"], ["boy", "girl", "prince"], ["queen", "princess", "man"], ["girl", "woman", "prince"]];
    let key = "", R = null;
    function draw() {
      const n = Math.round(10 ** S.logn); if (oN) oN.textContent = n.toLocaleString();
      if (key !== String(n)) { key = String(n); R = svdRows(ppmiPeople(peopleCorpus(n, 9)).M, 3); }
      const { k, W, H } = fit(cv, narrowOf(cv) ? 0.9 : 0.46), E = R.emb, sc = Math.max(...E.flat().map(Math.abs)) || 1;
      const ct = Math.cos(S.turn), st = Math.sin(S.turn), cx = W / 2, cy = H / 2 + 12, z = Math.min(W, H) * 0.33 / sc;
      const proj = v => [cx + z * (v[0] * ct - v[2] * st), cy - z * (v[1] + 0.35 * (v[0] * st + v[2] * ct))];
      const [a, b, c] = Q[S.q], I = w => E[PNAMES.indexOf(w)], target = I(b).map((v, j) => v - I(a)[j] + I(c)[j]);
      const ranked = PNAMES.filter(w => ![a, b, c].includes(w)).map(w => [w, cosv(I(w), target)]).sort((x, y) => y[1] - x[1]);
      // the parallelogram a → b, c → answer
      const arrow = (p, q, col, dash) => { const P1 = proj(p), P2 = proj(q); k.strokeStyle = col; k.lineWidth = 2; k.setLineDash(dash || []); k.beginPath(); k.moveTo(...P1); k.lineTo(...P2); k.stroke(); k.setLineDash([]); const ang = Math.atan2(P2[1] - P1[1], P2[0] - P1[0]); k.fillStyle = col; k.beginPath(); k.moveTo(...P2); k.lineTo(P2[0] - 9 * Math.cos(ang - 0.4), P2[1] - 9 * Math.sin(ang - 0.4)); k.lineTo(P2[0] - 9 * Math.cos(ang + 0.4), P2[1] - 9 * Math.sin(ang + 0.4)); k.closePath(); k.fill(); };
      arrow(I(a), I(b), C.accent); arrow(I(c), target, C.accent, [5, 4]);
      PNAMES.forEach(w => { const p = proj(I(w)), hi = [a, b, c].includes(w); dot(k, p[0], p[1], hi ? 5.5 : 4, hi ? C.accent : C.data); label(k, w, p[0] + 7, p[1] - 6, { size: 11.5, color: C.ink }); });
      const t = proj(target); k.strokeStyle = C.ink; k.lineWidth = 1.5; k.beginPath(); k.arc(t[0], t[1], 8, 0, 7); k.stroke();
      const tr = t[0] > W * 0.6; label(k, `${b} − ${a} + ${c}`, t[0] + (tr ? -10 : 10), t[1] + 18, { size: 11, color: C.accent, align: tr ? "right" : "left" });
      label(k, W < 480 ? "8 people, top three SVD directions" : "the 8 people in the top three SVD directions (drag the view slider to turn)", 8, 14, { size: 11 });
      out.innerHTML = `${a} : ${b} :: ${c} : ? · nearest to ${b} − ${a} + ${c} by cosine: <b>${ranked[0][0]}</b> (${fmt(ranked[0][1], 3)}), then ${ranked[1][0]} (${fmt(ranked[1][1], 3)}) · ${n.toLocaleString()} sentences`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: skip-gram with negative sampling, trained live on the toy language.
  L.register("sgns-lab", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { d: 16, k: 5, lr: 0.02, playing: 1 }; knobs(root, S, 0);
    const corpus = peopleCorpus(20000, 3), vocab = [...new Set(corpus.flat())].sort(), id = new Map(vocab.map((w, i) => [w, i])), V = vocab.length;
    const pairs = []; corpus.forEach(s => s.forEach((w, i) => { for (let j = Math.max(0, i - 2); j < Math.min(s.length, i + 3); j++) if (j !== i) pairs.push([id.get(w), id.get(s[j])]); }));
    const cnt = new Float64Array(V), wc = new Float64Array(V), pc = new Map(); pairs.forEach(([a, b]) => { cnt[b]++; wc[a]++; const kk = a * V + b; pc.set(kk, (pc.get(kk) || 0) + 1); });
    const noise = Array.from(cnt, c => c ** 0.75), nz = noise.reduce((a, b) => a + b, 0), cum = []; noise.reduce((a, v, i) => (cum[i] = (a + v) / nz, a + v), 0);
    let W, Cm, seen, r, d, kk;
    const reset = () => { d = Math.round(S.d); kk = Math.round(S.k); r = rng(17); W = Array.from({ length: V }, () => Array.from({ length: d }, () => gauss(r) * 0.1)); Cm = Array.from({ length: V }, () => new Float64Array(d)); seen = 0; };
    wire(root, S, { reset, play: () => { S.playing = S.playing ? 0 : 1; root.querySelector("[data-act=play]").textContent = S.playing ? "Pause" : "Train"; } });
    root.querySelectorAll("input[data-k=d], input[data-k=k]").forEach(el => el.addEventListener("change", reset));
    reset();
    const sig = z => 1 / (1 + Math.exp(-z));
    function step(m) {
      for (let t = 0; t < m; t++) {
        const [a, b] = pairs[Math.floor(r() * pairs.length)], w = W[a], g = new Float64Array(d);
        const upd = (c, lab) => { const cv2 = Cm[c]; let z = 0; for (let j = 0; j < d; j++) z += w[j] * cv2[j]; const e = S.lr * (lab - sig(z)); for (let j = 0; j < d; j++) { g[j] += e * cv2[j]; cv2[j] += e * w[j]; } };
        upd(b, 1); for (let q = 0; q < kk; q++) { const u = r(); let lo = 0, hi = V - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < u) lo = mid + 1; else hi = mid; } upd(lo, 0); }
        for (let j = 0; j < d; j++) w[j] += g[j];
      }
      seen += m;
    }
    function draw() {
      if (S.playing && seen < 3 * pairs.length) step(4000);
      const P = panes(cv, { frac: 0.5, wide: 0.44, narrow: 1.2 }), k = P.k;
      // left: the people's word vectors, projected on their top two principal directions
      const Ppl = PNAMES.map(w => W[id.get(w)]), proj = svdRows(Ppl, 2).emb, lim = Math.max(...proj.flat().map(Math.abs)) * 1.3 || 1;
      const A = boxIn(P.a, -lim, lim, -lim, lim, 10, 26, 10, 10);
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.strokeRect(A.left, A.top, A.width, A.height);
      label(k, "person vectors, top two principal directions", P.a.x + 4, P.a.y + 14, { size: 11 });
      proj.forEach((p, i) => { dot(k, A.X(p[0]), A.Y(p[1]), 4.5, PEOPLE[PNAMES[i]].includes("royal") ? C.accent : C.data); label(k, PNAMES[i], A.X(p[0]) + 7, A.Y(p[1]) + 4, { size: 11, color: C.ink }); });
      // right: w·c against PMI − log k for frequent pairs
      const tot = pairs.length, pts = [];
      for (const [key2, n] of pc) if (n >= 100) { const a = Math.floor(key2 / V), b = key2 % V; let z = 0; for (let j = 0; j < d; j++) z += W[a][j] * Cm[b][j]; pts.push([Math.log(n * tot / (wc[a] * cnt[b])) - Math.log(kk), z]); }
      const lo = Math.min(...pts.flat(), -3), hi = Math.max(...pts.flat(), 3), B = boxIn(P.b, lo, hi, lo, hi, 36, 26, 10, 36);
      axes(k, B, { xs: [Math.ceil(lo), 0, Math.floor(hi)], ys: [Math.ceil(lo), 0, Math.floor(hi)], xl: "PMI − log k", grid: true });
      label(k, "score w·c for each frequent pair", P.b.x + 4, P.b.y + 14, { size: 11 });
      path(k, B, [[lo, lo], [hi, hi]], C.muted, 1, [5, 4]);
      pts.forEach(([x, y]) => dot(k, B.X(x), B.Y(y), 2.2, alpha(C.accent, 0.6)));
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      let sxy = 0, sxx = 0, syy = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
      const I = w => W[id.get(w)], off = (a2, b2) => I(b2).map((v, j) => v - I(a2)[j]);
      out.innerHTML = `${(seen / 1000).toFixed(0)}k of ${(3 * pairs.length / 1000).toFixed(0)}k training pairs (three epochs) · d = ${d}, k = ${kk} · correlation of w·c with PMI − log k: <b>${fmt(sxy / Math.sqrt(sxx * syy + 1e-30), 3)}</b>, mean difference ${fmt(my - mx, 2)} · cosine of man→king and woman→queen offsets: <b>${fmt(cosv(off("man", "king"), off("woman", "queen")), 3)}</b>`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Recurrent networks
  // ======================================================================================

  // Tour: sixteen runs of a 2-D tanh RNN, h ← tanh(a·R(θ)h + u·x_t), from different starts on the same inputs.
  L.register("rnn-phase", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { a: 0.9, th: 30, u: 0.3 }; knobs(root, S, 2);
    const TT = 60, M = 16, r0 = rng(7), xs = Array.from({ length: TT }, () => gauss(r0)), dir = [0.8, 0.6];
    let tau = 0, hold = 0;
    function runs() {
      const c = Math.cos(S.th * Math.PI / 180), sn = Math.sin(S.th * Math.PI / 180);
      return Array.from({ length: M }, (_, m) => {
        let h = [0.95 * Math.cos(2 * Math.PI * m / M), 0.95 * Math.sin(2 * Math.PI * m / M)]; const tr = [h];
        for (let t = 0; t < TT; t++) { const z0 = S.a * (c * h[0] - sn * h[1]) + S.u * dir[0] * xs[t], z1 = S.a * (sn * h[0] + c * h[1]) + S.u * dir[1] * xs[t]; h = [Math.tanh(z0), Math.tanh(z1)]; tr.push(h); }
        return tr;
      });
    }
    function spread(R, t) { let mx = 0; for (let i = 0; i < M; i++) for (let j = i + 1; j < M; j++) mx = Math.max(mx, Math.hypot(R[i][t][0] - R[j][t][0], R[i][t][1] - R[j][t][1])); return mx; }
    function draw(dt) {
      if (hold > 0) { hold -= dt; if (hold <= 0) tau = 0; } else { tau += dt * 0.008; if (tau >= TT) { tau = TT; hold = 1800; } }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) tau = TT;
      const R = runs(), ti = Math.floor(tau), P = panes(cv, { frac: 0.46, wide: 0.44, narrow: 1.5 }), k = P.k, nr = P.narrow;
      // left: the phase plane
      const side = Math.min(P.a.w - 20, P.a.h - 30), A = box(-1.05, 1.05, -1.05, 1.05, P.a.x + (P.a.w - side) / 2, P.a.y + 24, side, side);
      k.strokeStyle = alpha(C.line, 0.8); k.lineWidth = 1; k.strokeRect(A.left, A.top, A.width, A.height);
      label(k, nr ? "16 runs, same inputs" : "16 runs from different starts, same inputs", P.a.x + 4, P.a.y + 14, { size: 11 });
      R.forEach((tr, m) => {
        const col = m % 2 ? C.accent : C.data;
        dot(k, A.X(tr[0][0]), A.Y(tr[0][1]), 2.5, alpha(col, 0.35));
        path(k, A, tr.slice(Math.max(0, ti - 6), ti + 1), alpha(col, 0.55), 1.5);
        dot(k, A.X(tr[ti][0]), A.Y(tr[ti][1]), 4, col);
      });
      // right: the spread on a log scale, with the theorem's bound
      const s0 = spread(R, 0), lg = Array.from({ length: TT + 1 }, (_, t) => Math.log10(Math.max(spread(R, t) / s0, 1e-12)));
      const B = boxIn(P.b, 0, TT, -8, 1, 40, 26, 14, 36);
      axes(k, B, { xs: [0, 20, 40, 60], ys: [-8, -4, 0], fy: v => v ? `1e${v}` : "1", xl: "step t", grid: true });
      label(k, nr ? "spread ÷ start (dashed: aᵗ)" : "spread ÷ spread at the start (dashed: bound aᵗ)", P.b.x + 4, P.b.y + 14, { size: 11 });
      const bnd = []; for (let t = 0; t <= TT; t++) { const v = t * Math.log10(S.a); if (v < -8) break; if (v > 1) break; bnd.push([t, v]); }
      k.save(); k.beginPath(); k.rect(B.left, B.top, B.width, B.height); k.clip();
      if (bnd.length > 1) path(k, B, bnd, C.muted, 1.5, [5, 4]);
      path(k, B, lg.slice(0, ti + 1).map((v, t) => [t, Math.max(v, -8)]), C.accent, 2.2);
      k.restore();
      dot(k, B.X(ti), B.Y(Math.max(lg[ti], -8)), 4, C.accent);
      const thOut = root.querySelector("[data-out=th]"); if (thOut) thOut.textContent = Math.round(S.th);
      const fin = spread(R, TT) / s0, bound = S.a ** TT;
      const verdict = S.a < 1 ? "‖W‖ < 1: the theorem guarantees the runs merge, so the state forgets where it started"
        : fin < 1e-3 ? "‖W‖ ≥ 1, so the theorem says nothing, but the inputs saturate the tanh and the runs merge anyway"
        : "not contracting: the runs end in different places, so the state still carries information about its start";
      out.innerHTML = `‖W‖ = a = ${fmt(S.a, 2)} (a rotation by ${Math.round(S.th)}°, scaled) · spread after ${TT} steps: <b>${fin < 1e-12 ? "below 10⁻¹²" : fin.toExponential(1)}</b> of the start${S.a < 1 ? `, bound ${bound.toExponential(1)}` : ""} · ${verdict}`;
    }
    return { el: root, tick(dt) { draw(dt || 16); } };
  });

  // Playground: a tanh RNN and an LSTM race to learn "output the first of T noisy bits".
  // The same models as the chapter's code, on flat Float64Arrays: forward, BPTT (checked against finite
  // differences), and Adam with the global gradient norm clipped at 1. stepX also returns ‖∂L/∂h_t‖ for every t.
  const sig = z => 1 / (1 + Math.exp(-z));
  function orth(H,r){ // a random orthogonal matrix: Gram–Schmidt on Gaussian rows
    const Q=[];for(let i=0;i<H;i++){let v=Array.from({length:H},()=>gauss(r));for(const q of Q){let d=0;for(let j=0;j<H;j++)d+=v[j]*q[j];for(let j=0;j<H;j++)v[j]-=d*q[j];}const n=Math.hypot(...v);Q.push(v.map(x=>x/n));}
    const W=new Float64Array(H*H);for(let i=0;i<H;i++)for(let j=0;j<H;j++)W[i*H+j]=Q[i][j];return W;}
  function makeModel(kind,H,r,fb){
    const P={};
    if(kind==="rnn"){P.W=orth(H,r);P.U=Float64Array.from({length:H},()=>gauss(r));P.b=new Float64Array(H);}
    else{const G=4*H,I=H+1;P.W=Float64Array.from({length:G*I},()=>gauss(r)/Math.sqrt(I));P.b=new Float64Array(G);for(let i=H;i<2*H;i++)P.b[i]=fb;}
    P.v=Float64Array.from({length:H},()=>gauss(r)/Math.sqrt(H));P.c=new Float64Array(1);
    const m={},s={};for(const k in P){m[k]=new Float64Array(P[k].length);s[k]=new Float64Array(P[k].length);}
    return {kind,H,P,m,s,t:0,acc:0.5,hist:[],gn:null};
  }
  function batch(N,T,r){const X=new Float64Array(N*T),y=new Float64Array(N);for(let n=0;n<N;n++)for(let t=0;t<T;t++){const b=r()<0.5?0:1;if(t===0)y[n]=b;X[n*T+t]=2*b-1+0.2*gauss(r);}return{X,y};}
  function stepRNN(M,X,y,N,T){
    const {H,P}=M,W=P.W,U=P.U,b=P.b; const hs=new Float64Array((T+1)*N*H);
    for(let t=0;t<T;t++)for(let n=0;n<N;n++){const o=((t+1)*N+n)*H,pi=(t*N+n)*H,x=X[n*T+t];for(let i=0;i<H;i++){let z=b[i]+U[i]*x;for(let j=0;j<H;j++)z+=W[i*H+j]*hs[pi+j];hs[o+i]=Math.tanh(z);}}
    const G={W:new Float64Array(H*H),U:new Float64Array(H),b:new Float64Array(H),v:new Float64Array(H),c:new Float64Array(1)};
    let dh=new Float64Array(N*H),correct=0;
    for(let n=0;n<N;n++){const o=(T*N+n)*H;let F=P.c[0];for(let i=0;i<H;i++)F+=P.v[i]*hs[o+i];if((F>0)===(y[n]>0.5))correct++;const d=(sig(F)-y[n])/N;G.c[0]+=d;for(let i=0;i<H;i++){G.v[i]+=d*hs[o+i];dh[n*H+i]=d*P.v[i];}}
    const gn=new Float64Array(T);const dz=new Float64Array(N*H);
    for(let t=T-1;t>=0;t--){let ss=0;for(let q=0;q<N*H;q++)ss+=dh[q]*dh[q];gn[t]=Math.sqrt(ss);
      for(let n=0;n<N;n++){const o=((t+1)*N+n)*H,pi=(t*N+n)*H,x=X[n*T+t];for(let i=0;i<H;i++){const h=hs[o+i],g=dh[n*H+i]*(1-h*h);dz[n*H+i]=g;G.b[i]+=g;G.U[i]+=g*x;for(let j=0;j<H;j++)G.W[i*H+j]+=g*hs[pi+j];}}
      const nd=new Float64Array(N*H);for(let n=0;n<N;n++)for(let i=0;i<H;i++){const g=dz[n*H+i];if(g)for(let j=0;j<H;j++)nd[n*H+j]+=g*W[i*H+j];}dh=nd;}
    return{G,correct,gn};
  }
  function stepLSTM(M,X,y,N,T){
    const {H,P}=M,W=P.W,b=P.b,I=H+1,G4=4*H;
    const cache=[];let h=new Float64Array(N*H),c=new Float64Array(N*H);
    for(let t=0;t<T;t++){const hp=h,cp=c,gt=new Float64Array(N*G4);h=new Float64Array(N*H);c=new Float64Array(N*H);
      for(let n=0;n<N;n++){const x=X[n*T+t];for(let r=0;r<G4;r++){let z=b[r]+W[r*I+H]*x;const row=r*I;for(let j=0;j<H;j++)z+=W[row+j]*hp[n*H+j];gt[n*G4+r]=r<3*H?sig(z):Math.tanh(z);}
        for(let i=0;i<H;i++){const ig=gt[n*G4+i],fg=gt[n*G4+H+i],og=gt[n*G4+2*H+i],gg=gt[n*G4+3*H+i];const cc=fg*cp[n*H+i]+ig*gg;c[n*H+i]=cc;h[n*H+i]=og*Math.tanh(cc);}}
      cache.push([hp,cp,gt,c]);}
    const G={W:new Float64Array(G4*I),b:new Float64Array(G4),v:new Float64Array(H),c:new Float64Array(1)};
    let dh=new Float64Array(N*H),dc=new Float64Array(N*H),correct=0;
    for(let n=0;n<N;n++){let F=P.c[0];for(let i=0;i<H;i++)F+=P.v[i]*h[n*H+i];if((F>0)===(y[n]>0.5))correct++;const d=(sig(F)-y[n])/N;G.c[0]+=d;for(let i=0;i<H;i++){G.v[i]+=d*h[n*H+i];dh[n*H+i]=d*P.v[i];}}
    const gn=new Float64Array(T),dz=new Float64Array(N*G4);
    for(let t=T-1;t>=0;t--){let ss=0;for(let q=0;q<N*H;q++)ss+=dh[q]*dh[q];gn[t]=Math.sqrt(ss);
      const [hp,cp,gt,cc]=cache[t];
      for(let n=0;n<N;n++)for(let i=0;i<H;i++){const q=n*H+i,ig=gt[n*G4+i],fg=gt[n*G4+H+i],og=gt[n*G4+2*H+i],gg=gt[n*G4+3*H+i],tc=Math.tanh(cc[q]);
        const d2=dc[q]+dh[q]*og*(1-tc*tc);dz[n*G4+i]=d2*gg*ig*(1-ig);dz[n*G4+H+i]=d2*cp[q]*fg*(1-fg);dz[n*G4+2*H+i]=dh[q]*tc*og*(1-og);dz[n*G4+3*H+i]=d2*ig*(1-gg*gg);dc[q]=d2*fg;}
      const nd=new Float64Array(N*H);
      for(let n=0;n<N;n++){const x=X[n*T+t];for(let r=0;r<G4;r++){const g=dz[n*G4+r];if(!g)continue;G.b[r]+=g;const row=r*I;for(let j=0;j<H;j++){G.W[row+j]+=g*hp[n*H+j];nd[n*H+j]+=g*W[row+j];}G.W[row+H]+=g*x;}}
      dh=nd;}
    return{G,correct,gn};
  }
  function adam(M,G,lr){M.t++;let nn=0;for(const k in G)for(const g of G[k])nn+=g*g;const sc=Math.min(1,1/Math.sqrt(nn));
    for(const k in G){const p=M.P[k],m=M.m[k],s=M.s[k],g=G[k];for(let i=0;i<p.length;i++){const gi=g[i]*sc;m[i]=0.9*m[i]+0.1*gi;s[i]=0.999*s[i]+0.001*gi*gi;p[i]-=lr*(m[i]/(1-0.9**M.t))/(Math.sqrt(s[i]/(1-0.999**M.t))+1e-8);}}}
  L.register("memory-race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { T: 40, fb: 3, playing: 1 }; knobs(root, S, 0);
    const H = 16, N = 32, STEPS = 2000, LR = 0.005;
    let A, B, r, steps, gA, gB;
    const reset = () => { r = rng(5); A = makeModel("rnn", H, rng(2), 0); B = makeModel("lstm", H, rng(2), S.fb); A.acc = B.acc = 0.5; A.hist = []; B.hist = []; steps = 0; gA = gB = null; };
    wire(root, S, { reset, play: () => { S.playing = S.playing ? 0 : 1; root.querySelector("[data-act=play]").textContent = S.playing ? "Pause" : "Train"; } }, () => reset());
    root.querySelectorAll("input[data-k=T]").forEach(el => el.addEventListener("change", reset));
    reset();
    const ema = (g, prev) => prev ? Array.from(g, (v, i) => 0.9 * prev[i] + 0.1 * v) : Array.from(g);
    function train() {
      const T = Math.round(S.T), t0 = performance.now();
      while (steps < STEPS && performance.now() - t0 < 14) {
        const { X, y } = batch(N, T, r);
        const a = stepRNN(A, X, y, N, T), b = stepLSTM(B, X, y, N, T);
        adam(A, a.G, LR); adam(B, b.G, LR);
        A.acc = 0.97 * A.acc + 0.03 * a.correct / N; B.acc = 0.97 * B.acc + 0.03 * b.correct / N;
        steps++;
        if (steps % 10 === 0) { A.hist.push(A.acc); B.hist.push(B.acc); }
        gA = ema(a.gn.map(v => v / (a.gn[T - 1] || 1)), gA && gA.length === T ? gA : null);
        gB = ema(b.gn.map(v => v / (b.gn[T - 1] || 1)), gB && gB.length === T ? gB : null);
      }
    }
    function draw() {
      if (S.playing) train();
      const T = Math.round(S.T), P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.3 }), k = P.k, nr = P.narrow;
      // left: accuracy curves
      const A1 = boxIn(P.a, 0, STEPS, 0.4, 1, 40, 30, 16, 36);
      axes(k, A1, { xs: [0, 1000, 2000], ys: [0.5, 0.75, 1], fx: v => String(v), xl: "training step", grid: true });
      label(k, "training accuracy (moving average)", P.a.x + 4, P.a.y + 14, { size: 11 });
      if (A.hist.length > 1) path(k, A1, A.hist.map((v, i) => [10 * (i + 1), v]), C.data, 2);
      if (B.hist.length > 1) path(k, A1, B.hist.map((v, i) => [10 * (i + 1), v]), C.accent, 2);
      label(k, "tanh RNN", A1.left + A1.width - 8, A1.top + A1.height * 0.5, { size: 11, color: C.data, align: "right" }); label(k, "LSTM", A1.left + A1.width - 8, A1.top + A1.height * 0.5 + 16, { size: 11, color: C.accent, align: "right" });
      // right: how much gradient reaches each step, relative to the last step
      const B1 = boxIn(P.b, 1, T, -10, 2, 48, 30, 16, 36);
      axes(k, B1, { xs: [1, Math.round(T / 2), T], ys: [-10, -5, 0], fy: v => v ? `1e${v}` : "1", xl: "step t", grid: true });
      label(k, nr ? "‖∂L/∂hₜ‖ ÷ ‖∂L/∂h_T‖" : "gradient reaching step t, ÷ gradient at the last step", P.b.x + 4, P.b.y + 14, { size: 11 });
      k.save(); k.beginPath(); k.rect(B1.left, B1.top, B1.width, B1.height); k.clip();
      const curve = (g, col) => { if (g && g.length === T) path(k, B1, g.map((v, t) => [t + 1, Math.max(-10, Math.log10(v + 1e-30))]), col, 2); };
      curve(gA, C.data); curve(gB, C.accent);
      k.restore();
      const f = 1 / (1 + Math.exp(-S.fb));
      out.innerHTML = `step ${steps} of ${STEPS} · T = ${T} · accuracy RNN <b>${fmt(A.acc, 2)}</b>, LSTM <b>${fmt(B.acc, 2)}</b> · forget-gate bias ${S.fb} starts every gate at σ(${S.fb}) = ${fmt(f, 2)}, which keeps ${f ** (T - 1) >= 0.01 ? fmt(f ** (T - 1), 2) : (f ** (T - 1)).toExponential(0)} of the cell's gradient over ${T - 1} steps` + (steps >= STEPS ? " · done: press Restart to run again" : "");
    }
    return { el: root, tick() { draw(); } };
  });

  // ======================================================================================
  // Sequence-to-sequence models and machine translation
  // ======================================================================================

  // A soft-alignment heat map: rows are output words, columns input words, as attention learns it.
  function heatAlign(k, src, tgt, A, x0, y0, cell, { rowHi = -1, size = 11 } = {}) {
    src.forEach((w, j) => { k.save(); k.translate(x0 + (j + 0.5) * cell + 3, y0 - 6); k.rotate(-Math.PI / 3); label(k, w, 0, 0, { size, color: C.ink }); k.restore(); });
    tgt.forEach((w, i) => label(k, w, x0 - 6, y0 + (i + 0.5) * cell, { size, align: "right", base: "middle", color: i === rowHi ? C.accent : C.ink }));
    A.forEach((row, i) => row.forEach((v, j) => { k.fillStyle = alpha(i === rowHi || rowHi < 0 ? C.accent : C.ink, 0.04 + 0.9 * v); k.fillRect(Math.round(x0 + j * cell), Math.round(y0 + i * cell), Math.ceil(cell) - 1, Math.ceil(cell) - 1); }));
    if (rowHi >= 0) { k.strokeStyle = C.accent; k.lineWidth = 2; k.strokeRect(x0 - 1, y0 + rowHi * cell - 1, src.length * cell + 1, cell + 1); }
  }

  // Tour: attention weights of an English-to-French translation; pick an output word to see where it looks.
  L.register("align-heat", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { k: 6 }; knobs(root, S, 0); wire(root, S, {}, () => {});
    const src = "the agreement on the European Economic Area was signed in August 1992 <end>".split(" ");
    const tgt = "l' accord sur la zone économique européenne a été signé en août 1992 <end>".split(" ");
    const main = [[0], [1], [2], [3], [6], [5], [4], [7], [7, 8], [8], [9], [10], [11], [12]];
    const A = tgt.map((_, i) => { const row = src.map(() => 0.004); main[i].forEach(j => { row[j] += 0.8 / main[i].length; if (j > 0) row[j - 1] += 0.06; if (j < src.length - 1) row[j + 1] += 0.06; }); const z = row.reduce((a, b) => a + b, 0); return row.map(v => v / z); });
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.15 : 0.62), i = Math.round(S.k);
      const lw = nr ? 70 : 90, top = nr ? 84 : 96, cell = Math.floor(Math.min((W - lw - 24) / src.length, (H - top - 10) / tgt.length));
      heatAlign(k, src, tgt, A, lw, top, cell, { rowHi: i, size: nr ? 10 : 11 });
      const best = A[i].indexOf(Math.max(...A[i]));
      out.innerHTML = `writing <b>${esc(tgt[i])}</b>, the decoder looks mostly at <b>${esc(src[best])}</b> (weight ${fmt(A[i][best], 2)}) · the reversed block "European Economic Area" → "zone économique européenne" appears as an anti-diagonal in this hand-set illustration`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: IBM Model 1 trained by EM on six German-English sentence pairs; the translation table sharpens.
  L.register("ibm-em", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { it: 3 }; knobs(root, S, 0); wire(root, S, {}, () => {});
    const corpus = [["das haus", "the house"], ["das buch", "the book"], ["ein buch", "a book"], ["ein haus", "a house"], ["das kleine haus", "the small house"], ["ein kleines buch", "a small book"]];
    const pairs = corpus.map(([f, e]) => [f.split(" "), ["NULL", ...e.split(" ")]]);
    const Fw = ["das", "ein", "haus", "buch", "kleine", "kleines"], Ew = ["NULL", "the", "a", "house", "book", "small"];
    const hist = []; let t = Object.fromEntries(Fw.map(f => [f, Object.fromEntries(Ew.map(e => [e, 1 / Fw.length]))]));
    for (let it = 0; it <= 30; it++) {
      const cnt = Object.fromEntries(Fw.map(f => [f, Object.fromEntries(Ew.map(e => [e, 0]))])), tot = Object.fromEntries(Ew.map(e => [e, 0])); let ll = 0;
      pairs.forEach(([f, e]) => f.forEach(fw => { const z = e.reduce((s2, ew) => s2 + t[fw][ew], 0); ll += Math.log(z / e.length); e.forEach(ew => { cnt[fw][ew] += t[fw][ew] / z; tot[ew] += t[fw][ew] / z; }); }));
      hist.push({ t, ll });
      t = Object.fromEntries(Fw.map(f => [f, Object.fromEntries(Ew.map(e => [e, tot[e] ? cnt[f][e] / tot[e] : 0]))]));
    }
    function draw() {
      const nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 1.2 : 0.46), h = hist[Math.round(S.it)];
      const gw = nr ? W - 80 : W * 0.5, cell = Math.floor(Math.min((gw) / Ew.length, (nr ? H * 0.5 : H - 70) / Fw.length)), x0 = 72, y0 = 46;
      label(k, "t(German word | English word), each column sums to 1", 8, 14, { size: 11 });
      Ew.forEach((e, j) => label(k, e, x0 + (j + 0.5) * cell, y0 - 8, { size: 11, align: "center", color: C.ink }));
      Fw.forEach((f, i) => label(k, f, x0 - 8, y0 + (i + 0.5) * cell, { size: 11, align: "right", base: "middle", color: C.ink }));
      Fw.forEach((f, i) => Ew.forEach((e, j) => { const v = h.t[f][e]; k.fillStyle = alpha(C.accent, 0.04 + 0.9 * v); k.fillRect(x0 + j * cell, y0 + i * cell, cell - 2, cell - 2); if (cell > 30) label(k, fmt(v, 2), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, { size: 10, align: "center", base: "middle", color: v > 0.55 ? "#fff" : C.muted }); }));
      const P = nr ? { x: 8, y: y0 + Fw.length * cell + 30, w: W - 16, h: H - (y0 + Fw.length * cell + 30) } : { x: x0 + Ew.length * cell + 30, y: 0, w: W - (x0 + Ew.length * cell + 30), h: H };
      const B = boxIn(P, 0, 30, -26, -15, 44, 24, 10, 36);
      axes(k, B, { xs: [0, 10, 20, 30], ys: [-25, -20, -15], fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "EM iteration", yl: "log-likelihood", grid: true });
      path(k, B, hist.map((q, i) => [i, q.ll]), C.data, 2); dot(k, B.X(Math.round(S.it)), B.Y(h.ll), 4, C.accent);
      out.innerHTML = `iteration ${Math.round(S.it)} · log-likelihood ${fmt(h.ll, 3)} · t(haus | house) = ${fmt(h.t.haus.house, 3)}, t(das | the) = ${fmt(h.t.das.the, 3)} · no sentence comes with an alignment: "haus" wins "house" because it is the only word that appears every time "house" does, and "das" and "ein" explain away the rest`;
    }
    return { el: root, tick() { draw(); } };
  });

  // Text: beam search on a toy three-step model where greedy decoding and a narrow beam both miss the best output.
  L.register("beam-search", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { beam: 1 }; knobs(root, S, 0); wire(root, S, {}, () => {});
    const P = { "": { a: 0.6, b: 0.4 }, a: { a: 0.5, b: 0.5 }, b: { a: 0.7, b: 0.3 }, aa: { a: 0.5, b: 0.5 }, ab: { a: 0.55, b: 0.45 }, ba: { a: 0.95, b: 0.05 }, bb: { a: 0.6, b: 0.4 } };
    const prob = s => [...s].reduce((acc, c, i) => acc * P[s.slice(0, i)][c], 1);
    function search(B) {
      let beams = [""]; const kept = [new Set([""])];
      for (let d = 0; d < 3; d++) { const cand = beams.flatMap(s => ["a", "b"].map(c => s + c)); cand.sort((x, y) => prob(y) - prob(x) || (x < y ? -1 : 1)); beams = cand.slice(0, B); kept.push(new Set(beams)); }
      return { best: beams[0], kept };
    }
    function draw() {
      const B = Math.round(S.beam), r = search(B), nr = narrowOf(cv), { k, W, H } = fit(cv, nr ? 0.95 : 0.42);
      const X = s => { if (!s) return W / 2; let lo = 0, hi = 1; for (const c of s) { const m = (lo + hi) / 2; if (c === "a") hi = m; else lo = m; } return 20 + (W - 40) * (lo + hi) / 2; };
      const Y = s => 26 + (H - 70) * s.length / 3;
      const all = ["", "a", "b", "aa", "ab", "ba", "bb", "aaa", "aab", "aba", "abb", "baa", "bab", "bba", "bbb"];
      const opt = all.filter(s => s.length === 3).sort((x, y) => prob(y) - prob(x))[0];
      all.forEach(s => { if (!s) return; const par = s.slice(0, -1), on = r.kept[s.length].has(s), onPath = opt.startsWith(s); k.strokeStyle = onPath ? C.data : on ? C.accent : alpha(C.muted, 0.35); k.lineWidth = onPath || on ? 2.2 : 1; k.beginPath(); k.moveTo(X(par), Y(par)); k.lineTo(X(s), Y(s)); k.stroke(); label(k, fmt(P[par][s.slice(-1)], 2), (X(par) + X(s)) / 2 + (s.endsWith("a") ? -6 : 6), (Y(par) + Y(s)) / 2, { size: 10, align: s.endsWith("a") ? "right" : "left", base: "middle" }); });
      all.forEach(s => { const on = r.kept[s.length].has(s); dot(k, X(s), Y(s), s.length === 3 ? 4 : 5, on ? C.accent : alpha(C.muted, 0.6)); if (s.length === 3) { label(k, s, X(s), Y(s) + 18, { size: 11, align: "center", color: s === r.best ? C.accent : C.ink }); label(k, fmt(prob(s), 3), X(s), Y(s) + 32, { size: 10, align: "center" }); } });
      out.innerHTML = `beam width ${B} keeps the ${B} most probable prefixes at each step (orange) · it returns <b>${r.best}</b> with probability ${fmt(prob(r.best), 3)} · the most probable output (teal path) is <b>${opt}</b> with ${fmt(prob(opt), 3)}` + (r.best === opt ? " · found" : " · missed: its first word looked worse than the alternative");
    }
    return { el: root, tick() { draw(); } };
  });

  // Playground: BLEU and chrF of a hypothesis against a reference, with every count shown.
  function ngrams(xs, n) { const m = new Map(); for (let i = 0; i + n <= xs.length; i++) { const g = xs.slice(i, i + n).join("\u0001"); m.set(g, (m.get(g) || 0) + 1); } return m; }
  function bleuParts(hyp, ref) {
    const h = hyp.trim().split(/\s+/).filter(Boolean), r = ref.trim().split(/\s+/).filter(Boolean), ps = [];
    for (let n = 1; n <= 4; n++) { const hn = ngrams(h, n), rn = ngrams(r, n); let m = 0, t = 0; hn.forEach((c, g) => { m += Math.min(c, rn.get(g) || 0); t += c; }); ps.push([m, t]); }
    const bp = h.length ? Math.min(1, Math.exp(1 - r.length / h.length)) : 0;
    const bleu = ps.every(([m]) => m > 0) ? bp * Math.exp(ps.reduce((s2, [m, t]) => s2 + Math.log(m / t), 0) / 4) : 0;
    return { h, r, ps, bp, bleu };
  }
  function chrF(hyp, ref, beta = 2) {
    const h = hyp.replace(/\s+/g, ""), r = ref.replace(/\s+/g, ""); let P = 0, R = 0, k = 0;
    for (let n = 1; n <= 6; n++) { const hn = ngrams([...h], n), rn = ngrams([...r], n); let m = 0, th = 0, tr = 0; hn.forEach((c, g) => { m += Math.min(c, rn.get(g) || 0); th += c; }); rn.forEach(c => { tr += c; }); if (th && tr) { P += m / th; R += m / tr; k++; } }
    if (!k) return 0; P /= k; R /= k; return P + R ? (1 + beta * beta) * P * R / (beta * beta * P + R) : 0;
  }
  L.register("bleu-lab", root => {
    const hypEl = root.querySelector("[data-role=hyp]"), refEl = root.querySelector("[data-role=ref]"), view = root.querySelector("[data-role=view]"), out = root.querySelector("[data-role=readout]");
    const S = { preset: "" };
    const REF = "the cat is sitting on the mat in the sun";
    const presets = { exact: REF, paraphrase: "the cat sits on the mat in the sun", reorder: "in the sun the cat is sitting on the mat", synonyms: "the feline is resting on the rug in the sunshine", short: "the cat is sitting", repeat: "the the the the the the the the the", wrong: "the dog is sitting on the mat in the sun" };
    wire(root, S, {}, () => { if (presets[S.preset]) { hypEl.value = presets[S.preset]; refEl.value = REF; run(); } });
    [hypEl, refEl].forEach(el => el.addEventListener("input", () => { S.preset = ""; root.querySelectorAll("[data-opt=preset] button").forEach(b => b.setAttribute("aria-pressed", "false")); run(); }));
    function run() {
      const b = bleuParts(hypEl.value, refEl.value), cf = chrF(hypEl.value, refEl.value), rc = ngrams(b.r, 1);
      const used = new Map(); view.innerHTML = b.h.map(w => { const u = used.get(w) || 0; used.set(w, u + 1); return u < (rc.get(w) || 0) ? `<mark class="rx-m rx-0">${esc(w)}</mark>` : `<span style="text-decoration: line-through; opacity: .6">${esc(w)}</span>`; }).join(" ");
      out.innerHTML = b.ps.map(([m, t], i) => `${i + 1}-gram precision ${m}/${t}${t ? ` = ${fmt(m / t, 3)}` : ""}`).join(" · ") + `<br>length ${b.h.length} vs reference ${b.r.length} · brevity penalty ${fmt(b.bp, 3)} · <b>BLEU ${fmt(b.bleu, 3)}</b> (geometric mean of the four precisions × penalty; zero if any precision is zero) · <b>chrF ${fmt(cf, 3)}</b> (character 1–6-grams, β = 2) · highlighted: hypothesis words that count as unigram matches after clipping`;
    }
    hypEl.value = presets.paraphrase; refEl.value = REF; S.preset = "paraphrase"; root.querySelectorAll("[data-opt=preset] button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === "paraphrase")));
    run();
    return { el: root, tick() {} };
  });
  // Discrete controls recompute only when a learner changes the input.
  function rangeLab(root, render) {
    const input = root.querySelector("input[type=range]");
    const value = root.querySelector("output");
    const readout = root.querySelector("[data-role=readout]");
    function update() {
      value.textContent = input.value;
      readout.innerHTML = render(Number(input.value));
    }
    input.addEventListener("input", update);
    update();
    return { el: root, tick() {} };
  }

  L.register("encoder-contrast", root => rangeLab(root, score => {
    const prob = Math.exp(score) / (Math.exp(score) + 3);
    const rows = [prob, ...Array(3).fill((1 - prob) / 3)].map((p, i) =>
      `<li>${i ? "Negative " + i : "Positive"} <progress value="${p}" max="1"></progress> ${p.toFixed(3)}</li>`);
    return `<ul>${rows.join("")}</ul>Loss ${(-Math.log(prob)).toFixed(3)} · uniform baseline ${Math.log(4).toFixed(3)}`;
  }));

  L.register("tag-paths", root => rangeLab(root, bonus => {
    const paths = [["N N", 2], ["N V", 1 + bonus], ["V N", 1], ["V V", 0]];
    const z = paths.reduce((sum, [, s]) => sum + Math.exp(s), 0);
    const top = Math.max(...paths.map(([, s]) => s));
    const rows = paths.map(([path, s]) => {
      const prob = Math.exp(s) / z;
      return `<li>${path} · score ${s} · <progress value="${prob}" max="1"></progress> ${prob.toFixed(3)}${s === top ? " · best" : ""}</li>`;
    });
    return "<p>N = noun, V = verb. Each noun earns one point.</p><ul>" + rows.join("") + "</ul>";
  }));

  L.register("parse-stack", root => rangeLab(root, step => {
    function replay(actions) {
      const stack = ["ROOT"], buffer = ["birds", "build", "nests"], arcs = [];
      for (const action of actions.slice(0, step)) {
        if (action === "shift") stack.push(buffer.shift());
        else {
          const right = stack.pop(), left = stack.pop();
          const [head, dep] = action === "left" ? [right, left] : [left, right];
          stack.push(head);
          arcs.push(head + " → " + dep);
        }
      }
      return `<p>Action <b>${actions[step - 1] || "start"}</b><br>Stack: ${stack.join(" | ")}<br>Buffer: ${buffer.join(" ") || "empty"}<br>Arcs: ${arcs.sort().join(", ") || "none"}</p>`;
    }
    return "<b>Attach left child early</b>" + replay(["shift", "shift", "left", "shift", "right", "right"]) +
      "<b>Attach right child first</b>" + replay(["shift", "shift", "shift", "right", "left", "right"]);
  }));

  L.register("qa-span", root => rangeLab(root, limit => {
    const words = ["meet", "in", "old", "Cedar", "Hall"];
    const starts = [0, 0, 5, 3, 1], ends = [0, 0, 0, 1, 6];
    let best = -Infinity, first = 0, last = 0;
    for (let j = 0; j < words.length; j++) {
      for (let i = Math.max(0, j - limit + 1); i <= j; i++) {
        if (starts[i] + ends[j] > best) {
          best = starts[i] + ends[j]; first = i; last = j;
        }
      }
    }
    const line = words.map((w, i) => i >= first && i <= last ? "<mark>" + w + "</mark>" : w).join(" ");
    return `<p>${line}</p>Start scores: ${starts.join(", ")}<br>End scores: ${ends.join(", ")}<br>Winning score: ${starts[first]} + ${ends[last]} = ${best}`;
  }));

  L.register("eval-pairs", root => rangeLab(root, wins => {
    const counts = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
    const tail = Math.min(wins, 10 - wins);
    const extreme = counts.reduce((sum, count, k) => sum + (Math.min(k, 10 - k) <= tail ? count : 0), 0);
    return `A alone: ${wins} · B alone: ${10 - wins}<br>
      <progress max="10" value="${wins}"></progress><br>
      ${extreme} of 1,024 equally likely assignments are at least this imbalanced.<br>
      Two-sided probability: ${(extreme / 1024).toFixed(6)}`;
  }));

})();
