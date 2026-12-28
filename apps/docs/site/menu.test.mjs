/**
 * Keeps the top menu in the same place on every page. Run: pnpm test
 *
 * People go from page to page with this menu. When one page gives it another width, height or font,
 * every item jumps. So src/css/custom.css sets it once, for all pages. A page can change its colors.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { findReading } from '../src/components/useReadingPosition.ts';

const SRC = path.join(import.meta.dirname, '../src');
const EVERY_PAGE = path.join('css', 'custom.css');
const MOVES_IT =
  /(?:^|[;\s])((?:--ifm-(?:navbar|container|spacing)-(?!\S*(?:color|shadow))|(?:min-|max-)?(?:width|height|inline-size|block-size)|padding|margin|inset|left|right|gap|column-gap|flex|justify|font|letter-spacing|word-spacing|line-height|zoom|scale|translate|transform|position|display|border(?!-color|-radius))[\w-]*)\s*:/g;

/** Rules that move the menu on some pages only. In another file than custom.css, that is every rule for the menu. */
function findOwnMenu(css, isForEveryPage) {
  const rules = css.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{};]+)\{([^{}]*)\}/g);
  return [...rules].flatMap(([, selectors, body]) => {
    const moves = [...body.matchAll(MOVES_IT)].map(([, property]) => property);
    return selectors.split(',').flatMap((text) => {
      const selector = text.trim();
      const isMenu = selector.includes('.navbar') && !(isForEveryPage && selector.startsWith('.navbar'));
      const isSetting = !selector.includes('.navbar') && selector !== ':root';
      return moves.filter((property) => isMenu || (isSetting && property.startsWith('--ifm-navbar'))).map((property) => `${selector} ${property}`);
    });
  });
}

test('finds a page with a menu of its own', () => {
  assert.deepEqual(findOwnMenu('.home-page .navbar { padding-inline: var(--home-edge); }', false), ['.home-page .navbar padding-inline']);
  assert.deepEqual(findOwnMenu('@media (width >= 768px) { .a, .b .navbar__inner { max-inline-size: 1px; } }', true), ['.b .navbar__inner max-inline-size']);
  assert.deepEqual(findOwnMenu('.home-page { --ifm-navbar-height: 1px; }', true), ['.home-page --ifm-navbar-height']);
  assert.deepEqual(findOwnMenu('.navbar { font: inherit; }', false), ['.navbar font']);
  assert.deepEqual(findOwnMenu('.navbar { padding: 0; } :root { --ifm-navbar-height: 1px; }', true), []);
  assert.deepEqual(findOwnMenu('.dark .navbar { --ifm-navbar-background-color: black; color: white; border-color: gray; }', false), []);
});

test('the top menu is in the same place on every page', () => {
  const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.css') && !path.basename(file).startsWith('.'));
  assert.ok(files.includes(EVERY_PAGE));
  const found = files.flatMap((file) => findOwnMenu(readFileSync(path.join(SRC, file), 'utf8'), file === EVERY_PAGE).map((line) => `${file}: ${line}`));
  assert.deepEqual(found, [], 'src/css/custom.css sets the top menu for all pages. Take these out.');
});

test('the scrollbar has its room on every page, so the menu stays where it is', () => {
  const css = readFileSync(path.join(SRC, EVERY_PAGE), 'utf8');
  assert.match(css, /^html \{\s*scrollbar-gutter: stable;/m);
});

/* A box around the list is only as tall as the list, so the list scrolls away with it. */
test('"On this page" has no box around it, so it stays in view', () => {
  const css = readFileSync(path.join(SRC, EVERY_PAGE), 'utf8');
  assert.match(css, /^\.docs-toc \{\s*position: sticky;/m);
  const file = readFileSync(path.join(SRC, 'theme/DocItem/TOC/Desktop/index.tsx'), 'utf8');
  assert.match(file, /return \(\s*<nav\s[^>]*className=\{`docs-toc /);
});

test('finds the section that people read', () => {
  const find = (tops, left, asked) => findReading(tops, { menu: 60, left, scrolled: 1000, asked });
  assert.equal(find([200, 500, 900], 5000), -1, 'nothing yet above the first heading');
  assert.equal(find([-400, 76, 180], 5000), 1, 'a link puts its heading just below the menu');
  assert.equal(find([-400, -20, 180], 5000), 1, 'the section goes on until the next heading');
  assert.equal(find([-400, 300, 700], 0), 2, 'the last section, at the end of the page');
  assert.equal(find([-400, 300, 700], 0, 1), 1, 'at the end, the section that people asked for');
  assert.equal(find([-400, 76, 700], 0, 1), 1, 'also when it just gets to the top as the page ends');
  assert.equal(find([-400, 76, 700], 0, 0), 2, 'but not one that is long gone');
  assert.equal(find([-400, 76, 300, 700], 100), 1, 'near the end, a heading at the top still counts');
  assert.equal(find([-400, -300, 300, 700], 100), 2, 'each heading that never gets to the top has a turn');
  assert.equal(findReading([200, 500], { menu: 60, left: 0, scrolled: 0 }), 0, 'a page that fits in the window');
});
