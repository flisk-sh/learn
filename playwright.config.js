import { defineConfig } from '@playwright/test';

// Starts the site from this checkout, as a signed-out visitor. Set BASE_URL=https://learn.flisk.si to test the live site.
// Uses the installed Google Chrome, so no browser download is needed.
const LOCAL = 'http://localhost:8896';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: process.env.BASE_URL || LOCAL, channel: 'chrome', trace: 'on-first-retry' },
  // The second one is signed in, for the exam (made-up questions).
  webServer: process.env.BASE_URL ? undefined : [
    { command: 'bun scripts/dev.mjs', url: LOCAL, env: { PORT: '8896', LEARN_DEV_SIGNED_OUT: '1' } },
    { command: 'bun scripts/dev.mjs', url: 'http://localhost:8897', env: { PORT: '8897' } },
    // A third one for the badge panel: one exam each, because a deleted result still keeps the 3-day wait.
    { command: 'bun scripts/dev.mjs', url: 'http://localhost:8898', env: { PORT: '8898' } },
    // A fourth one whose computers run commands in a real shell, for the lessons.
    { command: 'bun scripts/dev.mjs', url: 'http://localhost:8899', env: { PORT: '8899', LEARN_DEV_SHELL: '1' } },
  ],
});
