// Who the learner is and what they are working on (7 tools): get_started, get_profile, update_profile,
// create_project, list_projects, get_project, update_project.
import { z } from 'zod';
import { expandTargets, planPath, requiresClosure, view } from '../graph/planner';
import type { GraphIndex } from '../graph/types';
import type { Profile, Project, UserStore } from '../store/user-store';
import { UserError } from '../util';
import { type Ctx, guard, knownTarget, ok, type Register, signedIn } from './context';
import { planLinks } from './plan';

const Level = z.enum(['none', 'some', 'comfortable', 'strong']);
const Prefs = z
  .object({
    rigour: z.enum(['proofs', 'balanced', 'intuition-first']).nullable().optional().describe('How much formal proof to show'),
    explanations: z.enum(['terse', 'detailed']).nullable().optional(),
    visuals: z.boolean().nullable().optional().describe('Prefers pictures, animations and plots'),
    code_language: z.string().max(40).nullable().optional().describe('e.g. Python, Julia, none'),
    quiz: z.enum(['before-reading', 'after-reading', 'off']).nullable().optional().describe('When to quiz'),
    strategy: z.enum(['just-in-time', 'foundations-first']).nullable().optional().describe('Default order for plans'),
    depth: z.enum(['D1', 'D2', 'D3']).nullable().optional().describe('Default prerequisite depth for plans'),
    language: z.string().max(40).nullable().optional().describe('Language to explain in'),
    style_notes: z.string().max(1000).nullable().optional().describe('Anything else about how they like to learn'),
  })
  .partial();
const Focus = z.array(z.object({ id: z.string(), why: z.string().max(300).optional() })).max(12);
const ProjectKind = z.enum(['build', 'research', 'paper', 'exam', 'course', 'other']);
const Link = z.object({ title: z.string().max(120).optional(), url: z.string().url() });

/** The onboarding interview, in order. Each step is done when its fields are filled. */
function steps(p: Profile | null, projects: number) {
  const has = (v: unknown) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && !Array.isArray(v) && !Object.keys(v as object).length);
  return [
    { step: 'about', done: has(p?.display_name) || has(p?.about), ask: 'What should I call you, and what do you do (study, work, research)?', save: 'update_profile display_name, about' },
    {
      step: 'background',
      done: has(p?.background),
      ask: 'How comfortable are you with maths (calculus, linear algebra, probability), coding, machine learning and physics? For each: none, some, comfortable or strong.',
      save: 'update_profile background {math, coding, ml, physics, notes}',
    },
    { step: 'goals', done: has(p?.goals), ask: 'What do you want to be able to do when you are done, and why now?', save: 'update_profile goals' },
    { step: 'focus', done: has(p?.focus), ask: 'Which of the courses or subjects below do you want to focus on first? Pick one to three.', save: 'update_profile focus [{id, why}]' },
    {
      step: 'time',
      done: has(p?.minutes_per_day) || has(p?.days_per_week),
      ask: 'How many minutes a day, and how many days a week, can you study? Which time zone are you in?',
      save: 'update_profile minutes_per_day, days_per_week, timezone',
    },
    {
      step: 'style',
      done: has(p?.prefs),
      ask: 'How do you like to learn? Full proofs, balanced, or intuition first; short or detailed explanations; visuals; which code language; quizzes before reading, after, or not at all; and prerequisites just in time or foundations first?',
      save: 'update_profile prefs',
    },
    { step: 'projects', done: projects > 0, ask: 'Is there something this learning should serve: a build, a paper, an exam, research? Tell me about it and the tools you use.', save: 'create_project (or skip)' },
  ];
}

/** Plain guidance for the assistant, derived from the profile. */
export function teachingNotes(p: Profile | null): string[] {
  if (!p) return [];
  const out: string[] = [];
  const pr = p.prefs as Record<string, unknown>;
  if (p.display_name) out.push(`Call them ${p.display_name}.`);
  if (pr.rigour === 'proofs') out.push('Show full derivations and proofs; do not skip steps.');
  if (pr.rigour === 'intuition-first') out.push('Lead with intuition and a picture, then the formal statement.');
  if (pr.explanations === 'terse') out.push('Keep explanations short.');
  if (pr.explanations === 'detailed') out.push('Explain in detail, with worked examples.');
  if (pr.visuals) out.push('Use diagrams, plots and the site’s interactive visuals.');
  if (pr.code_language && pr.code_language !== 'none') out.push(`Code examples in ${pr.code_language}.`);
  if (pr.quiz === 'before-reading') out.push('Ask a pre-question before each reading.');
  if (pr.quiz === 'off') out.push('Do not quiz unless asked.');
  if (pr.language) out.push(`Explain in ${pr.language}.`);
  if (pr.style_notes) out.push(String(pr.style_notes));
  const bg = p.background as Record<string, unknown>;
  const weak = Object.entries(bg).filter(([k, v]) => k !== 'notes' && (v === 'none' || v === 'some')).map(([k]) => k);
  if (weak.length) out.push(`Newer to: ${weak.join(', ')}. Check prerequisites there.`);
  return out;
}

function subjectsOf(index: GraphIndex) {
  const raw = (index as { subjects?: unknown }).subjects;
  if (Array.isArray(raw)) return raw.map((s: { id?: string; title?: string }) => ({ id: String(s.id), title: String(s.title ?? s.id) }));
  return [...new Set(index.chapters.map((c) => c.id.split('/')[0]))].map((id) => ({ id, title: id }));
}

function courseList(index: GraphIndex) {
  return index.courses.map((c) => {
    const plan = planPath(index, { targets: [c.id], strategy: (c.strategy as never) ?? 'just-in-time' });
    return { id: c.id, title: c.title, goal: c.goal, chapters: plan.items.length, hours: Math.round(plan.totalMinutes / 6) / 10 };
  });
}

function checkTargets(index: GraphIndex, ids: string[], allow: ('chapter' | 'topic' | 'course' | 'subject')[]) {
  return ids.map((t) => knownTarget(index, t, allow).id);
}

async function projectDetail(ctx: Ctx, store: UserStore, index: GraphIndex, p: Project) {
  const done = await store.doneSet();
  const plannable = p.targets.filter((t) => ['chapter', 'topic', 'course'].includes(knownTargetKind(index, t)));
  const { chapters } = plannable.length ? expandTargets(index, plannable) : { chapters: [] as string[] };
  const needed = [...new Set([...chapters, ...requiresClosure(index, chapters)])].filter((id) => view(index).chapters.has(id));
  const doneCount = needed.filter((id) => done.has(id)).length;
  const remaining = plannable.length ? planPath(index, { targets: plannable, done }) : null;
  const notes = await store.listNotes({ tag: `project:${p.slug}`, limit: 50 });
  const plan = p.plan_id ? await store.getPlan(p.plan_id) : null;
  return {
    ...p,
    progress: { chapters_needed: needed.length, done: doneCount, percent: needed.length ? Math.round((100 * doneCount) / needed.length) : 0 },
    next: (remaining?.items ?? []).slice(0, 3).map((it) => ({ id: it.id, title: it.title, minutes: it.minutes, reason: it.reason })),
    hours_left: remaining ? Math.round(remaining.totalMinutes / 6) / 10 : 0,
    notes: notes.map((n) => ({ id: n.id, kind: n.kind, title: n.title, body: n.body.slice(0, 300), target: n.target, created_at: n.created_at })),
    note_tag: `project:${p.slug}`,
    plan: plan ? { id: plan.id, slug: plan.slug, title: plan.title, ...planLinks(ctx.env, plan) } : null,
  };
}

function knownTargetKind(index: GraphIndex, id: string) {
  try {
    return knownTarget(index, id).kind;
  } catch {
    return 'unknown';
  }
}

async function makeProjectPlan(ctx: Ctx, store: UserStore, index: GraphIndex, p: Project, activate: boolean) {
  const plannable = p.targets.filter((t) => ['chapter', 'topic', 'course'].includes(knownTargetKind(index, t)));
  if (!plannable.length) throw new UserError('Add at least one chapter, topic or course to the project’s targets before making a plan.');
  const prefs = ((await store.getProfile())?.prefs ?? {}) as Record<string, string>;
  const strategy = (prefs.strategy as 'just-in-time' | 'foundations-first') ?? 'just-in-time';
  const depth = prefs.depth ?? 'D2';
  const plan = planPath(index, { targets: plannable, done: new Set(), strategy, depth });
  const saved = await store.savePlan({
    title: p.title,
    slug: `project-${p.slug}`,
    goal: plannable,
    strategy,
    depth,
    graphVersion: index.version,
    active: activate,
    items: plan.items.map((it) => ({ id: it.id, minutes: it.minutes, reason: it.reason })),
  });
  return store.updateProject(p.id, { plan_id: saved.id });
}

export const registerProfile: Register = (server, ctx) => {
  server.registerTool(
    'get_started',
    {
      title: 'Get started',
      description:
        'Onboarding. Returns what is already known about the learner, the next questions to ask (skipping ones already answered), the courses and subjects to choose from, and what to call to save each answer. Ask one question at a time and save each answer with update_profile as you go. Safe to call again to resume.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    guard(async () => {
      const { user, store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const profile = await store.getProfile();
      const projects = await store.listProjects();
      const all = steps(profile, projects.length);
      const todo = all.filter((s) => !s.done);
      const stage = !profile ? 'new' : profile.onboarded_at ? 'ready' : todo.length ? 'partial' : 'ready';
      return ok(
        {
          stage,
          you: { login: user.login, name: user.name ?? null },
          profile,
          steps: all,
          next_questions: todo.slice(0, 2),
          courses: courseList(index),
          subjects: subjectsOf(index),
          finish: [
            'Suggest a first focus from their goals and background, with the reason.',
            'If their focus is a course, offer save_path with that course (it becomes their active plan).',
            'If they named a project, create_project with targets and tools, make_plan true.',
            'Call update_profile onboarded true, then todays_session or what_next.',
          ],
          projects: projects.map((p) => ({ slug: p.slug, title: p.title, status: p.status })),
        },
        stage === 'ready'
          ? 'This learner is set up. Use get_profile for how to teach them, or continue with what_next.'
          : 'Run the onboarding interview: one question at a time, in your own words, saving each answer before the next.',
      );
    }),
  );

  server.registerTool(
    'get_profile',
    {
      title: 'My profile',
      description: 'The learner’s profile and preferences, with plain notes on how to teach them, their active projects and plan. Call it at the start of a study conversation and adapt to it.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    guard(async () => {
      const { user, store } = signedIn(ctx);
      const profile = await store.getProfile();
      const projects = (await store.listProjects()).filter((p) => p.status === 'active');
      const plan = await store.activePlan();
      return ok({
        login: user.login,
        profile,
        teaching_notes: teachingNotes(profile),
        active_projects: projects.map((p) => ({ slug: p.slug, title: p.title, kind: p.kind, targets: p.targets, tools: p.tools, due: p.due })),
        active_plan: plan ? { slug: plan.slug, title: plan.title, goal: plan.goal } : null,
        ...(!profile || !profile.onboarded_at ? { hint: 'No finished profile yet. Offer to run get_started (takes a few minutes).' } : {}),
      });
    }),
  );

  server.registerTool(
    'update_profile',
    {
      title: 'Update my profile',
      description:
        'Save part of the profile. Only the fields you pass change; background and prefs merge key by key (null clears a key). focus replaces the list. Set onboarded true when the get_started interview is finished.',
      inputSchema: {
        display_name: z.string().max(80).nullable().optional(),
        about: z.string().max(2000).nullable().optional().describe('Who they are and what they do'),
        background: z
          .object({ math: Level.nullable(), coding: Level.nullable(), ml: Level.nullable(), physics: Level.nullable(), notes: z.string().max(2000).nullable() })
          .partial()
          .catchall(z.union([Level, z.string().max(500), z.null()]))
          .optional()
          .describe('Comfort per subject, plus free-text notes'),
        goals: z.string().max(2000).nullable().optional(),
        focus: Focus.optional().describe('Courses, chapters, topics or subjects, most important first'),
        minutes_per_day: z.number().int().min(5).max(600).nullable().optional(),
        days_per_week: z.number().int().min(1).max(7).nullable().optional(),
        timezone: z.string().max(60).nullable().optional().describe('IANA name, e.g. Asia/Kolkata'),
        prefs: Prefs.optional(),
        onboarded: z.boolean().optional(),
      },
    },
    guard(async (args) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const focus = args.focus?.map((f) => ({ ...f, id: knownTarget(index, f.id, ['course', 'chapter', 'topic', 'subject']).id }));
      if (args.timezone) {
        try {
          new Intl.DateTimeFormat('en', { timeZone: args.timezone });
        } catch {
          throw new UserError(`Unknown time zone "${args.timezone}". Use an IANA name such as Asia/Kolkata or Europe/London.`);
        }
      }
      const profile = await store.updateProfile({ ...args, focus } as never);
      return ok({ profile, teaching_notes: teachingNotes(profile) }, 'Saved.');
    }),
  );

  server.registerTool(
    'create_project',
    {
      title: 'Create a project',
      description:
        'A learning project: something the learner is building, researching, writing or preparing for, the chapters or courses it needs, and the tools they use. make_plan saves a plan for it (strategy and depth from their prefs). Tag notes with the returned note_tag to file them under the project.',
      inputSchema: {
        title: z.string().min(1).max(120),
        summary: z.string().max(2000).optional(),
        kind: ProjectKind.optional(),
        targets: z.array(z.string()).max(30).optional().describe('Chapter, topic, course or subject ids it needs'),
        tools: z.array(z.string().max(60)).max(30).optional().describe('What they build with: Python, PyTorch, Colab, LaTeX...'),
        links: z.array(Link).max(20).optional().describe('Repo, doc, paper or dataset links'),
        due: z.string().max(30).optional().describe('ISO date'),
        make_plan: z.boolean().optional(),
        activate_plan: z.boolean().optional().describe('Make that plan the active one (default false)'),
      },
    },
    guard(async (args) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const targets = checkTargets(index, args.targets ?? [], ['chapter', 'topic', 'course', 'subject']);
      let p = await store.createProject({ title: args.title, summary: args.summary, kind: args.kind, targets, tools: args.tools, links: args.links, due: args.due });
      if (args.make_plan) p = await makeProjectPlan(ctx, store, index, p, !!args.activate_plan);
      return ok(await projectDetail(ctx, store, index, p), `Project "${p.title}" created.`);
    }),
  );

  server.registerTool(
    'list_projects',
    {
      title: 'My projects',
      description: 'The learner’s projects, active first, with progress through the chapters each needs.',
      inputSchema: { include_archived: z.boolean().optional() },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ include_archived }) => {
      const { store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const projects = await store.listProjects({ includeArchived: include_archived });
      const out = [];
      for (const p of projects) {
        const d = await projectDetail(ctx, store, index, p);
        out.push({ slug: p.slug, title: p.title, kind: p.kind, status: p.status, due: p.due, tools: p.tools, progress: d.progress, next: d.next[0] ?? null });
      }
      return ok({ projects: out });
    }),
  );

  server.registerTool(
    'get_project',
    {
      title: 'Project details',
      description: 'One project: its targets, tools and links, progress, the next chapters to study for it, its notes (tagged project:<slug>) and its plan.',
      inputSchema: { project: z.string().describe('Slug or id') },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ project }) => {
      const { store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const p = await store.getProject(project);
      if (!p) throw new UserError(`No project "${project}". list_projects shows yours.`);
      return ok(await projectDetail(ctx, store, index, p));
    }),
  );

  server.registerTool(
    'update_project',
    {
      title: 'Update a project',
      description: 'Change a project: title, summary, status (active, paused, done, archived), targets (add or remove), tools, links, due date, or (re)make its plan.',
      inputSchema: {
        project: z.string().describe('Slug or id'),
        title: z.string().min(1).max(120).optional(),
        summary: z.string().max(2000).nullable().optional(),
        kind: ProjectKind.optional(),
        status: z.enum(['active', 'paused', 'done', 'archived']).optional(),
        add_targets: z.array(z.string()).max(30).optional(),
        remove_targets: z.array(z.string()).max(30).optional(),
        tools: z.array(z.string().max(60)).max(30).optional().describe('Replaces the list'),
        links: z.array(Link).max(20).optional().describe('Replaces the list'),
        due: z.string().max(30).nullable().optional(),
        make_plan: z.boolean().optional().describe('Save a fresh plan for the current targets'),
        activate_plan: z.boolean().optional(),
      },
    },
    guard(async (args) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const cur = await store.getProject(args.project);
      if (!cur) throw new UserError(`No project "${args.project}". list_projects shows yours.`);
      const add = checkTargets(index, args.add_targets ?? [], ['chapter', 'topic', 'course', 'subject']);
      const remove = new Set(args.remove_targets ?? []);
      const targets = [...new Set([...cur.targets.filter((t) => !remove.has(t)), ...add])];
      let p = await store.updateProject(cur.id, {
        title: args.title,
        summary: args.summary,
        kind: args.kind,
        status: args.status,
        targets,
        tools: args.tools,
        links: args.links,
        due: args.due,
      });
      if (args.make_plan) p = await makeProjectPlan(ctx, store, index, p, !!args.activate_plan);
      return ok(await projectDetail(ctx, store, index, p), 'Saved.');
    }),
  );
};
