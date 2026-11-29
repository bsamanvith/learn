import type { OAuthHelpers } from '@cloudflare/workers-oauth-provider';

export interface Env {
  DB: D1Database;
  OAUTH_KV: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
  PUBLIC_URL: string;
  GRAPH_BASE_URL: string;
  SITE_ORIGIN: string;
  SITE_URL: string;
  GITHUB_REPO: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_REPO_TOKEN?: string;
  MAINTAINERS: string;
  /** Local development only: sign in as this GitHub login without GitHub. Ignored unless PUBLIC_URL is localhost. */
  DEV_LOGIN?: string;
}

/** What the OAuth library stores (encrypted) with each grant. The role is re-read from D1 per request. */
export interface Props {
  userId: string;
  login: string;
}

export function isLocal(env: Env) {
  try {
    const host = new URL(env.PUBLIC_URL).hostname;
    return host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}
