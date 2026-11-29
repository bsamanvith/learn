// Plain text out of a tour or text file, whole or per section, for search and for the MCP server's `fetch`.
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", times: "×", minus: "−" };

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|canvas|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|li|h[1-6]|section|tr|figcaption|details|summary)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) =>
      e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()] ?? m)
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

export function mdToText(md: string): string {
  return md
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

// HTML: <section id="anchor">…</section>. Nested sections stay with their parent.
export function htmlSections(html: string): Map<string, string> {
  const out = new Map<string, string>();
  const re = /<section\b[^>]*\bid="([^"]+)"[^>]*>|<\/section>/gi;
  const stack: { id: string; start: number }[] = [];
  for (const m of html.matchAll(re)) {
    if (m[1] !== undefined) stack.push({ id: m[1], start: m.index! + m[0].length });
    else { const top = stack.pop(); if (top && !out.has(top.id)) out.set(top.id, html.slice(top.start, m.index!)); }
  }
  return out;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Markdown: a section runs from a heading to the next heading of the same or higher level. Its anchor is
// an explicit {#anchor} on the heading, or the heading slugified.
export function mdSections(md: string): Map<string, string> {
  const out = new Map<string, string>();
  const lines = md.split("\n");
  const heads: { level: number; id: string; line: number }[] = [];
  lines.forEach((l, i) => {
    const m = l.match(/^(#{1,6})\s+(.*?)\s*(?:\{#([a-z0-9-]+)\})?\s*$/);
    if (m) heads.push({ level: m[1].length, id: m[3] ?? slugify(m[2]), line: i });
  });
  heads.forEach((h, k) => {
    const end = heads.slice(k + 1).find((n) => n.level <= h.level)?.line ?? lines.length;
    if (!out.has(h.id)) out.set(h.id, lines.slice(h.line + 1, end).join("\n"));
  });
  return out;
}
