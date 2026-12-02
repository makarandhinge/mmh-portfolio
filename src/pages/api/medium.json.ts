import type { APIRoute } from 'astro';
import { getMediumArticles } from '../../lib/medium';

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await getMediumArticles()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
