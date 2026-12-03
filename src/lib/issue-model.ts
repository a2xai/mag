import { createHash } from 'node:crypto';
import { z } from 'zod';

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const timestamp = z.iso.datetime({ offset: true });
const link = z.url({ protocol: /^https$/ });
const issueAsset = z.string().regex(/^assets\/issues\/[a-z0-9-]+\/[a-z0-9][a-z0-9-]*\.webp$/);

export const issueSchema = z.strictObject({
  status: z.enum(['approved', 'draft', 'fixture']),
  sourceContentId: z.string().regex(/^\d{3,}$/),
  slug: id,
  title: text,
  summary: text,
  category: text,
  publishedAt: timestamp,
  updatedAt: timestamp,
  sourceCommit: z.string().regex(/^[a-f0-9]{40}$/),
  takeaways: z.array(text).min(1),
  sections: z.array(z.strictObject({
    id,
    title: text,
    paragraphs: z.array(text).min(1),
  })).min(1),
  slides: z.array(z.strictObject({
    id,
    sectionId: id,
    title: text,
    points: z.array(text).min(2).max(4),
  })).min(1),
  prompts: z.array(z.strictObject({ title: text, body: text, guidance: text })),
  sources: z.array(z.strictObject({ title: text, url: link, checkedOn: z.iso.date() })).min(1),
  assets: z.array(z.strictObject({
    path: issueAsset,
    alt: text,
    rights: text,
    aiGenerated: z.boolean(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  })),
  cover: issueAsset.optional(),
  coachInsight: z.strictObject({ author: text, body: text }).optional(),
  cta: z.array(z.strictObject({ label: text, url: link })),
}).superRefine((issue, context) => {
  function reject(path: string, message: string) {
    context.addIssue({ code: 'custom', path: [path], message });
  }
  const sectionIds = new Set(issue.sections.map(section => section.id));
  const slideIds = new Set(issue.slides.map(slide => slide.id));
  const assetPaths = new Set(issue.assets.map(asset => asset.path));
  if (sectionIds.size !== issue.sections.length) reject('sections', 'Section IDs must be unique.');
  if (slideIds.size !== issue.slides.length) reject('slides', 'Slide IDs must be unique.');
  if (issue.slides.some(slide => !sectionIds.has(slide.sectionId))) {
    reject('slides', 'Each slide must reference an existing section.');
  }
  if (assetPaths.size !== issue.assets.length ||
      issue.assets.some(asset => !asset.path.startsWith('assets/issues/' + issue.slug + '/'))) {
    reject('assets', 'Asset paths must be unique and use the issue slug directory.');
  }
  if (issue.cover && !assetPaths.has(issue.cover)) reject('cover', 'Cover must be listed in assets.');
  if (Date.parse(issue.updatedAt) < Date.parse(issue.publishedAt)) {
    reject('updatedAt', 'Update cannot precede publication.');
  }
  if (issue.sourceContentId === '001' || issue.slug === 'chatgpt-dots') {
    if (issue.sourceContentId !== '001' || issue.slug !== 'chatgpt-dots') {
      reject('slug', 'The inaugural issue uses sourceContentId 001 and slug chatgpt-dots.');
    }
    if (issue.status === 'approved' && issue.slides.length !== 15) {
      reject('slides', 'The inaugural issue requires 15 slides.');
    }
  }
});

export type Issue = z.infer<typeof issueSchema>;

export function selectApprovedIssues(issues: Issue[]) {
  const approved = issues.filter(issue => issue.status === 'approved');
  if (new Set(approved.map(issue => issue.slug)).size !== approved.length ||
      new Set(approved.map(issue => issue.sourceContentId)).size !== approved.length) {
    throw new Error('Approved issue slugs and source content IDs must be unique.');
  }
  return approved.sort((left, right) =>
    Date.parse(right.publishedAt) - Date.parse(left.publishedAt) ||
    left.slug.localeCompare(right.slug, 'en'));
}

function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize);
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
    return Object.fromEntries(entries.map(([key, item]) => [key, normalize(item)]));
  }
  return value;
}

export function issueChecksum(issue: Issue) {
  return createHash('sha256').update(JSON.stringify(normalize(issue)), 'utf8').digest('hex');
}

export function formatKoreanDate(timestamp: string) {
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeZone: 'Asia/Seoul' })
    .format(new Date(timestamp));
}
