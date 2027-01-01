/**
 * Puts the examples of what to do and what not to do on a page, when src/pairs has a file with its
 * name:
 *
 *   export default      right after the text of "Best practices"
 *   export const groups   under the headings in "Best practices"
 *   export const content  under the headings of the tab Content, for those about words. On a page
 *                         without tabs, under one of its own topics
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { element, expression, importNode, listFiles } from './anatomy.js';
import { getDocId } from './front-matter.js';
import { CODE_SECTION } from './page-tabs.js';

const PAIRS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/pairs');
/** With more in one place, they need headings. */
const MOST_IN_ONE_PLACE = 6;

/** How many pairs a page has, and where: `[{ list: 'groups', under: 'Placement', count: 2 }]` */
function readPairs(page) {
  const file = path.join(PAIRS, `${page}.tsx`);
  if (!fs.existsSync(file)) return [];
  const places = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const [, list] = line.match(/^export (?:const )?(default|groups|content)\b/) ?? [];
    if (list) places.push({ list, count: 0 });
    else if (/^\S/.test(line) && !/^[\]}]/.test(line)) places.push({ count: 0 });
    const [, quoted, plain] = line.match(/^ {2}(?:'(.+)'|(\w+)): \[/) ?? [];
    if (places.at(-1)?.list && (quoted ?? plain)) places.push({ list: places.at(-1).list, under: quoted ?? plain, count: 0 });
    if (/^\s+dont: /.test(line) && places.length) places.at(-1).count += 1;
  }
  return places.filter(({ list, count }) => list && count);
}

const importAll = (local, source) => ({
  type: 'mdxjsEsm',
  value: '',
  data: {
    estree: {
      type: 'Program',
      sourceType: 'module',
      body: [
        { type: 'ImportDeclaration', specifiers: [{ type: 'ImportNamespaceSpecifier', local: { type: 'Identifier', name: local } }], source: { type: 'Literal', value: source, raw: JSON.stringify(source) } },
      ],
    },
  },
});

const isHeading = ({ type }) => type === 'heading';
const getText = (node) => node.value ?? node.children?.map(getText).join('') ?? '';
const findTab = (node, tab) =>
  node.name === 'TabItem' && node.attributes.some(({ name, value }) => name === 'value' && value === tab)
    ? node
    : node.children?.map((child) => findTab(child, tab)).find(Boolean);

/** All headings on a page without tabs, up to the one with the code. */
function listTopics(tree) {
  const headings = tree.children.filter(isHeading);
  const end = headings.findIndex((heading) => getText(heading).toLowerCase() === CODE_SECTION);
  return end < 0 ? headings : headings.slice(0, end);
}

/** The headings of a tab. In Usage, only "Best practices" and those in it. */
function listHeadings(parent, isUsage) {
  const headings = (parent?.children ?? []).filter(isHeading);
  if (!isUsage) return headings;
  const start = headings.findIndex((heading) => /^Best practices$/.test(getText(heading)));
  if (start < 0) return [];
  const length = headings.slice(start + 1).findIndex(({ depth }) => depth <= headings[start].depth);
  return headings.slice(start, length < 0 ? undefined : start + 1 + length);
}

/** The remark plugin. */
function pairs() {
  const shown = new Set(listFiles(PAIRS));
  return (tree, file) => {
    const id = getDocId(file.path);
    const page = id && path.basename(id);
    if (!shown.has(page)) return;
    for (const { list, under = 'Best practices' } of readPairs(page)) {
      const isAboutWords = list === 'content';
      const parent = findTab(tree, isAboutWords ? 'content' : 'usage') ?? tree;
      const headings = isAboutWords && parent === tree ? listTopics(tree) : listHeadings(parent, !isAboutWords);
      const heading = headings.find((each) => getText(each) === under);
      if (!heading) throw new Error(`${path.basename(file.path)} has no heading "${under}" for the pairs in src/pairs/${page}.tsx.`);
      const { children } = parent;
      const start = children.indexOf(heading) + 1;
      const length = children.slice(start).findIndex(isHeading);
      const props = { from: expression('pairsOfThisPage'), ...(list !== 'default' && { list, under }) };
      children.splice(length < 0 ? children.length : start + length, 0, element('PagePairs', props));
    }
    tree.children.unshift(importNode({ PagePairs: '@site/src/components/Pairs' }), importAll('pairsOfThisPage', `@site/src/pairs/${page}`));
  };
}

export { MOST_IN_ONE_PLACE, PAIRS, pairs, readPairs };
