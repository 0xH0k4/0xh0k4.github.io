// One place to add, rename or recolor a topic.
// hue = OKLCH hue angle (0-360). chroma 0 = grey. short = code shown on generated posters.
export interface Category {
  slug: string;
  name: string;
  short: string;
  hue: number;
  chroma?: number;
  blurb: string;
}

export const CATEGORIES = [
  { slug: 'reverse-engineering', name: 'Reverse Engineering', short: 'RE', hue: 272, blurb: 'Taking binaries apart: file formats, compilers, protections, crackmes and weird bytes.' },
  { slug: 'malware-analysis', name: 'Malware Analysis', short: 'MAL', hue: 24, blurb: 'Unpacking, deobfuscation and how malicious code really works.' },
  { slug: 'exploit-dev', name: 'Exploit Development', short: 'XDEV', hue: 48, blurb: 'Bug classes, primitives, mitigations and the road from crash to control.' },
  { slug: 'kernel', name: 'Kernel & Internals', short: 'R0', hue: 128, blurb: 'Ring0, drivers, OS internals, hypervisors and firmware.' },
  { slug: 'maldev', name: 'Maldev & Tooling', short: 'DEV', hue: 320, blurb: 'How offensive tooling works inside, written up for builders and defenders.' },
  { slug: 'red-team', name: 'Red Teaming', short: 'RED', hue: 0, blurb: 'Adversary emulation, tradecraft and own-lab tests.' },
  { slug: 'pentest', name: 'Penetration Testing', short: 'PT', hue: 152, blurb: 'Methodology, findings and lab walkthroughs.' },
  { slug: 'web', name: 'Web Security', short: 'WEB', hue: 96, blurb: 'Browsers, parsers, auth flows and the bugs between them.' },
  { slug: 'audit', name: 'Security Audit', short: 'AUD', hue: 72, blurb: 'Code and design review, finding by finding.' },
  { slug: 'cloud', name: 'Cloud Security', short: 'CLD', hue: 176, blurb: 'Identity, control planes, containers and misconfigurations.' },
  { slug: 'threat-intel', name: 'Threat Intelligence', short: 'CTI', hue: 200, blurb: 'Tracking, clustering and reading the threat landscape.' },
  { slug: 'dfir', name: 'DFIR', short: 'IR', hue: 224, blurb: 'Forensics, incident response and timelines.' },
  { slug: 'blue-team', name: 'Blue Team & Detection', short: 'BLUE', hue: 248, blurb: 'Hardening, detection engineering and response.' },
  { slug: 'ai-security', name: 'AI Security', short: 'AI', hue: 296, blurb: 'Agents, harnesses, sandboxes and prompt injection.' },
  { slug: 'notes', name: 'Lab Notes', short: 'LOG', hue: 0, chroma: 0, blurb: 'Short notes, experiments and things learned the hard way.' },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: string): Category {
  return (CATEGORIES as readonly Category[]).find((c) => c.slug === slug) ?? CATEGORIES[CATEGORIES.length - 1];
}

/** Inline style that colors an element (and its children) in the topic color. Pair with class="cat". */
export function catStyle(c: Category): string {
  return `--hue: ${c.hue}; --chroma: ${c.chroma ?? 1};`;
}
