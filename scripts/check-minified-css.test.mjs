/**
 * Checks check-minified-css.mjs itself, and that bundlers keep the component styles. Run from the repo root:
 *   node --test scripts/check-minified-css.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { findJoined, findOpenSides, findSwaps, MINIFIERS } from './check-minified-css.mjs';

const [, bold] = MINIFIERS;
/* Another rule that says the same, earlier in the page. The minifier joins the two. */
const EARLIER = '.close:hover { opacity: 1 }';
const check = (css) => findSwaps([{ name: 'panel.css', css }], EARLIER, bold);

test('finds a panel that would stay hidden', async () => {
  const { swaps } = await check('.panel { color: red; opacity: 0 } .panel--visible { opacity: 1 }');
  assert.equal(swaps.length, 1);
  assert.equal(swaps[0].second.selector, '.panel--visible');
});

test('accepts one rule for hidden', async () => {
  const { swaps } = await check('.panel { color: red } .panel:not(.panel--visible) { opacity: 0 }');
  assert.equal(swaps.length, 0);
});

test('accepts a rule with more weight', async () => {
  const { swaps } = await check('.panel { color: red; opacity: 0 } .panel.panel--visible { opacity: 1 }');
  assert.equal(swaps.length, 0);
});

const [plain, , olderBrowsers] = MINIFIERS;
const EMPTY = ':where(.box) { --x: initial; --y: initial }';
const sides = (css) => [{ name: 'box.css', css: `${EMPTY} ${css}` }];
const OPEN = sides('.box { padding-inline: var(--x); padding-block: var(--y) }');
const CLOSED = sides('.box { padding-inline: var(--x, 0); padding-block: var(--y, 0) }');

test('finds padding that is lost when an app sets one side', async () => {
  const joined = await findJoined(OPEN, '', olderBrowsers);
  assert.equal(joined.length, 1);
  assert.equal(joined[0].prop, 'padding');
  assert.deepEqual(joined[0].missing, ['--y', '--x']);
});

test('finds a fixed side that is lost with the other', async () => {
  const joined = await findJoined(sides('.box { --fixed: 5%; margin-inline: var(--x); margin-block: var(--fixed) }'), '', olderBrowsers);
  assert.deepEqual(joined.map(({ missing }) => missing), [['--x']]);
});

test('accepts sides that end with a value, are always set, or are written as one', async () => {
  const always = [{ name: 'box.css', css: '.box { --x: 1%; --y: 2%; padding-inline: var(--x); padding-block: var(--y) }' }];
  for (const files of [CLOSED, always, sides('.box { padding: var(--x) var(--y) }')]) {
    assert.deepEqual(await findJoined(files, '', olderBrowsers), []);
    assert.deepEqual(findOpenSides(files), []);
  }
});

test('finds open sides in the stylesheet, also when this minifier keeps them apart', async () => {
  assert.deepEqual(await findJoined(OPEN, '', plain), []);
  assert.deepEqual(findOpenSides(OPEN).map(({ shorthand, missing }) => [shorthand, missing]), [['padding', ['--x', '--y']]]);
  const gaps = sides('.box { row-gap: var(--x, var(--y)); column-gap: 5% }');
  assert.deepEqual(findOpenSides(gaps).map(({ shorthand, missing }) => [shorthand, missing]), [['gap', ['--y']]]);
});

test('a bundler keeps the styles of a component that an app imports', async () => {
  /* esbuild comes with tsx. */
  const esbuild = createRequire(createRequire(resolve('package.json')).resolve('tsx/package.json'))('esbuild');
  const { outputFiles, warnings } = await esbuild.build({
    stdin: {
      contents: "import { Tour } from './packages/components/src/index.ts'; console.log(Tour);",
      resolveDir: resolve('.'),
      loader: 'ts',
    },
    bundle: true, write: false, outdir: 'out', treeShaking: true, jsx: 'automatic', format: 'esm', external: ['react', 'react-dom', 'react/jsx-runtime'], logLevel: 'silent',
  });
  const css = outputFiles.find(({ path }) => path.endsWith('.css'))?.text ?? '';
  assert.match(css, /\.superui-tour\b/);
  assert.match(css, /\.superui-button\b/);
  assert.deepEqual(warnings.filter(({ id }) => id === 'ignored-bare-import'), []);
  assert.deepEqual(JSON.parse(readFileSync('packages/components/package.json', 'utf8')).sideEffects, ['**/*.css']);
});
