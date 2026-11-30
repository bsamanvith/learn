// Lesson search, prebuilt at publish time. tools/build-graph.ts writes it to graph/search/; the MCP server
// reads only the shards a query needs and adds up the stored scores. Nothing is stored in a database.

/** One searchable thing: [id, kind, chapter, title, body]. */
export type SearchDoc = [string, "chapter" | "topic" | "problem", string, string, string];
/** graph/search/meta.json: the documents (without bodies) and the shard keys that exist. */
export interface SearchMeta { version: string; docs: [string, string, string, string][]; shards: string[] }
/** graph/search/t/<key>.json: word -> [[doc index, score], ...], best first. */
export type SearchShard = Record<string, [number, number][]>;

export const searchTokens = (text: string) => (text.toLowerCase().normalize("NFKD").match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length > 1);
/** Shard key for a word: its first two characters, kept to safe file-name characters. */
export const shardKey = (w: string) => w.slice(0, 2).replace(/[^a-z0-9]/g, "_");
const MAX_POSTINGS = 300;

/** BM25 (k1 1.2, b 0.75; title words count three times), precomputed per word and document. */
export function buildSearchIndex(docs: SearchDoc[], version: string): { meta: SearchMeta; shards: Map<string, SearchShard> } {
  const tf = new Map<string, Map<number, number>>();
  const lengths: number[] = [];
  docs.forEach(([, , , title, body], i) => {
    const t = searchTokens(title), b = searchTokens(body);
    for (const [words, weight] of [[t, 3], [b, 1]] as const) for (const w of words) {
      let p = tf.get(w); if (!p) tf.set(w, (p = new Map()));
      p.set(i, (p.get(i) ?? 0) + weight);
    }
    lengths.push(t.length * 3 + b.length);
  });
  const n = docs.length, avg = lengths.reduce((a, b) => a + b, 0) / Math.max(1, n);
  const shards = new Map<string, SearchShard>();
  for (const [w, p] of [...tf].sort(([a], [b]) => a.localeCompare(b))) {
    const idf = Math.log(1 + (n - p.size + 0.5) / (p.size + 0.5));
    const list = [...p]
      .map(([d, f]) => [d, Math.round(((idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * lengths[d]) / avg))) * 100) / 100] as [number, number])
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_POSTINGS);
    const key = shardKey(w);
    if (!shards.has(key)) shards.set(key, {});
    shards.get(key)![w] = list;
  }
  return { meta: { version, docs: docs.map(([id, kind, chapter, title]) => [id, kind, chapter, title]), shards: [...shards.keys()] }, shards };
}
