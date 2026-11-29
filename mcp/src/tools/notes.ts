// Your notebook (6 tools): add_note, list_notes, update_note, answer_question, add_reference, archive_note.
// Notes are private unless marked public. Nothing is ever hard-deleted except by delete_my_account.
import { z } from 'zod';
import { UserError } from '../util';
import { type Ctx, guard, knownTarget, ok, type Register, signedIn } from './context';

const Kind = z.enum(['note', 'question', 'reference', 'link', 'research']);
const TARGET_HELP =
  'What the note is about: a subject or area (math/linalg), course id, chapter (math/linalg/svd), topic (math/linalg/svd#eckart-young), or "inbox" for a quick capture.';
const LOCATOR_HELP = 'Optional finer place inside the target: "slide 7", "paragraph 3", "exercise p2", "video 4:10".';

async function checkTargets(ctx: Ctx, target: string, also: string[] = []) {
  const index = await ctx.graph.index();
  const t = knownTarget(index, target).id;
  const a = also.map((x) => knownTarget(index, x, ['chapter', 'topic', 'course', 'subject']).id);
  return { target: t, also: a };
}

export const registerNotes: Register = (server, ctx) => {
  server.registerTool(
    'add_note',
    {
      title: 'Add a note',
      description:
        'Add a note to your notebook: a thought, a question you have, a reference, a "this reminds me of" link, or a research note. Questions stay open and come back in reviews until answered. Private unless public is true.',
      inputSchema: {
        target: z.string().describe(TARGET_HELP),
        body: z.string().min(1).max(20000).describe('Markdown'),
        kind: Kind.optional().describe('Default note'),
        title: z.string().max(200).optional(),
        locator: z.string().max(100).optional().describe(LOCATOR_HELP),
        also: z.array(z.string()).max(20).optional().describe('Other chapter or topic ids this note is about (for link: the chapter it links to)'),
        tags: z.array(z.string().max(40)).max(20).optional(),
        public: z.boolean().optional(),
      },
    },
    guard(async (a) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const { target, also } = await checkTargets(ctx, a.target, a.also);
      const kind = a.kind ?? 'note';
      if (kind === 'link' && !also.length) throw new UserError('A link note needs the chapter it links to in "also".');
      const note = await store.addNote({ kind, body: a.body, title: a.title, target, locator: a.locator, also, tags: a.tags, public: a.public });
      if (kind === 'question') await store.scheduleReview(`note:${note.id}`, target, 1);
      return ok(note, `Saved ${kind} ${note.id}.`);
    }),
  );

  server.registerTool(
    'list_notes',
    {
      title: 'List my notes',
      description: 'Your notes, newest first. Filter by target (a chapter also matches its topics and slides), chapter, kind, status (active, open, answered, archived), tag, since (ISO date) or a text query.',
      inputSchema: {
        target: z.string().optional(),
        chapter: z.string().optional(),
        kind: Kind.optional(),
        status: z.enum(['active', 'open', 'answered', 'archived']).optional(),
        tag: z.string().optional(),
        since: z.string().optional(),
        query: z.string().optional(),
        limit: z.number().int().min(1).max(200).optional(),
      },
      annotations: { readOnlyHint: true },
    },
    guard(async (f) => {
      const { store } = signedIn(ctx);
      const notes = await store.listNotes(f);
      return ok({ count: notes.length, notes });
    }),
  );

  server.registerTool(
    'update_note',
    {
      title: 'Update a note',
      description: 'Edit a note: body, title, tags, extra targets (also) or public flag. Fields left out stay as they are.',
      inputSchema: {
        id: z.string(),
        body: z.string().min(1).max(20000).optional(),
        title: z.string().max(200).nullable().optional(),
        tags: z.array(z.string().max(40)).max(20).optional(),
        also: z.array(z.string()).max(20).optional(),
        public: z.boolean().optional(),
      },
    },
    guard(async ({ id, also, ...patch }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      const existing = await store.getNote(id);
      if (!existing) throw new UserError(`No note ${id} in your notebook`);
      const checked = also ? (await checkTargets(ctx, existing.target, also)).also : undefined;
      return ok(await store.updateNote(id, { ...patch, also: checked }));
    }),
  );

  server.registerTool(
    'answer_question',
    {
      title: 'Answer a question',
      description: 'Mark one of your open questions answered and keep the answer with it. It then comes back in reviews so the answer sticks.',
      inputSchema: { id: z.string(), answer: z.string().min(1).max(20000), sources: z.array(z.string()).max(20).optional().describe('URLs, chapter ids or citations') },
    },
    guard(async ({ id, answer, sources }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      return ok(await store.answerQuestion(id, answer, sources));
    }),
  );

  server.registerTool(
    'add_reference',
    {
      title: 'Add a reference',
      description: 'Attach a paper, book, video or post to a target. Give a URL, a DOI or an arXiv id; the server looks up the title and authors.',
      inputSchema: {
        target: z.string().describe(TARGET_HELP),
        url: z.string().url().optional(),
        doi: z.string().optional(),
        arxiv: z.string().optional(),
        why: z.string().min(1).max(2000).describe('Why it is worth reading here'),
        tags: z.array(z.string()).max(20).optional(),
        public: z.boolean().optional(),
      },
    },
    guard(async (a) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      if (!a.url && !a.doi && !a.arxiv) throw new UserError('Give a url, doi or arxiv id.');
      const { target } = await checkTargets(ctx, a.target);
      const meta = await lookupReference(a);
      const note = await store.addNote({
        kind: 'reference',
        title: meta.title ?? null,
        body: a.why,
        target,
        tags: a.tags,
        public: a.public,
        url: meta.url,
        refMeta: meta,
      });
      return ok(note, `Saved reference ${note.id}${meta.title ? `: ${meta.title}` : ''}.`);
    }),
  );

  server.registerTool(
    'archive_note',
    {
      title: 'Archive a note',
      description: 'Archive a note. It is hidden from lists and reviews but never deleted; list_notes with status archived shows it.',
      inputSchema: { id: z.string() },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    guard(async ({ id }) => {
      const { store } = signedIn(ctx);
      await store.rateLimit('writes', 300, 3600);
      return ok(await store.archiveNote(id));
    }),
  );
};

export interface RefMeta {
  url: string;
  title?: string;
  authors?: string[];
  year?: number;
  venue?: string;
  source: 'arxiv' | 'doi' | 'url';
  [k: string]: unknown;
}

const timeout = () => AbortSignal.timeout(5000);

/** Title and authors for an arXiv id, DOI or URL. Never throws: returns what it found. */
export async function lookupReference(a: { url?: string; doi?: string; arxiv?: string }): Promise<RefMeta> {
  const arxiv = a.arxiv ?? a.url?.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]{4}\.[0-9]{4,5}|[a-z\-]+\/[0-9]{7})/i)?.[1];
  if (arxiv) {
    const id = arxiv.replace(/^arxiv:/i, '').replace(/v\d+$/, '');
    const meta: RefMeta = { url: `https://arxiv.org/abs/${id}`, source: 'arxiv', arxiv: id };
    try {
      const res = await fetch(`https://export.arxiv.org/api/query?id_list=${encodeURIComponent(id)}`, { signal: timeout() });
      const xml = await res.text();
      const entry = xml.split('<entry>')[1] ?? '';
      meta.title = clean(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]);
      meta.authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map((m) => clean(m[1])!).slice(0, 20);
      const y = entry.match(/<published>(\d{4})/)?.[1];
      if (y) meta.year = Number(y);
    } catch (e) {
      console.warn('arxiv lookup failed', e);
    }
    return meta;
  }
  const doi = a.doi ?? a.url?.match(/doi\.org\/(10\.[^\s?#]+)/)?.[1];
  if (doi) {
    const meta: RefMeta = { url: `https://doi.org/${doi}`, source: 'doi', doi };
    try {
      const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { signal: timeout(), headers: { 'User-Agent': 'learn-mcp' } });
      if (res.ok) {
        const m = ((await res.json()) as { message: Record<string, any> }).message;
        meta.title = m.title?.[0];
        meta.authors = (m.author ?? []).map((x: { given?: string; family?: string }) => [x.given, x.family].filter(Boolean).join(' ')).slice(0, 20);
        meta.year = m.issued?.['date-parts']?.[0]?.[0];
        meta.venue = m['container-title']?.[0];
      }
    } catch (e) {
      console.warn('doi lookup failed', e);
    }
    return meta;
  }
  const url = a.url!;
  if (!/^https:\/\//.test(url)) throw new UserError('Only https URLs can be looked up.');
  const meta: RefMeta = { url, source: 'url' };
  try {
    const res = await fetch(url, { signal: timeout(), headers: { 'User-Agent': 'learn-mcp' }, redirect: 'follow' });
    if (res.ok && (res.headers.get('content-type') ?? '').includes('html')) {
      const head = (await res.text()).slice(0, 100_000);
      meta.title = clean(head.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i)?.[1] ?? head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
      const author = head.match(/<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)/i)?.[1];
      if (author) meta.authors = [clean(author)!];
    }
  } catch (e) {
    console.warn('url lookup failed', e);
  }
  return meta;
}

function clean(s?: string) {
  if (!s) return undefined;
  return s
    .replace(/\s+/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
    .slice(0, 300);
}
