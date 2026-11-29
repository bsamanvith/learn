// The scaffold writes a chapter that loads and validates; the graph build writes the published files.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, beforeAll } from "vitest";

const dir = mkdtempSync(path.join(tmpdir(), "learn-"));
process.env.LEARN_CURRICULUM = dir;

beforeAll(() => {
  cpSync(path.resolve(import.meta.dirname, "../../curriculum/subjects.yaml"), path.join(dir, "subjects.yaml"));
  writeFileSync(path.join(dir, "references.yaml"), "references: {}\n");
});

describe("pnpm new chapter", () => {
  it("scaffolds a chapter that passes validation with placeholder warnings", async () => {
    const { newChapter } = await import("../new.ts");
    const { runValidation } = await import("../validate.ts");
    newChapter("math/linalg/svd", { title: "The singular value decomposition" });
    newChapter("ml/llm/lora");
    const yaml = readFileSync(path.join(dir, "chapters/math/linalg/svd/chapter.yaml"), "utf8");
    expect(yaml).toMatch(/title: The singular value decomposition/);
    const { issues, chapters } = runValidation();
    expect(chapters).toBe(2);
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(issues.some((i) => /placeholder/.test(i.message))).toBe(true);
    expect(() => newChapter("math/linalg/svd")).toThrow(/already exists/);
    expect(() => newChapter("math/svd")).toThrow(/not a chapter id/);
  });

  it("reports shape errors with the file and field", async () => {
    const { runValidation } = await import("../validate.ts");
    const bad = path.join(dir, "chapters/math/linalg/broken");
    mkdirSync(bad, { recursive: true });
    writeFileSync(path.join(bad, "chapter.yaml"), "id: math/linalg/broken\ntitle: Broken\nlevel: core\n");
    const errs = runValidation().issues.filter((i) => i.level === "error");
    expect(errs.some((e) => e.file.endsWith("broken/chapter.yaml") && /^idea:/.test(e.message))).toBe(true);
  });
});

describe("pnpm graph", () => {
  it("writes the index and one file per chapter", async () => {
    const { rmSync } = await import("node:fs");
    rmSync(path.join(dir, "chapters/math/linalg/broken"), { recursive: true });
    const { writeGraph } = await import("../build-graph.ts");
    const out = path.join(dir, "out");
    writeGraph(out);
    const index = JSON.parse(readFileSync(path.join(out, "index.json"), "utf8"));
    expect(index.chapters.map((c: { id: string }) => c.id)).toEqual(["math/linalg/svd", "ml/llm/lora"]);
    expect(index.chapters[0].hash).toMatch(/^[0-9a-f]{12}$/);
    expect(existsSync(path.join(out, "chapters/math/linalg/svd.json"))).toBe(true);
    const detail = JSON.parse(readFileSync(path.join(out, "chapters/math/linalg/svd.json"), "utf8"));
    expect(detail.urls.page).toMatch(/\/math\/linalg\/svd\/$/);
    expect(detail.extract.intro).toMatch(/TODO/);
  });
});
