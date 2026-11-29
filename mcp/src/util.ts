export const now = () => new Date().toISOString();
export const uuid = () => crypto.randomUUID();
export const shortId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12);

/** An error whose message is safe to show to the learner. */
export class UserError extends Error {}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'plan'
  );
}

export function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * 86400_000).toISOString();
}

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
