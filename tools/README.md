# Tools

Shared tooling for writing, visualising and publishing.

## The curriculum tools (TypeScript)

Run from the repo root after one `pnpm install`. They read `curriculum/` (see
[curriculum/README.md](../curriculum/README.md)); the rules and the graph maths live in
[`packages/graph/`](../packages/graph/), shared with the site and the MCP server.

| Command | File | What it does |
|---|---|---|
| `pnpm validate` | `validate.ts` | Checks ids, edges, cycles and completeness; exits 1 on an error |
| `pnpm graph` | `build-graph.ts` | Writes `site/public/graph/index.json` and one JSON file per chapter, paper and exam |
| `pnpm new chapter <id>` | `new.ts` | Scaffolds a chapter folder with a `chapter.yaml` template |
| `pnpm tasks` | `tasks-index.ts` | Regenerates `tasks/INDEX.md` from the workstream files (`--check` only validates them; CI runs that). See [tasks/README.md](../tasks/README.md) |
| `pnpm test` | `test/` | Tests for the tools and for `packages/graph` |

`tsx` runs the `.ts` files directly, so there is no compile step.

## What's decided

| Need | Choice | Why |
|---|---|---|
| Content format | Markdown (+ `.mdx` only for embedded widgets), KaTeX-compatible LaTeX | Readable on GitHub as-is; every site generator below can consume it |
| Static figures | Python + matplotlib (in `tools/figures/`), output SVG | Reproducible: figures are generated from code, never hand-edited |
| Simulations | Python + numpy, scripts next to the chapter (`sims/`) | Short, runnable checks of every result |
| Interactive widgets | Self-contained HTML + JS files (`tools/widgets/`) | Open in any browser, embed in any site generator later, no build step |
| Python env | `uv venv .venv` + `uv pip install -r tools/requirements.txt` | Fast; `.venv/` is gitignored |

### Widget pattern

Every widget follows [`widgets/_template.html`](widgets/_template.html):
controls (sliders, buttons) → a pure `draw(state)` function → SVG/canvas output, plus a
"simulate" button where randomness is involved. Shared helpers (RNG with seed,
histogram, axis drawing, palette) live in [`widgets/lib.js`](widgets/lib.js).

## Publishing: the site

Decided: **Astro**, in [`site/`](../site/). The chapter Markdown stays where it is and is never
edited for the site. [`site/src/plugins/remark-learn.mjs`](../site/src/plugins/remark-learn.mjs)
turns the repo's conventions into page structure:

- a `> 🎛 **Play:** [..](/curriculum/chapters/<id>/scenes/x.html)` blockquote becomes an embedded, theme-synced widget;
- `## 1. Hook: …` style headings become styled anatomy sections with an eyebrow label;
- exercise `###` headings (in a chapter's `problems/exercises.md`) become problem cards linked to their `<details>` solutions;
- links from the site root get the site's `/learn` prefix.

Themes (light, beige "paper", dark) live in one file, [`widgets/tokens.css`](widgets/tokens.css),
shared by the site and every widget. Widgets read `?theme=` and `?embed=1`, and `lib.js`
redraws them when the site switches theme. The **Animations** page (`/animations/`) shows every
widget listed in a chapter's `scenes/index.yaml`, grouped by subject, for review: verdict, notes,
and "copy review as Markdown".

The site reads everything from `curriculum/` (see [curriculum/README.md](../curriculum/README.md)).
A chapter's page is `/<chapter id>/`, a shelf's is `/<area id>/`, a problem book's is
`/problems/<book>/`, and a chapter's simulation script is `/<chapter id>/sims/<name>/`.

## For polished animations

[Manim](https://www.manim.community/) (3Blue1Brown-style video) for the few concepts
where a narrated animation beats a slider. Optional, added only when needed.

## Getting started

```bash
uv venv .venv
uv pip install --python .venv/bin/python -r tools/requirements.txt   # for sims/
pnpm install                   # once, at the repo root
pnpm dev                       # the site: http://localhost:4321/learn/
```

Widgets also work on their own without the site:

```bash
python3 -m http.server 8000   # then open http://localhost:8000/tools/widgets/_template.html
```
