import { copyBadges } from './site/badges.js';
import { addSiteData } from './site/front-matter.js';
import { anatomy } from './site/anatomy.js';
import { measurements } from './site/measurements.js';
import { pairs } from './site/pairs.js';
import { codeColors } from './site/code-colors.js';
import superUiSite from './site/plugin.js';
import { pageLinks } from './site/page-links.js';
import { pagePieces } from './site/page-pieces.js';
import { docsSettings, isWholeSite, onBrokenLinks } from './site/some-pages.js';
import { tables } from './site/tables.js';

/* The usual minifier moves rules in and out of @media, so a pressed button could look hovered. This one keeps
   their order. scripts/check-minified-css.mjs checks the component styles with it. */
process.env.USE_SIMPLE_CSS_MINIFIER = 'true';

/* DOCS_URL wins. On Vercel, use the project's production domain, also in previews. Without either, the
   build is one to try things out: it names no website, and asks search engines to stay away. A test that does
   have an address asks the same with DOCS_NO_INDEX=true. */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const address = process.env.DOCS_URL || (productionHost && `https://${productionHost}`);
const baseUrl = process.env.DOCS_BASE_URL || '/';
const github = 'https://github.com/scribbbler/arch-ui';

/* Without BADGES_FOLDER, pages show a gray shape in place of a badge illustration. */
const hasBadges = copyBadges();

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Super UI',
  tagline: 'Buttons, forms, menus and the other parts an app needs',
  url: address || 'http://localhost:3000',
  noIndex: !address || process.env.DOCS_NO_INDEX === 'true',
  baseUrl,
  // Storybook needs its trailing slash, and GitHub Pages adds one anyway.
  trailingSlash: true,
  favicon: 'img/favicon.svg',
  staticDirectories: hasBadges ? ['static', '.badges'] : ['static'],
  onBrokenLinks,
  onBrokenAnchors: onBrokenLinks,

  markdown: {
    hooks: { onBrokenMarkdownLinks: onBrokenLinks, onBrokenMarkdownImages: 'throw' },
    parseFrontMatter: async (params) => addSiteData(params.filePath, await params.defaultParseFrontMatter(params)),
  },

  customFields: {
    github,
    hasAddress: Boolean(address),
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          ...docsSettings,
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          breadcrumbs: false,
          beforeDefaultRemarkPlugins: [pagePieces, anatomy, measurements, pairs, pageLinks],
          rehypePlugins: [tables],
        },
        blog: false,
        ...(isWholeSite ? {} : { pages: false }),
        theme: {
          customCss: ['./src/css/inter.css', './src/css/custom.css'],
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
      image: 'img/sharing.png',
      metadata: [
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Super UI, next to buttons, a message and a few choices made with it.' },
      ],
      prism: { theme: codeColors },
      navbar: {
        title: 'Super UI',
        items: [
          { type: 'docSidebar', sidebarId: 'getStarted', position: 'left', label: 'Get started' },
          { type: 'docSidebar', sidebarId: 'foundations', position: 'left', label: 'Foundations' },
          { type: 'docSidebar', sidebarId: 'components', position: 'left', label: 'Components' },
          { type: 'docSidebar', sidebarId: 'patterns', position: 'left', label: 'Patterns' },
          { to: '/examples/', position: 'left', label: 'Examples' },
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
