// Check the source before an HTML parser mistakes the comparison in $x<y$ for a tag.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Issue } from "@learn/graph";
import { CURRICULUM, rel } from "./load.ts";

export function checkHtmlMath(source: string, file: string): Issue[] {
  const issues: Issue[] = [];
  // Match in source order so dollars in attributes, examples and scripts never open a formula.
  // A formula can contain newlines, escaped dollars and raw comparisons, but not a closing HTML tag.
  const attributes = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*`;
  const ignored = String.raw`<(?<tag>script|style|pre|code|textarea|noscript)\b${attributes}>[\s\S]*?<\/\k<tag>\s*>`;
  const tag = String.raw`<\/?[a-z][\w:-]*${attributes}>`;
  const escaped = String.raw`\\[\s\S]`;
  const formula = String.raw`(?<delimiter>\$\$|\$)(?<body>(?:${escaped}|(?!<\/|\$)[^\\])*?)\k<delimiter>`;
  const tokens = new RegExp([String.raw`<!--[\s\S]*?-->`, ignored, tag, escaped, formula].join("|"), "gi");
  for (const match of source.matchAll(tokens)) {
    const body = match.groups?.body;
    if (!body) continue;
    const bad = body.search(/<[a-z]/i);
    if (bad < 0) continue;
    const offset = match.index! + match.groups!.delimiter.length + bad;
    const line = source.slice(0, offset).split("\n").length;
    issues.push({ level: "error", file, message: `Line ${line}: HTML reads "${body.slice(bad, bad + 2)}" in a formula as a tag. Use \\lt or &lt; for a less-than sign.` });
  }
  return issues;
}

export function lintChapterHtml(): Issue[] {
  const root = path.join(CURRICULUM, "chapters");
  if (!existsSync(root)) return [];
  const issues: Issue[] = [];
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !file.name.endsWith(".html")) continue;
    const filename = path.join(file.parentPath, file.name);
    issues.push(...checkHtmlMath(readFileSync(filename, "utf8"), rel(filename)));
  }
  return issues;
}
