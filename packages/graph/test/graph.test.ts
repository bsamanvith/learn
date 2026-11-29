import { describe, expect, it } from "vitest";
import {
  buildIndex, validateCurriculum, planPath, resolveId, requiresClosure, frontier, explainDependency,
  transitiveReduction, findRequiresCycle, Chapter,
} from "../src/index.ts";
import { fixture } from "./fixture.ts";

const index = () => buildIndex(fixture(), "test");

describe("schema", () => {
  it("accepts a minimal chapter and rejects bad ids", () => {
    const ok = { id: "math/la/svd", title: "SVD", idea: "x", level: "core", depths: ["D2"], minutes: 60, status: "planned", topics: [{ anchor: "a", title: "A", statement: "s" }] };
    expect(Chapter.safeParse(ok).success).toBe(true);
    expect(Chapter.safeParse({ ...ok, id: "math/svd" }).success).toBe(false); // needs subject/area/slug
    expect(Chapter.safeParse({ ...ok, id: "Math/la/SVD" }).success).toBe(false);
    expect(Chapter.safeParse({ ...ok, colour: "red" }).success).toBe(false); // unknown keys are typos
    expect(Chapter.safeParse({ ...ok, fun_facts: [{ text: "A fact", source: "" }] }).success).toBe(false);
  });
});

describe("index", () => {
  it("publishes edges prerequisite -> dependent, with aliases", () => {
    const i = index();
    expect(i.edges).toContainEqual({ from: "math/la/svd#eckart-young", to: "ml/llm/lora", type: "requires", depth: "D2", why: "LoRA is a low-rank update." });
    expect(i.aliases).toEqual({ "ml/llm/low-rank-adapters": "ml/llm/lora" });
    expect(i.chapters.find((c) => c.id === "ml/llm/lora")!.area).toBe("ml/llm");
  });
  it("applies_in points outward", () => {
    const c = fixture();
    c.chapters[0].record.applies_in = [{ to: "ml/llm/lora", why: "Vectors everywhere." }];
    expect(buildIndex(c, "t").edges).toContainEqual({ from: "math/la/vectors", to: "ml/llm/lora", type: "applies", why: "Vectors everywhere." });
  });
});

describe("resolveId", () => {
  it("follows aliases, finds topics, courses and areas", () => {
    const i = index();
    expect(resolveId(i, "ml/llm/low-rank-adapters")).toMatchObject({ kind: "chapter", id: "ml/llm/lora" });
    expect(resolveId(i, "math/la/svd#eckart-young")).toMatchObject({ kind: "topic", anchor: "eckart-young" });
    expect(resolveId(i, "math/la/svd#nope")).toBeUndefined();
    expect(resolveId(i, "road")).toMatchObject({ kind: "course" });
    expect(resolveId(i, "math/la")).toMatchObject({ kind: "area" });
  });
});

describe("closure and frontier", () => {
  it("collects every prerequisite with the depth asked for", () => {
    const need = requiresClosure(index(), ["ml/llm/lora"]);
    expect([...need.keys()].sort()).toEqual(["math/calc/derivs", "math/la/svd", "math/la/vectors", "ml/llm/lora", "ml/nn/backprop"]);
    expect(need.get("math/la/svd")).toBe("D2");
  });
  it("frontier is what you can start now", () => {
    expect(frontier(index(), new Set()).map((c) => c.id).sort()).toEqual(["math/calc/derivs", "math/la/vectors"]);
    expect(frontier(index(), new Set(["math/la/vectors", "math/calc/derivs"])).map((c) => c.id).sort()).toEqual(["math/la/svd", "ml/nn/backprop"]);
  });
});

describe("planPath", () => {
  it("just-in-time puts each prerequisite right before its first use", () => {
    const p = planPath(index(), { targets: ["ml/llm/lora"], strategy: "just-in-time" });
    const ids = p.items.map((i) => i.id);
    expect(ids).toEqual(["math/la/vectors", "math/la/svd", "math/calc/derivs", "ml/nn/backprop", "ml/llm/lora"]);
    expect(p.totalMinutes).toBe(60 + 30 + 60 + 60 + 60);
    expect(p.items.find((i) => i.id === "math/la/svd")!.neededBy).toEqual(["ml/llm/lora"]);
  });
  it("foundations-first does all the foundations, then the models", () => {
    const ids = planPath(index(), { targets: ["ml/llm/lora"], strategy: "foundations-first" }).items.map((i) => i.id);
    expect(ids.indexOf("math/la/svd")).toBeLessThan(ids.indexOf("ml/nn/backprop") + 1);
    expect(ids.slice(0, 2).sort()).toEqual(["math/calc/derivs", "math/la/vectors"]);
    expect(ids.at(-1)).toBe("ml/llm/lora");
  });
  it("never puts a chapter before its prerequisites", () => {
    const i = index();
    for (const strategy of ["just-in-time", "foundations-first"] as const) {
      const ids = planPath(i, { targets: ["road"], strategy }).items.map((x) => x.id);
      for (const e of i.edges.filter((e) => e.type === "requires")) {
        expect(ids.indexOf(e.from.split("#")[0])).toBeLessThan(ids.indexOf(e.to));
      }
    }
  });
  it("skips what's done and doesn't expand through it", () => {
    const ids = planPath(index(), { targets: ["ml/llm/lora"], done: ["ml/nn/backprop"] }).items.map((i) => i.id);
    expect(ids).toEqual(["math/la/vectors", "math/la/svd", "ml/llm/lora"]);
  });
  it("keeps chapters below the minimum status out, with a warning", () => {
    const p = planPath(index(), { targets: ["ml/llm/lora"], minStatus: "written" });
    expect(p.items).toEqual([]);
    expect(p.warnings.length).toBe(5);
  });
  it("warns about unknown targets", () => {
    expect(planPath(index(), { targets: ["nope/nope/nope"] }).warnings[0]).toMatch(/Unknown target/);
  });
});

describe("explain and reduce", () => {
  it("explains the chain between two chapters", () => {
    const chain = explainDependency(index(), "math/la/vectors", "ml/llm/lora");
    expect(chain.length).toBe(2);
    expect(chain.at(-1)!.to).toBe("ml/llm/lora");
  });
  it("transitive reduction drops implied requires edges", () => {
    const c = fixture();
    c.chapters[4].record.requires!.push({ to: "math/la/vectors", why: "Implied." });
    const i = buildIndex(c, "t");
    const reduced = transitiveReduction(i);
    expect(reduced.some((e) => e.from === "math/la/vectors" && e.to === "ml/llm/lora")).toBe(false);
    expect(reduced.length).toBe(i.edges.length - 1);
  });
});

describe("validateCurriculum", () => {
  const errors = (c = fixture()) => validateCurriculum(c).filter((i) => i.level === "error").map((i) => i.message);
  it("passes the fixture", () => expect(errors()).toEqual([]));
  it("catches dangling ids and anchors", () => {
    const c = fixture();
    c.chapters[3].record.requires!.push({ to: "math/la/svd#nope", why: "x" }, { to: "math/la/missing", why: "x" });
    expect(errors(c).join("\n")).toMatch(/no topic "nope"[\s\S]*not a chapter/);
  });
  it("catches a cycle", () => {
    const c = fixture();
    c.chapters[0].record.requires = [{ to: "ml/llm/lora", why: "Backwards." }];
    expect(errors(c).join("\n")).toMatch(/cycle/);
    expect(findRequiresCycle(buildIndex(c, "t"))).toBeDefined();
  });
  it("catches unknown areas, references and courses", () => {
    const c = fixture();
    c.chapters.push({ ...c.chapters[0], record: { ...c.chapters[0].record, id: "physics/mech/newton", references: [{ cite: "nope", why: "x" }], courses: ["nope"] }, dir: "curriculum/chapters/physics/mech/newton" });
    const e = errors(c).join("\n");
    expect(e).toMatch(/Area "physics\/mech"/);
    expect(e).toMatch(/Reference "nope"/);
    expect(e).toMatch(/courses: "nope"/);
  });
  it("requires every part once a chapter is written", () => {
    const c = fixture();
    c.chapters[0].record.status = "written";
    expect(errors(c).join("\n")).toMatch(/missing: tour.html, text.html or text.md, a scene .*, 5 checks/);
    c.chapters[0] = { ...c.chapters[0], tour: "<section id=\"main\"></section>", text: "<p data-scene=\"x\">x</p>", textKind: "html",
      checks: Array.from({ length: 5 }, (_, k) => ({ topic: "main", q: `Q${k}`, a: "A" })) };
    expect(errors(c)).toEqual([]);
  });
  it("audits margin references against edges", () => {
    const c = fixture();
    const lora = c.chapters[4];
    lora.text = `<p>See <Ref to="math/la/svd#eckart-young">Eckart–Young</Ref> and <Ref to="math/calc/derivs">derivatives</Ref>.</p>`;
    const msgs = validateCurriculum(c).map((i) => `${i.level}: ${i.message}`).join("\n");
    expect(msgs).toMatch(/warning: <Ref to="math\/calc\/derivs"> has no matching edge/);
    expect(msgs).toMatch(/warning: requires ml\/nn\/backprop is never referenced/);
    lora.text += `<a href="/ml/nn/backprop/#chain">backprop</a>`;
    expect(validateCurriculum(c).map((i) => i.message).join("\n")).not.toMatch(/backprop is never referenced/);
    lora.record.status = "written";
    expect(errors(c).join("\n")).toMatch(/has no matching edge/);
  });
  it("checks exam blueprints against the question bank", () => {
    const c = fixture();
    c.exams.push({ id: "x", title: "X", scope: "road", minutes: 30,
      blueprint: [{ topic: "math/la/svd#eckart-young", difficulty: "hard", count: 2 }],
      questions: [{ id: "q1", topic: "math/la/svd#eckart-young", difficulty: "hard", prompt: "Prove it.", points: 5, rubric: "Uses the SVD." }] });
    expect(errors(c).join("\n")).toMatch(/asks for 2 hard question\(s\).*has 1/);
  });
});
