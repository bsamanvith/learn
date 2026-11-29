// The server's own GitHub access (GITHUB_REPO_TOKEN): files feedback as issues and opens pull
// requests for maintainer tools. It never pushes to main and never merges.
import type { Env } from './env';
import { UserError } from './util';

const API = 'https://api.github.com';

export class RepoClient {
  constructor(
    private token: string,
    readonly repo: string,
  ) {}

  static from(env: Env): RepoClient | null {
    return env.GITHUB_REPO_TOKEN ? new RepoClient(env.GITHUB_REPO_TOKEN, env.GITHUB_REPO) : null;
  }

  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'learn-mcp',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 404 && method === 'GET') return null as T;
    if (!res.ok) throw new Error(`GitHub ${method} ${path}: ${res.status} ${await res.text()}`);
    return (res.status === 204 ? null : await res.json()) as T;
  }

  createIssue(title: string, body: string, labels: string[]) {
    return this.call<{ number: number; html_url: string }>('POST', `/repos/${this.repo}/issues`, { title, body, labels });
  }

  getIssue(number: number) {
    return this.call<{ state: string; state_reason: string | null; html_url: string } | null>('GET', `/repos/${this.repo}/issues/${number}`);
  }

  async getFile(path: string, ref = 'main'): Promise<{ content: string; sha: string } | null> {
    const f = await this.call<{ content: string; sha: string; encoding: string } | null>('GET', `/repos/${this.repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(ref)}`);
    if (!f) return null;
    return { content: decodeBase64(f.content), sha: f.sha };
  }

  /** Creates a branch off main, writes the files on it and opens a pull request. */
  async openPullRequest(opts: { branch: string; title: string; body: string; message: string; files: { path: string; content: string }[] }) {
    const main = await this.call<{ object: { sha: string } }>('GET', `/repos/${this.repo}/git/ref/heads/main`);
    if (!main) throw new Error('No main branch');
    await this.call('POST', `/repos/${this.repo}/git/refs`, { ref: `refs/heads/${opts.branch}`, sha: main.object.sha });
    for (const f of opts.files) {
      const existing = await this.getFile(f.path, opts.branch);
      await this.call('PUT', `/repos/${this.repo}/contents/${encodePath(f.path)}`, {
        message: opts.message,
        content: encodeBase64(f.content),
        branch: opts.branch,
        ...(existing ? { sha: existing.sha } : {}),
      });
    }
    return this.call<{ number: number; html_url: string }>('POST', `/repos/${this.repo}/pulls`, { title: opts.title, head: opts.branch, base: 'main', body: opts.body });
  }

  listOpenPulls() {
    return this.call<{ number: number; title: string; html_url: string; head: { ref: string } }[]>('GET', `/repos/${this.repo}/pulls?state=open&per_page=50`);
  }
}

export function requireRepo(env: Env) {
  const client = RepoClient.from(env);
  if (!client) throw new UserError('The server has no GitHub repo token yet (GITHUB_REPO_TOKEN), so it cannot open issues or pull requests.');
  return client;
}

const encodePath = (p: string) => p.split('/').map(encodeURIComponent).join('/');

function encodeBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function decodeBase64(b64: string) {
  const bin = atob(b64.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
