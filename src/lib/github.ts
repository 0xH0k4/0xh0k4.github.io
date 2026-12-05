// Build-time GitHub lookup for /projects/. Never fails the build: no network, rate limit
// or SKIP_GITHUB=1 just means an empty list. In CI, GITHUB_TOKEN raises the rate limit.
import { GITHUB_USER, PROJECTS } from '../data/projects';

export interface Repo {
  name: string;
  fullName: string;
  url: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updated: Date;
  featured: boolean;
  tags: string[];
}

interface ApiRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
}

let cache: Promise<Repo[]> | undefined;

async function api<T>(path: string): Promise<T | null> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'static-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      console.warn(`[projects] GitHub API ${res.status} for ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (e) {
    console.warn(`[projects] GitHub API unreachable (${(e as Error).message})`);
    return null;
  }
}

const toRepo = (r: ApiRepo, extra?: { name?: string; description?: string; tags?: string[]; featured?: boolean }): Repo => ({
  name: extra?.name ?? r.name,
  fullName: r.full_name,
  url: r.html_url,
  description: extra?.description ?? r.description ?? '',
  language: r.language,
  stars: r.stargazers_count,
  forks: r.forks_count,
  topics: r.topics ?? [],
  updated: new Date(r.pushed_at),
  featured: extra?.featured ?? false,
  tags: extra?.tags ?? [],
});

async function load(): Promise<Repo[]> {
  if (process.env.SKIP_GITHUB === '1') return [];
  if (PROJECTS.length) {
    const out: Repo[] = [];
    for (const p of PROJECTS) {
      const full = p.repo.includes('/') ? p.repo : `${GITHUB_USER}/${p.repo}`;
      const r = await api<ApiRepo>(`/repos/${full}`);
      if (r && !r.private) out.push(toRepo(r, p));
    }
    return out;
  }
  const list = await api<ApiRepo[]>(`/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=pushed`);
  if (!list) return [];
  return list
    // skip forks, this site and the profile README repo (<user>/<user>)
    .filter((r) => !r.fork && !r.private && ![`${GITHUB_USER}.github.io`, GITHUB_USER].some((n) => n.toLowerCase() === r.name.toLowerCase()))
    .map((r) => toRepo(r))
    .sort((a, b) => b.stars - a.stars || b.updated.valueOf() - a.updated.valueOf());
}

export const getRepos = () => (cache ??= load());
