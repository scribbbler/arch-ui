/* Compares the tables on the foundation pages with the built tokens. Run: pnpm test */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ROOT } from './components.js';
import { getContrast } from './home-data.js';

const FOUNDATIONS = path.join(import.meta.dirname, '../docs/foundations');
const build = path.join(ROOT, 'packages/tokens/build');
const tokens = Object.entries(JSON.parse(readFileSync(path.join(build, 'json/tokens.json'), 'utf8')));
const light = Object.fromEntries(tokens.map(([name, token]) => [name, token.$value]));
const dark = Object.fromEntries(tokens.map(([name, token]) => [name, token.dark?.$value ?? token.$value]));

/* The JSON has no compact values. The CSS sets them in one rule, and other tokens point to those. */
const css = readFileSync(path.join(build, 'css/tokens.css'), 'utf8');
const readRule = (selector) => {
  const start = css.indexOf(`\n${selector} {`);
  assert.ok(start >= 0, `tokens.css has no rule for ${selector}`);
  return Object.fromEntries([...css.slice(start, css.indexOf('\n}', start)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
};
const compactRules = { ...readRule(':root'), ...readRule('[data-density="compact"]') };
const fillIn = (value) => value.replace(/var\(--([\w-]+)\)/g, (_, name) => fillIn(compactRules[name]));
const compact = Object.fromEntries(Object.entries(compactRules).map(([name, value]) => [name, fillIn(value)]));

function getValue(name, values = light) {
  assert.ok(name in values, `there is no token ${name}`);
  return values[name];
}

/** Every table row on the foundation pages, as `{ page, first, cells }` with the header as names. */
const rows = readdirSync(FOUNDATIONS)
  .filter((file) => /\.mdx?$/.test(file))
  .flatMap((file) => {
    let header = null;
    return readFileSync(path.join(FOUNDATIONS, file), 'utf8')
      .split('\n')
      .flatMap((line, index) => {
        if (!line.startsWith('|')) header = null;
        if (!line.startsWith('|') || /^\|[\s:|-]+$/.test(line)) return [];
        const cells = line
          .split(/(?<!\\)\|/)
          .slice(1, -1)
          .map((cell) => cell.trim());
        if (!header) {
          header = cells;
          return [];
        }
        return [
          {
            page: file.replace(/\.mdx?$/, ''),
            at: `${file}:${index + 1}`,
            first: cells[0],
            cells: Object.fromEntries(header.map((name, i) => [name, cells[i]])),
          },
        ];
      });
  });
const rowsOf = (page, column) => rows.filter((row) => row.page === page && column in row.cells);

const COLUMNS = { Value: light, Light: light, Dark: dark, Comfortable: light, Compact: compact };
const tokenRows = rows.filter(({ cells }) => 'Token' in cells && Object.keys(COLUMNS).some((column) => column in cells));
const getNames = (cell) => [...cell.matchAll(/`([\w-]+)`/g)].map(([, name]) => name);

/** Writes a value the way the pages do. */
function write(value) {
  const [, red, green, blue, alpha] = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/) ?? [];
  if (alpha === '0') return 'None';
  if (alpha) return `${{ '255,255,255': 'White', '0,0,0': 'Black' }[[red, green, blue]]}, ${Math.round(alpha * 100)}%`;
  if (value === '0 0 0 0 rgba(0, 0, 0, 0)') return 'No shadow';
  return value.startsWith('#') ? value.toUpperCase() : value;
}

test('every value in a token table is the value of the token', () => {
  assert.ok(tokenRows.length > 80, `only ${tokenRows.length} rows found`);
  const wrong = tokenRows.flatMap(({ at, cells }) =>
    Object.entries(COLUMNS)
      .filter(([column]) => column in cells)
      .flatMap(([column, set]) => {
        const written = cells[column].replace(/^`(.*)`$/, '$1');
        const values = getNames(cells.Token).map((name) => getValue(name, set));
        // The names of fonts are written in words.
        if (values.every((value) => /sans-serif|monospace/.test(value))) return [];
        const [, same] = written.match(/^The same as `([\w-]+)`$/) ?? [];
        const expected = values.map(write).join(', ');
        const isRight = same ? expected === write(getValue(same, set)) : written === expected;
        return isRight ? [] : [`${at} ${cells.Token} ${column}: ${written}, but it is ${expected}`];
      }),
  );
  assert.deepEqual(wrong, []);
});

test('a component is listed at the corner and the shadow that it has', () => {
  let found = 0;
  const wrong = tokenRows
    .flatMap((row) => getNames(row.cells.Token).map((token) => ({ ...row, token, kind: token.split('-')[0] })))
    .filter(({ kind, cells }) => ['radius', 'shadow'].includes(kind) && cells.For)
    .flatMap(({ at, token, kind, cells }) =>
      cells.For.split(/,\s*(?:and\s+)?|\s+and\s+/).flatMap((words) => {
        const name = words.toLowerCase().replace(/s$/, '').replaceAll(' ', '-');
        const own = { 'small-button': 'button-radius-small', 'large-tag': 'tag-radius-large' }[name] ?? `${name}-${kind}`;
        if (!(own in light)) return [];
        found += 1;
        const isRight = [light, dark].every((set) => getValue(own, set) === getValue(token, set));
        return isRight ? [] : [`${at} ${words} is not ${token}: ${own} is ${getValue(own)}`];
      }),
    );
  assert.ok(found > 25, `only ${found} components found`);
  assert.deepEqual(wrong, []);
});

test('the heights of controls and the breakpoints are the ones in the tokens', () => {
  const toName = (words) => words.toLowerCase().replaceAll('*', '').replaceAll('extra ', 'x');
  const controls = rowsOf('spacing', 'Control');
  assert.equal(controls.length, 4);
  for (const { at, first, cells } of controls) {
    const token = `size-control-${toName(first)}`;
    assert.deepEqual([cells.Comfortable, cells.Compact], [getValue(token), getValue(token, compact)], at);
  }
  const breakpoints = rowsOf('layout-grids', 'From').filter(({ cells }) => cells.From !== '0');
  assert.equal(breakpoints.length, 5);
  for (const { at, first, cells } of breakpoints) assert.equal(cells.From, getValue(`breakpoint-${toName(first)}`), at);
});

test('the sizes of text are the ones in the tokens', () => {
  const groups = rowsOf('typography', 'Group');
  assert.equal(groups.length, 4);
  for (const { at, first, cells } of groups) {
    for (const [header, written] of Object.entries(cells).slice(1)) {
      const token = `typography-scale-${first.toLowerCase()}-${header.replaceAll('`', '')}`;
      const expected = `${token}-font-size` in light ? ['font-size', 'line-height'].map((part) => parseFloat(getValue(`${token}-${part}`))).join(' / ') : '';
      assert.equal(written, expected, `${at} ${token}`);
    }
  }
});

test('the contrast in the table is the contrast of the tokens', () => {
  const colors = rowsOf('color', 'Needed');
  assert.ok(colors.length > 5);
  const page = 'color-background-default';
  for (const { at, first, cells } of colors) {
    const [name] = getNames(first);
    const contrast = [light, dark].map((set) => `${getContrast(getValue(name, set), getValue(page, set))}:1`);
    assert.deepEqual([cells.Light, cells.Dark], contrast, `${at} ${name}`);
  }
});
