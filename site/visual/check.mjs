// Visual check: opens the built site (site/dist) in headless Chromium, on desktop and phone, in light
// and dark, and fails on obvious breakage a person would see at a glance:
//   - the page scrolls sideways (something is wider than the screen)
//   - two pieces of text sit on top of each other
//   - text cut off by its box (overflow hidden, no ellipsis)
//   - text too small to read (< 10px on screen) where it isn't meant to be decoration
//   - a JavaScript error while the page loads
// Usage: node site/visual/check.mjs [--shots dir] [--only substring] [--base /learn]
// Needs Playwright (CI installs it; locally `npx playwright install chromium` once).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = await import("playwright")); }

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DIST = path.resolve(import.meta.dirname, "../dist");
const BASE = opt("--base", "/learn");
const SHOTS = opt("--shots");
const ONLY = opt("--only");
const PAGES = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "pages.json"), "utf8"));

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const THEMES = ["light", "dark"];

// ---------- a tiny static server for dist/ under BASE ----------
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".wasm": "application/wasm", ".py": "text/plain" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!p.startsWith(BASE)) { res.writeHead(404).end(); return; }
  p = path.join(DIST, p.slice(BASE.length));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
  if (!fs.existsSync(p)) { res.writeHead(404).end("not found"); return; }
  res.writeHead(200, { "content-type": types[path.extname(p)] ?? "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const origin = `http://127.0.0.1:${server.address().port}`;

// ---------- the in-page checks ----------
function inspect() {
  const problems = [];
  const vw = document.documentElement.clientWidth;
  const sw = document.scrollingElement.scrollWidth;
  if (sw > vw + 2) {
    // Name the widest offenders so the report is actionable.
    const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 2 && r.width > 0 && getComputedStyle(e).position !== "fixed"; })
      .filter((e) => !e.parentElement || e.parentElement.getBoundingClientRect().right <= vw + 2).slice(0, 4)
      .map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}`);
    problems.push({ kind: "sideways-scroll", detail: `page is ${sw}px wide on a ${vw}px screen (${wide.join(", ")})` });
  }
  const skip = (el) => el.closest(".katex, [aria-hidden='true'], [data-visual-ignore], script, style, noscript, iframe, template, datalist, title, desc, option, select, textarea, input, pre, code, .sr, .sr-only, .visually-hidden");
  const visible = (el) => {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05) return false;
      if (e.hasAttribute("hidden")) return false;
      // Content of a closed <details> is laid out but not shown.
      if (e.parentElement?.tagName === "DETAILS" && !e.parentElement.open && e.tagName !== "SUMMARY") return false;
    }
    return true;
  };
  // Every visible run of text, as screen boxes (one per line via Range rects).
  const boxes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || skip(el) || !visible(el)) continue;
    let pin = null;
    for (let e = el; e && e !== document.body; e = e.parentElement) if (/sticky|fixed/.test(getComputedStyle(e).position)) { pin = e; break; }
    const range = document.createRange();
    range.selectNodeContents(n);
    // Clip each line to its scrolling/clamping ancestors (line-clamp, overflow: hidden): hidden lines don't count.
    const clips = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/hidden|clip|auto|scroll/.test(s.overflowX + s.overflowY)) clips.push(e.getBoundingClientRect());
    }
    for (const r0 of range.getClientRects()) {
      let l = r0.left, t = r0.top, rr = r0.right, b = r0.bottom;
      for (const c of clips) { l = Math.max(l, c.left); t = Math.max(t, c.top); rr = Math.min(rr, c.right); b = Math.min(b, c.bottom); }
      if (rr - l < 2 || b - t < 2) continue;
      boxes.push({ el, pin, r: { x: l + scrollX, y: t + scrollY, w: rr - l, h: b - t }, text: n.textContent.trim().slice(0, 40) });
    }
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const svg = el.closest("svg");
    let px = fs;
    if (svg && el instanceof SVGElement) { const m = el.getScreenCTM?.(); if (m) px = fs * Math.hypot(m.a, m.b); }
    if (px < 9.5 && n.textContent.trim().length > 2 && !el.closest("sup, sub, small, .tiny, figure, .plate, canvas")) {
      problems.push({ kind: "tiny-text", detail: `"${n.textContent.trim().slice(0, 30)}" renders at ${px.toFixed(1)}px` });
    }
  }
  // Overlaps: bucket by 100px grid, compare neighbours. Text from the same element or nested elements is fine.
  const grid = new Map();
  boxes.forEach((b, i) => {
    for (let gx = Math.floor(b.r.x / 100); gx <= Math.floor((b.r.x + b.r.w) / 100); gx++)
      for (let gy = Math.floor(b.r.y / 100); gy <= Math.floor((b.r.y + b.r.h) / 100); gy++) {
        const k = gx + "," + gy; (grid.get(k) ?? grid.set(k, []).get(k)).push(i);
      }
  });
  const seen = new Set();
  for (const ids of grid.values()) for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
    const A = boxes[ids[a]], B = boxes[ids[b]];
    if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    // Sticky bars float over the page by design once it scrolls; only overlaps within one layer count.
    if (A.pin !== B.pin) continue;
    const ix = Math.min(A.r.x + A.r.w, B.r.x + B.r.w) - Math.max(A.r.x, B.r.x);
    const iy = Math.min(A.r.y + A.r.h, B.r.y + B.r.h) - Math.max(A.r.y, B.r.y);
    // Line boxes of adjacent lines touch; demand a real overlap of a third of the smaller box.
    if (ix <= 2 || iy <= Math.min(A.r.h, B.r.h) * 0.35) continue;
    const k = [ids[a], ids[b]].sort().join();
    if (seen.has(k)) continue; seen.add(k);
    problems.push({ kind: "overlapping-text", detail: `"${A.text}" overlaps "${B.text}"` });
  }
  // Maths. Display equations must fit their column on wide screens (the page shrinks a slightly wide one to
  // fit) and, where they can't on a phone, say they scroll. Inline formulas must not break across lines on
  // any screen, a paragraph that is only one formula is display maths rendered inline, and no raw TeX may show.
  for (const d of document.querySelectorAll(".katex-display")) {
    if (!visible(d) || !d.clientWidth) continue;
    const over = d.scrollWidth - d.clientWidth;
    if (over > 2 && (vw > 1000 || !d.classList.contains("scrolls"))) problems.push({ kind: "math-overflow", detail: `"${(d.querySelector("annotation")?.textContent ?? "").slice(0, 40)}" is ${d.scrollWidth}px in ${d.clientWidth}px` });
  }
  for (const k of document.querySelectorAll(".katex")) {
    if (k.closest(".katex-display") || !visible(k)) continue;
    const html = k.querySelector(".katex-html");
    const tex = (k.querySelector("annotation")?.textContent ?? "").slice(0, 40);
    // A break is only a fault when the whole formula would have fitted on one line.
    const rects = html ? [...html.getClientRects()].filter((r) => r.width > 1) : [];
    const natural = rects.reduce((w, r) => w + r.width, 0), line = (k.parentElement?.closest("p, li, td, th, dd, div, summary, figcaption, blockquote") ?? k.parentElement)?.getBoundingClientRect().width ?? 0;
    if (new Set(rects.map((r) => Math.round(r.bottom / 4))).size > 1 && natural < line * 0.8) problems.push({ kind: "math-broken", detail: `"${tex}" breaks across lines` });
    const p = k.parentElement;
    if (p?.tagName === "P" && p.textContent.trim() === k.textContent.trim() && !p.closest("td, li, .tile, summary")) problems.push({ kind: "math-squeezed", detail: `"${tex}" is a display equation set inline` });
  }
  {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!/\$\$|\\(frac|sum|int|mathbb|begin)\b/.test(n.textContent)) continue;
      const el = n.parentElement;
      if (!el || el.closest("pre, code, script, style, textarea, .katex, template, [data-visual-ignore]") || !visible(el)) continue;
      problems.push({ kind: "raw-tex", detail: `"${n.textContent.trim().slice(0, 50)}"` });
    }
  }
  // Sticky bars: the header stays one line on wide screens, and nothing sticky starts underneath it.
  const head = document.querySelector(".site-header");
  if (head && getComputedStyle(head).position === "sticky") {
    const hb = head.getBoundingClientRect();
    if (vw > 1000 && hb.height > 72) problems.push({ kind: "sticky-overlap", detail: `the site header wraps to ${Math.round(hb.height)}px tall` });
    for (const el of document.querySelectorAll(".ch-tabs, .ix-sub")) {
      const s = getComputedStyle(el);
      if (s.position === "sticky" && parseFloat(s.top) < hb.height - 1 && visible(el)) problems.push({ kind: "sticky-overlap", detail: `${el.className} sticks at ${s.top}, under a ${Math.round(hb.height)}px header` });
    }
  }
  // Clipped text: boxes that hide overflowing text without an ellipsis.
  for (const el of document.querySelectorAll("body *")) {
    if (skip(el) || !el.childNodes.length) continue;
    const s = getComputedStyle(el);
    if (!/hidden|clip/.test(s.overflowX) || s.textOverflow === "ellipsis") continue;
    if (![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
    if (el.scrollWidth > el.clientWidth + 2 && visible(el)) problems.push({ kind: "clipped-text", detail: `"${el.textContent.trim().slice(0, 30)}" is cut off (${el.scrollWidth}px in ${el.clientWidth}px)` });
  }
  return problems;
}

// ---------- run ----------
// CHROME_PATH: use an installed Chrome instead of Playwright's own build (CI runners ship one).
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let failures = 0;
const report = [];
for (const pg of PAGES) {
  if (ONLY && !pg.path.includes(ONLY)) continue;
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) for (const theme of THEMES) {
    const ctx = await browser.newContext({ ...vp, colorScheme: theme });
    await ctx.addInitScript((t) => { try { localStorage.setItem("learn-theme", t); } catch {} }, theme);
    // Pages can seed localStorage (progress, a goal) to show states a first-time visitor wouldn't see.
    if (pg.storage) await ctx.addInitScript((st) => { try { for (const [k, v] of Object.entries(st)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch {} }, pg.storage);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 160)));
    const response = await page.goto(origin + BASE + pg.path, { waitUntil: "networkidle" });
    if (!response?.ok()) errors.push(`Page returned HTTP ${response?.status() ?? "no response"}`);
    if (pg.wait) await page.waitForTimeout(pg.wait);
    await page.evaluate(() => document.fonts.ready);
    // Pages can script a few interactions: { "click": selector } then { "visible": selector } asserts the
    // click didn't hide what it shouldn't (e.g. a deck's Next button closing the tour).
    const acted = [];
    for (const st of pg.steps ?? []) {
      try {
        if (st.select) await page.selectOption(st.select, st.value, { timeout: 3000 });
        if (st.click) { await page.click(st.click, { timeout: 3000 }); await page.waitForTimeout(st.wait ?? 300); }
        if (st.clear) {
          // { clear: selector }: after a jump, the element's top sits below every sticky bar.
          await page.waitForTimeout(st.wait ?? 2000);
          const r = await page.evaluate((sel) => {
            const el = document.querySelector(sel); if (!el) return "missing";
            const top = el.getBoundingClientRect().top;
            const cover = Math.max(0, ...[...document.querySelectorAll(".site-header, .ch-tabs")].filter((b) => /sticky|fixed/.test(getComputedStyle(b).position)).map((b) => b.getBoundingClientRect().bottom));
            return top >= cover - 1 && top < innerHeight / 2 ? "" : `top ${Math.round(top)}px, sticky bars end at ${Math.round(cover)}px`;
          }, st.clear);
          if (r) acted.push({ kind: "interaction", detail: `${st.clear}: ${r}` });
        }
        if (st.visible && !(await page.locator(st.visible).first().isVisible())) acted.push({ kind: "interaction", detail: `${st.visible} is not visible after ${JSON.stringify(pg.steps.filter((x) => x.click).map((x) => x.click))}` });
      } catch (e) { acted.push({ kind: "interaction", detail: String(e.message).split("\n")[0].slice(0, 160) }); }
    }
    const problems = [...acted, ...(await page.evaluate(inspect))].filter((p) => !(pg.allow ?? []).includes(p.kind));
    for (const e of errors) problems.push({ kind: "js-error", detail: e });
    const label = `${pg.path} [${vpName}, ${theme}]`;
    if (SHOTS) {
      fs.mkdirSync(SHOTS, { recursive: true });
      const name = `${pg.name}-${vpName}-${theme}.png`;
      await page.screenshot({ path: path.join(SHOTS, name), fullPage: !pg.viewportOnly });
    }
    // Collapse repeats so one bad component doesn't print 200 lines.
    const byKind = {};
    for (const p of problems) (byKind[p.kind] ??= []).push(p.detail);
    if (problems.length) {
      failures++;
      console.log(`✗ ${label}`);
      for (const [k, ds] of Object.entries(byKind)) console.log(`    ${k} ×${ds.length}: ${ds.slice(0, 3).join(" | ")}`);
    } else console.log(`✓ ${label}`);
    report.push({ page: pg.path, viewport: vpName, theme, problems: byKind });
    await ctx.close();
  }
}
await browser.close();
server.close();
if (SHOTS) fs.writeFileSync(path.join(SHOTS, "report.json"), JSON.stringify(report, null, 2));
console.log(failures ? `\n${failures} page view(s) have visual problems.` : "\nAll page views pass.");
process.exit(failures ? 1 : 0);
