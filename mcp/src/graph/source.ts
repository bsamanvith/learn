// Reads the published graph (index.json, chapters/<id>.json, papers/<id>.json, exams/<id>.json)
// from the site, or from the bundled fixture graph when GRAPH_BASE_URL is empty (local dev, tests).
import { fixture } from '../../fixtures/graph';
import type { Env } from '../env';
import { buildSearchIndex, docsFromChapter, type SearchMeta, type SearchShard } from './search';
import { ChapterRecord, Exam, GraphIndex, Paper } from './types';

const TTL_MS = 5 * 60 * 1000;
type Entry<T> = { at: number; value: T };
const memo = new Map<string, Entry<unknown>>();

export interface GraphSource {
  index(): Promise<GraphIndex>;
  chapter(id: string): Promise<ChapterRecord | null>;
  paper(id: string): Promise<Paper | null>;
  exam(id: string): Promise<Exam | null>;
  /** The search documents and shard list (graph/search/meta.json). */
  searchMeta(): Promise<SearchMeta | null>;
  /** One word shard of the search index (graph/search/t/<key>.json). */
  searchShard(key: string): Promise<SearchShard | null>;
}

export function graphSource(env: Env): GraphSource {
  const base = (env.GRAPH_BASE_URL ?? '').replace(/\/$/, '');
  if (!base) return fixtureSource();
  const get = async <T>(path: string, parse: (x: unknown) => T): Promise<T | null> => {
    const key = `${base}/${path}`;
    const hit = memo.get(key) as Entry<T | null> | undefined;
    if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
    const res = await fetch(key, { cf: { cacheTtl: 300, cacheEverything: true } } as RequestInit);
    let value: T | null = null;
    if (res.ok) value = parse(await res.json());
    else if (res.status !== 404) throw new Error(`Could not load ${key}: HTTP ${res.status}`);
    memo.set(key, { at: Date.now(), value });
    return value;
  };
  return {
    async index() {
      const idx = await get('index.json', (x) => GraphIndex.parse(x));
      if (!idx) throw new Error(`No graph index at ${base}/index.json`);
      return idx;
    },
    chapter: (id) => get(`chapters/${safePath(id)}.json`, (x) => ChapterRecord.parse(x)),
    paper: (id) => get(`papers/${safePath(id)}.json`, (x) => Paper.parse(x)),
    exam: (id) => get(`exams/${safePath(id)}.json`, (x) => Exam.parse(x)),
    searchMeta: () => get('search/meta.json', (x) => x as SearchMeta),
    searchShard: (key) => (/^[a-z0-9_]{1,2}$/.test(key) ? get(`search/t/${key}.json`, (x) => x as SearchShard) : Promise.resolve(null)),
  };
}

function safePath(id: string) {
  if (!/^[a-z0-9][a-z0-9\-/.]*$/.test(id) || id.includes('..')) throw new Error(`Bad id: ${id}`);
  return id;
}

let parsedFixture: { index: GraphIndex } | null = null;
function fixtureSource(): GraphSource {
  parsedFixture ??= { index: GraphIndex.parse(fixture.index) };
  return {
    index: async () => parsedFixture!.index,
    chapter: async (id) => (fixture.chapters[id] ? ChapterRecord.parse(fixture.chapters[id]) : null),
    paper: async (id) => (fixture.papers[id] ? Paper.parse(fixture.papers[id]) : null),
    exam: async (id) => (fixture.exams[id] ? Exam.parse(fixture.exams[id]) : null),
    searchMeta: async () => fixtureSearch().meta,
    searchShard: async (key) => fixtureSearch().shards.get(key) ?? null,
  };
}

let fixtureIndex: ReturnType<typeof buildSearchIndex> | null = null;
function fixtureSearch() {
  const index = parsedFixture!.index;
  fixtureIndex ??= buildSearchIndex(
    index.chapters.flatMap((c) => (fixture.chapters[c.id] ? docsFromChapter(ChapterRecord.parse(fixture.chapters[c.id])) : [])),
    index.version,
  );
  return fixtureIndex;
}
