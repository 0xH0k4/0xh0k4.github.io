import type { APIRoute } from 'astro';
import { getCheatsheets, formatDate, type Cheatsheet } from '../../../lib/posts';
import { getCategory } from '../../../data/categories';
import { renderPostOg } from '../../../lib/og';

export async function getStaticPaths() {
  return (await getCheatsheets()).map((s) => ({ params: { slug: s.id }, props: { sheet: s } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { sheet } = props as { sheet: Cheatsheet };
  const d = sheet.data;
  const cat = getCategory(d.category);
  const commands = (sheet.body?.match(/^\s*\[\s*['"`]/gm) ?? []).length;
  const png = await renderPostOg({
    title: d.title,
    description: d.description,
    category: { name: `Cheatsheet / ${d.tool}`, hue: cat.hue, chroma: cat.chroma },
    foot: [commands && `${commands} commands`, `updated ${formatDate(d.updated)}`].filter(Boolean).join('  /  '),
    seed: `sheet-${sheet.id}`,
  });
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
