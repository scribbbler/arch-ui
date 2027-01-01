/**
 * The do and don't pairs of the website. They lie on a gray panel, where something gray disappears,
 * so such a pair needs `hasBox`. This opens the built website and compares each pair with the rule:
 *
 *   - Something in it would disappear, in light or in dark: it has the box.
 *   - More than half of the pairs of a page need it: all of them have the box, so the page looks calm.
 *   - Everything else has none.
 *
 * Needs `pnpm --filter @superuikit/docs build`. Runs with `pnpm test:contrast`.
 */

import { test, expect } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview, type PreviewServer } from 'vite';
import { findFaint, type MeasuredPair } from './pairs';

const DOCS = resolve(import.meta.dirname, '../../docs');
const pages = readdirSync(resolve(DOCS, 'src/pairs')).flatMap((file) => file.match(/^([\w-]+)\.tsx$/)?.[1] ?? []);
const findFolder = (page: string) => ['components', 'foundations', 'patterns'].find((folder) => existsSync(resolve(DOCS, 'build', folder, page)));

let server: PreviewServer;

test.beforeAll(async () => {
  server = await preview({ root: DOCS, build: { outDir: 'build' }, configFile: false, appType: 'mpa', logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } });
});
test.afterAll(() => server.close());

for (const page of pages) {
  test(`nothing in the pairs of ${page} disappears`, { tag: '@contrast' }, async ({ page: browser }) => {
    test.skip(test.info().project.name !== 'light', 'It looks at both themes by itself.');
    const folder = findFolder(page);
    expect(folder, `The built website has no page ${page}`).toBeDefined();
    const [address] = server.resolvedUrls?.local ?? [];
    const pairs = new Map<string, MeasuredPair>();

    await browser.setViewportSize({ width: 1280, height: 900 });
    await browser.emulateMedia({ reducedMotion: 'reduce' });
    for (const tab of ['usage', 'content']) {
      await browser.goto(`${address}${folder}/${page}/?tab=${tab}`);
      for (const theme of ['light', 'dark']) {
        await browser.evaluate((name) => {
          document.documentElement.dataset.theme = name;
        }, theme);
        /* The colors may fade to the other theme. */
        await browser.waitForTimeout(300);
        for (const { reason, hasBox, faint } of await browser.evaluate(findFaint)) {
          const found = faint.map((what) => `${theme}: ${what}`);
          pairs.set(reason, { reason, hasBox, faint: [...(pairs.get(reason)?.faint ?? []), ...found] });
        }
      }
    }

    const all = [...pairs.values()];
    expect(all.length).toBeGreaterThan(0);
    const needsAll = all.filter(({ faint }) => faint.length > 0).length * 2 > all.length;
    const wrong = all.flatMap(({ reason, hasBox, faint }) => {
      if (hasBox === (needsAll || faint.length > 0)) return [];
      return [`"${reason}" ${hasBox ? 'has a box and needs none' : `needs the box: ${faint.join(', ') || 'most pairs of this page have it'}`}`];
    });
    expect(wrong, needsAll ? 'Most pairs need the box: write `export const hasBox = true` in the file' : 'Set or remove `hasBox` on these pairs').toEqual([]);
  });
}
