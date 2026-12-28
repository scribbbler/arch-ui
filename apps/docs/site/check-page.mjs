#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Checks one or more pages in a few seconds, without building the site: component pages, and all pages
 * under Foundations and Patterns.
 *
 *   pnpm check:page tag dialog color forms
 *
 * It stops with an error for what is wrong. Then it shows what a person has to read: where old links
 * lead now, and what the page from before had that this one hasn't.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import matter from 'gray-matter';
import { findWords } from '../../../scripts/check-examples.mjs';
import { findOldNames } from '../../../scripts/check-size-names.mjs';
import { anatomy } from './anatomy.js';
import { findOwnSpace, findSpaceOnPage } from './check-space.js';
import { findStructureProblems } from './check-structure.js';
import { findBritishWords, findCode, findDescriptionProblems, findMissingImports, findThemeColors, readForEveryone, readInstead } from './check-text.js';
import { findLost, findLostHeadings, listOldLinks, listPageFiles, readBefore } from './compare-page.js';
import { getPageKind } from './component-groups.js';
import { ROOT } from './components.js';
import { DOCS, addSiteData, findDocFile, findDocId } from './front-matter.js';
import { measurements, readSizes } from './measurements.js';
import { pageLinks } from './page-links.js';
import { pagePieces } from './page-pieces.js';
import { getPageHeadings, readSections } from './page-text.js';
import { MOST_IN_ONE_PLACE, pairs, readPairs } from './pairs.js';
import { tables } from './tables.js';

/** The travel business, which is only on the homepage and in the examples. */
const travel = JSON.parse(fs.readFileSync(path.join(DOCS, '../src/examples/travel/business.json'), 'utf8'));
/** Pages where the owner wants to say what is on its way. */
const SAYS_WHAT_IS_NEXT = ['illustrations'];
const MOST_WORDS = 20;
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
const readDoc = (file) => matter(fs.readFileSync(file, 'utf8'));

/** Makes the page the way the site does, up to the point where the browser starts. */
async function compile(file) {
  const inCore = createRequire(createRequire(import.meta.url).resolve('@docusaurus/core/package.json'));
  const inLoader = createRequire(inCore.resolve('@docusaurus/mdx-loader'));
  const [{ compile: run }, { default: gfm }] = await Promise.all(['@mdx-js/mdx', 'remark-gfm'].map((name) => import(inLoader.resolve(name))));
  const { frontMatter, content } = addSiteData(file, (({ data, content: text }) => ({ frontMatter: data, content: text }))(readDoc(file)));
  await run({ value: content, path: file, data: { frontMatter } }, { remarkPlugins: [pagePieces, anatomy, measurements, pairs, pageLinks, gfm], rehypePlugins: [tables] });
}

/** Links in all docs to a heading of this page that isn't there, or is in another tab. They stop the build. */
function findBrokenLinks(id, headings) {
  const [folder, page] = id.split('/');
  const files = fs.readdirSync(DOCS, { recursive: true }).filter((name) => /(^|\/)[^./][^/]*\.mdx?$/.test(name));
  const address = new RegExp(`\\]\\((?:/${folder}/|\\./|\\.\\./${folder}/)${page}/?(?:\\?tab=([a-z]+))?#([\\w-]+)\\)`, 'g');
  return files.flatMap((name) =>
    [...fs.readFileSync(path.join(DOCS, name), 'utf8').matchAll(address)]
      .filter(([, tab, anchor]) => !headings.some((heading) => heading.id === anchor && (heading.tab ? (tab ?? 'usage') === heading.tab : !tab)))
      .map(([link]) => `${name} has a link to a heading that is gone or in another tab: ${link}`),
  );
}

/** Exact sizes in Usage, where people who choose something read. */
const findPixels = (content, isArticle = false) =>
  readSections(isArticle ? readForEveryone(content, true) : content)
    .filter(({ tab }) => isArticle || tab === 'usage')
    .flatMap(({ text }) => text.match(/[^.]*\b\d+ ?(px|pixels)\b[^.]*/g) ?? [])
    .map((words) => words.trim());

async function findProblems(page) {
  const id = findDocId(page);
  const kind = getPageKind(id);
  if (!kind) return [`there is no page ${page}, or it has no fixed sections`];
  const [file, isComponent] = [findDocFile(id), kind === 'component'];
  const { data, content } = readDoc(file);
  const files = listPageFiles(page).map((name) => ({ name: path.relative(path.join(DOCS, '..'), name), text: fs.readFileSync(name, 'utf8') }));
  const before = readBefore(page);
  const problems = [
    ...(isComponent || readPairs(page).length ? [] : [`it has no do and don't pairs in src/pairs/${page}.tsx`]),
    ...(/<Guidance\b/.test(content) ? [`it uses Guidance. Pairs go in src/pairs/${page}.tsx`] : []),
    ...findStructureProblems(content, { kind, filled: readPairs(page).map(({ under }) => under) }),
    ...(isComponent ? findDescriptionProblems(data) : []),
    ...readInstead(data, content).missing.map((link) => `"instead" links to ${link}, and the table "When to use something else" doesn't`),
    ...findCode(content, kind === 'article').map((words) => (kind === 'article' ? `code above the section Code: ${words}` : `code in Usage or Content: ${words}`)),
    ...findThemeColors(content).map((word) => `"${word}" under States is only true in the light theme. Write "plain", "normal", "soft", "stronger" or "faded"`),
    ...(kind === 'article' ? [] : findPixels(content)).map((words) => `pixels in Usage: "${words}". They go in ${isComponent ? 'Specs' : 'Tokens'} or Code`),
    ...findSpaceOnPage(content).map((line) => `line ${line} sets space of its own around an example`),
    ...findBrokenLinks(id, getPageHeadings(content).headings),
    ...listOldLinks(page).filter(({ to }) => !to).map(({ from }) => `the old address ${from} leads nowhere: add it to site/old-headings/${page}.json`),
    ...findLostHeadings(page).map(([from, to]) => `site/old-headings/${page}.json: "${from}" leads to "${to}", and no heading has that name`),
    ...files.flatMap(({ name, text }) => [
      ...findOldNames(text).map(({ line, kind, text: words }) => `${name}:${line} ${kind} with an old size name: ${words}`),
      ...findWords(text).map(({ line, word }) => `${name}:${line} not a plain example: ${word}`),
      ...findBritishWords(text).map(({ found, instead }) => `${name}: "${found}" is British. Write "${instead}"`),
      ...findMissingImports(text).map((words) => `${name}: our packages have no ${words}`),
      ...(name.endsWith('.css') ? findOwnSpace(text).map((words) => `${name}: space of its own: ${words}`) : []),
      ...[...text.matchAll(new RegExp(`${SAYS_WHAT_IS_NEXT.includes(page) ? '' : 'coming soon|'}—|\\b${travel.name}\\b`, 'gi'))].map(([words]) => `${name}: don't write "${words}"`),
    ]),
  ];
  const styles = files.reduce((sum, { text }) => sum + count(text, /\bstyle=\{/g), 0);
  if (before && styles > count(before.content, /\bstyle=\{/g)) problems.push(`it has ${styles} inline styles, more than before`);
  try {
    await compile(file);
  } catch (error) {
    problems.push(`the build would stop: ${error.message}`);
  }
  return problems;
}

/** Runs another command, and gives its last lines when it fails. */
function run(command, args, cwd) {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd, encoding: 'utf8' });
  return status ? [`${stdout}${stderr}`.split('\n').filter((line) => line.trim() && !/Warning|Reparsing|To eliminate|Use `node/.test(line)).slice(-40).join('\n')] : [];
}

const checkDrawings = (page) =>
  run(process.execPath, ['--test', `--test-name-pattern=(^|page )${page}( |:|$)`, 'site/anatomy.test.mjs'], path.join(DOCS, '..'));

function checkCode(page) {
  const files = listPageFiles(page).filter((file) => file.endsWith('.tsx'));
  return files.length ? run('pnpm', ['exec', 'eslint', ...files], ROOT) : [];
}

function showWhatToRead(page) {
  const links = listOldLinks(page).filter(({ to, isSame }) => to && !isSame);
  if (links.length) console.log(`\n  Old links that go to another place now. Is it the same subject?\n${links.map(({ from, to }) => `    ${from}  >  ${to}`).join('\n')}`);

  const drawing = path.join(DOCS, '../src/anatomy', `${page}.tsx`);
  if (fs.existsSync(drawing)) {
    const parts = [...fs.readFileSync(drawing, 'utf8').matchAll(/name: '([^']+)',\s*need: '(\w+)'/g)];
    const list = (need) => [...new Set(parts.filter((part) => part[2] === need).map(([, name]) => name))].join(', ') || 'none';
    console.log(`\n  The parts in the picture. Does the text agree?\n    Required: ${list('required')}\n    Optional: ${list('optional')}`);
  }

  const id = findDocId(page);
  const { data, content } = readDoc(findDocFile(id));
  const places = readPairs(page);
  console.log(`\n  Do and don't pairs: ${places.map(({ list, under = 'Best practices', count: number }) => `${number} in ${list === 'content' && getPageKind(id) === 'component' ? 'Content > ' : ''}${under}`).join(', ') || 'none'}`);
  for (const { under = 'Best practices', count: number } of places.filter((place) => place.count > MOST_IN_ONE_PLACE)) console.log(`    ${number} are a lot in "${under}". Can headings group them?`);

  const pixels = getPageKind(id) === 'article' ? findPixels(content, true) : [];
  if (pixels.length) console.log(`\n  Pixels above the section Code. Can words say it?\n${pixels.map((text) => `    - ${text}`).join('\n')}`);

  const numbers = path.join(DOCS, '../src/measurements', `${page}.tsx`);
  if (getPageKind(id) === 'component' && /^### Sizes$/m.test(content) && !(fs.existsSync(numbers) && readSizes(page).length)) {
    console.log(`\n  src/measurements has no list of sizes for ${data.title}. Does it come in more than one size? Then keep the old numbers (see the skill).`);
  }

  const lost = findLost(page);
  if (lost) {
    console.log(`\n  In the page from before (${lost.commit}), and not word for word in the new one. Each line needs a reason.`);
    for (const [name, title] of [['text', 'Text'], ['code', 'Code and values'], ['examples', 'Examples']]) {
      console.log(`    ${title}: ${lost[name].length} of ${lost.counts[name].length}`);
      for (const { piece, closest } of lost[name]) console.log(`      - ${piece}${closest ? `\n        now: ${closest}` : ''}`);
    }
  }

  const long = content
    .replace(/^## Code$[\s\S]*|<TabItem value="code"[\s\S]*?<\/TabItem>|^(import|<|\||#).*$/gm, '')
    .split(/(?<=[.!?]\**)\s+|\n/)
    .filter((sentence) => sentence.split(' ').length > MOST_WORDS);
  if (long.length) console.log(`\n  Sentences with more than ${MOST_WORDS} words\n${long.map((text) => `    - ${text.slice(0, 160)}`).join('\n')}`);
}

const pages = process.argv.slice(2).map((name) => path.basename(name).replace(/\.mdx?$/, ''));
if (!pages.length) {
  console.error('Name one or more pages, such as: pnpm check:page tag dialog');
  process.exit(2);
}
let isWrong = false;
for (const page of pages) {
  const problems = await findProblems(page);
  if (!problems[0]?.startsWith('there is no')) problems.push(...(getPageKind(findDocId(page)) === 'component' ? checkDrawings(page) : []), ...checkCode(page));
  console.log(`\n${page}: ${problems.length ? `${problems.length} to fix` : 'fine'}`);
  for (const problem of problems) console.log(`  x ${problem}`);
  if (!problems[0]?.startsWith('there is no')) showWhatToRead(page);
  isWrong ||= problems.length > 0;
}
process.exit(isWrong ? 1 : 0);
