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
