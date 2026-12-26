/* Checks what the site works out by itself. Run: pnpm test */
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';

import { findLocalPaths } from './check-build.js';
import { ALL_GROUPS, GUIDE_PAGES, NOTHING_ELSE, getGroupLabel, getPageComponents } from './component-groups.js';
import { SOURCE, describePage, readManifests } from './components.js';
import everydayWords from './everyday-words.js';
import { FOLDER as EXAMPLES, createExampleEntries, createExampleText, findPage, readExamples } from './examples.js';
import { createFinder } from '../src/components/createFinder.ts';
import { readExports } from './changes.js';
import { createAgentExample } from './agent-example.js';
import { createHomeData, getContrast } from './home-data.js';
import { createLlmsFiles } from './llms-text.js';
import { getPageHeadings, readSections } from './page-text.js';
import { toSiteAddress } from './page-links.js';
import { getSourcesVersion } from './page-sources.js';
import redirects from './redirects.js';
import { createSearchEntries } from './search-index.js';

const DOCS = path.join(import.meta.dirname, '../docs');
const hasPage = (id) => ['.md', '.mdx'].some((type) => existsSync(path.join(DOCS, id + type)));
const pages = readdirSync(path.join(DOCS, 'components'))
  .filter((name) => /^[^._].*\.mdx?$/.test(name))
  .map((name) => name.replace(/\.mdx?$/, ''))
  .filter((page) => !GUIDE_PAGES.includes(page));

test('a page is in one group, and every page in a group is written', () => {
  const listed = ALL_GROUPS.flatMap((group) => group.pages);
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual(
    listed.filter((page) => !hasPage(`components/${page}`)),
    [],
  );
});

test('a new page can name its own group', () => {
  assert.equal(getGroupLabel('button'), 'Buttons');
  assert.equal(getGroupLabel('checkbox'), 'Form fields');
  assert.equal(getGroupLabel('something-new', 'DATA AND TABLES'), 'Data and tables');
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

test('llms.txt names every component, under the status people see', () => {
  const text = readFileSync(path.join(DOCS, '../../../llms.txt'), 'utf8');
  for (const { manifest: { name }, status } of readManifests()) {
    const part = text.split(`## Components — ${status.toLowerCase()}\n`)[1]?.split('\n## ')[0] ?? '';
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
<TabItem value="usage" label="Usage" default>

## Types of \`kind\`

Text with a [link](/somewhere).

</TabItem>
<TabItem value="code" label="Code">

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
  assert.deepEqual(tabs, ['usage', 'code']);
  assert.deepEqual(
    headings.map(({ id, tab }) => `${tab} ${id}`),
    ['usage types-of-kind', 'code shapes', 'code shapes-1', 'code own', 'code rules'],
  );
  const [intro, first] = readSections(PAGE);
  assert.equal(intro.text, 'An intro.');
  assert.equal(first.text, 'Text with a link.');
});

test('a heading gets an address that opens its tab, and the name of the tab', () => {
  const entries = createSearchEntries([
    { title: 'Button', description: 'Press it.', url: '/components/button/', section: 'Components', frontMatter: { keywords: ['CTA'] }, content: PAGE },
  ]);
  assert.equal(entries[0].words, 'CTA');
  assert.deepEqual(
    entries.slice(1).map(({ url }) => url),
    [
      '/components/button/#types-of-kind',
      '/components/button/?tab=code#shapes',
      '/components/button/?tab=code#shapes-1',
      '/components/button/?tab=code#own',
      '/components/button/?tab=code#rules',
    ],
  );
  assert.deepEqual([...new Set(entries.slice(1).map(({ tab }) => tab))], ['Usage', 'Code']);
});

test('the search puts the page that people ask for first', () => {
  const entries = createSearchEntries(
    allPages.map(({ file, data, content }) => ({ title: data.title, description: data.description, url: file.replace(/\.mdx?$/, ''), frontMatter: data, content })),
  );
  const find = createFinder(entries.filter(({ page }) => !page));
  const expected = {
    button: ['button', 'button sizes', 'secondary button', 'quiet button', 'danger button', 'icon button', 'submit button'],
    'button-group': ['button group'],
    'floating-button': ['floating button'],
    link: ['link button'],
    tag: ['tag sizes'],
    table: ['table sort'],
    modal: ['popup'],
    toast: ['notification'],
    'date-picker': ['date range'],
  };
  for (const [page, queries] of Object.entries(expected)) {
    for (const query of queries) assert.equal(find(query)[0]?.url, `components/${page}`, query);
  }
  /* A part of the words is not enough: a "popup" is a modal, a "popup message" is not. */
  assert.notEqual(find('popup message')[0].url, 'components/modal');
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

/** What on the Usage and Content tabs looks like code: `quoted`, a block, isLoading, FormLabel, or --a-token. */
function findCode(content) {
  const found = [...content.matchAll(/<TabItem[^>]*\bvalue="(?:usage|content)"[^>]*>([\s\S]*?)<\/TabItem>/g)];
  const tab = found.map(([, text]) => text).join('\n');
  const words = readSections(tab)
    .map(({ title = '', text }) => `${title} ${text}`)
    .join(' ')
    .replace(NAMES, '');
  return [
    ...(tab.match(/^\s*(```|~~~).*|(?<=^[^{]*)`[^`]+`|<(code|pre)\b/gm) ?? []),
    ...(words.match(/\b[a-z]+[A-Z]\w*|\b(?:[A-Z][a-z]+){2,}\b|--[a-z][\w-]+/g) ?? []),
  ];
}

test('finds code in Usage and Content, and leaves Code alone', () => {
  const page = (text) => `<TabItem value="usage">\n\n${text}\n\n</TabItem>\n<TabItem value="code">\n\nSet \`kind\`.\n\n</TabItem>`;
  assert.deepEqual(findCode(page('Pick **Primary** on an iPhone.')), []);
  assert.deepEqual(findCode(page('| **Primary**<br/><small>`primary`</small> |')), ['`primary`']);
  assert.deepEqual(findCode(page('Set isLoading on a FormLabel.')), ['isLoading', 'FormLabel']);
  assert.equal(findCode(page('```tsx\n<Button />\n```')).length, 2);
  assert.deepEqual(findCode('<TabItem value="content">\n\nSet `label`.\n\n</TabItem>'), ['`label`']);
});

test('Usage and Content have no code: they are for everyone', () => {
  const found = allPages.map(({ file, content }) => [file, findCode(content)]).filter(([, code]) => code.length);
  assert.deepEqual(found, []);
});

test('a component page says in one sentence what it is, starting with its name', () => {
  assert.equal(componentPages.length, pages.length);
  for (const { file, data } of componentPages) {
    const { title, description } = data;
    assert.ok(description.split(/\s+/).length <= 20, `${file}: more than 20 words`);
    assert.match(description, /^[^.!?]+\.$/, `${file}: not one sentence`);
    /* "Charts" may start with "A chart". */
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
    const table = content.match(/^## When to use something else\n([\s\S]*?)(?=\n#|<\/TabItem>)/m)?.[1];
    for (const link of links) {
      assert.ok(hasPage(link.slice(1)), `${page} points to ${link}, which isn't there`);
      if (table) assert.ok(table.includes(`(${link})`), `${page}: ${link} is not in its table`);
    }
  }
});

/* ─── Code people copy ───────────────────────────────────────────────────────── */

const ROOT = path.join(SOURCE, '../../..');
const tokenExports = JSON.parse(readFileSync(path.join(ROOT, 'packages/tokens/package.json'), 'utf8')).exports;

const componentExports = new Set(readExports(path.join(SOURCE, 'index.ts')));

/** Which imports from our packages in this text aren't there. */
function findMissingImports(text) {
  const found = [...text.matchAll(/import\s+(?:type\s+)?(?:([\w*{][^'";]*?)\s+from\s+)?['"]@superuikit\/([^'"]+)['"]/g)];
  return found.flatMap(([, names = '', from]) => {
    const wanted = names.replace(/[{}]/g, '').split(',').map((name) => name.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean);
    const [name, ...rest] = from.split('/');
    if (name === 'components') return rest.length ? [from] : wanted.filter((item) => !componentExports.has(item));
    if (name === 'tokens') return tokenExports[`./${rest.join('/')}`] ? [] : [from];
    if (name === 'icons' && rest.length === 1) {
      const isThere = existsSync(path.join(ROOT, 'packages/icons/dist/icons', `${rest[0]}.js`)) || rest[0].endsWith('.json');
      return isThere ? wanted.filter((item) => item !== rest[0] && !rest[0].endsWith('.json')) : [from];
    }
    return name === 'icons' ? [] : [from];
  });
}

test('finds an import that is not there', () => {
  assert.deepEqual(findMissingImports("import { Button, type ButtonProps } from '@superuikit/components';\nimport '@superuikit/tokens/css';"), []);
  assert.deepEqual(findMissingImports("import {\n  Button,\n  Nothing,\n} from '@superuikit/components';"), ['Nothing']);
  assert.deepEqual(findMissingImports("import { NoIcon } from '@superuikit/icons/NoIcon';\nimport '@superuikit/tokens/nothing';"), ['icons/NoIcon', 'tokens/nothing']);
});

test('everything our pages import from our packages exists', () => {
  const readmes = ['', 'packages/components/', 'packages/tokens/', 'packages/icons/', 'packages/mcp-server/', 'packages/eslint-plugin/'].map((folder) => `${folder}README.md`);
  const texts = [...allPages.map(({ file, content }) => [file, content]), ...readmes.map((file) => [file, readFileSync(path.join(ROOT, file), 'utf8')])];
  assert.deepEqual(texts.flatMap(([file, text]) => findMissingImports(text).map((name) => `${file}: ${name}`)), []);
});

test('pictures on a page also work when the site is in a folder', () => {
  const found = allPages.flatMap(({ file, content }) => (content.match(/^.*(?<!useBaseUrl\(')\/img\/.*$/gm) ?? []).map((line) => `${file}: ${line}`));
  assert.deepEqual(found, []);
});

/* ─── Files for AI agents and the finished site ──────────────────────────────── */

test('the files for AI agents have the facts of the code', () => {
  const page = { id: 'components/button', url: '/components/button/', title: 'Button', frontMatter: { component_names: ['Button'] } };
  const files = createLlmsFiles([page], 'https://example.com');
  const guide = files['llms.txt'];
  for (const { manifest: { name, props }, status } of readManifests()) {
    assert.ok(guide.includes(`- [${name}](https://example.com/llms/${name}.txt) (${status}): `), `${name} is not in llms.txt`);
    const text = files[`llms/${name}.txt`];
    for (const prop of Object.keys(props)) assert.ok(text.includes(`- ${prop}`), `${name} doesn't say what ${prop} is`);
  }
  assert.match(files['llms/Button.txt'], /- size: 'micro' \| 'mini' .*Default: default\./);
  assert.match(files['llms/Button.txt'], /https:\/\/example\.com\/components\/button\/\?tab=code/);
  assert.match(guide, /\bcolor-text-subtle\b/);
  assert.match(files['llms/tokens.txt'], /^- spacing-component-lg: \d+px$/m);
  assert.ok(guide.length < 50_000, `llms.txt is ${guide.length} characters: too long to read at once`);
  /* The code of an example may say `: undefined` itself. */
  const facts = Object.keys(files).filter((name) => !name.startsWith('llms/examples/'));
  assert.doesNotMatch(facts.map((name) => files[name]).join('\n'), /\[object Object\]|: undefined/);
});

/* ─── Homepage ──────────────────────────────────────────────────────────────── */

test('the homepage shows whole lines of the file that agents get', () => {
  const files = createLlmsFiles([], '');
  const example = createAgentExample(files);
  const lines = files[example.file].split('\n');
  for (const line of [...example.props.map((prop) => prop.line), ...example.do, ...example.doNot]) assert.ok(lines.includes(line), line);
  assert.ok(example.props.find(({ name }) => name === 'kind').values.includes('primary'));
  for (const { values } of example.props) assert.ok(values.length > 1);
});

test('the build stops when the homepage would show a fact that is gone', () => {
  const files = createLlmsFiles([], '');
  assert.throws(() => createAgentExample(files, { component: 'Button', props: ['notAProp'], sentences: 2 }), /notAProp/);
  assert.throws(() => createAgentExample(files, { component: 'NotAComponent', props: [], sentences: 2 }), /NotAComponent/);
});

test('every component file has what the homepage says: options, when to use it, and what to avoid', () => {
  const files = Object.entries(createLlmsFiles([], '')).filter(([name]) => /^llms\/(?!tokens|examples)/.test(name));
  for (const [name, text] of files) for (const heading of ['Props', 'Do', 'Do not']) assert.ok(text.includes(`\n## ${heading}\n- `), `${name} has no "${heading}"`);
});

test('the homepage counts and shows what is really there', () => {
  const pages = [
    { id: 'patterns/forms', title: 'Forms', url: '/patterns/forms/' },
    { id: 'patterns/ai-scrolling', title: 'Chat scrolling', url: '/patterns/ai-scrolling/' },
    { id: 'foundations/color', title: 'Color', url: '/foundations/color/' },
  ];
  const home = createHomeData(pages, [{ accessibilityTest: 'a.test.tsx' }, {}]);
  assert.deepEqual([home.components, home.tested, home.patterns.length], [2, 1, 1]);
  assert.ok(home.icons > 1000);
  const { corner } = home;
  assert.ok(corner.primitives.some(({ name }) => name === corner.start), 'the start is one of the choices');
  for (const name of ['button-radius', 'tag-radius-large', 'alert-radius']) assert.ok(corner.followers.includes(name), `${name} follows ${corner.semantic}`);
  for (const { label, ratio } of home.contrast) assert.ok(ratio >= 4.5, `${label} has a contrast of ${ratio}`);
  assert.throws(() => createHomeData(pages, [], { tokens: {}, icons: [] }), /no such token/);
});

test('counts contrast as WCAG does, and never rounds up', () => {
  assert.equal(getContrast('#000000', '#ffffff'), 21);
  assert.equal(getContrast('#ffffff', '#ffffff'), 1);
  assert.equal(getContrast('#777777', '#ffffff'), 4.4);
});

test('the homepage is about Super UI: only the configurator has a made-up business', () => {
  const folder = path.join(ROOT, 'apps/docs/src/components/home');
  const files = readdirSync(folder).filter((name) => /^[^.].*\.tsx$/.test(name));
  const withStory = files.filter((name) => /blinkstead|cabin|examples\/travel/i.test(readFileSync(path.join(folder, name), 'utf8')));
  assert.deepEqual(withStory.sort(), ['ExampleScreen.tsx']);
});

test('the homepage promises nothing that is not true', () => {
  const folder = path.join(ROOT, 'apps/docs/src/components/home');
  const text = readdirSync(folder).filter((name) => /^[^.].*\.tsx$/.test(name)).map((name) => readFileSync(path.join(folder, name), 'utf8')).join('\n');
  assert.doesNotMatch(text, /hallucinat|every time|error-free|always right|never wrong|npm install|pnpm add|MCP/i);
  assert.match(text, /can’t install it yet/);
  assert.match(text, /can still make mistakes/);
});

test('finds the folder of the person who made the build', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'check-build-'));
  try {
    writeFileSync(path.join(folder, 'good.js'), 'const file = "@site/docs/a.mdx"');
    assert.deepEqual(findLocalPaths(folder, ['/home/ada/work place']), []);
    writeFileSync(path.join(folder, 'bad.js'), 'const file = "/home/ada/work%20place/a.mdx"');
    assert.deepEqual(findLocalPaths(folder, ['/home/ada/work place']), ['bad.js: /home/ada/work%20place']);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

/* ─── Examples ───────────────────────────────────────────────────────────────── */

const examples = readExamples();
const tokenNames = new Set(Object.keys(JSON.parse(readFileSync(path.join(ROOT, 'packages/tokens/build/json/tokens.json'), 'utf8'))));
const exampleFiles = readdirSync(EXAMPLES, { recursive: true }).filter((name) => /\.(tsx?|css|json)$/.test(name) && !path.basename(name).startsWith('.'));

test('an example has all its code, and nothing is left over', () => {
  assert.deepEqual(examples.map(({ id }) => id), ['website', 'mobile-app', 'dashboard']);
  const shown = new Set(examples.flatMap(({ files }) => files.map(({ name }) => name)));
  assert.deepEqual(exampleFiles.filter((name) => !shown.has(name)), ['examples.json']);
  for (const { id, files } of examples) {
    const names = new Set(files.map(({ name }) => name));
    for (const { name, code } of files) {
      assert.doesNotMatch(code, /packages\/components/, `${id}: ${name}`);
      for (const [, target] of code.matchAll(/^import (?:[^'"]*? from )?'(\.[^']+)';$/gm)) {
        const file = path.posix.join(path.posix.dirname(name), target);
        assert.ok(['', '.ts', '.tsx'].some((type) => names.has(file + type)), `${name} needs ${target}`);
      }
      assert.deepEqual(findMissingImports(code), [], name);
    }
  }
});

test('the accent and density of an example are known before it runs', () => {
  assert.deepEqual(Object.fromEntries(examples.map(({ id, look }) => [id, look])), {
    website: { accent: 'teal', density: undefined },
    'mobile-app': { accent: 'teal', density: undefined },
    dashboard: { accent: 'teal', density: 'compact' },
  });
  for (const { id } of examples)
    assert.match(readFileSync(path.join(DOCS, `../src/pages/examples/${id}/app.tsx`), 'utf8'), /<\w+ \/>\s+<ExampleHead id="[\w-]+" isApp \/>/);
});

test('every component in an example leads to a page or a file', () => {
  const ids = allPages.map(({ file }) => file.replace(/\.mdx?$/, '')).map((id) => ({ id, url: `/${id}/` }));
  const found = new Set(examples.flatMap(({ folders }) => folders));
  const withoutPage = [...found].map((folder) => findPage(folder, ids)).filter(({ url }) => !url);
  assert.deepEqual(withoutPage.map(({ name }) => name).sort(), ['AppShell', 'AspectRatioBox', 'SkipNav']);
  const files = createLlmsFiles([], 'https://example.com');
  for (const { file } of withoutPage) assert.ok(files[file.slice(1)], file);
});

test('an example has no fixed style values and asks nothing of a server', () => {
  for (const name of exampleFiles.filter((file) => !file.endsWith('.json'))) {
    const text = readFileSync(path.join(EXAMPLES, name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(text, /\bstyle=|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|document\.cookie|https?:\/\//, name);
    if (!name.endsWith('.css')) continue;
    assert.doesNotMatch(text.replace(/^@media.*$/gm, ''), /#[\da-f]{3,8}\b|\b(rgb|hsl)a?\(|\d(px|rem|em)\b/i, name);
    for (const [, token] of text.matchAll(/var\(--([\w-]+)/g)) assert.ok(tokenNames.has(token) || text.includes(`--${token}:`), `${name}: --${token}`);
  }
});

test('the name of the travel business is in one place', () => {
  const { name } = JSON.parse(readFileSync(path.join(EXAMPLES, 'travel/business.json'), 'utf8'));
  const folders = ['src', 'site', 'docs'].map((folder) => path.join(DOCS, '..', folder));
  const found = folders.flatMap((folder) =>
    readdirSync(folder, { recursive: true })
      .map((file) => path.join(folder, file))
      .filter((file) => /\.(tsx?|m?js|json|css|mdx?)$/.test(file) && readFileSync(file, 'utf8').includes(name)),
  );
  assert.deepEqual(found.map((file) => path.basename(file)), ['business.json']);
});

test('AI agents and the search find the examples', () => {
  const files = createLlmsFiles([], 'https://example.com');
  for (const example of examples) {
    const file = `llms/examples/${example.id}.txt`;
    assert.ok(files['llms.txt'].includes(`https://example.com/${file}`), file);
    assert.equal(files[file], createExampleText(example, 'https://example.com'));
    for (const { code } of example.files) assert.ok(files[file].includes(code.trimEnd()));
  }
  assert.deepEqual(createExampleEntries().map(({ url }) => url), examples.map(({ url }) => url));
});

test('pages are made again when a size they show has changed', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'sources-'));
  const file = path.join(folder, 'Tooltip.css');
  const source = [path.relative(path.join(SOURCE, '../../..'), folder)];
  try {
    writeFileSync(file, 'a { padding: 4px }');
    const before = getSourcesVersion(source);
    assert.equal(getSourcesVersion(source), before);
    writeFileSync(file, 'a { padding: 8px }');
    assert.notEqual(getSourcesVersion(source), before);
  } finally {
    rmSync(folder, { recursive: true });
  }
  assert.match(getSourcesVersion(), /^[0-9a-f]{16}$/);
});
