import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { Env } from '../env';
import { chapterOf, kindOf, resolveId, view } from '../graph/planner';
import type { GraphSource } from '../graph/source';
import type { GraphIndex } from '../graph/types';
import type { UserStore } from '../store/user-store';
import type { User } from '../store/users';
import { UserError } from '../util';

export interface Ctx {
  env: Env;
  graph: GraphSource;
  /** null on the public endpoint. */
  user: User | null;
  store: UserStore | null;
  /** Revokes and lists OAuth grants; only set when signed in. */
  grants?: {
    list(): Promise<{ id: string; clientId: string; clientName?: string; createdAt: number; scope: string[] }[]>;
    revoke(grantId: string): Promise<void>;
  };
}

export function signedIn(ctx: Ctx): { user: User; store: UserStore } {
  if (!ctx.user || !ctx.store) throw new UserError('This tool needs sign-in. Connect to the /mcp endpoint of this server (not /public/mcp) and sign in with GitHub.');
  return { user: ctx.user, store: ctx.store };
}

export function maintainer(ctx: Ctx) {
  const s = signedIn(ctx);
  if (s.user.role !== 'maintainer') throw new UserError('Only maintainers can use this tool.');
  return s;
}

export function ok(data: unknown, text?: string): CallToolResult {
  const json = JSON.stringify(data, null, 2);
  return {
    content: [{ type: 'text', text: text ? `${text}\n\n${json}` : json }],
    structuredContent: data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : { result: data },
  };
}

export function fail(message: string): CallToolResult {
  return { content: [{ type: 'text', text: message }], isError: true };
}

/** Wraps a tool handler: learner-facing errors come back as tool errors, others are logged. */
export function guard<A>(fn: (args: A) => Promise<CallToolResult>) {
  return async (args: A): Promise<CallToolResult> => {
    try {
      return await fn(args);
    } catch (e) {
      if (e instanceof UserError) return fail(e.message);
      if (e && typeof e === 'object' && 'issues' in e) return fail(`Invalid input: ${(e as unknown as Error).message}`);
      console.error('tool error', e);
      return fail('Something went wrong on the server. The error was logged.');
    }
  };
}

export type Register = (server: McpServer, ctx: Ctx) => void;

/** Resolves aliases and checks the id is a known chapter, topic, course or subject/area. */
export function knownTarget(index: GraphIndex, raw: string, allow: ('chapter' | 'topic' | 'course' | 'subject' | 'inbox')[] = ['chapter', 'topic', 'course', 'subject', 'inbox']) {
  const id = resolveId(index, raw);
  if (id === 'inbox' && allow.includes('inbox')) return { id, kind: 'inbox' as const };
  const kind = kindOf(index, id);
  if (kind === 'unknown' || !allow.includes(kind)) {
    const near = suggest(index, raw);
    throw new UserError(`Unknown ${allow.filter((a) => a !== 'inbox').join(' or ')} id "${raw}".${near.length ? ` Did you mean: ${near.join(', ')}?` : ''}`);
  }
  return { id, kind };
}

export function requireChapter(index: GraphIndex, raw: string) {
  const id = chapterOf(resolveId(index, raw));
  if (!view(index).chapters.has(id)) knownTarget(index, raw, ['chapter']);
  return id;
}

function suggest(index: GraphIndex, raw: string) {
  const words = raw.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return index.chapters
    .map((c) => ({ id: c.id, s: words.filter((w) => c.id.includes(w) || c.title.toLowerCase().includes(w)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.id);
}

export function pageUrl(env: Env, id: string) {
  const chapter = chapterOf(id);
  const anchor = id.includes('#') ? `#${id.split('#')[1]}` : '';
  return `${env.SITE_URL.replace(/\/$/, '')}/${chapter}/${anchor}`;
}
