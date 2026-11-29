# curriculum/

The whole library as data: one folder per chapter, plus a few registries. The site, the graph
(`/graph/index.json`) and the MCP server all read from here, and nothing else describes a chapter.

```
curriculum/
  subjects.yaml              the shelves: subjects, their nested areas, colours
  references.yaml            every book, paper, course and video, described once, cited by key
  chapters/<id>/             one chapter; the folder path is its id, e.g. chapters/math/linalg/svd/
    chapter.yaml             the record (below)
    tour.html                the slide tour (D1)
    text.html | text.md      the full text (D2, D3)
    scenes/                  playgrounds: scene scripts and standalone widgets
    checks.yaml              retrieval questions, per topic
    problems/                exercises for this chapter
  courses/<id>.yaml          a named path: goal + milestone chapters
  papers/<id>.yaml           a paper card for the frontier shelf
  exams/<id>.yaml            an exam: blueprint + question bank with rubrics
```

## Commands

Run these from the repo root (one `pnpm install` first).

| Command | What it does |
|---|---|
| `pnpm new chapter math/linalg/svd --title "The SVD"` | Creates the folder and a `chapter.yaml` template |
| `pnpm new course road-to-llms` | Creates a course file |
| `pnpm validate` | Checks every rule below; lists errors and warnings by file |
| `pnpm graph` | Writes `site/public/graph/` (the published graph) |
| `pnpm test` | Unit tests for the graph package and the tools |

`pnpm validate` runs on every pull request, and a pull request with an error can't deploy.

## Ids

- A **chapter id** is `subject/area[/subarea...]/slug`, lowercase kebab-case: `math/linalg/svd`.
- A **topic id** is a chapter id plus a topic anchor: `math/linalg/svd#eckart-young`.
- An **area id** is a path in `subjects.yaml`: `math/linalg`, `biology/physiology/cardiology`.
- To move or rename a chapter, change its folder and `id`, and list the old id under `was:`.
  Old links, notes and plans follow it.

## chapter.yaml

```yaml
id: ml/llm/lora
title: Low-rank adaptation
idea: Fine-tune a huge model by learning only a low-rank change to each weight matrix.
level: core              # core | deeper | frontier
depths: [D1, D2]         # D1 intuition (tour), D2 working math (text), D3 rigour
minutes: 150
status: draft            # planned | stub | draft | written | reviewed
topics:                  # 3-7; each one idea, stated in one sentence
  - anchor: low-rank-update
    title: The low-rank update
    statement: Replace a d×d weight update with BA, where B is d×r and A is r×d, and train only A and B.
also_in: [computing/systems]
requires:
  - to: math/linalg/svd#eckart-young
    why: LoRA's update is the best rank-r approximation the SVD describes.
    depth: D2
helps: []          # easier or richer after `to`
applies_in: []     # this chapter's idea is used in `to`
generalises: []    # this is a more general form of `to`
contrasts: []      # read with `to`; same question, different answer
history: []        # `to` came first and inspired this
references:
  - {cite: hu2021-lora, where: "§4", why: The paper, short and readable.}
videos:
  - {url: "https://www.youtube.com/watch?v=...", title: "...", start: "4:10", end: "7:30", topic: low-rank-update}
fun_facts:
  - {text: "...", source: "https://..."}
courses: [road-to-llms]
```

**Edge direction.** In every list, `to` names the other chapter or topic. For all lists except
`applies_in`, the other one comes first: it's the prerequisite, the help, the special case or the
earlier idea. For `applies_in` this chapter comes first. In the published graph every edge runs
`from` (earlier) `to` (later), whatever its type. Only `requires` decides study order.

**When does B require A?** Only if B's text uses a result or skill from A that B doesn't
re-derive. Otherwise it's `helps`.

## The rules `pnpm validate` enforces

1. Every file matches its shape (a misspelt key is an error, not silently ignored).
2. Every id an edge, course, paper or exam names exists, and every `#anchor` is a topic of that chapter.
3. `requires` edges have no cycle.
4. A chapter at `written` or `reviewed` has `tour.html`, a text, at least one scene (a file in
   `scenes/` or a `data-scene` figure) and at least five checks.
5. Every fun fact has a source; every reference cites a key in `references.yaml`.
6. Every `<Ref to="...">` in a tour or text matches a declared edge, and every `requires` or
   `applies_in` edge is used in the tour or text (a `<Ref>` or a plain link to that chapter's page).
   These are warnings below `written` and errors from `written` on.
7. Course milestones and a chapter's `courses:` exist; exam blueprints can be filled from the bank.

Placeholder text starting with `TODO` is listed as a warning.

## In tours and texts

Write cross-references as `<Ref to="physics/stochastic/langevin#einstein">Einstein's relation</Ref>`.
The page turns it into a link with a margin card (title, one-idea sentence, your status), and the
validator checks it against the edges.
This works in `text.md` as well as in HTML. Links are written from the site root (`/math/linalg/svd/`),
and the site adds its base path.

The full anatomy of a chapter (what each of the seven parts holds, and how to write it) is in
[principles/page-anatomy.md](../principles/page-anatomy.md). Three reference chapters show it complete:
`math/linalg/least-squares-projection`, `math/calculus/gradients` and `math/probability/axioms`.
