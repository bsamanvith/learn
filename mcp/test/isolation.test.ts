// One learner can never read or change another learner's rows, through the store or through any tool.
import { describe, expect, it } from 'vitest';
import { UserStore } from '../src/store/user-store';
import { clientFor, makeUser, testEnv } from './helpers';

describe('auth isolation', () => {
  it('the store never returns or touches another learner’s rows', async () => {
    const alice = await makeUser('alice-iso');
    const bob = await makeUser('bob-iso');
    const A = new UserStore(testEnv.DB, alice.id);
    const B = new UserStore(testEnv.DB, bob.id);

    const note = await A.addNote({ kind: 'question', body: 'Why divide by sqrt d?', target: 'ml/llm/attention#why-sqrt-d', tags: ['secret'] });
    const plan = await A.savePlan({ title: 'Mine', goal: ['road-to-llms'], strategy: 'just-in-time', depth: 'D2', graphVersion: 'v', items: [{ id: 'ml/nn/backprop', minutes: 10, reason: 'x' }] });
    await A.setStatus('math/linalg/vectors', 'done');
    const attempt = await A.createAttempt('exam', 'math-linalg-1', ['q1']);
    const fb = await A.addFeedback('math/linalg/vectors', 'unclear', 'Slide 3 is unclear to me.', null);
    await A.recordAnswer('math/linalg/vectors#dot-product/1', 'math/linalg/vectors#dot-product', true, 4);

    expect(await B.getNote(note.id)).toBeNull();
    expect(await B.listNotes()).toEqual([]);
    expect(await B.listNotes({ query: 'sqrt' })).toEqual([]);
    expect(await B.listNotes({ tag: 'secret' })).toEqual([]);
    expect(await B.noteCount('ml/llm/attention')).toBe(0);
    await expect(B.updateNote(note.id, { body: 'hacked' })).rejects.toThrow(/No note/);
    await expect(B.answerQuestion(note.id, 'hacked')).rejects.toThrow(/No note/);
    await expect(B.archiveNote(note.id)).rejects.toThrow(/No note/);
    expect(await B.getPlan(plan.id)).toBeNull();
    expect(await B.getPlan(plan.slug)).toBeNull();
    await expect(B.updatePlan(plan.id, { title: 'hacked' })).rejects.toThrow();
    await expect(B.deletePlan(plan.id)).rejects.toThrow();
    expect(await B.listPlans()).toEqual([]);
    expect(await B.progress()).toEqual([]);
    expect((await B.doneSet()).size).toBe(0);
    expect(await B.getAttempt(attempt)).toBeNull();
    expect(await B.listFeedback()).toEqual([]);
    expect(await B.dueReviews(10, '2999-01-01')).toEqual([]);

    await A.updateProfile({ display_name: 'Alice', goals: 'secret goals' });
    const proj = await A.createProject({ title: 'Secret build', targets: ['ml/llm/attention'] });
    expect(await B.getProfile()).toBeNull();
    expect(await B.getProject(proj.id)).toBeNull();
    expect(await B.getProject(proj.slug)).toBeNull();
    expect(await B.listProjects({ includeArchived: true })).toEqual([]);
    await expect(B.updateProject(proj.id, { title: 'hacked' })).rejects.toThrow(/No project/);
    await B.updateProfile({ display_name: 'Bob' });
    expect((await A.getProfile())!.display_name).toBe('Alice');
    expect((await A.getProject(proj.id))!.title).toBe('Secret build');

    // Bob's setStatus on the same chapter doesn't tick Alice's plan items.
    await B.setStatus('ml/nn/backprop', 'done');
    expect((await A.getPlan(plan.id))!.items[0].status).toBe('todo');

    const exported = await B.exportAll();
    expect(JSON.stringify(exported)).not.toContain('sqrt');
    expect(JSON.stringify(exported)).not.toContain(fb);

    // Deleting Bob leaves Alice whole.
    await B.deleteAccount();
    expect((await A.getNote(note.id))?.body).toBe('Why divide by sqrt d?');
    expect(await A.getPlan(plan.id)).not.toBeNull();
    expect(await A.listFeedback()).toHaveLength(1);
  });

  it('tools refuse another learner’s ids', async () => {
    const carol = await makeUser('carol-iso');
    const dave = await makeUser('dave-iso');
    const c = await clientFor(carol.id);
    const d = await clientFor(dave.id);
    const added = await c.call('add_note', { target: 'math/linalg/svd', body: 'my private thought', kind: 'question' });
    expect(added.error).toBeNull();
    const id = added.data.id;
    const plan = await c.call('save_path', { course: 'road-to-llms' });
    expect(plan.error).toBeNull();

    for (const [tool, args] of [
      ['update_note', { id, body: 'x' }],
      ['answer_question', { id, answer: 'x' }],
      ['archive_note', { id }],
      ['fetch', { id: `note:${id}` }],
      ['my_paths', { id: plan.data.id }],
      ['my_paths', { id: plan.data.id, delete: true }],
      ['record_answer', { question_id: `note:${id}`, correct: true, confidence: 5 }],
    ] as const) {
      const r = await d.call(tool, args as Record<string, unknown>);
      expect(r.error, `${tool} should fail for another learner`).toBeTruthy();
    }
    expect((await d.call('list_notes')).data.count).toBe(0);
    expect((await d.call('search', { query: 'private thought', kinds: ['note'] })).data.results).toEqual([]);
    expect((await d.call('my_paths')).data.plans).toEqual([]);
    // Carol's note is untouched.
    expect((await c.call('list_notes')).data.notes[0].body).toBe('my private thought');
  });

  it('the public endpoint has no personal tools', async () => {
    const p = await clientFor(null, { public: true });
    const names = (await p.client.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual(['explain_dependency', 'fetch', 'get_chapter', 'get_exercises', 'get_graph', 'get_paper', 'get_topic', 'list_courses', 'plan_path', 'search']);
    const r = await p.call('search', { query: 'attention' });
    expect(r.data.results[0].id).toMatch(/attention/);
  });
});
