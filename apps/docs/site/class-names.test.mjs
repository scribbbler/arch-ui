/**
 * Finds two files with styles for a class of the same name, and a class without the name of its page. Run: pnpm test
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { getPageKind } from './component-groups.js';
import { findDocId } from './front-matter.js';

const SRC = path.join(import.meta.dirname, '../src');

/** Classes that another file changes on purpose. The first file is where they are from. */
const SHARED = ['docs-anatomy', 'docs-anatomy__number', 'docs-anatomy__parts', 'docs-figure', 'docs-guidance__example'];

/** The pages load each other's styles, so a class with the same name in two files gets the rules of both. */
function findSameNames(files) {
  const owners = new Map();
  for (const { file, css } of files) {
    /* Two files draw the anatomy pictures together. */
    const owner = file.startsWith(path.join('components', 'Anatomy')) ? path.dirname(file) : file;
    for (const [, selectors] of css.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{};]+)\{/g)) {
      for (const [, name] of selectors.matchAll(/\.([a-z][\w-]*)/gi)) {
        if (/^(superui|theme|navbar|menu|footer|markdown|table-of-contents)(-|_|$)/.test(name)) continue;
        owners.set(name, new Set([...(owners.get(name) ?? []), owner]));
      }
    }
  }
  return [...owners].filter(([, places]) => places.size > 1).map(([name, places]) => `${name}: ${[...places].sort().join(', ')}`);
}

test('no two files have a class with the same name', () => {
  const one = { file: 'samples/one.css', css: '/* .docs-old {} */ .docs-screen, .docs-one .superui-tag { color: red; }' };
  const two = { file: 'samples/two.css', css: '@media (width < 1px) { .docs-two > .docs-screen:hover { color: red; } } .superui-tag { color: red; }' };
  assert.deepEqual(findSameNames([one, two]), ['docs-screen: samples/one.css, samples/two.css']);
  const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.css') && !path.basename(file).startsWith('.'));
  const found = findSameNames(files.map((file) => ({ file, css: readFileSync(path.join(SRC, file), 'utf8') })));
  const isShared = (line) => SHARED.includes(line.split(':')[0]);
  assert.deepEqual(found.filter((line) => !isShared(line)), [], 'give one of them another name');
  assert.equal(found.filter(isShared).length, SHARED.length, 'SHARED has only names that two files need');
});

test('a class for a page about foundations or a pattern starts with the name of the page', () => {
  const folder = path.join(SRC, 'samples');
  const isArticleOrStyle = (page) => ['style', 'article'].includes(getPageKind(findDocId(page)));
  const pages = readdirSync(folder).filter((file) => /^[^.].*\.css$/.test(file)).map((file) => file.replace('.css', '')).filter(isArticleOrStyle);
  const found = pages.flatMap((page) => {
    const names = readFileSync(path.join(folder, `${page}.css`), 'utf8').match(/(?<=\.)docs-[\w-]+/g) ?? [];
    return [...new Set(names)].filter((name) => !new RegExp(`^docs-${page}(-|_|$)`).test(name)).map((name) => `${page}: ${name}`);
  });
  assert.deepEqual(found, []);
});
