// Every tool, end to end through an MCP client, against the fixture graph.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientFor, makeUser, testEnv } from './helpers';

afterEach(() => vi.restoreAllMocks());

describe('explore', () => {
  it('search, fetch, chapter, topic, graph, dependency, courses, paper', async () => {
    const { call } = await clientFor(null, { public: true });
    const s = await call('search', { query: 'low-rank approximation' });
    expect(s.data.results.some((r: { id: string }) => r.id === 'math/linalg/svd#eckart-young')).toBe(true);
    const f = await call('fetch', { id: 'math/linalg/svd' });
    expect(f.data.text).toContain('Best low-rank approximation');
    expect((await call('fetch', { id: 'paper:vaswani-2017' })).data.title).toBe('Attention Is All You Need');
    expect((await call('fetch', { id: 'road-to-llms' })).data.text).toContain('Milestones');

    const ch = await call('get_chapter', { id: 'math/linear-algebra/svd' }); // alias
    expect(ch.data.id).toBe('math/linalg/svd');
    expect(ch.data.edges.needs[0].id).toBe('math/linalg/matrices');
    expect(ch.data.edges.unlocks.map((e: { type: string }) => e.type).sort()).toEqual(['applies', 'helps']);
    expect(ch.data.you).toBeUndefined();

    const t = await call('get_topic', { id: 'ml/llm/attention#scaled-dot' });
    expect(t.data.needs.some((n: { id: string }) => n.id === 'math/linalg/vectors#dot-product')).toBe(true);
    expect(t.data.checks[0].a).toBeUndefined(); // answers only through quiz_me

    const g = await call('get_graph', { scope: 'area', id: 'math/linalg', reduce: true });
    expect(g.data.nodes).toHaveLength(3);
    const m = await call('get_graph', { scope: 'neighbourhood', id: 'ml/llm/attention', mode: 'math' });
    expect(m.data.nodes.find((n: { id: string }) => n.id === 'math/linalg/vectors').role).toBe('trunk');
    expect(m.data.nodes.find((n: { id: string }) => n.id === 'ml/nn/backprop').role).toBe('branch-out');

    const d = await call('explain_dependency', { from: 'math/linalg/vectors', to: 'ml/nn/backprop' });
    expect(d.data.chain.map((e: { to: string }) => e.to)).toEqual(['math/linalg/matrices', 'ml/regression/linear', 'ml/nn/backprop']);

    const c = await call('list_courses');
    expect(c.data.courses[0]).toMatchObject({ id: 'road-to-llms', chapters: 6 });
    expect((await call('get_paper', { id: '1706.03762' })).data.needs).toHaveLength(2);
    expect((await call('get_chapter', { id: 'math/linalg/nope' })).error).toMatch(/Unknown chapter/);
    expect((await call('get_exercises', { chapter: 'math/linalg/svd' })).data.problems[0].solution).toBeUndefined();
  });
});

describe('a learner’s day', () => {
  it('plans, studies, notes, quizzes, feedback and exams', async () => {
    const u = await makeUser('erin-day');
    const { call, client } = await clientFor(u.id);
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toContain('export_my_data');
    expect(names).not.toContain('propose_chapter'); // learners don't see maintainer tools
    expect(names.length).toBe(39); // 36 learner tools (incl. 7 profile and project tools) + 3 account tools; maintainers also get 4 authoring tools + manage_invites

    // Plan
    const next = await call('what_next', { goal: 'road-to-llms' });
    expect(next.data.next.map((n: { id: string }) => n.id)).toContain('math/linalg/vectors');
    const p = await call('plan_path', { targets: ['ml/llm/attention'], strategy: 'just-in-time' });
    expect(p.data.items.at(-1).id).toBe('ml/llm/attention');
    const saved = await call('save_path', { course: 'road-to-llms', shared: true });
    expect(saved.data.slug).toBe('road-to-llms');
    expect(saved.data.share_url).toContain('shared=');
    const shared = await testEnv.DB.prepare('SELECT shared FROM plans WHERE id = ?').bind(saved.data.id).first<{ shared: number }>();
    expect(shared?.shared).toBe(1);

    // Study
    const session = await call('todays_session', { minutes: 30 });
    expect(session.error).toBeNull();
    const chapter = session.data.chapter?.id ?? session.data.warmup;
    expect(chapter).toBeTruthy();
    expect((await call('set_status', { target: 'math/linalg/vectors', status: 'done', confidence: 4 })).data.status).toBe('done');
    expect((await call('log_session', { target: 'math/linalg/vectors', minutes: 30, checkpoint: 'Dot products measure alignment.', confidence: 4 })).error).toBeNull();
    const mine = await call('my_paths', { id: 'road-to-llms' });
    expect(mine.data.items.find((i: { chapter_id: string }) => i.chapter_id === 'math/linalg/vectors').status).toBe('done');
    const re = await call('my_paths', { id: 'road-to-llms', recompute: true });
    expect(re.data.changes.added).toEqual([]);

    // Notes
    const q = await call('add_note', { target: 'ml/llm/attention#why-sqrt-d', kind: 'question', body: 'Why √d and not d?', tags: ['attention'], locator: 'slide 7' });
    expect(q.data.status).toBe('open');
    expect(q.data.locator).toBe('slide 7');
    const n = await call('add_note', { target: 'math/linalg/svd', body: 'SVD is PCA in disguise', also: ['ml/llm/attention'] });
    expect((await call('list_notes', { target: 'ml/llm/attention' })).data.count).toBe(2); // primary on a topic + also
    expect((await call('list_notes', { tag: 'attention' })).data.count).toBe(1);
    expect((await call('list_notes', { query: 'disguise' })).data.notes[0].id).toBe(n.data.id);
    expect((await call('update_note', { id: n.data.id, tags: ['pca'], public: true })).data.tags).toEqual(['pca']);
    expect((await call('answer_question', { id: q.data.id, answer: 'Variance of q·k is d; dividing by √d makes it 1.' })).data.status).toBe('answered');
    expect((await call('add_note', { target: 'nowhere/at/all', body: 'x' })).error).toMatch(/Unknown/);
    expect((await call('add_note', { target: 'inbox', body: 'quick capture' })).error).toBeNull();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('<feed><entry><title>Attention Is All You Need</title><published>2017-06-12</published><author><name>Ashish Vaswani</name></author></entry></feed>'),
    );
    const ref = await call('add_reference', { target: 'ml/llm/attention', arxiv: '1706.03762', why: 'The original paper' });
    expect(ref.data.title).toBe('Attention Is All You Need');
    expect(ref.data.ref_meta.authors).toEqual(['Ashish Vaswani']);
    expect((await call('archive_note', { id: n.data.id })).data.status).toBe('archived');
    expect((await call('list_notes')).data.notes.some((x: { id: string }) => x.id === n.data.id)).toBe(false);
    expect((await call('get_chapter', { id: 'ml/llm/attention' })).data.you.notes).toBe(2);

    // Practice
    const quiz = await call('quiz_me', { scope: 'chapter', id: 'ml/llm/attention' });
    expect(quiz.data.questions.length).toBeGreaterThanOrEqual(2);
    const first = quiz.data.questions[0];
    const ans = await call('record_answer', { question_id: first.question_id, correct: true, confidence: 5 });
    expect(ans.data.interval_days).toBe(3);
    const ans2 = await call('record_answer', { question_id: first.question_id, correct: true, confidence: 5 });
    expect(ans2.data.interval_days).toBe(7.5);
    expect((await call('record_answer', { question_id: first.question_id, correct: false, confidence: 2 })).data.interval_days).toBe(1);
    expect((await call('record_answer', { question_id: 'made/up/check#x/1', correct: true, confidence: 5 })).error).toBeTruthy();
    expect((await call('get_exercises', { chapter: 'math/linalg/svd', with_solutions: true })).data.problems[0].solution).toBe('Worked solution.');

    const exam = await call('start_exam', { scope: 'math/linalg' });
    expect(exam.data.questions).toHaveLength(2);
    expect(exam.data.questions[0].rubric).toBeUndefined();
    expect((await call('record_result', { attempt_id: exam.data.attempt_id, scores: [] })).error).toMatch(/get_rubric/);
    const answers = Object.fromEntries(exam.data.questions.map((q: { id: string }) => [q.id, 'my answer']));
    const rubric = await call('get_rubric', { attempt_id: exam.data.attempt_id, answers });
    expect(rubric.data.grade[0].rubric).toBeTruthy();
    const result = await call('record_result', {
      attempt_id: exam.data.attempt_id,
      scores: rubric.data.grade.map((g: { question_id: string; topic: string; points: number }) => ({ question_id: g.question_id, points: g.topic.includes('svd') ? 0 : g.points })),
    });
    expect(result.data.weak_topics).toEqual(['math/linalg/svd#eckart-young']);
    expect((await call('record_result', { attempt_id: exam.data.attempt_id, scores: [] })).error).toMatch(/already/);

    // Feedback (no GitHub token in tests: queued)
    const fb = await call('suggest_feedback', { target: 'math/linalg/svd#eckart-young', kind: 'unclear', body: 'The proof skips the Frobenius step.' });
    expect(fb.data.status).toBe('queued');
    expect((await call('my_feedback')).data.feedback).toHaveLength(1);

    // Account
    const ex = await call('export_my_data', { format: 'markdown' });
    expect(ex.data.files.length).toBeGreaterThanOrEqual(3);
    expect(ex.data.files[0].content).toMatch(/^---\nid: "n_/);
    expect(ex.data.data.plans).toHaveLength(1);
    expect((await call('delete_my_account', { confirm: 'yes' })).error).toMatch(/Nothing deleted/);
  });

  it('rate limits writes', async () => {
    const u = await makeUser('frank-rate');
    const { call } = await clientFor(u.id);
    for (let i = 0; i < 20; i++) expect((await call('suggest_feedback', { target: 'math/linalg/svd', kind: 'suggestion', body: `Suggestion number ${i}` })).error).toBeNull();
    expect((await call('suggest_feedback', { target: 'math/linalg/svd', kind: 'suggestion', body: 'One too many' })).error).toMatch(/Rate limit/);
  });
});

describe('maintainers', () => {
  it('only maintainers get authoring tools, and they open pull requests', async () => {
    const m = await makeUser('grace-maint', 'maintainer');
    const { call, client, ctx } = await clientFor(m.id);
    const names = (await client.listTools()).tools.map((t) => t.name);
    for (const t of ['propose_chapter', 'add_edge', 'validate', 'propose_subject', 'manage_invites']) expect(names).toContain(t);

    expect((await call('add_edge', { from: 'ml/llm/attention', to: 'math/linalg/vectors', type: 'requires', why: 'loop' })).error).toMatch(/cycle/);
    expect((await call('add_edge', { from: 'math/linalg/svd', to: 'ml/nn/backprop', type: 'requires', why: 'x' })).error).toMatch(/GITHUB_REPO_TOKEN/);
    expect((await call('validate')).data.errors).toEqual([]);

    // With a token: a fake GitHub that records what we send.
    ctx.env.GITHUB_REPO_TOKEN = 'test-token';
    const sent: { method: string; url: string; body?: any }[] = [];
    const yaml = 'id: ml/nn/backprop\ntitle: Backpropagation\nidea: The chain rule in reverse.\nlevel: core\ndepths: [D1]\nminutes: 240\nstatus: written\ntopics:\n  - anchor: chain-rule\n    title: Chain rule on graphs\n    statement: Gradients multiply along paths.\n';
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      sent.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      if (method === 'GET' && url.includes('/contents/curriculum/chapters/ml/nn/backprop/chapter.yaml')) return Response.json({ content: btoa(yaml), sha: 'abc', encoding: 'base64' });
      if (method === 'GET' && url.includes('/contents/')) return new Response('', { status: 404 });
      if (url.endsWith('/git/ref/heads/main')) return Response.json({ object: { sha: 'main-sha' } });
      if (url.endsWith('/pulls') && method === 'POST') return Response.json({ number: 42, html_url: 'https://github.com/bsamanvith/learn/pull/42' });
      return Response.json({});
    });
    const e = await call('add_edge', { from: 'math/linalg/svd', to: 'ml/nn/backprop', type: 'requires', why: 'Low-rank views of Jacobians', depth: 'D1' });
    expect(e.error).toBeNull();
    expect(e.data.number).toBe(42);
    const put = sent.find((s) => s.method === 'PUT')!;
    expect(atob(put.body.content)).toContain('requires:\n  - to: math/linalg/svd\n    why: Low-rank views of Jacobians\n    depth: D1');
    expect(put.body.branch).toMatch(/^mcp\/edge-/);
    expect(sent.some((s) => s.method === 'PUT' && s.body.branch === 'main')).toBe(false);

    const pc = await call('propose_chapter', { id: 'physics/quantum/spin', title: 'Spin', idea: 'Spin is angular momentum with no classical picture.', level: 'core', topics: [{ anchor: 'stern-gerlach', title: 'Stern–Gerlach', statement: 'Silver atoms split in two.' }] });
    expect(pc.error).toBeNull();
    expect((await call('propose_chapter', { id: 'math/linalg/svd', title: 'x', idea: 'x', level: 'core', topics: [{ anchor: 'a', title: 'a', statement: 'a' }] })).error).toMatch(/exists/);

    // Invites
    expect((await call('manage_invites', { action: 'add', who: 'Heidi@Example.com' })).data.invited).toBe('heidi@example.com');
    expect((await call('manage_invites', { action: 'add', who: 'not an email' })).error).toBeTruthy();
    expect((await call('manage_invites', { action: 'list' })).data.invites.some((i: { who: string }) => i.who === 'heidi@example.com')).toBe(true);
  });

  it('a learner cannot call maintainer tools even by name', async () => {
    const u = await makeUser('ivan-learner');
    const { call } = await clientFor(u.id);
    expect((await call('manage_invites', { action: 'list' })).error).toBeTruthy();
  });
});
