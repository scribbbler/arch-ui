import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { addSiteData } from './site/front-matter.js';
import { codeColors } from './site/code-colors.js';
import superUiSite from './site/plugin.js';
import { pageLinks } from './site/page-links.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* The usual minifier moves rules in and out of @media, so a pressed button could look hovered. This one keeps
   their order. scripts/check-minified-css.mjs checks the component styles with it. */
process.env.USE_SIMPLE_CSS_MINIFIER = 'true';

// DOCS_URL wins. On Vercel, use the project's production domain, also in previews.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = process.env.DOCS_URL || (productionHost ? `https://${productionHost}` : 'https://arch-ui.dev');
const baseUrl = process.env.DOCS_BASE_URL || '/';
const github = 'https://github.com/scribbbler/arch-ui';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Super UI',
  tagline: 'Buttons, forms, menus and the other parts an app needs',
  url,
  baseUrl,
  // Storybook needs its trailing slash, and GitHub Pages adds one anyway.
  trailingSlash: true,
  favicon: 'img/favicon.svg',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  markdown: {
    hooks: { onBrokenMarkdownLinks: 'throw', onBrokenMarkdownImages: 'throw' },
    parseFrontMatter: async (params) => addSiteData(params.filePath, await params.defaultParseFrontMatter(params)),
  },

  customFields: {
    siteDir: HERE,
    github,
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          breadcrumbs: false,
          beforeDefaultRemarkPlugins: [[pageLinks, { docsDir: path.join(HERE, 'docs') }]],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [superUiSite],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      docs: {
        sidebar: { autoCollapseCategories: true },
      },
      prism: { theme: codeColors },
      navbar: {
        title: 'Super UI',
        items: [
          { type: 'docSidebar', sidebarId: 'getStarted', position: 'left', label: 'Get started' },
          { type: 'docSidebar', sidebarId: 'foundations', position: 'left', label: 'Foundations' },
          { type: 'docSidebar', sidebarId: 'components', position: 'left', label: 'Components' },
          { type: 'docSidebar', sidebarId: 'patterns', position: 'left', label: 'Patterns' },
          { type: 'search', position: 'right' },
          // Published next to the docs, but not a Docusaurus route.
          { href: `pathname://${baseUrl}storybook/`, label: 'Storybook', position: 'right' },
          { href: github, label: 'GitHub', position: 'right' },
        ],
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
    }),
};

export default config;
