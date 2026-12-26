#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Keeps examples plain. Stories, tests and manifests show short, everyday product moments, such
 * as an order, a file or a team, and never the world of a pottery studio they once used. The
 * pages, pictures and examples of the docs site count too.
 * The words are in FORBIDDEN. `node scripts/check-examples.mjs` looks through every tracked file
 * of the folders below. Pass other folders to look there instead.
 *
 * It also makes the text files for AI agents, `llms.txt` and `llms/Button.txt`, the way the docs
 * site does, and looks through those. They come from the manifests and the tokens, so build the
 * tokens first. Titles of docs pages are the only part that is left out.
 *
 * Not checked: decision records and changelogs, because they are history.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLlmsFiles } from '../apps/docs/site/llms-text.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FOLDERS = ['packages', 'apps/docs', 'apps/storybook', '.changeset', 'README.md', 'llms.txt'];
const SKIPPED = /(^|\/)(CHANGELOG\.md|decisions\/)|\.(png|jpe?g|gif|webp|ico|woff2?)$/;

/* A word also counts inside a name in code, such as `clayOptions` or `StudioHelper`. */
const FORBIDDEN = [
  'kilns?', 'glaz(?:e|es|ed|ing)', 'clays?', 'firings?', 'raku', 'bisque', 'vases?', 'mugs?', 'bowls?', 'pots?', 'teapots?',
  'potter(?:y|s)?', 'studios?', 'stoneware', 'earthenware', 'porcelain', 'terracotta', 'celadon', 'tenmoku', 'shino', 'kaolin',
  'bone china', 'hand ?building', 'wheel throwing', 'kiln ?street',
].join('|');
/* "Wheel" is fine for a mouse or a picker that spins, so only these uses of it count. */
const WHEEL = /\b(?:book|hold|confirm|held) (?:a |your |my )?wheels?\b(?! event)|["'`>]wheel["'`<] label=|label[=:] ?["']wheel\b/gi;
/* Names that hold one of the words, and mean something else. */
const ALLOWED = /\b(?:(?:visual|android|tokens)[- ]studio)\b/gi;

/** Splits `clayOptions` and `Clay_Options`, so that a part of a name counts as a word. */
const open = (line) => line.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ');

/** Every forbidden word in a text, with its line. */
export function findWords(text) {
  const found = [];
  text.split('\n').forEach((raw, index) => {
    const line = open(raw).replace(ALLOWED, '');
    const words = [...line.matchAll(new RegExp(`\\b(?:${FORBIDDEN})\\b`, 'gi')), ...line.matchAll(WHEEL)];
    for (const [word] of words) found.push({ line: index + 1, word });
  });
  return found;
}

const report = (file, text) => findWords(`${file}\n${text}`).map(({ line, word }) => `${file}${line > 1 ? `:${line - 1}` : ''}  ${word}`);

/** The words in the files for AI agents. A fix belongs in the manifest or in llms.txt. */
export function checkAgentFiles(files = createLlmsFiles([], 'https://example.com')) {
  return Object.entries(files).flatMap(([file, text]) => report(`generated ${file}`, text));
}

export function checkFiles(folders = FOLDERS) {
  const files = execFileSync('git', ['ls-files', '-z', '--', ...folders], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
  return files.split('\0').filter((file) => file && !SKIPPED.test(file)).flatMap((file) => report(file, readFileSync(join(root, file), 'utf8')));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = [...checkFiles(process.argv.length > 2 ? process.argv.slice(2) : undefined), ...checkAgentFiles()];
  if (problems.length) {
    console.error(`${problems.join('\n')}\n\n${problems.length} words from the old pottery examples. Use an everyday example, such as an order, a file or a team.`);
    process.exitCode = 1;
  } else {
    console.log('Examples are plain: no words from the old pottery examples.');
  }
}
