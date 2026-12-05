import type { APIRoute } from 'astro';
import { getPaths, type LearningPath } from '../../../lib/paths';
import { getCategory } from '../../../data/categories';
import { renderPostOg } from '../../../lib/og';

export async function getStaticPaths() {
  return (await getPaths()).map((p) => ({ params: { slug: p.id }, props: { path: p } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { path } = props as { path: LearningPath };
  const d = path.entry.data;
  const cat = d.category ? getCategory(d.category) : null;
  const png = await renderPostOg({
    title: d.title,
    description: d.description,
    category: { name: 'Learning path', hue: cat?.hue ?? 128, chroma: cat?.chroma },
    foot: [`${path.steps.length} steps`, path.minutes > 0 && `~${path.minutes} min of reading`].filter(Boolean).join('  /  '),
    seed: `path-${path.id}`,
  });
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
