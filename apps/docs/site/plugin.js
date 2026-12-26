import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENT_GROUPS, GUIDE_PAGES, NOTHING_ELSE } from './component-groups.js';
import { SOURCE } from './components.js';
import { getDocId } from './front-matter.js';
import { createLlmsText } from './llms-text.js';
import redirects from './redirects.js';
import { createSearchEntries } from './search-index.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const FOLDER_LABELS = {
  'get-started': 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  patterns: 'Patterns',
};
const GROUP_ORDER = [...COMPONENT_GROUPS.map(({ label }) => label), 'More'];

const warn = (text) => process.stderr.write(`[WARNING] ${text}\n`);
const withoutSlash = (url) => url.replace(/(.)\/$/, '$1');

/** `/components/button` without the base address, so that <Link> can add it. */
/* With the slash at the end that every address on the site has. */
const getUrl = (doc, baseUrl) => `/${doc.permalink.slice(baseUrl.length)}`.replace(/\/?$/, '/');

/** One entry for each component page, in the order of the menu. */
function listComponents(pages) {
  return pages
    .filter(({ id }) => /^components\/[^/]+$/.test(id) && !GUIDE_PAGES.includes(id.split('/')[1]))
    .map(({ id, url, title, description, frontMatter }) => ({
      page: id.split('/')[1],
      url,
      title,
      description,
      group: frontMatter.eyebrow,
      status: frontMatter.status,
      accessibilityTest: frontMatter.accessibility_test,
      words: [...(frontMatter.keywords ?? []), ...(frontMatter.component_names ?? [])].join(', '),
      hasInstead: Boolean(frontMatter.instead),
    }))
    .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.title.localeCompare(b.title));
}

/**
 * Gives the site what it can work out by itself: the list of components, the search, the
 * addresses of pages that moved, and llms.txt. It needs no list to keep up to date.
 */
export default function superUiSite({ baseUrl, siteConfig, outDir }) {
  let llmsText = '';

  return {
    name: 'super-ui-site',

    getPathsToWatch: () => [path.join(SOURCE, '*/*.manifest.json'), path.join(HERE, '../../../llms.txt')],

    async allContentLoaded({ allContent, actions }) {
      const { docs } = allContent['docusaurus-plugin-content-docs'].default.loadedVersions[0];
      const pages = docs.map((doc) => {
        const file = path.join(siteConfig.customFields.siteDir, doc.source.replace('@site/', ''));
        const id = getDocId(file);
        const text = fs.readFileSync(file, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
        const folder = FOLDER_LABELS[id.split('/')[0]];
        const isComponent = folder === 'Components' && !GUIDE_PAGES.includes(id.split('/')[1]);
        return {
          id,
          url: getUrl(doc, baseUrl),
          title: doc.title,
          description: doc.description,
          frontMatter: doc.frontMatter,
          section: isComponent ? `${folder} · ${doc.frontMatter.eyebrow}` : folder,
          content: text,
        };
      });

      const components = listComponents(pages);
      await actions.createData('components.json', components);
      await actions.createData('search.json', createSearchEntries(pages));

      const taken = new Set(pages.map(({ url }) => withoutSlash(url)));
      for (const [from, id] of Object.entries(redirects)) {
        if (taken.has(from)) continue;
        const target = pages.find((page) => page.id === id);
        if (!target) {
          warn(`${from} should open "${id}", but there is no such page yet.`);
          continue;
        }
        actions.addRoute({
          path: `${baseUrl}${from.slice(1)}`,
          component: '@site/src/components/MovedPage.tsx',
          exact: true,
          props: { to: target.url, title: target.title },
        });
      }

      llmsText = createLlmsText(pages, components, siteConfig.url + baseUrl.replace(/\/$/, ''));

      const list = (found) => found.map(({ page }) => page).join(', ');
      const lost = components.filter(({ group }) => group === 'More');
      if (lost.length) warn(`These pages are in no component group yet: ${list(lost)}`);
      const silent = components.filter(({ page, hasInstead }) => !hasInstead && !NOTHING_ELSE.includes(page));
      if (silent.length)
        warn(`${silent.length} component pages don't say when to use something else yet: ${list(silent)}`);
    },

    async postBuild() {
      fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsText);
    },
  };
};
