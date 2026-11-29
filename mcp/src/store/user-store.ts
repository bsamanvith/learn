// Every read and write of a learner's own rows goes through UserStore. It is constructed with the
// signed-in learner's id and every statement filters on it, so one learner can never see or change
// another's rows, whatever ids a client sends.
import { chapterOf } from '../graph/planner';
import { addDays, now, shortId, UserError, uuid } from '../util';

export type NoteKind = 'note' | 'question' | 'reference' | 'link' | 'research';
export interface NoteTarget {
  target: string;
  locator?: string | null;
}
export interface NoteRow {
  id: string;
  kind: NoteKind;
  title: string | null;
  body: string;
  status: string;
  answer: string | null;
  answer_sources: string | null;
  answered_at: string | null;
  url: string | null;
  ref_meta: string | null;
  public: number;
  created_at: string;
  updated_at: string;
}
export interface Note extends Omit<NoteRow, 'answer_sources' | 'ref_meta' | 'public'> {
  public: boolean;
  answer_sources: string[];
  ref_meta: Record<string, unknown> | null;
  target: string;
  locator: string | null;
  also: string[];
  tags: string[];
}

export interface NoteFilter {
  target?: string;
  chapter?: string;
  kind?: string;
  status?: string;
  since?: string;
  tag?: string;
  query?: string;
  includeArchived?: boolean;
  limit?: number;
}

export interface PlanRow {
  id: string;
  slug: string;
  title: string;
  strategy: string;
  depth: string;
  from_course: string | null;
  graph_version: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlanInput {
  title: string;
  slug?: string;
  goal: string[];
  strategy: 'just-in-time' | 'foundations-first';
  depth: string;
  fromCourse?: string | null;
  graphVersion: string;
  shared?: boolean;
  active?: boolean;
  items: { id: string; minutes: number; reason: string }[];
}


export interface Profile {
  display_name: string | null;
  about: string | null;
  background: Record<string, unknown>;
  goals: string | null;
  focus: { id: string; why?: string }[];
  minutes_per_day: number | null;
  days_per_week: number | null;
  timezone: string | null;
  prefs: Record<string, unknown>;
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface ProfilePatch {
  display_name?: string | null;
  about?: string | null;
  background?: Record<string, unknown>;
  goals?: string | null;
  focus?: { id: string; why?: string }[];
  minutes_per_day?: number | null;
  days_per_week?: number | null;
  timezone?: string | null;
  prefs?: Record<string, unknown>;
  onboarded?: boolean;
}
export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  kind: string;
  status: string;
  targets: string[];
  tools: string[];
  links: { title?: string; url: string }[];
  due: string | null;
  plan_id: string | null;
  created_at: string;
  updated_at: string;
}
export interface ProjectInput {
  title: string;
  slug?: string;
  summary?: string | null;
  kind?: string;
  targets?: string[];
  tools?: string[];
  links?: { title?: string; url: string }[];
  due?: string | null;
  plan_id?: string | null;
}

const chapterFor = (target: string) => (target.includes('/') ? chapterOf(target.split('@')[0]) : null);

export class UserStore {
  constructor(
    private db: D1Database,
    readonly userId: string,
  ) {
    if (!userId) throw new Error('UserStore needs a user id');
  }

  // ---------- notes ----------

  async addNote(input: {
    kind: NoteKind;
    body: string;
    title?: string | null;
    target: string;
    locator?: string | null;
    also?: string[];
    tags?: string[];
    public?: boolean;
    url?: string | null;
    refMeta?: Record<string, unknown> | null;
  }): Promise<Note> {
    const id = `n_${shortId()}`;
    const t = now();
    const status = input.kind === 'question' ? 'open' : 'active';
    const stmts = [
      this.db
        .prepare(
          `INSERT INTO notes (id, user_id, kind, title, body, status, url, ref_meta, public, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(id, this.userId, input.kind, input.title ?? null, input.body, status, input.url ?? null, input.refMeta ? JSON.stringify(input.refMeta) : null, input.public ? 1 : 0, t, t),
      ...this.targetStatements(id, input.target, input.locator ?? null, input.also ?? []),
      ...this.tagStatements(id, input.tags ?? []),
    ];
    await this.db.batch(stmts);
    return (await this.getNote(id))!;
  }

  private targetStatements(noteId: string, primary: string, locator: string | null, also: string[]) {
    const targets = [{ target: primary, locator, primary: 1 }, ...[...new Set(also)].filter((a) => a !== primary).map((a) => ({ target: a, locator: null, primary: 0 }))];
    return targets.map((t) =>
      this.db
        .prepare(`INSERT INTO note_targets (note_id, user_id, target, chapter, locator, is_primary) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(noteId, this.userId, t.target, chapterFor(t.target), t.locator, t.primary),
    );
  }

  private tagStatements(noteId: string, tags: string[]) {
    return [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))].map((tag) =>
      this.db.prepare(`INSERT INTO note_tags (note_id, user_id, tag) VALUES (?, ?, ?)`).bind(noteId, this.userId, tag),
    );
  }

  async getNote(id: string): Promise<Note | null> {
    const row = await this.db.prepare(`SELECT * FROM notes WHERE id = ? AND user_id = ?`).bind(id, this.userId).first<NoteRow>();
    if (!row) return null;
    return (await this.hydrate([row]))[0];
  }

  private async requireNote(id: string) {
    const note = await this.getNote(id);
    if (!note) throw new UserError(`No note ${id} in your notebook`);
    return note;
  }

  private async hydrate(rows: NoteRow[]): Promise<Note[]> {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.id);
    const marks = ids.map(() => '?').join(',');
    const [targets, tags] = await this.db.batch([
      this.db.prepare(`SELECT note_id, target, locator, is_primary FROM note_targets WHERE user_id = ? AND note_id IN (${marks})`).bind(this.userId, ...ids),
      this.db.prepare(`SELECT note_id, tag FROM note_tags WHERE user_id = ? AND note_id IN (${marks})`).bind(this.userId, ...ids),
    ]);
    type T = { note_id: string; target: string; locator: string | null; is_primary: number };
    const tRows = targets.results as T[];
    const tagRows = tags.results as { note_id: string; tag: string }[];
    return rows.map((r) => {
      const mine = tRows.filter((t) => t.note_id === r.id);
      const primary = mine.find((t) => t.is_primary) ?? mine[0];
      return {
        ...r,
        public: !!r.public,
        answer_sources: r.answer_sources ? JSON.parse(r.answer_sources) : [],
        ref_meta: r.ref_meta ? JSON.parse(r.ref_meta) : null,
        target: primary?.target ?? '',
        locator: primary?.locator ?? null,
        also: mine.filter((t) => t !== primary).map((t) => t.target),
        tags: tagRows.filter((t) => t.note_id === r.id).map((t) => t.tag),
      };
    });
  }

  async listNotes(f: NoteFilter = {}): Promise<Note[]> {
    const where = ['n.user_id = ?'];
    const args: unknown[] = [this.userId];
    let from = 'notes n';
    if (f.query) {
      from = 'notes n JOIN notes_fts ON notes_fts.rowid = n.rowid';
      where.push('notes_fts MATCH ?');
      args.push(ftsQuery(f.query));
    }
    if (f.target) {
      // A topic or chapter id matches notes on it, or (for a chapter) on any topic or slide inside it.
      where.push(`EXISTS (SELECT 1 FROM note_targets t WHERE t.note_id = n.id AND t.user_id = n.user_id AND (t.target = ? OR t.target LIKE ? OR t.target LIKE ?))`);
      args.push(f.target, `${f.target}#%`, `${f.target}@%`);
    }
    if (f.chapter) {
      where.push(`EXISTS (SELECT 1 FROM note_targets t WHERE t.note_id = n.id AND t.user_id = n.user_id AND t.chapter = ?)`);
      args.push(f.chapter);
    }
    if (f.tag) {
      where.push(`EXISTS (SELECT 1 FROM note_tags g WHERE g.note_id = n.id AND g.user_id = n.user_id AND g.tag = ?)`);
      args.push(f.tag.toLowerCase());
    }
    if (f.kind) {
      where.push('n.kind = ?');
      args.push(f.kind);
    }
    if (f.status) {
      where.push('n.status = ?');
      args.push(f.status);
    } else if (!f.includeArchived) where.push(`n.status != 'archived'`);
    if (f.since) {
      where.push('n.updated_at >= ?');
      args.push(f.since);
    }
    const limit = Math.min(Math.max(f.limit ?? 50, 1), 200);
    const { results } = await this.db
      .prepare(`SELECT n.* FROM ${from} WHERE ${where.join(' AND ')} ORDER BY n.updated_at DESC LIMIT ${limit}`)
      .bind(...args)
      .all<NoteRow>();
    return this.hydrate(results);
  }

  async noteCount(target: string): Promise<number> {
    const row = await this.db
      .prepare(
        `SELECT COUNT(DISTINCT t.note_id) AS n FROM note_targets t JOIN notes n ON n.id = t.note_id
         WHERE t.user_id = ? AND n.user_id = ? AND n.status != 'archived' AND (t.target = ? OR t.target LIKE ? OR t.target LIKE ?)`,
      )
      .bind(this.userId, this.userId, target, `${target}#%`, `${target}@%`)
      .first<{ n: number }>();
    return row?.n ?? 0;
  }

  async updateNote(id: string, patch: { body?: string; title?: string | null; tags?: string[]; also?: string[]; public?: boolean }): Promise<Note> {
    const note = await this.requireNote(id);
    const stmts: D1PreparedStatement[] = [
      this.db
        .prepare(`UPDATE notes SET body = ?, title = ?, public = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
        .bind(patch.body ?? note.body, patch.title === undefined ? note.title : patch.title, (patch.public ?? note.public) ? 1 : 0, now(), id, this.userId),
    ];
    if (patch.tags) {
      stmts.push(this.db.prepare(`DELETE FROM note_tags WHERE note_id = ? AND user_id = ?`).bind(id, this.userId));
      stmts.push(...this.tagStatements(id, patch.tags));
    }
    if (patch.also) {
      stmts.push(this.db.prepare(`DELETE FROM note_targets WHERE note_id = ? AND user_id = ? AND is_primary = 0`).bind(id, this.userId));
      stmts.push(...this.targetStatements(id, note.target, note.locator, patch.also).slice(1));
    }
    await this.db.batch(stmts);
    return (await this.getNote(id))!;
  }

  async answerQuestion(id: string, answer: string, sources: string[] = []): Promise<Note> {
    const note = await this.requireNote(id);
    if (note.kind !== 'question') throw new UserError(`${id} is a ${note.kind}, not a question`);
    const t = now();
    await this.db.batch([
      this.db
        .prepare(`UPDATE notes SET status = 'answered', answer = ?, answer_sources = ?, answered_at = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
        .bind(answer, JSON.stringify(sources), t, t, id, this.userId),
      // An answered question now comes back as a review item, so the answer sticks.
      this.db
        .prepare(
          `INSERT INTO reviews (user_id, item, target, due_at, interval_days, updated_at) VALUES (?, ?, ?, ?, 1, ?)
           ON CONFLICT (user_id, item) DO UPDATE SET due_at = excluded.due_at, updated_at = excluded.updated_at`,
        )
        .bind(this.userId, `note:${id}`, note.target, addDays(t, 1), t),
    ]);
    return (await this.getNote(id))!;
  }

  async archiveNote(id: string): Promise<Note> {
    await this.requireNote(id);
    await this.db.batch([
      this.db.prepare(`UPDATE notes SET status = 'archived', updated_at = ? WHERE id = ? AND user_id = ?`).bind(now(), id, this.userId),
      this.db.prepare(`DELETE FROM reviews WHERE user_id = ? AND item = ?`).bind(this.userId, `note:${id}`),
    ]);
    return (await this.getNote(id))!;
  }

  // ---------- progress ----------

  async setStatus(target: string, status: 'reading' | 'done' | 'mastered', depth?: string | null, confidence?: number | null) {
    const t = now();
    await this.db
      .prepare(
        `INSERT INTO progress (user_id, target, status, depth, confidence, updated_at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (user_id, target) DO UPDATE SET status = excluded.status, depth = COALESCE(excluded.depth, progress.depth),
           confidence = COALESCE(excluded.confidence, progress.confidence), updated_at = excluded.updated_at`,
      )
      .bind(this.userId, target, status, depth ?? null, confidence ?? null, t)
      .run();
    // Keep plan items in step.
    const itemStatus = status === 'reading' ? 'reading' : 'done';
    await this.db
      .prepare(`UPDATE plan_items SET status = ?, done_at = CASE WHEN ? = 'done' THEN ? ELSE done_at END WHERE user_id = ? AND chapter_id = ? AND status != 'done'`)
      .bind(itemStatus, itemStatus, t, this.userId, target)
      .run();
  }

  async progress(): Promise<{ target: string; status: string; depth: string | null; confidence: number | null; updated_at: string }[]> {
    const { results } = await this.db.prepare(`SELECT target, status, depth, confidence, updated_at FROM progress WHERE user_id = ? ORDER BY updated_at DESC`).bind(this.userId).all();
    return results as never;
  }

  async progressOf(target: string) {
    return this.db.prepare(`SELECT target, status, depth, confidence, updated_at FROM progress WHERE user_id = ? AND target = ?`).bind(this.userId, target).first<{ status: string; depth: string | null; confidence: number | null }>();
  }

  async doneSet(): Promise<Set<string>> {
    const { results } = await this.db.prepare(`SELECT target FROM progress WHERE user_id = ? AND status IN ('done', 'mastered')`).bind(this.userId).all<{ target: string }>();
    return new Set(results.map((r) => r.target));
  }

  async logSession(target: string, minutes: number, checkpoint: string | null, confidence: number | null) {
    const id = `s_${shortId()}`;
    const t = now();
    await this.db
      .prepare(`INSERT INTO study_log (id, user_id, target, minutes, checkpoint, confidence, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, this.userId, target, minutes, checkpoint, confidence, t)
      .run();
    return { id, created_at: t };
  }

  async recentSessions(limit = 20) {
    const { results } = await this.db.prepare(`SELECT * FROM study_log WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`).bind(this.userId, limit).all();
    return results as { id: string; target: string; minutes: number; checkpoint: string | null; confidence: number | null; created_at: string }[];
  }

  // ---------- reviews (expanding gaps) ----------

  async dueReviews(limit = 10, at = now()) {
    const { results } = await this.db
      .prepare(`SELECT item, target, due_at, interval_days, streak, lapses FROM reviews WHERE user_id = ? AND due_at <= ? ORDER BY due_at LIMIT ?`)
      .bind(this.userId, at, limit)
      .all<{ item: string; target: string; due_at: string; interval_days: number; streak: number; lapses: number }>();
    return results;
  }

  async scheduleReview(item: string, target: string, dueInDays = 1) {
    const t = now();
    await this.db
      .prepare(`INSERT INTO reviews (user_id, item, target, due_at, interval_days, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, item) DO NOTHING`)
      .bind(this.userId, item, target, addDays(t, dueInDays), dueInDays, t)
      .run();
  }

  /** Correct answers stretch the gap (x2.5 at high confidence, x2 otherwise); a miss brings it back tomorrow. */
  async recordAnswer(item: string, target: string, correct: boolean, confidence: number) {
    const t = now();
    const prev = await this.db
      .prepare(`SELECT interval_days, streak, lapses FROM reviews WHERE user_id = ? AND item = ?`)
      .bind(this.userId, item)
      .first<{ interval_days: number; streak: number; lapses: number }>();
    let interval: number;
    let streak: number;
    let lapses = prev?.lapses ?? 0;
    if (!correct || confidence <= 2) {
      interval = 1;
      streak = 0;
      if (!correct) lapses += 1;
    } else {
      const base = prev ? prev.interval_days : 1;
      interval = Math.min(180, Math.max(prev ? base * (confidence >= 4 ? 2.5 : 2) : confidence >= 4 ? 3 : 2, 1));
      streak = (prev?.streak ?? 0) + 1;
    }
    const due = addDays(t, interval);
    await this.db
      .prepare(
        `INSERT INTO reviews (user_id, item, target, due_at, interval_days, streak, lapses, last_result, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (user_id, item) DO UPDATE SET due_at = excluded.due_at, interval_days = excluded.interval_days, streak = excluded.streak,
           lapses = excluded.lapses, last_result = excluded.last_result, updated_at = excluded.updated_at`,
      )
      .bind(this.userId, item, target, due, interval, streak, lapses, correct ? 'correct' : 'wrong', t)
      .run();
    return { item, next_due: due, interval_days: interval, streak };
  }

  // ---------- plans ----------

  async savePlan(p: PlanInput) {
    const t = now();
    const slug = await this.freeSlug(p.slug ?? p.title);
    const id = `p_${shortId()}`;
    const stmts: D1PreparedStatement[] = [];
    if (p.active) stmts.push(this.db.prepare(`UPDATE plans SET active = 0 WHERE user_id = ?`).bind(this.userId));
    stmts.push(
      this.db
        .prepare(
          `INSERT INTO plans (id, user_id, slug, title, goal, strategy, depth, from_course, graph_version, shared, active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(id, this.userId, slug, p.title, JSON.stringify(p.goal), p.strategy, p.depth, p.fromCourse ?? null, p.graphVersion, p.shared ? 1 : 0, p.active ? 1 : 0, t, t),
    );
    p.items.forEach((item, i) =>
      stmts.push(
        this.db
          .prepare(`INSERT INTO plan_items (plan_id, user_id, position, chapter_id, minutes, reason) VALUES (?, ?, ?, ?, ?, ?)`)
          .bind(id, this.userId, i + 1, item.id, item.minutes, item.reason),
      ),
    );
    await this.db.batch(stmts);
    return (await this.getPlan(id))!;
  }

  /** Replace a plan's order after the graph changed. Done items stay done. */
  async replanItems(planId: string, graphVersion: string, items: { id: string; minutes: number; reason: string }[]) {
    const plan = await this.getPlan(planId);
    if (!plan) throw new UserError(`No plan ${planId}`);
    const doneBefore = new Map(plan.items.filter((i) => i.status === 'done').map((i) => [i.chapter_id, i]));
    const ordered = [...plan.items.filter((i) => i.status === 'done').map((i) => ({ id: i.chapter_id, minutes: i.minutes ?? 0, reason: i.reason ?? '' })), ...items.filter((i) => !doneBefore.has(i.id))];
    const stmts: D1PreparedStatement[] = [
      this.db.prepare(`DELETE FROM plan_items WHERE plan_id = ? AND user_id = ?`).bind(planId, this.userId),
      this.db.prepare(`UPDATE plans SET graph_version = ?, updated_at = ? WHERE id = ? AND user_id = ?`).bind(graphVersion, now(), planId, this.userId),
    ];
    ordered.forEach((item, i) => {
      const d = doneBefore.get(item.id);
      stmts.push(
        this.db
          .prepare(`INSERT INTO plan_items (plan_id, user_id, position, chapter_id, minutes, reason, status, done_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(planId, this.userId, i + 1, item.id, item.minutes, item.reason, d ? 'done' : 'todo', d?.done_at ?? null),
      );
    });
    await this.db.batch(stmts);
    return (await this.getPlan(planId))!;
  }

  private async freeSlug(text: string) {
    const { slugify } = await import('../util');
    const base = slugify(text);
    const { results } = await this.db.prepare(`SELECT slug FROM plans WHERE user_id = ? AND (slug = ? OR slug LIKE ?)`).bind(this.userId, base, `${base}-%`).all<{ slug: string }>();
    const taken = new Set(results.map((r) => r.slug));
    if (!taken.has(base)) return base;
    for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
  }

  async listPlans() {
    const { results } = await this.db
      .prepare(
        `SELECT p.id, p.slug, p.title, p.goal, p.strategy, p.depth, p.from_course, p.graph_version, p.shared, p.active, p.created_at, p.updated_at,
           COUNT(i.chapter_id) AS items, SUM(CASE WHEN i.status = 'done' THEN 1 ELSE 0 END) AS done,
           SUM(i.minutes) AS minutes, SUM(CASE WHEN i.status = 'done' THEN i.minutes ELSE 0 END) AS done_minutes
         FROM plans p LEFT JOIN plan_items i ON i.plan_id = p.id AND i.user_id = p.user_id
         WHERE p.user_id = ? GROUP BY p.id ORDER BY p.active DESC, p.updated_at DESC`,
      )
      .bind(this.userId)
      .all<Record<string, unknown>>();
    return results.map((r) => ({ ...r, id: String(r.id), slug: String(r.slug), goal: JSON.parse(String(r.goal)) as string[], shared: !!r.shared, active: !!r.active }));
  }

  async getPlan(idOrSlug: string) {
    const plan = await this.db
      .prepare(`SELECT * FROM plans WHERE user_id = ? AND (id = ? OR slug = ?)`)
      .bind(this.userId, idOrSlug, idOrSlug)
      .first<PlanRow & { goal: string; shared: number; active: number }>();
    if (!plan) return null;
    const { results } = await this.db
      .prepare(`SELECT position, chapter_id, minutes, reason, status, done_at FROM plan_items WHERE plan_id = ? AND user_id = ? ORDER BY position`)
      .bind(plan.id, this.userId)
      .all<{ position: number; chapter_id: string; minutes: number | null; reason: string | null; status: string; done_at: string | null }>();
    return { ...plan, goal: JSON.parse(String(plan.goal)) as string[], shared: !!plan.shared, active: !!plan.active, items: results };
  }

  async activePlan() {
    const row = await this.db.prepare(`SELECT id FROM plans WHERE user_id = ? ORDER BY active DESC, updated_at DESC LIMIT 1`).bind(this.userId).first<{ id: string }>();
    return row ? this.getPlan(row.id) : null;
  }

  async updatePlan(idOrSlug: string, patch: { title?: string; shared?: boolean; active?: boolean }) {
    const plan = await this.getPlan(idOrSlug);
    if (!plan) throw new UserError(`No plan ${idOrSlug}`);
    const stmts: D1PreparedStatement[] = [];
    if (patch.active) stmts.push(this.db.prepare(`UPDATE plans SET active = 0 WHERE user_id = ?`).bind(this.userId));
    stmts.push(
      this.db
        .prepare(`UPDATE plans SET title = ?, shared = ?, active = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
        .bind(patch.title ?? plan.title, (patch.shared ?? plan.shared) ? 1 : 0, (patch.active ?? plan.active) ? 1 : 0, now(), plan.id, this.userId),
    );
    await this.db.batch(stmts);
    return (await this.getPlan(plan.id))!;
  }

  async deletePlan(idOrSlug: string) {
    const plan = await this.getPlan(idOrSlug);
    if (!plan) throw new UserError(`No plan ${idOrSlug}`);
    await this.db.batch([
      this.db.prepare(`DELETE FROM plan_items WHERE plan_id = ? AND user_id = ?`).bind(plan.id, this.userId),
      this.db.prepare(`DELETE FROM plans WHERE id = ? AND user_id = ?`).bind(plan.id, this.userId),
    ]);
  }

  // ---------- attempts ----------

  async createAttempt(kind: 'exam' | 'exercise', target: string, questions: unknown) {
    const id = `a_${shortId()}`;
    await this.db
      .prepare(`INSERT INTO attempts (id, user_id, kind, target, questions, started_at) VALUES (?, ?, ?, ?, ?, ?)`)
      .bind(id, this.userId, kind, target, JSON.stringify(questions), now())
      .run();
    return id;
  }

  async getAttempt(id: string) {
    const row = await this.db.prepare(`SELECT * FROM attempts WHERE id = ? AND user_id = ?`).bind(id, this.userId).first<Record<string, unknown>>();
    if (!row) return null;
    const parse = (v: unknown) => (typeof v === 'string' ? JSON.parse(v) : null);
    return {
      id: row.id as string,
      kind: row.kind as string,
      target: row.target as string,
      questions: parse(row.questions),
      answers: parse(row.answers),
      result: parse(row.result),
      score: row.score as number | null,
      max_score: row.max_score as number | null,
      started_at: row.started_at as string,
      answered_at: row.answered_at as string | null,
      finished_at: row.finished_at as string | null,
    };
  }

  async saveAnswers(id: string, answers: Record<string, string>) {
    await this.db.prepare(`UPDATE attempts SET answers = ?, answered_at = ? WHERE id = ? AND user_id = ?`).bind(JSON.stringify(answers), now(), id, this.userId).run();
  }

  async finishAttempt(id: string, result: unknown, score: number, max: number) {
    await this.db
      .prepare(`UPDATE attempts SET result = ?, score = ?, max_score = ?, finished_at = ? WHERE id = ? AND user_id = ?`)
      .bind(JSON.stringify(result), score, max, now(), id, this.userId)
      .run();
  }

  async listAttempts(limit = 50) {
    const { results } = await this.db
      .prepare(`SELECT id, kind, target, score, max_score, started_at, finished_at FROM attempts WHERE user_id = ? ORDER BY started_at DESC LIMIT ?`)
      .bind(this.userId, limit)
      .all();
    return results;
  }

  // ---------- feedback ----------

  async addFeedback(target: string, kind: string, body: string, proposed: string | null) {
    const id = `f_${shortId()}`;
    const t = now();
    await this.db
      .prepare(`INSERT INTO feedback (id, user_id, target, kind, body, proposed_text, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'queued', ?, ?)`)
      .bind(id, this.userId, target, kind, body, proposed, t, t)
      .run();
    return id;
  }

  async setFeedbackIssue(id: string, number: number, url: string) {
    await this.db.prepare(`UPDATE feedback SET issue_number = ?, issue_url = ?, status = 'open', updated_at = ? WHERE id = ? AND user_id = ?`).bind(number, url, now(), id, this.userId).run();
  }

  async setFeedbackStatus(id: string, status: string) {
    await this.db.prepare(`UPDATE feedback SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?`).bind(status, now(), id, this.userId).run();
  }

  async listFeedback() {
    const { results } = await this.db
      .prepare(`SELECT id, target, kind, body, proposed_text, issue_number, issue_url, status, created_at, updated_at FROM feedback WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`)
      .bind(this.userId)
      .all<{ id: string; target: string; kind: string; body: string; issue_number: number | null; issue_url: string | null; status: string }>();
    return results;
  }

  // ---------- rate limits ----------

  /** Fixed window. Throws a UserError when the learner is over the limit. */
  async rateLimit(bucket: string, limit: number, windowSeconds: number) {
    const window = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;
    const row = await this.db
      .prepare(
        `INSERT INTO rate_limits (user_id, bucket, window_start, count) VALUES (?, ?, ?, 1)
         ON CONFLICT (user_id, bucket) DO UPDATE SET
           count = CASE WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.count + 1 ELSE 1 END,
           window_start = excluded.window_start
         RETURNING count`,
      )
      .bind(this.userId, bucket, window)
      .first<{ count: number }>();
    if ((row?.count ?? 0) > limit) {
      const minutes = Math.ceil((window + windowSeconds - Date.now() / 1000) / 60);
      throw new UserError(`Rate limit reached for ${bucket} (${limit} per ${windowSeconds >= 3600 ? `${windowSeconds / 3600} h` : `${windowSeconds / 60} min`}). Try again in about ${minutes} min.`);
    }
  }

  // ---------- profile ----------

  async getProfile(): Promise<Profile | null> {
    const row = await this.db.prepare(`SELECT * FROM profiles WHERE user_id = ?`).bind(this.userId).first<Record<string, unknown>>();
    if (!row) return null;
    return {
      display_name: (row.display_name as string | null) ?? null,
      about: (row.about as string | null) ?? null,
      background: JSON.parse(String(row.background ?? '{}')),
      goals: (row.goals as string | null) ?? null,
      focus: JSON.parse(String(row.focus ?? '[]')),
      minutes_per_day: (row.minutes_per_day as number | null) ?? null,
      days_per_week: (row.days_per_week as number | null) ?? null,
      timezone: (row.timezone as string | null) ?? null,
      prefs: JSON.parse(String(row.prefs ?? '{}')),
      onboarded_at: (row.onboarded_at as string | null) ?? null,
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
    };
  }

  /** Merges a partial profile. Objects (background, prefs) merge key by key; a null value clears a key. */
  async updateProfile(patch: ProfilePatch): Promise<Profile> {
    const cur = await this.getProfile();
    const t = now();
    const merge = (a: Record<string, unknown>, b?: Record<string, unknown>) => {
      const out = { ...a };
      for (const [k, v] of Object.entries(b ?? {})) {
        if (v === null) delete out[k];
        else if (v !== undefined) out[k] = v;
      }
      return out;
    };
    const pick = <K extends keyof Profile>(k: K) => (patch[k as keyof ProfilePatch] !== undefined ? patch[k as keyof ProfilePatch] : (cur?.[k] ?? null)) as Profile[K];
    const next = {
      display_name: pick('display_name'),
      about: pick('about'),
      background: merge(cur?.background ?? {}, patch.background),
      goals: pick('goals'),
      focus: patch.focus ?? cur?.focus ?? [],
      minutes_per_day: pick('minutes_per_day'),
      days_per_week: pick('days_per_week'),
      timezone: pick('timezone'),
      prefs: merge(cur?.prefs ?? {}, patch.prefs),
      onboarded_at: patch.onboarded === true ? (cur?.onboarded_at ?? t) : patch.onboarded === false ? null : (cur?.onboarded_at ?? null),
    };
    await this.db
      .prepare(
        `INSERT INTO profiles (user_id, display_name, about, background, goals, focus, minutes_per_day, days_per_week, timezone, prefs, onboarded_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (user_id) DO UPDATE SET display_name = excluded.display_name, about = excluded.about, background = excluded.background,
           goals = excluded.goals, focus = excluded.focus, minutes_per_day = excluded.minutes_per_day, days_per_week = excluded.days_per_week,
           timezone = excluded.timezone, prefs = excluded.prefs, onboarded_at = excluded.onboarded_at, updated_at = excluded.updated_at`,
      )
      .bind(
        this.userId,
        next.display_name,
        next.about,
        JSON.stringify(next.background),
        next.goals,
        JSON.stringify(next.focus),
        next.minutes_per_day,
        next.days_per_week,
        next.timezone,
        JSON.stringify(next.prefs),
        next.onboarded_at,
        cur?.created_at ?? t,
        t,
      )
      .run();
    return (await this.getProfile())!;
  }

  // ---------- projects ----------

  private projectFrom(row: Record<string, unknown>): Project {
    return {
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      summary: (row.summary as string | null) ?? null,
      kind: String(row.kind),
      status: String(row.status),
      targets: JSON.parse(String(row.targets ?? '[]')),
      tools: JSON.parse(String(row.tools ?? '[]')),
      links: JSON.parse(String(row.links ?? '[]')),
      due: (row.due as string | null) ?? null,
      plan_id: (row.plan_id as string | null) ?? null,
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
    };
  }

  async createProject(p: ProjectInput): Promise<Project> {
    const { slugify } = await import('../util');
    const base = slugify(p.slug ?? p.title);
    const { results } = await this.db.prepare(`SELECT slug FROM projects WHERE user_id = ? AND (slug = ? OR slug LIKE ?)`).bind(this.userId, base, `${base}-%`).all<{ slug: string }>();
    const taken = new Set(results.map((r) => r.slug));
    let slug = base;
    for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
    const id = `j_${shortId()}`;
    const t = now();
    await this.db
      .prepare(
        `INSERT INTO projects (id, user_id, slug, title, summary, kind, status, targets, tools, links, due, plan_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, this.userId, slug, p.title, p.summary ?? null, p.kind ?? 'build', JSON.stringify(p.targets ?? []), JSON.stringify(p.tools ?? []), JSON.stringify(p.links ?? []), p.due ?? null, p.plan_id ?? null, t, t)
      .run();
    return (await this.getProject(id))!;
  }

  async getProject(idOrSlug: string): Promise<Project | null> {
    const row = await this.db.prepare(`SELECT * FROM projects WHERE user_id = ? AND (id = ? OR slug = ?)`).bind(this.userId, idOrSlug, idOrSlug).first<Record<string, unknown>>();
    return row ? this.projectFrom(row) : null;
  }

  async listProjects(opts: { includeArchived?: boolean } = {}): Promise<Project[]> {
    const { results } = await this.db
      .prepare(`SELECT * FROM projects WHERE user_id = ? ${opts.includeArchived ? '' : `AND status != 'archived'`} ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, updated_at DESC LIMIT 200`)
      .bind(this.userId)
      .all<Record<string, unknown>>();
    return results.map((r) => this.projectFrom(r));
  }

  async updateProject(idOrSlug: string, patch: Partial<ProjectInput> & { status?: string }): Promise<Project> {
    const cur = await this.getProject(idOrSlug);
    if (!cur) throw new UserError(`No project "${idOrSlug}". list_projects shows yours.`);
    const v = <K extends keyof Project>(k: K) => (patch[k as keyof typeof patch] !== undefined ? patch[k as keyof typeof patch] : cur[k]) as Project[K];
    await this.db
      .prepare(`UPDATE projects SET title = ?, summary = ?, kind = ?, status = ?, targets = ?, tools = ?, links = ?, due = ?, plan_id = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
      .bind(v('title'), v('summary'), v('kind'), v('status'), JSON.stringify(v('targets')), JSON.stringify(v('tools')), JSON.stringify(v('links')), v('due'), v('plan_id'), now(), cur.id, this.userId)
      .run();
    return (await this.getProject(cur.id))!;
  }

  // ---------- account ----------

  async exportAll() {
    const q = (sql: string) => this.db.prepare(sql).bind(this.userId).all().then((r) => r.results);
    const notes = await this.listNotes({ includeArchived: true, limit: 200 });
    let all = notes;
    if (notes.length === 200) {
      const { results } = await this.db.prepare(`SELECT * FROM notes WHERE user_id = ? ORDER BY created_at`).bind(this.userId).all<NoteRow>();
      all = await this.hydrateChunked(results);
    }
    return {
      user: await this.db.prepare(`SELECT id, login, name, email, role, created_at FROM users WHERE id = ?`).bind(this.userId).first(),
      notes: all,
      plans: await Promise.all((await this.listPlans()).map((p) => this.getPlan(String(p.id)))),
      progress: await q(`SELECT target, status, depth, confidence, updated_at FROM progress WHERE user_id = ?`),
      study_log: await q(`SELECT target, minutes, checkpoint, confidence, created_at FROM study_log WHERE user_id = ? ORDER BY created_at`),
      reviews: await q(`SELECT item, target, due_at, interval_days, streak, lapses, last_result FROM reviews WHERE user_id = ?`),
      attempts: await q(`SELECT * FROM attempts WHERE user_id = ? ORDER BY started_at`),
      feedback: await q(`SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at`),
      profile: await this.getProfile(),
      projects: await this.listProjects({ includeArchived: true }),
    };
  }

  private async hydrateChunked(rows: NoteRow[]) {
    const out: Note[] = [];
    for (let i = 0; i < rows.length; i += 50) out.push(...(await this.hydrate(rows.slice(i, i + 50))));
    return out;
  }

  async deleteAccount() {
    const tables = ['note_tags', 'note_targets', 'plan_items', 'reviews', 'progress', 'study_log', 'attempts', 'feedback', 'rate_limits', 'plans', 'notes', 'projects', 'profiles'];
    await this.db.batch([
      ...tables.map((t) => this.db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(this.userId)),
      this.db.prepare(`DELETE FROM users WHERE id = ?`).bind(this.userId),
    ]);
  }
}

/** Turns free text into a safe FTS5 query: each word quoted, prefix-matched. */
export function ftsQuery(text: string) {
  const words = text.match(/[\p{L}\p{N}]+/gu) ?? [];
  if (!words.length) return '""';
  return words.slice(0, 12).map((w) => `"${w}"*`).join(' ');
}

export { uuid };
