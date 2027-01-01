import { defineConfig } from '@playwright/test';

const port = 6007;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './visual-tests',
  outputDir: './test-results',
  // Images differ between operating systems, so each has its own folder.
  // Only `linux` is committed. It is generated in CI, in the Playwright image.
  snapshotPathTemplate: '{testDir}/__snapshots__/{platform}/{projectName}/{arg}{ext}',
  // In CI a missing baseline fails and is never written silently.
  updateSnapshots: process.env.CI ? 'none' : 'missing',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 4,
  retries: 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : 'list',
  webServer: {
    command: `vite preview --outDir storybook-static --host 127.0.0.1 --port ${port} --strictPort`,
    url: `${baseURL}/index.json`,
    reuseExistingServer: false,
  },
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 800, height: 600 },
    locale: 'en-US',
    timezoneId: 'UTC',
  },
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      // An absolute limit. A ratio of the whole page hides changes to small
      // components: 1% of 1280x720 is 9,216 pixels, more than a whole button.
      maxDiffPixels: 0,
      // Per-pixel colour tolerance. The default (0.2) misses small token changes.
      threshold: 0.02,
    },
  },
  projects: [{ name: 'light' }, { name: 'dark' }],
});
