import type { APIRoute } from 'astro';
import { getPosts, formatDate, readingTime, type Post } from '../../lib/posts';
import { getCategory } from '../../data/categories';
import { renderPostOg } from '../../lib/og';
import { CTF_KINDS } from '../../data/ctf';

export async function getStaticPaths() {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Post };
  const ctf = post.data.ctf;
  const kind = ctf ? (CTF_KINDS[ctf.kind] as { label: string; hue: number; chroma?: number }) : null;
  const png = await renderPostOg({
    title: post.data.title,
    description: post.data.description,
    category: ctf && kind ? { name: `CTF / ${kind.label}`, hue: kind.hue, chroma: kind.chroma } : getCategory(post.data.category),
    foot: ctf
      ? [ctf.event, ctf.points != null && `${ctf.points} pts`, ctf.difficulty].filter(Boolean).join('  /  ')
      : `${formatDate(post.data.date)}  /  ${readingTime(post.body)} min read`,
    seed: post.id,
  });
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
