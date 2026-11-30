# MCP server

The hosted learn MCP server: `mcp/` (Cloudflare Worker + D1 + KV). Deploys run from Samanvith's Mac
with Wrangler (the cloud container can't reach Cloudflare). Owning thread: "Build the learn MCP server".

## MCP-1 Apply migration 0003 and deploy the cheap-sync fix
- status: blocked
- owner: none
- files: mcp/migrations/0003_cheap_sync.sql, mcp/src/graph/sync.ts
- next: Waiting on Samanvith's go-ahead in "Build the learn MCP server". Then, from the Mac on an up-to-date main: `npx -y wrangler@latest d1 migrations apply learn --remote`, then `npx -y wrangler@latest deploy` in mcp/.
- updated: 2026-11-30
- pr: #108

The 10-minute sync burnt D1's 5M free daily reads on 2026-11-29: `DELETE FROM content_fts WHERE chapter = ?`
full-scanned the FTS table and every site publish re-indexed every chapter. #108 (merged) deletes by
rowid via `content_rows`, skips chapters whose text hash is unchanged, and stops after one read when the
graph version is already synced. The code is on main but not live until the migration and deploy run.
Changing production, so it needs Samanvith's approval.

## MCP-2 Confirm D1 reads stay low after the deploy
- status: open
- owner: none
- next: A day after MCP-1, check D1 rows read in the Cloudflare dashboard (or `wrangler d1 insights learn`) and record the daily number here. Expect a few thousand, not millions.
- updated: 2026-11-30
