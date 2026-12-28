/** What is wrong with the words of a page, for the tests and for check-page.mjs. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { readExports } from './changes.js';
import { ROOT, SOURCE } from './components.js';
import { readSections } from './page-text.js';

/* Names that look like code, but are words people know. */
const NAMES = /\b(iPhone|iPhones|iPad|TalkBack|VoiceOver|GitHub|TypeScript|JavaScript)\b/g;

/** What everyone reads: the tabs Usage and Content, or on a page without tabs all that is above "Code". */
function readForEveryone(content, isArticle = false) {
  if (isArticle) return content.split(/^## Code$/m)[0].replace(/^[\s\S]*?<PageHeader \/>/, '');
  return [...content.matchAll(/<TabItem[^>]*\bvalue="(?:usage|content)"[^>]*>([\s\S]*?)<\/TabItem>/g)].map(([, text]) => text).join('\n');
}

/** What on the Usage and Content tabs looks like code: `quoted`, a block, isLoading, FormLabel, or --a-token. */
function findCode(content, isArticle) {
  const tab = readForEveryone(content, isArticle);
  const words = readSections(tab)
    .map(({ title = '', text }) => `${title} ${text}`)
    .join(' ')
    .replace(NAMES, '');
  return [
    ...(tab.match(/^\s*(```|~~~).*|(?<=^[^{]*)`[^`]+`|<(code|pre)\b/gm) ?? []),
    ...(words.match(/\b[a-z]+[A-Z]\w*|\b(?:[A-Z][a-z]+){2,}\b|--[a-z][\w-]+/g) ?? []),
  ];
}

/** "White field", "dark words" and "light gray" under States are only true in the light theme. */
const findThemeColors = (content) =>
  readSections(content)
    .filter(({ tab, title }) => tab === 'usage' && title === 'States')
    .flatMap(({ text }) => text.match(/\b(white|black|dark(er)?|light(er)?)\b/gi) ?? []);

/** British words, and what to write. "Tick" has two letters more in "ticket", so only whole words count. */
const BRITISH_WORDS = {
  color: /colour\w*/, gray: /grey\w*/, center: /centre[sd]?|centring/, behavior: /behaviour\w*/, 'check, or check mark': /(?:un)?tick(?:s|ed|ing)?/, period: /full stops?/,
};

/**
 * British words in a page or a file of examples. Code can have them, such as `mark: 'tick'`. So can
 * the words that people search for: the keywords and the common alternative names.
 */
function findBritishWords(text) {
  const own = text
    .replace(/^keywords:.*$|(?<=^\*\*Common alternative names\*\*\n\n).*$/gm, '')
    .replace(/`[^`\n]*`|(['"])[\w-]+\1/g, '');
  return Object.entries(BRITISH_WORDS).flatMap(([instead, word]) =>
    [...own.matchAll(new RegExp(`\\b(?:${word.source})\\b`, 'gi'))].map(([found]) => ({ found, instead })),
  );
}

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

/** What is wrong with the one sentence under the title. */
function findDescriptionProblems({ title, description = '' }) {
  const problems = [];
  if (description.split(/\s+/).length > 20) problems.push('the description has more than 20 words');
  if (!/^[^.!?]+\.$/.test(description)) problems.push('the description is not one sentence');
  /* "Charts" may start with "A chart". */
  const name = title.toLowerCase().split(' ')[0].replace(/s$/, '');
  if (!description.toLowerCase().split(' ').slice(0, 4).join(' ').includes(name)) problems.push(`the description doesn't start with "${title}"`);
  return problems;
}

/** The pages that the line about something else links to, and those that are not in the table about it. */
function readInstead({ instead = '' }, content) {
  const links = [...instead.matchAll(/\]\((\/[^)#?]+)/g)].map(([, url]) => url);
  const table = content.match(/^#{2,3} When to use something else\n([\s\S]*?)(?=\n#|<\/TabItem>)/m)?.[1];
  return { links, missing: table ? links.filter((link) => !table.includes(`(${link})`)) : [] };
}

export { readForEveryone, findBritishWords, findCode, findDescriptionProblems, findMissingImports, findThemeColors, readInstead };
