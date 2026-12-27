import { SECTIONS } from './moved-pages.js';
import { PAGE_TABS } from './page-tabs.js';
import { readSections } from './page-text.js';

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

/** What is out of place in a list of headings, when only `known` ones go first, in that order. */
function findOrderProblems(titles, known, { where, hasOwnTopics = false }) {
  const problems = [];
  let last = -1;
  for (const title of titles) {
    const at = known.indexOf(title);
    if (at < 0 && !hasOwnTopics) problems.push(`the heading "${title}" doesn't belong in ${where}`);
    if (at >= 0 && at < last) problems.push(`the heading "${title}" is too late in ${where}`);
    last = Math.max(last, at < 0 ? known.length : at);
  }
  return problems;
}

/**
 * What is wrong with the sections of a page that has moved to the new structure: a section in
 * another tab or order, an empty one, a level that is skipped, or a heading that is there twice.
 */
function findSectionProblems(content) {
  const problems = [];
  const [, ...headings] = readSections(content);

  for (const [tab, sections] of Object.entries(SECTIONS)) {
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

  headings.forEach(({ title, level, tab }, index) => {
    const before = headings[index - 1];
    if (level > (before?.tab === tab ? before.level : 1) + 1) problems.push(`the heading "${title}" skips a level`);
    if (headings.findIndex((heading) => heading.title === title) < index) problems.push(`the heading "${title}" is there twice`);
  });
  if (!/^\*\*Common alternative names\*\*$/m.test(content)) problems.push('it has no line "Common alternative names"');
  return problems;
}

/**
 * What is wrong with the structure of a page, in words, or an empty list. A component page has
 * all five tabs. Another page uses the ones it needs, or none, in the same order. `isMoved` is
 * for a page with the sections of moved-pages.js.
 */
function findStructureProblems(content, { isComponent, isMoved = false }) {
  const problems = [];
  const tabs = [...content.matchAll(/<TabItem\b([^>]*)>([\s\S]*?)<\/TabItem>/g)].map(([, attributes, text]) => ({
    value: attributes.match(/\bvalue="([^"]*)"/)?.[1],
    label: attributes.match(/\blabel="([^"]*)"/)?.[1],
    isDefault: /\bdefault\b/.test(attributes),
    text,
  }));
  const values = tabs.map(({ value }) => value);
  const expected = PAGE_TABS.filter(({ value }) => isComponent || values.includes(value));

  if (values.join() !== expected.map(({ value }) => value).join()) {
    problems.push(`the tabs are "${values.join(', ')}", not "${expected.map(({ value }) => value).join(', ')}"`);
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
  if (isMoved) problems.push(...findSectionProblems(content));
  for (const { title, level } of readSections(content)) {
    if (!isMoved && title === 'When to use something else' && level !== 2) problems.push(`the heading "${title}" is an H${level}, not an H2`);
  }
  for (const [name] of content.matchAll(RETIRED_TYPES)) problems.push(`${name} is retired: use the name of the code`);
  if (/["“](Use|Build) it["”] (tab|has|shows)|\btab=(use|build)\b/.test(content)) problems.push('it still names the tabs Use it or Build it');
  return problems;
}

export { findStructureProblems };
