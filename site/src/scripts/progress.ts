// This browser's progress, in localStorage:
//   learn-progress  { read: { "<chapter id>": "started" | "read" }, last: { id, href, title, subject, section, at } }
//   learn-problems  { "<set key>#<n>": "solved" | "revisit" }
//   learn-cleared   { "<book>/<entry id>": "YYYY-MM-DD" }
// The old site keyed progress by its own ids ("machine-learning/01-linear-regression"); the first visit after
// the move renames them, using the map the page embeds from curriculum/redirects.yaml.
import { api, signedIn } from "./account.ts";

export type Progress = { read: Record<string, "started" | "read">; last?: { id: string; href: string; title: string; subject?: string; section?: string; at: number } };
const KEY = "learn-progress";

export function load(): Progress {
  let p: Progress = { read: {} };
  try { p = { read: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  return p;
}
export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
}

export function migrate(legacy: Record<string, string>) {
  const p = load();
  let changed = false;
  for (const [old, now] of Object.entries(legacy)) {
    if (!(old in p.read)) continue;
    const v = p.read[old];
    delete p.read[old];
    if (p.read[now] !== "read") p.read[now] = v;
    changed = true;
  }
  if (p.last && legacy[p.last.id]) { p.last = { ...p.last, id: legacy[p.last.id], href: `/learn/${legacy[p.last.id]}/` }; changed = true; }
  if (changed) save(p);
}

// Mark a chapter; signed in, the service hears too (it never downgrades).
export function mark(id: string, status: "started" | "read") {
  const p = load();
  if (p.read[id] === "read" && status === "started") return;
  if (p.read[id] === status) return;
  p.read[id] = status;
  save(p);
  if (signedIn()) api("/progress", { method: "PUT", body: { target: id, status: status === "read" ? "done" : "reading" } }).catch(() => {});
  document.dispatchEvent(new CustomEvent("learn:progress"));
}
export const statusOf = (id: string) => load().read[id];
