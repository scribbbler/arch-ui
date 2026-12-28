/* Checks check-private-badges.mjs itself, with a shape made up for it. Run: node --test scripts/check-private-badges.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPrivate, listFingerprints } from './check-private-badges.mjs';

const SHAPE = 'M10.5 2C14 2 17.25 5.5 17.25 9.75V20L3 20.125V9.5C3 5.5 6.5 2 10.5 2Z';
const known = listFingerprints(`<svg><path d="${SHAPE}"/></svg>`);
const find = (text) => findPrivate([['file', text]], known).length === 1;

test('finds a shape in a file, a component, a style and a script', () => {
  assert.equal(known.length, 1);
  assert.ok(find(`<svg viewBox="0 0 48 48"><path fill="red" d="${SHAPE}"/></svg>`));
  assert.ok(find(`export const Bell = () => <path d={'${SHAPE}'} />;`));
  assert.ok(find(JSON.stringify({ svg: `<path d="${SHAPE}"/>` })));
  assert.ok(find(`background: url("data:image/svg+xml,${encodeURIComponent(`<svg><path d="${SHAPE}"/></svg>`)}")`));
  assert.ok(find(`background: url(data:image/svg+xml;base64,${Buffer.from(`<path d="${SHAPE}"/>`).toString('base64')})`));
});

test('finds it with other spaces and commas', () => {
  assert.ok(find(`<path d="${SHAPE.replaceAll(' ', ',')}"/>`));
  assert.ok(find(`<path d="${SHAPE.replace(/([A-Z])/g, '\n$1 ')}"/>`));
});

test('leaves other shapes alone', () => {
  assert.ok(!find(`<path d="${SHAPE.replace('20.125', '21')}"/>`));
  assert.ok(!find('<path d="M0 0H24V24H0Z"/>'));
  assert.deepEqual(listFingerprints('<path d="M0 0H24V24H0Z"/>'), []);
});
