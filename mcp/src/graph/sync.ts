// Keeps content_fts (full-text search over chapter extracts, topics and problems) in step with the
// published graph. Incremental: each run re-indexes at most BATCH chapters whose hash changed, so a
// run stays under the free tier's 50 outbound fetches. The cron runs every 10 minutes.
import type { Env } from '../env';
import { now } from '../util';
import { graphSource } from './source';
import type { IndexChapter } from './types';

const BATCH = 40;

async function hashOf(c: IndexChapter): Promise<string> {
  const given = (c as Record<string, unknown>).hash;
  if (typeof given === 'string' && given) return given;
  const bytes = new TextEncoder().encode(JSON.stringify(c));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function syncContent(env: Env, batch = BATCH): Promise<{ version: string; indexed: number; removed: number; remaining: number }> {
  const graph = graphSource(env);
  const index = await graph.index();
  const db = env.DB;
  const { results: meta } = await db.prepare(`SELECT chapter, hash FROM content_meta`).all<{ chapter: string; hash: string }>();
  const have = new Map(meta.map((m) => [m.chapter, m.hash]));
  const live = new Set(index.chapters.map((c) => c.id));

  // Chapters that disappeared from the graph.
  const gone = [...have.keys()].filter((id) => !live.has(id));
  if (gone.length) {
    await db.batch(gone.flatMap((id) => [db.prepare(`DELETE FROM content_fts WHERE chapter = ?`).bind(id), db.prepare(`DELETE FROM content_meta WHERE chapter = ?`).bind(id)]));
  }

  const stale: { c: IndexChapter; hash: string }[] = [];
  for (const c of index.chapters) {
    const hash = await hashOf(c);
    if (have.get(c.id) !== hash) stale.push({ c, hash });
  }
  const todo = stale.slice(0, batch);
  for (const { c, hash } of todo) {
    const rec = await graph.chapter(c.id).catch(() => null);
    const rows: [string, string, string, string][] = []; // id, kind, title, body
    rows.push([c.id, 'chapter', c.title, [c.idea, rec?.extract?.intro ?? ''].join('\n')]);
    for (const t of rec?.topics ?? c.topics.map((t) => ({ ...t, statement: '' }))) {
      rows.push([`${c.id}#${t.anchor}`, 'topic', t.title, [t.statement, rec?.extract?.[t.anchor] ?? ''].join('\n')]);
    }
    for (const p of rec?.problems ?? []) rows.push([p.id, 'problem', `${c.title}: ${p.level} problem`, p.prompt]);
    const t = now();
    await db.batch([
      db.prepare(`DELETE FROM content_fts WHERE chapter = ?`).bind(c.id),
      ...rows.map(([id, kind, title, body]) => db.prepare(`INSERT INTO content_fts (id, kind, chapter, title, body) VALUES (?, ?, ?, ?, ?)`).bind(id, kind, c.id, title, body.slice(0, 20000))),
      db.prepare(`INSERT INTO content_meta (chapter, hash, synced_at) VALUES (?, ?, ?) ON CONFLICT (chapter) DO UPDATE SET hash = excluded.hash, synced_at = excluded.synced_at`).bind(c.id, hash, t),
    ]);
  }
  await db
    .prepare(`INSERT INTO graph_sync (key, value, updated_at) VALUES ('version', ?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
    .bind(index.version, now())
    .run();
  return { version: index.version, indexed: todo.length, removed: gone.length, remaining: stale.length - todo.length };
}
