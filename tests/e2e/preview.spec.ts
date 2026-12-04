import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const width of [360, 390, 768, 1024, 1440]) {
  test('home and 404 fit at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const home = await page.goto('/mag/');
    expect(home?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /나만의 AI 비서가/, level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: '지난 호부터 최신호까지' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://a2xai.github.io/mag/');
    await expect(page.locator('link[rel="stylesheet"]').first()).toHaveAttribute('href', /^\/mag\/_astro\//);
    const masthead = page.getByRole('link', { name: 'AI 따라잡기 매거진 홈' });
    expect((await masthead.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('#weekly a')).toHaveAttribute('href', 'releases/weekly/no001/v2.2/index.html');
    await expect(page.locator('#trend a')).toHaveAttribute('href', 'releases/trend/tr001/v1.1/index.html#quick');
    const missing = await page.goto('/mag/does-not-exist/');
    expect(missing?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다' })).toBeVisible();
    await expect(page.getByRole('link', { name: '매거진 홈' })).toHaveAttribute('href', '/mag/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('keyboard reaches content and layout reflows with text enlarged 200%', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/mag/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: '본문으로 건너뛰기' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('preview public outputs match approved entries and each entry resolves', async ({ request }) => {
  const manifest = await request.get('/mag/manifest.json');
  const sitemap = await request.get('/mag/sitemap.xml');
  expect(manifest.ok()).toBeTruthy();
  expect(sitemap.ok()).toBeTruthy();
  const body = await manifest.json();
  const xml = await sitemap.text();
  expect(xml).toContain('<loc>https://a2xai.github.io/mag/</loc>');
  expect((xml.match(/<loc>/g) ?? []).length).toBe(body.issues.length + 1);
  for (const issue of body.issues) {
    expect(issue.checksum).toMatch(/^[a-f0-9]{64}$/);
    expect(issue.url).toBe('https://a2xai.github.io/mag/issues/' + issue.slug + '/');
    expect(xml).toContain('<loc>' + issue.url + '</loc>');
    expect((await request.get(new URL(issue.url).pathname)).ok()).toBeTruthy();
  }
  expect(await readFile('dist/404.html', 'utf8')).toContain('content="noindex"');
});
