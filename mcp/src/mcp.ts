// Builds the MCP server for one request (stateless Streamable HTTP: no sessions to keep).
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { chapterOf, planPath, view } from './graph/planner';
import { registerAccount } from './tools/account';
import { type Ctx, requireChapter } from './tools/context';
import { chapterSummary, registerExplore } from './tools/explore';
import { registerFeedback } from './tools/feedback';
import { registerMaintainer } from './tools/maintainer';
import { registerNotes } from './tools/notes';
import { registerPlan } from './tools/plan';
import { registerPractice } from './tools/practice';
import { registerProfile } from './tools/profile';

/** Tools offered without sign-in on /public/mcp. */
export const PUBLIC_TOOLS = new Set(['search', 'fetch', 'get_chapter', 'get_topic', 'get_graph', 'explain_dependency', 'list_courses', 'get_paper', 'plan_path', 'get_exercises']);

export const INSTRUCTIONS = `This is "learn", a curriculum graph of chapters and topics (math, physics, computing, ML up to recent papers) with typed edges: from = prerequisite, to = dependent.
Ids: chapter subject/area/slug (math/linalg/svd), topic chapter#anchor (math/linalg/svd#eckart-young), courses by slug.
Start with search, get_chapter or list_courses. For a signed-in learner, call get_profile first and follow its teaching_notes; if it has no finished profile, offer get_started (a short interview saved with update_profile). Learners can keep projects (create_project); tag project notes project:<slug>. Then: what_next, plan_path, todays_session, then log_session. Notes (add_note) attach to any id, private by default.
When quizzing, ask before revealing answers. Exams: start_exam, collect answers, get_rubric, grade fairly, record_result.`;

export function buildServer(ctx: Ctx, opts: { public: boolean }) {
  const server = new McpServer({ name: 'learn', version: '1.0.0' }, { instructions: INSTRUCTIONS, capabilities: { tools: {}, resources: {}, prompts: {} } });
  if (opts.public) {
    const register = server.registerTool.bind(server);
    (server as { registerTool: unknown }).registerTool = ((name: string, ...rest: unknown[]) =>
      PUBLIC_TOOLS.has(name) ? (register as (...a: unknown[]) => unknown)(name, ...rest) : undefined) as never;
  }
  registerExplore(server, ctx);
  registerPlan(server, ctx);
  registerNotes(server, ctx);
  registerFeedback(server, ctx);
  registerPractice(server, ctx);
  if (!opts.public) {
    registerProfile(server, ctx);
    registerAccount(server, ctx);
    if (ctx.user?.role === 'maintainer') registerMaintainer(server, ctx);
  }
  registerResources(server, ctx, opts.public);
  registerPrompts(server);
  return server;
}

function registerResources(server: McpServer, ctx: Ctx, isPublic: boolean) {
  const json = (uri: URL, data: unknown) => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(data, null, 2) }] });
  server.registerResource(
    'chapter',
    new ResourceTemplate('chapter://{+id}', {
      list: async () => {
        const index = await ctx.graph.index();
        return { resources: index.chapters.slice(0, 500).map((c) => ({ uri: `chapter://${c.id}`, name: c.title, description: c.idea, mimeType: 'application/json' })) };
      },
    }),
    { title: 'Chapter', description: 'A chapter record with its topics, edges and text extract' },
    async (uri, { id }) => {
      const index = await ctx.graph.index();
      return json(uri, await chapterSummary(ctx, index, requireChapter(index, String(id)), []));
    },
  );
  server.registerResource(
    'course',
    new ResourceTemplate('course://{id}', {
      list: async () => ({ resources: (await ctx.graph.index()).courses.map((c) => ({ uri: `course://${c.id}`, name: c.title, description: c.goal, mimeType: 'application/json' })) }),
    }),
    { title: 'Course', description: 'A course: goal, milestones and its flattened syllabus' },
    async (uri, { id }) => {
      const index = await ctx.graph.index();
      const course = view(index).courses.get(String(id));
      if (!course) throw new Error(`No course ${id}`);
      return json(uri, { ...course, syllabus: planPath(index, { targets: [course.id], strategy: (course.strategy as never) ?? 'just-in-time' }) });
    },
  );
  if (!isPublic) {
    server.registerResource(
      'notebook',
      new ResourceTemplate('notebook://{+id}', { list: undefined }),
      { title: 'Notebook', description: 'Your notes on a chapter (and its topics and slides)' },
      async (uri, { id }) => {
        if (!ctx.store) throw new Error('Sign in to read your notebook');
        const chapter = chapterOf(String(id));
        return json(uri, { chapter, notes: await ctx.store.listNotes({ target: chapter, limit: 200 }) });
      },
    );
  }
}

function registerPrompts(server: McpServer) {
  server.registerPrompt(
    'get-started',
    { title: 'Get started', description: 'Set up your learning profile: background, goals, focus, time, style and projects.' },
    () => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Set me up on learn. Call get_started. Ask me its questions one at a time, in your own words, and save each answer with update_profile (or create_project) before asking the next. Skip anything already answered. When we reach focus, show me the courses with their size and suggest one from my goals and background, saying why. At the end, summarise my profile, offer save_path for my focus course, set onboarded true, and show what_next.`,
          },
        },
      ],
    }),
  );
  server.registerPrompt(
    'study-session',
    { title: 'Study session', description: "Run today's 30-minute session: warm-up recall, pre-question, reading, checkpoint.", argsSchema: { minutes: z.string().optional() } },
    ({ minutes }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Run my study session${minutes ? ` (${minutes} minutes)` : ''}. Call todays_session. Ask each warm-up question one at a time and wait for my answer before revealing it; call record_answer for each. Give me the pre-question and wait for my guess. Then walk me through the sections, asking me to re-derive key equations before showing them. At the end, ask for my two-sentence checkpoint and confidence 1–5, and call log_session.`,
          },
        },
      ],
    }),
  );
  server.registerPrompt(
    'feynman-check',
    { title: 'Feynman check', description: 'You explain a chapter; Claude finds the gaps against the chapter text.', argsSchema: { chapter: z.string() } },
    ({ chapter }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Feynman check on ${chapter}. Fetch it with get_chapter. Ask me to explain its idea and each topic in plain words, one topic at a time. Compare what I say with the chapter's statements and text, and point out what is missing, vague or wrong, quoting the chapter. Don't explain before I have tried. If a gap is a question worth keeping, offer to save it with add_note kind question.`,
          },
        },
      ],
    }),
  );
  server.registerPrompt(
    'read-a-paper',
    { title: 'Read a paper', description: 'Walk a paper card, checking its prerequisite chapters first.', argsSchema: { paper: z.string().describe('Paper id or arXiv id') } },
    ({ paper }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Help me read ${paper}. Call get_paper. For each chapter it needs that I haven't done, quiz me briefly (quiz_me scope chapter) and fill any gap before we start. Then walk through the paper section by section: problem, idea, method, evidence, limits. Save my questions with add_note on the paper's main chapter.`,
          },
        },
      ],
    }),
  );
}

/** Answers one MCP HTTP request. */
export async function handleMcp(request: Request, ctx: Ctx, opts: { public: boolean }): Promise<Response> {
  if (request.method === 'GET' || request.method === 'DELETE') {
    // Stateless server: no server-initiated stream and no sessions to end.
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  const server = buildServer(ctx, opts);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    // The response body is fully built (JSON mode) before we close.
    queueMicrotask(() => void server.close());
  }
}
