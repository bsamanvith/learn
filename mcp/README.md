# learn MCP server

The hosted service behind the site: one URL that Claude or ChatGPT connect to, so a learner can search
and plan the curriculum, keep notes on any chapter or topic, practise and take exams, and send
feedback. It runs on Cloudflare's free tier.

In plain terms:

- **Cloudflare Workers** runs our code on Cloudflare's servers whenever a request arrives. No server
  to keep running.
- **D1** is a small SQL database at Cloudflare. It holds each learner's notes, plans and progress.
- **KV** is a key-value store. The sign-in library keeps tokens there, stored only as hashes.
- **MCP** (Model Context Protocol) is the standard way to give an assistant a set of tools.
- **OAuth** is the standard "sign in with…" flow. This server is the sign-in server for assistants;
  it asks GitHub who you are and never sees your GitHub password.
- **Wrangler** is Cloudflare's command-line tool: it runs the server on your computer and deploys it.

## Endpoints

| Path | Who | What |
| --- | --- | --- |
| `/mcp` | signed in | All tools. This is the URL you add to Claude or ChatGPT |
| `/public/mcp` | anyone | The read-only tools, no sign-in |
| `/mcp/api/*` | signed in | JSON API for the site (margin notes, plans, progress, feedback, profile, projects) |
| `/public/plans/<id>` | anyone | A plan its owner chose to share |
| `/authorize`, `/callback`, `/token`, `/register`, `/.well-known/*` | assistants | Sign-in |

## Tools

36 tools for learners (the 29 in the design plus 7 for profile and projects), 4 more for maintainers,
plus 3 account tools for everyone and `manage_invites` for maintainers.

| Group | Tools |
| --- | --- |
| Get started | `get_started` (onboarding interview), `get_profile`, `update_profile` |
| Projects | `create_project`, `list_projects`, `get_project`, `update_project` |
| Explore (no sign-in) | `search`, `fetch`, `get_chapter`, `get_topic`, `get_graph`, `explain_dependency`, `list_courses`, `get_paper` |
| Plan | `what_next`, `plan_path` (no sign-in), `todays_session`, `save_path`, `my_paths` |
| Notes | `add_note`, `list_notes`, `update_note`, `answer_question`, `add_reference`, `archive_note` |
| Feedback | `suggest_feedback` (opens a GitHub issue), `my_feedback` |
| Practice | `set_status`, `log_session`, `quiz_me`, `record_answer`, `get_exercises` (no sign-in), `start_exam`, `get_rubric`, `record_result` |
| Maintainers | `propose_chapter`, `add_edge`, `validate`, `propose_subject` (each opens a pull request, never pushes to main), `manage_invites` |
| Account | `export_my_data`, `delete_my_account`, `connected_apps` |

Resources: `chapter://<id>`, `course://<id>`, `notebook://<chapter-id>`. Prompts: Get started, Study
session, Feynman check, Read a paper.

## Profile and projects

Each learner has one profile: who they are, comfort per subject, goals, focus (courses, chapters or
subjects), minutes a day, days a week, time zone and how they like to learn (proofs or intuition first,
short or detailed, visuals, code language, when to quiz, plan order and depth). `get_started` runs it as
a short interview that can stop and resume; `get_profile` returns plain `teaching_notes` the assistant
follows. Plans use it: `what_next` aims at the first focus, `todays_session` uses minutes a day, and
`plan_path`/`save_path` use the preferred order and depth.

A project is something the learning serves (a build, research, a paper, an exam): its target chapters or
courses, the tools used, links and a due date. `get_project` shows progress through every chapter the
targets need, the next three to study, and the notes tagged `project:<slug>`. `make_plan` saves a plan for it.

## Rules it keeps

- **Isolation.** Every learner-owned row carries `user_id`, and every query in `src/store/user-store.ts`
  filters on it. `test/isolation.test.ts` checks that one learner can't read or change another's rows
  through the store or any tool.
- **Invite list.** Sign-in works only for logins or emails on the list (`manage_invites`), plus the
  logins in `MAINTAINERS`, who are always maintainers.
- **Tokens** last an hour and refresh for up to 180 days (30 days idle). `connected_apps` lists and
  signs out assistants.
- **Rate limits** per learner: 300 writes an hour, 20 feedback items a day.
- **Your data**: `export_my_data` (JSON, or notes as Markdown files) and `delete_my_account`.
- **Exams are honour-system.** Rubrics are public in the repo; the server only hands them over after the
  answers are recorded.
- The graph is read from the published site (`GRAPH_BASE_URL`), cached for 5 minutes.
- **Lesson search uses no database.** The site build writes a ready-made BM25 index to `graph/search/`
  (`meta.json` plus word shards `t/<xx>.json`). A query fetches only the shards for its words. D1 holds
  learner data only, and there is no cron job.

## Run it locally

From the repo root: `pnpm install`. Then in `mcp/`:

```sh
cp .dev.vars.example .dev.vars        # DEV_LOGIN=bsamanvith lets you sign in without GitHub, locally only
pnpm db:migrate:local                 # create the local database
pnpm dev                              # http://localhost:8787
pnpm test                             # 22 tests, in Cloudflare's runtime
pnpm typecheck
```

With `GRAPH_BASE_URL` empty it uses the small fixture graph in `fixtures/graph.ts`.

## Deploy (one time)

Live at https://learn-mcp.darkknight-saman.workers.dev (deployed 2026-11-29; steps 1–4 are done and their ids are in
`wrangler.jsonc`). After the one-time setup, `pnpm deploy` ships changes.

1. `npx wrangler d1 create learn` and put the `database_id` it prints into `wrangler.jsonc`.
2. `npx wrangler kv namespace create OAUTH_KV` and put the `id` into `wrangler.jsonc`.
3. `pnpm db:migrate:remote`.
4. `npx wrangler deploy` once to learn the URL (`https://learn-mcp.<your-subdomain>.workers.dev`); set
   `PUBLIC_URL` to it and `GRAPH_BASE_URL` to `https://bsamanvith.github.io/learn/graph`.
5. GitHub OAuth app (github.com → Settings → Developer settings → OAuth Apps → New): homepage = the
   Worker URL, callback = `<Worker URL>/callback`. Put its Client ID in `GITHUB_CLIENT_ID` and run
   `npx wrangler secret put GITHUB_CLIENT_SECRET`.
6. A fine-grained GitHub token for `bsamanvith/learn` with Issues, Contents and Pull requests (read and
   write): `npx wrangler secret put GITHUB_REPO_TOKEN`. Without it, feedback is queued and maintainer
   tools say so.
7. `npx wrangler deploy` again.

## The site's sign-in

The site signs in as an OAuth client described by a Client ID Metadata Document, so nothing needs
registering. It needs this file at `site/public/oauth/client.json` (served at
`https://bsamanvith.github.io/learn/oauth/client.json`):

```json
{
  "client_id": "https://bsamanvith.github.io/learn/oauth/client.json",
  "client_name": "learn (website)",
  "client_uri": "https://bsamanvith.github.io/learn/",
  "redirect_uris": ["https://bsamanvith.github.io/learn/me/signed-in/"],
  "grant_types": ["authorization_code", "refresh_token"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}
```

The page at `/me/signed-in/` exchanges the code (PKCE) at `<Worker URL>/token` with
`resource=<Worker URL>/mcp`, keeps the token in the browser, and calls `/mcp/api/*`.

## Layout

```
src/index.ts            Worker entry: OAuth provider in front
src/auth/handler.ts     home page, consent page, GitHub round trip, not-invited page
src/mcp.ts              builds the MCP server per request (stateless), resources, prompts
src/tools/*.ts          the tools, one file per group
src/store/              D1 access: users + invites, and the per-learner UserStore
src/graph/              reads the published graph; planner adapter over @learn/graph; lesson search
src/api/routes.ts       JSON API for the site
migrations/             D1 schema
fixtures/graph.ts       small graph for dev and tests
test/                   planner, isolation, every tool, profile and projects, sign-in round trip, search
```
