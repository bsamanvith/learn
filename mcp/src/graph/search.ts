// Full-text search over lesson text, with no database. The site build writes a ready-made BM25 index
// (graph/search/meta.json plus word shards graph/search/t/<xx>.json, see packages/graph/src/search.ts).
// A query fetches meta once per isolate and only the shards for its words, then adds up stored scores.
import { buildSearchIndex, type SearchDoc, type SearchMeta, type SearchShard, searchTokens, shardKey } from '@learn/graph';
import type { GraphSource } from './source';
import type { ChapterRecord } from './types';

export interface TextHit {
  id: string;
  kind: string;
  chapter: string;
  title: string;
  score: number;
}

/** BM25 hits for a query. The last word also matches as a prefix ("eigen" finds "eigenvalue"). */
export async function searchText(graph: GraphSource, query: string, limit = 30): Promise<TextHit[]> {
  const words = [...new Set(searchTokens(query))].slice(0, 8);
  if (!words.length) return [];
  const meta = await graph.searchMeta();
  if (!meta) return [];
  const have = new Set(meta.shards);
  const shards = new Map<string, SearchShard>();
  for (const key of new Set(words.map(shardKey))) {
    if (!have.has(key)) continue;
    const s = await graph.searchShard(key).catch(() => null);
    if (s) shards.set(key, s);
  }
  const scores = new Map<number, number>();
  words.forEach((w, i) => {
    const shard = shards.get(shardKey(w));
    if (!shard) return;
    const exact = shard[w];
    const terms: [string, number][] = exact ? [[w, 1]] : [];
    if (i === words.length - 1 && w.length >= 3) {
      for (const t of Object.keys(shard)) if (t !== w && t.startsWith(w)) terms.push([t, 0.7]);
    }
    for (const [t, weight] of terms.slice(0, 40)) for (const [doc, s] of shard[t]) scores.set(doc, (scores.get(doc) ?? 0) + s * weight);
  });
  return [...scores]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .filter(([doc]) => meta.docs[doc])
    .map(([doc, score]) => {
      const [id, kind, chapter, title] = meta.docs[doc];
      return { id, kind, chapter, title, score };
    });
}

/** Same documents the site build writes, from a chapter record (used to index the fixture graph). */
export function docsFromChapter(c: ChapterRecord): SearchDoc[] {
  const x = c.extract ?? {};
  const docs: SearchDoc[] = [[c.id, 'chapter', c.id, c.title, [c.idea, x.intro ?? ''].join('\n')]];
  for (const t of c.topics) docs.push([`${c.id}#${t.anchor}`, 'topic', c.id, t.title, [t.statement, x[t.anchor] ?? ''].join('\n')]);
  for (const p of c.problems) docs.push([p.id, 'problem', c.id, `${c.title}: ${p.level} problem`, p.prompt]);
  return docs;
}

export { buildSearchIndex, type SearchMeta, type SearchShard };
