// Accounts and the invite list. These are the only queries not scoped to one learner.
import type { Env } from '../env';
import { now, UserError, uuid } from '../util';

export interface User {
  id: string;
  github_id: number | null;
  login: string;
  name: string | null;
  email: string | null;
  role: 'learner' | 'maintainer';
  created_at: string;
}

export interface GithubIdentity {
  id: number;
  login: string;
  name: string | null;
  emails: string[]; // verified emails only
}

const maintainers = (env: Env) =>
  new Set(
    (env.MAINTAINERS ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );

export async function getUser(db: D1Database, id: string): Promise<User | null> {
  return db.prepare(`SELECT id, github_id, login, name, email, role, created_at FROM users WHERE id = ?`).bind(id).first<User>();
}

/**
 * Signs a GitHub identity in. Returns the user, or null when they are not on the invite list.
 * Existing users can always sign in again; maintainers listed in MAINTAINERS are always let in.
 */
export async function signInFromGithub(env: Env, gh: GithubIdentity): Promise<User | null> {
  const db = env.DB;
  const login = gh.login.toLowerCase();
  const t = now();
  const existing = await db.prepare(`SELECT id FROM users WHERE github_id = ?`).bind(gh.id).first<{ id: string }>();
  const isMaintainer = maintainers(env).has(login);
  if (existing) {
    await db
      .prepare(`UPDATE users SET login = ?, name = ?, email = COALESCE(?, email), last_seen = ?, role = CASE WHEN ? THEN 'maintainer' ELSE role END WHERE id = ?`)
      .bind(login, gh.name, gh.emails[0] ?? null, t, isMaintainer ? 1 : 0, existing.id)
      .run();
    return getUser(db, existing.id);
  }
  const keys = [`@${login}`, ...gh.emails.map((e) => e.toLowerCase())];
  const marks = keys.map(() => '?').join(',');
  const invite = await db.prepare(`SELECT who, role FROM invites WHERE who IN (${marks}) ORDER BY role DESC LIMIT 1`).bind(...keys).first<{ who: string; role: string }>();
  if (!invite && !isMaintainer) return null;
  const id = uuid();
  const role = isMaintainer || invite?.role === 'maintainer' ? 'maintainer' : 'learner';
  const stmts = [
    db
      .prepare(`INSERT INTO users (id, github_id, login, name, email, role, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, gh.id, login, gh.name, gh.emails[0] ?? null, role, t, t),
  ];
  if (invite) stmts.push(db.prepare(`UPDATE invites SET accepted_by = ?, accepted_at = ? WHERE who = ?`).bind(id, t, invite.who));
  await db.batch(stmts);
  return getUser(db, id);
}

export function normaliseInvitee(who: string) {
  const w = who.trim().toLowerCase();
  if (w.startsWith('@')) {
    if (!/^@[a-z0-9-]{1,39}$/.test(w)) throw new UserError(`Not a GitHub login: ${who}`);
    return w;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(w)) throw new UserError(`Give an email address or @github-login, not "${who}"`);
  return w;
}

export async function addInvite(db: D1Database, who: string, role: 'learner' | 'maintainer', by: string, note?: string) {
  const w = normaliseInvitee(who);
  await db
    .prepare(`INSERT INTO invites (who, role, invited_by, note, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (who) DO UPDATE SET role = excluded.role, note = excluded.note`)
    .bind(w, role, by, note ?? null, now())
    .run();
  return w;
}

export async function removeInvite(db: D1Database, who: string) {
  const w = normaliseInvitee(who);
  await db.prepare(`DELETE FROM invites WHERE who = ?`).bind(w).run();
  return w;
}

export async function listInvites(db: D1Database) {
  const { results } = await db.prepare(`SELECT who, role, invited_by, note, created_at, accepted_at FROM invites ORDER BY created_at DESC`).all();
  return results;
}

export async function setRole(db: D1Database, login: string, role: 'learner' | 'maintainer') {
  const res = await db.prepare(`UPDATE users SET role = ? WHERE login = ?`).bind(role, login.replace(/^@/, '').toLowerCase()).run();
  if (!res.meta.changes) throw new UserError(`No signed-up user @${login}`);
}
