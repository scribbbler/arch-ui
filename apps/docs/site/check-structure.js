import { ARTICLE_CODE, ARTICLE_CODE_END, ARTICLE_ENDS, SECTIONS, STYLE_SECTIONS } from './page-sections.js';
import { CODE_SECTION, PAGE_TABS, TABS_OF } from './page-tabs.js';
import { readSections } from './page-text.js';

/** The pictures of these come from src/anatomy and src/measurements, so there can be no words. */
const FILLED_BY_THE_BUILD = ['Anatomy', 'Sizes'];

/** Headings from before the standard names, and what to write now. */
const RETIRED_HEADINGS = [
  [/^Pick\b/i, 'Types, Sizes, States, Placement, Variants or When to use'],
  [/^When to use it$/i, 'When to use'],
  [/^When something else/i, 'When to use something else'],
  [/^Make it (helpful|work)/i, 'Behavior or Accessibility'],
  [/^(Watch out for|What can go wrong)$/i, 'Best practices'],
  [/^Choose (the|a|an|how)\b/i, 'Content guidelines, or a noun'],
  [/^Copy this$/i, 'Quick start'],
  [/^Names in code$/i, 'Types or Props'],
  [/^Release notes$/i, 'Changelog'],
  [/^(Use|Build) it$/i, 'Usage or Code'],
];

/** Words for types from before, such as **Quiet** in a table. The names of the code are used now. */
const RETIRED_TYPES = /\*\*(?:(?:Main|Standard|Quiet)(?: (?:button|danger))?|Danger, (?:main|standard|quiet))\*\*/gi;

/**
 * Sections with a heading and nothing else. A heading right below it is enough, if it is a part of
 * it. So is what the build puts there, such as the pairs of site/pairs.js.
 */
function findEmptySections(content, filled = []) {
  const empty = [];
  let open;
  let isInCode = false;
  const close = (level) => {
    if (open && level <= open.level && ![...FILLED_BY_THE_BUILD, ...filled].includes(open.title)) empty.push(`the section "${open.title}" is empty`);
  };
  for (const line of content.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').split('\n')) {
    if (line.startsWith('```')) isInCode = !isInCode;
    const [, marks, title] = (!isInCode && line.match(/^(#{2,6}) (.*)$/)) || [];
    if (marks || line.startsWith('</TabItem>')) {
      close(marks?.length ?? 0);
      /* The build puts text in some sections, which it knows by their name. A heading can end with its own `{#id}`. */
      open = marks && { level: marks.length, title: title.replace(/\s*\{#[\w-]+\}$/, '') };
    } else if (line.trim()) open = undefined;
  }
  return empty;
}

/** What is out of place in a list of headings, when only `known` ones go first, in that order. */
function findOrderProblems(titles, known, { where, hasOwnTopics = false }) {
  const problems = [];
  let last = -1;
  for (const title of titles) {
    const at = known.indexOf(title);
    if (at < 0 && !hasOwnTopics) problems.push(`the heading "${title}" doesn't belong in ${where}`);
    if (at >= 0 && at < last) problems.push(`the heading "${title}" is too late in ${where}. The fixed ones go first, in their own order`);
    last = Math.max(last, at < 0 ? known.length : at);
  }
  return problems;
}

/** The only place of each fixed heading. */
const listHomes = (all) => Object.entries(all).flatMap(([tab, sections]) =>
  sections.flatMap(({ title, parts = [] }) => [{ title, tab, level: 2 }, ...parts.map((part) => ({ title: part, tab, level: 3, section: title }))]),
);

/** Names for a row that shows how something looks when nobody touches it. It has one name on every page. */
const RETIRED_FIRST_STATES = ['At rest', 'Default', 'Normal', 'Empty or filled'];

/** What is wrong with the tables that look the same on every page. */
function findTableProblems(content) {
  const problems = [];
  /* A table that sends people somewhere has the same first column everywhere. */
  for (const [, first, second] of content.matchAll(/^\| ([^|]+?) +\| ([^|]+?) +\|\n\|[\s|:-]+$/gm)) {
    if (second === 'Use' && first !== 'Need') problems.push(`a table with the column "Use" starts with "${first}", not "Need"`);
  }

  const read = (title) => content.match(new RegExp(`^#{2,3} ${title}\\n([\\s\\S]*?)(?=^#{2,3} |</TabItem>|(?![\\s\\S]))`, 'm'))?.[1] ?? '';

  const others = read('When to use something else');
  if (others.includes('\n|') && !/^\| Need +\|/m.test(others)) problems.push('the table "When to use something else" doesn\'t start with "Need"');

  /* A page can also send people to the keys of another component. */
  const keys = read('Keyboard interaction');
  if (keys && !/^\||keyboard-interaction\)/m.test(keys)) {
    problems.push('"Keyboard interaction" has no keys. Leave it out, and say in "Accessibility implementation" what can\'t take focus');
  }

  for (const [, first, second] of keys.matchAll(/^\| (.+?) \| (.+?) \|\n\|[\s|:-]+$/gm)) {
    if (/^Key\b/.test(first) && second !== 'Action') problems.push(`a table of keys has the column "${second}", not "Action"`);
  }
  const oldKey = keys.match(/^\| .*?\b(arrows? (?:left|right|up|down)|(?:up|down|left|right)(?: and \w+)? arrows|Esc|Return)\b.*?\|/im)?.[1];
  if (oldKey) problems.push(`the key "${oldKey}" has another name on other pages, like \`Up arrow\`, \`Down arrow\`, \`Escape\` or \`Enter\``);

  const spoken = [...read('Screen readers').matchAll(/^\|\s*(.*?)\s*\|/gm)].map(([, first]) => first).filter((first) => !/^:?-+:?$/.test(first));
  const plain = spoken.slice(1).find((first) => !first.startsWith('**'));
  if (plain) problems.push(`the first column of "Screen readers" isn't bold: ${plain}`);

  if (/^\| \*\*Disabled\*\* \|.*\bfaint/m.test(read('States'))) problems.push('something disabled is "faded", not "faint"');

  const hasEnabled = read('States').includes('\n| **Enabled**');
  /* The first table has every state. A later one can be about a few of them. */
  const tables = [...read('Colors by state').matchAll(/^<SpecTable\n\s+label="([^"]*)"[\s\S]*?^\/>/gm)];
  for (const [index, [table, label]] of tables.entries()) {
    const first = table.match(/rows=\{\{\n +(?:'([^']+)'|(\w+)):/)?.slice(1).find(Boolean);
    const isMissing = index === 0 && label === 'State' && hasEnabled && first !== 'Enabled';
    if (isMissing || (!/^(Type|Variant)$/.test(label) && RETIRED_FIRST_STATES.includes(first))) {
      problems.push(`the first row of "Colors by state" is "${first}", not "Enabled"`);
    }
  }
  return problems;
}

/** A level that is skipped, a heading that is there twice, and a section without content. */
function findHeadingProblems(content, headings, filled) {
  const problems = [];
  headings.forEach(({ title, level, tab }, index) => {
    const before = headings[index - 1];
    if (level > (before && before.tab === tab ? before.level : 1) + 1) problems.push(`the heading "${title}" skips a level`);
    if (headings.findIndex((heading) => heading.title === title) < index) problems.push(`the heading "${title}" is there twice`);
  });
  return [...problems, ...findEmptySections(content, filled)];
}

/** What is out of place on a page without tabs. Its own topics go first, and all code is at the end. */
function findArticleProblems(content, filled) {
  const problems = [];
  const [, ...headings] = readSections(content);
  const titles = headings.filter(({ level }) => level === 2).map(({ title }) => title);
  const isEnd = (title) => ARTICLE_ENDS.includes(title);
  const firstEnd = titles.findIndex(isEnd);
  for (const title of titles.slice(firstEnd < 0 ? titles.length : firstEnd)) {
    if (!isEnd(title)) problems.push(`the heading "${title}" is too late. Only ${ARTICLE_ENDS.join(', ')} go last`);
  }
  problems.push(...findOrderProblems(titles.filter(isEnd), ARTICLE_ENDS, { where: 'the page' }));

  const start = headings.findIndex(({ id, level }) => id === CODE_SECTION && level === 2);
  const inCode = start < 0 ? [] : headings.slice(start + 1);
  const names = inCode.filter(({ level }) => level === 3).map(({ title }) => title);
  problems.push(...findOrderProblems(names.filter((title) => title !== ARTICLE_CODE_END), ARTICLE_CODE, { where: '"Code"', hasOwnTopics: true }));
  if (names.includes(ARTICLE_CODE_END) && names.at(-1) !== ARTICLE_CODE_END) problems.push(`the heading "${ARTICLE_CODE_END}" is not the last one in "Code"`);
  for (const { title } of start < 0 ? headings : headings.slice(0, start)) {
    if ([...ARTICLE_CODE, ARTICLE_CODE_END].includes(title)) problems.push(`the heading "${title}" belongs in "Code"`);
  }
  if (!startsWithExample(content.replace(/^[\s\S]*?<PageHeader \/>/, ''))) problems.push('it doesn\'t start with a large example. A line about another page goes in "instead", in the front matter');
  return [...problems, ...findHeadingProblems(content, headings, filled)];
}

const startsWithExample = (text) => /^\s*<[A-Z]/.test(text);

/**
 * What is wrong with the sections of a component page, or of a page of the group Styles: a section in
 * another tab or order, an empty one, a level that is skipped, or a heading that is there twice.
 */
function findSectionProblems(content, filled, isStyle) {
  const all = isStyle ? STYLE_SECTIONS : SECTIONS;
  const problems = [];
  const [, ...headings] = readSections(content);

  for (const [tab, sections] of Object.entries(all)) {
    const own = headings.filter((heading) => heading.tab === tab);
    const titles = own.filter(({ level }) => level === 2).map(({ title }) => title);
    problems.push(...findOrderProblems(titles, sections.map(({ title }) => title), { where: `the tab ${tab}` }));
    for (const { title, parts = [], hasOwnTopics } of sections) {
      const start = own.findIndex((heading) => heading.level === 2 && heading.title === title);
      if (start < 0) continue;
      const end = own.findIndex((heading, index) => index > start && heading.level === 2);
      const inside = own.slice(start + 1, end < 0 ? undefined : end).filter(({ level }) => level === 3);
      problems.push(...findOrderProblems(inside.map((heading) => heading.title), parts, { where: `"${title}"`, hasOwnTopics }));
    }
  }

  const usage = content.split(/<TabItem[^>]*>/)[1] ?? '';
  if (isStyle && !startsWithExample(usage)) problems.push('the tab usage doesn\'t start with a large example');
  if (isStyle && /<PageHeader \/>\s*[^\s<]/.test(content)) problems.push('there is text above the tabs. A line about another page goes in "instead", in the front matter');
  if (isStyle && ['Types', 'Scale'].every((name) => headings.some(({ title, level }) => level === 2 && title === name))) problems.push('it has both "Types" and "Scale". Use Types for kinds, and Scale for steps');

  /* The first section, so people find it at the same place on every page. Principles may go before it. */
  const inUsage = headings.filter(({ tab, level }) => tab === 'usage' && level === 2).map(({ title }) => title);
  if (inUsage.filter((title) => title !== 'Principles').indexOf('Anatomy') > 0) problems.push('the heading "Anatomy" is not the first section of the tab usage');

  const homes = listHomes(all);
  let section;
  for (const { title, level, tab } of headings) {
    if (level === 2) section = title;
    const home = homes.find((each) => each.title === title);
    if (home && (level !== home.level || tab !== home.tab || (home.section && home.section !== section))) {
      problems.push(`the heading "${title}" belongs in the tab ${home.tab}${home.section ? `, in "${home.section}"` : ''}, as an H${home.level}`);
    }
  }

  problems.push(...findHeadingProblems(content, headings, filled));
  if (!/^\*\*Common alternative names\*\*$/m.test(content)) problems.push('it has no line "Common alternative names"');
  return problems;
}

/** The tabs that a page should have: all of its kind, or for another page the ones it needs. */
function listTabs(values, kind) {
  const { tabs, mayMiss = [] } = TABS_OF[kind] ?? {};
  if (tabs) return tabs.filter((value) => values.includes(value) || !mayMiss.includes(value));
  return PAGE_TABS.map(({ value }) => value).filter((value) => value !== 'tokens' && values.includes(value));
}

/**
 * What is wrong with the structure of a page, in words, or an empty list. `kind` comes from
 * getPageKind in component-groups.js. A component page has all five tabs. A page without a kind uses
 * the ones it needs, or none, in the same order. All others need the sections of page-sections.js. `filled` are the headings that have something under them without any text.
 */
function findStructureProblems(content, { kind, filled = [] }) {
  const problems = [];
  const tabs = [...content.matchAll(/<TabItem\b([^>]*)>([\s\S]*?)<\/TabItem>/g)].map(([, attributes, text]) => ({
    value: attributes.match(/\bvalue="([^"]*)"/)?.[1],
    label: attributes.match(/\blabel="([^"]*)"/)?.[1],
    isDefault: /\bdefault\b/.test(attributes),
    text,
  }));
  const values = tabs.map(({ value }) => value);
  const expected = listTabs(values, kind);

  if (values.join() !== expected.join()) {
    problems.push(`the tabs are "${values.join(', ')}", not "${expected.join(', ')}"`);
  }
  for (const { value, label, text } of tabs) {
    const tab = PAGE_TABS.find((known) => known.value === value);
    if (tab && label !== tab.label) problems.push(`the tab ${value} is called "${label}", not "${tab.label}"`);
    if (!text.trim()) problems.push(`the tab ${value} is empty`);
  }
  if (tabs.length && !tabs[0].isDefault) problems.push('the first tab is not the default one');

  const titles = [
    ...readSections(content).map(({ title = '' }) => title),
    ...[...content.matchAll(/^<h[2-6]>(.*?)<\/h[2-6]>$/gm)].map(([, title]) => title),
  ];
  for (const title of titles) {
    const instead = RETIRED_HEADINGS.find(([name]) => name.test(title))?.[1];
    if (instead) problems.push(`the heading "${title}" is retired: use ${instead}`);
  }
  if (kind) {
    problems.push(...(kind === 'article' ? findArticleProblems(content, filled) : findSectionProblems(content, filled, kind === 'style')), ...findTableProblems(content));
  }
  for (const [name] of content.matchAll(RETIRED_TYPES)) problems.push(`${name} is retired: use the name of the code`);
  if (/["“](Use|Build) it["”] (tab|has|shows)|\btab=(use|build)\b/.test(content)) problems.push('it still names the tabs Use it or Build it');
  return problems;
}

export { findStructureProblems };
