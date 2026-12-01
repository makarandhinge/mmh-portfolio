import type { APIRoute } from 'astro';
import { indexing } from '../data/site';

export const GET: APIRoute = ({ site }) =>
  new Response(
    indexing
      ? 'User-agent: *\nAllow: /\nSitemap: ' +
          new URL('/sitemap.xml', site).href +
          '\n'
      : 'User-agent: *\nAllow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
