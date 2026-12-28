/* Checks the tables of tokens on the foundation pages. They read the values from the built tokens. Run: pnpm test */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { getContrast } from './home-data.js';
import { pagePieces } from './page-pieces.js';
import { getValue, hasToken, writeValue } from './token-values.js';

const FOUNDATIONS = path.join(import.meta.dirname, '../docs/foundations');

/** The names in every tag of this kind, with what is written after each: `'color-text-default': 'Default text'`. */
const listTags = (tag) =>
  readdirSync(FOUNDATIONS)
    .filter((file) => /\.mdx?$/.test(file))
    .flatMap((file) =>
      [...readFileSync(path.join(FOUNDATIONS, file), 'utf8').matchAll(new RegExp(`^<${tag}\\b([\\s\\S]*?)/>`, 'gm'))].flatMap(([, settings]) =>
        [...settings.matchAll(/^ +'([\w, -]+)': (?:'(.*)'|([\d.]+)),$/gm)].map(([, names, words, number]) => ({
          at: `${file}: ${names}`,
          names: names.split(/,\s*/),
          use: words ?? Number(number),
          on: settings.match(/\bon="([\w-]+)"/)?.[1],
        })),
      ),
    );

test('every token in a table is one that we have', () => {
  const rows = listTags('TokenTable');
  assert.ok(rows.length > 80, `only ${rows.length} rows found`);
  assert.deepEqual(rows.flatMap(({ at, names }) => names.filter((name) => !hasToken(name)).map((name) => `${at} has no token ${name}`)), []);
});

test('a component is listed at the corner and the shadow that it has', () => {
  let found = 0;
  const wrong = listTags('TokenTable')
    .flatMap(({ names, ...row }) => names.map((token) => ({ ...row, token, kind: token.split('-')[0] })))
    .filter(({ kind }) => ['radius', 'shadow'].includes(kind))
    .flatMap(({ at, token, kind, use }) =>
      use.split(/,\s*(?:and\s+)?|\s+and\s+/).flatMap((words) => {
        const name = words.toLowerCase().replace(/s$/, '').replaceAll(' ', '-');
        const own = { 'small-button': 'button-radius-small', 'large-tag': 'tag-radius-large' }[name] ?? `${name}-${kind}`;
        if (!hasToken(own)) return [];
        found += 1;
        const isRight = ['light', 'dark'].every((mode) => getValue(own, mode) === getValue(token, mode));
        return isRight ? [] : [`${at} ${words} is not ${token}: ${own} is ${getValue(own)}`];
      }),
    );
  assert.ok(found > 25, `only ${found} components found`);
  assert.deepEqual(wrong, []);
});

test('nobody types the value of a token', () => {
  const found = readdirSync(FOUNDATIONS)
    .filter((file) => /\.mdx?$/.test(file))
    .filter((file) => /^\|\s*Token\s*\|.*\b(Value|Light|Dark|Comfortable|Compact)\b/m.test(readFileSync(path.join(FOUNDATIONS, file), 'utf8')));
  assert.deepEqual(found, [], 'use <TokenTable>');
});

test('every color can be read as well as its page says', () => {
  const colors = listTags('ContrastTable');
  assert.ok(colors.length > 5);
  const wrong = colors.flatMap(({ at, names, use, on }) =>
    ['light', 'dark'].filter((mode) => getContrast(getValue(names[0], mode), getValue(on, mode)) < use).map((mode) => `${at} in ${mode}`),
  );
  assert.deepEqual(wrong, []);
});

/** The words in the table that a tag becomes, row by row. */
function draw(name, settings) {
  const attributes = Object.entries(settings).map(([key, value]) => ({ name: key, value: typeof value === 'string' ? value : { value: JSON.stringify(value) } }));
  const tree = { type: 'root', children: [{ type: 'mdxJsxFlowElement', name, attributes }] };
  pagePieces()(tree, { path: path.join(FOUNDATIONS, 'color.mdx'), data: { frontMatter: {} } });
  const read = (node) => node.value ?? (node.children ?? []).map(read).join('');
  return tree.children[0].children.map((line) => line.children.map((cell) => read(cell).trim()));
}

test('the table of tokens shows what the tokens are now', () => {
  const both = ['light', 'dark'].map((mode) => writeValue(getValue('color-text-subtle', mode)));
  assert.deepEqual(draw('TokenTable', { tokens: { 'color-text-subtle': 'Subtle text' } }), [
    ['Token', 'Light', 'Dark', 'For'],
    ['color-text-subtle', ...both, 'Subtle text'],
  ]);
  const sizes = ['light', 'compact'].map((mode) => getValue('size-control-medium', mode));
  assert.notEqual(sizes[0], sizes[1]);
  const compact = draw('TokenTable', { tokens: { 'size-control-medium': 'Buttons' }, isCompact: true });
  assert.ok(sizes.every((size) => compact[1].includes(size)), compact.join());
  assert.ok(['Comfortable', 'Compact'].every((name) => compact[0].includes(name)));
  const contrast = draw('ContrastTable', { on: 'color-background-default', tokens: { 'color-text-default': 4.5 } });
  assert.deepEqual([contrast[0], contrast[1][1], contrast[1][3]], [['Color', 'Light', 'Dark', 'Needed'], '21:1', '4.5:1']);
  assert.throws(() => draw('TokenTable', { tokens: { 'color-text-nothing': 'Nothing' } }), /there is no token color-text-nothing/);
});
