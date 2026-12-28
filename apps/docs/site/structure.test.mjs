/* Checks that every page has the same tabs, headings and names. Run: pnpm test */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';

import sidebars from '../sidebars.js';
import { WITHOUT_DRAWING } from './anatomy.js';
import { getChanges, getTokenChanges, pickLines, pickTokenLines, readChangelog } from './changes.js';
import { findStructureProblems } from './check-structure.js';
import { findThemeColors } from './check-text.js';
import { findLostHeadings } from './compare-page.js';
import { ALL_GROUPS, getPageComponents, getPageKind, getParentLabel } from './component-groups.js';
import { listTokens, lookUp } from './css-values.js';
import { OLD_HEADINGS, readOldHeadings } from './front-matter.js';
import oldHeadings from './old-headings.js';
import { getHeadingId, getPart, getTab } from './page-tabs.js';
import { getPageHeadings } from './page-text.js';
import { readPairs } from './pairs.js';

const DOCS = path.join(import.meta.dirname, '../docs');
const pages = readdirSync(DOCS, { recursive: true })
  .map(String)
  .filter((file) => /(^|\/)[^./][^/]*\.mdx?$/.test(file))
  .map((file) => {
    const id = file.replace(/\.mdx?$/, '');
    const kind = getPageKind(id);
    return { file, page: id.split('/').at(-1), kind, isComponent: kind === 'component', ...matter(readFileSync(path.join(DOCS, file), 'utf8')) };
  });
const findAll = (isComponent) =>
  pages
    .filter((page) => page.isComponent === isComponent)
    .flatMap(({ file, page, kind, content }) => findStructureProblems(content, { kind, filled: readPairs(page).map(({ under }) => under) }).map((problem) => `${file}: ${problem}`));

/** A component page with one heading of each kind. */
const PAGE = `
<TabItem value="usage" label="Usage" default>

**Common alternative names**

Chip, label

## Anatomy

### Shape

## Usage

### Types

#### Danger types

### When to use something else

## Behavior

### States

### Undo

## Related components

</TabItem>
<TabItem value="specs" label="Specs">

## Metrics

</TabItem>
<TabItem value="content" label="Content">

## Labels

</TabItem>
<TabItem value="code" label="Code">

## Props

## Basic usage

### Rules

</TabItem>
<TabItem value="changelog" label="Status & changelog">

## Status

</TabItem>`;
/** The same page with a text under each heading, and with other tabs. */
const createPage = (change = (tabs) => tabs) => change(PAGE.replace(/^#.*$/gm, (heading) => `${heading}\n\nText.`).match(/<TabItem[\s\S]*?<\/TabItem>/g)).join('\n');
const check = (content) => findStructureProblems(content, { kind: 'component' });

test('finds a tab that is missing, empty, in another place or has another name', () => {
  assert.deepEqual(check(createPage()), []);
  assert.match(check(createPage((tabs) => tabs.slice(0, 4))).join(), /usage, specs, content, code"/);
  assert.match(check(createPage(([a, b, ...rest]) => [a, ...rest, b])).join(), /the tabs are/);
  assert.match(check(createPage().replace('label="Code"', 'label="Build it"')).join(), /"Build it", not "Code"/);
  assert.match(check(createPage().replace(/(value="specs"[^>]*>)[\s\S]*?(<\/TabItem>)/, '$1\n$2')).join(), /specs is empty/);
  assert.match(check(createPage().replace(' default', '')).join(), /not the default/);
});

test('finds a heading or a name from before', () => {
  for (const title of ['Pick a kind', 'Pick it when', 'Make it helpful', 'Watch out for', 'Make it work for everyone', 'Choose the words', 'Copy this', 'Names in code', 'When something else fits better']) {
    assert.match(check(createPage().replace('## Metrics', `## ${title}`)).join(), /is retired/, title);
  }
  assert.match(check(createPage().replace('## Metrics', '<h2 id="copy-this">Copy this</h2>')).join(), /is retired/);
  assert.match(check(createPage().replace('Text.', '| **Quiet** | Text |')).join(), /\*\*Quiet\*\* is retired/);
  assert.deepEqual(check(createPage().replace('Text.', '```md\n## Copy this\n```')), []);
});

const checkWith = (from = '', to = '', text = 'Text.') => {
  assert.ok(PAGE.includes(from));
  const page = PAGE.replace(from, to).replace(/^#.*$/gm, (heading) => `${heading}\n\n${text}`);
  return findStructureProblems(page, { kind: 'component' }).join();
};

test('finds a section that is empty', () => {
  const problems = checkWith('', '', '{/* Later. */}').split(',');
  assert.ok(problems.includes('the section "Undo" is empty') && problems.includes('the section "Metrics" is empty'));
  for (const title of ['Usage', 'Behavior', 'Basic usage', 'Anatomy']) assert.ok(!problems.includes(`the section "${title}" is empty`), title);
});

test('a heading that has only do and don\'t pairs under it is not empty', () => {
  const page = createPage().replace('## Related components', '## Best practices\n\nText.\n\n### Placement\n\n## Related components');
  const readEmpty = (text, filled) => findStructureProblems(text, { kind: 'component', filled }).filter((problem) => problem.includes('is empty'));
  assert.deepEqual(readEmpty(page, []), ['the section "Placement" is empty']);
  assert.deepEqual(readEmpty(page, ['Placement']), []);
  assert.deepEqual(readEmpty(page.replace('## Best practices\n\nText.\n\n### Placement', '## Best practices {#rules}'), ['Best practices']), []);
});

test('finds a section that is unknown, in another place, or there twice', () => {
  assert.equal(checkWith(), '');
  assert.match(checkWith('## Props', '## Quick start'), /"Quick start" doesn't belong in the tab code/);
  assert.match(checkWith('### Shape', '### Corners'), /"Corners" doesn't belong in "Anatomy"/);
  assert.match(checkWith('## Props\n\n## Basic usage', '## Basic usage\n\n## Props'), /"Props" is too late in the tab code/);
  assert.match(checkWith('### States\n\n### Undo', '### Undo\n\n### States'), /"States" is too late in "Behavior"/);
  assert.match(checkWith('## Labels', '## Anatomy'), /"Anatomy" is there twice/);
  assert.match(checkWith('## Labels', '## Labels\n\n### Shape'), /"Shape" belongs in the tab usage, in "Anatomy", as an H3/);
  assert.match(checkWith('## Metrics', '## Metrics\n\n### Loading'), /"Loading" belongs in the tab usage, in "Behavior", as an H3/);
  assert.match(checkWith('## Labels', '## Screen readers'), /"Screen readers" belongs in the tab specs, as an H2/);
  assert.match(checkWith('## Anatomy\n\n### Shape\n\n## Usage', '## Usage\n\n## Anatomy'), /"Anatomy" is not the first section/);
  assert.match(checkWith('### Types\n\n', ''), /"Danger types" skips a level/);
  assert.match(checkWith('**Common alternative names**', ''), /no line "Common alternative names"/);
});

test('finds tables that start in another way than on other pages', () => {
  const others = '### When to use something else';
  assert.match(checkWith(others, others, '| Situation | Use |\n|---|---|\n| Two | One |'), /doesn't start with "Need"/);
  assert.doesNotMatch(checkWith(others, others, '| Need | Use |\n|---|---|\n| Two | One |'), /doesn't start with "Need"/);
  const keys = '### Rules\n\n## Keyboard interaction';
  assert.match(checkWith('### Rules', keys), /"Keyboard interaction" has no keys/);
  assert.equal(checkWith('### Rules', keys, '| Key | Action |\n|---|---|\n| `Tab` | Goes on. |').includes('has no keys'), false);
  assert.equal(checkWith('### Rules', keys, 'See [Modal](/components/modal?tab=code#keyboard-interaction).').includes('has no keys'), false);
  const showKeys = (header, key) => checkWith('### Rules', keys, `| ${header} |\n|---|---|\n| ${key} | Goes on |`);
  assert.match(showKeys('Key | Result', '`Tab`'), /has the column "Result", not "Action"/);
  assert.match(showKeys('Key | Action', '`Arrow up`'), /the key "Arrow up" has another name/);
  assert.doesNotMatch(showKeys('Key | Action', '`Up arrow`, `Down arrow`'), /table of keys|the key "/);
  const spoken = (what) => checkWith('### Rules', '### Rules\n\n## Screen readers', `| What | Announced |\n|---|---|\n| ${what} | A button |`);
  assert.match(spoken('Role'), /"Screen readers" isn't bold: Role/);
  assert.doesNotMatch(spoken('**Role**'), /isn't bold/);
  const colors = (first, label = 'Item') => `## Metrics\n\n## Type and color\n\n### Colors by state\n\n<SpecTable\n  label="${label}"\n  rows={{\n    ${first}: '.a',\n  }}\n/>`;
  assert.match(checkWith('## Metrics', colors("'At rest'")), /"At rest", not "Enabled"/);
  assert.doesNotMatch(checkWith('## Metrics', colors('Enabled')), /not "Enabled"/);
  assert.doesNotMatch(checkWith('## Metrics', colors('Default', 'Type')), /not "Enabled"/);
});

test('get started, foundations, patterns and the guides use the standard names', () => {
  assert.deepEqual(findAll(false), []);
});

test('every component page has the five tabs in order, and the standard names', () => {
  assert.deepEqual(findAll(true), []);
});

test('every component page has Anatomy in the tab Usage unless there is a reason', () => {
  const components = pages.filter(({ isComponent }) => isComponent);
  const without = components.filter(({ content }) => !getPageHeadings(content).headings.some(({ value, tab }) => value === 'Anatomy' && tab === 'usage'));
  assert.deepEqual(without.filter(({ page }) => !WITHOUT_DRAWING[page]).map(({ page }) => page), [], 'add the section, or a reason in site/anatomy.js');
});

test('links from before open the right tab and heading', () => {
  assert.deepEqual(['use', 'build', 'specs'].map(getTab), ['usage', 'code', 'specs']);
  const has = (...ids) => (id) => ids.includes(id);
  assert.equal(getHeadingId('copy-this', 'build', has('quick-start')), 'quick-start');
  assert.equal(getHeadingId('pick-a-button', undefined, has('types')), 'types');
  assert.equal(getHeadingId('accessibility', 'build', has('accessibility', 'contrast')), 'contrast');
  assert.equal(getHeadingId('accessibility', undefined, has('accessibility', 'contrast')), 'accessibility');
  assert.equal(getHeadingId('names', 'build', has('variants')), 'variants');
  assert.equal(getHeadingId('nothing', undefined, has('types')), 'nothing');
});

test('an old name that another tab has now still leads to its new place', () => {
  const find = (id, tab) => getHeadingId(id, tab, (name, only) => !only || only === 'content', { 'usage/photos': 'on-a-photo' });
  assert.equal(find('photos'), 'on-a-photo');
  assert.equal(find('photos', 'content'), 'photos');
  assert.equal(find('icons'), 'iconography');
  assert.equal(find('examples', 'code'), 'variants');
  assert.equal(find('examples'), 'examples');
});

test('a page can have a heading in the same tab that is an old name on other pages', () => {
  assert.equal(getHeadingId('icons', 'usage', () => true), 'icons');
  assert.equal(getHeadingId('icons', undefined, () => true), 'icons');
  assert.equal(getHeadingId('icons', 'usage', () => true, { 'usage/icons': 'iconography' }), 'iconography', 'what the page says itself wins');
});

test('an old name can lead to another old one', () => {
  const find = (id) => getHeadingId(id, undefined, (name) => name === 'iconography', { 'add-an-icon': 'pictures', pictures: 'icons', icons: 'pictures' });
  assert.equal(find('add-an-icon'), 'iconography');
  assert.equal(find('nothing'), 'nothing');
});

test('the states have no color that changes in the dark theme', () => {
  const page = (text) => `<TabItem value="usage">\n\n### States\n\n${text}\n\n### Width\n\nWhite.\n\n</TabItem>`;
  assert.deepEqual(findThemeColors(page('A plain field. A hint is gray.')), []);
  assert.deepEqual(findThemeColors(page('A white field with Black text, and darker words.')), ['white', 'Black', 'darker']);
  const found = pages.filter(({ isComponent }) => isComponent).flatMap(({ page: name, content }) => findThemeColors(content).map((word) => `${name}: ${word}`));
  assert.deepEqual(found, []);
});

test('every old heading leads to one that some page has', () => {
  const ids = new Set(pages.flatMap(({ content }) => getPageHeadings(content).headings.map(({ id }) => id)));
  const forComponents = ['quick-start', 'behavior', 'best-practices', 'content-guidelines', 'props', 'changelog', 'known-limits', 'when-to-use', 'when-to-use-something-else', 'accessibility'];
  /* An old name can lead to another one, which its page then leads to its new place. */
  const onPages = new Set(pages.flatMap(({ page }) => Object.keys(readOldHeadings(page)).map((from) => from.split('/').at(-1))));
  const lost = Object.values(oldHeadings).flat().filter((id) => !ids.has(id) && !onPages.has(id) && !forComponents.includes(id));
  assert.deepEqual(lost, []);
});

test('every old heading of a page leads to its new place there', () => {
  const files = readdirSync(OLD_HEADINGS).filter((name) => /^[^.].*\.json$/.test(name));
  const lost = files.map((name) => name.replace('.json', '')).flatMap((page) => findLostHeadings(page).map((pair) => `${page}: ${pair.join('>')}`));
  assert.deepEqual(lost, []);
});

test('the menu has every group once, with Form fields inside Input and selection', () => {
  assert.equal(new Set(ALL_GROUPS.map(({ label }) => label)).size, ALL_GROUPS.length);
  assert.equal(getParentLabel('Form fields'), 'Input and selection');
  assert.equal(getParentLabel('Buttons'), undefined);
  const inputs = sidebars.components.find(({ label }) => label === 'Input and selection');
  assert.equal(inputs.items.at(-1).label, 'Form fields');
  assert.ok(inputs.items.at(-1).items.includes('components/checkbox'));
});

test('reads sizes and tokens from the CSS of a component', () => {
  assert.deepEqual(lookUp(['Button'], '.superui-button.superui-button--xsmall', 'min-block-size').tokens, ['button-height-xsmall']);
  assert.match(lookUp(['Button'], '.superui-button.superui-button--xsmall', 'min-block-size').text, /^\d+px$/);
  assert.equal(lookUp(['Button'], '.superui-button', 'columns'), undefined);
  assert.throws(() => lookUp(['Button'], '.superui-nothing', 'height'), /no class \.superui-nothing/);
  const hint = '.superui-select:has(option[value=""]:checked)';
  assert.deepEqual(lookUp(['Select'], hint, 'color').tokens, ['color-field-placeholder']);
  assert.deepEqual(lookUp(['Select'], '.superui-select', 'color').tokens, ['color-field-text']);
  assert.ok(listTokens(['Button']).some(({ name }) => name === 'button-radius'));
});

test('a change belongs to the components it names', () => {
  assert.deepEqual(pickLines('`Button` can be square.', ['Button']).map(({ text }) => text), ['`Button` can be square.']);
  assert.deepEqual(pickLines('- `Button` is new.\n- `Card` is new.', ['Card']).map(({ text }) => text), ['`Card` is new.']);
  assert.deepEqual(pickLines('`ButtonGroup` is new.', ['Button']), []);
  assert.deepEqual(readChangelog('# X\n\n## 1.0.0\n\n### Minor Changes\n\n- abc1234: `Card` is new.\n- Updated dependencies\n'), [{ version: '1.0.0', changes: ['`Card` is new.'] }]);
  const releases = [{ changes: ['`Card` is new.'] }, { version: '1.0.0', changes: ['`Button` is new.'] }];
  assert.deepEqual(getChanges(getPageComponents('button'), releases), [{ version: '1.0.0', lines: ['`Button` is new.'] }]);
});

test('news about many components is split over their pages', () => {
  const change = [
    '**Breaking:** Avatar, Breadcrumbs, Card, Link, Table and Tile have the new look.',
    '',
    '- Card has 12px corners.',
    '- Tables have a stronger line. Table shows a shadow at an edge.',
    '- Rows, tiles and clickable cards show a layer when you press.',
    "- DataTable's cells use 14px text, like Table.",
    '- Breadcrumb links are gray.',
    '- High contrast mode shows every edge.',
  ].join('\n');
  const pick = (...names) => pickLines(change, names).map(({ text }) => text.slice(0, 11)).slice(1);
  assert.deepEqual(pick('Avatar'), ['High contra']);
  assert.deepEqual(pick('Card'), ['Card has 12', 'Rows, tiles', 'High contra']);
  assert.deepEqual(pick('Table'), ['Tables have', 'High contra']);
  assert.deepEqual(pick('Tile'), ['Rows, tiles', 'High contra']);
  assert.deepEqual(pick('Breadcrumbs'), ['Breadcrumb ', 'High contra']);
  assert.deepEqual(pick('Link'), ['High contra']);
});

test('a table in a change becomes sentences about our own rows, after the text that explains it', () => {
  const change = [
    '**Breaking:** every size has a new name.',
    '',
    '| Component | Old | New |',
    '|---|---|---|',
    '| `Button`, `Icon`, `ButtonGroup` | `narrow`, `wide` | `small`, `large` |',
    '| `cellSize` of `Calendar` and `Datepicker` | `compact` | `small` |',
    '',
    'Class names follow the props.',
    '',
    '| Field | Sends |',
    '|---|---|',
    '| `Stepper` | the number. Before, it was a text |',
  ].join('\n');
  const pick = (...names) => pickLines(change, names).map(({ text }) => text);
  const intro = '**Breaking:** every size has a new name.';
  assert.deepEqual(pick('Icon'), [intro, 'In `Icon`, `narrow` and `wide` became `small` and `large`.']);
  assert.deepEqual(pick('Button', 'ButtonGroup'), [intro, 'In `Button` and `ButtonGroup`, `narrow` and `wide` became `small` and `large`.']);
  assert.deepEqual(pick('Datepicker'), [intro, 'In `cellSize` of `Datepicker`, `compact` became `small`.']);
  assert.deepEqual(pick('Stepper'), ['Class names follow the props.', '`Stepper` sends the number. Before, it was a text.']);
  assert.deepEqual(pick('Card'), []);
});

test('a title such as "What to do:" is no line of its own', () => {
  const pick = (change) => pickLines(change, ['Card']).map(({ text }) => text);
  assert.deepEqual(pick('`Card` is white.\n\nWhat to do:\n\n- Look at your cards.'), ['`Card` is white.', 'Look at your cards.']);
  assert.deepEqual(pick('`Card` is white.\n\nWhat to do: look at your cards.'), ['`Card` is white.', 'What to do: look at your cards.']);
  assert.deepEqual(pick('`Card` can do more:\n\n- It can fold.'), ['`Card` can do more.', 'It can fold.']);
});

test('no page shows a table of a change as raw text', () => {
  const shown = pages.filter(({ isComponent }) => isComponent).flatMap(({ page }) => getChanges(getPageComponents(page)).flatMap(({ lines }) => lines.map((line) => `${page}: ${line}`)));
  assert.ok(shown.length > 200);
  assert.deepEqual(shown.filter((line) => /\|\s*-{3}|: \|/.test(line)), []);
});

test('an everyday word is not the name of a component', () => {
  const pick = (change, name) => pickLines(change, [name]).length;
  assert.equal(pick('`Menu` is new.\n\nList rows can do more.', 'Menu'), 2);
  assert.equal(pick('`Menu` is new.\n\nIcons sit closer to a link in a card.', 'Menu'), 2);
  assert.equal(pick('`Menu` is new.\n\nCard has 12px corners.', 'Menu'), 1);
  assert.equal(pick('List rows can do more.', 'List'), 0);
  assert.equal(pick('A deleting Dialog has a red button.', 'Dialog'), 1);
  assert.equal(pick('- `useWindowing` is new.', 'useWindowing'), 1);
});

/* ─── Foundations and patterns ───────────────────────────────────────────────── */

const STYLE = `<PageHeader />

<Tabs queryString="tab">
<TabItem value="usage" label="Usage" default>

<Sample>One</Sample>

**Common alternative names**

Palette

## Usage

Text.

### Dark mode

Text.

## Types

Text.

## Best practices

Text.

</TabItem>
<TabItem value="tokens" label="Tokens">

## Semantic tokens

Text.

### Text

Text.

</TabItem>
<TabItem value="code" label="Code">

## Basic usage

Text.

### Rules

Text.

</TabItem>
<TabItem value="changelog" label="Status & changelog">

## Status

Text.

</TabItem>
</Tabs>`;

const ARTICLE = `<PageHeader />

<Sample>One</Sample>

## Steps

Text.

## Best practices

Text.

## Accessibility

Text.

## Code

### Basic usage

Text.

### Rules

Text.

### Submitted values

Text.

### Known limits

Text.
`;
const checkOther = (kind, page, from = '', to = '') => {
  assert.ok(page.includes(from), from);
  return findStructureProblems(page.replace(from, to), { kind }).join();
};

test('a page about styles has the tab Tokens before Code, and no other page has it', () => {
  const checkStyle = (from, to) => checkOther('style', STYLE, from, to);
  assert.equal(checkStyle(), '');
  const code = STYLE.match(/<TabItem value="code"[\s\S]*?<\/TabItem>\n/)[0];
  assert.equal(checkStyle(code, ''), '', 'without code, the tab is not there');
  assert.match(checkStyle('<TabItem value="usage"', `${code}<TabItem value="usage"`), /the tabs are/);
  assert.match(checkOther(undefined, STYLE), /the tabs are "usage, tokens, code, changelog", not "usage, code, changelog"/);
  assert.match(checkStyle('## Best practices', '## Scale\n\nText.\n\n## Best practices'), /both "Types" and "Scale"/);
  assert.match(checkStyle('## Types', '## Guidelines'), /"Guidelines" doesn't belong in the tab usage/);
  assert.match(checkStyle('## Semantic tokens', '## Tokens'), /"Tokens" doesn't belong in the tab tokens/);
  assert.match(checkStyle('<Sample>One</Sample>\n', ''), /the tab usage doesn't start with a large example/);
  assert.match(checkStyle('<PageHeader />', '<PageHeader />\n\nSee another page.'), /text above the tabs/);
  assert.match(checkStyle('**Common alternative names**', ''), /no line "Common alternative names"/);
});

test('a page without tabs has its own topics first, and all code at the end', () => {
  const checkArticle = (from, to) => checkOther('article', ARTICLE, from, to);
  assert.equal(checkArticle(), '');
  assert.match(checkArticle('## Best practices\n\nText.\n\n## Accessibility', '## Accessibility\n\nText.\n\n## Best practices'), /"Best practices" is too late/);
  assert.match(checkArticle('## Accessibility', '## Monitoring'), /"Monitoring" is too late/);
  assert.match(checkArticle('## Steps', '## Rules'), /"Rules" belongs in "Code"/);
  assert.match(checkArticle('### Known limits', '### Known limits\n\nText.\n\n### Large lists'), /"Known limits" is not the last one/);
  assert.match(checkArticle('### Submitted values\n\nText.\n\n', '### Submitted values\n\nText.\n\n### Variants\n\nText.\n\n'), /"Variants" is too late/);
  assert.match(checkArticle('<Sample>One</Sample>', 'See another page.'), /doesn't start with a large example/);
  assert.match(checkArticle('## Steps\n\nText.', '## Steps\n\n| People choose | Use |\n|---|---|\n| One | Radio |'), /starts with "People choose", not "Need"/);
});

test('an old address of a page without tabs any more leads to the right part', () => {
  const ids = ['accessibility', 'code', 'accessibility-implementation'];
  assert.deepEqual(ids.map((id) => getPart(id, ids)), ['usage', 'code', 'code']);
  assert.equal(getPart('steps', ['steps']), 'usage');
  const find = (id, tab) => getHeadingId(id, tab, (name, only) => ids.includes(name) && (!only || getPart(name, ids) === only), { 'code/accessibility': 'accessibility-implementation' });
  assert.equal(find('accessibility', 'code'), 'accessibility-implementation');
  assert.equal(find('accessibility'), 'accessibility');
});

test('a change belongs to the tokens it names, with the sentence that says what breaks', () => {
  const change = [
    '**Breaking:** the look is darker.',
    '',
    '- New: `color-text-soft`.',
    '- `shadow-large` is larger.',
    '',
    '| Earlier name | Use instead |',
    '|---|---|',
    '| `color-old` | `color-new` |',
    '| `radius-old` | `radius-new` |',
  ].join('\n');
  assert.deepEqual(pickTokenLines(change, ['color-']), ['**Breaking:** the look is darker.', 'New: `color-text-soft`.', 'Use `color-new`, not `color-old`.']);
  assert.deepEqual(pickTokenLines(change, ['spacing-']), []);
  assert.ok(getTokenChanges(['color-'])[0].lines.length > 5);
});

test('do and don\'t pairs are in src/pairs on every page', () => {
  const found = pages.filter(({ kind, content }) => kind && /<Guidance\b/.test(content)).map(({ page }) => page);
  assert.deepEqual(found, []);
});
