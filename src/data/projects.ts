// /projects/ lists GitHub repos, with stars and languages fetched at build time.
// Leave PROJECTS empty to list every public, non-fork repo of GITHUB_USER except this site.
// Add entries to pick, order and describe them yourself.
export const GITHUB_USER = '0xH0k4';

export interface ProjectEntry {
  repo: string; // repo name under GITHUB_USER, or "owner/name"
  name?: string;
  description?: string;
  tags?: string[];
  featured?: boolean;
}

export const PROJECTS: ProjectEntry[] = [];
