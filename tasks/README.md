# Task ledger

The shared to-do list for every Claude session (and Samanvith) working on this repo. A session that
stops part-way writes down what's left here, so the next one can pick it up, finish it and mark it done.

- One file per workstream: `tasks/<workstream>.md`, kebab-case, e.g. `tasks/mcp-server.md`.
- [INDEX.md](INDEX.md) lists every workstream with its counts and every task that isn't done.
  It's generated: run `pnpm tasks` after changing a workstream file and commit both.
  On a merge conflict in INDEX.md, take either side and run `pnpm tasks` again.
- CI runs `pnpm tasks --check`, which fails on an unknown status or a duplicate id and warns about missing fields.

## Format

```markdown
# MCP server

What this workstream is, in a sentence or two. Where the code lives.

## MCP-1 Apply migration 0003 and deploy the Worker
- status: open
- owner: none
- files: mcp/migrations/0003_cheap_sync.sql, mcp/src/graph/sync.ts
- next: Run `wrangler d1 migrations apply learn --remote`, then `wrangler deploy`, from the Mac.
- updated: 2026-11-30
- pr: #108

Optional free text: context, links, what was tried.
```

Other shapes are read too, so existing files don't need rewriting: `###` headings, `<ID>: <title>`,
bold keys (`- **Status:** …`), and Markdown tables with an `id` column (one task per row; `status`,
`next step`, `date`/`updated`, `owner`, `pr` columns). A table with no `status` column under a "Done"
heading is read as done tasks. Statuses like `ongoing` or `open (blocked on …)` are mapped to the four
below. `pnpm tasks --check` fails only on an unknown status or a duplicate id; gaps are warnings.

| Field | Required | Meaning |
|---|---|---|
| `## <ID> <title>` | yes | ID is a short prefix for the workstream plus a number (`MCP-1`, `UI-3`). Never reuse an ID. |
| `status` | yes | `open`, `in-progress`, `blocked` or `done` |
| `owner` | yes (tables: defaults to `none`) | `none`, or the thread title / session that's working on it, or `Samanvith` |
| `next` | yes | The very next concrete step. For `blocked`, what it's waiting on and who. For `done`, `none`. |
| `updated` | yes | Date of the last change, `YYYY-MM-DD` |
| `files` | no | Paths, chapter ids or branch names the task touches |
| `pr` | when done | The PR that finished it (`#123`). Also add PRs while in progress. |

## Protocol

1. **Look first.** Read INDEX.md, then the workstream file, before starting work in that area.
2. **Claim.** Set `status: in-progress`, `owner: <your thread title>`, `updated: <today>`, and push that
   change with your first commit (or straight to your PR branch). If a task is already `in-progress`
   with a different owner and `updated` is today or yesterday, leave it alone; if it's older, treat it
   as abandoned, take it over and say so in the task's text.
3. **Pause.** Stopping before it's finished? Commit the partial work on a branch, write the branch name
   in `files:` and exactly what's left in `next:`, set `status: open` (or `blocked`) and `owner: none`.
4. **Finish.** Set `status: done`, `next: none`, `pr: #<n>`. Keep the task in the file as the record;
   don't delete it.
5. **New work found?** Add a new task with the next free ID rather than widening an existing one.
6. Run `pnpm tasks` and commit `tasks/INDEX.md` with your change.
