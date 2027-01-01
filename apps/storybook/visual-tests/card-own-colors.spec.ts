/**
 * Measures the contrast of everything people can put in a card with its own colors.
 *
 * The colors of a card must stop at anything with a background of its own, or its words can
 * disappear. Only a browser knows the color that a part gets in the end, so this can't be a test
 * without one. It needs no pictures to compare with, so it has a job of its own in CI that has to
 * pass: `test:contrast`. See decision 0069.
 */

import { test, expect } from '@playwright/test';
import { isReadable, measure, type Measured } from './contrast';
import { findMissing } from './surfaces';

/** Lower than the limit for a reason that has nothing to do with the parts of the card. */
const lowest: Record<string, Partial<Record<Measured['kind'], number>>> = {
  // The ring lies around the button, on the card, and has the color of the theme.
  SlideButton: { ring: 2.2 },
  // The empty stars of a Rating in the dark theme, the same as on a page.
  'Choices in a box': { icon: 2.95 },
};

test('every component with a background of its own is in the table', { tag: '@contrast' }, () => {
  test.skip(test.info().project.name !== 'light', 'The theme changes nothing here.');
  const { count, missing, extra } = findMissing();
  // Fails when it can't read the stylesheets anymore.
  expect(count).toBeGreaterThan(80);
  expect(missing, 'Add these to CardSurfaces.tsx, or to NOT_IN_A_CARD with a reason').toEqual([]);
  expect(extra, 'Take these out of NOT_IN_A_CARD').toEqual([]);
});

for (const tone of ['dark', 'light']) {
  test(`everything in a card with ${tone} colors is easy to read`, { tag: '@contrast' }, async ({ page }) => {
    const theme = test.info().project.name;
    await page.goto(`/iframe.html?id=containers-and-layout-card--in-${tone}-colors&viewMode=story&globals=theme:${theme}`);
    const surfaces = page.locator('[data-surface]');
    await expect(surfaces.first()).toBeVisible();
    // Otherwise a color is measured on its way from one to the other.
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });

    const tooLow: string[] = [];
    let count = 0;
    for (const surface of await surfaces.all()) {
      const name = (await surface.getAttribute('data-surface')) ?? '';
      const found = await surface.evaluate(measure);
      expect(found.length, `${name} shows nothing to measure`).toBeGreaterThan(0);
      count += found.length;
      for (const one of found) {
        if (isReadable(one) || one.contrast >= (lowest[name]?.[one.kind] ?? Infinity)) continue;
        tooLow.push(`${name}: ${one.kind} "${one.name}" ${one.contrast}:1 (${one.where})`);
      }
    }
    // Fails when the measuring itself stops to work.
    expect(count).toBeGreaterThan(400);
    expect(tooLow).toEqual([]);
  });
}
