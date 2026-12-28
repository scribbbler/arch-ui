import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import everydayWords from './everyday-words.js';
import { GUIDE_PAGES, getGroupLabel } from './component-groups.js';
import { describePage } from './components.js';
import { getPageHeadings } from './page-text.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const DOCS = path.join(HERE, '../docs');

const OLD_HEADINGS = path.join(HERE, 'old-headings');

/** The old headings of one page, and where they are now. See getHeadingId in page-tabs.js. */
function readOldHeadings(page) {
  const file = path.join(OLD_HEADINGS, `${page}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

/** `components/button` for docs/components/button.mdx, or undefined for a file outside docs. */
function getDocId(filePath) {
  const relative = path.relative(DOCS, filePath).replaceAll('\\', '/');
  return relative.startsWith('..') ? undefined : relative.replace(/\.mdx?$/, '');
}

/**
 * Adds what the site knows to the front matter of a page, so that every place shows the same:
 *
 * - `keywords` also gets our list of everyday words
 * - `page_headings` has the tabs, and the headings in each, for "On this page"
 * - `old_headings` says where a link from before leads to now
 * - on a component page, `eyebrow` is the name of its group, and `status`, `accessibility_test`
 *   and `story` come from the code. What the page itself says about them is not used.
 */
function addSiteData(filePath, { frontMatter, content }) {
  const id = getDocId(filePath);
  if (!id) return { frontMatter, content };

  const words = [...(frontMatter.keywords ?? []), ...(everydayWords[id] ?? [])];
  const next = { ...frontMatter, page_headings: getPageHeadings(content), old_headings: readOldHeadings(path.basename(id)) };
  if (words.length) next.keywords = [...new Set(words)];

  const page = id.match(/^components\/([^/]+)$/)?.[1];
  if (page && !GUIDE_PAGES.includes(page)) {
    const { names, status, accessibilityTest, story } = describePage(page, frontMatter.components);
    next.eyebrow = getGroupLabel(page, frontMatter.eyebrow);
    next.component_names = names;
    next.status = status ?? 'Draft';
    next.accessibility_test = accessibilityTest;
    next.story = story;
  }
  return { frontMatter: next, content };
}

/** The id of a page from its name alone, as no two pages have the same: `foundations/color` for `color`. */
function findDocId(page) {
  const folders = fs.readdirSync(DOCS, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  return folders.map(({ name }) => `${name}/${page}`).find((id) => findDocFile(id));
}

/** The file of a page, or undefined. */
const findDocFile = (id) => ['.mdx', '.md'].map((type) => path.join(DOCS, id + type)).find((file) => fs.existsSync(file));

export { DOCS, OLD_HEADINGS, addSiteData, findDocFile, findDocId, getDocId, readOldHeadings };
