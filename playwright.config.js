const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./tests/global-setup.js'),
  timeout: 120000,          // 2 min — cold start is 50-60s, agentic tests need headroom
  retries: 1,               // keep 1 retry, but global-setup should eliminate most cold flakes
  use: {
    baseURL: 'https://hospital-frontend-kiaeto.vercel.app',
    headless: true,
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
