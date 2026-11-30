import { describe, expect, it } from 'vitest';
import { syncContent } from '../src/graph/sync';
import { clientFor, testEnv } from './helpers';

describe('content search index', () => {
  it('indexes chapters incrementally, cheaply, and serves full-text hits', async () => {
    const first = await syncContent(testEnv, 3);
    expect(first).toMatchObject({ indexed: 3, remaining: 4 });
    const second = await syncContent(testEnv, 40);
    expect(second).toMatchObject({ indexed: 4, remaining: 0 });
    // Same graph version: stops after one read.
    expect(await syncContent(testEnv)).toMatchObject({ skipped: true, indexed: 0 });

    const { call } = await clientFor(null, { public: true });
    const hits = (await call('search', { query: 'normal equations', kinds: ['topic'] })).data.results;
    expect(hits[0].id).toBe('ml/regression/linear#least-squares');
    const problems = (await call('search', { query: 'hard problem backpropagation', kinds: ['problem'] })).data.results;
    expect(problems.length).toBeGreaterThan(0);

    // A new graph version where hashes changed but the text did not: no FTS rewrite, no duplicates.
    const db = testEnv.DB;
    const before = (await db.prepare(`SELECT COUNT(*) AS n FROM content_fts`).first<{ n: number }>())!.n;
    await db.prepare(`UPDATE content_meta SET hash = 'old'`).run();
    await db.prepare(`DELETE FROM graph_sync`).run();
    expect(await syncContent(testEnv)).toMatchObject({ indexed: 0, unchanged: 7, remaining: 0 });
    // Text changed: the chapter's rows are replaced, not added to.
    await db.prepare(`UPDATE content_meta SET hash = 'old', content_hash = 'old' WHERE chapter = 'math/linalg/svd'`).run();
    await db.prepare(`DELETE FROM graph_sync`).run();
    expect(await syncContent(testEnv)).toMatchObject({ indexed: 1, unchanged: 0 });
    expect((await db.prepare(`SELECT COUNT(*) AS n FROM content_fts`).first<{ n: number }>())!.n).toBe(before);
    expect((await db.prepare(`SELECT COUNT(*) AS n FROM content_rows`).first<{ n: number }>())!.n).toBe(before);
    expect((await call('search', { query: 'low-rank approximation' })).data.results.some((r: { id: string }) => r.id === 'math/linalg/svd#eckart-young')).toBe(true);
  });
});
