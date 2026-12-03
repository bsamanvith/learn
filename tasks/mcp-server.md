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
- **Status:** blocked
- **Owner:** Samanvith
- **Updated:** 2026-11-30
- **PR:** #124
- **Next step:** Samanvith has deferred the live account check. When resumed, confirm onboarding, a saved chapter note and a plan with a real signed-in learner through the Claude connector.
- **Local verification:** The local Worker accepted an invited fixture learner via OAuth and PKCE. Using the protected MCP HTTP transport, the learner finished onboarding, saved and retrieved a chapter note, generated a six-chapter plan using their preferred order, and saved it as the active plan. All 23 MCP tests passed against local bindings (`pnpm -C mcp test`).

### mcp-3: Usage guard rails on Cloudflare
- **Status:** done
- **Updated:** 2026-11-30
- **PR:** #124
- **Next step:** none
- **Decision:** Samanvith chose Workers Free. Cloudflare automatically emails the account when D1 reaches its free daily row read or write limit. The configurable Usage Based Billing alert requires Professional or higher on an eligible pay-as-you-go account. [D1 daily limit notifications](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/) · [Billing alert eligibility](https://developers.cloudflare.com/notifications/notification-available/#usage-based-billing)

### mcp-4: Keep the tool list stable
- **Status:** open (ongoing rule)
- **Next step:** follow it on every change to the tool list.
- **Notes:** the server is stateless, so it can't tell Claude that its tools changed. A new tool needs a
  new chat or a connector reconnect. Prefer adding options to existing tools, and batch new tools into rare releases.

### mcp-5: Site pages for profile and projects
- **Status:** done
- **Owner:** Learner profile and projects
- **Updated:** 2026-11-30
- **PR:** #124
- **Files:** `site/src/pages/me/index.astro`, `site/src/scripts/account.ts`, `site/src/layouts/Base.astro`
- **Next step:** none
- **Verification:** The protected profile and project list render in the browser. Phone and desktop checks covered populated and empty fixture accounts, errors, retry, sign-out and expired sessions. The signed-out page passed the light and dark visual checks.

## Done
- PR #8: the server (36 tools, OAuth with GitHub, D1), deployed 2026-11-29.
- PR #10: GitHub OAuth Client ID.
- PR #22: profile, get-started onboarding and projects (migration 0002 applied).
- PR #108: D1 read fix (merged; deploy is mcp-1).
