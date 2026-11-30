// Builds tasks/INDEX.md from the workstream files in tasks/ (every *.md except README.md and INDEX.md).
//
//   pnpm tasks           rewrite tasks/INDEX.md
//   pnpm tasks --check   only check the workstream files (CI); exits 1 on a malformed task
//
// INDEX.md is fully generated, so on a merge conflict in it just run `pnpm tasks` again.
// The format is described in tasks/README.md.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const STATUSES = ["open", "in-progress", "blocked", "done"] as const;
export type Status = (typeof STATUSES)[number];

export interface Task {
  id: string;
  title: string;
  fields: Record<string, string>;
}
export interface Workstream {
  file: string;
  title: string;
  tasks: Task[];
  errors: string[];
  warnings: string[];
}

const ID = /^[A-Za-z0-9][\w.-]*$/; // MCP-1, llm-04, cs-core-b5-scenes

/** Maps the many ways threads write a status onto the four ledger statuses. */
export function normStatus(raw: string): Status | null {
  const s = raw.toLowerCase().replace(/[*`_]/g, "").trim();
  if (/^(done|merged|complete|completed|finished)\b/.test(s)) return "done";
  if (/^blocked\b/.test(s) || (/^open\b/.test(s) && /\bblocked\b/.test(s))) return "blocked";
  if (/^in[- ]progress\b|^wip\b|^started\b/.test(s)) return "in-progress";
  if (/^(open|todo|to do|ongoing|next|planned|not started)\b/.test(s)) return "open";
  return null;
}

const KEYS: Record<string, string> = {
  "next step": "next", next: "next", "next steps": "next",
  title: "title", task: "title", chapter: "title", chapters: "title", "chapter ids": "title",
  "chapters files": "title", date: "updated", updated: "updated", merged: "pr", pr: "pr",
  "files chapter ids": "files", where: "files", files: "files", owner: "owner", status: "status", id: "id",
};
const key = (h: string) => {
  const k = h.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  return KEYS[k] ?? k.replace(/ /g, "-");
};
const plain = (v = "") => v.replace(/\*\*/g, "").trim();

/**
 * Parses one workstream file. Accepted task formats, which may be mixed:
 *   1. a `##`/`###` heading `<ID> <title>` (or `<ID>: <title>`) followed by `- status: …` lines
 *      (keys may be bold, `- **Status:** …`); a heading counts as a task only once it has a status line;
 *   2. a Markdown table with an `id` column (one row per task). Without a `status` column, a table
 *      under a heading that says "done" is read as done tasks; other tables are ignored.
 * Only an unknown status or a duplicate id is an error; missing fields are warnings.
 */
export function parseWorkstream(file: string, text: string): Workstream {
  const ws: Workstream = { file, title: file.replace(/\.md$/, ""), tasks: [], errors: [], warnings: [] };
  const lines = text.split("\n");
  const h1 = lines.find((l) => /^# /.test(l));
  if (h1) ws.title = h1.slice(2).replace(/^(workstream|tasks|task ledger)\s*:\s*/i, "").trim();
  const fileDate = /updated:?\**\s*(\d{4}-\d{2}-\d{2})/i.exec(text)?.[1];
  let heading = "";
  let section: Task | null = null;
  let lastKey = ""; // a key with an empty value takes its first indented sub-bullet
  let header: string[] | null = null;
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());
  for (const line of lines) {
    if (/^\s*\|/.test(line)) {
      const c = cells(line);
      if (!header) {
        header = c.map(key);
        continue;
      }
      if (c.every((x) => /^:?-+:?$/.test(x))) continue;
      const hasId = header.includes("id"), hasStatus = header.includes("status");
      if (!hasId || (!hasStatus && !/done/i.test(heading))) continue;
      const row: Record<string, string> = {};
      header.forEach((k, i) => (row[k] = (c[i] ?? "").replace(/`/g, "")));
      if (!hasStatus) row.status = "done";
      const other = header.find((k) => !["id", "status", "next", "updated", "owner", "pr"].includes(k));
      ws.tasks.push({ id: row.id, title: row.title ?? (other ? row[other] : ""), fields: { owner: "none", ...row } });
      continue;
    }
    header = null;
    const h = /^#{2,3} (.*)$/.exec(line);
    if (h) {
      heading = h[1];
      const m = /^(\S+?):?\s+(.*)$/.exec(h[1].trim());
      section = m ? { id: m[1], title: m[2].replace(/^[-–—:]\s*/, "").trim(), fields: {} } : null;
      continue;
    }
    const kv = /^- (?:\*\*)?([A-Za-z][A-Za-z -]*?)(?::\*\*|\*\*:|:)\s*(.*)$/.exec(line);
    const sub = /^\s+[-*] (.*)$/.exec(line);
    if (sub && section && lastKey && section.fields[lastKey] === "") section.fields[lastKey] = plain(sub[1]);
    if (kv && section) {
      const k = key(kv[1]);
      lastKey = k;
      if (k === "status" && !ws.tasks.includes(section)) ws.tasks.push(section);
      if (!(k in section.fields)) section.fields[k] = plain(kv[2]);
    }
  }
  const seen = new Set<string>();
  for (const t of ws.tasks) {
    t.fields.owner ||= "none";
    t.fields.updated ||= fileDate ?? "";
    if (t.fields.pr) t.fields.pr = t.fields.pr.replace(/,.*$/, "").trim();
    if (!t.id || !ID.test(t.id)) ws.errors.push(`${file}: task id "${t.id}" should be one word, like ABC-1`);
    if (seen.has(t.id)) ws.errors.push(`${file}: duplicate task id ${t.id}`);
    seen.add(t.id);
    const raw = t.fields.status ?? "";
    const st = normStatus(raw);
    if (!st) ws.errors.push(`${file}: ${t.id} has status "${raw}" (use ${STATUSES.join(", ")})`);
    else t.fields.status = st;
    if (st !== "done" && !t.fields.next) ws.warnings.push(`${file}: ${t.id} has no next step`);
    if (!t.fields.updated) ws.warnings.push(`${file}: ${t.id} has no updated date`);
  }
  if (ws.tasks.length === 0) ws.warnings.push(`${file}: no tasks found (see tasks/README.md for the format)`);
  return ws;
}

const cell = (s = "") => s.replace(/\|/g, "\\|");

export function renderIndex(all: Workstream[]): string {
  const count = (ws: Workstream, s: Status) => ws.tasks.filter((t) => t.fields.status === s).length;
  const rows = all.map(
    (ws) =>
      `| [${ws.title}](${ws.file}) | ${STATUSES.map((s) => count(ws, s)).join(" | ")} | ${
        ws.tasks.map((t) => t.fields.updated ?? "").sort().at(-1) ?? ""
      } |`,
  );
  const live = all.flatMap((ws) =>
    ws.tasks
      .filter((t) => t.fields.status !== "done")
      .map((t) => `| ${t.fields.status} | [${t.id}](${ws.file}) | ${cell(t.title)} | ${cell(t.fields.owner)} | ${cell(t.fields.next)} |`),
  );
  const rank = (r: string) => ["in-progress", "blocked", "open"].indexOf(r.split(" | ")[0].slice(2));
  live.sort((a, b) => rank(a) - rank(b));
  return [
    "# Task index",
    "",
    "Generated by `pnpm tasks` from the workstream files in this folder. Don't edit by hand; see [README.md](README.md).",
    "",
    "| Workstream | Open | In progress | Blocked | Done | Last update |",
    "|---|---|---|---|---|---|",
    ...rows,
    "",
    "## Not done yet",
    "",
    live.length ? "| Status | Task | Title | Owner | Next step |\n|---|---|---|---|---|" : "Nothing open.",
    ...live,
    "",
  ].join("\n");
}

export function loadAll(dir: string): Workstream[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "INDEX.md")
    .sort()
    .map((f) => parseWorkstream(f, readFileSync(join(dir, f), "utf8")));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "tasks");
  const all = loadAll(dir);
  const errors = all.flatMap((ws) => ws.errors);
  for (const w of all.flatMap((ws) => ws.warnings)) console.warn(`warning: ${w}`);
  for (const e of errors) console.error(e);
  if (errors.length) process.exit(1);
  if (!process.argv.includes("--check")) writeFileSync(join(dir, "INDEX.md"), renderIndex(all));
  const n = all.reduce((a, ws) => a + ws.tasks.length, 0);
  console.log(`${all.length} workstreams, ${n} tasks${process.argv.includes("--check") ? " checked" : "; wrote tasks/INDEX.md"}`);
}
