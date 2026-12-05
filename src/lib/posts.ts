import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from '../data/categories';

export type Post = CollectionEntry<'posts'>;

// Drafts show in `npm run dev` and in `npm run build:review`, never in the normal build.
export const SHOW_DRAFTS = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('posts', ({ data }) => SHOW_DRAFTS || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const postUrl = (p: Post) => `/posts/${p.id}/`;

export function formatDate(d: Date, style: 'short' | 'long' = 'short'): string {
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export function wordCount(body = ''): number {
  return body
    .replace(/^import\s.+$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export const readingTime = (body = '') => Math.max(1, Math.round(wordCount(body) / 225));

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function getTags(posts: Post[]) {
  const map = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of posts) {
    for (const t of p.data.tags) {
      const slug = slugify(t);
      const cur = map.get(slug);
      if (cur) cur.count++;
      else map.set(slug, { slug, name: t, count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getSeries(posts: Post[]) {
  const map = new Map<string, { slug: string; name: string; parts: Post[] }>();
  for (const p of posts) {
    const name = p.data.series;
    if (!name) continue;
    const slug = slugify(name);
    if (!map.has(slug)) map.set(slug, { slug, name, parts: [] });
    map.get(slug)!.parts.push(p);
  }
  for (const s of map.values()) s.parts.sort((a, b) => (a.data.seriesPart ?? 0) - (b.data.seriesPart ?? 0));
  return [...map.values()];
}

export function getRelated(post: Post, all: Post[], n = 3): Post[] {
  const tags = new Set(post.data.tags.map(slugify));
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => {
      let score = p.data.category === post.data.category ? 2 : 0;
      for (const t of p.data.tags) if (tags.has(slugify(t))) score++;
      if (post.data.series && p.data.series === post.data.series) score += 3;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.date.valueOf() - a.p.data.date.valueOf())
    .slice(0, n)
    .map((x) => x.p);
}

export function categoryCounts(posts: Post[]) {
  return CATEGORIES.map((c) => ({ ...c, count: posts.filter((p) => p.data.category === c.slug).length }));
}

/** Posts that link to `post` anywhere in their body. */
export function getBacklinks(post: Post, all: Post[]): Post[] {
  const re = new RegExp(`/posts/${post.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:/|["')#\\s]|$)`);
  return all.filter((p) => p.id !== post.id && re.test(p.body ?? ''));
}

export type Cheatsheet = CollectionEntry<'cheatsheets'>;

export async function getCheatsheets(): Promise<Cheatsheet[]> {
  const all = await getCollection('cheatsheets', ({ data }) => SHOW_DRAFTS || !data.draft);
  return all.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export async function getPages() {
  return getCollection('pages', ({ data }) => SHOW_DRAFTS || !data.draft);
}
