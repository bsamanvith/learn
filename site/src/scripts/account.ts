// Signing in to the learn service, in the browser. Everything works without it: notes, progress and plans
// stay in this browser's localStorage. Signed in, they also go to the service, so Claude (through the MCP
// server) and other devices see them.
//
// Sign-in is standard OAuth with PKCE. The site is a public client described by /oauth/client.json, so
// nothing is registered and no secret ships in the page. The token lives in localStorage ("learn-auth").
export const SERVICE = "https://learn-mcp.darkknight-saman.workers.dev";
export const SITE = "https://bsamanvith.github.io/learn";
const CLIENT_ID = `${SITE}/oauth/client.json`;
const REDIRECT = `${SITE}/me/signed-in/`;
const RESOURCE = `${SERVICE}/mcp`;
const AUTH = "learn-auth";
const PENDING = "learn-auth-pending";

type Token = { access_token: string; refresh_token?: string; expires_at: number };
export type Me = { login: string; name?: string; role: string };

const read = <T,>(k: string, store: Storage = localStorage): T | undefined => {
  try { return JSON.parse(store.getItem(k) || "null") ?? undefined; } catch { return undefined; }
};
const write = (k: string, v: unknown, store: Storage = localStorage) => {
  try { if (v === undefined) store.removeItem(k); else store.setItem(k, JSON.stringify(v)); } catch {}
};

// Sign-in only works on the published site: the redirect address is fixed in client.json.
export const canSignIn = () => location.origin === new URL(SITE).origin;
export const signedIn = () => !!read<Token>(AUTH);

const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export async function signIn() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  write(PENDING, { verifier, state, back: location.pathname + location.hash }, sessionStorage);
  const q = new URLSearchParams({
    response_type: "code", client_id: CLIENT_ID, redirect_uri: REDIRECT, code_challenge: challenge,
    code_challenge_method: "S256", state, resource: RESOURCE,
  });
  location.assign(`${SERVICE}/authorize?${q}`);
}

export function signOut() {
  write(AUTH, undefined);
  write("learn-me", undefined);
  document.dispatchEvent(new CustomEvent("learn:account"));
}

async function tokenRequest(body: Record<string, string>): Promise<Token> {
  const r = await fetch(`${SERVICE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, resource: RESOURCE, ...body }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || `Sign-in failed (${r.status})`);
  return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in ?? 3600) * 1000 - 60_000 };
}

// The /me/signed-in/ page: swap the code for a token, upload local progress once, go back.
export async function finishSignIn(): Promise<string> {
  const p = new URLSearchParams(location.search);
  const pending = read<{ verifier: string; state: string; back: string }>(PENDING, sessionStorage);
  if (p.get("error")) throw new Error(p.get("error_description") || p.get("error")!);
  if (!pending || p.get("state") !== pending.state) throw new Error("This sign-in link has expired. Try signing in again.");
  const token = await tokenRequest({ grant_type: "authorization_code", code: p.get("code") ?? "", redirect_uri: REDIRECT, code_verifier: pending.verifier });
  write(AUTH, token);
  write(PENDING, undefined, sessionStorage);
  await syncProgress().catch(() => {});
  return pending.back || "/learn/";
}

// A slow refresh must not restore a session after sign-out. Share a refresh across
// concurrent requests so a rotating refresh token is only spent once per tab.
let refreshing: { accessToken: string; result: Promise<string | undefined> } | undefined;

async function refresh(t: Token, refreshToken: string): Promise<string | undefined> {
  try {
    const next = await tokenRequest({ grant_type: "refresh_token", refresh_token: refreshToken });
    if (read<Token>(AUTH)?.access_token !== t.access_token) return undefined;
    write(AUTH, next);
    return next.access_token;
  } catch {
    if (read<Token>(AUTH)?.access_token === t.access_token) signOut();
    return undefined;
  } finally {
    if (refreshing?.accessToken === t.access_token) refreshing = undefined;
  }
}

async function token(): Promise<string | undefined> {
  const t = read<Token>(AUTH);
  if (!t) return undefined;
  if (Date.now() <= t.expires_at) return t.access_token;
  if (!t.refresh_token) { signOut(); return undefined; }
  if (refreshing?.accessToken !== t.access_token) {
    refreshing = { accessToken: t.access_token, result: refresh(t, t.refresh_token) };
  }
  return refreshing.result;
}

// A call to the site API (<service>/mcp/api/...). Undefined when signed out; throws on a server error.
export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T | undefined> {
  const t = await token();
  if (!t) return undefined;
  const r = await fetch(`${SERVICE}/mcp/api${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${t}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  if (r.status === 401) {
    if (read<Token>(AUTH)?.access_token === t) signOut();
    return undefined;
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `The service answered ${r.status}`);
  return j as T;
}

export async function me(): Promise<Me | undefined> {
  const cached = read<Me>("learn-me");
  if (cached || !signedIn()) return cached;
  const m = await api<Me>("/me").catch(() => undefined);
  if (m) write("learn-me", m);
  return m;
}

// localStorage progress ("started" / "read") becomes the service's "reading" / "done". The service never downgrades.
export async function syncProgress() {
  const store = read<{ read?: Record<string, string> }>("learn-progress") ?? {};
  const items = Object.entries(store.read ?? {}).map(([target, s]) => ({ target, status: s === "read" ? "done" : "reading" }));
  if (items.length) await api("/progress/sync", { method: "POST", body: { items } });
}
