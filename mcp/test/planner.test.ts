import { describe, expect, it } from 'vitest';
import { explainDependency, findCycle, frontier, kindOf, planPath, requiresClosure, resolveId, validateIndex } from '../src/graph/planner';
import { graphSource } from '../src/graph/source';
import { testEnv } from './helpers';

const index = () => graphSource(testEnv).index();

describe('planner over the fixture graph', () => {
  it('resolves aliases and kinds', async () => {
    const i = await index();
    expect(resolveId(i, 'math/linear-algebra/svd')).toBe('math/linalg/svd');
    expect(kindOf(i, 'math/linalg/svd#eckart-young')).toBe('topic');
    expect(kindOf(i, 'road-to-llms')).toBe('course');
    expect(kindOf(i, 'math/linalg')).toBe('subject');
    expect(kindOf(i, 'nope/nope/nope')).toBe('unknown');
  });

  it('flattens a course just in time, prerequisites before use', async () => {
    const i = await index();
    const plan = planPath(i, { targets: ['road-to-llms'], strategy: 'just-in-time' });
    const ids = plan.items.map((x) => x.id);
    expect(ids.at(-1)).toBe('ml/llm/attention');
    for (const e of i.edges.filter((e) => e.type === 'requires')) {
      const a = ids.indexOf(e.from.split('#')[0]);
      const b = ids.indexOf(e.to.split('#')[0]);
      if (a >= 0 && b >= 0) expect(a).toBeLessThan(b);
    }
    // svd is only "helps", so it's not in the plan.
    expect(ids).not.toContain('math/linalg/svd');
    expect(plan.totalMinutes).toBe(plan.items.reduce((s, x) => s + x.minutes, 0));
  });

  it('drops what is done and stops expanding there', async () => {
    const i = await index();
    const plan = planPath(i, { targets: ['ml/llm/attention'], done: new Set(['ml/nn/backprop', 'math/linalg/vectors']) });
    expect(plan.items.map((x) => x.id)).toEqual(['ml/llm/attention']);
  });

  it('foundations first puts the deepest foundations first', async () => {
    const i = await index();
    const plan = planPath(i, { targets: ['ml/llm/attention'], strategy: 'foundations-first' });
    expect(plan.items[0].id).toBe('math/linalg/vectors');
    expect(plan.items.at(-1)!.id).toBe('ml/llm/attention');
  });

  it('frontier, closure, chains and cycles', async () => {
    const i = await index();
    expect(frontier(i, new Set()).map((c) => c.id).sort()).toEqual(['math/linalg/vectors', 'math/probability/basics']);
    expect(requiresClosure(i, ['ml/nn/backprop']).sort()).toEqual(['math/linalg/matrices', 'math/linalg/vectors', 'math/probability/basics', 'ml/regression/linear']);
    const chain = explainDependency(i, 'math/linalg/vectors', 'ml/nn/backprop');
    expect(chain?.direction).toBe('forward');
    expect(explainDependency(i, 'ml/nn/backprop', 'math/linalg/vectors')?.direction).toBe('reverse');
    expect(findCycle(i)).toBeNull();
    expect(findCycle(i, { from: 'ml/llm/attention', to: 'math/linalg/vectors' })).not.toBeNull();
    expect(validateIndex(i).errors).toEqual([]);
  });
});
