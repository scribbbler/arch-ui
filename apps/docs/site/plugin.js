import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createAgentExample } from './agent-example.js';
import { ALL_GROUPS, GUIDE_PAGES, NOTHING_ELSE, getParentLabel } from './component-groups.js';
import { SOURCE } from './components.js';
import { createExampleEntries, findPage, readExamples } from './examples.js';
import { getDocId } from './front-matter.js';
import { findLocalPaths } from './check-build.js';
import { createLlmsFiles } from './llms-text.js';
import { createHomeData } from './home-data.js';
import { getSourcesVersion } from './page-sources.js';
import redirects from './redirects.js';
import { createSearchEntries } from './search-index.js';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));

const FOLDER_LABELS = {
  'get-started': 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  patterns: 'Patterns',
};
const GROUP_ORDER = [...ALL_GROUPS.map(({ label }) => label), 'More'];

const warn = (text) => process.stderr.write(`[WARNING] ${text}\n`);
const withoutSlash = (url) => url.replace(/(.)\/$/, '$1');

/** `/components/button` without the base address, so that <Link> can add it. */
/* With the slash at the end that every address on the site has. */
const getUrl = (doc, baseUrl) => `/${doc.permalink.slice(baseUrl.length)}`.replace(/\/?$/, '/');

/** Search engines may read a site that knows its own address. A build to try things out stays out of them. */
const createRobotsText = (siteUrl) =>
  siteUrl ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n';

/** Inter may be served by anyone, as long as its license comes along. */
const readFontLicense = () => fs.readFileSync(require.resolve('@fontsource-variable/inter/LICENSE'), 'utf8');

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
      parent: getParentLabel(frontMatter.eyebrow),
      status: frontMatter.status,
      accessibilityTest: frontMatter.accessibility_test,
      words: [...(frontMatter.keywords ?? []), ...(frontMatter.component_names ?? [])].join(', '),
      hasInstead: Boolean(frontMatter.instead),
    }))
    .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.title.localeCompare(b.title));
}

/**
 * Gives the site what it can work out by itself: the list of components, the search, the
 * addresses of pages that moved, and the files for AI agents. It needs no list to keep up to date.
 */
export default function superUiSite({ baseUrl, siteConfig, siteDir, outDir }) {
  const { hasAddress } = siteConfig.customFields;
  const siteUrl = (hasAddress ? siteConfig.url : '') + baseUrl.replace(/\/$/, '');
  let files = {};

  return {
    name: 'super-ui-site',

    getPathsToWatch: () => [path.join(SOURCE, '*/*.manifest.json'), path.join(HERE, '../../../llms.txt'), path.join(HERE, '../src/examples/**/*')],

    // Pages are kept between builds. They are made again when something they show has changed.
    configureWebpack: ({ cache }) => (cache?.version ? { cache: { version: `${cache.version}-${getSourcesVersion()}` } } : {}),

    async allContentLoaded({ allContent, actions }) {
      const { docs } = allContent['docusaurus-plugin-content-docs'].default.loadedVersions[0];
      const pages = docs.map((doc) => {
        const file = path.join(siteDir, doc.source.replace('@site/', ''));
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
      await actions.createData('home.json', createHomeData(pages, components));
      await actions.createData('search.json', [...createSearchEntries(pages), ...createExampleEntries()]);

      /* The code is large, so it is apart: a page asks for it when someone opens it. */
      const examples = readExamples();
      await actions.createData(
        'examples.json',
        examples.map(({ files: code, folders, ...example }) => ({
          ...example,
          components: folders.map((folder) => findPage(folder, pages)),
          fileCount: code.length,
        })),
      );
      for (const { id, files: code } of examples) await actions.createData(`example-${id}.json`, code);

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

      files = createLlmsFiles(pages, siteUrl);
      await actions.createData('agent-example.json', createAgentExample(files));

      const list = (found) => found.map(({ page }) => page).join(', ');
      const lost = components.filter(({ group }) => group === 'More');
      if (lost.length) warn(`These pages are in no component group yet: ${list(lost)}`);
      const silent = components.filter(({ page, hasInstead }) => !hasInstead && !NOTHING_ELSE.includes(page));
      if (silent.length)
        warn(`${silent.length} component pages don't say when to use something else yet: ${list(silent)}`);
    },

    async postBuild() {
      const texts = { ...files, 'robots.txt': createRobotsText(!siteConfig.noIndex && siteUrl), 'fonts/LICENSE.txt': readFontLicense() };
      for (const [name, text] of Object.entries(texts)) {
        fs.mkdirSync(path.dirname(path.join(outDir, name)), { recursive: true });
        fs.writeFileSync(path.join(outDir, name), text);
      }

      const found = findLocalPaths(outDir);
      if (found.length) throw new Error(`These files show a folder of this computer:\n${found.join('\n')}`);
    },
  };
};
