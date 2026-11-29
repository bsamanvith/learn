// Plan what to study (5 tools): what_next, plan_path, todays_session, save_path, my_paths.
import { z } from 'zod';
import type { Env } from '../env';
import { chapterOf, expandTargets, frontier, kindOf, planPath, requiresClosure, type Strategy, view } from '../graph/planner';
import type { GraphIndex } from '../graph/types';
import type { UserStore } from '../store/user-store';
import { UserError } from '../util';
import { type Ctx, guard, knownTarget, ok, type Register, signedIn } from './context';
import { reviewItemText } from './practice';

const StrategyArg = z.enum(['just-in-time', 'foundations-first']);
const DepthArg = z.enum(['D1', 'D2', 'D3']);

export function planLinks(env: Env, plan: { id: string; slug: string; shared: boolean }) {
  const site = env.SITE_URL.replace(/\/$/, '');
  return {
    url: `${site}/me/plans/?p=${encodeURIComponent(plan.slug)}`,
    ...(plan.shared ? { share_url: `${site}/me/plans/?shared=${encodeURIComponent(plan.id)}`, json: `${env.PUBLIC_URL}/public/plans/${plan.id}` } : {}),
  };
}

async function whatNext(ctx: Ctx, store: UserStore, index: GraphIndex, goal: string | undefined, n: number, minutes?: number) {
  const done = await store.doneSet();
  const v = view(index);
  const progress = await store.progress();
  const reading = progress.filter((p) => p.status === 'reading' && v.chapters.has(p.target)).map((p) => p.target);
  let candidates = frontier(index, done);
  let order = new Map<string, number>();
  let goalNote: string | undefined;
  if (goal) {
    knownTarget(index, goal, ['chapter', 'topic', 'course']);
    const { chapters } = expandTargets(index, [goal]);
    const inGoal = new Set([...chapters, ...requiresClosure(index, chapters)]);
    candidates = candidates.filter((c) => inGoal.has(c.id));
    const plan = planPath(index, { targets: [goal], done });
    order = new Map(plan.items.map((it, i) => [it.id, i]));
    goalNote = `${plan.items.length} chapters (${Math.round(plan.totalMinutes / 6) / 10} h) left for ${goal}`;
  }
  const rank = (id: string) => (reading.includes(id) ? -1000 : 0) + (order.get(id) ?? 500);
  const ranked = candidates
    .filter((c) => !minutes || c.minutes <= Math.max(minutes * 8, 60) || reading.includes(c.id))
    .sort((a, b) => rank(a.id) - rank(b.id) || (a.level === 'core' ? 0 : 1) - (b.level === 'core' ? 0 : 1) || a.minutes - b.minutes || a.id.localeCompare(b.id))
    .slice(0, n);
  const due = await store.dueReviews(10);
  return {
    ...(goalNote ? { goal: goalNote } : {}),
    next: ranked.map((c) => {
      const unlocks = (v.out.get(c.id) ?? []).map((e) => v.chapters.get(chapterOf(e.to))?.title).filter(Boolean);
      const why = reading.includes(c.id)
        ? 'You are reading this now'
        : goal && order.has(c.id)
          ? `Step ${order.get(c.id)! + 1} on your way to ${goal}; all its prerequisites are done`
          : 'All its prerequisites are done';
      return { id: c.id, title: c.title, idea: c.idea, minutes: c.minutes, status: c.status, why, unlocks: unlocks.slice(0, 5) };
    }),
    due_reviews: due.length,
  };
}

export const registerPlan: Register = (server, ctx) => {
  server.registerTool(
    'what_next',
    {
      title: 'What should I study next?',
      description: 'Frontier chapters (all prerequisites done), ranked toward an optional goal, with the reason each is next, plus how many reviews are due.',
      inputSchema: {
        goal: z.string().optional().describe('A course, chapter or topic id to aim at'),
        minutes: z.number().int().min(5).max(600).optional().describe('Time you have today'),
        n: z.number().int().min(1).max(20).optional(),
      },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ goal, minutes, n }) => {
      const { store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const profile = await store.getProfile();
      if (!goal) goal = (await store.activePlan())?.goal?.[0];
      if (!goal) goal = profile?.focus.find((f) => ['course', 'chapter', 'topic'].includes(kindOf(index, f.id)))?.id;
      const result = await whatNext(ctx, store, index, goal, n ?? 5, minutes ?? profile?.minutes_per_day ?? undefined);
      return ok(!profile?.onboarded_at ? { ...result, hint: 'No finished profile yet. Offer get_started so plans fit their goals, time and style.' } : result);
    }),
  );

  server.registerTool(
    'plan_path',
    {
      title: 'Plan a path',
      description:
        'The flat syllabus for one or more targets (chapters, topics or courses): everything they require, minus what you have done, topologically sorted. strategy just-in-time puts each prerequisite right before its first use; foundations-first puts the foundations first. Not saved; use save_path to keep it.',
      inputSchema: {
        targets: z.array(z.string()).min(1),
        strategy: StrategyArg.optional(),
        depth: DepthArg.optional().describe('How deep to follow prerequisites (default D2)'),
        include_done: z.boolean().optional().describe('Plan from scratch, ignoring your progress'),
        min_status: z.enum(['planned', 'stub', 'draft', 'written', 'reviewed']).optional().describe('Warn about chapters below this status'),
      },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ targets, strategy, depth, include_done, min_status }) => {
      const index = await ctx.graph.index();
      const prefs = ((ctx.store ? await ctx.store.getProfile() : null)?.prefs ?? {}) as { strategy?: Strategy; depth?: string };
      strategy ??= prefs.strategy;
      depth ??= prefs.depth as typeof depth;
      for (const t of targets) knownTarget(index, t, ['chapter', 'topic', 'course']);
      const done = ctx.store && !include_done ? await ctx.store.doneSet() : new Set<string>();
      const plan = planPath(index, { targets, done, strategy, depth, minStatus: min_status });
      return ok({
        graph_version: index.version,
        strategy: strategy ?? 'just-in-time',
        chapters: plan.items.length,
        hours: Math.round(plan.totalMinutes / 6) / 10,
        items: plan.items.map((it, i) => ({ n: i + 1, ...it })),
        warnings: plan.warnings,
      });
    }),
  );

  server.registerTool(
    'todays_session',
    {
      title: "Today's study session",
      description:
        'A session in the METHOD.md format: warm-up recall questions (due reviews, spaced), a pre-question, the sections to read, and a checkpoint. Follows your active plan, else what_next. Answer warm-ups with record_answer and finish with log_session.',
      inputSchema: { minutes: z.number().int().min(10).max(180).optional().describe('Default: minutes_per_day from the profile, else 30') },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ minutes }) => {
      const { store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const v = view(index);
      const total = minutes ?? (await store.getProfile())?.minutes_per_day ?? 30;
      const isSunday = new Date().getUTCDay() === 0;
      const due = await store.dueReviews(isSunday ? 8 : 3);
      const warmup = [];
      for (const r of due) warmup.push({ question_id: r.item, target: r.target, question: await reviewItemText(ctx, store, r.item) });

      // Which chapter: what you're reading, else the next item of your active plan, else what_next.
      const progress = await store.progress();
      const doneSet = await store.doneSet();
      let chapterId = progress.find((p) => p.status === 'reading' && v.chapters.has(p.target))?.target;
      const plan = await store.activePlan();
      if (!chapterId && plan) chapterId = plan.items.find((i) => i.status !== 'done' && !doneSet.has(i.chapter_id))?.chapter_id;
      if (!chapterId) chapterId = (await whatNext(ctx, store, index, undefined, 1)).next[0]?.id;
      if (!chapterId) return ok({ minutes: total, warmup, note: 'Nothing left on your frontier. Pick a goal with plan_path or save_path.' });

      if (isSunday) {
        return ok({
          kind: 'review day',
          minutes: total,
          plan: 'Sunday is a review day: no new material. Answer each question closed-book, then record_answer for each. Then try two problems from different earlier chapters (get_exercises).',
          warmup,
        });
      }
      const row = v.chapters.get(chapterId)!;
      const rec = await ctx.graph.chapter(chapterId);
      const topics = rec?.topics ?? row.topics.map((t) => ({ ...t, statement: '' }));
      const perTopic = Math.max(10, Math.round((row.minutes || 60) / Math.max(1, topics.length)));
      const main = Math.max(10, total - 12);
      const todo = topics.filter((t) => !doneSet.has(`${chapterId}#${t.anchor}`));
      const sections: { id: string; title: string; statement: string; minutes: number }[] = [];
      let budget = main;
      for (const t of todo.length ? todo : topics) {
        if (sections.length && budget < perTopic) break;
        sections.push({ id: `${chapterId}#${t.anchor}`, title: t.title, statement: t.statement, minutes: Math.min(perTopic, budget) });
        budget -= perTopic;
      }
      const firstCheck = rec?.checks.find((c) => c.topic === sections[0]?.id.split('#')[1]);
      return ok({
        minutes: total,
        chapter: { id: chapterId, title: row.title, idea: row.idea, url: rec?.urls?.page },
        steps: [
          { minutes: '0–5', step: 'Warm-up recall', detail: 'Answer closed-book first, then check. Call record_answer for each.', questions: warmup },
          { minutes: '5–7', step: 'Pre-question', detail: 'Guess before reading; a wrong guess is fine.', question: firstCheck?.q ?? `In one sentence, what do you expect "${sections[0]?.title}" to say?` },
          { minutes: `7–${7 + main - 2}`, step: 'Main work', detail: 'Read with a pen. Re-derive each key equation before reading the derivation.', sections },
          {
            minutes: `${total - 5}–${total}`,
            step: 'Checkpoint',
            detail: 'Close the page. Write the one idea in two sentences, then call log_session with it and a confidence from 1 to 5.',
            prompt: `State: ${sections.map((s) => s.statement || s.title).join(' / ')}`,
          },
        ],
      });
    }),
  );

  server.registerTool(
    'save_path',
    {
      title: 'Save a path',
      description:
        'Save a learning plan: either a published course as it is (course), or your own targets. It is stored as your plan, rendered on the site as a metro line, and becomes your active plan unless active is false.',
      inputSchema: {
        title: z.string().min(1).max(120).optional().describe('Defaults to the course title'),
        course: z.string().optional().describe('Take a published course'),
        targets: z.array(z.string()).optional().describe('Or pick your own goals'),
        strategy: StrategyArg.optional(),
        depth: DepthArg.optional(),
        shared: z.boolean().optional().describe('Anyone with the link can view it'),
        active: z.boolean().optional(),
      },
    },
    guard(async (args) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      let targets = args.targets ?? [];
      let title = args.title;
      const prefs = ((await store.getProfile())?.prefs ?? {}) as { strategy?: Strategy; depth?: string };
      let strategy = args.strategy;
      if (args.course) {
        const c = view(index).courses.get(knownTarget(index, args.course, ['course']).id)!;
        targets = [c.id, ...targets];
        title ??= c.title;
        strategy ??= (c.strategy as Strategy | undefined) ?? 'just-in-time';
      }
      strategy ??= prefs.strategy;
      if (!targets.length) throw new UserError('Give a course or at least one target.');
      for (const t of targets) knownTarget(index, t, ['chapter', 'topic', 'course']);
      title ??= `Path to ${targets.join(', ')}`;
      const depth = args.depth ?? prefs.depth ?? 'D2';
      const plan = planPath(index, { targets, done: new Set(), strategy: strategy ?? 'just-in-time', depth });
      const saved = await store.savePlan({
        title,
        goal: targets,
        strategy: strategy ?? 'just-in-time',
        depth,
        fromCourse: args.course ?? null,
        graphVersion: index.version,
        shared: args.shared,
        active: args.active ?? true,
        items: plan.items.map((i) => ({ id: i.id, minutes: i.minutes, reason: i.reason })),
      });
      // Mark items you've already done.
      const done = await store.doneSet();
      for (const item of saved.items) if (done.has(item.chapter_id)) await store.setStatus(item.chapter_id, 'done');
      const fresh = (await store.getPlan(saved.id))!;
      return ok({ id: fresh.id, slug: fresh.slug, title: fresh.title, chapters: fresh.items.length, done: fresh.items.filter((i) => i.status === 'done').length, hours: Math.round(plan.totalMinutes / 6) / 10, ...planLinks(ctx.env, fresh as never), warnings: plan.warnings });
    }),
  );

  server.registerTool(
    'my_paths',
    {
      title: 'My paths',
      description:
        'List your saved plans with progress, or show one (id or slug) in full. With recompute, compares it against the current graph and says what moved; with apply, saves the new order (done items stay done). Can also rename, share, activate or delete a plan.',
      inputSchema: {
        id: z.string().optional(),
        recompute: z.boolean().optional(),
        apply: z.boolean().optional(),
        title: z.string().optional(),
        shared: z.boolean().optional(),
        active: z.boolean().optional(),
        delete: z.boolean().optional(),
      },
    },
    guard(async (args) => {
      const { store } = signedIn(ctx);
      if (!args.id) {
        const plans = await store.listPlans();
        return ok({ plans: plans.map((p) => ({ ...p, ...planLinks(ctx.env, p as never) })) });
      }
      if (args.delete) {
        await store.deletePlan(args.id);
        return ok({ deleted: args.id });
      }
      let plan = await store.getPlan(args.id);
      if (!plan) throw new UserError(`No plan ${args.id}`);
      if (args.title !== undefined || args.shared !== undefined || args.active !== undefined) {
        await store.rateLimit('writes', 300, 3600);
        plan = await store.updatePlan(plan.id, { title: args.title, shared: args.shared, active: args.active });
      }
      const index = await ctx.graph.index();
      const v = view(index);
      const out: Record<string, unknown> = {
        ...plan,
        items: plan.items.map((i) => ({ ...i, title: v.chapters.get(i.chapter_id)?.title ?? `${i.chapter_id} (no longer in the graph)` })),
        ...planLinks(ctx.env, plan as never),
      };
      if (args.recompute || args.apply) {
        const fresh = planPath(index, { targets: plan.goal, strategy: plan.strategy as Strategy, depth: String(plan.depth) });
        const oldIds = plan.items.map((i) => i.chapter_id);
        const newIds = fresh.items.map((i) => i.id);
        const changes = {
          graph_version: { saved: plan.graph_version, now: index.version },
          added: newIds.filter((id) => !oldIds.includes(id)),
          removed: oldIds.filter((id) => !newIds.includes(id)),
          moved: newIds.filter((id) => oldIds.includes(id) && oldIds.indexOf(id) !== newIds.indexOf(id)).map((id) => ({ id, from: oldIds.indexOf(id) + 1, to: newIds.indexOf(id) + 1 })),
        };
        out.changes = changes;
        if (args.apply) {
          await store.rateLimit('writes', 300, 3600);
          const updated = await store.replanItems(plan.id, index.version, fresh.items.map((i) => ({ id: i.id, minutes: i.minutes, reason: i.reason })));
          out.items = updated.items;
          out.applied = true;
        }
      }
      return ok(out);
    }),
  );
};
