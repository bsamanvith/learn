// Two conditional distributions whose parameters the reader can vary.
(() => {
  const { register, C, fit, box, axes, curve, path, knobs } = window.Learn;
  function chart(root, initial, digits, draw) {
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    const state = { x: initial };
    knobs(root, state, digits);
    return { el: root, tick() {
      const { k, W, H } = fit(canvas, canvas.clientWidth < 450 ? 0.65 : 0.36);
      const frame = (x0, x1, y0, y1) => box(x0, x1, y0, y1, 38, 16, W - 58, H - 58);
      const summary = draw(k, frame, state.x);
      if (readout.textContent !== summary) readout.textContent = summary;
    } };
  }

  register("pplcoin", root => chart(root, 7, 0, (k, frame, heads) => {
    const a = 2 + heads, b = 2 + 10 - heads;
    // Beta(a,b) has normalising constant (a+b-1)! / [(a-1)! (b-1)!].
    const factorial = n => n < 2 ? 1 : n * factorial(n - 1);
    const scale = factorial(a + b - 1) / (factorial(a - 1) * factorial(b - 1));
    const B = frame(0, 1, 0, 6);
    axes(k, B, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 2, 4, 6], xl: "coin bias", yl: "density", grid: true });
    curve(k, B, p => 6 * p * (1 - p), 0, 1, C.muted, 2, { dash: [4, 3] });
    curve(k, B, p => scale * p ** (a - 1) * (1 - p) ** (b - 1), 0, 1, C.accent);
    return `Dashed: prior. Solid: Beta(${a}, ${b}) posterior. Mean ${(a / (a + b)).toFixed(3)}.`;
  }));

  register("pplfunnel", root => chart(root, -0.5, 1, (k, frame, logScale) => {
    const B = frame(-2, 1, -3, 3);
    axes(k, B, { xs: [-2, -1, 0, 1], ys: [-3, 0, 3], xl: "log scale", yl: "school effect minus mean", grid: true });
    for (const sign of [-1, 1]) {
      curve(k, B, x => sign * Math.exp(x), -2, 1, C.muted, 2, { dash: [4, 3] });
    }
    const width = Math.exp(logScale);
    path(k, B, [[logScale, -width], [logScale, width]], C.accent, 5);
    return `At log scale ${logScale.toFixed(1)}, one conditional standard deviation is ${width.toFixed(2)}. The solid slice spans two standard deviations.`;
  }));
})();
