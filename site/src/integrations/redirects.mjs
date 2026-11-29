// Writes a small page at every old address in curriculum/redirects.yaml that sends the reader to its new
// home. GitHub Pages can't do server redirects, so each stub is a meta refresh plus a script that keeps
// the #fragment, with a canonical link and a plain link for anyone without either.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export const stub = (to) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved</title>
<link rel="canonical" href="${esc(to)}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<script>location.replace(${JSON.stringify(to)} + (${JSON.stringify(to)}.includes("#") ? "" : location.hash));</script>
</head><body><p>This page moved to <a href="${esc(to)}">${esc(to)}</a>.</p></body></html>
`;

export default function redirects({ file, base }) {
  return {
    name: "learn-redirects",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const map = parse(readFileSync(file, "utf8"))?.redirects ?? {};
        let n = 0, skipped = 0;
        for (const [from, to] of Object.entries(map)) {
          const target = path.join(out, from.endsWith("/") ? path.join(from, "index.html") : from);
          // Never overwrite a real page (an old address that is also a new one, like /ml/).
          if (existsSync(target)) { skipped++; continue; }
          mkdirSync(path.dirname(target), { recursive: true });
          writeFileSync(target, stub(base.replace(/\/$/, "") + to));
          n++;
        }
        logger.info(`${n} redirect pages written${skipped ? `, ${skipped} skipped (a page already lives there)` : ""}`);
      },
    },
  };
}
