// Small helpers the course scenes share, added to window.Learn. Loads before the other scene files.
(() => {
  const L = window.Learn; if (!L) return;

  // Drag things on a canvas with a mouse, pen or finger. hit(x, y) returns the thing under the
  // pointer (or null); move(thing, x, y) is called as it moves. Coordinates are CSS pixels.
  L.drag = (cv, { hit, move, end = () => {} }) => {
    cv.style.touchAction = "none";
    let held = null;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => {
      const [x, y] = at(e); held = hit(x, y);
      if (held === null || held === undefined) return;
      cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; move(held, x, y); e.preventDefault();
    });
    cv.addEventListener("pointermove", e => {
      const [x, y] = at(e);
      if (held !== null && held !== undefined) { move(held, x, y); return; }
      const h = hit(x, y); cv.style.cursor = h !== null && h !== undefined ? "grab" : "";
    });
    const stop = () => { if (held !== null && held !== undefined) { held = null; cv.style.cursor = ""; end(); } };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", stop);
  };

  // An arrow from (x0, y0) to (x1, y1) in pixels.
  L.arrow = (k, x0, y0, x1, y1, color, lw = 2.5, head = 10) => {
    const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const h = Math.min(head, len * 0.45);
    k.strokeStyle = color; k.fillStyle = color; k.lineWidth = lw; k.lineCap = "round";
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1 - h * 0.7 * Math.cos(a), y1 - h * 0.7 * Math.sin(a)); k.stroke();
    k.beginPath(); k.moveTo(x1, y1);
    k.lineTo(x1 - h * Math.cos(a - 0.42), y1 - h * Math.sin(a - 0.42));
    k.lineTo(x1 - h * Math.cos(a + 0.42), y1 - h * Math.sin(a + 0.42)); k.closePath(); k.fill();
  };

  // A square box (equal units on both axes) centred on (cx, cy) in data units, fitting W × H pixels.
  L.squareBox = (W, H, cx, cy, halfSpan, pad = 18) => {
    const s = (Math.min(W, H) - 2 * pad) / (2 * halfSpan);
    const x0 = cx - W / 2 / s, x1 = cx + W / 2 / s, y0 = cy - H / 2 / s, y1 = cy + H / 2 / s;
    return { ...L.box(x0, x1, y0, y1, 0, 0, W, H), s, x0, x1, y0, y1, inv: (px, py) => [x0 + px / s, y1 - py / s] };
  };

  // Light grid with axes through the origin, for the vector and matrix pictures.
  L.grid = (k, B, step = 1) => {
    k.lineWidth = 1;
    for (let x = Math.ceil(B.x0 / step) * step; x <= B.x1; x += step) { k.strokeStyle = Math.abs(x) < 1e-9 ? L.C.muted : L.alpha(L.C.line, 0.7); k.beginPath(); k.moveTo(B.X(x), 0); k.lineTo(B.X(x), B.height); k.stroke(); }
    for (let y = Math.ceil(B.y0 / step) * step; y <= B.y1; y += step) { k.strokeStyle = Math.abs(y) < 1e-9 ? L.C.muted : L.alpha(L.C.line, 0.7); k.beginPath(); k.moveTo(0, B.Y(y)); k.lineTo(B.width, B.Y(y)); k.stroke(); }
  };

  // Seeded samples for the statistics scenes.
  L.laplace = r => { const u = r() - 0.5; return -Math.sign(u) * Math.log(1 - 2 * Math.abs(u)) / Math.SQRT2; }; // variance 1
  L.median = a => { const s = [...a].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  L.mean = a => a.reduce((s, v) => s + v, 0) / a.length;
})();
