import path from 'node:path';
import { DOCS } from './front-matter.js';

/**
 * Lets a page link to its neighbor by name, such as `[Table](./table)`. Every address on the
 * site ends in a slash, so a browser would look for that page one folder too deep.
 */
function pageLinks() {
  return (tree, file) => {
    const folder = path.posix.join('/', path.relative(DOCS, path.dirname(file.path)));
    const visit = (node) => {
      if (['link', 'definition'].includes(node.type)) node.url = toSiteAddress(node.url, folder);
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}

/** Links to a file, such as `./table.mdx`, are left to Docusaurus. */
function toSiteAddress(url, folder) {
  const [, target, rest] = url.match(/^([^?#]*)(.*)$/s);
  if (!/^\.\.?\//.test(target) || path.posix.extname(target)) return url;
  return path.posix.join(folder, target) + rest;
}

export { pageLinks, toSiteAddress };
