/**
 * Visual regression tests for Super UI components.
 *
 * Takes a screenshot of every story in the built Storybook, in light and dark
 * themes. Run `pnpm --filter @superuikit/storybook build` first, then
 * `pnpm test:visual`. See docs/testing-strategy.md for updating baselines.
 */

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

interface StoryEntry {
  id: string;
  title: string;
  name: string;
  type: string;
}

const FIXED_TIME = new Date('2025-06-15T10:00:00Z');

// Throws when Storybook has not been built, so the run cannot pass with no tests.
const index = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../storybook-static/index.json'), 'utf-8'),
) as { entries: Record<string, StoryEntry> };
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story');

// Stories load Inter from Google Fonts and images from placeholder sites.
// Local copies keep the network out of the screenshots.
const interFont = readFileSync(
  createRequire(import.meta.url).resolve(
    '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  ),
).toString('base64');
const fontCss = `@font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${interFont}) format('woff2'); }`;
const placeholderImage =
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="#999"/></svg>';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route(
    (url) => url.protocol.startsWith('http') && url.origin !== baseURL,
    async (route) => {
      const { hostname } = new URL(route.request().url());
      if (hostname === 'fonts.googleapis.com') {
        await route.fulfill({ contentType: 'text/css', body: fontCss });
      } else if (route.request().resourceType() === 'image' && !hostname.endsWith('.invalid')) {
        await route.fulfill({
          contentType: 'image/svg+xml',
          body: placeholderImage,
        });
      } else {
        await route.abort();
      }
    },
  );

  // Stop the clock, so "today", countdowns and auto-dismiss timers hold still.
  await page.clock.install({ time: FIXED_TIME });
  await page.clock.pauseAt(FIXED_TIME);
});

for (const story of stories) {
  test(`${story.title}: ${story.name} (${story.id})`, async ({ page }, testInfo) => {
    const theme = testInfo.project.name;
    await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);

    // Storybook sets one of these classes when a story has rendered or failed.
    await expect(page.locator('body')).toHaveClass(/sb-show-(main|errordisplay|nopreview)/);
    await expect(page.locator('body')).toHaveClass(/sb-show-main/);
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      theme === 'dark' ? 'dark' : '',
    );

    // Let timers that position overlays run, by the same amount every time.
    await page.clock.runFor(100);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
    });

    await expect(page).toHaveScreenshot(`${story.id}.png`, { fullPage: true });
  });
}
