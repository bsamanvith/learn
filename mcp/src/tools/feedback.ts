// Feedback on lessons (2 tools): suggest_feedback files a GitHub issue carrying the target id;
// my_feedback follows its status. Nothing a learner sends changes a lesson directly.
import { z } from 'zod';
import { RepoClient } from '../github';
import { type Ctx, guard, knownTarget, ok, pageUrl, type Register, signedIn } from './context';

export const Kind = z.enum(['error', 'unclear', 'missing-prerequisite', 'suggestion', 'better-explanation']);

export async function fileFeedback(ctx: Ctx, a: { target: string; kind: z.infer<typeof Kind>; body: string; proposed_text?: string }) {
  const { store } = signedIn(ctx);
  await store.rateLimit('feedback', 20, 86400);
  const index = await ctx.graph.index();
  const target = knownTarget(index, a.target, ['chapter', 'topic', 'course', 'subject']).id;
  const id = await store.addFeedback(target, a.kind, a.body, a.proposed_text ?? null);
  const repo = RepoClient.from(ctx.env);
  let issue: { number: number; html_url: string } | null = null;
  if (repo) {
    const body = [
      `**Target:** \`${target}\``,
      `**Kind:** ${a.kind}`,
      `**Page:** ${pageUrl(ctx.env, target)}`,
      '',
      a.body,
      ...(a.proposed_text ? ['', '**Proposed text:**', '', a.proposed_text] : []),
      '',
      `<!-- learn-feedback: ${id} -->`,
      '_Filed through the learn MCP server on behalf of a signed-in learner._',
    ].join('\n');
    try {
      issue = await repo.createIssue(`[${a.kind}] ${target}: ${a.body.split('\n')[0].slice(0, 80)}`, body, ['feedback', `feedback:${a.kind}`]);
      await store.setFeedbackIssue(id, issue.number, issue.html_url);
    } catch (e) {
      console.error('issue creation failed', e);
    }
  }
  return { id, target, kind: a.kind, status: issue ? 'open' : 'queued', issue_url: issue?.html_url ?? null };
}

export const registerFeedback: Register = (server, ctx: Ctx) => {
  server.registerTool(
    'suggest_feedback',
    {
      title: 'Send feedback on a lesson',
      description:
        'Report an error, something unclear, a missing prerequisite, a suggestion, or a better explanation (with proposed text) on any chapter, topic, course or subject. It becomes a GitHub issue that the maintainers triage; follow it with my_feedback.',
      inputSchema: {
        target: z.string().describe('Chapter, topic, course or subject id'),
        kind: Kind,
        body: z.string().min(10).max(10000).describe('What is wrong or could be better, and where (slide, paragraph, equation)'),
        proposed_text: z.string().max(20000).optional().describe('For better-explanation: your proposed wording'),
      },
      annotations: { openWorldHint: true },
    },
    guard(async (a) => {
      const r = await fileFeedback(ctx, a);
      return ok(r, r.issue_url ? `Filed as an issue: ${r.issue_url}` : 'Saved. It will be filed as a GitHub issue once the server has its GitHub token.');
    }),
  );

  server.registerTool(
    'my_feedback',
    {
      title: 'My feedback',
      description: 'Feedback you have sent and its status (queued, open, closed, accepted), refreshed from GitHub.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    guard(async () => {
      const { store } = signedIn(ctx);
      const items = await store.listFeedback();
      const repo = RepoClient.from(ctx.env);
      if (repo) {
        let refreshed = 0;
        for (const f of items) {
          if (f.status !== 'open' || !f.issue_number || refreshed >= 10) continue;
          refreshed++;
          try {
            const issue = await repo.getIssue(f.issue_number);
            if (issue && issue.state === 'closed') {
              f.status = issue.state_reason === 'completed' ? 'accepted' : 'closed';
              await store.setFeedbackStatus(f.id, f.status);
            }
          } catch (e) {
            console.warn('issue refresh failed', e);
          }
        }
      }
      return ok({ feedback: items });
    }),
  );
};
