// Maths that doesn't fit its column, shared by chapter and problem pages. Display equations shrink to fit
// (down to 80%) or scroll sideways with a faded edge; inline formulas stay on one line when they fit.
export function fitMath() {
  for (const d of document.querySelectorAll<HTMLElement>(".katex-display")) {
    if (!d.clientWidth) continue;
    d.style.fontSize = "";
    d.classList.remove("scrolls");
    const r = d.clientWidth / d.scrollWidth;
    if (r >= 0.999) continue;
    if (r >= 0.8) d.style.fontSize = `${Math.floor(r * 1000) / 10}%`;
    if (d.scrollWidth > d.clientWidth + 1) d.classList.add("scrolls");
  }
}
let fitQueued = false;
export const queueFit = () => { if (!fitQueued) { fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitMath(); }); } };
export function watchMathFit() {
  queueFit();
  addEventListener("resize", queueFit);
  addEventListener("load", queueFit);
  document.fonts?.ready.then(queueFit);
}
