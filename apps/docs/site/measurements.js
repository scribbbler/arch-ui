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
import { addToSection, element, expression, importNode, listFiles } from './anatomy.js';
import { getPageComponents } from './component-groups.js';
import { findTokens, lookUp } from './css-values.js';
import { DOCS } from './front-matter.js';
import { createValueTable } from './page-pieces.js';

const MEASUREMENTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/measurements');

const read = (page) => fs.readFileSync(path.join(MEASUREMENTS, `${page}.tsx`), 'utf8');

/** `[{ name, value }]`, from small to large, or an empty list when the component has one size. */
function readSizes(page) {
  const list = read(page).match(/\bsizes:\s*\[([^\]]*)\]/)?.[1] ?? '';
  return [...list.matchAll(/name:\s*'([^']+)',\s*value:\s*'([^']+)'/g)].map(([, name, value]) => ({ name, value }));
}

/** The name, the value and the tokens of each measure. It throws when the CSS doesn't set one. */
function readValues(page, folders = getPageComponents(page), size = '') {
  const measures = [
    ...read(page).matchAll(
      /name:\s*'([^']+)',\s*find:\s*'([^']+)',\s*property:\s*'([^']+)'(?:,\s*token:\s*'([^']+)')?/g,
    ),
  ];
  return measures.map(([, name, part, property, token]) => {
    const find = part.replaceAll('{size}', size);
    const found = lookUp(folders, find, property);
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
const heading = (words) => ({ type: 'heading', depth: 4, children: [{ type: 'text', value: words }] });

/** The remark plugin. */
function measurements() {
  const measured = new Set(listFiles(MEASUREMENTS));
  return (tree, file) => {
    const page = path.relative(path.join(DOCS, 'components'), file.path).replace(/\.mdx?$/, '');
    if (!measured.has(page)) return;
    const { title = page, components } = file.data.frontMatter ?? {};
    const drawing = expression('sizesOfThisPage');
    const sizes = readSizes(page);
    const values = (sizes.length ? sizes : [{}]).map(({ value }) => readValues(page, components, value));
    const nodes = sizes.length
      ? [
          element('PageSizes.SizeOverview', { drawing }),
          ...sizes.flatMap(({ name }, size) => [
            heading(name),
            element('PageSizes.SizePicture', { title, drawing, size: plain(size), values: plain(values[size]) }),
          ]),
          heading(TABLE_TITLE),
          createSizeTable(page, sizes, values),
        ]
      : [element('PageMeasurements', { title, drawing, values: plain(values[0]) })];
    /* Each one goes right under the heading, so the last one is first. */
    for (const node of nodes.reverse()) {
      if (!addToSection(tree, /^Sizes?\b/, node, 'start'))
        throw new Error(`${page}.mdx has no section "Sizes" for its measurements.`);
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

export { MEASUREMENTS, TABLE_TITLE, measurements, readSizes, readValues };
