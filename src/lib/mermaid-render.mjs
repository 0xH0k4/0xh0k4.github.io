// Build-time Mermaid: each diagram is rendered to SVG in headless Chrome, once per theme.
// No mermaid JavaScript reaches the reader. Results are cached in node_modules/.cache.
//
// Chrome: the installed Google Chrome (playwright channel "chrome"), or CHROME_PATH.
// GitHub's ubuntu runners ship Chrome, so CI needs no extra step.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, 'node_modules/.cache/h0k4-mermaid');
const MERMAID_JS = path.join(ROOT, 'node_modules/mermaid/dist/mermaid.min.js');
const INTER = path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
const RENDER_VERSION = 2;

// Diagram colors come from the site tokens in global.css, so a palette change re-renders everything.
function readTokens() {
  const css = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
  const block = (theme) => {
    const m = css.match(new RegExp(`\\[data-theme='${theme}'\\]\\s*\\{([^}]*)\\}`));
    if (!m) throw new Error(`mermaid-render: no [data-theme='${theme}'] block in global.css`);
    return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()]));
  };
  return { dark: block('dark'), light: block('light') };
}

function themeVariables(t, dark) {
  return {
    darkMode: dark,
    background: t.surface,
    primaryColor: t['surface-2'],
    primaryTextColor: t.text,
    primaryBorderColor: t['border-2'],
    secondaryColor: t['surface-3'],
    secondaryTextColor: t.text,
    secondaryBorderColor: t['border-2'],
    tertiaryColor: t['bg-2'],
    tertiaryTextColor: t.text,
    tertiaryBorderColor: t.border,
    lineColor: t.muted,
    textColor: t.text,
    mainBkg: t['surface-2'],
    nodeBorder: t['border-2'],
    clusterBkg: t['bg-2'],
    clusterBorder: t['border-2'],
    edgeLabelBackground: t.surface,
    titleColor: t.text,
    noteBkgColor: t['surface-3'],
    noteTextColor: t.text,
    noteBorderColor: t['border-2'],
    actorBkg: t['surface-2'],
    actorBorder: t['border-2'],
    actorTextColor: t.text,
    signalColor: t.muted,
    signalTextColor: t.text,
    fontSize: '14px',
  };
}

let configs;
function getConfigs() {
  if (configs) return configs;
  const tokens = readTokens();
  const base = {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
  };
  configs = {
    dark: { ...base, themeVariables: themeVariables(tokens.dark, true) },
    light: { ...base, themeVariables: themeVariables(tokens.light, false) },
  };
  return configs;
}

// One browser, one page, reused while a build is busy and closed when it goes quiet,
// so `astro build` can exit and `astro dev` does not keep Chrome running.
let browser = null;
let page = null;
let idle = null;
let queue = Promise.resolve();

async function getPage() {
  clearTimeout(idle);
  if (page) return page;
  const { chromium } = await import('playwright-core');
  const exe = process.env.CHROME_PATH;
  try {
    browser = await chromium.launch(exe ? { executablePath: exe } : { channel: 'chrome' });
  } catch (err) {
    throw new Error(`Mermaid needs Google Chrome to render diagrams at build time. Install it, or set CHROME_PATH. (${err.message.split('\n')[0]})`);
  }
  const p = await browser.newPage();
  const font = fs.readFileSync(INTER).toString('base64');
  await p.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:'Inter Variable';font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${font}) format('woff2')}body{margin:0;font-family:'Inter Variable',sans-serif}</style></head><body></body></html>`,
  );
  await p.addScriptTag({ path: MERMAID_JS });
  await p.evaluate(() => document.fonts.load('14px "Inter Variable"'));
  page = p;
  return page;
}

function scheduleClose() {
  clearTimeout(idle);
  idle = setTimeout(() => {
    const b = browser;
    browser = page = null;
    b?.close().catch(() => {});
  }, 1500);
}

const memo = new Map();

/**
 * Render one diagram for both themes. `id` must be unique on the page: mermaid scopes its CSS and
 * arrow markers with it. Returns { dark, light } SVG strings. Throws on a syntax error.
 */
export function renderMermaid(code, id) {
  const cfg = getConfigs();
  const key = createHash('sha256').update(JSON.stringify([RENDER_VERSION, id, code, cfg])).digest('hex').slice(0, 24);
  if (memo.has(key)) return memo.get(key);
  const file = path.join(CACHE_DIR, `${key}.json`);
  if (fs.existsSync(file)) {
    const hit = Promise.resolve(JSON.parse(fs.readFileSync(file, 'utf8')));
    memo.set(key, hit);
    return hit;
  }
  const job = async () => {
    const pg = await getPage();
    try {
      const out = {};
      for (const theme of ['dark', 'light']) {
        const res = await pg.evaluate(
          async ({ code, id, config }) => {
            const m = window.mermaid;
            m.initialize(config);
            try {
              return { svg: (await m.render(id, code)).svg };
            } catch (e) {
              return { error: String(e?.message ?? e) };
            }
          },
          { code, id: `${id}-${theme[0]}`, config: cfg[theme] },
        );
        if (res.error) throw new Error(res.error);
        out[theme] = res.svg;
      }
      fs.mkdirSync(CACHE_DIR, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(out));
      return out;
    } finally {
      scheduleClose();
    }
  };
  const p = queue.then(job, job);
  queue = p.catch(() => {});
  memo.set(key, p);
  p.catch(() => memo.delete(key));
  return p;
}

export const mermaidId = (seed) => `mmd-${createHash('sha256').update(seed).digest('hex').slice(0, 10)}`;

export const EXPAND_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>';

/** The figure markup shared by the ```mermaid fence and the <Mermaid> component. */
export function mermaidFigureHtml({ dark, light }, caption) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return (
    `<div class="mermaid-target"><div class="mmd mmd-dark">${dark}</div><div class="mmd mmd-light">${light}</div>` +
    `<button class="icon-btn mmd-expand" type="button" data-mmd-expand aria-label="Open the diagram full screen" title="Full screen">${EXPAND_ICON}</button></div>` +
    (caption ? `<figcaption>${esc(caption)}</figcaption>` : '')
  );
}
