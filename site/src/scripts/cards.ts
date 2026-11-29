// Margin cards: hover or focus a link to another chapter and a card shows its title, its one-idea sentence,
// the topic it points at, and whether you've read it. The page embeds the cards it needs (#ref-cards).
import renderMathInElement from "katex/contrib/auto-render";
import { statusOf } from "./progress.ts";

type Card = { id: string; title: string; idea: string; area: string; status: string; minutes: number; topic?: { title: string; statement: string } };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function mountCards(cards: Record<string, Card>, root: ParentNode = document) {
  const base = (document.querySelector<HTMLAnchorElement>(".brand")?.getAttribute("href") ?? "/").replace(/\/$/, "");
  const idOf = (a: HTMLAnchorElement): string | undefined => {
    if (a.dataset.ref) return a.dataset.ref;
    const href = a.getAttribute("href") ?? "";
    if (!href.startsWith(base + "/")) return undefined;
    const [p, h] = href.slice(base.length + 1).split("#");
    const k = p.replace(/\/$/, "");
    return cards[h ? `${k}#${h}` : k] ? (h ? `${k}#${h}` : k) : cards[k] ? k : undefined;
  };
  const box = document.createElement("div");
  box.className = "ref-card";
  box.setAttribute("role", "tooltip");
  box.hidden = true;
  document.body.append(box);
  let hideT: number | undefined;
  function open(a: HTMLAnchorElement) {
    const id = idOf(a);
    const c = id ? cards[id] : undefined;
    if (!c) return;
    clearTimeout(hideT);
    const st = statusOf(id!.split("#")[0]);
    box.innerHTML = `<span class="rc-area">${esc(c.area)} · ${c.minutes} min${st ? ` · <b>${st === "read" ? "✓ read" : "started"}</b>` : ""}</span>
      <b class="rc-title">${esc(c.title)}</b>
      ${c.topic ? `<span class="rc-topic"><b>${esc(c.topic.title)}.</b> ${esc(c.topic.statement)}</span>` : `<span class="rc-idea">${esc(c.idea)}</span>`}`;
    renderMathInElement(box, { delimiters: [{ left: "$", right: "$", display: false }], throwOnError: false, strict: "ignore" });
    box.hidden = false;
    const r = a.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
    box.style.width = `${w}px`;
    box.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left))}px`;
    const below = r.bottom + 8 + box.offsetHeight < innerHeight;
    box.style.top = `${(below ? r.bottom + 8 : r.top - 8 - box.offsetHeight) + scrollY}px`;
  }
  const close = () => { hideT = window.setTimeout(() => { box.hidden = true; }, 120); };
  for (const a of root.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (a.closest(".ch-tabs, .site-header") || !idOf(a)) continue;
    a.classList.add("has-card");
    a.addEventListener("mouseenter", () => open(a));
    a.addEventListener("focus", () => open(a));
    a.addEventListener("mouseleave", close);
    a.addEventListener("blur", close);
  }
}
