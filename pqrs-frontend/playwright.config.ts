import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:14000';

export default defineConfig({
  testDir: './e2e/specs',
  fullyParallel: false,
  // Run separate spec files concurrently in CI, while keeping each file's
  // tests ordered (the admin specs share a seeded administrator account).
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ignoreHTTPSErrors: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
