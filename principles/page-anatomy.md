# Page anatomy

Every chapter is one page with seven parts, shown as tabs. Each part has one job. A chapter can
go live with only some parts written. The tabs it doesn't have yet are greyed out. But a chapter
is `written` only when it has a tour, a text, a playground and at least five checks
(`pnpm validate` enforces this).

The three **reference chapters** show the full anatomy, and new chapters should match them:

- [`math/linalg/least-squares-projection`](../curriculum/chapters/math/linalg/least-squares-projection/): a deck tour and a proof-heavy Markdown text.
- [`math/calculus/gradients`](../curriculum/chapters/math/calculus/gradients/): the same shape, from D1 up to D3.
- [`math/probability/axioms`](../curriculum/chapters/math/probability/axioms/): a text-first chapter given a tour with its own scene.

## The seven parts

| Tab | Job | Source file | Depth |
|---|---|---|---|
| **Before you start** | What you'll learn (the topics) and what you need first (the `requires` edges, each with its *why*) | `chapter.yaml` | — |
| **Tour** | The idea in pictures, one slide at a time, with live figures you can drag | `tour.html` | D1 |
| **Text** | The full working: definitions, theorems with proofs, worked examples, pitfalls | `text.md` or `text.html` | D2, D3 |
| **Playground** | Things to play with: standalone widgets, the live figures, and Python you can run | `scenes/*.html`, `sims/*.py`, `code/*.py` | — |
| **Check yourself** | Short retrieval questions per topic, answered from memory | `checks.yaml` | — |
| **Practice** | Tiered exercises with full solutions, plus problem-book sets that use the chapter | `problems/exercises.md` | — |
| **Further** | Where this leads, references with *why* to read them, videos, and history | `chapter.yaml` | — |

The side column carries the mini-map (where the chapter sits in the graph), "Did you know" fun facts,
the text's table of contents and your notebook.

## Topics

A chapter has 3–7 **topics**. Each one is a single idea, stated as one complete sentence that is
true and checkable: "The residual is perpendicular to every column, which is the normal equations",
not "The normal equations". A topic's anchor is its id across the whole system: `<chapter>#<anchor>`.
Edges, checks, videos, the planner and Claude all point at topics.

A topic anchor should match a tour slide's `id` or a text section's heading slug, so a link to
`#<anchor>` opens the right place. **Never use the same id in both the tour and the text.** They're on
one page, so the id would appear twice. A Markdown heading's slug is its title in kebab case, so if a
text section already owns an anchor, give the tour slide a different id (the axioms chapter does this).

## The tour (`tour.html`)

A deck: `<header class="lesson-head">` (eyebrow, title, a lede that says what you'll be able to do,
and a meta line), then `<article class="lesson deck">` with one `<section id="…" class="slide">` per step.

- Open with a question or a puzzle, not a definition.
- `<p class="say">` is narration. `<p class="q">` asks something to think about before the reveal.
- `data-step` reveals an element on the next press, so a slide can ask, then answer.
- `<div class="result">` with a `<div class="label">` boxes the result to remember.
- Live figures are `<figure class="plate" data-scene="name">` with the canvas, sliders and readout.
  Any scene registered in `curriculum/shared/scenes/<family>/*.js` works; the site loads its file.
  Use a scene at most once per chapter page.
- End with a "Check yourself" slide of two to four `<details>` questions and a "Next" line.
- Seven to ten slides. One idea per slide.

## The text (`text.md` or `text.html`)

The text proves what the tour shows. In Markdown, numbered `##` headings get a styled section, and
the kind comes from the heading's first word:

```
1. Hook            a puzzle, paradox, bet, or real-world question
2. Intuition       the picture that makes the answer feel inevitable, and its limits
3. Definition      the precise statement, with notation introduced once
4. Worked examples every step shown; reuse the tour's numbers so the reader can check
5. Faded example   same shape, key steps left blank, answers in a <details>
6. Quick checks    3–4 tiny retrieval questions, answers hidden
7. Theory          theorems with proofs, in an order where each uses only earlier ones;
                   a "Going deeper" subsection for D3 material
8. Pitfalls        the tempting wrong answer, and why it's wrong
9. Simulation      what sims/<name>.py checks, linked
12. Connections    ← prerequisites it used, → where it's used next, as <Ref> or links
    Further reading the two to four best sources, each with what to read it for
```

Rules that apply everywhere:

- **Never water down the math.** State hypotheses, prove what you claim, and say when a proof is a sketch.
- Every number in a worked example is checked by the chapter's simulation.
- Link to other chapters with `<Ref to="subject/area/slug#topic">words</Ref>` (in Markdown too).
  Every `requires` and `applies_in` edge must be referenced somewhere in the tour or text, and every
  `<Ref>` must match a declared edge. Plain links (`<a href="/math/…/">`) are for chapters that
  aren't edges.
- Links are written from the site root (`/math/linalg/svd/`); the site adds the base path.

## The playground

- `scenes/*.html`: standalone widgets, listed in `scenes/index.yaml` with a title, the idea in one
  line, and a curation status. They're embedded in the Playground tab and the site-wide Playground.
- `sims/*.py`: a script per chapter that recomputes every claim in the text with NumPy and prints
  the comparison. Start it with a docstring and a `Run:` line.
- The tour's and text's live figures are counted here too.

## Checks (`checks.yaml`)

At least five, and aim for two per topic. Each is `{topic, q, a}`. A check is a retrieval question
answerable in under a minute from memory: state, define, prove-in-one-line, or compute something
small. Not a puzzle (that's Practice) and not a reading-comprehension question.

## Practice (`problems/exercises.md`)

```
### C05.3 🟢 Title          (or 1.2.3 for the probability book)
Statement.
...
## Solutions
<details><summary>C05.3</summary>
Full solution, explaining the reasoning.
</details>
```

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback to an earlier chapter · 💻 code.
Aim for 12–15 problems, with at least two proofs and one code problem. Hard problems and multi-chapter
assignments live in the problem books (`curriculum/problems/`), which the Practice tab lists
automatically. See [exercises.md](exercises.md) and [problem-books.md](problem-books.md).

## Further (`chapter.yaml`)

- `references`: each cites a key in `curriculum/references.yaml`, with `where` (chapter or section)
  and `why` (what to read it for). Mix levels: one D1, one D2, one D3 source.
- `videos`: YouTube links with a `topic` and optional `start`/`end`. They load only when pressed.
  Check that the URL is the video you mean before adding it.
- `fun_facts`: one or two, each with a `source` URL. History and surprising consequences work best.

## Status

| Status | Means |
|---|---|
| `planned` | In the map, nothing written |
| `stub` | Topics and edges only |
| `draft` | Some parts written |
| `written` | Tour, text, playground and five checks; edges all referenced |
| `reviewed` | A second reader checked it |

## UI/UX checklist (every page you add or change)

A page isn't done until you've looked at it. Content threads check their own pages before opening a PR;
CI runs the automatic part on every pull request.

**Run the visual check.** `pnpm build && node site/visual/check.mjs --shots site/visual/shots` opens the
pages in [`site/visual/pages.json`](../site/visual/pages.json) on desktop (1440 px) and phone (390 px),
in light and dark, saves a screenshot of each, and fails on:

- sideways scroll (something wider than the screen),
- text overlapping other text,
- text cut off by its box without an ellipsis,
- text smaller than about 10 px on screen,
- a JavaScript error while the page loads.

Add `--only <path>` to check one page. If your change adds a new kind of page, add one example of it to
`pages.json`. If something is meant to overlap (a label on a figure), mark its container
`data-visual-ignore`, and say why in a comment.

A page can also script clicks: `"steps": [{ "click": "<selector>" }, { "visible": "<selector>" }]` fails the
check if, after the clicks, the second selector isn't visible. Use it for controls that have broken before,
such as a tour deck's Next button (it once hid the whole tour; see `chapter-tour-next`).
`{ "clear": "<selector>" }` checks that, after the page jumps to an anchor, the target sits below every sticky bar
(see `chapter-anchor`). Every page is also checked for a site header that wraps on desktop, and for sticky bars
that start underneath it: sticky offsets use `--head-h`, which the layout keeps equal to the header's real height.

**Then look at the screenshots yourself**, phone and dark mode included. The script catches breakage,
not ugliness. Check that:

1. **The purpose is clear in five seconds.** The title says what the page is, and the first screen
   shows the one thing a reader came for.
2. **Everything is readable at 100 %.** No text under 12 px except labels, no text you have to zoom
   to read, and no long lines (keep prose under about 75 characters).
3. **Nothing is cut off or hidden.** No content off the right edge, nothing clipped by a card, no
   empty tab or blank figure. On a phone every control is reachable and at least 40 px tall.
4. **Hierarchy is obvious.** One h1. Headings, cards and spacing group related things, with more space
   between groups than within them.
5. **Dark mode works.** Every colour comes from the tokens (`--fg`, `--bg`, `--muted`, `--accent`,
   `--rule`, `--panel`, `--card`) or `color-mix` on them, never a hard-coded hex. Lines, borders and
   tracks stay visible on the dark background.
6. **Status is never colour alone.** Read, started, outline only and ready each have a shape, label or
   icon as well as a colour.
7. **Graphs and maps stay legible.** Don't draw every edge at once. Show the structure (counts,
   groups, steps) first, and draw individual links on hover or focus. A label is never smaller than
   the text around it, and it never sits on top of another label.
8. **"What next" is one glance away** on any page about progress: the next chapter or step is named and
   linked, not left for the reader to work out.
9. **Empty and first-visit states read well.** A page with no progress, no notes or no results still
   says something useful.

**Get a second pair of eyes for big visual changes.** For a new page type or a redesign, have a fresh
reviewer (a subagent given only the screenshots and what the page is for) score legibility,
hierarchy, "what next", polish and phone use from 1 to 10, list problems with fixes, and pass the page
only when every score is at least 8 and nothing looks broken. Fix, re-shoot and re-judge until it passes.
