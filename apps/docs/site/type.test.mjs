/**
 * Keeps the headings and the text of a page on our typography tokens. Run: pnpm test
 *
 * Without the rules in src/css/custom.css they fall back to the sizes, the line heights and the
 * weights of Docusaurus. This reads the file. To see the real type, look at a page in a browser.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ROOT } from './components.js';

const tokens = JSON.parse(readFileSync(path.join(ROOT, 'packages/tokens/build/json/tokens.json'), 'utf8'));
const css = readFileSync(path.join(import.meta.dirname, '../src/css/custom.css'), 'utf8').replace(/\/\*.*?\*\//gs, '');

/** Weight, size, line height and family of `--docs-font-*`, each from a token. */
function readFonts(text) {
  const fonts = [...text.matchAll(/--docs-font-(\w+):\s*var\(--([\w-]+)\)\s+var\(--([\w-]+)\)\s*\/\s*var\(--([\w-]+)\)\s+var\(--([\w-]+)\);/g)];
  return Object.fromEntries(
    fonts.map(([, name, weight, size, line, family]) => [
      name,
      `${tokens[weight].$value} ${parseFloat(tokens[size].$value)}/${parseFloat(tokens[line].$value)} ${family}`,
    ]),
  );
}

const [wide, phone] = [/:root \{[^}]*--docs-font-h1[^}]*\}/, /@media \(width < 600px\) \{\s*:root \{[^}]*--docs-font-h1[^}]*\}/].map((pattern) =>
  readFonts(css.match(pattern)?.[0] ?? ''),
);

test('headings and text have these sizes on a wide screen', () => {
  assert.deepEqual(wide, {
    h1: '700 52/64 typography-family-heading',
    h2: '700 32/40 typography-family-heading',
    h3: '700 24/32 typography-family-heading',
    h4: '700 20/28 typography-family-heading',
    text: '400 16/24 typography-family-body',
  });
});

test('headings are smaller on a phone, and text stays the same', () => {
  assert.deepEqual(phone, {
    h1: '700 36/44 typography-family-heading',
    h2: '700 28/36 typography-family-heading',
    h3: '700 20/28 typography-family-heading',
    h4: '700 16/20 typography-family-heading',
  });
});

test('every heading and every text on a page uses them', () => {
  const rules = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)];
  const getSelectors = (name) =>
    rules.filter(([, , body]) => body.includes(`font: var(--docs-font-${name});`)).map(([, selector]) => selector);
  const isUsed = (name, end) => getSelectors(name).some((selector) => end.test(selector));
  assert.ok(isUsed('h1', /\.docs-page-header__title/), 'h1');
  for (const name of ['h2', 'h3', 'h4']) assert.ok(isUsed(name, new RegExp(`\\.docs-flow\\) > ${name}\\b`)), name);
  assert.ok(isUsed('text', /\.docs-flow\) > p\b/), 'text');
  assert.ok(isUsed('text', /\.docs-flow\) > :is\(ul, ol\)/), 'lists');
  assert.ok(isUsed('text', /\.docs-table :is\(th, td\)/), 'tables');
});
