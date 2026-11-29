// Practice and progress (8 tools): set_status, log_session, quiz_me, record_answer, get_exercises,
// start_exam, get_rubric, record_result. Exams are honour-system: rubrics are public in the repo;
// the server only releases them after answers are recorded, as a courtesy.
import { z } from 'zod';
import { chapterOf, expandTargets, requiresClosure, view } from '../graph/planner';
import type { Check } from '../graph/types';
import type { UserStore } from '../store/user-store';
import { UserError } from '../util';
import { type Ctx, guard, knownTarget, ok, type Register, requireChapter, signedIn } from './context';

/** The question text for a review item: a chapter check id or note:<id>. */
export async function reviewItemText(ctx: Ctx, store: UserStore, item: string): Promise<string> {
  if (item.startsWith('note:')) {
    const n = await store.getNote(item.slice(5));
    return n ? `Your question: ${n.title ? `${n.title}. ` : ''}${n.body}` : '(archived question)';
  }
  const rec = await ctx.graph.chapter(chapterOf(item));
  return rec?.checks.find((c) => c.id === item)?.q ?? `(check ${item} no longer exists)`;
}

function targetOfItem(item: string) {
  // <chapter>#<anchor>/<n> -> <chapter>#<anchor>
  const slash = item.lastIndexOf('/');
  return item.includes('#') && slash > item.indexOf('#') ? item.slice(0, slash) : chapterOf(item);
}

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const registerPractice: Register = (server, ctx) => {
  server.registerTool(
    'set_status',
    {
      title: 'Set my status',
      description: 'Mark a chapter or topic reading, done or mastered, optionally with the depth reached (D1–D3) and a confidence 1–5. Moves your frontier and ticks plan items.',
      inputSchema: {
        target: z.string(),
        status: z.enum(['reading', 'done', 'mastered']),
        depth: z.enum(['D1', 'D2', 'D3']).optional(),
        confidence: z.number().int().min(1).max(5).optional(),
      },
      annotations: { idempotentHint: true },
    },
    guard(async (a) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const t = knownTarget(index, a.target, ['chapter', 'topic', 'course']).id;
      await store.setStatus(t, a.status, a.depth, a.confidence);
      // Done chapters seed their checks into the review queue.
      if (a.status !== 'reading' && !t.includes('#')) {
        const rec = await ctx.graph.chapter(chapterOf(t));
        for (const c of rec?.checks ?? []) await store.scheduleReview(c.id, `${t}#${c.topic ?? ''}`.replace(/#$/, ''), a.confidence && a.confidence <= 2 ? 1 : 3);
      }
      return ok({ target: t, ...(await store.progressOf(t)) });
    }),
  );

  server.registerTool(
    'log_session',
    {
      title: 'Log a study session',
      description: 'Record a study session: what you studied, for how long, your checkpoint answer and confidence 1–5. Low confidence brings the topic back tomorrow.',
      inputSchema: {
        target: z.string(),
        minutes: z.number().int().min(1).max(600),
        checkpoint: z.string().max(10000).optional().describe('Your two-sentence statement of the idea, or the checkpoint task'),
        confidence: z.number().int().min(1).max(5).optional(),
      },
    },
    guard(async (a) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const t = knownTarget(index, a.target, ['chapter', 'topic']).id;
      const entry = await store.logSession(t, a.minutes, a.checkpoint ?? null, a.confidence ?? null);
      const current = await store.progressOf(chapterOf(t));
      if (!current) await store.setStatus(chapterOf(t), 'reading');
      if (a.confidence && a.confidence <= 2) {
        const rec = await ctx.graph.chapter(chapterOf(t));
        for (const c of (rec?.checks ?? []).filter((c) => !t.includes('#') || `${chapterOf(t)}#${c.topic}` === t)) await store.recordAnswer(c.id, targetOfItem(c.id), false, a.confidence);
      }
      return ok({ ...entry, target: t });
    }),
  );

  server.registerTool(
    'quiz_me',
    {
      title: 'Quiz me',
      description:
        'Retrieval questions: due reviews (scope due), one chapter or topic, or a course (mixed from chapters you have done, interleaved). Each comes with its answer for grading: ask the learner first, reveal after. Then call record_answer.',
      inputSchema: {
        scope: z.enum(['due', 'chapter', 'topic', 'course']),
        id: z.string().optional(),
        n: z.number().int().min(1).max(20).optional(),
      },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ scope, id, n }) => {
      const { store } = signedIn(ctx);
      const index = await ctx.graph.index();
      const count = n ?? 5;
      const questions: { question_id: string; target: string; question: string; answer?: string }[] = [];
      if (scope === 'due') {
        for (const r of await store.dueReviews(count)) {
          const text = await reviewItemText(ctx, store, r.item);
          let answer: string | undefined;
          if (r.item.startsWith('note:')) answer = (await store.getNote(r.item.slice(5)))?.answer ?? undefined;
          else answer = (await ctx.graph.chapter(chapterOf(r.item)))?.checks.find((c) => c.id === r.item)?.a;
          questions.push({ question_id: r.item, target: r.target, question: text, answer });
        }
        return ok({ scope, questions, note: questions.length ? undefined : 'Nothing is due. Try scope chapter or course.' });
      }
      if (!id) throw new UserError(`scope ${scope} needs an id`);
      let chapters: string[];
      let topicFilter: string | null = null;
      if (scope === 'course') {
        const c = knownTarget(index, id, ['course']).id;
        const { chapters: ms } = expandTargets(index, [c]);
        const all = [...ms, ...requiresClosure(index, ms)];
        const done = await store.doneSet();
        chapters = all.filter((x) => done.has(x));
        if (!chapters.length) chapters = all.slice(0, 3);
      } else if (scope === 'topic') {
        const t = knownTarget(index, id, ['topic']).id;
        chapters = [chapterOf(t)];
        topicFilter = t.split('#')[1];
      } else chapters = [requireChapter(index, id)];
      let pool: (Check & { chapter: string })[] = [];
      for (const ch of chapters.slice(0, 30)) {
        const rec = await ctx.graph.chapter(ch);
        pool.push(...(rec?.checks ?? []).filter((c) => !topicFilter || c.topic === topicFilter).map((c) => ({ ...c, chapter: ch })));
      }
      pool = shuffle(pool);
      for (const c of pool.slice(0, count)) questions.push({ question_id: c.id, target: targetOfItem(c.id), question: c.q, answer: c.a });
      // Your own open questions on these chapters.
      if (scope !== 'course') {
        for (const note of await store.listNotes({ chapter: chapters[0], kind: 'question', limit: 5 })) {
          if (questions.length >= count + 2) break;
          if (topicFilter && note.target !== `${chapters[0]}#${topicFilter}`) continue;
          questions.push({ question_id: `note:${note.id}`, target: note.target, question: `Your question: ${note.body}`, answer: note.answer ?? undefined });
        }
      }
      return ok({ scope, id, questions });
    }),
  );

  server.registerTool(
    'record_answer',
    {
      title: 'Record an answer',
      description: 'Record how a retrieval question went. Correct answers push the next review further out (expanding gaps); a miss or confidence of 2 or less brings it back tomorrow.',
      inputSchema: {
        question_id: z.string().describe('From quiz_me or todays_session'),
        correct: z.boolean(),
        confidence: z.number().int().min(1).max(5),
      },
    },
    guard(async ({ question_id, correct, confidence }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      let target: string;
      if (question_id.startsWith('note:')) {
        const note = await store.getNote(question_id.slice(5));
        if (!note) throw new UserError(`No question ${question_id}`);
        target = note.target;
      } else {
        const rec = await ctx.graph.chapter(chapterOf(question_id));
        if (!rec?.checks.some((c) => c.id === question_id)) throw new UserError(`Unknown check ${question_id}`);
        target = targetOfItem(question_id);
      }
      return ok(await store.recordAnswer(question_id, target, correct, confidence));
    }),
  );

  server.registerTool(
    'get_exercises',
    {
      title: 'Get exercises',
      description: 'Problems for a chapter (warm-up, core, hard, key), without solutions unless asked. Try each fully before asking for its solution.',
      inputSchema: {
        chapter: z.string(),
        level: z.enum(['warm-up', 'core', 'hard', 'key', 'code']).optional(),
        with_solutions: z.boolean().optional(),
      },
      annotations: { readOnlyHint: true },
    },
    guard(async ({ chapter, level, with_solutions }) => {
      const index = await ctx.graph.index();
      const id = requireChapter(index, chapter);
      const rec = await ctx.graph.chapter(id);
      const problems = (rec?.problems ?? []).filter((p) => !level || p.level === level).map(({ solution, ...p }) => (with_solutions ? { ...p, solution: solution ?? null } : { ...p, has_solution: !!solution }));
      return ok({ chapter: id, problems });
    }),
  );

  server.registerTool(
    'start_exam',
    {
      title: 'Start an exam',
      description:
        'Start a timed exam for a course or area. Returns the questions drawn by its blueprint, without rubrics. Collect the learner\'s answers, then call get_rubric with them to grade, then record_result.',
      inputSchema: { exam_id: z.string().optional(), scope: z.string().optional().describe('Or a course/area id to find its exam') },
    },
    guard(async ({ exam_id, scope }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const index = await ctx.graph.index();
      const entry = index.exams.find((e) => e.id === exam_id || (scope && e.scope === scope));
      if (!entry) throw new UserError(`No exam ${exam_id ?? `for ${scope}`}. Available: ${index.exams.map((e) => e.id).join(', ') || 'none yet'}`);
      const exam = await ctx.graph.exam(entry.id);
      if (!exam) throw new UserError(`Exam ${entry.id} is listed but its file is missing`);
      let picked = exam.questions;
      if (exam.blueprint.length) {
        picked = [];
        for (const b of exam.blueprint) {
          const pool = shuffle(exam.questions.filter((q) => q.topic === b.topic && (!b.difficulty || q.difficulty === b.difficulty) && !picked.includes(q)));
          picked.push(...pool.slice(0, b.count));
        }
      }
      const questions = picked.map(({ rubric, ...q }) => q);
      const attempt = await store.createAttempt('exam', exam.id, picked.map((q) => q.id));
      return ok({ attempt_id: attempt, exam: { id: exam.id, title: exam.title, minutes: exam.minutes }, questions, total_points: picked.reduce((s, q) => s + q.points, 0) });
    }),
  );

  server.registerTool(
    'get_rubric',
    {
      title: 'Get the marking rubric',
      description: 'Record the learner\'s answers for an exam attempt and get the rubric for each question, to grade them. Then call record_result with the points.',
      inputSchema: { attempt_id: z.string(), answers: z.record(z.string(), z.string()).describe('question id -> the learner\'s answer') },
    },
    guard(async ({ attempt_id, answers }) => {
      const { store } = signedIn(ctx);
      const attempt = await store.getAttempt(attempt_id);
      if (!attempt || attempt.kind !== 'exam') throw new UserError(`No exam attempt ${attempt_id}`);
      if (attempt.finished_at) throw new UserError('That attempt is already graded.');
      const exam = await ctx.graph.exam(attempt.target);
      if (!exam) throw new UserError('The exam file is missing');
      const ids: string[] = attempt.questions;
      const missing = ids.filter((q) => !(q in answers));
      if (missing.length) throw new UserError(`Answers missing for: ${missing.join(', ')}. Send an empty string for an unanswered question.`);
      await store.saveAnswers(attempt_id, answers);
      return ok({
        attempt_id,
        grade: ids.map((qid) => {
          const q = exam.questions.find((x) => x.id === qid)!;
          return { question_id: qid, topic: q.topic, prompt: q.prompt, points: q.points, rubric: q.rubric, answer: answers[qid] };
        }),
      });
    }),
  );

  server.registerTool(
    'record_result',
    {
      title: 'Record an exam result',
      description: 'Record the points for each question of a graded attempt. Weak topics (under 60%) go back into your review queue; a strong result (80%+) on a course exam marks the course mastered.',
      inputSchema: {
        attempt_id: z.string(),
        scores: z.array(z.object({ question_id: z.string(), points: z.number().min(0), comment: z.string().max(2000).optional() })),
        summary: z.string().max(5000).optional(),
      },
    },
    guard(async ({ attempt_id, scores, summary }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const attempt = await store.getAttempt(attempt_id);
      if (!attempt || attempt.kind !== 'exam') throw new UserError(`No exam attempt ${attempt_id}`);
      if (!attempt.answered_at) throw new UserError('Call get_rubric with the answers first.');
      if (attempt.finished_at) throw new UserError('That attempt is already graded.');
      const exam = (await ctx.graph.exam(attempt.target))!;
      const ids: string[] = attempt.questions;
      let score = 0;
      let max = 0;
      const byTopic = new Map<string, { got: number; of: number }>();
      for (const qid of ids) {
        const q = exam.questions.find((x) => x.id === qid)!;
        const s = scores.find((x) => x.question_id === qid);
        const got = Math.min(q.points, s?.points ?? 0);
        score += got;
        max += q.points;
        const t = byTopic.get(q.topic) ?? { got: 0, of: 0 };
        byTopic.set(q.topic, { got: t.got + got, of: t.of + q.points });
      }
      const weak = [...byTopic].filter(([, t]) => t.of && t.got / t.of < 0.6).map(([topic]) => topic);
      const index = await ctx.graph.index();
      for (const topic of weak) {
        const rec = await ctx.graph.chapter(chapterOf(topic));
        const anchor = topic.split('#')[1];
        for (const c of (rec?.checks ?? []).filter((c) => !anchor || c.topic === anchor)) await store.recordAnswer(c.id, targetOfItem(c.id), false, 1);
      }
      let mastered: string | null = null;
      if (max && score / max >= 0.8 && exam.scope && view(index).courses.has(exam.scope)) {
        await store.setStatus(exam.scope, 'mastered');
        mastered = exam.scope;
      }
      await store.finishAttempt(attempt_id, { scores, summary, by_topic: Object.fromEntries(byTopic), weak }, score, max);
      return ok({ attempt_id, score, max, percent: max ? Math.round((score / max) * 100) : 0, weak_topics: weak, mastered, next: weak.length ? 'Weak topics are in your review queue. my_paths with recompute will re-check your plan.' : undefined });
    }),
  );
};
