/* Checks that a drawing shows what its component really has. Run: pnpm test */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import path from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { register } from 'tsx/cjs/api';

import { WITHOUT_DRAWING, listDrawings, listFiles } from './anatomy.js';
import { GUIDE_PAGES, getPageComponents } from './component-groups.js';
import { lookUp } from './css-values.js';
import { DOCS } from './front-matter.js';
import { MEASUREMENTS, readValues } from './measurements.js';
import { PAIRS } from './pairs.js';

/* The components run from their source, as on the site: with the React of the site, and no styles. */
const require = createRequire(import.meta.url);
const sources = Object.fromEntries(
  ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'].map((name) => [
    name,
    pathToFileURL(require.resolve(name)).href,
  ]),
);
registerHooks({
  resolve: (name, context, next) => (sources[name] ? { url: sources[name], shortCircuit: true } : next(name, context)),
  load: (url, context, next) =>
    url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context),
});
register();

/*
 * This browser has no layout. Some parts show only where there is one, such as the arrow of a
 * tooltip, so every element gets the same place in the middle, with more in it than fits.
 */
const { window } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', {
  pretendToBeVisual: true,
  url: 'https://example.com',
});
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(window, {
  ResizeObserver: Observer,
  IntersectionObserver: Observer,
  matchMedia: () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }),
  scrollTo() {},
});
Object.assign(window.HTMLElement.prototype, {
  scrollTo() {},
  scrollBy() {},
  scrollIntoView() {},
  showPopover() {},
  hidePopover() {},
});
const NAMES = [
  'window',
  'document',
  'getComputedStyle',
  'matchMedia',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'innerWidth',
  'innerHeight',
];
const isType = (name) => /^[A-Z]\w*[a-z]\w*$/.test(name) && !(name in globalThis);
window.Element.prototype.getBoundingClientRect = () => new window.DOMRect(400, 300, 200, 40);
Object.defineProperties(window.HTMLElement.prototype, {
  offsetWidth: { get: () => 200 },
  offsetHeight: { get: () => 40 },
  clientWidth: { get: () => 200 },
  scrollWidth: { get: () => 600 },
});
Object.defineProperties(window.document.documentElement, {
  clientWidth: { value: 1024 },
  clientHeight: { value: 768 },
});
for (const name of [...NAMES, ...Object.getOwnPropertyNames(window).filter(isType)]) {
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: window[name] });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: window.navigator });
after(() => window.close());

const { default: React, act } = await import('react');
/* tsx reads the settings of this app only, so it wants React by its name in files from elsewhere. */
globalThis.React = React;
const { createRoot } = await import('react-dom/client');
/* tsx turns the code of this app into CommonJS. */
const load = (file) => require(path.join(import.meta.dirname, '../src', file));
const { findPart } = load('components/Anatomy/findPart.ts');
const { keepApart } = load('components/Anatomy/keepApart.ts');

const drawn = listDrawings();
const pages = readdirSync(path.join(import.meta.dirname, '../docs/components'))
  .filter((file) => /^[^.].*\.mdx$/.test(file))
  .map((file) => file.replace(/\.mdx$/, ''))
  .filter((page) => !GUIDE_PAGES.includes(page));

/** The parts that a component doesn't have. The whole page counts, as a panel opens on top of it. */
async function findMissing(show, parts) {
  const place = document.body.appendChild(document.createElement('div'));
  const root = createRoot(place);
  await act(async () => root.render(show('/photo.svg')));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  const missing = parts.filter((part) => findPart(document.body, part).length === 0).map(({ name }) => name);
  await act(async () => root.unmount());
  document.body.replaceChildren();
  return missing;
}

test('the outlines of two parts that are close never touch', () => {
  const title = { left: 0, top: 4, right: 60, bottom: 20 };
  const text = { left: 0, top: 24, right: 110, bottom: 40 };
  const grow = ({ left, top, right, bottom }) => ({
    left: left - 3,
    top: top - 7,
    right: right + 3,
    bottom: bottom + 3,
  });
  const above = keepApart(grow(title), title, [text]);
  const below = keepApart(grow(text), text, [title]);
  assert.ok(above.bottom < below.top, 'one above the other');
  assert.ok(above.bottom > title.bottom && below.top < text.top, 'the letters stay inside');

  const name = { left: 0, top: 0, right: 60, bottom: 16 };
  const time = { left: 64, top: 0, right: 90, bottom: 16 };
  assert.ok(keepApart(grow(name), name, [time]).right < keepApart(grow(time), time, [name]).left, 'side by side');

  const badge = { left: 50, top: -5, right: 70, bottom: 10 };
  assert.deepEqual(keepApart(grow(name), name, [badge]), grow(name), 'one on top of the other stays');
});

test('every component page has a drawing of its parts, or a reason why not', () => {
  const missing = pages.filter((page) => !drawn.includes(page) && !WITHOUT_DRAWING[page]);
  assert.deepEqual(missing, [], 'add src/anatomy/<page>.tsx, or a reason in site/anatomy.js');
  assert.deepEqual(
    drawn.filter((page) => WITHOUT_DRAWING[page]),
    [],
    'these pages have a drawing, so they need no reason',
  );
  assert.deepEqual(
    [...drawn, ...Object.keys(WITHOUT_DRAWING)].filter((page) => !pages.includes(page)),
    [],
    'there is no such page',
  );
});

for (const page of drawn) {
  test(`${page}: its parts are really there`, async () => {
    const { default: drawings } = load(`anatomy/${page}.tsx`);
    const uses = new Map();
    for (const { caption, show, real, parts } of drawings) {
      assert.ok(drawings.length === 1 || caption, 'with more than one drawing, each needs a caption');
      assert.equal(
        new Set(parts.map(({ name }) => name)).size,
        parts.length,
        'two parts of one drawing have the same name',
      );
      for (const { name, use } of parts) {
        assert.match(use, /^[A-Z].*\.$/, `${name}: say what it is for in a sentence`);
        assert.equal(uses.get(name) ?? use, use, `${name} is for the same thing in every drawing of a page`);
        uses.set(name, use);
      }
      assert.deepEqual(await findMissing(show, parts), [], 'not found in the drawing');
      if (real) assert.deepEqual(await findMissing(real, parts), [], 'not found in the real component');
    }
  });
}

/* ─── Measurements ───────────────────────────────────────────────────────────── */

/** Every cell of the tables of sizes on a page: the element, the property and the value. */
function readSizes(page, folders) {
  const source = readFileSync(path.join(DOCS, 'components', `${page}.mdx`), 'utf8');
  const tables = [...source.matchAll(/<SpecTable\b([\s\S]*?)\/>/g)];
  return tables.flatMap(([, settings]) => {
    const read = (name) =>
      new Function(`return (${settings.match(new RegExp(`${name}=\\{(\\{[\\s\\S]*?\\})\\}`))[1]})`)();
    const from = settings.match(/components="([^"]+)"/)?.[1].split(/[\s,]+/) ?? folders;
    return Object.values(read('rows')).flatMap((element) =>
      Object.values(read('columns')).map((question) => {
        const [, part = '', property] = question.match(/^(?:(.+?)\s*=>\s*)?([\w-]+)/);
        const find = part.startsWith(':') ? element + part : `${element} ${part}`.trim();
        return { find, property, text: lookUp(from, find, property)?.text };
      }),
    );
  });
}

/** `padding-inline` for `padding-inline-end`, and `padding` for both. */
const isSameProperty = (one, other) => one === other || one.startsWith(`${other}-`);
const getLast = (find) => find.split(/\s+/).at(-1);
const getClasses = (find) => find.match(/\.[\w-]+/g) ?? [];
/** The table can be about the same element with fewer words, or about another size of it. */
const isSameElement = (find, other) =>
  getLast(find) === getLast(other) && getClasses(other).every((name) => getClasses(find).includes(name));

for (const page of listFiles(MEASUREMENTS)) {
  const { measures, show } = load(`measurements/${page}.tsx`).default;

  test(`the sizes on the page ${page} are of parts that the component has`, async () => {
    assert.deepEqual(await findMissing(show, measures), [], 'these are not in the component');
    assert.equal(readValues(page).length, measures.length);
  });

  test(`the drawing on the page ${page} agrees with its table of sizes`, () => {
    const sizes = readSizes(page, getPageComponents(page)).filter(({ text }) => text);
    const values = readValues(page);
    measures.forEach(({ name, find, property }, index) => {
      const same = sizes.filter((size) => isSameElement(find, size.find) && isSameProperty(property, size.property));
      for (const size of same) assert.equal(values[index].text, size.text, `${name}: ${size.find}`);
    });
  });
}

/* ─── Do and don't ───────────────────────────────────────────────────────────── */

for (const page of listFiles(PAIRS)) {
  test(`the examples on the page ${page} work`, async () => {
    const pairs = load(`pairs/${page}.tsx`).default;
    assert.ok(pairs.length <= 2, 'two pairs are the most');
    for (const pair of pairs) {
      for (const { show, reason } of [pair.do, pair.dont]) {
        assert.deepEqual(await findMissing(show, [{ name: 'anything', find: '*' }]), []);
        assert.ok(reason.split(' ').length <= 20 && /[.!?]$/.test(reason), reason);
      }
    }
  });
}
