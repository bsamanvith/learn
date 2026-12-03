// Turns the repo's plain Markdown conventions into site structure, so the source files
// stay readable on GitHub and in an editor and never need editing for the site:
//
//   > 🎛 **Play:** [name](/curriculum/chapters/<id>/scenes/x.html) ...   -> an embedded, theme-synced widget
//   links from the site root (/math/probability/axioms/)                -> the same, under the base path
//   ## 1. Hook: Title                              -> <section class="sec sec-hook"> with an eyebrow
//   ### 1.5.3 🟢 Title, or ### C05.3 🟢 Title       -> problem card linked to its solution (exercise files)
//   <details><summary>1.5.3</summary> (or C05.3)    -> gets id="sol-1.5.3"
import { visit } from "unist-util-visit";
import path from "node:path";

const KINDS = [
  ["hook", /^hook/i], ["intuition", /^intuition/i], ["definition", /^definition/i],
  ["worked", /^worked/i], ["faded", /^faded/i], ["checks", /^quick check/i],
  ["theory", /^theory/i], ["pitfalls", /^(pitfall|wrong turn)/i], ["simulation", /^(simulation|check by simulation)/i],
  ["connections", /^(connections|going further)/i], ["reading", /^further reading/i], ["solutions", /^solutions/i],
  ["hints", /^hints/i], ["answer", /^picture the answer/i],
];

const kindOf = (title) => (KINDS.find(([, re]) => re.test(title)) || ["other"])[0];

// Links in chapter files are written from the site root ("/math/probability/axioms/"), so they read the
// same everywhere; the site is served under a base path (/learn), which is added here.
export function rewriteHref(href, _fromFile, base = "") {
  if (!href || !href.startsWith("/") || href.startsWith("//")) return href;
  return base.replace(/\/$/, "") + href;
}

const textOf = (node) =>
  node.type === "text" || node.type === "inlineCode" ? node.value
  : node.children ? node.children.map(textOf).join("") : "";

function widgetEmbed(quote, file, base) {
  const para = quote.children[0];
  if (!para || para.type !== "paragraph" || !textOf(para).trim().startsWith("🎛")) return false;
  let src = null, title = "";
  visit(para, "link", (link) => {
    if (!src && /(scenes|widgets)\/[^/]+\.html$/.test(link.url)) {
      src = rewriteHref(link.url, file, base);
      title = textOf(link);
    }
  });
  if (!src) return false;
  const name = src.split("/").pop().replace(/\.html$/, "");
  quote.data = { hName: "figure", hProperties: { className: ["widget"], dataWidget: name } };
  for (const child of quote.children) child.data = { ...child.data, hName: "figcaption" };
  quote.children.unshift({
    type: "html",
    value:
      `<div class="widget-frame"><iframe data-src="${src}" title="${title.replace(/"/g, "&quot;")}" ` +
      `loading="lazy"></iframe></div>` +
      `<a class="widget-open" href="${src}" target="_blank" rel="noopener">Open full size ↗</a>`,
  });
  return true;
}

// "1. Hook: what does 70% mean?" -> eyebrow "Hook", title "What does 70% mean?"
function splitHeading(heading) {
  const first = heading.children[0];
  if (!first || first.type !== "text") return { kind: kindOf(textOf(heading)) };
  const m = first.value.match(/^(\d+)\.\s+/);
  if (m) first.value = first.value.slice(m[0].length);
  const plain = textOf(heading);
  const kind = kindOf(plain);
  const colon = first.value.indexOf(": ");
  let eyebrow = null;
  if (colon > 0 && kind !== "other") {
    eyebrow = first.value.slice(0, colon);
    const rest = first.value.slice(colon + 2);
    first.value = rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  return { kind, eyebrow };
}

export default function remarkLearn({ base = "" } = {}) {
  return (tree, vfile) => {
    const file = vfile.path || (vfile.history && vfile.history[0]) || "";
    const isExercises = file.endsWith(`${path.sep}problems${path.sep}exercises.md`);

    // remark-math reads $$…$$ written on one line as inline math. Lift it out of its paragraph as display math.
    const src = String(vfile.value ?? "");
    visit(tree, "paragraph", (para, index, parent) => {
      if (!parent || index == null) return;
      const isDisplay = (n) => n.type === "inlineMath" && n.position && src.startsWith("$$", n.position.start.offset);
      if (!para.children.some(isDisplay)) return;
      const out = [];
      let run = [];
      const flush = () => {
        while (run.length && run[0].type === "text" && !run[0].value.trim()) run.shift();
        if (run.length && run[0].type === "text") run[0] = { ...run[0], value: run[0].value.replace(/^\s+/, "") };
        if (run.length && run.at(-1).type === "text") run[run.length - 1] = { ...run.at(-1), value: run.at(-1).value.replace(/\s+$/, "") };
        if (run.some((n) => n.type !== "text" || n.value)) out.push({ type: "paragraph", children: run });
        run = [];
      };
      const kids = para.children;
      for (let i = 0; i < kids.length; i++) {
        const n = kids[i];
        if (!isDisplay(n)) { run.push(n); continue; }
        flush();
        let value = n.value;
        // Punctuation right after the equation belongs inside it.
        const next = kids[i + 1];
        if (next && next.type === "text") {
          const m = next.value.match(/^[.,;:]/);
          if (m) { value += m[0]; kids[i + 1] = { ...next, value: next.value.slice(1) }; }
        }
        out.push({ type: "math", value, data: { hName: "pre", hChildren: [{ type: "element", tagName: "code", properties: { className: ["language-math", "math-display"] }, children: [{ type: "text", value }] }] } });
      }
      flush();
      parent.children.splice(index, 1, ...out);
      return index + out.length;
    });

    // Widget links are rewritten inside widgetEmbed, so embed first, then fix every other link.
    visit(tree, "blockquote", (quote) => { widgetEmbed(quote, file, base); });
    visit(tree, "link", (link) => { link.url = rewriteHref(link.url, file, base); });
    // KaTeX's blackboard font has no digits; draw the indicator 1 in bold instead.
    visit(tree, ["math", "inlineMath"], (m) => { m.value = m.value.replace(/\\mathbb\{1\}/g, "\\mathbf{1}"); });
    visit(tree, "html", (h) => {
      // Raw HTML links and sources are written from the site root too.
      const root = base.replace(/\/$/, "");
      h.value = h.value.replace(/(href|src|data-src)="(\/(?!\/)[^"]*)"/g, (m, attr, url) => root && (url === root || url.startsWith(`${root}/`)) ? m : `${attr}="${root}${url}"`);
      // <Ref to="math/linalg/svd#eckart-young">…</Ref> becomes a link with a margin card, as in HTML texts.
      h.value = h.value
        .replace(/<Ref\s+to="([^"#]+)(?:#([^"]+))?"\s*>/g, (_, id, a) => `<a class="ref" href="${base.replace(/\/$/, "")}/${id}/${a ? `#${a}` : ""}" data-ref="${id}${a ? `#${a}` : ""}">`)
        .replace(/<\/Ref>/g, "</a>");
      h.value = h.value.replace(/<details>\s*<summary>([A-Z]*[\d.]+)<\/summary>/g,
        (_, id) => `<details id="sol-${id}" class="solution"><summary><span>Solution</span> ${id}</summary>`);
    });

    // Group top-level content into <section>s at each ## heading (and problems at ### in exercises).
    const out = [];
    let section = null, problem = null;
    for (const node of tree.children) {
      if (node.type === "heading" && node.depth === 2) {
        const { kind, eyebrow } = splitHeading(node);
        if (eyebrow) node.data = { hProperties: { dataEyebrow: eyebrow } };
        section = { type: "section", data: { hName: "section", hProperties: { className: ["sec", `sec-${kind}`] } }, children: [node] };
        problem = null;
        out.push(section);
        continue;
      }
      if (isExercises && node.type === "heading" && node.depth === 3) {
        const m = textOf(node).match(/^((?:[A-Z]+\d*\.)?\d+(?:\.\d+)+|[A-Z]+\d+\.\d+|\d+(?=\s))\s*(\S+)?/);
        if (m) {
          node.data = { hProperties: { id: `p-${m[1]}` } };
          problem = {
            type: "problem",
            data: { hName: "article", hProperties: { className: ["problem"], dataTier: m[2] || "" } },
            children: [node, { type: "html", value: `<a class="to-solution" href="#sol-${m[1]}">Solution ↓</a>` }],
          };
          out.push(problem);
          continue;
        }
      }
      if (node.type === "thematicBreak" || (node.type === "heading" && node.depth <= 2)) problem = null;
      if (problem) problem.children.push(node);
      else if (section) section.children.push(node);
      else out.push(node);
    }
    tree.children = out;
  };
}
