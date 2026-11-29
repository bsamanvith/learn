// Account tools: export_my_data, delete_my_account, connected_apps.
import { z } from 'zod';
import type { Note } from '../store/user-store';
import { UserError } from '../util';
import { guard, ok, type Register, signedIn } from './context';

export function noteToMarkdown(n: Note) {
  const front: Record<string, unknown> = {
    id: n.id,
    kind: n.kind,
    target: n.target,
    ...(n.locator ? { locator: n.locator } : {}),
    ...(n.also.length ? { also: n.also } : {}),
    ...(n.tags.length ? { tags: n.tags } : {}),
    status: n.status,
    public: n.public,
    ...(n.url ? { url: n.url } : {}),
    created: n.created_at,
    updated: n.updated_at,
  };
  const yaml = Object.entries(front)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.map((x) => JSON.stringify(x)).join(', ')}]` : typeof v === 'string' ? JSON.stringify(v) : v}`)
    .join('\n');
  const answer = n.answer ? `\n\n## Answer\n\n${n.answer}${n.answer_sources.length ? `\n\nSources: ${n.answer_sources.join(', ')}` : ''}` : '';
  return `---\n${yaml}\n---\n\n${n.title ? `# ${n.title}\n\n` : ''}${n.body}${answer}\n`;
}

export function notePath(n: Note) {
  const dir = n.target === 'inbox' ? 'inbox' : n.target.split('#')[0];
  return `notebook/${dir}/${n.created_at.slice(0, 10)}-${n.id}.md`;
}

export const registerAccount: Register = (server, ctx) => {
  server.registerTool(
    'export_my_data',
    {
      title: 'Export my data',
      description: 'Everything the server keeps about you: notes (also as Markdown files), plans, progress, sessions, reviews, attempts and feedback.',
      inputSchema: { format: z.enum(['json', 'markdown']).optional().describe('markdown: notes as files with front matter, plus everything else as JSON') },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ format }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('export', 20, 3600);
      const data = await store.exportAll();
      if (format === 'markdown') {
        const { notes, ...rest } = data;
        return ok({ files: notes.map((n) => ({ path: notePath(n), content: noteToMarkdown(n) })), data: rest });
      }
      return ok(data);
    }),
  );

  server.registerTool(
    'delete_my_account',
    {
      title: 'Delete my account',
      description: 'Permanently delete your account and every note, plan and record, and sign out every connected app. Cannot be undone. Export first. confirm must be exactly "delete my account".',
      inputSchema: { confirm: z.string() },
      annotations: { destructiveHint: true },
    },
    guard(async ({ confirm }) => {
      const { store, user } = signedIn(ctx);
      if (confirm !== 'delete my account') throw new UserError('Nothing deleted. To delete, pass confirm: "delete my account".');
      if (ctx.grants) for (const g of await ctx.grants.list()) await ctx.grants.revoke(g.id);
      await store.deleteAccount();
      return ok({ deleted: user.login }, 'Your account and all its data are deleted.');
    }),
  );

  server.registerTool(
    'connected_apps',
    {
      title: 'Connected apps',
      description: 'The assistants and apps signed in as you (Claude, ChatGPT, the site). Pass revoke with a grant id to sign one out.',
      inputSchema: { revoke: z.string().optional() },
    },
    guard(async ({ revoke }) => {
      signedIn(ctx);
      if (!ctx.grants) throw new UserError('Not available here.');
      const grants = await ctx.grants.list();
      if (revoke) {
        if (!grants.some((g) => g.id === revoke)) throw new UserError(`No connected app ${revoke}`);
        await ctx.grants.revoke(revoke);
        return ok({ revoked: revoke });
      }
      return ok({ apps: grants.map((g) => ({ id: g.id, app: g.clientName ?? g.clientId, since: new Date(g.createdAt * 1000).toISOString(), scope: g.scope })) });
    }),
  );
};
