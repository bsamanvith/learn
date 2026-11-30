import { describe, expect, it } from 'vitest';
import { searchText } from '../src/graph/search';
import { graphSource } from '../src/graph/source';
import { clientFor, testEnv } from './helpers';

describe('lesson search (prebuilt index, no database)', () => {
  it('finds topics, chapters and problems by their text', async () => {
    const { call } = await clientFor(null, { public: true });
    const hits = (await call('search', { query: 'normal equations', kinds: ['topic'] })).data.results;
    expect(hits[0].id).toBe('ml/regression/linear#least-squares');
    const problems = (await call('search', { query: 'hard problem backpropagation', kinds: ['problem'] })).data.results;
    expect(problems.length).toBeGreaterThan(0);
    const s = await call('search', { query: 'low-rank approximation' });
    expect(s.data.results.some((r: { id: string }) => r.id === 'math/linalg/svd#eckart-young')).toBe(true);
  });

  it('matches the last word as a prefix and ignores empty queries', async () => {
    const graph = graphSource(testEnv);
    expect((await searchText(graph, 'singular val'))[0].chapter).toBe('math/linalg/svd');
    expect(await searchText(graph, '  ')).toEqual([]);
    expect(await searchText(graph, 'zzzz qqqq')).toEqual([]);
  });

  it('has no search tables left in the database', async () => {
    const { results } = await testEnv.DB.prepare(`SELECT name FROM sqlite_master WHERE name IN ('content_fts','content_rows','content_meta','graph_sync')`).all();
    expect(results).toEqual([]);
  });
});
