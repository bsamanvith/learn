// What a problem is, in a problem-set page: an <li> whose first paragraph opens with tag spans
// (<span class="tag key">key</span><span class="tag core">core</span> ...). <ol start="n"> continues the
// numbering across sections. This scan is the single definition, used by the site and the graph build.
import { htmlToText } from "./text.ts";

export type ScannedProblem = { n: number; at: number; section: string; tags: string[]; html: string; text: string; solution?: string };

const TOKENS = /<h2>([\s\S]*?)<\/h2>|<ol(?: start="(\d+)")?>|<li>(?=\s*<p>\s*<span class="tag)/g;
export const isProblemSet = (html: string) => /<article class="lesson problems"/.test(html);

export function scanProblems(html: string): ScannedProblem[] {
  const found: ScannedProblem[] = [];
  let n = 0, section = "";
  for (const m of html.matchAll(TOKENS)) {
    if (m[1] !== undefined) { section = m[1].replace(/<[^>]+>/g, "").trim(); continue; }
    if (m[0].startsWith("<ol")) {
      // Only lists of problems reset the count; a list inside a solution does not start with tags.
      if (m[2]) n = Number(m[2]) - 1;
      else if (/^\s*<li>\s*<p>\s*<span class="tag/.test(html.slice(m.index! + m[0].length, m.index! + m[0].length + 120))) n = 0;
      continue;
    }
    const at = m.index!;
    const first = html.slice(at).match(/<p>([\s\S]*?)<\/p>/)![1];
    const tags = [...first.matchAll(/<span class="tag[^"]*">([^<]*)<\/span>/g)].map((t) => t[1].trim());
    const body = first.replace(/<span class="tag[^"]*">[^<]*<\/span>\s*/g, "").trim();
    // The problem runs to its <details> (the solution) or the end of the <li>.
    const rest = html.slice(at + 4);
    const end = rest.search(/<li>\s*<p>\s*<span class="tag|<\/ol>/);
    const item = end >= 0 ? rest.slice(0, end) : rest;
    const sol = item.match(/<details>\s*<summary>(?:Solution|Answer|Hint)[^<]*<\/summary>([\s\S]*?)<\/details>/);
    const prompt = item.split(/<details>/)[0];
    found.push({ n: ++n, at, section, tags, html: body, text: htmlToText(prompt), ...(sol ? { solution: htmlToText(sol[1]) } : {}) });
  }
  return found;
}

// Give each problem an id (p-1, p-2, ...) so links like #p-7 land on it.
export function withProblemIds(html: string): string {
  if (!isProblemSet(html)) return html;
  let out = "", pos = 0;
  for (const p of scanProblems(html)) {
    out += html.slice(pos, p.at) + `<li id="p-${p.n}" data-problem="${p.n}">`;
    pos = p.at + "<li>".length;
  }
  return out + html.slice(pos);
}
