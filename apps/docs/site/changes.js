import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SOURCE } from './components.js';

const CHANGESETS = path.join(ROOT, '.changeset');
const CHANGELOG = path.join(ROOT, 'packages/components/CHANGELOG.md');
const PACKAGE = '@superuikit/components';
const TOKENS_PACKAGE = '@superuikit/tokens';

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The names a file exports. It follows `export *`. */
function readExports(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  const lists = [...text.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)].flatMap(([, list]) => list.split(','));
  const names = lists.map((name) => name.trim().replace(/^type\s+/, '').split(/\s+as\s+/).at(-1));
  const declared = [...text.matchAll(/export\s+(?:declare\s+)?(?:const|function|class|type|interface|enum)\s+(\w+)/g)].map(([, name]) => name);
  const others = [...text.matchAll(/export\s+\*\s+from\s+["'](.+?)["']/g)].flatMap(([, from]) => {
    const target = path.join(path.dirname(file), from);
    const found = [target, `${target}.ts`, `${target}.tsx`, path.join(target, 'index.ts')].find((name) => /\.tsx?$/.test(name) && fs.existsSync(name));
    return found ? readExports(found) : [];
  });
  return [...names, ...declared, ...others].filter(Boolean);
}

/** The components and hooks of these folders. Types are not something people see change. */
function getNames(folders) {
  const names = folders.flatMap((folder) => {
    const file = ['index.ts', 'index.tsx'].map((name) => path.join(SOURCE, folder, name)).find((name) => fs.existsSync(name));
    return file ? readExports(file) : [];
  });
  return [...new Set(names)].filter((name) => /^([A-Z][a-z]|use[A-Z])/.test(name) && !/(Props|Handle|Context|Value)$/.test(name));
}

const splitRow = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());

/** The paragraphs and list items of a text, each on one line. A table is one block, with its rows. */
function toBlocks(text) {
  const blocks = [];
  /* An example in code is left out, with the sentence that announces it. */
  const words = text.replace(/[^.:\n]*:\n+\s*```[\s\S]*?```/g, '').replace(/```[\s\S]*?```/g, '');
  for (const line of words.trim().split('\n')) {
    const item = line.match(/^\s*[-*]\s+(.*)$/)?.[1];
    if (item !== undefined) blocks.push({ text: item, isItem: true });
    else if (/^\s*\|/.test(line)) {
      if (!blocks.at(-1)?.rows) blocks.push({ text: '', isItem: false, rows: [] });
      if (!/^[\s|:-]+$/.test(line)) blocks.at(-1).rows.push(splitRow(line));
    } else if (!line.trim()) blocks.push(undefined);
    else if (blocks.at(-1)) blocks.at(-1).text += ` ${line.trim()}`;
    else blocks.push({ text: line.trim(), isItem: false });
  }
  return blocks.filter(Boolean);
}

/** Every change that waits for the next release, then those of each release. */
function readReleases(packages = [PACKAGE]) {
  const waiting = fs
    .readdirSync(CHANGESETS)
    .filter((name) => /^[^._].*\.md$/.test(name) && name !== 'README.md')
    .sort()
    .map((name) => fs.readFileSync(path.join(CHANGESETS, name), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/))
    .filter((found) => packages.some((name) => found?.[1].includes(name)))
    .map(([, , text]) => text);
  return [{ changes: waiting }, ...(fs.existsSync(CHANGELOG) ? readChangelog(fs.readFileSync(CHANGELOG, 'utf8')) : [])];
}

/** The file that changesets writes at a release: `## 1.2.0`, then `- [link] Thanks @someone! - The change`. */
function readChangelog(text) {
  return text.split(/^## /m).slice(1).map((part) => {
    const [version, ...lines] = part.split('\n');
    const changes = lines
      .join('\n')
      .replace(/^### .*$/gm, '')
      .split(/^- /m)
      .map((change) => change.replace(/^.*?! - /, '').replace(/^[0-9a-f]{7,}: /, '').replace(/^ {2}/gm, '').trim())
      .filter((change) => change && !change.startsWith('Updated dependencies'));
    return { version: version.trim(), changes };
  });
}

/** Every name that one of our folders exports. */
const getAllNames = () => getNames(fs.readdirSync(SOURCE).filter((name) => !/[._]/.test(name)));

/* After one of these, a word such as "Card" at the start of a sentence is the component. "List rows" is not. */
const AFTER_NAME = "(?='s |,| and [A-Z]|:| (?:is|was|has|had|can|no|now|also|only|shows|keeps|takes|uses|gets|opens|closes|turns|works|follows|draws|moves|stays)\\b)";

/**
 * A test for a text that names one of these, as `Card` or as Card. A name such as DataTable is
 * always a name. "Card" is an everyday word too: it needs a capital inside a sentence, or a verb
 * after it. "Like Table" is about something else.
 */
function createNameTest(names) {
  const options = names.map(escape).join('|');
  const everyday = names.filter((name) => /^[A-Z][a-z]+$/.test(name)).join('|');
  const special = names.filter((name) => !/^[A-Z][a-z]+$/.test(name)).map(escape).join('|');
  const inCode = new RegExp(`\`<?(${options})\\b`);
  const tests = [
    special && `(?<!\\b(?:like|as) )(?<![\\w<.\`-])(${special})s?(?!\\w)`,
    everyday && `(?<=[\\w,;)\`] )(?<!\\b(?:like|as) )(${everyday})(?!\\w)`,
    everyday && `(?<=^|[.!?*:] )(${everyday})${AFTER_NAME}`,
  ];
  const inWords = new RegExp(tests.filter(Boolean).join('|'));
  /* Longer code between backticks can hold any word. */
  return (text) => inCode.test(text) || inWords.test(text.replace(/`[^`]*`/g, '`code`'));
}

/** The same, for a list of news about many components. There "Tables" and "clickable cards" count too. */
function createLooseTest(names) {
  const isNamed = createNameTest(names);
  const words = names.filter((name) => /^[A-Z][a-z]+$/.test(name)).map((name) => name.replace(/s$/, '')).join('|');
  const loose = new RegExp(`(?<![\\w\`-])(${words})s?(?![\\w\`-])`, 'i');
  return (text) => isNamed(text) || (Boolean(words) && loose.test(text.replace(/`[^`]*`/g, '`code`')));
}

/** A test for a text that starts with one of these alone: "Breadcrumb links are gray" is not about Link. */
function createSubjectTest(names) {
  const words = names.map((name) => escape(name.replace(/s$/, ''))).join('|');
  const start = new RegExp(`^(${words})s?(?![\\w,]| and )`);
  return (text) => Boolean(words) && start.test(text);
}

/** Whether a text names many components at once, such as "Avatar, Card, Table and Tile have the new look". */
const isList = (text) => /([A-Z]\w+, ){3}/.test(text.replace(/[`<>]/g, ''));

const joinWords = (cell) => cell.replace(/^((?:`[^`]+`(?: \([^)]*\))?, )*`[^`]+`(?: \([^)]*\))?), (`[^`]+`(?: \([^)]*\))?)/, '$1 and $2');

/**
 * The rows of a table about these names, each as a sentence: "In `Icon`, `narrow` became `small`." A
 * row can name several components. Only ours stay.
 */
function pickRows([[, ...titles], ...rows], names) {
  return rows.flatMap(([first, ...cells]) => {
    const [, prop = '', list] = first.match(/^(`\w+` of )?(.*)$/);
    const own = [...list.matchAll(/`(\w+)`/g)].map(([, name]) => name).filter((name) => names.includes(name));
    if (!own.length) return [];
    const subject = prop + joinWords(own.map((name) => `\`${name}\``).join(', '));
    const isRenamed = titles.join() === 'Old,New';
    const text = isRenamed ? `In ${subject}, ${cells.map(joinWords).join(' became ')}` : `${subject} ${titles.map((title, index) => `${title.toLowerCase()} ${cells[index]}`).join(', ')}`;
    return [{ text: /[.!?]$/.test(text) ? text : `${text}.`, isItem: true, isPicked: true }];
  });
}

/** The blocks of a change. Of a table only our rows stay, and then also the text above it that explains it. */
function readBlocks(change, names) {
  const blocks = toBlocks(change);
  return blocks.flatMap((block, index) => {
    if (block.rows) return pickRows(block.rows, names);
    return { ...block, isPicked: Boolean(blocks[index + 1]?.rows && pickRows(blocks[index + 1].rows, names).length) };
  });
}

/** Every line becomes a bullet. So "What to do:" would stand there alone, and it goes. A sentence with a colon ends with a period. */
const hideLoneTitles = (lines) =>
  lines
    .filter(({ text, isPicked }) => isPicked || !/^[\w ]+:$/.test(text))
    .map((line) => (line.isPicked ? line : { ...line, text: line.text.replace(/:$/, '.') }));

/**
 * The lines of a change that are about these names. When it starts with one of them, the whole
 * change counts, without the lines that name only other components.
 */
function pickLines(change, names, allNames) {
  return hideLoneTitles(pickAll(change, names, allNames));
}

function pickAll(change, names, allNames = getAllNames()) {
  const blocks = readBlocks(change, names);
  if (!blocks.length) return [];
  const others = allNames.filter((name) => !names.includes(name));
  const isOwn = createNameTest(names);
  if (blocks[0].isItem || !isOwn(blocks[0].text)) return blocks.filter(({ text, isPicked }) => isPicked || isOwn(text));

  const isNews = isList(blocks[0].text);
  const createTest = isNews ? createLooseTest : createNameTest;
  const [isAbout, isAboutOthers, isOthersSubject] = [createTest(names), createTest(others), createSubjectTest(others)];
  return blocks.filter(({ text, isPicked }, index) => {
    if (index === 0 || isPicked || isOwn(text)) return true;
    return (isAbout(text) && !(isNews && isOthersSubject(text))) || !isAboutOthers(text);
  });
}

/** What changed for the components in `folders`: `[{ version, lines }]`, without empty releases. */
function getChanges(folders, releases = readReleases()) {
  const names = getNames(folders);
  if (!names.length) return [];
  const allNames = getAllNames();
  return releases
    .map(({ version, changes }) => ({ version, lines: changes.flatMap((change) => pickLines(change, names, allNames).map(({ text }) => text)) }))
    .filter(({ lines }) => lines.length);
}

/** Rows of a table about tokens, each as a sentence: "Use `radius-component-small`, not `radius-xsmall`." */
function pickTokenRows([titles, ...rows], isOwn) {
  return rows.filter(([first]) => isOwn(first)).map((cells) => {
    if (titles.length === 2) return `Use ${cells[1].replace(/^The /, 'the ')}, not ${cells[0]}.`;
    return `In ${joinWords(cells[0])}, ${cells.slice(1).map(joinWords).join(' became ')}.`;
  });
}

/**
 * The lines of a change that name a token starting with one of `starts`, such as `color-`. When the
 * change breaks something, its first sentence says what, so that comes along.
 */
function pickTokenLines(change, starts) {
  const pattern = new RegExp(`\`(?:${starts.map(escape).join('|')})[\\w*-]`);
  const isOwn = (text) => pattern.test(text);
  const [first, ...rest] = toBlocks(change);
  const pick = ({ rows, ...block }) => (rows ? pickTokenRows(rows, isOwn).map((text) => ({ text })) : isOwn(block.text) ? [block] : []);
  const picked = rest.flatMap(pick);
  const start = picked.length && /^\*\*Breaking:/.test(first.text) ? [first] : first ? pick(first) : [];
  return hideLoneTitles([...start, ...picked]).map(({ text }) => text);
}

/** What changed for the tokens that start with one of these: `[{ version, lines }]`, without empty releases. */
const getTokenChanges = (starts, releases = readReleases([PACKAGE, TOKENS_PACKAGE])) =>
  releases.map(({ version, changes }) => ({ version, lines: changes.flatMap((change) => pickTokenLines(change, starts)) })).filter(({ lines }) => lines.length);

export { getTokenChanges, pickTokenLines, getChanges, getNames, pickLines, readChangelog, readExports };
