import { describe, expect, it } from 'vitest';
import { syncContent } from '../src/graph/sync';
import { clientFor, testEnv } from './helpers';

describe('content search index', () => {
  it('indexes chapters incrementally and serves full-text hits', async () => {
    const first = await syncContent(testEnv, 3);
    expect(first).toMatchObject({ indexed: 3, remaining: 4 });
    const second = await syncContent(testEnv, 40);
    expect(second).toMatchObject({ indexed: 4, remaining: 0 });
    expect((await syncContent(testEnv)).indexed).toBe(0); // nothing changed
    const { call } = await clientFor(null, { public: true });
    const hits = (await call('search', { query: 'normal equations', kinds: ['topic'] })).data.results;
    expect(hits[0].id).toBe('ml/regression/linear#least-squares');
    const problems = (await call('search', { query: 'hard problem backpropagation', kinds: ['problem'] })).data.results;
    expect(problems.length).toBeGreaterThan(0);
  });
});
