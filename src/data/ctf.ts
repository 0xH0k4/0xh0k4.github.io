// CTF challenge kinds and their colors.
export const CTF_KINDS = {
  pwn: { label: 'Pwn', hue: 25 },
  rev: { label: 'Reversing', hue: 290 },
  web: { label: 'Web', hue: 75 },
  crypto: { label: 'Crypto', hue: 205 },
  forensics: { label: 'Forensics', hue: 250 },
  osint: { label: 'OSINT', hue: 150 },
  hardware: { label: 'Hardware', hue: 345 },
  mobile: { label: 'Mobile', hue: 175 },
  blockchain: { label: 'Blockchain', hue: 55 },
  misc: { label: 'Misc', hue: 0, chroma: 0 },
} as const;

export type CtfKind = keyof typeof CTF_KINDS;
export const CTF_KIND_SLUGS = Object.keys(CTF_KINDS) as [CtfKind, ...CtfKind[]];
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'insane'] as const;

export function kindStyle(k: CtfKind) {
  const d = CTF_KINDS[k] as { hue: number; chroma?: number };
  return `--hue:${d.hue};--chroma:${d.chroma ?? 1}`;
}
