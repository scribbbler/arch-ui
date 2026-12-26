/**
 * Puts the drawing of the sizes on a component page, when src/measurements has a file with its
 * name. It goes under the heading "Sizes", above the table. Every number comes from the CSS, the
 * same way as in the table (see css-values.js).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addToSection, element, expression, importNode, listFiles } from './anatomy.js';
import { getPageComponents } from './component-groups.js';
import { lookUp } from './css-values.js';
import { DOCS } from './front-matter.js';

const MEASUREMENTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/measurements');

/** The value and the tokens of each size on a page. It throws when the CSS doesn't set one. */
function readValues(page, folders = getPageComponents(page)) {
  const code = fs.readFileSync(path.join(MEASUREMENTS, `${page}.tsx`), 'utf8');
  const measures = [...code.matchAll(/find:\s*'([^']+)',\s*property:\s*'([^']+)'/g)];
  return measures.map(([, find, property]) => {
    const found = lookUp(folders, find, property);
    if (!found) throw new Error(`src/measurements/${page}.tsx: no rule sets ${property} on ${find}`);
    return found;
  });
}

/** The remark plugin. */
function measurements() {
  const measured = new Set(listFiles(MEASUREMENTS));
  return (tree, file) => {
    const page = path.relative(path.join(DOCS, 'components'), file.path).replace(/\.mdx?$/, '');
    if (!measured.has(page)) return;
    const { title = page, components } = file.data.frontMatter ?? {};
    const values = JSON.stringify(readValues(page, components));
    const node = element('PageMeasurements', { title, drawing: expression('sizesOfThisPage'), values: null });
    node.attributes.at(-1).value = {
      type: 'mdxJsxAttributeValueExpression',
      value: values,
      data: {
        estree: {
          type: 'Program',
          sourceType: 'module',
          body: [{ type: 'ExpressionStatement', expression: toExpression(JSON.parse(values)) }],
        },
      },
    };
    if (!addToSection(tree, /^Sizes?\b/, node, true))
      throw new Error(`${page}.mdx has no section "Sizes" for its measurements.`);
    tree.children.unshift(
      importNode({
        PageMeasurements: '@site/src/components/Anatomy/Measurements',
        sizesOfThisPage: `@site/src/measurements/${page}`,
      }),
    );
  };
}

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

export { MEASUREMENTS, measurements, readValues };
