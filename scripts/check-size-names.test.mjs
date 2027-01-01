/* Checks check-size-names.mjs itself. Run from the repo root: node --test scripts/check-size-names.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFolder, findOldNames, findOldValues } from './check-size-names.mjs';

const OLD = [
  '<Spinner size="sm" />',
  "<Button size={isSmall ? 'compact' : 'large'}>",
  '<Button size="default">',
  'size=\\"mini\\"',
  "size: 'compact',",
  "size = 'default',",
  "cellSize === 'compact'",
  "type A = 'xs' | 'small'",
  '.superui-tag--lg { }',
  'superui-button--micro',
  'var(--spacing-component-sm)',
  'gap="spacing-inline-md"',
  '--shadow-dark-edge-xl',
  'button-padding-x-lg',
  '--radius-2xl',
  '`code-md`',
  "{ name: 'Extra small' }",
  '| **Extra large** |',
  "Mini: 'x'".replace('Mini', "'Mini'"),
  'label="Xlarge"',
  'large, and xsmall/sm inside buttons',
  'export const SizeMini: Story',
  'export const Mini: Story',
];
const FINE = [
  '<Menu density="compact" />',
  "shape = 'default'",
  '.superui-menu--compact',
  '.superui-toast--default',
  "layout === 'compact'",
  'README.md',
  "md: 'text/markdown'",
  'spacing-component-small',
  '--accordion-row-height-compact',
  "size: 'medium', kind: 'default'",
  '`XXSmall` and XLarge',
  'size="xxlarge"',
  '--button-padding-x-small',
  "findFile(['.md', '.mdx'])",
  'a compact rating',
  'max-width: 100%',
];

for (const text of OLD) test(`finds ${text}`, () => assert.notEqual(findOldNames(text).length, 0));
for (const text of FINE) test(`allows ${text}`, () => assert.deepEqual(findOldNames(text), []));

test('reads the values of a size in a manifest', () => {
  assert.deepEqual(findOldValues({ size: { type: "'small' | 'full'", default: 'small' } }), []);
  assert.deepEqual(findOldValues({ size: { type: "'small' | 'huge'", default: "'normal'" } }), ['size: huge', 'size: normal']);
  assert.deepEqual(
    findOldValues({
      density: { type: "'default' | 'compact'" },
      size: { type: 'string', default: '24rem' },
      resize: { type: "'none' | 'both'" },
    }),
    [],
  );
});

test('the project has only the seven names', () => assert.deepEqual(checkFolder('.'), []));
