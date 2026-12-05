// Shared color tones for diagrams and blocks. Same palette as the topic colors,
// so they stay readable in both themes.
export const TONE_HUES = { red: 25, amber: 75, green: 150, cyan: 205, blue: 250, violet: 290, pink: 345 } as const;
export type Tone = 'accent' | 'muted' | keyof typeof TONE_HUES;

/** Cycle used when a block does not set a tone per item. */
export const TONE_CYCLE: Tone[] = ['accent', 'violet', 'amber', 'cyan', 'pink', 'green', 'blue', 'red'];

export function toneColor(t?: Tone): string {
  if (!t || t === 'accent') return 'var(--accent)';
  if (t === 'muted') return 'var(--muted)';
  const hue = TONE_HUES[t];
  if (hue === undefined) throw new Error(`Unknown tone "${t}". Use: accent, muted, ${Object.keys(TONE_HUES).join(', ')}`);
  return `oklch(var(--cat-l) var(--cat-c) ${hue})`;
}

/** Sets --tc for one element. */
export const toneStyle = (t?: Tone) => `--tc:${toneColor(t)}`;

export const hex = (n: number, pad = 2) => '0x' + n.toString(16).toUpperCase().padStart(pad, '0');
