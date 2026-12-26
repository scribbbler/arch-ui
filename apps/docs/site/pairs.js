/**
 * Puts the examples of what to do and what not to do on a component page, when src/pairs has a
 * file with its name. They go at the end of the section "Best practices".
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addToSection, element, expression, importNode, listFiles } from './anatomy.js';
import { DOCS } from './front-matter.js';

const PAIRS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/pairs');

/** The remark plugin. */
function pairs() {
  const shown = new Set(listFiles(PAIRS));
  return (tree, file) => {
    const page = path.relative(path.join(DOCS, 'components'), file.path).replace(/\.mdx?$/, '');
    if (!shown.has(page)) return;
    if (!addToSection(tree, /^Best practices$/, element('PagePairs', { pairs: expression('pairsOfThisPage') }))) {
      throw new Error(`${page}.mdx has no section "Best practices" for its examples.`);
    }
    tree.children.unshift(
      importNode({ PagePairs: '@site/src/components/Pairs', pairsOfThisPage: `@site/src/pairs/${page}` }),
    );
  };
}

export { PAIRS, pairs };
