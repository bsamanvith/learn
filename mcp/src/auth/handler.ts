// The pages a person sees in the browser: the home page, the consent page ("Allow Claude to use your
// learn notebook?"), the GitHub sign-in round trip, and the not-invited page. The OAuth library does the
// protocol (discovery, registration, tokens); this file is the sign-in step in the middle.
import { AuthorizationError, authorizationErrorRedirect, CimdFetchError } from '@cloudflare/workers-oauth-provider';
import { Hono } from 'hono';
import { type Env, isLocal, type Props } from '../env';
import { graphSource } from '../graph/source';
import { handleMcp } from '../mcp';
import { signInFromGithub, type GithubIdentity, type User } from '../store/users';
import { escapeHtml as e } from '../util';
import { publicPlan } from '../api/routes';

const app = new Hono<{ Bindings: Env }>();

const page = (title: string, body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<style>
  :root { --paper:#fbf7ef; --ink:#2b2622; --muted:#6b625a; --accent:#c2410c; --rule:#e6dccb; }
  @media (prefers-color-scheme: dark) { :root { --paper:#1d1a17; --ink:#efe7da; --muted:#a79d90; --accent:#fb923c; --rule:#3a332c; } }
  body { margin:0; background:var(--paper); color:var(--ink); font:17px/1.55 Georgia, 'Iowan Old Style', serif; }
  main { max-width:34rem; margin:12vh auto; padding:0 16px; }
  h1 { font-weight:normal; font-size:1.7rem; margin:0 0 .5rem; }
  p { margin:.6rem 0; } .muted { color:var(--muted); font-size:.95rem; }
  .card { border:1px solid var(--rule); border-radius:10px; padding:1.1rem 1.25rem; margin:1.2rem 0; }
  .warn { border-color:var(--accent); }
  code { font:14px ui-monospace, Menlo, monospace; background:var(--rule); padding:.1rem .35rem; border-radius:4px; word-break:break-all; }
  button, .btn { font:inherit; font-size:1rem; border-radius:8px; padding:.6rem 1.1rem; border:1px solid var(--ink); background:var(--ink); color:var(--paper); cursor:pointer; text-decoration:none; display:inline-block; }
  button.secondary { background:transparent; color:var(--ink); }
  .row { display:flex; gap:.75rem; flex-wrap:wrap; margin-top:1rem; }
</style></head><body><main>${body}</main></body></html>`;

const html = (body: string, status = 200, headers?: Headers) => {
  const h = headers ?? new Headers();
  h.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(body, { status, headers: h });
};

app.get('/', (c) => {
  const mcp = `${c.env.PUBLIC_URL}/mcp`;
  return html(
    page(
      'learn: MCP server',
      `<h1>learn</h1>
       <p>The study companion for <a href="${e(c.env.SITE_URL)}">${e(c.env.SITE_URL.replace(/^https?:\/\//, ''))}</a>: search and plan the curriculum, keep notes on any chapter or topic, and practise, from Claude or ChatGPT.</p>
       <div class="card"><p><strong>Connect</strong>: add a custom connector with this URL, then sign in with GitHub.</p><p><code>${e(mcp)}</code></p>
       <p class="muted">Sign-in is by invitation for now. Without signing in, <code>${e(c.env.PUBLIC_URL)}/public/mcp</code> offers the read-only tools.</p></div>`,
    ),
  );
});

app.get('/health', (c) => c.json({ ok: true }));

app.post('/public/mcp', async (c) => handleMcp(c.req.raw, { env: c.env, graph: graphSource(c.env), user: null, store: null }, { public: true }));
app.on(['GET', 'DELETE'], '/public/mcp', () => new Response(null, { status: 405, headers: { Allow: 'POST' } }));
app.get('/public/plans/:id', (c) => publicPlan(c.env, c.req.param('id'), c.req.raw));

// ---------- the authorize step ----------

function renderAuthError(err: unknown) {
  if (err instanceof AuthorizationError && err.redirectTo) return Response.redirect(err.redirectTo, 302);
  if (err instanceof AuthorizationError || err instanceof CimdFetchError) {
    const message = err instanceof AuthorizationError ? err.description : 'This app could not be verified.';
    return html(page('Sign-in problem', `<h1>Sign-in problem</h1><p>${e(message ?? 'The request was not valid.')}</p><p class="muted">Start again from your app.</p>`), 400);
  }
  throw err;
}

app.get('/authorize', async (c) => {
  try {
    const oauth = c.env.OAUTH_PROVIDER;
    const request = await oauth.parseAuthRequest(c.req.raw);
    const details = await oauth.describeConsent(request);
    const consent = await oauth.beginConsent(request);
    const origin = details.clientDomain
      ? `Published by <strong>${e(details.clientDomain)}</strong>.`
      : 'This app registered itself, so its name is not verified.';
    const loopback = details.redirectIsLoopback
      ? `<p class="card warn"><strong>This sends access to an app on your computer.</strong> Continue only if you just started signing in from it.</p>`
      : '';
    const body = `<h1>Allow ${e(details.clientName)} to use your learn notebook?</h1>
      <p>${origin} Access goes to <strong>${e(details.redirectHost)}</strong>.</p>
      ${loopback}
      <div class="card"><p>It will be able to read the curriculum and, as you, read and write your notes, plans and progress, and send feedback.</p>
      <p class="muted">You sign in with GitHub next. We only ask GitHub for your name, login and email, never your code or repositories.</p></div>
      <form method="post" action="/authorize">
        <input type="hidden" name="handle" value="${e(consent.handle)}">
        <div class="row"><button name="decision" value="approve">Continue with GitHub</button>
        <button class="secondary" name="decision" value="deny">Cancel</button></div>
      </form>`;
    return html(page(`Allow ${details.clientName}?`, body), 200, consent.headers);
  } catch (err) {
    return renderAuthError(err);
  }
});

app.post('/authorize', async (c) => {
  try {
    const oauth = c.env.OAUTH_PROVIDER;
    const form = await c.req.raw.formData();
    const handle = String(form.get('handle') ?? '');
    if (form.get('decision') !== 'approve') {
      const denied = await oauth.denyConsent(c.req.raw, handle);
      return new Response(null, { status: 302, headers: denied.headers });
    }
    const approved = await oauth.approveConsent(c.req.raw, handle);

    // Local development: sign in as DEV_LOGIN without GitHub. Never active on a public URL.
    if (c.env.DEV_LOGIN && isLocal(c.env)) {
      const user = await signInFromGithub(c.env, { id: devGithubId(c.env.DEV_LOGIN), login: c.env.DEV_LOGIN, name: c.env.DEV_LOGIN, emails: [] });
      if (!user) return notInvited(c.env, authorizationErrorRedirect(approved.request, 'access_denied'), c.env.DEV_LOGIN);
      const { redirectTo } = await complete(c.env, approved.request, user);
      approved.headers.set('Location', redirectTo);
      return new Response(null, { status: 302, headers: approved.headers });
    }

    if (!c.env.GITHUB_CLIENT_ID || !c.env.GITHUB_CLIENT_SECRET) {
      return html(page('Not set up yet', '<h1>Not set up yet</h1><p>This server has no GitHub sign-in configured (GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET).</p>'), 503);
    }
    const verifier = randomString(48);
    const { state, headers } = await oauth.beginUpstream(approved.request, { data: { verifier }, headers: approved.headers });
    const gh = new URL('https://github.com/login/oauth/authorize');
    gh.searchParams.set('client_id', c.env.GITHUB_CLIENT_ID);
    gh.searchParams.set('redirect_uri', `${c.env.PUBLIC_URL}/callback`);
    gh.searchParams.set('scope', 'read:user user:email');
    gh.searchParams.set('state', state);
    gh.searchParams.set('code_challenge', await s256(verifier));
    gh.searchParams.set('code_challenge_method', 'S256');
    gh.searchParams.set('allow_signup', 'true');
    headers.set('Location', gh.toString());
    return new Response(null, { status: 302, headers });
  } catch (err) {
    return renderAuthError(err);
  }
});

app.get('/callback', async (c) => {
  try {
    const oauth = c.env.OAUTH_PROVIDER;
    const { request: original, data, headers } = await oauth.finishUpstream<{ verifier: string }>(c.req.raw);
    const params = new URL(c.req.url).searchParams;
    if (params.get('error') || !params.get('code')) {
      headers.set('Location', authorizationErrorRedirect(original, 'access_denied'));
      return new Response(null, { status: 302, headers });
    }
    const identity = await githubIdentity(c.env, params.get('code')!, data.verifier);
    const user = await signInFromGithub(c.env, identity);
    if (!user) return notInvited(c.env, authorizationErrorRedirect(original, 'access_denied', 'Not on the invite list'), identity.login, headers);
    const { redirectTo } = await complete(c.env, original, user);
    headers.set('Location', redirectTo);
    return new Response(null, { status: 302, headers });
  } catch (err) {
    return renderAuthError(err);
  }
});

async function complete(env: Env, request: Parameters<Env['OAUTH_PROVIDER']['completeAuthorization']>[0]['request'], user: User) {
  const props: Props = { userId: user.id, login: user.login };
  return env.OAUTH_PROVIDER.completeAuthorization({ request, userId: user.id, metadata: { login: user.login }, scope: request.scope, props });
}

function notInvited(env: Env, back: string, login: string, headers?: Headers) {
  return html(
    page(
      'Not invited yet',
      `<h1>Not on the invite list yet</h1>
       <p>You signed in as <strong>@${e(login)}</strong>, but this server is invite-only for now.</p>
       <p>Ask the maintainer to invite your GitHub login or email, then connect again.</p>
       <div class="row"><a class="btn" href="${e(back)}">Back to your app</a></div>`,
    ),
    403,
    headers,
  );
}

/** Exchanges GitHub's code for a token, reads who they are, and drops the token. */
async function githubIdentity(env: Env, code: string, verifier: string): Promise<GithubIdentity> {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'learn-mcp' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${env.PUBLIC_URL}/callback`, code_verifier: verifier }),
  });
  const token = (await res.json()) as { access_token?: string; error?: string; error_description?: string };
  if (!token.access_token) throw new AuthorizationError('access_denied', { description: `GitHub sign-in failed: ${token.error_description ?? token.error ?? res.status}` } as never);
  const gh = (path: string) => fetch(`https://api.github.com${path}`, { headers: { Authorization: `Bearer ${token.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'learn-mcp' } });
  const [u, em] = await Promise.all([gh('/user'), gh('/user/emails')]);
  if (!u.ok) throw new Error(`GitHub /user: ${u.status}`);
  const user = (await u.json()) as { id: number; login: string; name: string | null };
  const emails = em.ok ? ((await em.json()) as { email: string; verified: boolean; primary: boolean }[]) : [];
  const verified = emails.filter((x) => x.verified).sort((a, b) => Number(b.primary) - Number(a.primary)).map((x) => x.email.toLowerCase());
  return { id: user.id, login: user.login, name: user.name, emails: verified };
}

function devGithubId(login: string) {
  let h = 0;
  for (const ch of login) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return -Math.abs(h) - 1; // negative: never collides with a real GitHub id
}

function randomString(bytes: number) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function s256(verifier: string) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const defaultHandler = app;
