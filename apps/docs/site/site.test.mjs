/* Checks what the site works out by itself. Run: pnpm test */
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';

import { findLocalPaths } from './check-build.js';
import { findBritishWords, findCode, findDescriptionProblems, findInsteadProblems, findMissingImports } from './check-text.js';
import { ALL_GROUPS, GUIDE_PAGES, WITHOUT_INSTEAD, getGroupLabel, getPageComponents, getPageKind } from './component-groups.js';
import { SOURCE, describePage, readManifests } from './components.js';
import everydayWords from './everyday-words.js';
import { FOLDER as EXAMPLES, createExampleEntries, createExampleText, findPage, readExamples } from './examples.js';
import { createFinder } from '../src/components/createFinder.ts';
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

test('finds code in Usage and Content, and leaves Code alone', () => {
  const page = (text) => `<TabItem value="usage">\n\n${text}\n\n</TabItem>\n<TabItem value="code">\n\nSet \`kind\`.\n\n</TabItem>`;
  assert.deepEqual(findCode(page('Pick **Primary** on an iPhone.')), []);
  assert.deepEqual(findCode(page('| **Primary**<br/><small>`primary`</small> |')), ['`primary`']);
  assert.deepEqual(findCode(page('Set isLoading on a FormLabel.')), ['isLoading', 'FormLabel']);
  assert.equal(findCode(page('```tsx\n<Button />\n```')).length, 2);
  assert.deepEqual(findCode('<PageHeader />\n\nSet `label`.\n\n## Code\n\nSet `kind`.', true), ['`label`']);
  assert.deepEqual(findCode('<TabItem value="content">\n\nSet `label`.\n\n</TabItem>'), ['`label`']);
});

test('Usage and Content have no code: they are for everyone', () => {
  const isArticle = ({ file }) => getPageKind(file.replace(/\.mdx?$/, '')) === 'article';
  const found = allPages.map((page) => [page.file, findCode(page.content, isArticle(page))]).filter(([, code]) => code.length);
  assert.deepEqual(found, []);
});

test('finds British words, except in code and in what people search for', () => {
  const find = (text) => findBritishWords(text).map(({ found }) => found);
  assert.deepEqual(find('Tick the grey box in the centre. Its colours? See the full stop.'), ['colours', 'grey', 'centre', 'Tick', 'full stop']);
  assert.deepEqual(find('Buy a ticket. Check the `tick`, with mark: \'tick\'.'), []);
  assert.deepEqual(find('keywords: [tick box, colour]\n\n**Common alternative names**\n\nTick box\n'), []);
});

test('pages, examples and changes have American spelling', () => {
  const list = (folder, pattern) =>
    readdirSync(folder, { recursive: true }).map(String).filter((file) => !/(^|\/)\./.test(file) && pattern.test(file)).map((file) => path.join(folder, file));
  const source = path.join(DOCS, '../src');
  const files = [
    ...list(DOCS, /\.mdx?$/),
    ...['pairs', 'samples', 'anatomy', 'measurements'].flatMap((folder) => list(path.join(source, folder), /\.tsx$/)),
    ...list(path.join(DOCS, '../../../.changeset'), /\.md$/),
  ];
  const found = files.flatMap((file) => findBritishWords(readFileSync(file, 'utf8')).map((word) => `${path.basename(file)}: ${word.found}`));
  assert.deepEqual(found, []);
});

test('a component page says in one sentence what it is, starting with its name', () => {
  assert.equal(componentPages.length, pages.length);
  for (const { file, data } of componentPages) {
    assert.deepEqual(findDescriptionProblems(data), [], file);
  }
});

test('a component page has a table for something else, and other pages have a line under the title', () => {
  const found = allPages.flatMap(({ file, data, content }) => {
    const id = file.replace(/\.mdx?$/, '');
    const kind = getPageKind(id);
    if (!kind) return [];
    const problems = findInsteadProblems(data, content, kind === 'component');
    if (WITHOUT_INSTEAD.includes(id)) return problems.length ? [] : [`${file} is in WITHOUT_INSTEAD, but has a line`];
    return problems.map((problem) => `${file}: ${problem}`);
  });
  assert.deepEqual(found, []);
});

test('finds a line under the title that belongs in the table', () => {
  const table = '### When to use something else\n\n| Need | Use |\n|---|---|\n| Go on | [Link](/components/link) |\n</TabItem>';
  const line = 'Going on? Use a [link](/components/link).';
  assert.deepEqual(findInsteadProblems({}, table, true), []);
  assert.match(findInsteadProblems({ instead: line }, table, true).join(), /goes in the table/);
  assert.match(findInsteadProblems({}, '### When to use something else\n\nNothing.\n</TabItem>', true).join(), /no link/);
  assert.deepEqual(findInsteadProblems({ instead: line }, '', false), []);
  assert.match(findInsteadProblems({}, '', false).join(), /no "instead"/);
});

/* ─── Code people copy ───────────────────────────────────────────────────────── */

const ROOT = path.join(SOURCE, '../../..');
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
  assert.match(files['llms/Button.txt'], /- size: 'xxsmall' \| 'xsmall' .*Default: medium\./);
  assert.match(files['llms/Button.txt'], /https:\/\/example\.com\/components\/button\/\?tab=code/);
  assert.match(guide, /\bcolor-text-subtle\b/);
  assert.match(files['llms/tokens.txt'], /^- spacing-component-large: \d+px$/m);
  assert.ok(guide.length < 50_000, `llms.txt is ${guide.length} characters: too long to read at once`);
  /* The code of an example may say `: undefined` itself. */
  const facts = Object.keys(files).filter((name) => !name.startsWith('llms/examples/'));
  assert.doesNotMatch(facts.map((name) => files[name]).join('\n'), /\[object Object\]|: undefined/);
});

/* ─── Homepage ──────────────────────────────────────────────────────────────── */

const readHome = (name) => readFileSync(path.join(ROOT, 'apps/docs/src/components/home', name), 'utf8');

test('the homepage shows rules that are in the files agents get', () => {
  const files = createLlmsFiles([], '');
  const rules = [...readHome('Agents.tsx').matchAll(/name: '(\w+)', rule: '([^']+)'/g)];
  assert.equal(rules.length, 3);
  for (const [, name, rule] of rules) assert.ok(files[`llms/${name}.txt`].includes(`\n- ${rule}`), `${name}: ${rule}`);
});

test('every component file has what the homepage says: options, when to use it, and what to avoid', () => {
  const files = Object.entries(createLlmsFiles([], '')).filter(([name]) => /^llms\/(?!tokens|examples)/.test(name));
  for (const [name, text] of files) for (const heading of ['Props', 'Do', 'Do not']) assert.ok(text.includes(`\n## ${heading}\n- `), `${name} has no "${heading}"`);
});

test('the homepage counts what is really there', () => {
  const home = createHomeData([{}, {}]);
  assert.equal(home.components, 2);
  assert.ok(home.icons > 1000);
});

test('the homepage names real tokens', () => {
  const tokens = JSON.parse(readFileSync(path.join(ROOT, 'packages/tokens/build/json/tokens.json'), 'utf8'));
  const names = [...readHome('pictures.tsx').matchAll(/home__mark--\w+">\s*([\w-]+)\s*</g)].map(([, name]) => name);
  assert.equal(names.length, 3);
  for (const name of names) assert.ok(tokens[name], name);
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
  assert.match(text, /isn’t on npm yet/);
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

test('the website compiles a spread of something that is not an array', () => {
  const docs = path.join(DOCS, '..');
  const babel = createRequire(realpathSync(path.join(docs, 'node_modules/@docusaurus/core/package.json')))('@babel/core');
  /* The same choice as Docusaurus makes: our file when there is one, and else its own preset. */
  const own = path.join(docs, 'babel.config.js');
  const options = existsSync(own) ? { configFile: own } : { configFile: false, presets: [createRequire(own).resolve('@docusaurus/core/lib/babel/preset')] };
  const compile = (file) => babel.transformSync('exports.list = [...names];', { filename: path.join(docs, file), babelrc: false, caller: { name: 'client' }, ...options }).code;
  for (const file of ['src/example.ts', '../../packages/components/src/Accordion/Accordion.tsx']) assert.match(compile(file), /toConsumableArray\(names\)/, file);
  /* An import in an old CommonJS package breaks every page. */
  assert.doesNotMatch(compile('node_modules/old/index.js'), /\bimport\b/);
});
