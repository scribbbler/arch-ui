#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Fails when a size has another name than the seven of decision 0064, or when a screen shows them in another way.
 *   node scripts/check-size-names.mjs [folder]
 * In code: xxsmall, xsmall, small, medium, large, xlarge, xxlarge. For people: XXSmall, XSmall, Small, and so on.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SIZES = ['xxsmall', 'xsmall', 'small', 'medium', 'large', 'xlarge', 'xxlarge'];

/** Files that may have an old name, and why. */
const ALLOWED_FILES = [
  [/^\.beads\//, 'task history'],
  [/^decisions\//, 'decision records keep the words of their day'],
  [/^design-system-plan-v2\.md$/, 'the first plan, which nobody changes'],
  [/^\.changeset\/one-set-of-size-names\.md$/, 'the release note with the old and the new names'],
  [/(^|\/)CHANGELOG\.md$/, 'release history'],
  [/(^|\/)everyday-words\.[jt]s$/, 'words that people search for'],
  [/^scripts\/check-size-names(\.test)?\.mjs$/, 'this check looks for the old names'],
  [/^pnpm-lock\.yaml$/, 'names of other packages'],
  [/^packages\/icons\/src\//, 'icons have the names of what they show'],
];

/* These words were always a size. `md` alone can also be a kind of file. */
const SHORT = 'xxs|xs|sm|md|lg|xl|xxl|2xl|micro|mini';
/* These have other meanings too, such as a compact menu. They are only wrong as the value of a size. */
const LOOSE = 'compact|default|spacious|comfortable';
const QUOTE = `\\\\?["'\`]`;

const PATTERNS = [
  ['a class', new RegExp(`superui-[\\w-]*?--(?:${SHORT})(?![\\w-])`, 'g')],
  [
    'a token',
    new RegExp(
      `(?<![\\w-])(?:--)?(?:radius|shadow|spacing|typography|size|[a-z]+(?:-[a-z]+)*-(?:size|height|radius|gap|padding(?:-[xy])?))-(?:[a-z0-9]+-)*(?:${SHORT})(?![\\w])`,
      'g',
    ),
  ],
  ['a value', new RegExp(`(?<![\\w/.])(${QUOTE})(?:code-)?(?:${SHORT})\\1`, 'g')],
  ['a size', new RegExp(`\\b(?:size|cellSize)(?:=|\\??:\\s*|\\s*===?\\s*|\\s*=\\s*)\\{?\\s*${QUOTE}(?:${LOOSE})${QUOTE}`, 'g')],
  ['a size', new RegExp(`\\bsize=\\{[^{}]*["'](?:${LOOSE})["'][^{}]*\\}`, 'g')],
  [
    'a size',
    new RegExp(
      `\\b(?:x{0,2}small|medium|x{0,2}large)(?:\\/|, | or | and )(?:${SHORT})\\b|\\b(?:${SHORT})(?:\\/|, | or | and )(?:x{0,2}small|medium|x{0,2}large)\\b`,
      'g',
    ),
  ],
  ['a story', /\bexport const (?:\w*[a-z])?(?:Mini|Micro|SizeDefault|SizeCompact|Extra(?:Small|Large))(?=[:\s])/g],
  [
    'a name for people',
    /\bExtra (?:extra )?(?:small|large)\b|\bextra (?:small|large)\b(?=[^\n]*(?:size|Size))|(?<=['"*|] ?)(?:Micro|Mini)(?= ?['"*|])|\bX(?:x|s)?(?:small|large)\b|\b(?:X{3,}|x{3,})(?:small|large)\b/gi,
  ],
];
/* `/gi` above also finds the right names, so they are taken out here. */
const RIGHT = /^(?:X{1,2}(?:Small|Large)|x{1,2}(?:small|large))$/;

/** `[{ line, kind, text }]` for the text of one file. */
export function findOldNames(text) {
  return text
    .split('\n')
    .flatMap((words, index) =>
      PATTERNS.flatMap(([kind, pattern]) =>
        [...words.matchAll(pattern)]
          .filter(([found]) => !RIGHT.test(found))
          .map(([found]) => ({ line: index + 1, kind, text: found })),
      ),
    );
}

/* Words that a size prop may have besides the sizes: they say how the part fits, not how large it is. */
const FITS = ['full', 'auto'];
/** The words of a size prop that are not sizes. `props` comes from a manifest. */
export function findOldValues(props = {}) {
  return Object.entries(props).flatMap(([name, { type = '', default: standard = '' }]) => {
    if (!/(^s|S)ize$/.test(name)) return [];
    const values = [...String(type).matchAll(/'([^']+)'/g)].map(([, value]) => value);
    if (!values.length) return [];
    const start = String(standard).replace(/["']/g, '');
    return [...new Set([...values, ...(/^[a-z]+$/.test(start) ? [start] : [])])]
      .filter((value) => ![...SIZES, ...FITS].includes(value))
      .map((value) => `${name}: ${value}`);
  });
}

export function checkFolder(root) {
  const files = execFileSync('git', ['ls-files', '-z'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1e8,
  })
    .split('\0')
    .filter(Boolean);
  return files
    .filter((file) => /\.(tsx?|m?js|json|css|mdx?|txt|ya?ml)$/.test(file) && existsSync(join(root, file)))
    .filter((file) => !ALLOWED_FILES.some(([pattern]) => pattern.test(file)))
    .flatMap((file) => {
      const text = readFileSync(join(root, file), 'utf8');
      const found = findOldNames(text).map(({ line, kind, text: old }) => `${file}:${line}  ${kind}: ${old}`);
      if (!file.endsWith('.manifest.json')) return found;
      return [...found, ...findOldValues(JSON.parse(text).props).map((value) => `${file}  a value of ${value}`)];
    });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const found = checkFolder(process.argv[2] ?? '.');
  for (const line of found) console.error(line);
  console.log(
    found.length
      ? `${found.length} old size names. Use ${SIZES.join(', ')} (decision 0064).`
      : 'Every size has one of the seven names.',
  );
  process.exit(found.length ? 1 : 0);
}
