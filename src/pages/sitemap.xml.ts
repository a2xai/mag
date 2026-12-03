import type { APIRoute } from 'astro';
import { canonicalUrl, issuePath, withBase } from '../lib/paths';
import { publicIssues } from '../lib/publication';

export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const location = (path: string) => canonicalUrl(site, withBase(base, path));
  const urls = ['<url><loc>' + location('') + '</loc></url>'];
  for (const issue of await publicIssues()) {
    urls.push('<url><loc>' + location(issuePath(issue.slug)) + '</loc><lastmod>' +
      new Date(issue.updatedAt).toISOString() + '</lastmod></url>');
  }
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>\n', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
