// A small JSON API for the site (notes in the margin, plans at /me/plans/, progress sync). Same tokens as
// MCP: the site signs in as an OAuth client. CORS is limited to the site's origin.
import { Hono } from 'hono';
import { z } from 'zod';
import { isLocal, type Env } from '../env';
import { chapterOf, view } from '../graph/planner';
import type { Ctx } from '../tools/context';
import { knownTarget } from '../tools/context';
import { fileFeedback, Kind as FeedbackKind } from '../tools/feedback';
import { planLinks } from '../tools/plan';
import { UserError } from '../util';

type Vars = { ctx: Ctx };
export const api = new Hono<{ Bindings: Env; Variables: Vars }>().basePath('/mcp/api');

export function allowedOrigin(env: Env, origin: string | null) {
  if (!origin) return null;
  if (origin === env.SITE_ORIGIN) return origin;
  if (isLocal(env) && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return null;
}

api.onError((err, c) => {
  if (err instanceof UserError) return c.json({ error: err.message }, 400);
  if (err instanceof z.ZodError) return c.json({ error: 'invalid input', issues: err.issues }, 400);
  console.error('api error', err);
  return c.json({ error: 'server error' }, 500);
});

const store = (c: { get: (k: 'ctx') => Ctx }) => {
  const ctx = c.get('ctx');
  if (!ctx.store || !ctx.user) throw new UserError('Not signed in');
  return { ctx, store: ctx.store, user: ctx.user };
};

api.get('/me', (c) => {
  const { user } = store(c);
  return c.json({ login: user.login, name: user.name, role: user.role });
});

// ----- notes -----
api.get('/notes', async (c) => {
  const { store: s } = store(c);
  const q = c.req.query();
  return c.json({ notes: await s.listNotes({ target: q.target, chapter: q.chapter, kind: q.kind, tag: q.tag, status: q.status, query: q.q, limit: q.limit ? Number(q.limit) : undefined }) });
});

const NewNote = z.object({
  target: z.string(),
  body: z.string().min(1).max(20000),
  kind: z.enum(['note', 'question', 'reference', 'link', 'research']).default('note'),
  title: z.string().max(200).optional(),
  locator: z.string().max(100).optional(),
  also: z.array(z.string()).max(20).optional(),
  tags: z.array(z.string().max(40)).max(20).optional(),
  public: z.boolean().optional(),
  url: z.string().url().optional(),
});
api.post('/notes', async (c) => {
  const { ctx, store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const body = NewNote.parse(await c.req.json());
  const index = await ctx.graph.index();
  const target = knownTarget(index, body.target).id;
  const also = (body.also ?? []).map((a) => knownTarget(index, a, ['chapter', 'topic', 'course', 'subject']).id);
  const note = await s.addNote({ ...body, target, also });
  if (note.kind === 'question') await s.scheduleReview(`note:${note.id}`, target, 1);
  return c.json(note, 201);
});

api.patch('/notes/:id', async (c) => {
  const { store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const patch = z.object({ body: z.string().min(1).max(20000).optional(), title: z.string().max(200).nullable().optional(), tags: z.array(z.string()).optional(), public: z.boolean().optional() }).parse(await c.req.json());
  return c.json(await s.updateNote(c.req.param('id'), patch));
});

api.post('/notes/:id/answer', async (c) => {
  const { store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const b = z.object({ answer: z.string().min(1), sources: z.array(z.string()).optional() }).parse(await c.req.json());
  return c.json(await s.answerQuestion(c.req.param('id'), b.answer, b.sources));
});

api.post('/notes/:id/archive', async (c) => {
  const { store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  return c.json(await s.archiveNote(c.req.param('id')));
});

// ----- plans -----
api.get('/plans', async (c) => {
  const { ctx, store: s } = store(c);
  return c.json({ plans: (await s.listPlans()).map((p) => ({ ...p, ...planLinks(ctx.env, p as never) })) });
});

api.get('/plans/:id', async (c) => {
  const { ctx, store: s } = store(c);
  const plan = await s.getPlan(c.req.param('id'));
  if (!plan) return c.json({ error: 'not found' }, 404);
  return c.json(await withTitles(ctx, plan));
});

api.patch('/plans/:id', async (c) => {
  const { ctx, store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const patch = z.object({ title: z.string().min(1).max(120).optional(), shared: z.boolean().optional(), active: z.boolean().optional() }).parse(await c.req.json());
  return c.json(await withTitles(ctx, await s.updatePlan(c.req.param('id'), patch)));
});

async function withTitles(ctx: Ctx, plan: { items: { chapter_id: string }[] } & Record<string, unknown>) {
  const index = await ctx.graph.index();
  const v = view(index);
  return {
    ...plan,
    items: plan.items.map((i) => {
      const ch = v.chapters.get(i.chapter_id);
      return { ...i, title: ch?.title ?? i.chapter_id, area: ch?.area ?? null };
    }),
    ...planLinks(ctx.env, plan as never),
  };
}

// ----- profile and projects (read for the site's /me/ pages; edits go through MCP tools) -----
api.get('/profile', async (c) => {
  const { store: s, user } = store(c);
  const { teachingNotes } = await import('../tools/profile');
  const profile = await s.getProfile();
  return c.json({ login: user.login, profile, teaching_notes: teachingNotes(profile) });
});

api.get('/projects', async (c) => {
  const { store: s } = store(c);
  return c.json({ projects: await s.listProjects({ includeArchived: c.req.query('archived') === '1' }) });
});

api.get('/projects/:id', async (c) => {
  const { store: s } = store(c);
  const p = await s.getProject(c.req.param('id'));
  if (!p) return c.json({ error: 'not found' }, 404);
  return c.json({ ...p, notes: await s.listNotes({ tag: `project:${p.slug}`, limit: 100 }) });
});

// ----- progress -----
api.get('/progress', async (c) => {
  const { store: s } = store(c);
  return c.json({ progress: await s.progress() });
});

const ProgressItem = z.object({ target: z.string(), status: z.enum(['reading', 'done', 'mastered']), depth: z.enum(['D1', 'D2', 'D3']).optional(), confidence: z.number().int().min(1).max(5).optional() });
api.put('/progress', async (c) => {
  const { ctx, store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const item = ProgressItem.parse(await c.req.json());
  const index = await ctx.graph.index();
  const target = knownTarget(index, item.target, ['chapter', 'topic', 'course']).id;
  await s.setStatus(target, item.status, item.depth, item.confidence);
  return c.json({ target, ...(await s.progressOf(target)) });
});

/** One-time upload of what the site kept in localStorage before sign-in. Never downgrades. */
api.post('/progress/sync', async (c) => {
  const { ctx, store: s } = store(c);
  await s.rateLimit('writes', 300, 3600);
  const { items } = z.object({ items: z.array(ProgressItem).max(2000) }).parse(await c.req.json());
  const index = await ctx.graph.index();
  const rank = { reading: 1, done: 2, mastered: 3 } as const;
  const current = new Map((await s.progress()).map((p) => [p.target, p.status as keyof typeof rank]));
  let applied = 0;
  for (const item of items) {
    let target: string;
    try {
      target = knownTarget(index, item.target, ['chapter', 'topic', 'course']).id;
    } catch {
      continue;
    }
    const have = current.get(target);
    if (have && rank[have] >= rank[item.status]) continue;
    await s.setStatus(target, item.status, item.depth, item.confidence);
    applied++;
  }
  return c.json({ applied, progress: await s.progress() });
});

// ----- feedback -----
api.post('/feedback', async (c) => {
  const ctx = c.get('ctx');
  const b = z.object({ target: z.string(), kind: FeedbackKind, body: z.string().min(10).max(10000), proposed_text: z.string().max(20000).optional() }).parse(await c.req.json());
  return c.json(await fileFeedback(ctx, b), 201);
});

api.get('/feedback', async (c) => {
  const { store: s } = store(c);
  return c.json({ feedback: await s.listFeedback() });
});

/** A shared plan, readable by anyone with its id. */
export async function publicPlan(env: Env, id: string, request: Request) {
  const plan = await env.DB.prepare(`SELECT id, slug, title, goal, strategy, depth, from_course, graph_version, updated_at FROM plans WHERE id = ? AND shared = 1`).bind(id).first<Record<string, unknown>>();
  const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60' };
  if (!plan) return Response.json({ error: 'not found' }, { status: 404, headers });
  const { results } = await env.DB.prepare(`SELECT position, chapter_id, minutes, reason, status FROM plan_items WHERE plan_id = ? ORDER BY position`).bind(id).all();
  void request;
  return Response.json({ ...plan, goal: JSON.parse(String(plan.goal)), items: results.map((r) => ({ ...r, chapter: chapterOf(String(r.chapter_id)) })) }, { headers });
}
