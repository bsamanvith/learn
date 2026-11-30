# Workstream: learn MCP server (`mcp/`)

Owner thread: "Build the learn MCP server". Live at https://learn-mcp.darkknight-saman.workers.dev
(Cloudflare Worker `learn-mcp`, D1 `learn`, KV `OAUTH_KV`). Deploys run from Samanvith's Mac with
`npx -y wrangler@latest …` in `/tmp/learn-mcp-deploy/mcp`, and need Samanvith's own written go-ahead.
All code is merged on main. Nothing is left uncommitted.

Updated: 2026-11-30

## Tasks

### mcp-1: Deploy the D1 read fix
- **Status:** open (blocked on Samanvith's go-ahead, written in the MCP server thread)
- **Files:** `mcp/src/graph/sync.ts`, `mcp/migrations/0003_cheap_sync.sql` (merged in PR #108, 23595ad)
- **Why:** on 2026-11-29 the 10-minute search-index cron used up D1's free 5M rows-read-per-day limit.
  `DELETE FROM content_fts WHERE chapter = ?` scanned the whole FTS table (about 3,000 rows) on each of
  1,925 runs. The live Worker still runs the old code, so it will burn reads again whenever the site republishes.
- **Next step:** in `/tmp/learn-mcp-deploy/mcp` (already on 23595ad), run `npx -y wrangler@latest deploy`,
  then `npx -y wrangler@latest d1 migrations apply learn --remote`. The migration needs the daily limit to
  have reset (00:00 UTC).
- **Done when:** `wrangler d1 insights learn --sort-by reads` over a day shows no query above ~10k rows read,
  and `search` returns hits after the index rebuilds (about 20 cron runs).

### mcp-2: Confirm the first real learner journey
- **Status:** open
- **Next step:** Samanvith connects `…/mcp` in Claude (reconnect to pick up the new tools), says
  "set me up on learn", adds a note on a chapter and asks for a plan. Fix anything that fails.
- **Done when:** onboarding, a note and a plan all work for a real signed-in user.

### mcp-3: Usage guard rails on Cloudflare
- **Status:** open (needs Samanvith in the Cloudflare dashboard)
- **Next step:** set a usage notification for D1 rows read (Notifications → D1 / Workers usage), if the
  free plan offers one. Decide whether to stay on the free plan.

### mcp-4: Keep the tool list stable
- **Status:** open (ongoing rule)
- **Next step:** follow it on every change to the tool list.
- **Notes:** the server is stateless, so it can't tell Claude that its tools changed. A new tool needs a
  new chat or a connector reconnect. Prefer adding options to existing tools, and batch new tools into rare releases.

### mcp-5: Site pages for profile and projects
- **Status:** open (site work, owned by the site/curriculum threads)
- **Files:** read API already live: `GET /mcp/api/profile`, `/mcp/api/projects`, `/mcp/api/projects/:id`
- **Next step:** a `/me/` page that shows the profile and projects. Edits stay in MCP tools unless a
  `PATCH /mcp/api/profile` is added.

## Done
- PR #8: the server (36 tools, OAuth with GitHub, D1), deployed 2026-11-29.
- PR #10: GitHub OAuth Client ID.
- PR #22: profile, get-started onboarding and projects (migration 0002 applied).
- PR #108: D1 read fix (merged; deploy is mcp-1).
