// Gentle checks that don't block a build: placeholder text left in by `pnpm new chapter`.
import type { Curriculum, Issue } from "@learn/graph";

export function lintPlaceholders(c: Curriculum): Issue[] {
  const out: Issue[] = [];
  const scan = (file: string, v: unknown, where = ""): void => {
    if (typeof v === "string") { if (/^TODO\b/.test(v.trim())) out.push({ level: "warning", file, message: `${where || "value"} is still a placeholder ("${v.slice(0, 50)}").` }); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => scan(file, x, `${where}[${i}]`)); return; }
    if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) scan(file, x, where ? `${where}.${k}` : k);
  };
  for (const ch of c.chapters) scan(`${ch.dir}/chapter.yaml`, ch.record);
  return out;
}
