/**
 * Measures what only a browser can work out: real sizes, real colors, and what fits on a line.
 */

import { test, expect, type Page } from '@playwright/test';

const open = async (page: Page, id: string, width = 1280) => {
  await page.setViewportSize({ width, height: 600 });
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await page.locator('.superui-storybook-container').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
};

// Once is enough: the sizes are the same in every theme.
test.beforeEach(() => test.skip(test.info().project.name !== 'light'));

for (const id of ['default', 'with-action', 'two-actions', 'floating', 'large-title']) {
  test(`the buttons of MobileHeader are 44px, and cover nothing (${id})`, async ({ page }) => {
    await open(page, `navigation-mobileheader--${id}`, 390);
    const boxes = await page
      .locator('.superui-mobile-header button')
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON() as DOMRect));
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    const title = await page
      .locator('.superui-mobile-header__title')
      .first()
      .evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect);
    const row = [...boxes, title].sort((one, other) => one.left - other.left);
    row.slice(1).forEach((box, index) => expect(box.left).toBeGreaterThanOrEqual(row[index].right));
  });
}

test('the menu button of AppNavBar is 44px on a phone', async ({ page }) => {
  await open(page, 'navigation-appnavbar--with-menus', 390);
  const box = await page
    .getByRole('button', { name: 'Menu' })
    .evaluate((button) => button.getBoundingClientRect().toJSON() as DOMRect);
  expect([box.width, box.height]).toEqual([44, 44]);
});

test('AppNavBar never cuts off an item', async ({ page }) => {
  await open(page, 'navigation-appnavbar--little-room');
  const items = page.locator('.superui-app-nav-bar__items');
  await expect(items).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Team' })).toBeVisible();

  await open(page, 'navigation-appnavbar--with-menus');
  await expect(items).toBeVisible();
  expect(await items.evaluate((list) => list.scrollWidth - list.clientWidth)).toBeLessThanOrEqual(1);

  /* The same bar, in less and then in more room. */
  await page.setViewportSize({ width: 800, height: 600 });
  await expect(items).toBeVisible();
  await page.locator('.superui-app-nav-bar').evaluate((bar) => { bar.style.inlineSize = '500px'; });
  await expect(items).toBeHidden();
  await page.locator('.superui-app-nav-bar').evaluate((bar) => { bar.style.inlineSize = ''; });
  await expect(items).toBeVisible();
});

test('the color of Icon reaches the drawing', async ({ page }) => {
  await open(page, 'utilities-icon--with-color');
  const [fill, token, text] = await page.locator('.superui-icon svg').evaluate((drawing) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--color-text-danger)';
    document.body.append(probe);
    return [getComputedStyle(drawing).fill, getComputedStyle(probe).color, getComputedStyle(document.body).color];
  });
  expect(fill).toBe(token);
  expect(fill).not.toBe(text);
});

test('Pagination with a list keeps both arrows on one line', async ({ page }) => {
  await open(page, 'navigation-pagination--pick-a-page-with-little-room');
  const rows = page.locator('.superui-pagination');
  await expect(rows).toHaveCount(4);
  for (const row of await rows.all()) {
    const { tops, isInside, isCovered } = await row.evaluate((nav) => {
      const buttons = [...nav.querySelectorAll('button, select')].map((control) => control.getBoundingClientRect());
      const room = (nav.parentElement as HTMLElement).getBoundingClientRect();
      return {
        tops: new Set(buttons.map(({ top }) => Math.round(top))).size,
        isInside: buttons.every(({ right }) => right <= room.right + 1),
        isCovered: buttons.slice(1).some(({ left }, index) => left < buttons[index].right),
      };
    });
    expect(tops).toBe(1);
    expect(isInside).toBe(true);
    expect(isCovered).toBe(false);
  }
});
