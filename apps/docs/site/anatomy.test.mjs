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
import { findTokens, listTokens, lookUp } from './css-values.js';
import { listBadges } from './badges.js';
import { DOCS } from './front-matter.js';
import { readManifests } from './components.js';
import {
  MEASUREMENTS,
  TABLE_TITLE,
  fillSize,
  measurements,
  readFolders,
  readSizes,
  readValues,
} from './measurements.js';
import { readSections } from './page-text.js';
import { PAIRS, readPairs } from './pairs.js';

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
/* Only a running site has this one. A drawing uses it for the address of its photo. */
const Module = require('node:module');
const findFile = Module._resolveFilename;
const BADGES = '@generated/super-ui-site/default/badges.json';
Module._resolveFilename = (name, ...rest) => (['@docusaurus/useBaseUrl', BADGES].includes(name) ? name : findFile(name, ...rest));
require.cache['@docusaurus/useBaseUrl'] = {
  id: '@docusaurus/useBaseUrl',
  loaded: true,
  exports: { __esModule: true, default: (address) => address },
};
/* The build makes this one. */
require.cache[BADGES] = { id: BADGES, loaded: true, exports: { __esModule: true, default: listBadges(false) } };
/* tsx turns the code of this app into CommonJS. */
const load = (file) => require(path.join(import.meta.dirname, '../src', file));
const { default: Anatomy } = load('components/Anatomy/Anatomy.tsx');
const { default: Measurements } = load('components/Anatomy/Measurements.tsx');
const { findPart } = load('components/Anatomy/findPart.ts');
const { partOutlines, placeLabels } = load('components/Anatomy/placeLabels.ts');
const { listParts, listRows, numberParts } = load('components/Anatomy/listParts.ts');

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

const COMPONENT = { left: 200, top: 100, right: 400, bottom: 180 };
const SPACE = { reach: 24, air: 6, rowGap: 16, columnGap: 6 };
const place = (items) => placeLabels(items, COMPONENT, SPACE);
/** The points that a line goes through. */
const getPoints = (line) => line.match(/[\d.]+ [\d.]+/g).map((point) => point.split(' ').map(Number));

test('a line is straight, and goes from the middle of its part to its name', () => {
  const rect = { left: 220, top: 130, right: 240, bottom: 150 };
  const label = { rect, pointer: 'line', width: 60, height: 16 };
  assert.deepEqual(place([{ ...label, side: 'bottom' }]), [
    { x: 230, y: 210, line: 'M230 150L230 204', isBent: false },
  ]);
  assert.deepEqual(place([{ ...label, side: 'start' }]), [{ x: 170, y: 140, line: 'M220 140L176 140', isBent: false }]);
});

test('the names of small parts that are close move apart, and their lines stay straight', () => {
  const make = (left) => ({
    rect: { left, top: 130, right: left + 24, bottom: 150 },
    side: 'bottom',
    pointer: 'line',
    width: 70,
    height: 16,
  });
  const [first, second, third] = place([make(220), make(280), make(340)]);
  assert.ok(second.x - first.x >= 86 && third.x - second.x >= 86, 'the names have room between them');
  for (const [index, { line, isBent }] of [first, second, third].entries()) {
    const [from, to] = getPoints(line);
    assert.equal(from[0], to[0], 'the line is straight');
    assert.equal(from[0], 232 + index * 60, 'and still starts at its part');
    assert.equal(isBent, false);
  }
});

test('the outlines of two lines of text have a gap, and others stay as they are', () => {
  const box = (left, top, right, bottom) => ({ left, top, right, bottom });
  const title = box(10, 10.5, 90, 30.5);
  assert.deepEqual(partOutlines([title, box(10, 28.5, 90, 48.5)], 2), [
    box(10, 10.5, 90, 28.5),
    box(10, 31.5, 90, 48.5),
  ]);
  for (const other of [box(100, 28.5, 120, 48.5), box(20, 12.5, 40, 20.5), box(10, 40.5, 90, 60.5), undefined]) {
    assert.deepEqual(partOutlines([title, other], 2), [title, other], 'beside it, in it, further away or without one');
  }
});

test('a part that holds other parts gets a bar as long as it is', () => {
  const rect = { left: 210, top: 110, right: 390, bottom: 160 };
  const [{ line, y }] = place([{ rect, side: 'start', pointer: 'bar', width: 60, height: 16 }]);
  assert.deepEqual(getPoints(line), [
    [188, 114],
    [188, 156],
  ]);
  assert.equal(y, 135);
});

test('a size gets a bar with two ends, exactly as long as it is', () => {
  const rect = { left: 200, top: 100, right: 400, bottom: 180 };
  const [{ line, y }] = place([{ rect, side: 'start', pointer: 'measure', width: 60, height: 32 }]);
  const points = getPoints(line).map(([, along]) => along);
  assert.deepEqual([Math.min(...points), Math.max(...points)], [100.5, 179.5], 'the line is one pixel wide');
  assert.equal(y, 140);
});

test('the line of a narrow space moves only as far as it has to, and stays in the space', () => {
  const make = (left, width) => ({
    rect: { left, top: 100, right: left + 24, bottom: 180 },
    side: 'bottom',
    pointer: 'line',
    isSliding: true,
    width,
    height: 32,
  });
  assert.equal(getPoints(place([make(300, 70)])[0].line)[0][0], 312, 'a space with room keeps its line in the middle');
  const spaces = [make(200, 75), make(260, 123), make(376, 75)];
  for (const [index, { line, isBent }] of place(spaces).entries()) {
    const [[from], [to]] = getPoints(line);
    assert.ok(!isBent && from === to, 'the line is straight');
    assert.ok(from > spaces[index].rect.left && from < spaces[index].rect.right, 'and begins in its space');
  }
});

test('the table has the parts of all drawings in the order people see them', () => {
  const { default: drawings } = load('anatomy/dialog.tsx');
  assert.deepEqual(
    listParts(drawings).map(({ name }) => name),
    [
      'Overlay',
      'Heading area',
      'Picture',
      'Icon',
      'Badge',
      'Title',
      'Body',
      'Button area',
      'Cancel button',
      'Alternative button',
      'Confirm button',
    ],
  );
});

test('what a part can be comes after it in the table, as its options', () => {
  const icon = { name: 'Icon', side: 'start' };
  const words = [
    { name: 'Label', side: 'start' },
    { name: 'Arrow', side: 'end' },
  ];
  const drawings = [
    {
      parts: [
        { name: 'Start', side: 'start' },
        { name: 'Label', side: 'top' },
        { name: 'End', side: 'end' },
      ],
    },
    { columns: { start: 'Start', end: 'End' }, parts: [icon, ...words] },
  ];
  assert.deepEqual(
    listRows(drawings).map(({ part, isOption }) => `${isOption ? '- ' : ''}${part.name}`),
    ['Start', '- Icon', 'Label', 'End', '- Arrow'],
  );
  assert.ok(!listRows([{ columns: { start: 'Before', end: 'After' }, parts: [icon] }])[0].isOption);
});

for (const [file, name] of [
  ['Type', 'introParts'],
  ['Type', 'hierarchyParts'],
  ['Spacing', 'spacingParts'],
  ['Grid', 'gridParts'],
]) {
  test(`${name}: a picture without required and optional parts has no words about that`, async () => {
    const drawings = load(`components/Figures/${file}Figures.tsx`)[name];
    const table = document.body.appendChild(document.createElement('div'));
    const root = createRoot(table);
    await act(async () => root.render(React.createElement(Anatomy, { title: 'A picture', drawings })));
    const cells = [...table.querySelectorAll('th, td')].map(({ textContent }) => textContent);
    const labels = [...table.querySelectorAll('.docs-anatomy__label')].map(({ textContent }) => textContent);
    const missing = drawings.flatMap(({ parts }) => parts).filter((part) => !findPart(table, part).length);
    await act(async () => root.unmount());
    table.remove();
    assert.deepEqual(missing, [], 'not found in the drawing');
    assert.ok(cells.length > 4 && cells.every(Boolean), 'a cell of the table is empty');
    assert.equal(labels.length, drawings.flatMap(({ parts }) => parts).length, 'every part has its name');
    assert.ok(![...cells, ...labels].some((words) => /required|optional/i.test(words)), cells.join(' | '));
  });
}

test('the spaces in the picture on Spacing have the names and values of their tokens', () => {
  const { spacingParts } = load('components/Figures/SpacingFigures.tsx');
  for (const { name, detail } of spacingParts.flatMap(({ parts }) => parts)) {
    const [, value, step] = detail.match(/^(\d+px), (\w+)$/) ?? [];
    assert.equal(value, findTokens(`spacing-component-${step?.toLowerCase()}`)[0]?.[1], name);
  }
});

test('a part that is neither required nor optional has a color too', () => {
  const look = readFileSync(path.join(import.meta.dirname, '../src/components/Anatomy/look.css'), 'utf8');
  assert.match(look.match(/^\.docs-anatomy \{[\s\S]*?^\}/m)[0], /--docs-anatomy-mark: var\(--docs-anatomy-size\)/);
});

test('a number stands for one name, and only for a name in the picture', () => {
  const numbers = numberParts([{ name: 'Container' }, { name: 'Icon', side: 'start' }, { name: 'Label', side: 'end' }]);
  assert.deepEqual(Object.fromEntries(numbers), { Icon: 1, Label: 2 });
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
    assert.ok(drawings.length === 1 || drawings.every(({ caption }) => caption), 'two in one picture need a caption');
    assert.equal(new Set(drawings.map(({ scale }) => scale)).size, 1, 'all drawings of a page have one scale');
    for (const { show, real, parts, darkPart } of drawings) {
      assert.equal(
        new Set(parts.map(({ name }) => name)).size,
        parts.length,
        'two parts of one drawing have the same name',
      );
      for (const { name, use, need, side } of parts) {
        assert.ok(['required', 'optional'].includes(need), `${name}: say if it is required or optional`);
        assert.ok(name !== 'Container' || !side, 'the container is always there, so it is only in the table');
        assert.match(use, /^[A-Z].*\.$/, `${name}: say what it is for in a sentence`);
        assert.equal(uses.get(name) ?? use, use, `${name} is for the same thing in every drawing of a page`);
        uses.set(name, use);
      }
      /* A part without a name in the picture can be in the real component only. */
      const named = real ? parts.filter(({ side }) => side) : parts;
      const looked = darkPart ? [...named, { name: 'The dark part', find: darkPart }] : named;
      assert.deepEqual(await findMissing(show, looked), [], 'not found in the drawing');
      if (real) assert.deepEqual(await findMissing(real, parts), [], 'not found in the real component');
    }
  });
}

/* ─── Measurements ───────────────────────────────────────────────────────────── */

/** The title and the text of a component page. */
function readPage(page) {
  const [, head, content] = readFileSync(path.join(DOCS, 'components', `${page}.mdx`), 'utf8').match(
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/,
  );
  return { title: head.match(/^title: "?(.+?)"?$/m)[1], content };
}

/** Every cell of the tables of sizes on a page: the element, the property and the value. */
function readTables(page, folders) {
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

const measuredPages = listFiles(MEASUREMENTS);
const pagesWithSizes = measuredPages.filter((page) => readSizes(page).length);

test('a page without a section "Sizes" gets one, at the end', () => {
  const page = 'button-group';
  const createTree = (...headings) => ({
    type: 'root',
    children: headings.map((value) => ({ type: 'heading', depth: 2, children: [{ type: 'text', value }] })),
  });
  const listHeadings = (tree) => {
    measurements()(tree, { path: path.join(DOCS, `components/${page}.mdx`), data: {} });
    return tree.children.flatMap(({ type, children }) => (type === 'heading' ? children[0].value : []));
  };
  const own = [...readSizes(page).map(({ name }) => name), TABLE_TITLE];
  assert.deepEqual(listHeadings(createTree('Anatomy')), ['Anatomy', 'Sizes', ...own]);
  assert.deepEqual(listHeadings(createTree('Sizes', 'States')), ['Sizes', ...own, 'States']);
});

for (const page of measuredPages.filter((each) => !pagesWithSizes.includes(each))) {
  const { default: drawing } = load(`measurements/${page}.tsx`);
  const { measures, show } = drawing;

  test(`the sizes on the page ${page} are of parts that the component has`, async () => {
    assert.deepEqual(await findMissing(show, measures), [], 'these are not in the component');
    const values = readValues(page);
    assert.deepEqual(
      values.map(({ name }) => name),
      measures.map(({ name }) => name),
    );
    for (const { name, text, tokens } of values) {
      assert.match(text, /^\d+px$/, name);
      assert.ok(tokens.length, `${name} comes from a token`);
      assert.ok(values.every((other) => other.name !== name || other.text === text), `two numbers are called ${name}`);
    }
  });

  test(`every number in the picture on the page ${page} has its name and px`, async () => {
    const values = readValues(page);
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    await act(async () => root.render(React.createElement(Measurements, { title: 'A component', drawing, values })));
    const labels = [...box.querySelectorAll('.docs-anatomy__label')].map((label) =>
      [...label.children].map(({ textContent }) => textContent).join(' '),
    );
    const list = [...box.querySelectorAll('.docs-anatomy__key > li')].map(({ textContent }) => textContent);
    const rows = [...box.querySelectorAll('tbody tr')].map(({ cells }) => `${cells[0].textContent} ${cells[1].textContent}`);
    const picture = box.querySelector('[role="img"]').getAttribute('aria-label');
    await act(async () => root.unmount());
    box.remove();
    const wanted = values.map(({ name, text }) => `${name} ${text}`);
    assert.deepEqual(labels, wanted);
    assert.deepEqual(list, [...new Set(wanted)].map((words, index) => `${index + 1}${words}`));
    assert.deepEqual(rows, [...new Set(wanted)]);
    assert.ok(wanted.every((words) => picture.includes(words)), picture);
  });

  test(`the drawing on the page ${page} agrees with its table of sizes`, () => {
    const sizes = readTables(page, getPageComponents(page)).filter(({ text }) => text);
    const values = readValues(page);
    measures.forEach(({ name, find, property }, index) => {
      const same = sizes.filter((size) => isSameElement(find, size.find) && isSameProperty(property, size.property));
      for (const size of same) assert.equal(values[index].text, size.text, `${name}: ${size.find}`);
    });
  });
}

for (const page of pagesWithSizes) {
  const {
    default: { sizes, measures, show, sample },
    /** Sizes that look so different that the page has a table of their own for them, such as a marker that is only a dot. */
    otherSizes = [],
  } = load(`measurements/${page}.tsx`);
  const { content } = readPage(page);

  test(`the page ${page} shows every size that the component has, from small to large`, () => {
    assert.deepEqual(readSizes(page), sizes, 'the build reads the same list as the drawing');
    /* The first component of the page is the one that the page is about. */
    const known = getPageComponents(page)
      .map((name) => readManifests().find(({ manifest }) => manifest.name === name)?.manifest.props)
      .map((props) => (props?.size ?? props?.density)?.type)
      .find(Boolean);
    assert.deepEqual(
      sizes.map(({ value }) => value),
      [...known.matchAll(/'([^']+)'/g)].map(([, value]) => value).filter((value) => !otherSizes.includes(value)),
    );
    const names = [...sizes.map(({ name }) => name), TABLE_TITLE];
    const headings = readSections(content).map((section) => section.title);
    assert.deepEqual(
      names.filter((name) => headings.includes(name)),
      [],
      'a heading of the page has the name of a size',
    );
    assert.ok(new Set(names).size === names.length);
  });

  test(`the row of sizes on the page ${page} keeps the headings of the page in order`, async () => {
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    await act(async () => root.render(sizes.map((size) => React.createElement('div', { key: size.name }, sample(size)))));
    const read = [...document.querySelectorAll('h1, h2, h3, h5, h6, [role="heading"]')].filter((heading) => !heading.closest('[aria-hidden="true"]'));
    /* The row is under an H3. A sample that people can use may have an H4, and any other one is hidden. */
    const words = read.map(({ textContent }) => textContent);
    await act(async () => root.unmount());
    document.body.replaceChildren();
    assert.deepEqual(words, []);
  });

  test(`every size on the page ${page} has all its numbers, and the component has the parts`, async () => {
    for (const size of sizes) {
      const parts = measures.map((measure) => ({ ...measure, find: fillSize(measure.find, size) }));
      assert.deepEqual(
        await findMissing(() => show(size.value), parts),
        [],
        `${size.name}: these are not in the component`,
      );
      assert.deepEqual(await findMissing(() => sample(size), [{ name: 'the row', find: '*' }]), []);
      const values = readValues(page, undefined, size);
      assert.deepEqual(
        values.map(({ name }) => name),
        measures.map(({ name }) => name),
      );
      for (const { name, text, tokens } of values) {
        assert.match(text, /^\d+px$/, `${size.name}: ${name}`);
        assert.ok(tokens.length, `${size.name}: ${name} comes from a token`);
      }
    }
    const related = new Set(listTokens(readFolders(page) ?? getPageComponents(page)).map(({ name }) => name));
    const shown = sizes.flatMap((size) =>
      readValues(page, undefined, size).flatMap(({ tokens }, index) => (measures[index].tokens ? [] : tokens)),
    );
    assert.deepEqual(
      shown.filter((name) => !related.has(name)),
      [],
      'the table has no names, so Related tokens has all of them',
    );
    const names = measures.map(({ name }) => name);
    for (const { under } of measures)
      assert.ok(!under || names.includes(under), `there is no "${under}" to stand under`);
  });
}

/* ─── Do and don't ───────────────────────────────────────────────────────────── */

test('a sample of a color shows the light value that is next to it, also on a dark page', () => {
  assert.equal(load('components/ColorSample.tsx').default({ token: 'color-text-default' }).props['data-theme'], 'light');
});

test('an example can use the shared samples', () => {
  assert.equal(typeof load('components/Samples.tsx').Sample, 'function');
});

for (const page of listFiles(PAIRS)) {
  test(`the examples on the page ${page} work`, async () => {
    const { default: first, groups = {}, content = {} } = load(`pairs/${page}.tsx`);
    const all = [...first, ...Object.values(groups).flat(), ...Object.values(content).flat()];
    assert.equal(readPairs(page).reduce((sum, { count }) => sum + count, 0), all.length, 'site/pairs.js reads the file line by line, so write it like the others');
    for (const pair of all) {
      for (const { show, reason } of [pair.do, pair.dont]) {
        assert.deepEqual(await findMissing(show, [{ name: 'anything', find: '*' }]), []);
        assert.ok(reason.split(' ').length <= 20 && /[.!?]$/.test(reason), reason);
      }
    }
  });
}
