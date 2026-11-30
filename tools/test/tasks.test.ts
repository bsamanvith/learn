import { describe, expect, it } from "vitest";
import { parseWorkstream, renderIndex } from "../tasks-index.ts";

const good = `# Demo
Intro.

## D-1 Do a thing
- status: in-progress
- owner: Some thread
- next: Write it | then test
- updated: 2026-11-30

## D-2 Done thing
- status: done
- owner: none
- next: none
- updated: 2026-11-29
- pr: #1
`;

describe("task ledger", () => {
  it("parses tasks and renders counts", () => {
    const ws = parseWorkstream("demo.md", good);
    expect(ws.errors).toEqual([]);
    expect(ws.title).toBe("Demo");
    expect(ws.tasks.map((t) => t.id)).toEqual(["D-1", "D-2"]);
    const index = renderIndex([ws]);
    expect(index).toContain("| [Demo](demo.md) | 0 | 1 | 0 | 1 | 2026-11-30 |");
    expect(index).toContain("Write it \\| then test");
    expect(index).not.toContain("Done thing");
  });

  it("reports malformed tasks", () => {
    const ws = parseWorkstream("bad.md", "# Bad\n\n## B-1 X\n- status: bogus\n- owner: none\n\n## B-1 Y\n- status: done\n- owner: a\n- next: none\n- updated: 2026-11-30\n");
    expect(ws.errors.join("\n")).toMatch(/status "bogus"/);
    expect(ws.warnings.join("\n")).toMatch(/B-1 has no next step/);
    expect(ws.errors.join("\n")).toMatch(/duplicate task id B-1/);
  });

  it("reads task tables and ignores other headings and tables", () => {
    const md = `# Table demo

## Tasks

| id | status | chapter | next step | updated |
|---|---|---|---|---|
| llm-01 | done | \`ml/a\` | Merged. | 2026-11-30 |
| llm-04 | open | ml/b | Write it. | 2026-11-30 |

## Conventions

| rule | why |
|---|---|
| x | y |
`;
    const ws = parseWorkstream("t.md", md);
    expect(ws.errors).toEqual([]);
    expect(ws.tasks.map((t) => [t.id, t.title, t.fields.owner])).toEqual([
      ["llm-01", "ml/a", "none"],
      ["llm-04", "ml/b", "none"],
    ]);
  });

  it("reads bold-key sections and done tables without a status column", () => {
    const md = `# Workstream: Demo

Updated: 2026-11-30

### mcp-1: Deploy it
- **Status:** open (blocked on Samanvith's go-ahead)
- **Next step:** run wrangler

### mcp-4: A rule
- **Status:** ongoing rule

## Done

| id | chapters | PR | date |
|---|---|---|---|
| b1 | a, b | #14 | 2026-11-29 |
`;
    const ws = parseWorkstream("d.md", md);
    expect(ws.errors).toEqual([]);
    expect(ws.title).toBe("Demo");
    expect(ws.tasks.map((t) => [t.id, t.fields.status, t.fields.updated])).toEqual([
      ["mcp-1", "blocked", "2026-11-30"],
      ["mcp-4", "open", "2026-11-30"],
      ["b1", "done", "2026-11-29"],
    ]);
  });
});
