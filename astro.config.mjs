// @ts-check
import { defineConfig } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import remarkAlerts from './src/lib/remark-alerts.mjs';
import remarkMermaid from './src/lib/remark-mermaid.mjs';
import rehypeTableWrap from './src/lib/rehype-table-wrap.mjs';

export default defineConfig({
  site: 'https://0xh0k4.com',
  trailingSlash: 'ignore',
  integrations: [
    // Expressive Code must come before MDX.
    expressiveCode(),
    mdx(),
    sitemap({ filter: (page) => !page.includes('/og/') && !page.endsWith('.png') }),
  ],
  markdown: {
    processor: unified({
      // Footnotes are the citation system: [^label] in the text, "References" at the end.
      // The label is visible (the default class hides it for screen readers only).
      remarkRehype: { footnoteLabel: 'References', footnoteLabelProperties: { className: [] } },
      remarkPlugins: [remarkMermaid, remarkAlerts],
      rehypePlugins: [
        // Ids first, so the TOC text does not pick up the anchor symbol.
        rehypeHeadingIds,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: { className: ['heading-anchor'], ariaLabel: 'Link to this section' },
            content: { type: 'text', value: '#' },
          },
        ],
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeTableWrap,
      ],
    }),
  },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
