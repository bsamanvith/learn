// Keeps content_fts (full-text search over chapter extracts, topics and problems) in step with the
// published graph. The cron runs every 10 minutes and is built to cost almost nothing in D1:
//   - If the graph version is the one last fully synced, it stops after reading one row.
//   - Otherwise it compares per-chapter hashes and re-indexes at most BATCH changed chapters per run
//     (under the free tier's 50 outbound fetches).
//   - A chapter whose searchable text didn't change (only its edges did) gets its hash updated and
//     nothing else.
//   - Old rows are deleted by rowid through content_rows, never by scanning content_fts.
import type { Env } from '../env';
import { now } from '../util';
import { graphSource } from './source';
import type { IndexChapter } from './types';

const BATCH = 40;

async function sha(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashOf(c: IndexChapter): Promise<string> {
  const given = (c as Record<string, unknown>).hash;
  if (typeof given === 'string' && given) return given;
  return sha(JSON.stringify(c));
}

export interface SyncResult {
  version: string;
  skipped?: boolean;
  indexed: number;
  unchanged: number;
  removed: number;
  remaining: number;
}

export async function syncContent(env: Env, batch = BATCH): Promise<SyncResult> {
  const graph = graphSource(env);
  const index = await graph.index();
  const db = env.DB;

  const synced = await db.prepare(`SELECT value FROM graph_sync WHERE key = 'synced'`).first<{ value: string }>();
  if (synced?.value === index.version) return { version: index.version, skipped: true, indexed: 0, unchanged: 0, removed: 0, remaining: 0 };

  const { results: meta } = await db.prepare(`SELECT chapter, hash, content_hash FROM content_meta`).all<{ chapter: string; hash: string; content_hash: string | null }>();
  const have = new Map(meta.map((m) => [m.chapter, m]));
  const live = new Set(index.chapters.map((c) => c.id));

  const dropRows = (id: string) => [
    db.prepare(`DELETE FROM content_fts WHERE rowid IN (SELECT id FROM content_rows WHERE chapter = ?)`).bind(id),
    db.prepare(`DELETE FROM content_rows WHERE chapter = ?`).bind(id),
  ];

  const gone = [...have.keys()].filter((id) => !live.has(id));
  if (gone.length) await db.batch(gone.flatMap((id) => [...dropRows(id), db.prepare(`DELETE FROM content_meta WHERE chapter = ?`).bind(id)]));

  const stale: { c: IndexChapter; hash: string }[] = [];
  for (const c of index.chapters) {
    const hash = await hashOf(c);
    if (have.get(c.id)?.hash !== hash) stale.push({ c, hash });
  }
  const todo = stale.slice(0, batch);
  let indexed = 0;
  let unchanged = 0;
  for (const { c, hash } of todo) {
    const rec = await graph.chapter(c.id).catch(() => null);
    const rows: [string, string, string, string][] = []; // id, kind, title, body
    rows.push([c.id, 'chapter', c.title, [c.idea, rec?.extract?.intro ?? ''].join('\n')]);
    for (const t of rec?.topics ?? c.topics.map((t) => ({ ...t, statement: '' }))) {
      rows.push([`${c.id}#${t.anchor}`, 'topic', t.title, [t.statement, rec?.extract?.[t.anchor] ?? ''].join('\n')]);
    }
    for (const p of rec?.problems ?? []) rows.push([p.id, 'problem', `${c.title}: ${p.level} problem`, p.prompt]);
    const contentHash = await sha(JSON.stringify(rows));
    const t = now();
    const upsertMeta = db
      .prepare(`INSERT INTO content_meta (chapter, hash, content_hash, synced_at) VALUES (?, ?, ?, ?) ON CONFLICT (chapter) DO UPDATE SET hash = excluded.hash, content_hash = excluded.content_hash, synced_at = excluded.synced_at`)
      .bind(c.id, hash, contentHash, t);
    if (have.get(c.id)?.content_hash === contentHash) {
      await upsertMeta.run();
      unchanged++;
      continue;
    }
    await db.batch([
      ...dropRows(c.id),
      ...rows.flatMap(([id, kind, title, body]) => [
        db.prepare(`INSERT INTO content_rows (chapter) VALUES (?)`).bind(c.id),
        db.prepare(`INSERT INTO content_fts (rowid, id, kind, chapter, title, body) VALUES (last_insert_rowid(), ?, ?, ?, ?, ?)`).bind(id, kind, c.id, title, body.slice(0, 20000)),
      ]),
      upsertMeta,
    ]);
    indexed++;
  }
  const remaining = stale.length - todo.length;
  const set = (key: string) =>
    db.prepare(`INSERT INTO graph_sync (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).bind(key, index.version, now());
  await db.batch(remaining === 0 ? [set('version'), set('synced')] : [set('version')]);
  return { version: index.version, indexed, unchanged, removed: gone.length, remaining };
}
