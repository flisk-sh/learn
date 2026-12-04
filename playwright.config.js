import { defineConfig } from '@playwright/test';

// CI uses the local fixture server. Set BASE_URL to exercise a deployed site.
// Uses the installed Google Chrome, so no browser download is needed.
const local = Boolean(process.env.CI && !process.env.BASE_URL);
const localURL = 'http://localhost:8894';

export default defineConfig({
  webServer: local ? { command: 'bun scripts/dev.mjs', url: localURL, env: { LEARN_DEV_SIGNED_OUT: '1' } } : undefined,
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: process.env.BASE_URL || (local ? localURL : 'https://learn.flisk.si'), channel: 'chrome', trace: 'on-first-retry' },
});
