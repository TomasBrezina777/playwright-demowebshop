import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  // The system under test is a shared public site, so an occasional slow response is expected.
  // Tests that needed a retry are still reported as flaky.
  retries: env.isCI ? 2 : 1,
  // Deliberately modest, to be a polite guest on a public demo site.
  workers: env.isCI ? 2 : 4,
  timeout: 90_000,
  expect: {
    timeout: 15_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  reporter: env.isCI ? [['github'], ['list'], ['blob']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: env.baseURL,
    actionTimeout: 30_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    {
      // Full regression.
      name: 'chromium',
      testMatch: /tests\/(e2e|a11y|resilience)\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Critical user journeys only: repeating everything would add load, not confidence.
      name: 'firefox',
      testDir: './tests/e2e',
      grep: /@smoke/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testDir: './tests/e2e',
      grep: /@smoke/,
      use: { ...devices['Desktop Safari'] },
    },
    { name: 'mobile', testDir: './tests/mobile', use: { ...devices['Pixel 7'] } },
    // Baselines depend on the operating system, so this project is run on its own (see README).
    { name: 'visual', testDir: './tests/visual', use: { ...devices['Desktop Chrome'] } },
  ],
});
