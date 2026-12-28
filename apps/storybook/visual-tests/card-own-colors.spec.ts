/**
 * Measures the contrast of everything people can put in a card with its own colors.
 *
 * The colors of a card must stop at anything with a background of its own, or its words can
 * disappear. Only a browser knows the color that a part gets in the end, so this can't be a test
 * without one. A new component with a background of its own needs a line in CardSurfaces.tsx. See
 * decision 0069.
 */

import { test, expect } from '@playwright/test';
import { isReadable, measure, type Measured } from './contrast';

/**
 * Lower than the limit, and it was before the colors reached anything but the background. The ring
 * lies around the button, on the card, and has the color of the theme.
 */
const lowest: Record<string, Partial<Record<Measured['kind'], number>>> = {
  SlideButton: { ring: 2.2 },
};

for (const tone of ['dark', 'light']) {
  test(`everything in a card with ${tone} colors is easy to read`, async ({ page }) => {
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
