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
  // Inline formulas: keep each on one line when it fits in under 90% of its line; let long ones break.
  const inl = [...document.querySelectorAll<HTMLElement>(".katex")].filter((k) => !k.closest(".katex-display") && k.offsetParent);
  inl.forEach((k) => k.classList.add("nobr"));
  const wide = inl.filter((k) => { const box = (k.parentElement!.closest("p, li, td, th, dd, div, summary, figcaption, blockquote") ?? k.parentElement!).getBoundingClientRect().width; return box > 0 && k.getBoundingClientRect().width > box * 0.9; });
  wide.forEach((k) => k.classList.remove("nobr"));
}
let fitQueued = false;
export const queueFit = () => { if (!fitQueued) { fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitMath(); }); } };
export function watchMathFit() {
  queueFit();
  addEventListener("resize", queueFit);
  addEventListener("load", queueFit);
  document.fonts?.ready.then(queueFit);
}
