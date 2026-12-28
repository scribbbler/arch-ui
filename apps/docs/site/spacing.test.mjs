/**
 * Keeps the space on every page in the hands of src/css/custom.css. Run: pnpm test
 *
 * A part of a page that brings its own space around it makes the gaps under headings uneven. This
 * reads the files. To see real distances, look at the page in a browser.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';
import { findOwnSpace, findSpaceOnPage } from './check-space.js';
import { ROOT } from './components.js';

const SITE = path.join(import.meta.dirname, '..');
const tokens = JSON.parse(readFileSync(path.join(ROOT, 'packages/tokens/build/json/tokens.json'), 'utf8'));
const read = (file) => readFileSync(path.join(SITE, file), 'utf8');
const list = (folder, pattern) =>
  readdirSync(path.join(SITE, folder), { recursive: true })
    .filter((name) => pattern.test(name) && !path.basename(name).startsWith('.'))
    .map((name) => path.join(folder, name));

test('finds a box with space around it', () => {
  assert.deepEqual(findOwnSpace('.docs-figure { color: red; margin-block: var(--spacing-48); }'), ['.docs-figure var(--spacing-48)']);
  assert.deepEqual(findOwnSpace('.docs-figure { margin: 0 0 var(--spacing-48); }'), ['.docs-figure 0 0 var(--spacing-48)']);
  assert.deepEqual(findOwnSpace('.docs-figure { margin: 0; margin-inline: auto; } .docs-figure__caption { margin-block: var(--spacing-8); }'), []);
});

test('no part of a page has space of its own around it', () => {
  const files = ['src/css/custom.css', ...[...list('src/components', /\.css$/), ...list('src/samples', /\.css$/)].filter((file) => !/ExampleSite|SharingPicture|\/home\//.test(file))];
  const found = files.flatMap((file) => findOwnSpace(read(file)).map((line) => `${file}: ${line}`));
  assert.deepEqual(found, [], 'src/css/custom.css sets the space between the parts of a page. Take these out.');
});

test('no example on a page has space of its own around it', () => {
  const found = list('docs', /\.mdx?$/).flatMap((file) => findSpaceOnPage(matter(read(file)).content).map((line) => `${file}, line ${line} of the text`));
  assert.deepEqual(found, [], 'src/css/custom.css sets the space around an example. Take the margin out.');
});

test('a heading is much closer to its text than to what is above it', () => {
  const css = read('src/css/custom.css');
  const sizes = Object.fromEntries(
    [...css.matchAll(/--docs-space-(\w+): var\(--([\w-]+)\)/g)].map(([, name, token]) => [name, parseFloat(tokens[token].$value)]),
  );
  assert.deepEqual(Object.keys(sizes), ['heading', 'block', 'section']);
  assert.ok(sizes.heading < sizes.block, `${sizes.heading}px after a heading, ${sizes.block}px between parts`);
  assert.ok(sizes.section >= 2 * sizes.block, `${sizes.section}px before a heading, ${sizes.block}px between parts`);
});
