// Scene for the entropy-and-KL tour (math/information/entropy-and-kl): entropy as code length, KL as the price of a wrong model.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, wire } = L;
  const NAMES = ["A", "B", "C", "D", "E", "F"];
  const lg = x => Math.log2(x);

  // Huffman codewords for probabilities p (ties broken by index, so the result is stable).
  function huffman(p) {
    let nodes = p.map((w, i) => ({ w, i, kids: null }));
    let id = p.length;
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.w - b.w || a.i - b.i);
      const [a, b] = nodes.splice(0, 2);
      nodes.push({ w: a.w + b.w, i: id++, kids: [a, b] });
    }
    const code = new Array(p.length).fill("");
    (function walk(n, pre) { if (!n.kids) { code[n.i] = pre || "0"; return; } walk(n.kids[0], pre + "0"); walk(n.kids[1], pre + "1"); })(nodes[0], "");
    return code;
  }

  L.register("codebits", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const PRESET = { skewed: [0.5, 0.2, 0.1, 0.1, 0.05, 0.05], uniform: [1, 1, 1, 1, 1, 1].map(v => v / 6), dyadic: [0.5, 0.25, 0.125, 0.0625, 0.03125, 0.03125], certain: [0.95, 0.01, 0.01, 0.01, 0.01, 0.01] };
    const MODELS = { uniform: () => PRESET.uniform, truth: () => S.p, reversed: () => [...PRESET.skewed].reverse() };
    const S = { p: [...PRESET.skewed], model: "uniform" };
    wire(root, S);
    root.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => { S.p = [...PRESET[b.dataset.preset]]; }));

    let geo = null;
    // Drag a bar's top to set its probability; the others rescale to keep the total at 1.
    L.drag(cv, {
      hit: (x, y) => { if (!geo) return null; const i = Math.floor((x - geo.x0) / geo.bw); return i >= 0 && i < 6 && y > geo.top - 10 && y < geo.base + 10 ? i : null; },
      move: (i, x, y) => {
        const v = Math.max(0.005, Math.min(0.97, (geo.base - y) / geo.h));
        const rest = S.p.reduce((s, w, j) => (j === i ? s : s + w), 0);
        S.p = S.p.map((w, j) => (j === i ? v : Math.max(0.001, w * (1 - v) / rest)));
        const t = S.p.reduce((s, w) => s + w, 0); S.p = S.p.map(w => w / t);
      },
    });

    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.48, wide: 0.5, narrow: 1.35 });
      const p = S.p, q = MODELS[S.model]();
      const code = huffman(p);
      const Hp = -p.reduce((s, w) => s + (w > 0 ? w * lg(w) : 0), 0);
      const Hpq = -p.reduce((s, w, i) => s + w * lg(q[i]), 0);
      const avg = p.reduce((s, w, i) => s + w * code[i].length, 0);
      // Left: the bars of p (filled) and the model q (outlined); drag the tops.
      const top = a.y + 26, base = a.y + a.h - 46, h = base - top, x0 = a.x + 10, bw = (a.w - 20) / 6;
      geo = { top, base, h, x0, bw };
      k.strokeStyle = C.line; k.beginPath(); k.moveTo(x0, base); k.lineTo(x0 + 6 * bw, base); k.stroke();
      for (let i = 0; i < 6; i++) {
        const x = x0 + i * bw + bw * 0.18, w = bw * 0.64;
        k.fillStyle = alpha(C.data, 0.7); k.fillRect(x, base - p[i] * h, w, p[i] * h);
        k.strokeStyle = C.accent; k.lineWidth = 2; k.setLineDash([4, 3]); k.strokeRect(x - 2, base - q[i] * h, w + 4, q[i] * h); k.setLineDash([]);
        label(k, NAMES[i], x + w / 2, base + 15, { align: "center", color: C.ink, size: 12 });
        label(k, code[i], x + w / 2, base + 30, { align: "center", color: C.data, size: 11 });
        label(k, fmt(p[i], 2), x + w / 2, base - p[i] * h - 5, { align: "center", size: 10 });
      }
      label(k, "p (drag the bars) · - - model q", a.x + 10, a.y + 12, { size: 11 });
      label(k, "Huffman codeword ↓", a.x + a.w - 6, base + 44, { size: 10, align: "right" });

      // Right: three lengths in bits per symbol.
      const rows = [
        ["entropy H(p)", Hp, C.data],
        ["Huffman code for p", avg, C.ink],
        ["code built for q: H(p, q)", Hpq, C.accent],
      ];
      const sx = b.x + 8, sw = b.w - 70, maxv = Math.max(3.2, Hpq * 1.05), rh = Math.min(54, (b.h - 60) / 3);
      rows.forEach(([name, v, col], r) => {
        const y = b.y + 30 + r * rh;
        label(k, name, sx, y, { color: C.ink, size: 12 });
        k.fillStyle = alpha(col, 0.7); k.fillRect(sx, y + 6, Math.min(v, maxv) / maxv * sw, rh * 0.35);
        if (r === 2 && Hpq > Hp) { k.fillStyle = alpha(C.bad, 0.55); k.fillRect(sx + Hp / maxv * sw, y + 6, (Hpq - Hp) / maxv * sw, rh * 0.35); label(k, "KL", sx + (Hp + (Hpq - Hp) / 2) / maxv * sw, y + 6 + rh * 0.35 + 12, { align: "center", color: C.bad, size: 11 }); }
        label(k, fmt(v, 3), sx + Math.min(v, maxv) / maxv * sw + 6, y + 6 + rh * 0.3, { size: 11 });
      });
      const yb = b.y + 30 + 3 * rh + 10;
      label(k, `log₂ 6 = ${fmt(lg(6), 3)} bits is the most a 6-symbol source can need`, sx, yb, { size: 11 });

      out.innerHTML = `H(p) = <b>${fmt(Hp, 3)}</b> bits ≤ Huffman's average ${fmt(avg, 3)} &lt; H(p) + 1 · a code designed for the model q costs H(p, q) = ${fmt(Hpq, 3)} bits, `
        + `so the wrong model wastes KL(p‖q) = <b>${fmt(Hpq - Hp, 3)}</b> bits per symbol`
        + (S.model === "truth" ? " (zero: the model is the truth)" : "");
    }
    return { el: root, tick() { draw(); } };
  });
})();
