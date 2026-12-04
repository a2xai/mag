import type { APIRoute } from 'astro';
import { issueChecksum } from '../lib/issue-model';
import { canonicalUrl, issuePath, withBase } from '../lib/paths';
import { publicIssues } from '../lib/publication';

export const GET: APIRoute = async ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const issues = (await publicIssues()).map(issue => {
    const checksum = issueChecksum(issue);
    console.info('[manifest] ' + issue.slug + ' sha256:' + checksum);
    return {
      sourceContentId: issue.sourceContentId,
      slug: issue.slug,
      title: issue.title,
      summary: issue.summary,
      publishedAt: issue.publishedAt,
      updatedAt: issue.updatedAt,
      url: canonicalUrl(site, withBase(base, issuePath(issue.slug))),
      image: issue.cover ? canonicalUrl(site, withBase(base, issue.cover)) : null,
      sourceCommit: issue.sourceCommit,
      checksum,
    };
  });
  return new Response(JSON.stringify({ issues }) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
