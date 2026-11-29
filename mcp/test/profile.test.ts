// Onboarding, profile and projects, end to end through an MCP client, against the fixture graph.
import { describe, expect, it } from 'vitest';
import { UserStore } from '../src/store/user-store';
import { clientFor, makeUser, testEnv } from './helpers';

describe('get started, profile and projects', () => {
  it('walks onboarding, adapts plans to the profile, and keeps projects', async () => {
    const u = await makeUser('olive-onboard');
    const { call, client } = await clientFor(u.id);

    // A new learner: everything still to ask, with courses to pick from.
    const s0 = await call('get_started');
    expect(s0.data.stage).toBe('new');
    expect(s0.data.next_questions.map((q: { step: string }) => q.step)).toEqual(['about', 'background']);
    expect(s0.data.courses[0]).toMatchObject({ id: 'road-to-llms', chapters: 6 });
    expect((await call('get_profile')).data.hint).toMatch(/get_started/);
    expect((await call('what_next')).data.hint).toMatch(/get_started/);

    // Answers saved one at a time; objects merge.
    await call('update_profile', { display_name: 'Olive', about: 'Backend engineer' });
    await call('update_profile', { background: { math: 'some', coding: 'strong' } });
    await call('update_profile', { background: { ml: 'none', notes: 'Did calculus at uni' } });
    const s1 = await call('get_started');
    expect(s1.data.stage).toBe('partial');
    expect(s1.data.profile.background).toEqual({ math: 'some', coding: 'strong', ml: 'none', notes: 'Did calculus at uni' });
    expect(s1.data.next_questions[0].step).toBe('goals');

    expect((await call('update_profile', { focus: [{ id: 'ml/llm/nope' }] })).error).toMatch(/Unknown/);
    expect((await call('update_profile', { timezone: 'Mars/Olympus' })).error).toMatch(/time zone/);
    const saved = await call('update_profile', {
      goals: 'Understand transformers well enough to read papers',
      focus: [{ id: 'road-to-llms', why: 'work' }, { id: 'math' }],
      minutes_per_day: 45,
      days_per_week: 5,
      timezone: 'Asia/Kolkata',
      prefs: { rigour: 'proofs', visuals: true, code_language: 'Python', strategy: 'foundations-first' },
    });
    expect(saved.error).toBeNull();
    expect(saved.data.teaching_notes).toEqual(expect.arrayContaining(['Call them Olive.', 'Show full derivations and proofs; do not skip steps.', 'Code examples in Python.']));
    expect(saved.data.teaching_notes.join(' ')).toContain('Newer to: math, ml');

    // Plans follow the profile: focus as the default goal, minutes, strategy.
    const next = await call('what_next');
    expect(next.data.goal).toContain('road-to-llms');
    expect((await call('plan_path', { targets: ['ml/llm/attention'] })).data.strategy).toBe('foundations-first');
    expect((await call('todays_session')).data.minutes).toBe(45);

    // Projects.
    const p = await call('create_project', {
      title: 'Build a tiny transformer',
      kind: 'build',
      targets: ['ml/llm/attention'],
      tools: ['Python', 'PyTorch'],
      links: [{ title: 'repo', url: 'https://github.com/example/tiny' }],
      make_plan: true,
    });
    expect(p.error).toBeNull();
    expect(p.data.slug).toBe('build-a-tiny-transformer');
    expect(p.data.progress.chapters_needed).toBe(6);
    expect(p.data.next[0].id).toBe('math/linalg/vectors');
    expect(p.data.plan.slug).toBe('project-build-a-tiny-transformer');
    expect((await call('create_project', { title: 'x', targets: ['nope/x/y'] })).error).toMatch(/Unknown/);

    await call('add_note', { target: 'ml/llm/attention', body: 'Use causal mask', tags: [p.data.note_tag] });
    await call('set_status', { target: 'math/linalg/vectors', status: 'done' });
    const g = await call('get_project', { project: 'build-a-tiny-transformer' });
    expect(g.data.notes).toHaveLength(1);
    expect(g.data.progress.done).toBe(1);

    const up = await call('update_project', { project: p.data.slug, add_targets: ['math/linalg/svd'], remove_targets: ['ml/llm/attention'], status: 'paused' });
    expect(up.data.targets).toEqual(['math/linalg/svd']);
    expect(up.data.status).toBe('paused');
    expect((await call('list_projects')).data.projects[0]).toMatchObject({ slug: p.data.slug, status: 'paused' });
    await call('update_project', { project: p.data.slug, status: 'archived' });
    expect((await call('list_projects')).data.projects).toHaveLength(0);
    expect((await call('list_projects', { include_archived: true })).data.projects).toHaveLength(1);

    // Finish onboarding.
    await call('update_profile', { onboarded: true });
    expect((await call('get_started')).data.stage).toBe('ready');
    expect((await call('get_profile')).data.hint).toBeUndefined();
    expect((await client.listPrompts()).prompts.map((x) => x.name)).toContain('get-started');

    // Export and delete include them.
    const store = new UserStore(testEnv.DB, u.id);
    const dump = await store.exportAll();
    expect(dump.profile?.display_name).toBe('Olive');
    expect(dump.projects).toHaveLength(1);
    await store.deleteAccount();
    expect(await store.getProfile()).toBeNull();
    expect(await store.listProjects({ includeArchived: true })).toEqual([]);
  });

  it('is not offered on the public endpoint', async () => {
    const { client } = await clientFor(null, { public: true });
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).not.toContain('get_started');
    expect(names).not.toContain('create_project');
  });
});
