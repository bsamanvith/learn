// Explore the curriculum (8 tools): search, fetch, get_chapter, get_topic, get_graph,
// explain_dependency, list_courses, get_paper. All work without sign-in; signed in, they add
// your status and notes.
import { z } from 'zod';
import { chapterOf, explainDependency, resolveId, view } from '../graph/planner';
import type { GraphIndex, IndexChapter } from '../graph/types';
import { ftsQuery } from '../store/user-store';
import { UserError } from '../util';
import { type Ctx, guard, knownTarget, ok, pageUrl, type Register, requireChapter } from './context';

const READ = { readOnlyHint: true, openWorldHint: false } as const;

interface Hit {
  id: string;
  kind: string;
  title: string;
  url: string;
  snippet: string;
  score: number;
}

function scoreText(words: string[], text: string) {
  const t = text.toLowerCase();
  return words.reduce((s, w) => s + (t.includes(w) ? (new RegExp(`\\b${w.replace(/[^a-z0-9]/g, '')}`).test(t) ? 2 : 1) : 0), 0);
}

export async function searchAll(ctx: Ctx, query: string, kinds: string[] | undefined, limit: number): Promise<Hit[]> {
  const index = await ctx.graph.index();
  const words = (query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length > 1);
  const want = (k: string) => !kinds?.length || kinds.includes(k);
  const hits = new Map<string, Hit>();
  const add = (h: Hit) => {
    const prev = hits.get(h.id);
    if (!prev || prev.score < h.score) hits.set(h.id, prev ? { ...h, score: h.score + prev.score / 2 } : h);
  };
  if (!words.length) return [];
  for (const c of index.chapters) {
    if (want('chapter')) {
      const s = scoreText(words, c.title) * 3 + scoreText(words, c.idea) + scoreText(words, c.id);
      if (s) add({ id: c.id, kind: 'chapter', title: c.title, url: pageUrl(ctx.env, c.id), snippet: c.idea, score: s });
    }
    if (want('topic')) {
      for (const t of c.topics) {
        const s = scoreText(words, t.title) * 3 + scoreText(words, t.anchor);
        if (s) add({ id: `${c.id}#${t.anchor}`, kind: 'topic', title: `${t.title} (${c.title})`, url: pageUrl(ctx.env, `${c.id}#${t.anchor}`), snippet: t.title, score: s });
      }
    }
  }
  if (want('course')) {
    for (const c of index.courses) {
      const s = scoreText(words, c.title) * 3 + scoreText(words, c.goal);
      if (s) add({ id: c.id, kind: 'course', title: c.title, url: `${ctx.env.SITE_URL}/courses/${c.id}/`, snippet: c.goal, score: s });
    }
  }
  if (want('paper')) {
    for (const p of index.papers) {
      const s = scoreText(words, p.title) * 3 + (p.arxiv && query.includes(p.arxiv) ? 10 : 0);
      if (s) add({ id: `paper:${p.id}`, kind: 'paper', title: p.title, url: p.arxiv ? `https://arxiv.org/abs/${p.arxiv}` : `${ctx.env.SITE_URL}/papers/${p.id}/`, snippet: p.arxiv ? `arXiv:${p.arxiv}` : '', score: s });
    }
  }
  // Full-text over chapter text and problems (filled by the sync job).
  if (want('chapter') || want('topic') || want('problem')) {
    try {
      const { results } = await ctx.env.DB.prepare(
        `SELECT id, kind, title, snippet(content_fts, 4, '', '', ' … ', 16) AS snip, bm25(content_fts) AS rank FROM content_fts WHERE content_fts MATCH ? ORDER BY rank LIMIT 30`,
      )
        .bind(ftsQuery(query))
        .all<{ id: string; kind: string; title: string; snip: string; rank: number }>();
      for (const r of results) {
        if (!want(r.kind)) continue;
        add({ id: r.id, kind: r.kind, title: r.title, url: pageUrl(ctx.env, r.id.split('/p')[0]), snippet: r.snip, score: Math.max(1, -r.rank) });
      }
    } catch (e) {
      console.warn('content search failed', e);
    }
  }
  if (ctx.store && want('note')) {
    for (const n of await ctx.store.listNotes({ query, limit: 20 })) {
      add({ id: `note:${n.id}`, kind: 'note', title: n.title ?? `${n.kind} on ${n.target}`, url: pageUrl(ctx.env, n.target), snippet: n.body.slice(0, 160), score: 4 });
    }
  }
  return [...hits.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

export function edgesOf(index: GraphIndex, chapterId: string) {
  const v = view(index);
  const title = (id: string) => v.chapters.get(chapterOf(id))?.title ?? id;
  return {
    needs: (v.allIn.get(chapterId) ?? []).map((e) => ({ id: e.from, title: title(e.from), type: e.type, at: e.to, depth: e.depth, why: e.why })),
    unlocks: (v.allOut.get(chapterId) ?? []).map((e) => ({ id: e.to, title: title(e.to), type: e.type, from: e.from, depth: e.depth, why: e.why })),
  };
}

export async function chapterSummary(ctx: Ctx, index: GraphIndex, id: string, parts: string[]) {
  const row = view(index).chapters.get(id)!;
  const rec = await ctx.graph.chapter(id);
  const out: Record<string, unknown> = {
    id,
    title: row.title,
    idea: row.idea,
    level: row.level,
    status: row.status,
    minutes: row.minutes,
    area: row.area,
    also_in: row.also_in,
    url: rec?.urls?.page ?? pageUrl(ctx.env, id),
    topics: (rec?.topics ?? row.topics).map((t) => ({ id: `${id}#${t.anchor}`, ...t })),
    edges: edgesOf(index, id),
  };
  const all = parts.length === 0;
  if (rec) {
    if (all || parts.includes('text') || parts.includes('tour')) out.extract = rec.extract;
    if (all || parts.includes('checks')) out.checks = rec.checks.map(({ a, ...q }) => q); // answers via quiz_me
    if (all || parts.includes('references')) out.references = rec.references;
    if (all || parts.includes('videos')) out.videos = rec.videos;
    if (all || parts.includes('fun_facts')) out.fun_facts = rec.fun_facts;
    if (all || parts.includes('exercises')) out.exercises = rec.problems.map((p) => ({ id: p.id, level: p.level, prompt: p.prompt }));
    out.urls = rec.urls;
  }
  if (ctx.store) {
    out.you = { progress: await ctx.store.progressOf(id), notes: await ctx.store.noteCount(id) };
  }
  return out;
}

/** Nodes and edges for a scope, small enough to reason over. */
export function subgraph(index: GraphIndex, opts: { scope: string; id?: string; depth?: number; mode?: string; reduce?: boolean }) {
  const v = view(index);
  let ids: Set<string>;
  const scope = opts.scope;
  if (scope === 'all') ids = new Set(index.chapters.map((c) => c.id));
  else if (scope === 'course') {
    const course = v.courses.get(opts.id ?? '');
    if (!course) throw new UserError(`Unknown course ${opts.id}`);
    ids = new Set(course.milestones.map((m) => chapterOf(resolveId(index, m))));
    // Include what the milestones require, so the course reads as a path.
    for (const e of index.edges) {
      if (e.type === 'requires' && ids.has(chapterOf(e.to))) ids.add(chapterOf(e.from));
    }
  } else if (scope === 'subject' || scope === 'area') {
    const p = opts.id ?? '';
    ids = new Set(index.chapters.filter((c) => c.id.startsWith(p + '/') || c.area === p || c.area.startsWith(p + '/') || c.also_in.some((a) => a === p || a.startsWith(p + '/'))).map((c) => c.id));
  } else {
    // neighbourhood: chapters within `depth` edges of id, any type, either direction.
    const start = chapterOf(resolveId(index, opts.id ?? ''));
    if (!v.chapters.has(start)) throw new UserError(`Unknown chapter ${opts.id}`);
    ids = new Set([start]);
    let frontierIds = [start];
    for (let d = 0; d < Math.min(opts.depth ?? 1, 4); d++) {
      const next: string[] = [];
      for (const n of frontierIds) {
        for (const e of [...(v.allOut.get(n) ?? []), ...(v.allIn.get(n) ?? [])]) {
          for (const m of [chapterOf(e.from), chapterOf(e.to)]) if (!ids.has(m)) (ids.add(m), next.push(m));
        }
      }
      frontierIds = next;
    }
  }
  const trunk = opts.mode;
  const inTrunk = (c: IndexChapter) => !trunk || c.id.startsWith(trunk + '/') || c.also_in.some((a) => a.startsWith(trunk));
  let edges = index.edges
    .map((e) => ({ ...e, from: resolveId(index, e.from), to: resolveId(index, e.to) }))
    .filter((e) => ids.has(chapterOf(e.from)) && ids.has(chapterOf(e.to)) && chapterOf(e.from) !== chapterOf(e.to));
  if (opts.reduce) edges = transitiveReduce(edges);
  const nodes = [...ids].map((id) => {
    const c = v.chapters.get(id)!;
    let role: string | undefined;
    if (trunk) {
      if (inTrunk(c)) role = 'trunk';
      else if (edges.some((e) => chapterOf(e.from) === id && e.type === 'requires' && inTrunk(v.chapters.get(chapterOf(e.to))!))) role = 'branch-in';
      else role = 'branch-out';
    }
    return { id, title: c.title, area: c.area, level: c.level, status: c.status, minutes: c.minutes, ...(role ? { role } : {}) };
  });
  if (nodes.length > 400) throw new UserError(`That scope has ${nodes.length} chapters; narrow it (an area, a course, or a neighbourhood).`);
  return { version: index.version, nodes, edges: edges.map(({ from, to, type, depth, why }) => ({ from, to, type, depth, why })) };
}

/** Hides requires edges A->C when A->...->C exists through other requires edges. Other types are kept. */
function transitiveReduce<E extends { from: string; to: string; type: string }>(edges: E[]): E[] {
  const req = edges.filter((e) => e.type === 'requires');
  const adj = new Map<string, Set<string>>();
  for (const e of req) {
    const a = chapterOf(e.from);
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(chapterOf(e.to));
  }
  const reachableWithout = (a: string, c: string) => {
    const stack = [...(adj.get(a) ?? [])].filter((b) => b !== c);
    const seen = new Set(stack);
    while (stack.length) {
      const n = stack.pop()!;
      if (n === c) return true;
      for (const m of adj.get(n) ?? []) if (!seen.has(m)) (seen.add(m), stack.push(m));
    }
    return false;
  };
  return edges.filter((e) => e.type !== 'requires' || !reachableWithout(chapterOf(e.from), chapterOf(e.to)));
}

export const registerExplore: Register = (server, ctx) => {
  server.registerTool(
    'search',
    {
      title: 'Search the curriculum',
      description:
        'Search chapters, topics, courses, papers, problems and (signed in) your own notes. Returns ranked hits with ids you can pass to fetch, get_chapter or get_topic.',
      inputSchema: {
        query: z.string().min(1).describe('Words to search for'),
        kinds: z.array(z.enum(['chapter', 'topic', 'course', 'paper', 'problem', 'note'])).optional().describe('Only these kinds'),
        limit: z.number().int().min(1).max(50).optional(),
      },
      annotations: READ,
    },
    guard(async ({ query, kinds, limit }) => {
      const hits = await searchAll(ctx, query, kinds, limit ?? 10);
      return ok({ results: hits.map(({ score, ...h }) => h) });
    }),
  );

  server.registerTool(
    'fetch',
    {
      title: 'Fetch a document',
      description: 'Fetch the full text of a search result by id: a chapter, topic, course, paper:<id> or note:<id>.',
      inputSchema: { id: z.string().min(1) },
      annotations: READ,
    },
    guard(async ({ id }) => {
      const index = await ctx.graph.index();
      if (id.startsWith('note:')) {
        if (!ctx.store) throw new UserError('Sign in to fetch notes.');
        const n = await ctx.store.getNote(id.slice(5));
        if (!n) throw new UserError(`No note ${id}`);
        return ok({ id, title: n.title ?? `${n.kind} on ${n.target}`, text: [n.body, n.answer ? `\nAnswer: ${n.answer}` : ''].join(''), url: pageUrl(ctx.env, n.target), metadata: { kind: n.kind, target: n.target, tags: n.tags } });
      }
      if (id.startsWith('paper:')) {
        const p = await ctx.graph.paper(id.slice(6));
        if (!p) throw new UserError(`No paper ${id}`);
        return ok({ id, title: p.title, text: `${p.title} (${p.authors.join(', ')}${p.year ? `, ${p.year}` : ''})\n\n${p.summary}\n\nNeeds: ${p.requires.join(', ')}`, url: p.url ?? '', metadata: { arxiv: p.arxiv } });
      }
      const course = view(index).courses.get(id);
      if (course) {
        return ok({ id, title: course.title, text: `${course.goal}\n\nMilestones:\n${course.milestones.map((m, i) => `${i + 1}. ${view(index).chapters.get(m)?.title ?? m} (${m})`).join('\n')}`, url: `${ctx.env.SITE_URL}/courses/${id}/`, metadata: { kind: 'course' } });
      }
      const target = knownTarget(index, id, ['chapter', 'topic']);
      const chapterId = chapterOf(target.id);
      const rec = await ctx.graph.chapter(chapterId);
      const row = view(index).chapters.get(chapterId)!;
      if (target.kind === 'topic') {
        const anchor = target.id.split('#')[1];
        const t = rec?.topics.find((x) => x.anchor === anchor);
        return ok({ id: target.id, title: `${t?.title ?? anchor} (${row.title})`, text: [t?.statement, rec?.extract?.[anchor]].filter(Boolean).join('\n\n'), url: pageUrl(ctx.env, target.id), metadata: { chapter: chapterId } });
      }
      const text = [
        `# ${row.title}`,
        row.idea,
        rec?.extract?.intro,
        ...(rec?.topics ?? []).map((t) => `## ${t.title}\n${t.statement}\n\n${rec?.extract?.[t.anchor] ?? ''}`),
      ]
        .filter(Boolean)
        .join('\n\n');
      return ok({ id: chapterId, title: row.title, text, url: rec?.urls?.page ?? pageUrl(ctx.env, chapterId), metadata: { level: row.level, status: row.status, minutes: row.minutes } });
    }),
  );

  server.registerTool(
    'get_chapter',
    {
      title: 'Get a chapter',
      description: 'A chapter record: idea, topics, what it needs and unlocks (with reasons), and optionally its text extract, checks, references, videos, fun facts and exercises. Signed in, adds your status and note count.',
      inputSchema: {
        id: z.string().describe('Chapter id, e.g. math/linalg/svd'),
        parts: z.array(z.enum(['meta', 'text', 'tour', 'checks', 'references', 'videos', 'fun_facts', 'exercises'])).optional().describe('Default: everything'),
      },
      annotations: READ,
    },
    guard(async ({ id, parts }) => {
      const index = await ctx.graph.index();
      return ok(await chapterSummary(ctx, index, requireChapter(index, id), parts ?? []));
    }),
  );

  server.registerTool(
    'get_topic',
    {
      title: 'Get a topic',
      description: 'One topic (chapter#anchor): its statement, text, edges, checks and videos, and (signed in) your notes on it.',
      inputSchema: { id: z.string().describe('Topic id, e.g. math/linalg/svd#eckart-young') },
      annotations: READ,
    },
    guard(async ({ id }) => {
      const index = await ctx.graph.index();
      const t = knownTarget(index, id, ['topic']);
      const chapterId = chapterOf(t.id);
      const anchor = t.id.split('#')[1];
      const rec = await ctx.graph.chapter(chapterId);
      const topic = rec?.topics.find((x) => x.anchor === anchor) ?? view(index).chapters.get(chapterId)!.topics.find((x) => x.anchor === anchor);
      const e = edgesOf(index, chapterId);
      const out: Record<string, unknown> = {
        id: t.id,
        chapter: { id: chapterId, title: view(index).chapters.get(chapterId)!.title },
        ...topic,
        text: rec?.extract?.[anchor] ?? null,
        url: pageUrl(ctx.env, t.id),
        needs: e.needs.filter((x) => x.at === t.id || x.at === chapterId),
        unlocks: e.unlocks.filter((x) => x.from === t.id),
        checks: (rec?.checks ?? []).filter((c) => c.topic === anchor).map(({ a, ...q }) => q),
        videos: (rec?.videos ?? []).filter((vd: { topic?: string }) => !vd.topic || vd.topic === anchor),
      };
      if (ctx.store) out.your_notes = await ctx.store.listNotes({ target: t.id, limit: 50 });
      return ok(out);
    }),
  );

  server.registerTool(
    'get_graph',
    {
      title: 'Get part of the graph',
      description:
        'Chapters and typed edges (from = prerequisite, to = dependent) for a subject, area, course, a neighbourhood of one chapter, or all. mode names a trunk subject and labels other chapters branch-in or branch-out. reduce hides requires edges implied by others.',
      inputSchema: {
        scope: z.enum(['subject', 'area', 'course', 'neighbourhood', 'all']),
        id: z.string().optional().describe('Subject/area id, course id, or chapter id for neighbourhood'),
        depth: z.number().int().min(1).max(4).optional().describe('Neighbourhood radius (default 1)'),
        mode: z.string().optional().describe('Trunk subject, e.g. math'),
        reduce: z.boolean().optional(),
      },
      annotations: READ,
    },
    guard(async (args) => ok(subgraph(await ctx.graph.index(), args))),
  );

  server.registerTool(
    'explain_dependency',
    {
      title: 'Explain a dependency',
      description: 'The chain of edges between two chapters or topics, each with its reason. Tells you whether "from" leads to "to" or the other way round.',
      inputSchema: { from: z.string(), to: z.string() },
      annotations: READ,
    },
    guard(async ({ from, to }) => {
      const index = await ctx.graph.index();
      knownTarget(index, from, ['chapter', 'topic']);
      knownTarget(index, to, ['chapter', 'topic']);
      const r = explainDependency(index, from, to);
      if (!r) return ok({ from, to, connected: false }, 'No chain of edges joins these two.');
      const v = view(index);
      return ok({
        from,
        to,
        connected: true,
        direction: r.direction,
        chain: r.path.map((e) => ({ from: e.from, from_title: v.chapters.get(chapterOf(e.from))?.title, to: e.to, to_title: v.chapters.get(chapterOf(e.to))?.title, type: e.type, why: e.why })),
      });
    }),
  );

  server.registerTool(
    'list_courses',
    {
      title: 'List courses',
      description: 'Published courses with goal, milestones, length, and (signed in) your progress through each.',
      inputSchema: {},
      annotations: READ,
    },
    guard(async () => {
      const index = await ctx.graph.index();
      const v = view(index);
      const done = ctx.store ? await ctx.store.doneSet() : null;
      const { planPath } = await import('../graph/planner');
      return ok({
        courses: index.courses.map((c) => {
          const full = planPath(index, { targets: [c.id] });
          const left = done ? planPath(index, { targets: [c.id], done }) : null;
          return {
            id: c.id,
            title: c.title,
            goal: c.goal,
            milestones: c.milestones.map((m) => ({ id: m, title: v.chapters.get(m)?.title ?? m })),
            chapters: full.items.length,
            hours: Math.round(full.totalMinutes / 6) / 10,
            ...(left ? { you: { chapters_left: left.items.length, hours_left: Math.round(left.totalMinutes / 6) / 10 } } : {}),
          };
        }),
      });
    }),
  );

  server.registerTool(
    'get_paper',
    {
      title: 'Get a paper card',
      description: 'A paper card (by id or arXiv id) with its summary and the chapters it needs, marking which you have done.',
      inputSchema: { id: z.string().describe('Paper id or arXiv id like 1706.03762') },
      annotations: READ,
    },
    guard(async ({ id }) => {
      const index = await ctx.graph.index();
      const bare = id.replace(/^paper:/, '').replace(/^arxiv:/i, '');
      const entry = index.papers.find((p) => p.id === bare || p.arxiv === bare);
      const paper = await ctx.graph.paper(entry?.id ?? bare);
      if (!paper) throw new UserError(`No paper card for ${id}. Search with kinds ["paper"] to find one.`);
      const done = ctx.store ? await ctx.store.doneSet() : new Set<string>();
      const v = view(index);
      return ok({
        ...paper,
        needs: paper.requires.map((r) => ({ id: r, title: v.chapters.get(chapterOf(r))?.title ?? r, done: ctx.store ? done.has(chapterOf(r)) : undefined })),
      });
    }),
  );
};


