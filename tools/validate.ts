// pnpm validate            check the whole curriculum; exits 1 if there are errors
// pnpm validate --json     the same, as JSON (for the MCP server's `validate` tool and for CI annotations)
// pnpm validate --quiet    errors only
import { validateCurriculum, type Issue } from "@learn/graph";
import { isMain, loadCurriculum } from "./lib/load.ts";
import { lintChapterHtml } from "./lib/html-math.ts";
import { lintPlaceholders } from "./lib/lint.ts";
import { loadBooks, validateBooks } from "./lib/books.ts";

export function runValidation(): { issues: Issue[]; chapters: number } {
  const { curriculum, issues } = loadCurriculum();
  const books = loadBooks(issues);
  const ids = new Set(curriculum.chapters.map((c) => c.record.id));
  return {
    issues: [...issues, ...validateCurriculum(curriculum), ...lintPlaceholders(curriculum), ...lintChapterHtml(), ...validateBooks(books, ids)],
    chapters: curriculum.chapters.length,
  };
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2);
  const { issues, chapters } = runValidation();
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");
  if (args.includes("--json")) {
    console.log(JSON.stringify({ ok: errors.length === 0, chapters, errors, warnings }, null, 2));
  } else {
    const shown = args.includes("--quiet") ? errors : issues;
    const byFile = new Map<string, Issue[]>();
    for (const i of shown) byFile.set(i.file, [...(byFile.get(i.file) ?? []), i]);
    for (const [file, list] of [...byFile].sort()) {
      console.log(`\n${file}`);
      for (const i of list) console.log(`  ${i.level === "error" ? "✗ error  " : "! warning"}  ${i.message}`);
      // GitHub Actions turns these lines into annotations on the pull request.
      if (process.env.GITHUB_ACTIONS) for (const i of list) console.log(`::${i.level} file=${file}::${i.message.replace(/\n/g, " ")}`);
    }
    console.log(`\n${chapters} chapters checked: ${errors.length} error(s), ${warnings.length} warning(s).`);
  }
  process.exit(errors.length ? 1 : 0);
}
