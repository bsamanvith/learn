// Compare labelled scenario values as a slider changes one model input.
(() => {
  const { C, fit, box, knobs, label } = window.Learn;
  window.Learn.scenarioBars = function (root, initial, digits, unit, compute) {
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    const state = { x: initial };
    knobs(root, state, digits);
    let previousFrame = "";
    return { el: root, tick() {
      const frame = [state.x, canvas.clientWidth, window.devicePixelRatio, C.accent, C.data, C.ink].join("|");
      if (frame === previousFrame) return;
      previousFrame = frame;
      const { k, W, H } = fit(canvas, canvas.clientWidth < 450 ? 0.71 : 0.32);
      const { values, summary } = compute(state.x);
      const lo = Math.min(0, ...values.map(row => row[1]));
      const hi = Math.max(0, ...values.map(row => row[1]));
      const B = box(lo, hi === lo ? hi + 1 : hi, 0, 1, 12, 12, W - 24, H - 24);
      const rowHeight = (H - 38) / values.length;
      label(k, unit, 12, 16, { color: C.ink, size: 13 });
      values.forEach(([name, value], i) => {
        const top = 26 + i * rowHeight;
        label(k, name + "  " + Number(value.toFixed(3)), 12, top + 12, { color: C.ink });
        k.fillStyle = i === 0 ? C.accent : C.data;
        k.fillRect(Math.min(B.X(0), B.X(value)), top + 18, Math.abs(B.X(value) - B.X(0)), Math.min(14, rowHeight - 20));
      });
      if (readout.textContent !== summary) readout.textContent = summary;
    } };
  };
})();
