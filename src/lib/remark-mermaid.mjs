import path from 'node:path';
import { visit } from 'unist-util-visit';
import { fromHtml } from 'hast-util-from-html';
import { renderMermaid, mermaidId, mermaidFigureHtml } from './mermaid-render.mjs';

// ```mermaid title="Caption"  ->  <figure class="mermaid-diagram"> with the SVG for both themes.
// Rendered at build time (src/lib/mermaid-render.mjs); a syntax error stops the build.
export default function remarkMermaid() {
  return async (tree, file) => {
    const jobs = [];
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang === 'mermaid' && parent && index != null) jobs.push({ node, index, parent });
    });
    if (!jobs.length) return;
    const where = path.relative(process.cwd(), file.path || 'unknown');
    await Promise.all(
      jobs.map(async ({ node, index, parent }, i) => {
        const caption = (node.meta || '').match(/title="([^"]*)"/)?.[1];
        let svgs;
        try {
          svgs = await renderMermaid(node.value, mermaidId(`${where}#${i}`));
        } catch (err) {
          const line = node.position?.start?.line;
          throw new Error(`Mermaid diagram in ${where}${line ? `:${line}` : ''}: ${err.message}`);
        }
        parent.children[index] = {
          type: 'mermaidDiagram',
          data: {
            hName: 'figure',
            hProperties: { className: ['mermaid-diagram'] },
            hChildren: fromHtml(mermaidFigureHtml(svgs, caption), { fragment: true }).children,
          },
        };
      }),
    );
  };
}
