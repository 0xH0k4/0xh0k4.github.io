import { visit } from 'unist-util-visit';

// GitHub-style alerts in plain Markdown:
//   > [!NOTE]            > [!WARNING] Custom title
//   > Text here.          > Text here.
const TYPES = {
  NOTE: 'note',
  TIP: 'tip',
  INFO: 'info',
  IMPORTANT: 'important',
  WARNING: 'warning',
  CAUTION: 'caution',
  DANGER: 'danger',
  DEADEND: 'deadend',
  SUCCESS: 'success',
};

const LABELS = {
  note: 'Note',
  tip: 'Tip',
  info: 'Info',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
  danger: 'Danger',
  deadend: 'Dead end',
  success: 'Worked',
};

export default function remarkAlerts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const first = node.children?.[0];
      if (!first || first.type !== 'paragraph') return;
      const text = first.children?.[0];
      if (!text || text.type !== 'text') return;
      const m = text.value.match(/^\[!(\w+)\]([^\n]*)\n?/);
      if (!m) return;
      const type = TYPES[m[1].toUpperCase()];
      if (!type) return;

      const title = m[2].trim() || LABELS[type];
      text.value = text.value.slice(m[0].length);
      if (!text.value) first.children.shift();
      // Drop a leading line break left behind by the marker line.
      if (first.children[0]?.type === 'break') first.children.shift();
      if (first.children.length === 0) node.children.shift();

      node.data = {
        ...(node.data || {}),
        hName: 'aside',
        hProperties: { className: ['callout', `callout-${type}`], role: 'note' },
      };
      node.children.unshift({
        type: 'paragraph',
        data: { hProperties: { className: ['callout-title'] } },
        children: [{ type: 'text', value: title }],
      });
    });
  };
}
