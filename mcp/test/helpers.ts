import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { env } from 'cloudflare:test';
import type { Env } from '../src/env';
import { graphSource } from '../src/graph/source';
import { buildServer } from '../src/mcp';
import { UserStore } from '../src/store/user-store';
import { getUser, signInFromGithub } from '../src/store/users';
import type { Ctx } from '../src/tools/context';

export const testEnv = env as unknown as Env;

let n = 1000;
/** Creates a signed-up user (invited by login) and returns them. */
export async function makeUser(login: string, role: 'learner' | 'maintainer' = 'learner') {
  await testEnv.DB.prepare(`INSERT OR REPLACE INTO invites (who, role, created_at) VALUES (?, ?, ?)`).bind(`@${login}`, role, new Date().toISOString()).run();
  const user = await signInFromGithub(testEnv, { id: n++, login, name: login, emails: [] });
  if (!user) throw new Error('not invited');
  return user;
}

export async function ctxFor(userId: string | null): Promise<Ctx> {
  if (!userId) return { env: testEnv, graph: graphSource(testEnv), user: null, store: null };
  const user = (await getUser(testEnv.DB, userId))!;
  return { env: testEnv, graph: graphSource(testEnv), user, store: new UserStore(testEnv.DB, user.id) };
}

/** An MCP client talking to a server built for this user, in memory. */
export async function clientFor(userId: string | null, opts: { public?: boolean } = {}) {
  const ctx = await ctxFor(userId);
  const server = buildServer(ctx, { public: opts.public ?? !userId });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  const client = new Client({ name: 'test', version: '1' });
  await client.connect(b);
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = (await client.callTool({ name, arguments: args })) as { content: { text: string }[]; isError?: boolean; structuredContent?: Record<string, unknown> };
    return { error: r.isError ? r.content[0].text : null, data: r.structuredContent as any, text: r.content[0]?.text };
  };
  return { client, call, ctx };
}
