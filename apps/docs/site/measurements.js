/**
 * Puts the sizes of a component on its page, when src/measurements has a file with its name. They go
 * under the heading "Sizes". Every number comes from the CSS (see css-values.js).
 *
 * A component with one size gets one drawing with a table. A file with a list of `sizes` gets a row
 * with all of them, a heading and a picture for each, and one table that compares them.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addToSection, isSpecs, element, expression, importNode, listFiles } from './anatomy.js';
import { getPageComponents } from './component-groups.js';
import { findTokens, lookUp } from './css-values.js';
import { DOCS } from './front-matter.js';
import { createValueTable } from './page-pieces.js';

const MEASUREMENTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/measurements');

const read = (page) => fs.readFileSync(path.join(MEASUREMENTS, `${page}.tsx`), 'utf8');

/** `[{ name, value }]`, from small to large, or an empty list when the component has one size. */
function readSizes(page) {
  const list = read(page).match(/\bsizes:\s*\[([^\]]*)\]/)?.[1] ?? '';
  return [...list.matchAll(/name:\s*'([^']+)',\s*value:\s*'([^']+)'(,\s*isPlain:\s*true)?/g)].map(([, name, value, isPlain]) => ({
    name,
    value,
    ...(isPlain && { isPlain: true }),
  }));
}

/** The part in one size. The same as in src/components/Anatomy/findPart.ts, which the build can't read. */
const fillSize = (find, { value = '', isPlain }) =>
  find.replaceAll(isPlain ? /\.[\w-]+--\{size\}/g : '{size}', isPlain ? '' : value);

/** `Input, Button`, when the numbers come from the CSS of other components than those of the page. */
const readFolders = (page) => read(page).match(/^ {2}from: '([^']+)'/m)?.[1].split(/,\s*/);

const MEASURE = new RegExp(
  [
    /name:\s*'(?<name>[^']+)',\s*find:\s*'(?<part>[^']+)',\s*property:\s*'(?<property>[^']+)'/,
    /(?:,\s*token:\s*'(?<token>[^']+)')?(?:,\s*tokens:\s*\{(?<tokens>[^}]+)\})?/,
  ]
    .map(({ source }) => source)
    .join(''),
  'g',
);

/** The name, the value and the tokens of each measure. It throws when the CSS doesn't set one. */
function readValues(page, folders = getPageComponents(page), size = {}) {
  const own = readFolders(page) ?? folders;
  return [...read(page).matchAll(MEASURE)].map(({ groups: { name, part, property, token, tokens } }) => {
    if (tokens) {
      const ofSize = tokens.match(new RegExp(`\\b${size.value}:\\s*'([^']+)'`))?.[1];
      if (!ofSize) throw new Error(`src/measurements/${page}.tsx: ${name} has no token for ${size.value}`);
      return { name, text: findTokens(ofSize)[0][1], tokens: [ofSize] };
    }
    const find = fillSize(part, size);
    const found = lookUp(own, find, property);
    if (!found) throw new Error(`src/measurements/${page}.tsx: no rule sets ${property} on ${find}`);
    if (!token) return { name, ...found };
    if (!found.tokens.includes(token))
      throw new Error(`src/measurements/${page}.tsx: ${property} on ${find} doesn't use ${token}`);
    return { name, text: findTokens(token)[0][1], tokens: [token] };
  });
}

/** One row for each size, one column for each measure. The padding on both sides is one column. */
function createSizeTable(page, sizes, values) {
  const names = [...new Set(values[0].map(({ name }) => name))];
  const rows = sizes.map((size, index) => [
    size.name,
    ...names.map((name) => {
      const [first, ...others] = values[index].filter((value) => value.name === name);
      if (others.some(({ text }) => text !== first.text))
        throw new Error(`src/measurements/${page}.tsx: two numbers have the name "${name}", but they are not the same`);
      return first;
    }),
  ]);
  return createValueTable(['Size', ...names], rows);
}

/** Above the table, or it would belong to the last size. */
const TABLE_TITLE = 'All sizes';
const createHeading = (words, depth) => ({ type: 'heading', depth, children: [{ type: 'text', value: words }] });

const SIZES = /^Sizes?\b/;
const getWords = (node) => node.value ?? node.children?.map(getWords).join('') ?? '';
const findNode = (node, isIt) => (isIt(node) ? node : node.children?.reduce((found, child) => found ?? findNode(child, isIt), undefined));

/** The heading "Sizes" on the tab Specs, or else anywhere. A page without one gets it, at the end. */
function findSizesHeading(tree) {
  const isHeading = (node) => node.type === 'heading' && SIZES.test(getWords(node));
  const specs = findNode(tree, isSpecs);
  const found = specs && findNode(specs, isHeading);
  if (found) return { heading: found, place: specs };
  const elsewhere = findNode(tree, isHeading);
  if (elsewhere) return { heading: elsewhere, place: tree };
  const heading = createHeading('Sizes', 2);
  (specs ?? tree).children.push(heading);
  return { heading, place: specs ?? tree };
}

/** The remark plugin. */
function measurements() {
  const measured = new Set(listFiles(MEASUREMENTS));
  return (tree, file) => {
    const page = path.relative(path.join(DOCS, 'components'), file.path).replace(/\.mdx?$/, '');
    if (!measured.has(page)) return;
    const { title = page, components } = file.data.frontMatter ?? {};
    const { heading, place } = findSizesHeading(tree);
    const drawing = expression('sizesOfThisPage');
    const sizes = readSizes(page);
    const values = (sizes.length ? sizes : [{}]).map((size) => readValues(page, components, size));
    const nodes = sizes.length
      ? [
          element('PageSizes.SizeOverview', { drawing }),
          ...sizes.flatMap(({ name }, size) => [
            createHeading(name, heading.depth + 1),
            element('PageSizes.SizePicture', { title, drawing, size: plain(size), values: plain(values[size]) }),
          ]),
          createHeading(TABLE_TITLE, heading.depth + 1),
          createSizeTable(page, sizes, values),
        ]
      : [element('PageMeasurements', { title, drawing, values: plain(values[0]) })];
    /* Each one goes right under the heading, so the last one is first. */
    for (const node of nodes.reverse()) {
      addToSection(place, SIZES, node, 'start');
    }
    tree.children.unshift(
      importNode({ sizesOfThisPage: `@site/src/measurements/${page}` }),
      sizes.length
        ? importNode({ PageSizes: '@site/src/components/Anatomy/Sizes' })
        : importNode({ PageMeasurements: '@site/src/components/Anatomy/Measurements' }),
    );
  };
}

/** Plain data as the value of an attribute. */
const plain = (value) => ({
  type: 'mdxJsxAttributeValueExpression',
  value: JSON.stringify(value),
  data: {
    estree: {
      type: 'Program',
      sourceType: 'module',
      body: [{ type: 'ExpressionStatement', expression: toExpression(value) }],
    },
  },
});

/** Plain values as code. */
function toExpression(value) {
  if (Array.isArray(value)) return { type: 'ArrayExpression', elements: value.map(toExpression) };
  if (typeof value !== 'object') return { type: 'Literal', value, raw: JSON.stringify(value) };
  return {
    type: 'ObjectExpression',
    properties: Object.entries(value).map(([key, each]) => ({
      type: 'Property',
      kind: 'init',
      method: false,
      shorthand: false,
      computed: false,
      key: { type: 'Identifier', name: key },
      value: toExpression(each),
    })),
  };
}

export { MEASUREMENTS, TABLE_TITLE, fillSize, measurements, readFolders, readSizes, readValues };
