/**
 * Compares a page with how it was before it moved to the new sections, so that no fact, no example and
 * no old link gets lost. Git still has the page from before.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { ROOT } from './components.js';
import { getPageKind } from './component-groups.js';
import { DOCS, findDocFile, findDocId, readOldHeadings } from './front-matter.js';
import { getContrast } from './home-data.js';
import { getHeadingId, getPart } from './page-tabs.js';
import { getPageHeadings } from './page-text.js';
import { getValue, writeValue } from './token-values.js';

/** The file of a page, from its name alone. */
const readFile = (page) => findDocFile(findDocId(page));

/** The headings of a page. Without tabs, each still has the one it would be in. */
function listHeadings(content) {
  const { tabs, headings } = getPageHeadings(content);
  const ids = headings.map(({ id }) => id);
  return tabs.length ? headings : headings.map((heading) => ({ ...heading, tab: getPart(heading.id, ids) }));
}
const listHeadingsNow = (page) => listHeadings(matter(fs.readFileSync(readFile(page), 'utf8')).content);

/** The words of a page can be in one of these files too. The build puts them together. */
const FOLDERS = ['samples', 'pairs', 'anatomy', 'measurements'];
const listPageFiles = (page) =>
  [readFile(page), ...FOLDERS.flatMap((folder) => ['tsx', 'css'].map((type) => path.join(DOCS, '../src', folder, `${page}.${type}`)))].filter(
    (file) => fs.existsSync(file),
  );

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });

/** The last commit before the pages moved: first all component pages, then the foundations and patterns. */
const BEFORE = { component: 'cdbd7a8f', others: '0f9bf652' };

/** The page from before, or undefined for one that is new since then. */
function readBefore(page) {
  const file = path.relative(ROOT, readFile(page)).replaceAll('\\', '/');
  const commit = BEFORE[getPageKind(findDocId(page))] ?? BEFORE.others;
  try {
    return { commit, ...matter(git('show', `${commit}:${file}`)) };
  } catch {
    return undefined;
  }
}

const toWords = (text) => text.replace(/[*`]/g, '').replace(/\\\|/g, '|').replace(/\s+/g, ' ').trim();
/** Code without spaces and quotes, as another file can break its lines in other places. */
const toCode = (text) => text.replace(/["'`\s;,\\]/g, '');

/** Every sentence, cell and line of code, and every setting of a live example. */
function listPieces(content) {
  const text = [];
  const code = [];
  const examples = [];
  let isInCode = false;
  let isInExample = false;
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) isInCode = !isInCode;
    else if (isInCode) code.push(line);
    else if (/^export /.test(line)) isInExample = true;
    else if (/^(<PageHeader|<Tabs|#)/.test(line)) isInExample = false;
    if (isInCode || /^(```|import |label=|\{\/\*|<\/?(Tabs|TabItem|PageHeader|div)\b|#|\|[\s:|-]+\|$)/.test(line)) continue;
    for (const [setting, name] of raw.matchAll(/\b([\w-]+)=("[^"]*"|\{(?:[^{}]|\{[^{}]*\})*\})/g)) {
      if (!/^(style|className|key|label|rows|columns|value)$/.test(name)) examples.push(setting);
    }
    if (isInExample || /^</.test(line)) {
      examples.push(...[...raw.matchAll(/>([^<>{}]*\p{L}{2}[^<>{}]*)</gu)].map(([, words]) => words.trim()));
      continue;
    }
    if (/^['"\w][^|]*: '.*',?$/.test(line)) code.push(line);
    else if (line.startsWith('|')) text.push(...line.split(/(?<!\\)\|/).map((cell) => cell.replace(/<[^>]+>/g, ' ')));
    else text.push(...line.replace(/^(-|\d+\.) /, '').split(/(?<=[.!?:]\**)\s+/));
  }
  const keep = (pieces) => [...new Set(pieces.filter((piece) => /[\p{L}\p{N}]{2}/u.test(piece)))];
  return { text: keep(text.map(toWords)), code: keep(code), examples: keep(examples) };
}

const listWords = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

/** The piece of the new page that has the most words of this one. */
function findClosest(piece, pieces) {
  const words = listWords(piece);
  let best = { share: 0 };
  for (const each of pieces) {
    const other = listWords(each);
    const same = [...words].filter((word) => other.has(word)).length;
    const share = same / Math.max(words.size, other.size);
    if (share > best.share) best = { share, text: each };
  }
  return best.share >= 0.3 ? best.text : undefined;
}

/**
 * What was there before and isn't now, word for word. A sentence that was written again is here too,
 * with the new one, so read the list: each line needs a reason.
 */
function compare(before, now) {
  const [words, code] = [toWords(now), toCode(now)];
  const old = listPieces(before);
  const newText = listPieces(now).text;
  return {
    counts: old,
    text: old.text.filter((piece) => !words.includes(piece)).map((piece) => ({ piece, closest: findClosest(piece, newText) })),
    code: old.code.filter((piece) => !code.includes(toCode(piece))).map((piece) => ({ piece })),
    examples: old.examples.filter((piece) => !code.includes(toCode(piece))).map((piece) => ({ piece })),
  };
}

/** The values that the build puts in the tables of <TokenTable tokens> and <ContrastTable>. */
function listTableValues(content) {
  return [...content.matchAll(/^<(?:TokenTable|ContrastTable)\b([\s\S]*?)\/>/gm)].flatMap(([, settings]) => {
    const on = settings.match(/\bon="([\w-]+)"/)?.[1];
    const names = [...settings.matchAll(/^\s*'([\w, -]+)':/gm)].flatMap(([, list]) => list.split(/,\s*/));
    return names.flatMap((name) =>
      ['light', 'dark', 'compact'].map((mode) => (on ? `| ${mode === 'compact' ? '' : getContrast(getValue(name, mode), getValue(on, mode))}:1 |` : `| ${writeValue(getValue(name, mode))} |`)),
    );
  });
}

/** What a page lost when it moved. Its samples, drawings and pairs count as a part of it. */
function findLost(page) {
  const before = readBefore(page);
  if (!before) return undefined;
  const now = listPageFiles(page)
    .map((file) => matter(fs.readFileSync(file, 'utf8')))
    .flatMap(({ content, data }) => [content, data.instead ?? '', ...listTableValues(content)])
    .join('\n');
  return { commit: before.commit, ...compare(before.content, now) };
}

/** Every address of a heading from before, and where it leads now. Without `to`, it leads nowhere. */
function listOldLinks(page) {
  const before = readBefore(page);
  if (!before) return [];
  const headings = listHeadingsNow(page);
  const onPage = readOldHeadings(page);
  return listHeadings(before.content).map(({ id, tab, value }) => {
    const found = getHeadingId(id, tab, (name, only) => headings.some((heading) => heading.id === name && (!only || heading.tab === only)), onPage);
    const to = headings.find((heading) => heading.id === found);
    return { from: `${tab}#${id}`, title: value, to: to && `${to.tab}#${to.id}`, isSame: to?.tab === tab && to?.id === id };
  });
}

/** The lines of site/old-headings/<page>.json that don't lead to a heading of the page. */
function findLostHeadings(page) {
  const headings = listHeadingsNow(page);
  const ids = new Set(headings.map(({ id }) => id));
  const isIn = (wanted, only) => headings.some(({ id, tab }) => id === wanted && (!only || tab === only));
  const old = readOldHeadings(page);
  return Object.entries(old).filter(([from, now]) => {
    const [id, tab] = from.split('/').reverse();
    const found = getHeadingId(id, tab, isIn, old);
    return !ids.has(found) || (ids.has(now) && found !== now);
  });
}

export { compare, findLostHeadings, findLost, listOldLinks, listPageFiles, readBefore };
