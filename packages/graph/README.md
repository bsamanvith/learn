# @learn/graph

The curriculum's schema, graph maths and study planner, in plain TypeScript with no DOM or Node
APIs, so the same code runs in the site, the build tools and the MCP server (a Cloudflare Worker).

```ts
import { planPath, frontier, resolveId, explainDependency, Chapter } from "@learn/graph";

const index = await (await fetch("https://bsamanvith.github.io/learn/graph/index.json")).json();
const plan = planPath(index, { targets: ["road-to-llms"], done: ["ml/classical/linear-regression"], strategy: "just-in-time" });
// plan.items: [{ id, title, minutes, area, status, depth, target, reason, neededBy }], plan.totalMinutes, plan.warnings
```

| Export | What it is |
|---|---|
| `Chapter`, `Course`, `Subjects`, `Checks`, `References`, `Paper`, `Exam` | Zod schemas for every file in `curriculum/` |
| `GraphIndex`, `ChapterDetail`, `Edge` | Types of `/graph/index.json` and `/graph/chapters/<id>.json` |
| `resolveId` | Any id (chapter, topic, course, area, or an old `was:` id) to what it names |
| `requiresClosure` | Everything some chapters need, with the depth each edge asks for |
| `planPath` | Targets to a flat, ordered syllabus (just-in-time or foundations-first) |
| `frontier` | Chapters whose prerequisites are all done |
| `explainDependency` | The chain of edges, with reasons, from one chapter to another |
| `transitiveReduction` | Requires edges minus the implied ones, for drawing |
| `findCycle`, `topoSort` | The building blocks |
| `buildIndex`, `validateCurriculum` | Curriculum in memory to the published index; the validator's rules |

Tests: `pnpm -C packages/graph test`.
