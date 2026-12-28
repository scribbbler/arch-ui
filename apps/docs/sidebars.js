import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { isIncluded } from './site/some-pages.js';
import { ALL_GROUPS, COMPONENT_GROUPS, GUIDE_PAGES } from './site/component-groups.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(HERE, 'docs');
const findFile = (id) => ['.mdx', '.md'].map((type) => path.join(DOCS, id + type)).find((file) => fs.existsSync(file));

/** Only pages that are written get a place in the menu. */
const written = (ids) => ids.filter((id) => findFile(id) && isIncluded(id));

const group = (label, ids, inside = []) => {
  const items = [...written(ids), ...inside];
  return items.length ? [{ type: 'category', label, items }] : [];
};

/** Component pages that nobody put in a group. Their own front matter can name one. */
const listed = [...GUIDE_PAGES, ...ALL_GROUPS.flatMap(({ pages }) => pages)];
const unlisted = fs
  .readdirSync(path.join(DOCS, 'components'))
  .filter((name) => /^[^._].*\.mdx?$/.test(name))
  .map((name) => name.replace(/\.mdx?$/, ''))
  .filter((page) => !listed.includes(page))
  .map((page) => [page, String(matter.read(findFile(`components/${page}`)).data.eyebrow ?? '').toLowerCase()]);
const joining = (label) => unlisted.filter(([, hint]) => hint === label.toLowerCase()).map(([page]) => page);
const isKnown = ([, hint]) => ALL_GROUPS.some(({ label }) => label.toLowerCase() === hint);

const toIds = (pages) => pages.map((page) => `components/${page}`);

const componentGroup = ({ label, pages, groups = [] }) =>
  group(label, toIds([...pages, ...joining(label)]), groups.flatMap(componentGroup));

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
export default {
  getStarted: written(
    [
      'welcome',
      'set-it-up',
      'make-it-yours',
      'dark-mode',
      'right-to-left',
      'ai-agents',
      'whats-new',
      'how-ready',
      'questions',
    ].map((page) => `get-started/${page}`),
  ),

  foundations: [
    ...group('Styles', [
      'foundations/color',
      'foundations/typography',
      'foundations/spacing',
      'foundations/corner-radius',
      'foundations/border',
      'foundations/elevation',
      'foundations/see-through-surfaces',
      'foundations/layout-grids',
      'foundations/icons',
      'foundations/motion',
      'foundations/design-tokens',
    ]),
    ...group('Content', ['foundations/writing']),
    ...group('Accessibility', [
      'foundations/accessibility',
      'foundations/alternative-text',
      'foundations/screen-readers',
      'foundations/text-resizing',
    ]),
  ],

  components: [
    ...written(['components/index', 'components/which-one-do-i-need']),
    ...COMPONENT_GROUPS.flatMap(componentGroup),
    ...group('More', toIds(unlisted.filter((page) => !isKnown(page)).map(([page]) => page))),
  ],

  patterns: [
    ...written([
      'patterns/forms',
      'patterns/errors',
      'patterns/waiting',
      'patterns/lots-of-data',
      'patterns/confirm-and-undo',
      'patterns/maps',
    ]),
    ...group('AI', [
      'patterns/ai-when-to-use',
      'patterns/ai-unsure-answers',
      'patterns/ai-cannot-help',
      'patterns/ai-scrolling',
    ]),
  ],
};
