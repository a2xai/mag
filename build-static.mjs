import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const publicFiles = ['index.html', 'catalog.json', 'robots.txt', 'sitemap.xml', 'assets', 'releases', 'articles'];

function isPublicationDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function publicUrl(relativePath, directory, baseUrl) {
  const segments = typeof relativePath === 'string' ? relativePath.split('/') : [];
  if (
    segments[0] !== directory ||
    segments.length < 2 ||
    segments.some(segment => !/^[a-zA-Z0-9._-]+$/.test(segment) || segment === '.' || segment === '..') ||
    !fs.statSync(path.join(root, ...segments), { throwIfNoEntry: false })?.isFile()
  ) {
    throw new Error('Missing or invalid public file for latest.json: ' + relativePath);
  }
  return new URL(relativePath, baseUrl);
}

function latestFeature(catalog) {
  if (catalog.schema_version !== 1 || !Array.isArray(catalog.items)) {
    throw new Error('Unsupported magazine catalog for latest.json');
  }

  // Publication dates are recorded in Korea Standard Time (UTC+09:00).
  const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const output = { schema_version: 1, item: null };
  if (catalog.site?.mode !== 'production') return output;

  const [feature] = catalog.items
    .filter(item => item.category === 'featured' && item.approval === 'approved' &&
      item.status === 'published' && isPublicationDate(item.published_at) &&
      item.published_at <= today)
    .sort((left, right) =>
      right.published_at.localeCompare(left.published_at) ||
      right.sequence - left.sequence ||
      left.content_id.localeCompare(right.content_id, 'en'));

  if (!feature) return output;

  const baseUrl = new URL(catalog.site.canonical_base_url);
  if (baseUrl.href !== 'https://mag.a2x.kr/') {
    throw new Error('Unexpected canonical magazine URL for latest.json');
  }

  const articleUrl = publicUrl(feature.canonical_path, 'articles', baseUrl);
  articleUrl.pathname = articleUrl.pathname.replace(/\/index\.html$/, '/');
  const imageUrl = publicUrl(feature.thumbnail, 'releases', baseUrl);
  const { content_id, issue_label, title, summary, published_at } = feature;
  return {
    schema_version: 1,
    item: { content_id, issue_label, title, summary, published_at, url: articleUrl.href, image_url: imageUrl.href },
  };
}

const catalog = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));
const featureFeed = latestFeature(catalog);
fs.mkdirSync(dist, { recursive: true });
for (const name of publicFiles) {
  const source = path.join(root, name);
  if (!fs.existsSync(source)) throw new Error('Missing approved public asset: ' + name);
  fs.cpSync(source, path.join(dist, name), { recursive: true });
}
fs.writeFileSync(path.join(dist, 'latest.json'), JSON.stringify(featureFeed, null, 2) + '\n');
console.log('Static release staged in dist');
