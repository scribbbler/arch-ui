import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SOURCE } from './components.js';

const CHANGESETS = path.join(ROOT, '.changeset');
const CHANGELOG = path.join(ROOT, 'packages/components/CHANGELOG.md');
const PACKAGE = '@superuikit/components';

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

/** The paragraphs and list items of a text, each on one line. */
function toBlocks(text) {
  const blocks = [];
  /* An example in code is left out, with the sentence that announces it. */
  const words = text.replace(/[^.:\n]*:\n+\s*```[\s\S]*?```/g, '').replace(/```[\s\S]*?```/g, '');
  for (const line of words.trim().split('\n')) {
    const item = line.match(/^\s*[-*]\s+(.*)$/)?.[1];
    if (item !== undefined) blocks.push({ text: item, isItem: true });
    else if (!line.trim()) blocks.push(undefined);
    else if (blocks.at(-1)) blocks.at(-1).text += ` ${line.trim()}`;
    else blocks.push({ text: line.trim(), isItem: false });
  }
  return blocks.filter(Boolean);
}

/** Every change that waits for the next release, then those of each release. */
function readReleases() {
  const waiting = fs
    .readdirSync(CHANGESETS)
    .filter((name) => /^[^._].*\.md$/.test(name) && name !== 'README.md')
    .sort()
    .map((name) => fs.readFileSync(path.join(CHANGESETS, name), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/))
    .filter((found) => found?.[1].includes(PACKAGE))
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

/**
 * The lines of a change that are about these names. When it starts with one of them, the whole
 * change counts, without the lines that name only other components.
 */
function pickLines(change, names) {
  const own = new RegExp(`\`<?(${names.map(escape).join('|')})\\b`);
  const plain = new RegExp(`(?<![\\w\`<])(${names.map(escape).join('|')})(?![\\w\`])`);
  const isList = (text) => /([A-Z]\w+, ){3}/.test(text.replace(/`[^`]*`/g, ''));
  const isPlainName = (text) => plain.test(text) && (isList(text) || new RegExp(`^(\\*\\*.*?\\*\\* )?(${names.map(escape).join('|')}): `).test(text));
  const isAbout = ({ text }) => own.test(text) || isPlainName(text);
  const isAboutOthers = ({ text }) => /`<?[A-Z][a-z]+\w*/.test(text) && !isAbout({ text });
  const blocks = toBlocks(change);
  if (!blocks.length) return [];
  return blocks[0].isItem || !isAbout(blocks[0]) ? blocks.filter(isAbout) : blocks.filter((block) => !isAboutOthers(block));
}

/** What changed for the components in `folders`: `[{ version, lines }]`, without empty releases. */
function getChanges(folders, releases = readReleases()) {
  const names = getNames(folders);
  if (!names.length) return [];
  return releases
    .map(({ version, changes }) => ({ version, lines: changes.flatMap((change) => pickLines(change, names).map(({ text }) => text)) }))
    .filter(({ lines }) => lines.length);
}

export { getChanges, getNames, pickLines, readChangelog, readExports };
