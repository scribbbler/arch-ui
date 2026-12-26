/**
 * Puts the drawing of the parts on a component page. A page has one when src/anatomy has a file
 * with its name. It goes at the end of the section "Anatomy". A page without that section gets
 * one, at the start of its specs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS } from './front-matter.js';

const ANATOMY = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/anatomy');

/** Pages that show no parts, and why. A test fails for a page that is neither here nor drawn. */
const WITHOUT_DRAWING = {
  announcer: 'It is read aloud and shows nothing.',
  box: 'It has no parts. It is an empty box until you give it a style.',
  grid: 'It shows nothing by itself, only the space between other things.',
  'input-mask': 'It changes what people type. The field is that of Input.',
  'long-list': 'It shows nothing by itself. Its rows are your own.',
  'map-routes': 'It is one line. The map under it is your own.',
  stack: 'It shows nothing by itself, only the space between other things.',
  'table-data': 'It is code that sorts and filters. The table is that of Table.',
};

const listDrawings = () =>
  fs
    .readdirSync(ANATOMY)
    .filter((name) => /^[^.].*\.tsx$/.test(name))
    .map((name) => name.replace(/\.tsx$/, ''));

const importNode = (names) => ({
  type: 'mdxjsEsm',
  value: '',
  data: {
    estree: {
      type: 'Program',
      sourceType: 'module',
      body: Object.entries(names).map(([local, source]) => ({
        type: 'ImportDeclaration',
        specifiers: [{ type: 'ImportDefaultSpecifier', local: { type: 'Identifier', name: local } }],
        source: { type: 'Literal', value: source, raw: JSON.stringify(source) },
      })),
    },
  },
});

const expression = (name) => ({
  type: 'mdxJsxAttributeValueExpression',
  value: name,
  data: {
    estree: {
      type: 'Program',
      sourceType: 'module',
      body: [{ type: 'ExpressionStatement', expression: { type: 'Identifier', name } }],
    },
  },
});

const drawing = (title) => ({
  type: 'mdxJsxFlowElement',
  name: 'PageAnatomy',
  attributes: [
    { type: 'mdxJsxAttribute', name: 'title', value: title },
    { type: 'mdxJsxAttribute', name: 'drawings', value: expression('anatomyOfThisPage') },
  ],
  children: [],
});

const isHeading = (node, depth = 6) => node.type === 'heading' && node.depth <= depth;
const getText = (node) => node.value ?? node.children?.map(getText).join('') ?? '';

/** Adds it after the section "Anatomy", wherever that is. */
function addToSection(parent, node) {
  const children = parent.children ?? [];
  const start = children.findIndex((child) => isHeading(child) && /^Anatomy\b/.test(getText(child)));
  if (start < 0) return children.some((child) => addToSection(child, node));
  const length = children.slice(start + 1).findIndex((child) => isHeading(child, children[start].depth));
  children.splice(length < 0 ? children.length : start + 1 + length, 0, node);
  return true;
}

const isSpecs = ({ name, attributes = [] }) =>
  name === 'TabItem' && attributes.some((each) => each.name === 'value' && each.value === 'specs');

function addSection(parent, node) {
  const specs = (parent.children ?? []).find(isSpecs);
  if (!specs) return (parent.children ?? []).some((child) => addSection(child, node));
  const first = specs.children.findIndex((child) => isHeading(child));
  const heading = { type: 'heading', depth: 2, children: [{ type: 'text', value: 'Anatomy' }] };
  specs.children.splice(first < 0 ? specs.children.length : first, 0, heading, node);
  return true;
}

/** The remark plugin. */
function anatomy() {
  const drawn = new Set(listDrawings());
  return (tree, file) => {
    const page = path.relative(path.join(DOCS, 'components'), file.path).replace(/\.mdx?$/, '');
    if (!drawn.has(page)) return;
    const node = drawing(file.data.frontMatter?.title ?? page);
    if (!addToSection(tree, node) && !addSection(tree, node))
      throw new Error(`${page}.mdx has no place for its anatomy: no such section, and no specs.`);
    tree.children.unshift(
      importNode({ PageAnatomy: '@site/src/components/Anatomy', anatomyOfThisPage: `@site/src/anatomy/${page}` }),
    );
  };
}

export { ANATOMY, WITHOUT_DRAWING, anatomy, listDrawings };
