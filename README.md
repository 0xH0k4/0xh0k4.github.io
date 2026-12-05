# 0xh0k4.github.io

Source of [0xh0k4.com](https://0xh0k4.com): long-form security writeups. Built with Astro, served by GitHub Pages.

## Run it

```sh
npm ci
npm run dev            # http://127.0.0.1:4321, drafts visible, live reload
npm run build          # production build in dist/ (drafts excluded) + search index
npm run build:review   # same, but drafts included, for checking before publishing
npm run preview        # serve dist/ on http://127.0.0.1:4321
npm run check          # type check
```

Node 26 (see `.nvmrc`). Mermaid diagrams are drawn at build time in the installed Google Chrome (GitHub's runners have it); elsewhere set `CHROME_PATH`.

## Write a post

One post = one folder:

```
src/content/posts/my-post/
  index.mdx        # the writeup
  poster.png       # optional cover, 1200x630 (1.91:1)
  shot-1.png       # screenshots, referenced with ./shot-1.png
```

The folder name is the URL: `/posts/my-post/`.

Frontmatter:

```yaml
---
title: 'Unpacking a toy packer by hand'
description: 'One or two sentences. Shown on cards, in search and in link previews.'
date: 2026-12-05
category: reverse-engineering   # slug from src/data/categories.ts
tags: [packers, x64dbg]
cover: ./poster.png             # optional
coverAlt: 'What the poster shows'
series: 'Binary foundations'    # optional
seriesPart: 1
level: intro                    # intro | intermediate | advanced
tlp: clear                      # optional: clear | green | amber | amber+strict | red
featured: false                 # pinned on the home page
draft: true                     # flip to false to publish
toc: true
---
```

No cover? The site draws a poster from the topic color, and builds the link preview image at `/og/<slug>.png`.

Drafts (`draft: true`) stay on the writing machine and are never committed; they show in `npm run dev` and `npm run build:review` only. The writing guide, a draft post with every block (callouts, code options, tabs, hex dumps, sample cards, IOC tables, ATT&CK tables, YARA/Sigma rule blocks, findings, timelines, figures, galleries, before/after sliders, Mermaid diagrams), is one of them.

Components need no import in `.mdx` files. Besides the basics, there are blocks for low-level work:

| Block | Use |
|---|---|
| `StackFrame` | Stack layout with offsets from rbp/rsp and an overflow arrow |
| `Struct` | C struct to offsets, sizes, padding and a byte map (paste the struct) |
| `BitField` | RFC-style bit layouts: protocol headers, flag registers |
| `SideBySide` | Two code blocks next to each other (asm and pseudocode, before and after) |
| `CodeNotes` | Numbered notes pinned to lines of a code block |
| `Asciicast` | Terminal recordings from `public/casts/*.cast` (self-hosted player) |
| `OpenIn` | Prefilled links to CyberChef, Compiler Explorer, explainshell |
| `Term` | Glossary tooltip; terms live in `src/data/glossary.ts` |
| `Challenge` | CTF challenge card |
| `CmdTable` | Command reference card (used by cheatsheets) |
| `Annotated` | Screenshot with numbered pins and boxes, notes underneath |
| `RegDecode` | CR0, CR4, RFLAGS, EFER (or your own layout) split into flags |
| `PageWalk` | Virtual address split into paging indexes, entry offsets, canonical check |

## Sections

| Path | Source |
|---|---|
| `/posts/` | `src/content/posts/` |
| `/paths/` | `src/content/paths/<name>.md`: ordered posts, cheatsheets and links; progress stays in the reader's browser |
| `/ctf/` | any post with a `ctf:` block in its frontmatter |
| `/cheatsheets/` | `src/content/cheatsheets/<name>.mdx` (`title`, `description`, `tool`, `category`, `tags`, `updated`, `draft`) |
| `/projects/` | GitHub repos fetched at build time; curate in `src/data/projects.ts`. `SKIP_GITHUB=1` skips the fetch |
| `/uses/`, `/now/` | `src/content/pages/<slug>.mdx`; hidden while `draft: true` |
| `/archive/`, `/glossary/`, `/tags/`, `/categories/` | generated |

Posts that link to each other get a "Referenced by" list automatically.

## Topics

`src/data/categories.ts`. Each topic has a slug, a short code, a hue and a one-line blurb. Add one and it gets its own color, page and posters.

## Publish

1. Set `draft: false`.
2. Check screenshots: no hostnames, usernames, paths, IPs, clock or taskbar; strip image metadata.
3. `npm run build` must pass.
4. Commit and push to `main`. The GitHub Action builds and deploys in about a minute.

Pages setting: Settings > Pages > Source: **GitHub Actions**. Custom domain: **0xh0k4.com** (DNS on Cloudflare, records set to DNS only).

## Layout

```
src/
  components/        site chrome (header, search, cards, posters, TOC)
  components/mdx/    blocks usable inside posts
  content/posts/     the writeups
  data/              topics
  layouts/           Base and Post
  lib/               helpers, markdown plugins, OG image renderer
  pages/             routes, RSS, OG images
  styles/            tokens, base styles, article typography
ec.config.mjs        code block themes and languages (YARA grammar included)
```

## License

Site code: [MIT](LICENSE). Writeups, cheatsheets, paths and images: [CC BY-NC 4.0](LICENSE-CONTENT.md).
