// The whole sign-in round trip through the Worker, as Claude or ChatGPT would do it: register, authorize
// (consent page, then the local DEV_LOGIN stand-in for GitHub), exchange the code, call /mcp and /api.
import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { addInvite } from '../src/store/users';
import { testEnv } from './helpers';

const BASE = 'http://localhost:8787';
const REDIRECT = 'http://localhost:9999/callback';

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function signIn() {
  const reg = await SELF.fetch(`${BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_name: 'Test Assistant', redirect_uris: [REDIRECT], token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] }),
  });
  expect(reg.status).toBe(201);
  const { client_id } = (await reg.json()) as { client_id: string };

  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const q = new URLSearchParams({ response_type: 'code', client_id, redirect_uri: REDIRECT, code_challenge: challenge, code_challenge_method: 'S256', state: 'st4te', resource: `${BASE}/mcp` });
  const page = await SELF.fetch(`${BASE}/authorize?${q}`);
  expect(page.status).toBe(200);
  const html = await page.text();
  expect(html).toContain('Allow Test Assistant to use your learn notebook?');
  expect(html).toContain('This sends access to an app on your computer');
  expect(page.headers.get('X-Frame-Options')).toBe('DENY');
  const handle = html.match(/name="handle" value="([^"]+)"/)![1].replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
  const cookie = page.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

  const approve = await SELF.fetch(`${BASE}/authorize`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie },
    body: new URLSearchParams({ handle, decision: 'approve' }),
  });
  if (approve.status === 403) throw new Error(`not-invited: ${await approve.text()}`);
  expect(approve.status).toBe(302);
  const back = new URL(approve.headers.get('Location')!);
  expect(back.origin + back.pathname).toBe(REDIRECT);
  expect(back.searchParams.get('state')).toBe('st4te');
  const code = back.searchParams.get('code')!;

  const tok = await SELF.fetch(`${BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT, client_id, code_verifier: verifier, resource: `${BASE}/mcp` }),
  });
  expect(tok.status).toBe(200);
  const tokens = (await tok.json()) as { access_token: string; refresh_token: string; expires_in: number };
  expect(tokens.access_token).toBeTruthy();
  return { ...tokens, client_id };
}

const rpc = (token: string | null, body: unknown, path = '/mcp') =>
  SELF.fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });

describe('sign-in and protected endpoints', () => {
  it('discovery points clients at our authorization server', async () => {
    const unauth = await rpc(null, { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    expect(unauth.status).toBe(401);
    expect(unauth.headers.get('WWW-Authenticate')).toContain('resource_metadata');
    const prm = await SELF.fetch(`${BASE}/.well-known/oauth-protected-resource/mcp`);
    expect(((await prm.json()) as { resource: string }).resource).toBe(`${BASE}/mcp`);
    const as = await SELF.fetch(`${BASE}/.well-known/oauth-authorization-server`);
    const meta = (await as.json()) as Record<string, string>;
    expect(meta.authorization_endpoint).toBe(`${BASE}/authorize`);
    expect(meta.registration_endpoint).toBe(`${BASE}/register`);
  });

  it('signs in, calls MCP and the site API, refreshes, and revokes', async () => {
    const t = await signIn();
    const init = await rpc(t.access_token, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } });
    expect(init.status).toBe(200);
    const initBody = (await init.json()) as { result: { serverInfo: { name: string }; instructions: string } };
    expect(initBody.result.serverInfo.name).toBe('learn');
    const list = await rpc(t.access_token, { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    const tools = ((await list.json()) as { result: { tools: { name: string }[] } }).result.tools.map((x) => x.name);
    expect(tools).toContain('propose_chapter'); // DEV_LOGIN is bsamanvith, a maintainer
    const add = await rpc(t.access_token, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'add_note', arguments: { target: 'ml/llm/attention', body: 'From the round-trip test' } } });
    expect(((await add.json()) as { result: { isError?: boolean } }).result.isError).toBeFalsy();

    // Site API: CORS only for the site.
    const me = await SELF.fetch(`${BASE}/mcp/api/me`, { headers: { Authorization: `Bearer ${t.access_token}`, Origin: 'https://bsamanvith.github.io' } });
    expect(me.status).toBe(200);
    expect(me.headers.get('Access-Control-Allow-Origin')).toBe('https://bsamanvith.github.io');
    expect(((await me.json()) as { login: string }).login).toBe('bsamanvith');
    const prof = await SELF.fetch(`${BASE}/mcp/api/profile`, { headers: { Authorization: `Bearer ${t.access_token}` } });
    expect(((await prof.json()) as { login: string }).login).toBe('bsamanvith');
    expect(((await (await SELF.fetch(`${BASE}/mcp/api/projects`, { headers: { Authorization: `Bearer ${t.access_token}` } })).json()) as { projects: unknown[] }).projects).toEqual([]);
    const evil = await SELF.fetch(`${BASE}/mcp/api/notes?target=ml/llm/attention`, { headers: { Authorization: `Bearer ${t.access_token}`, Origin: 'https://evil.example' } });
    expect(evil.headers.get('Access-Control-Allow-Origin')).toBe('https://bsamanvith.github.io');
    expect(((await evil.json()) as { notes: unknown[] }).notes).toHaveLength(1);
    const post = await SELF.fetch(`${BASE}/mcp/api/notes`, { method: 'POST', headers: { Authorization: `Bearer ${t.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ target: 'math/linalg/svd#eckart-young', body: 'Margin note', locator: 'paragraph 2' }) });
    expect(post.status).toBe(201);
    const sync = await SELF.fetch(`${BASE}/mcp/api/progress/sync`, { method: 'POST', headers: { Authorization: `Bearer ${t.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ target: 'math/linalg/vectors', status: 'done' }, { target: 'bogus/x/y', status: 'done' }] }) });
    expect(((await sync.json()) as { applied: number }).applied).toBe(1);
    expect((await SELF.fetch(`${BASE}/mcp/api/me`)).status).toBe(401);

    // Refresh.
    const r = await SELF.fetch(`${BASE}/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.refresh_token, client_id: t.client_id }) });
    expect(r.status).toBe(200);
    const fresh = (await r.json()) as { access_token: string };
    expect((await rpc(fresh.access_token, { jsonrpc: '2.0', id: 4, method: 'tools/list', params: {} })).status).toBe(200);

    // connected_apps lists this client and can sign it out.
    const apps = await rpc(fresh.access_token, { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'connected_apps', arguments: {} } });
    const appList = ((await apps.json()) as { result: { structuredContent: { apps: { id: string; app: string }[] } } }).result.structuredContent.apps;
    const mine = appList.find((a) => a.app === 'Test Assistant')!;
    expect(mine).toBeTruthy();
    await rpc(fresh.access_token, { jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'connected_apps', arguments: { revoke: mine.id } } });
    expect((await rpc(fresh.access_token, { jsonrpc: '2.0', id: 7, method: 'tools/list', params: {} })).status).toBe(401);
  });

  it('sets up an invited learner, reads their saved chapter note and builds their plan over MCP', async () => {
    const login = 'fixture-first-learner';
    await addInvite(testEnv.DB, '@' + login, 'learner', 'local-test');
    const previous = testEnv.DEV_LOGIN;
    testEnv.DEV_LOGIN = login;
    let token: string;
    try {
      token = (await signIn()).access_token;
    } finally {
      testEnv.DEV_LOGIN = previous;
    }

    let id = 1;
    const call = async (name: string, args: Record<string, unknown> = {}) => {
      const res = await rpc(token, { jsonrpc: '2.0', id: id++, method: 'tools/call', params: { name, arguments: args } });
      expect(res.status).toBe(200);
      const body = await res.json() as { result: { isError?: boolean; structuredContent: Record<string, unknown> } };
      expect(body.result.isError, name).toBeFalsy();
      return body.result.structuredContent;
    };
    expect(await call('get_started')).toMatchObject({ stage: 'new', you: { login } });
    const target = 'ml/llm/attention';
    await call('update_profile', {
      display_name: 'Fixture learner', goals: 'Understand attention', focus: [{ id: target }],
      minutes_per_day: 25, prefs: { strategy: 'foundations-first' }, onboarded: true,
    });
    expect(await call('get_started')).toMatchObject({ stage: 'ready', profile: { display_name: 'Fixture learner' } });

    const body = 'Check why scaled dot products divide by the square root of the head dimension.';
    const note = await call('add_note', { target, body });
    expect(await call('list_notes', { target })).toMatchObject({ count: 1, notes: [{ id: note.id, target, body }] });

    const plan = await call('plan_path', { targets: [target] });
    expect(plan).toMatchObject({ strategy: 'foundations-first', chapters: 6 });
    expect(plan.items).toEqual(expect.arrayContaining([expect.objectContaining({ id: target })]));
    const saved = await call('save_path', { targets: [target], title: 'Attention study plan' });
    expect(await call('get_profile')).toMatchObject({ login, active_plan: { slug: saved.slug, goal: [target] } });
  });

  it('turns away someone not on the invite list', async () => {
    const original = testEnv.DEV_LOGIN;
    const env = testEnv as unknown as { DEV_LOGIN: string };
    env.DEV_LOGIN = 'stranger';
    try {
      // The Worker reads env per request; the binding object is shared with the test in this pool.
      await expect(signIn()).rejects.toThrow(/not-invited: [\s\S]*Not on the invite list[\s\S]*@stranger/);
    } finally {
      env.DEV_LOGIN = original!;
    }
  });

  it('serves read-only tools without sign-in on /public/mcp, and shared plans', async () => {
    const res = await rpc(null, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'plan_path', arguments: { targets: ['road-to-llms'] } } }, '/public/mcp');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { result: { structuredContent: { chapters: number } } };
    expect(body.result.structuredContent.chapters).toBe(6);
    expect((await SELF.fetch(`${BASE}/public/plans/p_nope`)).status).toBe(404);
    expect((await SELF.fetch(`${BASE}/`)).status).toBe(200);
  });
});
