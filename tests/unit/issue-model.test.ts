import assert from 'node:assert/strict';
import test from 'node:test';
import { formatKoreanDate, issueChecksum, issueSchema, selectApprovedIssues } from '../../src/lib/issue-model.ts';
import { canonicalUrl, issuePath, withBase } from '../../src/lib/paths.ts';

// Synthetic values live in the tests, outside the content loader and public directory.
const input = {
  status: 'approved',
  sourceContentId: '900',
  slug: 'schema-test',
  title: 'Title',
  summary: 'Summary',
  category: 'Test',
  publishedAt: '2026-01-01T09:00:00+09:00',
  updatedAt: '2026-01-01T00:00:00Z',
  sourceCommit: 'a'.repeat(40),
  takeaways: ['Summary'],
  sections: [{ id: 'intro', title: 'Intro', paragraphs: ['Text'] }],
  slides: [{ id: 'opening', sectionId: 'intro', title: 'Slide', points: ['Point A', 'Point B'] }],
  prompts: [],
  sources: [{ title: 'Reference', url: 'https://example.test/', checkedOn: '2026-01-01' }],
  assets: [],
  cta: [],
};

test('build selection filters drafts and fixtures and rejects duplicate publications', () => {
  const approved = issueSchema.parse(input);
  const draft = issueSchema.parse({ ...input, status: 'draft' });
  const fixture = issueSchema.parse({ ...input, status: 'fixture' });
  assert.deepEqual(selectApprovedIssues([draft, approved, fixture]), [approved]);
  assert.throws(() => selectApprovedIssues([approved, approved]), /must be unique/);
});

test('schema rejects invalid relationships and content metadata', () => {
  assert.equal(issueSchema.safeParse({ ...input, sections: [...input.sections, ...input.sections] }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, slides: [...input.slides, ...input.slides] }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, slides: [{ ...input.slides[0], sectionId: 'missing' }] }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, sourceContentId: '001', slug: 'chatgpt-dots' }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, updatedAt: '2025-01-01T00:00:00Z' }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, cover: 'assets/issues/schema-test/cover.webp' }).success, false);
  assert.equal(issueSchema.safeParse({ ...input, cta: [{ label: 'Test', url: 'ftp://example.test/' }] }).success, false);
});

test('checksum is stable across object key order and changes with editorial data', () => {
  const issue = issueSchema.parse(input);
  const reordered = Object.fromEntries(Object.entries(issue).reverse()) as typeof issue;
  assert.equal(issueChecksum(issue), issueChecksum(reordered));
  assert.notEqual(issueChecksum(issue), issueChecksum({ ...issue, title: 'Updated' }));
});

test('project Pages paths and custom-domain paths share the same helper', () => {
  assert.equal(withBase('/mag'), '/mag/');
  assert.equal(withBase('/mag/', issuePath('schema-test')), '/mag/issues/schema-test/');
  assert.equal(withBase('/mag/', 'assets/issues/schema-test/cover.webp'), '/mag/assets/issues/schema-test/cover.webp');
  assert.equal(withBase('/', 'sitemap.xml'), '/sitemap.xml');
  assert.equal(canonicalUrl(new URL('https://a2xai.github.io'), '/mag/'), 'https://a2xai.github.io/mag/');
  assert.equal(formatKoreanDate('2026-01-01T15:00:00Z'), '2026년 1월 2일');
});
