import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THIS_FILE = fileURLToPath(import.meta.url);

/**
 * The examples used to be about one pottery studio. They now show ordinary product moments that
 * need no story, so the pages are about Super UI. None of the old words may come back.
 */
const OLD_WORLD =
  /\b(kilns?|glaz(e|es|ed|ing)|clays?|firings?|raku|vases?|mugs?|bowls?|stoneware|porcelain|earthenware|pots?|teapots?|pottery|celadon|tenmoku|shino|terracotta|bisque|studio|kiln ?street|wheel throwing|hand ?building)\b/i;

/** Names of real programs, and of the file our tokens have for one of them. */
const REAL_NAMES = /Visual Studio|Tokens Studio|tokens-studio/g;

const findFiles = (folder, isRead) =>
  readdirSync(path.join(DOCS, folder), { recursive: true })
    .map((name) => path.join(DOCS, folder, name))
    .filter((file) => isRead.test(file) && file !== THIS_FILE);

const findOldWords = (text) => text.replaceAll(REAL_NAMES, '').split(/(?<=[a-z0-9])(?=[A-Z])|\s|_/).join(' ').match(OLD_WORLD)?.[0];

test('finds the old words, also inside the names of code', () => {
  for (const text of ['Pots are in the kiln', 'Book a wheel throwing class', 'function GlazeField()', 'const kilnStreet', '/img/studio-shelf.svg'])
    assert.ok(findOldWords(text), text);
  for (const text of ['Tokens Studio', 'Visual Studio Code', 'Storybook', 'the wheel of a mouse', 'a hot spot', 'the potential'])
    assert.equal(findOldWords(text), undefined, text);
});

test('no page, picture or shared example is about pottery', () => {
  const files = [
    ...findFiles('docs', /\.mdx?$/),
    ...findFiles('src', /\.(tsx?|css)$/),
    ...findFiles('static', /\.(svg|txt|md)$/),
    ...findFiles('site', /\.m?js$/),
  ];
  assert.ok(files.length > 150);
  const found = files.flatMap((file) =>
    [path.basename(file), ...readFileSync(file, 'utf8').split('\n')]
      .map((line, index) => [index, findOldWords(line)])
      .filter(([, word]) => word)
      .map(([index, word]) => `${path.relative(DOCS, file)}:${index}: ${word}`)
  );
  assert.deepEqual(found, []);
});
