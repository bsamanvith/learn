# learn

Personal learning repo for science: machine learning, probability, statistics, physics,
astronomy and more. It's written to be **fun to read, deep enough to trust, and impossible to
finish without doing something.**

Every topic puts intuition and rigour side by side, and comes with full derivations, exercises
with solutions, simulations that check the maths, and figures you can play with.

**Website:** https://bsamanvith.github.io/learn/

**Status:** 62 chapters across mathematics, machine learning, reinforcement learning and the
frontier, all at draft; problem books for machine learning, mathematics, probability, physics and
astronomy; three courses. Every chapter says what it builds on, so the site can draw the map (the
Atlas) and plan a path to any goal.

## Layout

```
curriculum/            the library as data: chapters, courses, problem books (field guide: curriculum/README.md)
  chapters/<id>/       one chapter: chapter.yaml, tour.html, text.html or text.md, checks.yaml, scenes/, problems/
  problems/<book>/     problem books: book.yaml, sets/, entries/, sims/
  courses/             named paths: a goal and its milestones
  shared/              the scene engine, scene scripts, figures and images chapters share
  redirects.yaml       every old address and where it lives now
site/                  the website (Astro): library, chapter pages, Atlas, courses, planner, problem books
packages/graph/        @learn/graph: the schema, the validator rules, graph maths and the planner
tools/                 pnpm validate | graph | new; widget template, theme tokens, figure style
mcp/                   the learn MCP server (Cloudflare Worker), for Claude and the site's sign-in
principles/            how we teach: philosophy, page anatomy, exercises, visuals, style guide
animations/            videos made with code: Manim (maths) and Remotion (React). See animations/README.md
```

A chapter is one folder, and its address on the site is its id: `curriculum/chapters/math/linalg/svd/`
is `/math/linalg/svd/`. Its page has seven parts (Before you start, Tour, Text, Playground, Check
yourself, Practice, Further); a part the chapter doesn't have yet shows as greyed out. Hand-written
HTML is published as written. Write its links from the site root (`/ml/nn/mlp/`) and the site adds
the `/learn` prefix; write cross-references as `<Ref to="math/linalg/svd#eckart-young">…</Ref>`.

## Run it locally

```
pnpm install            # once, at the top of the repo: installs the site, the tools and the graph package
pnpm dev                # writes the graph, then serves http://localhost:4321/learn/
pnpm validate           # check the curriculum (ids, edges, cycles, completeness)
pnpm test               # unit tests
```

`pnpm build` validates, writes the graph and builds the static site into `site/dist/`, then
Pagefind indexes it for search. Search only works on a build (`pnpm dev` has none): to try it, run
`pnpm build` and then `pnpm -C site preview`.

The page anatomy, and three reference chapters that show it complete, are in
[principles/page-anatomy.md](principles/page-anatomy.md).
The curriculum's data format is described in [curriculum/README.md](curriculum/README.md).

## Generate and publish courses

The library also supports courses published at runtime. A topic can become a JSON draft with
lesson text, diagrams, animated steps and retrieval checks. The publisher writes versioned
lessons and media to S3 and exports the catalog from SQLite. New courses appear when readers
reload the site. The bundled **Reading the Moon** course demonstrates the format.
[Generation, local preview and S3 setup](tools/courses/README.md)

## Publishing

`.github/workflows/pages.yml` builds the site on every push to `main` and publishes it to
GitHub Pages. One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Every address the old site had still works: the build writes a small redirect page for each line
of `curriculum/redirects.yaml`.

## Start here

1. [principles/philosophy.md](principles/philosophy.md)
2. [curriculum/README.md](curriculum/README.md), the field guide to chapters and edges
3. [curriculum/plans/](curriculum/plans/), the syllabus plans for machine learning and probability
