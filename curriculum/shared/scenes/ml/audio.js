// Small, deterministic experiments for the audio chapters.
(() => {
  const L = window.Learn;
  if (!L) return;

  function sliderScene(root, render) {
    const input = root.querySelector("input[type=range]");
    const value = root.querySelector("output");
    const result = root.querySelector("[data-role=readout]");
    function update() {
      value.textContent = input.value;
      result.innerHTML = render(Number(input.value));
    }
    input.addEventListener("input", update);
    update();
    return { el: root, tick() {} };
  }

  L.register("audio-alias", root => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "Continuous input and baseband cosines crossing the same sample points");
    root.querySelector(".stage").prepend(canvas);
    const input = root.querySelector("input");
    const scene = sliderScene(root, freq => {
      const alias = Math.abs((freq + 4) % 8 - 4);
      const samples = Array.from({length: 8}, (_, n) => Math.cos(2 * Math.PI * freq * n / 8));
      return `Orange: input ${freq} kHz · teal: baseband ${alias} kHz · dots: samples at 8 kHz<br>Eight samples: ${samples.map(x => x.toFixed(2)).join(", ")}`;
    });
    scene.tick = () => {
      const freq = Number(input.value), alias = Math.abs((freq + 4) % 8 - 4);
      const {k, W, H} = L.fit(canvas, 0.42);
      const x = t => 12 + (W - 24) * t / 8;
      const y = (f, t) => H / 2 - 0.37 * H * Math.cos(2 * Math.PI * f * t / 8);
      for (const [f, color] of [[freq, L.C.accent], [alias, L.C.data]]) {
        k.beginPath();
        for (let i = 0; i <= 320; i++) {
          const t = i / 40;
          if (i === 0) k.moveTo(x(t), y(f, t));
          else k.lineTo(x(t), y(f, t));
        }
        k.strokeStyle = color; k.lineWidth = 2; k.stroke();
      }
      for (let t = 0; t <= 8; t++) L.dot(k, x(t), y(freq, t), 3, L.C.ink);
    };
    return scene;
  });

  L.register("audio-ctc", root => sliderScene(root, percent => {
    const p = percent / 100, q = 1 - p;
    const rows = [["blank blank", p*p, "empty"], ["blank a", p*q, "a"], ["a blank", q*p, "a"], ["a a", q*q, "a"]];
    const items = rows.map(([path, mass, text]) =>
      `<li>${path} → ${text}: ${mass.toFixed(3)}</li>`);
    return `<ul>${items.join("")}</ul><b>Transcript mass</b><br>empty: ${(p*p).toFixed(3)} · a: ${(1-p*p).toFixed(3)}`;
  }));

  L.register("audio-rvq", root => sliderScene(root, count => {
    let residual = 0.73;
    const rows = [];
    for (const size of [0.5, 0.25, 0.125].slice(0, count)) {
      const book = [0, -size, size];
      const choice = book.reduce((a, b) => Math.abs(residual - a) <= Math.abs(residual - b) ? a : b);
      residual -= choice;
      rows.push(`<li>Index ${book.indexOf(choice)} · add ${choice.toFixed(3)} · residual ${residual.toFixed(3)}</li>`);
    }
    return `<p>Reconstruction ${(0.73 - residual).toFixed(3)} · fixed-width cost ${2 * count} bits</p><ol>${rows.join("")}</ol>Each book has entries [0, −step, +step].`;
  }));
})();
