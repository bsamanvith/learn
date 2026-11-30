# Workstream: learn MCP server (`mcp/`)

Owner thread: "Build the learn MCP server". Live at https://learn-mcp.darkknight-saman.workers.dev
(Cloudflare Worker `learn-mcp`, D1 `learn`, KV `OAUTH_KV`). Deploys run from Samanvith's Mac with
`npx -y wrangler@latest …` in `/tmp/learn-mcp-deploy/mcp`, and need Samanvith's own written go-ahead.
Lesson search uses a prebuilt index published with the site (no database); D1 holds only learner data.

Updated: 2026-11-30

## Tasks

### mcp-1: Deploy the D1 read fix
- **Status:** done
- **Updated:** 2026-11-30
- **PR:** #108, deployed 2026-11-30 07:10 UTC (Worker 9c71309b, migration 0003). Superseded by mcp-6.
- **Next step:** none

### mcp-6: Move lesson search out of D1
- **Status:** done
- **Updated:** 2026-11-30
- **PR:** #121 (5851abe), deployed 2026-11-30 ~08:10 UTC, Worker e37475de, no cron. Migration 0004 applied
  08:15 UTC: old search tables dropped, D1 5.05 MB -> 238 kB, learner tables intact. Search verified live.
- **Next step:** none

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
- **Status:** in-progress
- **Owner:** Learner profile and projects
- **Updated:** 2026-11-30
- **Files:** read API already live: `GET /mcp/api/profile`, `/mcp/api/projects`, `/mcp/api/projects/:id`
- **Next step:** a `/me/` page that shows the profile and projects. Edits stay in MCP tools unless a
  `PATCH /mcp/api/profile` is added.

## Done
- PR #8: the server (36 tools, OAuth with GitHub, D1), deployed 2026-11-29.
- PR #10: GitHub OAuth Client ID.
- PR #22: profile, get-started onboarding and projects (migration 0002 applied).
- PR #108: D1 read fix (merged; deploy is mcp-1).
