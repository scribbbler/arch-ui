/**
 * Checks with a real mouse that a press always reaches the part people see.
 *
 * Some controls have an unseen layer that makes them easier to press. When it covers the control
 * above, a press on one row picks the next. A test without a browser can't see that. See
 * decision 0062.
 */

import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const index = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../storybook-static/index.json'), 'utf-8'),
) as { entries: Record<string, { id: string; type: string }> };
const stories = Object.values(index.entries).filter(({ type }) => type === 'story');

const open = async (page: Page, id: string, density: string) => {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=density:${density}`);
  await expect(page.locator('body')).toHaveClass(/sb-show-main/);
  await page.locator('.superui-storybook-container').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
};

const getBox = (locator: Locator) =>
  locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });

// The colors don't matter here, so once is enough.
test.beforeEach(() => test.skip(test.info().project.name !== 'light'));

for (const density of ['comfortable', 'compact']) {
  test.describe(`a press on a row picks that row (${density})`, () => {
    for (const id of [
      'input-and-selection-checkbox--without-space',
      'input-and-selection-checkboxv2--without-space',
      'input-and-selection-radio--without-space',
      'input-and-selection-radiov2--without-space',
      'input-and-selection-toggle--without-space',
      'input-and-selection-checkboxgroup--default',
      'input-and-selection-radiogroup--default',
    ]) {
      test(id, async ({ page }) => {
        await open(page, id, density);
        const rows = page.locator('label:has(input)');
        expect(await rows.count()).toBeGreaterThan(1);
        for (const row of await rows.all()) {
          const box = await getBox(row);
          expect(box.height).toBeGreaterThanOrEqual(24);
          const input = row.locator('input');
          if (await input.isDisabled()) continue;
          for (const y of [box.y + 1, box.y + box.height / 2, box.y + box.height - 1]) {
            // Every other choice keeps its state, and this one changes or is chosen.
            await page.evaluate(() => {
              const pressed: Element[] = [];
              Object.assign(window, { pressed });
              document.addEventListener('click', ({ target }) => {
                if (target instanceof HTMLInputElement) pressed.push(target);
              }, { capture: true });
            });
            await page.mouse.click(box.x + 10, y);
            expect(await input.evaluate((one) => {
              const { pressed } = window as unknown as { pressed: Element[] };
              return pressed.length > 0 && pressed.every((other) => other === one);
            })).toBe(true);
          }
        }
      });
    }

    test('small buttons without space', async ({ page }) => {
      await open(page, 'buttons-button--without-space', density);
      for (const button of await page.locator('.superui-button').all()) {
        const box = await getBox(button);
        await page.evaluate(() => document.addEventListener('click', ({ target }) => {
          document.body.dataset.pressed = (target as Element).closest('button')?.textContent ?? '';
        }));
        for (const y of [box.y + 1, box.y + box.height - 1]) {
          await page.mouse.click(box.x + box.width / 2, y);
          await expect(page.locator('body')).toHaveAttribute('data-pressed', await button.innerText());
        }
      }
    });
  });

  test(`no unseen area covers another control, in any story (${density})`, async ({ page }) => {
    test.setTimeout(stories.length * 1000);
    await page.setViewportSize({ width: 1100, height: 2400 });
    const covered: string[] = [];
    for (const { id } of stories) {
      await open(page, id, density);
      covered.push(...(await page.evaluate(findCovered)).map((found) => `${id}: ${found}`));
    }
    expect(covered).toEqual([]);
  });
}

/** Presses every visible control in many places, and lists those that another control answers from outside itself. */
function findCovered(): string[] {
  const CONTROL = 'a[href], button, label, select, textarea, input, [role="button"], [role="option"], [role="tab"], [role="menuitem"]';
  // The edge of a column is a handle on a line, and has to lie over both of its cells.
  const MEANT_TO = '.superui-data-table__edge';
  const isInside = (element: Element, x: number, y: number) =>
    [...element.getClientRects(), ...[...element.querySelectorAll('*')].map((one) => one.getBoundingClientRect())]
      // Half a pixel of room, for edges that aren't on a whole pixel.
      .some((box) => x >= box.left - 0.5 && x <= box.right + 0.5 && y >= box.top - 0.5 && y <= box.bottom + 0.5);
  // Outside a round corner, there is nothing to see.
  const isCutOff = (box: DOMRect, x: number, y: number, radius: number) => {
    const r = Math.min(radius || 0, box.width / 2, box.height / 2);
    const dx = Math.max(box.left + r - x, x - box.right + r, 0);
    const dy = Math.max(box.top + r - y, y - box.bottom + r, 0);
    return Math.hypot(dx, dy) > r;
  };
  const found = new Set<string>();
  for (const control of document.querySelectorAll(CONTROL)) {
    if (control.matches(':disabled') || control.closest('[inert]') || getComputedStyle(control).visibility !== 'visible') continue;
    for (const box of control.getClientRects()) {
      if (box.width < 4 || box.height < 4) continue;
      for (let y = box.top + 1; y < box.bottom; y += 2) {
        for (const x of [box.left + 1, box.left + box.width / 2, box.right - 1]) {
          if (isCutOff(box, x, y, parseFloat(getComputedStyle(control).borderTopLeftRadius))) continue;
          const hit = document.elementFromPoint(x, y)?.closest(CONTROL);
          if (!hit || hit === control || hit.contains(control) || control.contains(hit) || hit.matches(MEANT_TO)) continue;
          if (!isInside(hit, x, y)) found.add(`${hit.className} covers ${control.className}`);
        }
      }
    }
  }
  return [...found];
}
