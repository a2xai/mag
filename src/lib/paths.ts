export function withBase(base: string, path = '') {
  const prefix = base.replace(/^\/+|\/+$/g, '');
  const resource = path.replace(/^\/+/, '');
  return (prefix ? '/' + prefix + '/' : '/') + resource;
}

export function issuePath(slug: string) {
  return 'issues/' + slug + '/';
}

export function canonicalUrl(site: URL | undefined, path: string) {
  if (!site) throw new Error('Astro site must be configured for canonical URLs.');
  return new URL(path, site).href;
}
