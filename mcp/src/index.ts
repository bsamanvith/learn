// The Worker. Cloudflare's OAuth library sits in front: it serves OAuth discovery, client
// registration and the token endpoint, checks the bearer token on /mcp (and the site API under /mcp/api/), and hands every
// other request to our pages (src/auth/handler.ts).
import { OAuthProvider } from '@cloudflare/workers-oauth-provider';
import { Hono } from 'hono';
import { allowedOrigin, api } from './api/routes';
import { defaultHandler } from './auth/handler';
import type { Env, Props } from './env';
import { graphSource } from './graph/source';
import { syncContent } from './graph/sync';
import { handleMcp } from './mcp';
import { UserStore } from './store/user-store';
import { getUser } from './store/users';
import type { Ctx } from './tools/context';

async function buildCtx(env: Env, props: Props | undefined): Promise<Ctx | null> {
  if (!props?.userId) return null;
  const user = await getUser(env.DB, props.userId);
  if (!user) return null; // account deleted: the token no longer maps to anyone
  return {
    env,
    graph: graphSource(env),
    user,
    store: new UserStore(env.DB, user.id),
    grants: {
      async list() {
        const { items } = await env.OAUTH_PROVIDER.listUserGrants(user.id);
        return Promise.all(
          items.map(async (g) => {
            const client = await env.OAUTH_PROVIDER.lookupClient(g.clientId).catch(() => null);
            return { id: g.id, clientId: g.clientId, clientName: client?.clientName, createdAt: g.createdAt, scope: g.scope };
          }),
        );
      },
      revoke: (grantId) => env.OAUTH_PROVIDER.revokeGrant(grantId, user.id),
    },
  };
}

const unauthorized = () => Response.json({ error: 'invalid_token', error_description: 'This account no longer exists. Sign in again.' }, { status: 401 });

type ApiVars = { ctx: Ctx };
const apiApp = new Hono<{ Bindings: Env; Variables: ApiVars }>();
apiApp.use('*', async (c, next) => {
  const ctx = await buildCtx(c.env, (c.executionCtx as ExecutionContext & { props?: Props }).props);
  if (!ctx) return unauthorized();
  c.set('ctx', ctx);
  await next();
  // Only the site may read these responses in a browser.
  c.res.headers.set('Access-Control-Allow-Origin', allowedOrigin(c.env, c.req.header('Origin') ?? null) ?? c.env.SITE_ORIGIN);
  c.res.headers.append('Vary', 'Origin');
});
apiApp.route('/', api);

const protectedHandler = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext & { props?: Props }): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/mcp/api/')) return apiApp.fetch(request, env, ctx);
    if (path === '/mcp' || path === '/mcp/') {
      const c = await buildCtx(env, ctx.props);
      if (!c) return unauthorized();
      await env.DB.prepare(`UPDATE users SET last_seen = ? WHERE id = ?`).bind(new Date().toISOString(), c.user!.id).run();
      return handleMcp(request, c, { public: false });
    }
    return new Response('Not found', { status: 404 });
  },
};

let provider: OAuthProvider<Env> | null = null;
let providerFor = '';
function getProvider(env: Env) {
  const base = env.PUBLIC_URL.replace(/\/$/, '');
  if (provider && providerFor === base) return provider;
  provider = new OAuthProvider<Env>({
    apiRoute: '/mcp',
    apiHandler: protectedHandler as never,
    defaultHandler: defaultHandler as never,
    authorizeEndpoint: '/authorize',
    tokenEndpoint: '/token',
    clientRegistrationEndpoint: '/register',
    clientIdMetadataDocumentEnabled: true,
    // The MCP URL is the token audience; the site's JSON API lives under it at /mcp/api/ so one token covers both.
    resourceMetadata: { resource: `${base}/mcp`, authorization_servers: [base], resource_name: 'learn' } as never,
    accessTokenTTL: 3600,
    refreshTokenTTL: 180 * 86400,
    refreshTokenIdleTTL: 30 * 86400,
  } as never);
  providerFor = base;
  return provider;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return getProvider(env).fetch(request, env, ctx);
  },
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      syncContent(env)
        .then((r) => console.log('content sync', r))
        .catch((e) => console.error('content sync failed', e)),
    );
  },
} satisfies ExportedHandler<Env>;
