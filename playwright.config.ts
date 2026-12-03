import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:43917',
    ...(process.env.MAGAZINE_BROWSER_CHANNEL ? { channel: process.env.MAGAZINE_BROWSER_CHANNEL } : {}),
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 43917',
    url: 'http://127.0.0.1:43917/mag/',
    reuseExistingServer: false,
  },
});
