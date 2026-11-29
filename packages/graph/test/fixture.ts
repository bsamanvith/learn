// A tiny curriculum for tests: five chapters across two subjects.
//   math/la/vectors ─▶ math/la/svd ─▶ ml/llm/lora
//   math/calc/derivs ─▶ ml/nn/backprop ─▶ ml/llm/lora
//                          math/la/vectors ─▶ ml/nn/backprop
import type { Curriculum, ChapterSource, Chapter } from "../src/index.ts";

const ch = (id: string, extra: Partial<Chapter> = {}, files: Partial<ChapterSource> = {}): ChapterSource => ({
  record: {
    id, title: id.split("/").at(-1)!, idea: `The idea of ${id}.`, level: "core", depths: ["D1", "D2"], minutes: 60,
    status: "draft", topics: [{ anchor: "main", title: "Main", statement: "The main idea." }], ...extra,
  },
  dir: `curriculum/chapters/${id}`,
  scenes: [], problems: [], ...files,
});

export function fixture(): Curriculum {
  return {
    subjects: [
      { id: "math", title: "Mathematics", colour: "#2563eb", areas: [{ id: "la", title: "Linear algebra" }, { id: "calc", title: "Calculus" }] },
      { id: "ml", title: "Machine learning", colour: "#c2410c", areas: [{ id: "nn", title: "Neural nets" }, { id: "llm", title: "LLMs" }] },
    ],
    references: { strang: { kind: "book", title: "Introduction to Linear Algebra" } },
    chapters: [
      ch("math/la/vectors", { minutes: 30 }),
      ch("math/la/svd", {
        topics: [{ anchor: "eckart-young", title: "Eckart–Young", statement: "Truncated SVD is the best low-rank fit." }],
        requires: [{ to: "math/la/vectors", why: "Singular vectors are vectors." }],
        references: [{ cite: "strang", why: "Pictures." }],
      }),
      ch("math/calc/derivs"),
      ch("ml/nn/backprop", {
        requires: [{ to: "math/calc/derivs", why: "Chain rule." }, { to: "math/la/vectors", why: "Gradients are vectors." }],
      }),
      ch("ml/llm/lora", {
        was: ["ml/llm/low-rank-adapters"],
        requires: [{ to: "math/la/svd#eckart-young", why: "LoRA is a low-rank update.", depth: "D2" }, { to: "ml/nn/backprop", why: "It is trained by backprop." }],
      }),
    ],
    courses: [{ id: "road", title: "Road", goal: "Reach LoRA.", milestones: ["ml/nn/backprop", "ml/llm/lora"], strategy: "just-in-time" }],
    papers: [],
    exams: [],
  };
}
