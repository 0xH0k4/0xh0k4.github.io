import type { APIRoute } from 'astro';
import { renderSiteOg } from '../lib/og';
import { SITE } from '../site.config';

export const GET: APIRoute = async () => {
  const png = await renderSiteOg({ tagline: SITE.tagline, description: SITE.description });
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
