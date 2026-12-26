/* Checks what the site works out by itself. Run: pnpm test */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';

import { COMPONENT_GROUPS, GUIDE_PAGES, NOTHING_ELSE, getGroupLabel, getPageComponents } from './component-groups.js';
import { SOURCE, describePage } from './components.js';
import everydayWords from './everyday-words.js';
import { getPageHeadings, readSections } from './page-text.js';
import { toSiteAddress } from './page-links.js';
import redirects from './redirects.js';
import { createSearchEntries } from './search-index.js';

const DOCS = path.join(import.meta.dirname, '../docs');
const hasPage = (id) => ['.md', '.mdx'].some((type) => existsSync(path.join(DOCS, id + type)));
const pages = readdirSync(path.join(DOCS, 'components'))
  .filter((name) => /^[^._].*\.mdx?$/.test(name))
  .map((name) => name.replace(/\.mdx?$/, ''))
  .filter((page) => !GUIDE_PAGES.includes(page));

test('a page is in one group, and every page in a group is written', () => {
  const listed = COMPONENT_GROUPS.flatMap((group) => group.pages);
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual(
    listed.filter((page) => !hasPage(`components/${page}`)),
    [],
  );
});

test('a new page can name its own group', () => {
  assert.equal(getGroupLabel('button'), 'Buttons');
  assert.equal(getGroupLabel('something-new', 'PAGE LAYOUT'), 'Page layout');
  assert.equal(getGroupLabel('something-new'), 'More');
});

test('every component page finds its code, its status and its story', () => {
  for (const page of pages) {
    const { names, status, story } = describePage(page);
    assert.ok(names?.length, `${page} has no manifest: add it to PAGE_COMPONENTS`);
    assert.ok(status, `${page} has no status`);
    if (page !== 'table-data') assert.ok(story, `${page} has no story`);
  }
});

test('a story with a single capital in its name gets the address of Storybook', () => {
  assert.equal(describePage('avatar').story, 'content-display-avatar--x-small');
  assert.equal(describePage('map-routes').story, 'maps-maproute--on-a-light-map');
});

test('an accessibility test is only named when it is there and runs axe', () => {
  for (const page of pages) {
    const { accessibilityTest } = describePage(page);
    if (!accessibilityTest) continue;
    const file = path.join(SOURCE, '../../..', accessibilityTest);
    assert.match(readFileSync(file, 'utf8'), /\baxe\(/);
  }
});

test('nothing is called Stable before version 1', () => {
  const { version } = JSON.parse(readFileSync(path.join(SOURCE, '../package.json'), 'utf8'));
  if (!version.startsWith('0.')) return;
  assert.ok(pages.every((page) => describePage(page).status !== 'Stable'));
});

test('llms.txt names every component, under its own status', () => {
  const text = readFileSync(path.join(DOCS, '../../../llms.txt'), 'utf8');
  const headings = { stable: '## Components\n', beta: '## Components — beta\n', draft: '## Components — draft\n' };
  const manifests = readdirSync(SOURCE)
    .map((folder) => path.join(SOURCE, folder, `${folder}.manifest.json`))
    .filter((file) => existsSync(file))
    .map((file) => ({ name: path.basename(file, '.manifest.json'), ...JSON.parse(readFileSync(file, 'utf8')) }));
  for (const { name, status } of manifests) {
    const part = text.split(headings[status] ?? '## Components — deprecated\n')[1]?.split('\n## ')[0] ?? '';
    const words = name.replaceAll('-', '').toLowerCase();
    assert.ok(part.toLowerCase().includes(`\n${words} — `) || part.toLowerCase().startsWith(`${words} — `), `${name} is not in llms.txt as ${status}`);
  }
});

test('llms.txt has no hand-typed number of components', () => {
  const text = readFileSync(path.join(DOCS, '../../../llms.txt'), 'utf8');
  assert.doesNotMatch(text, /\d+\+? (react )?components/i);
});

test('everyday words belong to pages that exist', () => {
  assert.deepEqual(
    Object.keys(everydayWords).filter((id) => !hasPage(id)),
    [],
  );
});

test('an old address never belongs to a page that exists', () => {
  assert.deepEqual(
    Object.keys(redirects).filter((from) => hasPage(from.slice(1))),
    [],
  );
});

const PAGE = `
import { Button } from './Button';

export const Example = () => {
  const text = '## Not a heading';

  return <Button onClick={() => {}}>Press me</Button>;
};

An intro.

<Tabs queryString="tab">
<TabItem value="use" label="Use it" default>

## Pick a \`kind\`

Text with a [link](/somewhere).

</TabItem>
<TabItem value="build" label="Build it">

## Shapes

\`\`\`tsx
## Not a heading
\`\`\`

## Shapes

## Own name {#own}

<h2 id="rules">Rules</h2>

</TabItem>
</Tabs>
`;

test('reads the headings of each tab, and skips code', () => {
  const { tabs, headings } = getPageHeadings(PAGE);
  assert.deepEqual(tabs, ['use', 'build']);
  assert.deepEqual(
    headings.map(({ id, tab }) => `${tab} ${id}`),
    ['use pick-a-kind', 'build shapes', 'build shapes-1', 'build own', 'build rules'],
  );
  const [intro, first] = readSections(PAGE);
  assert.equal(intro.text, 'An intro.');
  assert.equal(first.text, 'Text with a link.');
});

test('a heading in "Build it" gets an address that opens that tab', () => {
  const entries = createSearchEntries([
    { title: 'Button', description: 'Press it.', url: '/components/button/', section: 'Components', frontMatter: { keywords: ['CTA'] }, content: PAGE },
  ]);
  assert.equal(entries[0].words, 'CTA');
  assert.deepEqual(
    entries.slice(1).map(({ url }) => url),
    [
      '/components/button/#pick-a-kind',
      '/components/button/?tab=build#shapes',
      '/components/button/?tab=build#shapes-1',
      '/components/button/?tab=build#own',
      '/components/button/?tab=build#rules',
    ],
  );
});

test('a link to a neighbor becomes a full address', () => {
  assert.equal(toSiteAddress('./table', '/components'), '/components/table');
  assert.equal(toSiteAddress('../patterns/maps#labels', '/components'), '/patterns/maps#labels');
  for (const url of ['/components/table', './table.mdx', '#top', 'https://example.com/a']) {
    assert.equal(toSiteAddress(url, '/components'), url);
  }
});

test('getPageComponents guesses the folder from the name of the page', () => {
  assert.deepEqual(getPageComponents('data-table'), ['DataTable']);
});

const allPages = readdirSync(DOCS, { recursive: true })
  .map(String)
  .filter((file) => /(^|\/)[^./][^/]*\.mdx?$/.test(file))
  .map((file) => ({ file, ...matter(readFileSync(path.join(DOCS, file), 'utf8')) }));
const componentPages = allPages.filter(({ file }) => pages.some((page) => file === `components/${page}.mdx`));

/* Names that look like code, but are words people know. */
const NAMES = /\b(iPhone|iPhones|iPad|TalkBack|VoiceOver|GitHub|TypeScript|JavaScript)\b/g;

/** What on a "Use it" tab looks like code: `quoted`, a block, isLoading, FormLabel, or --a-token. */
function findCode(content) {
  const tab = content.match(/<TabItem[^>]*\bvalue="use"[^>]*>([\s\S]*?)<\/TabItem>/)?.[1] ?? '';
  const words = readSections(tab)
    .map(({ title = '', text }) => `${title} ${text}`)
    .join(' ')
    .replace(NAMES, '');
  return [
    ...(tab.match(/^\s*(```|~~~).*|(?<=^[^{]*)`[^`]+`|<(code|pre)\b/gm) ?? []),
    ...(words.match(/\b[a-z]+[A-Z]\w*|\b(?:[A-Z][a-z]+){2,}\b|--[a-z][\w-]+/g) ?? []),
  ];
}

test('finds code in "Use it", and leaves "Build it" alone', () => {
  const page = (text) => `<TabItem value="use">\n\n${text}\n\n</TabItem>\n<TabItem value="build">\n\nSet \`kind\`.\n\n</TabItem>`;
  assert.deepEqual(findCode(page('Pick **Main** on an iPhone.')), []);
  assert.deepEqual(findCode(page('| **Main**<br/><small>`primary`</small> |')), ['`primary`']);
  assert.deepEqual(findCode(page('Set isLoading on a FormLabel.')), ['isLoading', 'FormLabel']);
  assert.equal(findCode(page('```tsx\n<Button />\n```')).length, 2);
});

test('"Use it" has no code: it is for everyone', () => {
  const found = allPages.map(({ file, content }) => [file, findCode(content)]).filter(([, code]) => code.length);
  assert.deepEqual(found, []);
});

test('a component page says in one sentence what it is, starting with its name', () => {
  assert.equal(componentPages.length, pages.length);
  for (const { file, data } of componentPages) {
    const { title, description } = data;
    assert.ok(description.split(/\s+/).length <= 20, `${file}: more than 20 words`);
    assert.match(description, /^[^.!?]+\.$/, `${file}: not one sentence`);
    /* "Charts" may start with "A chart", and "Modal full screen" with "A full-screen modal". */
    const name = title.toLowerCase().split(' ')[0].replace(/s$/, '');
    const start = description.toLowerCase().split(' ').slice(0, 4).join(' ');
    assert.ok(start.includes(name), `${file}: "${description}" doesn't start with its name`);
  }
});

test('a component page says when to use something else, and agrees with its own table', () => {
  for (const { file, data, content } of componentPages) {
    const page = path.basename(file, '.mdx');
    if (NOTHING_ELSE.includes(page)) {
      assert.equal(data.instead, undefined, `${page} is in NOTHING_ELSE, but has a line`);
      continue;
    }
    const links = [...(data.instead ?? '').matchAll(/\]\((\/[^)#?]+)/g)].map(([, url]) => url);
    assert.ok(links.length, `${page} has no \`instead\` with a link`);
    const table = content.match(/^###? When something else fits better\n([\s\S]*?)(?=\n#|<\/TabItem>)/m)?.[1];
    for (const link of links) {
      assert.ok(hasPage(link.slice(1)), `${page} points to ${link}, which isn't there`);
      if (table) assert.ok(table.includes(`(${link})`), `${page}: ${link} is not in its table`);
    }
  }
});
