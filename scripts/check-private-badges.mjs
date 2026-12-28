#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Fails when a badge illustration of someone else is in this repository, in a package or in a list of commits.
 * They are only on the website, see decision 0070. private-badges.json has a fingerprint of every shape, not the shape.
 *
 *   node scripts/check-private-badges.mjs                      all files here, and what the packages were built into
 *   node scripts/check-private-badges.mjs --commits A..B       everything in these commits, before a push or a bundle
 *   node scripts/check-private-badges.mjs --folder DIR         a folder, such as a website that has to be without them
 *   node scripts/check-private-badges.mjs --learn DIR          makes the fingerprints again, from the SVG files in DIR
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIST = fileURLToPath(new URL('./private-badges.json', import.meta.url));
/** Shorter shapes, such as a small square, can be in any drawing. */
const SHORTEST = 28;
const SHAPE = new RegExp(`(?<![\\w.])[Mm]?[\\s,]*[-+.\\d][-+.,\\d\\sMmLlHhVvCcSsQqTtAaZzEe]{${SHORTEST - 2},}`, 'g');
const BINARY = /\.(png|jpe?g|webp|gif|ico|woff2?|ttf|zip|gz|tgz)$/i;

/* The same shape with other spaces or commas has the same fingerprint. */
const getFingerprint = (shape) => createHash('sha256').update(shape.replace(/[\s,]+/g, ' ').replace(/ ?([a-z]) ?/gi, '$1').trim()).digest('hex').slice(0, 20);

/** The text as it is, and as it was before it went into an address. */
function* readTexts(text) {
  yield text;
  if (/%3[Cc]svg|%22/.test(text)) yield text.replace(/%[\da-f]{2}/gi, (code) => String.fromCharCode(parseInt(code.slice(1), 16)));
  for (const [, code] of text.matchAll(/data:image\/svg\+xml;base64,([\w+/=]+)/g)) yield Buffer.from(code, 'base64').toString('utf8');
}

export const listFingerprints = (text) => [
  ...new Set([...readTexts(text)].flatMap((part) => part.replace(/\\[ntr]/g, ' ').match(SHAPE) ?? []).filter((shape) => shape.trim().length >= SHORTEST).map(getFingerprint)),
];

/** `files` is a list of `[name, text]`. */
export const findPrivate = (files, known) => {
  const names = new Set(known);
  return [...files].filter(([, text]) => listFingerprints(text).some((print) => names.has(print))).map(([name]) => name);
};

const git = (...args) => execFileSync('git', args, { maxBuffer: 1e9 });
const read = (file) => [file, readFileSync(file, 'utf8')];
const listFolder = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !BINARY.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

function* readHere() {
  const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard').toString().split('\0');
  const packages = readdirSync('packages').flatMap((name) => ['dist', 'build'].map((folder) => join('packages', name, folder)));
  const built = packages.filter((folder) => existsSync(folder)).flatMap(listFolder);
  for (const file of new Set([...files, ...built])) if (file && !BINARY.test(file) && existsSync(file)) yield read(file);
}

function* readCommits(range) {
  for (const line of git('rev-list', '--objects', range).toString().split('\n')) {
    const [id, ...name] = line.split(' ');
    const file = name.join(' ');
    if (!file || BINARY.test(file) || git('cat-file', '-t', id).toString().trim() !== 'blob') continue;
    yield [`${file} (${id.slice(0, 8)})`, git('cat-file', 'blob', id).toString()];
  }
}

function run([option, value]) {
  if (option === '--learn') {
    const files = readdirSync(value).filter((file) => /^[^.].*\.svg$/.test(file));
    const prints = new Set(files.flatMap((file) => listFingerprints(readFileSync(join(value, file), 'utf8'))));
    writeFileSync(LIST, `${JSON.stringify([...prints].sort(), null, 2)}\n`);
    console.log(`${prints.size} fingerprints from ${files.length} files.`);
    return 0;
  }
  const texts = option === '--commits' ? readCommits(value) : option === '--folder' ? listFolder(value).map(read) : readHere();
  const files = [...texts];
  const found = findPrivate(files, JSON.parse(readFileSync(LIST, 'utf8')));
  for (const name of found) console.error(`${name}  has a badge illustration that is not ours`);
  console.log(found.length ? `${found.length} of ${files.length} files. These drawings may not be here (decision 0070).` : `${files.length} files, none with a private badge.`);
  return found.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(run(process.argv.slice(2)));
