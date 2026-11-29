// Slide decks for the math course. A lesson whose article has class "deck" is a stack of
// <section class="slide"> elements. With JavaScript on, it shows one slide at a time:
//   - → / ← (or the buttons) move through the slide; elements with data-step appear one press at a time,
//     so a slide can ask a question first and reveal the answer on the next press;
//   - the dots jump to any slide; the URL hash follows the slide, so a link opens on that slide;
//   - "One page" shows every slide in a column, all steps revealed, for reading or printing.
// Without JavaScript the article is an ordinary long page.
(() => {
  const deck = document.querySelector("article.deck");
  if (!deck) return;
  const slides = [...deck.querySelectorAll(":scope > section.slide")];
  if (!slides.length) return;
  const MODE = "learn-deck-mode";
  const main = document.querySelector("main[data-entry]");
  const id = main?.dataset.entry ?? "";
  let mode = "slides";
  try { mode = localStorage.getItem(MODE) || "slides"; } catch {}

  slides.forEach((s, i) => {
    const n = document.createElement("div");
    n.className = "slide-n";
    n.textContent = `${i + 1} / ${slides.length}`;
    s.prepend(n);
  });

  const bar = document.createElement("nav");
  bar.className = "deck-bar";
  bar.setAttribute("aria-label", "Slides");
  bar.innerHTML = `
    <button type="button" data-go="prev" aria-label="Previous">←</button>
    <div class="deck-dots" role="tablist">${slides.map((s, i) => `<button type="button" role="tab" data-i="${i}" title="${(s.querySelector("h2")?.textContent ?? "").trim().replace(/"/g, "&quot;")}" aria-label="Slide ${i + 1}"></button>`).join("")}</div>
    <span class="deck-count mono"></span>
    <button type="button" class="primary" data-go="next">Next →</button>
    <button type="button" class="deck-mode" data-go="mode"></button>`;
  deck.after(bar);
  const dots = [...bar.querySelectorAll(".deck-dots button")];
  const count = bar.querySelector(".deck-count"), nextBtn = bar.querySelector('[data-go="next"]'), modeBtn = bar.querySelector('[data-go="mode"]');

  let cur = 0;
  const steps = s => [...s.querySelectorAll("[data-step]")];
  const hidden = s => steps(s).filter(e => !e.classList.contains("shown"));

  function paint() {
    const on = mode === "slides";
    deck.classList.toggle("deck-on", on);
    bar.classList.toggle("is-page", !on);
    slides.forEach((s, i) => s.classList.toggle("is-current", i === cur));
    dots.forEach((d, i) => { d.setAttribute("aria-selected", String(i === cur)); d.classList.toggle("seen", i < cur); });
    count.textContent = `${cur + 1} / ${slides.length}`;
    const more = hidden(slides[cur]).length;
    nextBtn.textContent = !on ? "Next →" : more ? "Reveal ↓" : cur === slides.length - 1 ? "Done ✓" : "Next →";
    nextBtn.disabled = on && !more && cur === slides.length - 1;
    modeBtn.textContent = on ? "One page" : "Slides";
    // Canvases inside a slide that was hidden have no width yet: let the scenes re-measure.
    window.dispatchEvent(new Event("resize"));
  }

  function markRead() {
    if (!id) return;
    try {
      const KEY = "learn-progress", store = JSON.parse(localStorage.getItem(KEY) || "{}");
      store.read ??= {}; store.read[id] = "read";
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch {}
  }

  function go(i, { scroll = true, revealAll = false } = {}) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    if (revealAll) steps(slides[cur]).forEach(e => e.classList.add("shown"));
    history.replaceState(null, "", `#${slides[cur].id}`);
    if (cur === slides.length - 1) markRead();
    paint();
    if (scroll && mode === "slides") {
      const top = deck.getBoundingClientRect().top + scrollY - 12;
      if (Math.abs(scrollY - top) > 4) scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  function next() {
    if (mode !== "slides") { go(cur + 1); slides[cur].scrollIntoView({ behavior: "smooth" }); return; }
    const h = hidden(slides[cur]);
    if (h.length) { h[0].classList.add("shown"); paint(); h[0].scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
    if (cur < slides.length - 1) go(cur + 1);
  }
  function prev() {
    if (mode !== "slides") { go(cur - 1); slides[cur].scrollIntoView({ behavior: "smooth" }); return; }
    go(cur - 1, { revealAll: true });
  }
  function setMode(m) {
    mode = m;
    try { localStorage.setItem(MODE, m); } catch {}
    deck.classList.toggle("deck-all", m !== "slides");
    paint();
    if (m !== "slides") slides[cur].scrollIntoView();
  }

  bar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go === "next") next();
    else if (b.dataset.go === "prev") prev();
    else if (b.dataset.go === "mode") setMode(mode === "slides" ? "page" : "slides");
    else if (b.dataset.i) {
      const i = +b.dataset.i;
      if (mode === "slides") go(i, { revealAll: i < cur }); else { go(i); slides[i].scrollIntoView({ behavior: "smooth" }); }
    }
  });
  // A "reveal" button inside a slide shows its next step, like pressing Next.
  deck.addEventListener("click", e => {
    if (e.target.closest("[data-reveal]")) { const h = hidden(slides[cur]); if (h.length) { h[0].classList.add("shown"); paint(); } }
  });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.("input, select, textarea, [contenteditable]")) return;
    if (mode !== "slides") return;
    // On a chapter page the tour is one of several parts; keys drive it only while it's showing.
    if (!deck.offsetParent) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
  });
  // Links to a slide (the contents list, or #id in the address) open that slide.
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1)); if (!h) return false;
    const t = document.getElementById(h); if (!t) return false;
    const i = slides.findIndex(s => s === t || s.contains(t));
    if (i < 0) return false;
    go(i, { scroll: false, revealAll: true });
    return true;
  }
  window.addEventListener("hashchange", fromHash);

  deck.classList.toggle("deck-all", mode !== "slides");
  if (!fromHash()) paint();
})();
