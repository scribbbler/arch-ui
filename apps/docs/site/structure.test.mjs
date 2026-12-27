/* Checks that every page has the same tabs, headings and names. Run: pnpm test */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import matter from 'gray-matter';

import sidebars from '../sidebars.js';
import { getChanges, pickLines, readChangelog } from './changes.js';
import { findStructureProblems } from './check-structure.js';
import { ALL_GROUPS, GUIDE_PAGES, getPageComponents, getParentLabel } from './component-groups.js';
import { listTokens, lookUp } from './css-values.js';
import oldComponentHeadings from './old-component-headings.js';
import oldHeadings from './old-headings.js';
import { PAGE_TABS, getHeadingId, getTab } from './page-tabs.js';
import { MOVED_PAGES } from './moved-pages.js';
import { getPageHeadings } from './page-text.js';

const DOCS = path.join(import.meta.dirname, '../docs');
const pages = readdirSync(DOCS, { recursive: true })
  .map(String)
  .filter((file) => /(^|\/)[^./][^/]*\.mdx?$/.test(file))
  .map((file) => {
    const [folder, page] = file.replace(/\.mdx?$/, '').split('/');
    return { file, page, isComponent: folder === 'components' && !GUIDE_PAGES.includes(page), ...matter(readFileSync(path.join(DOCS, file), 'utf8')) };
  });
const findAll = (isComponent) =>
  pages
    .filter((page) => page.isComponent === isComponent)
    .flatMap(({ file, page, content }) => findStructureProblems(content, { isComponent, isMoved: isComponent && MOVED_PAGES.includes(page) }).map((problem) => `${file}: ${problem}`));

const createPage = (change = (tabs) => tabs) =>
  change(PAGE_TABS.map(({ value, label }, i) => `<TabItem value="${value}" label="${label}"${i ? '' : ' default'}>\n\n## Sizes\n\nText.\n\n</TabItem>`)).join('\n');
const check = (content) => findStructureProblems(content, { isComponent: true });

test('finds a tab that is missing, empty, in another place or has another name', () => {
  assert.deepEqual(check(createPage()), []);
  assert.match(check(createPage((tabs) => tabs.slice(0, 4))).join(), /usage, specs, content, code"/);
  assert.match(check(createPage(([a, b, ...rest]) => [a, ...rest, b])).join(), /the tabs are/);
  assert.match(check(createPage().replace('label="Code"', 'label="Build it"')).join(), /"Build it", not "Code"/);
  assert.match(check(createPage().replace('## Sizes\n\nText.', '')).join(), /usage is empty/);
  assert.match(check(createPage().replace(' default', '')).join(), /not the default/);
});

test('finds a heading or a name from before', () => {
  for (const title of ['Pick a kind', 'Pick it when', 'Make it helpful', 'Watch out for', 'Make it work for everyone', 'Choose the words', 'Copy this', 'Names in code', 'When something else fits better']) {
    assert.match(check(createPage().replace('Sizes', title)).join(), /is retired/, title);
  }
  assert.match(check(createPage().replace('## Sizes', '<h2 id="copy-this">Copy this</h2>')).join(), /is retired/);
  assert.match(check(createPage().replace('Text.', '| **Quiet** | Text |')).join(), /\*\*Quiet\*\* is retired/);
  assert.deepEqual(check(createPage().replace('Text.', '```md\n## Copy this\n```')), []);
});

test('finds "When to use something else" at another level', () => {
  assert.deepEqual(check(createPage().replace('Sizes', 'When to use something else')), []);
  assert.match(check(createPage().replace('## Sizes', '### When to use something else')).join(), /is an H3, not an H2/);
});

const MOVED = `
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
const checkMoved = (from = '', to = '') => {
  assert.ok(MOVED.includes(from));
  return findStructureProblems(MOVED.replace(from, to), { isComponent: true, isMoved: true }).join();
};

test('finds a section of a moved page that is unknown, in another place, or there twice', () => {
  assert.equal(checkMoved(), '');
  assert.match(checkMoved('## Props', '## Quick start'), /"Quick start" doesn't belong in the tab code/);
  assert.match(checkMoved('### Shape', '### Corners'), /"Corners" doesn't belong in "Anatomy"/);
  assert.match(checkMoved('## Props\n\n## Basic usage', '## Basic usage\n\n## Props'), /"Props" is too late in the tab code/);
  assert.match(checkMoved('### States\n\n### Undo', '### Undo\n\n### States'), /"States" is too late in "Behavior"/);
  assert.match(checkMoved('## Labels', '## Anatomy'), /"Anatomy" is there twice/);
  assert.match(checkMoved('### Types\n\n', ''), /"Danger types" skips a level/);
  assert.match(checkMoved('**Common alternative names**', ''), /no line "Common alternative names"/);
  assert.match(check(MOVED).join(), /is an H3, not an H2/);
});

test('every page on the list of moved pages is there', () => {
  assert.deepEqual(MOVED_PAGES.filter((page) => !pages.some((found) => found.isComponent && found.page === page)), []);
});

test('get started, foundations, patterns and the guides use the standard names', () => {
  assert.deepEqual(findAll(false), []);
});

test('every component page has the five tabs in order, and the standard names', () => {
  assert.deepEqual(findAll(true), []);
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
  const find = (id, tab) => getHeadingId(id, tab, () => true, '/components/button/');
  assert.equal(find('icons'), 'iconography');
  assert.equal(find('icons', 'content'), 'icons');
  assert.equal(find('examples', 'code'), 'variants');
  assert.equal(find('examples'), 'examples');
});

test('every old heading leads to one that some page has', () => {
  const ids = new Set(pages.flatMap(({ content }) => getPageHeadings(content).headings.map(({ id }) => id)));
  const forComponents = ['quick-start', 'behavior', 'best-practices', 'content-guidelines', 'props', 'changelog', 'known-limits', 'when-to-use', 'when-to-use-something-else', 'accessibility'];
  const lost = Object.values(oldHeadings).flat().filter((id) => !ids.has(id) && !forComponents.includes(id));
  assert.deepEqual(lost, []);
});

test('every old heading of a component page leads to its new place there', () => {
  const lost = Object.entries(oldComponentHeadings).flatMap(([page, pairs]) => {
    const content = pages.find((found) => found.file === `components/${page}.mdx`)?.content ?? '';
    const ids = new Set(getPageHeadings(content).headings.map(({ id }) => id));
    return pairs
      .filter(([name, now]) => {
        const [old, tab] = name.split('/').reverse();
        return !ids.has(now) || getHeadingId(old, tab, (id) => ids.has(id), `/components/${page}/`) !== now;
      })
      .map((pair) => `${page}: ${pair.join('>')}`);
  });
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
    '- Breadcrumb links are grey.',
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

test('an everyday word is not the name of a component', () => {
  const pick = (change, name) => pickLines(change, [name]).length;
  assert.equal(pick('`Menu` is new.\n\nList rows can do more.', 'Menu'), 2);
  assert.equal(pick('`Menu` is new.\n\nIcons sit closer to a link in a card.', 'Menu'), 2);
  assert.equal(pick('`Menu` is new.\n\nCard has 12px corners.', 'Menu'), 1);
  assert.equal(pick('List rows can do more.', 'List'), 0);
  assert.equal(pick('A deleting Dialog has a red button.', 'Dialog'), 1);
  assert.equal(pick('- `useWindowing` is new.', 'useWindowing'), 1);
});
