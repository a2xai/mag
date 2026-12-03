import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://a2xai.github.io',
  base: '/mag',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
