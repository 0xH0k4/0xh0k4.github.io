import { getCollection, type CollectionEntry } from 'astro:content';
import { getPosts, getCheatsheets, postUrl, readingTime, SHOW_DRAFTS } from './posts';

export type PathEntry = CollectionEntry<'paths'>;
export type StepKind = 'writeup' | 'ctf' | 'cheatsheet' | 'link';
export const STEP_LABEL: Record<StepKind, string> = { writeup: 'Writeup', ctf: 'CTF', cheatsheet: 'Cheatsheet', link: 'Reading' };

export interface PathStep {
  /** Progress key, shared by every path that includes the same item. */
  key: string;
  kind: StepKind;
  title: string;
  url: string;
  description?: string;
  note?: string;
  minutes?: number;
  external: boolean;
}
export interface LearningPath {
  id: string;
  url: string;
  entry: PathEntry;
  steps: PathStep[];
  minutes: number;
}

async function load(): Promise<LearningPath[]> {
  const [entries, posts, sheets, allPosts, allSheets] = await Promise.all([
    getCollection('paths', ({ data }) => SHOW_DRAFTS || !data.draft),
    getPosts(),
    getCheatsheets(),
    getCollection('posts'),
    getCollection('cheatsheets'),
  ]);
  const postMap = new Map(posts.map((p) => [p.id, p]));
  const sheetMap = new Map(sheets.map((s) => [s.id, s]));
  const out: LearningPath[] = [];
  for (const entry of entries) {
    const steps: PathStep[] = [];
    for (const s of entry.data.steps) {
      if (s.post) {
        const p = postMap.get(s.post);
        if (!p) {
          // A draft is skipped in the public build; an unknown id is a typo and stops the build.
          if (allPosts.some((x) => x.id === s.post)) continue;
          throw new Error(`Path "${entry.id}": no post with id "${s.post}"`);
        }
        steps.push({ key: `post:${p.id}`, kind: p.data.ctf ? 'ctf' : 'writeup', title: s.title ?? p.data.title, url: postUrl(p), description: p.data.description, note: s.note, minutes: readingTime(p.body), external: false });
      } else if (s.cheatsheet) {
        const c = sheetMap.get(s.cheatsheet);
        if (!c) {
          if (allSheets.some((x) => x.id === s.cheatsheet)) continue;
          throw new Error(`Path "${entry.id}": no cheatsheet with id "${s.cheatsheet}"`);
        }
        steps.push({ key: `sheet:${c.id}`, kind: 'cheatsheet', title: s.title ?? c.data.title, url: `/cheatsheets/${c.id}/`, description: c.data.description, note: s.note, external: false });
      } else if (s.url) {
        steps.push({ key: `link:${s.url}`, kind: 'link', title: s.title!, url: s.url, note: s.note, external: true });
      }
    }
    if (steps.length) out.push({ id: entry.id, url: `/paths/${entry.id}/`, entry, steps, minutes: steps.reduce((a, s) => a + (s.minutes ?? 0), 0) });
  }
  return out.sort((a, b) => a.entry.data.order - b.entry.data.order || a.entry.data.title.localeCompare(b.entry.data.title));
}

let cache: Promise<LearningPath[]> | undefined;
/** Paths with their steps resolved. Draft posts and sheets drop out of the public build. */
export function getPaths(): Promise<LearningPath[]> {
  if (import.meta.env.DEV) return load();
  return (cache ??= load());
}

/** Every path that includes this post, with the post's position in it. */
export async function pathsForPost(postId: string) {
  const key = `post:${postId}`;
  return (await getPaths()).flatMap((path) => {
    const i = path.steps.findIndex((s) => s.key === key);
    return i < 0 ? [] : [{ path, index: i, prev: path.steps[i - 1], next: path.steps[i + 1] }];
  });
}
