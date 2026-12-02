import type { APIRoute } from 'astro';
import { published } from '../lib/content';
import { indexing } from '../data/site';

export const GET: APIRoute = async ({ site }) => {
  const [projects, articles] = await Promise.all([
    published('projects'),
    published('blog'),
  ]);
  const paths = [
    '/',
    '/projects',
    '/blog',
    '/changelog',
    '/resume',
    ...projects
      .filter(({ data }) => !data.demo)
      .map(({ id }) => '/projects/' + id),
    ...articles.filter(({ data }) => !data.demo).map(({ id }) => '/blog/' + id),
  ];
  const entries = indexing
    ? paths
        .map(
          (path) =>
            '<url><loc>' +
            new URL(path, site).href.replace(/&/g, '&amp;') +
            '</loc></url>',
        )
        .join('')
    : '';
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      entries +
      '</urlset>\n',
    {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    },
  );
};
