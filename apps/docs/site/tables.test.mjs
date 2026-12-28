/* Checks how tables are prepared for a phone, and how a moved page is compared with the one before. Run: pnpm test */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';

import { compare } from './compare-page.js';
import { isNameInCode } from '../src/components/isNameInCode.ts';
import { getHeadingId } from './page-tabs.js';
import { tables } from './tables.js';

const element = (tagName, children, properties = {}) => ({ type: 'element', tagName, properties, children });
const row = (cell, words) => element('tr', words.map((value) => element(cell, [{ type: 'text', value }])));

/** A table with one row, after the plugin has seen it. */
function prepare(names, className) {
  const table = element(
    'table',
    [element('thead', [row('th', names)]), element('tbody', [row('td', names.map((name) => `${name} value`))])],
    className && { className: [className] },
  );
  tables()({ type: 'root', children: [element('div', [table])] });
  const cells = table.children[1].children[0].children;
  return { table, labels: cells.map(({ properties }) => properties['data-label']), roles: cells.map(({ properties }) => properties.role) };
}

test('a table with three columns can become blocks, with the name of the column on each cell', () => {
  const { table, labels, roles } = prepare(['Type', 'Component variant', 'When to use']);
  assert.deepEqual(table.properties, { className: ['docs-stacked-table'], role: 'table' });
  assert.deepEqual(labels, [undefined, 'Component variant', 'When to use']);
  assert.deepEqual(roles, ['cell', 'cell', 'cell']);
});

test('a table with two columns, or with many numbers, stays as it is', () => {
  assert.deepEqual(prepare(['Need', 'Use']).table.properties, {});
  const numbers = ['Size', 'Height', 'Padding', 'Icon', 'Corners'];
  assert.deepEqual(prepare(numbers, 'docs-spec-table').table.properties.className, ['docs-spec-table']);
  assert.ok(prepare(numbers.slice(0, 4), 'docs-spec-table').table.properties.className.includes('docs-stacked-table'));
  assert.ok(prepare(numbers).table.properties.className.includes('docs-stacked-table'), 'words, not numbers');
});

test('a long name in code can break at good places, and a short one never does', () => {
  const read = (value) => {
    const code = element('code', [{ type: 'text', value }]);
    tables()({ type: 'root', children: [element('table', [element('tbody', [element('tr', [element('td', [code])])])])] });
    return code.children.map((child) => child.value ?? '_').join('');
  };
  assert.equal(read('captionPlacement'), 'captionPlacement');
  assert.equal(read("'small' | 'medium' | 'large'"), "'small' | 'medium' | 'large'");
  assert.equal(read('React.MouseEventHandler<HTMLButtonElement>'), 'React._Mouse_Event_Handler<_HTMLButton_Element>');
  assert.equal(read('(at: MapPosition) => void'), '(at: MapPosition) => void');
});

test('a name with places to break stays in the line, and is not drawn as a block', () => {
  const mark = createElement('wbr', { key: 1 });
  assert.ok(isNameInCode(['React.', mark, 'MouseEvent']));
  assert.ok(!isNameInCode('Button'), 'Docusaurus knows this one');
  assert.ok(!isNameInCode(['one\n', mark, 'two']));
  assert.ok(!isNameInCode(['one', createElement('b', { key: 1 }, 'two')]));
});

test('an old heading of a page wins, also when another tab has that name now', () => {
  const hasHeading = (id) => ['iconography', 'variants', 'types', 'use-cases'].includes(id);
  assert.equal(getHeadingId('types', 'usage', hasHeading), 'types');
  assert.equal(getHeadingId('types', 'code', hasHeading, { 'code/types': 'variants' }), 'variants');
  assert.equal(getHeadingId('add-an-icon', 'usage', hasHeading, { 'add-an-icon': 'iconography' }), 'iconography');
});

test('finds what a moved page has lost', () => {
  const before = '- **Use one word.** It is 20px high.\n\n```tsx\n<Tag size="small">New</Tag>\n```\n';
  const count = ({ text, code, examples }) => [text.length, code.length, examples.length];
  assert.deepEqual(count(compare(before, before)), [0, 0, 0]);
  const lost = compare(before, '- **Use one word.** It is 24px high.\n');
  assert.deepEqual(count(lost), [1, 1, 0]);
  assert.deepEqual(lost.text[0], { piece: 'It is 20px high.', closest: 'It is 24px high.' });
});
