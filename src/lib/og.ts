// Build-time social cards (1200x630 PNG) for X / link previews. No network calls.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { oklchToHex, hexToRgba } from './color';
import { rng, hexByte } from './seed';
import type { Category } from '../data/categories';

const BG = '#08090b';
const TEXT = '#eeede8';
const MUTED = '#8d939c';
const ACCENT = '#c4f04a';

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, attrs: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children: Array.isArray(children) ? children.filter(Boolean) : children, ...attrs },
});

const fontFile = (pkg: string, file: string) => fs.readFileSync(path.join(process.cwd(), 'node_modules', pkg, 'files', file));

let fontCache: Parameters<typeof satori>[1]['fonts'] | undefined;
function fonts() {
  fontCache ??= [
    { name: 'Space Grotesk', data: fontFile('@fontsource/space-grotesk', 'space-grotesk-latin-700-normal.woff'), weight: 700, style: 'normal' },
    { name: 'Space Grotesk', data: fontFile('@fontsource/space-grotesk', 'space-grotesk-latin-ext-700-normal.woff'), weight: 700, style: 'normal' },
    { name: 'Space Grotesk', data: fontFile('@fontsource/space-grotesk', 'space-grotesk-latin-500-normal.woff'), weight: 500, style: 'normal' },
    { name: 'JetBrains Mono', data: fontFile('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'JetBrains Mono', data: fontFile('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'), weight: 700, style: 'normal' },
  ];
  return fontCache;
}

function ringsUri(core: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5" fill="none" stroke="${TEXT}" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="2 2.6"/><circle cx="16" cy="16" r="10.5" fill="none" stroke="${TEXT}" stroke-opacity=".7" stroke-width="1.6"/><circle cx="16" cy="16" r="6.5" fill="none" stroke="${core}" stroke-width="1.8"/><circle cx="16" cy="16" r="2.8" fill="${core}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// Cut at a word boundary so a preview never ends mid-word.
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.]+$/, '') + '...' : s);

function hexColumn(seed: string, rows: number, cols: number) {
  const r = rng(seed);
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => hexByte(r)).join(' '));
}

async function toPng(tree: Node): Promise<Uint8Array> {
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: fonts() });
  return new Uint8Array(await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer());
}

function brandRow(right: Node) {
  return el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
    el('div', { display: 'flex', alignItems: 'center', gap: 14 }, [
      el('img', { width: 42, height: 42 }, undefined, { src: ringsUri(ACCENT), width: 42, height: 42 }),
      el('div', { display: 'flex', fontFamily: 'JetBrains Mono', fontSize: 26, fontWeight: 700, color: TEXT }, '0xH0k4'),
    ]),
    right,
  ]);
}

export async function renderPostOg(opts: {
  title: string;
  description: string;
  /** Chip text and color: a topic, or any label with a hue (CTF kind, cheatsheet, path). */
  category: Pick<Category, 'name' | 'hue' | 'chroma'>;
  /** Bottom-left line. Defaults to "date / N min read". */
  foot?: string;
  date?: string;
  minutes?: number;
  seed: string;
}): Promise<Uint8Array> {
  const cat = oklchToHex(0.82, 0.13 * (opts.category.chroma ?? 1), opts.category.hue);
  const t = opts.title;
  const titleSize = t.length > 80 ? 50 : t.length > 56 ? 58 : t.length > 34 ? 68 : 78;
  const lines = hexColumn(opts.seed, 19, 8);

  const tree = el('div', { width: 1200, height: 630, display: 'flex', position: 'relative', background: BG, color: TEXT, fontFamily: 'Space Grotesk', overflow: 'hidden' }, [
    el('div', { position: 'absolute', top: -260, right: -200, width: 760, height: 760, borderRadius: 9999, display: 'flex', backgroundImage: `radial-gradient(circle, ${hexToRgba(cat, 0.28)} 0%, ${hexToRgba(cat, 0)} 68%)` }),
    el(
      'div',
      { position: 'absolute', top: 34, right: 52, display: 'flex', flexDirection: 'column', fontFamily: 'JetBrains Mono', fontSize: 21, lineHeight: 1.4, color: hexToRgba(TEXT, 0.1) },
      lines.map((l, i) => el('div', { display: 'flex', color: i % 5 === 2 ? hexToRgba(cat, 0.45) : undefined }, l)),
    ),
    el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '54px 64px 60px', width: '100%', height: '100%' }, [
      brandRow(
        el('div', { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderRadius: 999, border: `2px solid ${hexToRgba(cat, 0.45)}`, background: hexToRgba(cat, 0.12), color: cat, fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: 2, textTransform: 'uppercase' }, [
          el('div', { width: 10, height: 10, borderRadius: 999, background: cat, display: 'flex' }),
          el('div', { display: 'flex' }, opts.category.name),
        ]),
      ),
      el('div', { display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 940 }, [
        el('div', { display: 'flex', fontSize: titleSize, fontWeight: 700, lineHeight: 1.06, letterSpacing: -1.5 }, t),
        t.length < 70 ? el('div', { display: 'flex', maxWidth: 760, fontSize: 27, fontWeight: 500, color: '#a3a8b0', lineHeight: 1.35 }, clip(opts.description, 120)) : null,
      ]),
      el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 21, color: MUTED }, [
        el('div', { display: 'flex' }, opts.foot ?? `${opts.date}  /  ${opts.minutes} min read`),
        el('div', { display: 'flex', color: ACCENT }, '0xh0k4.com'),
      ]),
    ]),
    el('div', { position: 'absolute', left: 0, bottom: 0, width: 1200, height: 8, display: 'flex', backgroundImage: `linear-gradient(90deg, ${cat}, ${ACCENT})` }),
  ]);
  return toPng(tree);
}

export async function renderSiteOg(opts: { tagline: string; description: string }): Promise<Uint8Array> {
  const lines = hexColumn('0xh0k4-site', 19, 8);
  const tree = el('div', { width: 1200, height: 630, display: 'flex', position: 'relative', background: BG, color: TEXT, fontFamily: 'Space Grotesk', overflow: 'hidden' }, [
    el('div', { position: 'absolute', top: -220, right: -180, width: 760, height: 760, borderRadius: 9999, display: 'flex', backgroundImage: `radial-gradient(circle, ${hexToRgba(ACCENT, 0.2)} 0%, ${hexToRgba(ACCENT, 0)} 68%)` }),
    el(
      'div',
      { position: 'absolute', top: 34, right: 52, display: 'flex', flexDirection: 'column', fontFamily: 'JetBrains Mono', fontSize: 21, lineHeight: 1.4, color: hexToRgba(TEXT, 0.1) },
      lines.map((l) => el('div', { display: 'flex' }, l)),
    ),
    el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '54px 64px 60px', width: '100%', height: '100%' }, [
      brandRow(el('div', { display: 'flex', fontFamily: 'JetBrains Mono', fontSize: 20, color: MUTED }, 'research notebook')),
      el('div', { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900 }, [
        el('div', { display: 'flex', fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -2.5 }, [
          el('span', {}, 'Living in '),
          el('span', { color: ACCENT }, 'ring0'),
          el('span', {}, '.'),
        ]),
        el('div', { display: 'flex', fontSize: 28, fontWeight: 500, color: '#a3a8b0', lineHeight: 1.35 }, clip(opts.description, 150)),
      ]),
      el('div', { display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 21, color: MUTED }, [
        el('div', { display: 'flex' }, 'reversing / kernel / exploits / malware'),
        el('div', { display: 'flex', color: ACCENT }, '0xh0k4.com'),
      ]),
    ]),
    el('div', { position: 'absolute', left: 0, bottom: 0, width: 1200, height: 8, display: 'flex', background: ACCENT }),
  ]);
  return toPng(tree);
}
