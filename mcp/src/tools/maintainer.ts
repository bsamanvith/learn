// Maintainer tools (4): propose_chapter, add_edge, validate, propose_subject. They open pull requests on
// a new branch and never push to main or merge. Plus manage_invites (an account tool for maintainers).
import * as lib from '@learn/graph';
import YAML from 'yaml';
import { z } from 'zod';
import { requireRepo, RepoClient } from '../github';
import { chapterOf, findCycle, kindOf, resolveId, validateIndex } from '../graph/planner';
import { addInvite, listInvites, removeInvite, setRole } from '../store/users';
import { shortId, UserError } from '../util';
import { type Ctx, guard, maintainer, ok, type Register } from './context';

const chapterPath = (id: string) => `curriculum/chapters/${id}/chapter.yaml`;
const EdgeKind = z.enum(['requires', 'helps', 'applies', 'generalises', 'contrasts', 'history']);

function prBody(ctx: Ctx, what: string) {
  return `${what}\n\nProposed through the learn MCP server by @${ctx.user!.login}. Run \`pnpm validate\` in CI before merging.`;
}

function zodMessage(e: z.ZodError) {
  return e.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; ');
}

export const registerMaintainer: Register = (server, ctx) => {
  server.registerTool(
    'propose_chapter',
    {
      title: 'Propose a chapter',
      description: 'Maintainers: write a planned chapter stub (chapter.yaml) on a new branch and open a pull request. Never touches main.',
      inputSchema: {
        id: z.string().describe('subject/area/slug, e.g. physics/quantum/spin'),
        title: z.string().min(1),
        idea: z.string().min(1).describe('The one-idea sentence'),
        level: z.enum(['core', 'deeper', 'frontier']),
        minutes: z.number().int().positive().optional(),
        topics: z.array(z.object({ anchor: z.string(), title: z.string(), statement: z.string() })).min(1),
        requires: z.array(z.object({ to: z.string(), why: z.string(), depth: z.enum(['D1', 'D2', 'D3']).optional() })).optional(),
      },
      annotations: { openWorldHint: true },
    },
    guard(async (a) => {
      maintainer(ctx);
      const index = await ctx.graph.index();
      if (kindOf(index, a.id) !== 'unknown') throw new UserError(`${a.id} already exists.`);
      for (const r of a.requires ?? []) if (!['chapter', 'topic'].includes(kindOf(index, r.to))) throw new UserError(`requires: unknown id ${r.to}`);
      const record = {
        id: a.id,
        title: a.title,
        idea: a.idea,
        level: a.level,
        depths: ['D1', 'D2'],
        minutes: a.minutes ?? 120,
        status: 'planned',
        topics: a.topics,
        ...(a.requires?.length ? { requires: a.requires.map((r) => ({ ...r, to: resolveId(index, r.to) })) } : {}),
      };
      const parsed = lib.Chapter.safeParse(record);
      if (!parsed.success) throw new UserError(`Not a valid chapter: ${zodMessage(parsed.error)}`);
      const repo = requireRepo(ctx.env);
      if (await repo.getFile(chapterPath(a.id))) throw new UserError(`${chapterPath(a.id)} already exists on main.`);
      const pr = await repo.openPullRequest({
        branch: `mcp/chapter-${a.id.split('/').at(-1)}-${shortId().slice(0, 6)}`,
        title: `Propose chapter ${a.id}`,
        message: `Propose chapter ${a.id}`,
        body: prBody(ctx, `A planned stub for **${a.title}**: ${a.idea}`),
        files: [{ path: chapterPath(a.id), content: `# Proposed through the learn MCP server.\n${YAML.stringify(parsed.data)}` }],
      });
      return ok({ pull_request: pr.html_url, number: pr.number, path: chapterPath(a.id) });
    }),
  );

  server.registerTool(
    'add_edge',
    {
      title: 'Add an edge',
      description:
        'Maintainers: add a typed edge (from = prerequisite or earlier idea, to = dependent) with a reason, in the right chapter.yaml, on a new branch with a pull request. Refuses a requires edge that would make a cycle.',
      inputSchema: {
        from: z.string(),
        to: z.string(),
        type: EdgeKind,
        why: z.string().min(1),
        depth: z.enum(['D1', 'D2', 'D3']).optional(),
      },
      annotations: { openWorldHint: true },
    },
    guard(async (a) => {
      maintainer(ctx);
      const index = await ctx.graph.index();
      for (const id of [a.from, a.to]) if (!['chapter', 'topic'].includes(kindOf(index, id))) throw new UserError(`Unknown chapter or topic ${id}`);
      const from = resolveId(index, a.from);
      const to = resolveId(index, a.to);
      if (chapterOf(from) === chapterOf(to)) throw new UserError('Both ends are in the same chapter.');
      if (a.type === 'requires') {
        const cycle = findCycle(index, { from, to });
        if (cycle) throw new UserError(`That would make a requires cycle: ${cycle.join(' -> ')}`);
      }
      // chapter.yaml lists edges in the dependent chapter, `to` naming the other end; applies_in is the exception.
      const host = a.type === 'applies' ? chapterOf(from) : chapterOf(to);
      const other = a.type === 'applies' ? to : from;
      const key = a.type === 'applies' ? 'applies_in' : a.type;
      const repo = requireRepo(ctx.env);
      const file = await repo.getFile(chapterPath(host));
      if (!file) throw new UserError(`${chapterPath(host)} is not on main.`);
      const doc = YAML.parseDocument(file.content);
      const entries = ((doc.get(key) as YAML.YAMLSeq | undefined)?.toJSON?.() ?? []) as { to: string }[];
      if (entries.some((e) => e.to === other)) throw new UserError(`${host} already lists ${other} under ${key}.`);
      const entry = { to: other, why: a.why, ...(a.depth ? { depth: a.depth } : {}) };
      if (doc.has(key)) (doc.get(key) as YAML.YAMLSeq).add(doc.createNode(entry));
      else doc.set(key, doc.createNode([entry]));
      const parsed = lib.Chapter.safeParse(doc.toJSON());
      if (!parsed.success) throw new UserError(`The edited chapter would not validate: ${zodMessage(parsed.error)}`);
      const pr = await repo.openPullRequest({
        branch: `mcp/edge-${shortId().slice(0, 8)}`,
        title: `Add ${a.type} edge ${from} → ${to}`,
        message: `Add ${a.type} edge ${from} -> ${to}`,
        body: prBody(ctx, `**${from}** → **${to}** (${a.type}${a.depth ? `, ${a.depth}` : ''})\n\nWhy: ${a.why}`),
        files: [{ path: chapterPath(host), content: doc.toString() }],
      });
      return ok({ pull_request: pr.html_url, number: pr.number, file: chapterPath(host) });
    }),
  );

  server.registerTool(
    'validate',
    {
      title: 'Validate the graph',
      description: 'Maintainers: check the published graph for dangling ids, requires cycles and unknown course milestones, and list the open pull requests this server opened.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    guard(async () => {
      maintainer(ctx);
      const index = await ctx.graph.index();
      const result = validateIndex(index);
      const repo = RepoClient.from(ctx.env);
      const pulls = repo ? (await repo.listOpenPulls()).filter((p) => p.head.ref.startsWith('mcp/')).map((p) => ({ number: p.number, title: p.title, url: p.html_url })) : null;
      return ok({ version: index.version, chapters: index.chapters.length, edges: index.edges.length, ...result, open_proposals: pulls });
    }),
  );

  server.registerTool(
    'propose_subject',
    {
      title: 'Propose a subject or area',
      description: 'Maintainers: register a new subject (no parent) or an area under an existing subject or area in curriculum/subjects.yaml, on a new branch with a pull request.',
      inputSchema: {
        id: z.string().describe('The local slug, e.g. cardiology'),
        title: z.string().min(1),
        parent: z.string().optional().describe('Existing subject or area id, e.g. biology/physiology'),
        colour: z.string().optional().describe('Hex colour for a new subject, e.g. #0f766e'),
        tagline: z.string().optional(),
        blurb: z.string().optional(),
      },
      annotations: { openWorldHint: true },
    },
    guard(async (a) => {
      maintainer(ctx);
      const repo = requireRepo(ctx.env);
      if (!lib.slugRe.test(a.id)) throw new UserError('id must be lowercase kebab-case, one segment');
      const file = await repo.getFile('curriculum/subjects.yaml');
      if (!file) throw new UserError('curriculum/subjects.yaml is not on main yet.');
      const doc = YAML.parseDocument(file.content);
      const data = doc.toJSON() as { subjects: { id: string; areas?: { id: string; areas?: unknown[] }[] }[] };
      let fullId: string;
      if (!a.parent) {
        if (!a.colour) throw new UserError('A new subject needs a colour.');
        if (data.subjects.some((s) => s.id === a.id)) throw new UserError(`Subject ${a.id} exists.`);
        (doc.get('subjects') as YAML.YAMLSeq).add(doc.createNode({ id: a.id, title: a.title, ...(a.tagline ? { tagline: a.tagline } : {}), colour: a.colour, areas: [] }));
        fullId = a.id;
      } else {
        const path = a.parent.split('/');
        const subjects = doc.get('subjects') as YAML.YAMLSeq<YAML.YAMLMap>;
        let node = subjects.items.find((s) => s.get('id') === path[0]);
        if (!node) throw new UserError(`No subject ${path[0]}`);
        for (const seg of path.slice(1)) {
          const areas = node.get('areas') as YAML.YAMLSeq<YAML.YAMLMap> | undefined;
          node = areas?.items.find((x) => x.get('id') === seg);
          if (!node) throw new UserError(`No area ${a.parent}`);
        }
        let areas = node.get('areas') as YAML.YAMLSeq<YAML.YAMLMap> | undefined;
        if (!areas) {
          node.set('areas', doc.createNode([]));
          areas = node.get('areas') as YAML.YAMLSeq<YAML.YAMLMap>;
        }
        if (areas.items.some((x) => x.get('id') === a.id)) throw new UserError(`${a.parent}/${a.id} exists.`);
        areas.add(doc.createNode({ id: a.id, title: a.title, ...(a.blurb ? { blurb: a.blurb } : {}) }));
        fullId = `${a.parent}/${a.id}`;
      }
      const parsed = lib.Subjects.safeParse(doc.toJSON());
      if (!parsed.success) throw new UserError(`subjects.yaml would not validate: ${zodMessage(parsed.error)}`);
      const pr = await repo.openPullRequest({
        branch: `mcp/subject-${a.id}-${shortId().slice(0, 6)}`,
        title: `Register ${a.parent ? 'area' : 'subject'} ${fullId}`,
        message: `Register ${fullId}`,
        body: prBody(ctx, `Adds **${a.title}** (\`${fullId}\`) to curriculum/subjects.yaml.`),
        files: [{ path: 'curriculum/subjects.yaml', content: doc.toString() }],
      });
      return ok({ pull_request: pr.html_url, number: pr.number, id: fullId });
    }),
  );

  server.registerTool(
    'manage_invites',
    {
      title: 'Manage the invite list',
      description: 'Maintainers: list, add or remove invites (an email or @github-login), or change a signed-up user\'s role.',
      inputSchema: {
        action: z.enum(['list', 'add', 'remove', 'set_role']),
        who: z.string().optional().describe('email or @login'),
        role: z.enum(['learner', 'maintainer']).optional(),
        note: z.string().max(200).optional(),
      },
    },
    guard(async (a) => {
      const { user } = maintainer(ctx);
      const db = ctx.env.DB;
      if (a.action === 'list') return ok({ invites: await listInvites(db) });
      if (!a.who) throw new UserError('Give who: an email or @login.');
      if (a.action === 'add') return ok({ invited: await addInvite(db, a.who, a.role ?? 'learner', user.login, a.note), role: a.role ?? 'learner' });
      if (a.action === 'remove') return ok({ removed: await removeInvite(db, a.who) });
      if (!a.role) throw new UserError('set_role needs a role.');
      await setRole(db, a.who, a.role);
      return ok({ login: a.who, role: a.role });
    }),
  );
};
