#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Takes the badge illustrations to the workflow that publishes the website, without putting them in this repository.
 * See decision 0070. The archive is one line of text, for the GitHub Actions secret BADGES_ARCHIVE.
 *
 *   node scripts/badges-archive.mjs pack FOLDER FILE     from the private folder into a file outside this repository
 *   node scripts/badges-archive.mjs unpack FOLDER        from the variable BADGES_ARCHIVE into an empty folder
 *
 * It has the files on the lists in apps/docs/site/badges.js and nothing else: no other file, no path, no date. The same
 * files always give the same archive. No message here shows what is in it.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { FILES } from '../apps/docs/site/badges.js';

/** GitHub takes 48 KB for one secret. */
export const LARGEST = 48_000;
/** Far more than all drawings have. It stops a small archive that unpacks into a huge one. */
const MOST_BYTES = 1_000_000;

function checkDrawing(name, text) {
  if (typeof text !== 'string' || !/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/.test(text)) throw new Error(`${name} is not an SVG.`);
  if (/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(text)) throw new Error(`${name} has a script in it.`);
}

export function pack(folder, names = FILES) {
  const drawings = [...names].sort().map((name) => {
    const bytes = readFileSync(join(folder, name));
    const text = bytes.toString('utf8');
    if (!Buffer.from(text).equals(bytes)) throw new Error(`${name} is not plain text.`);
    checkDrawing(name, text);
    return [name, text];
  });
  const archive = gzipSync(JSON.stringify(drawings), { level: 9 });
  archive[9] = 255; // The kind of computer it was made on.
  const text = archive.toString('base64');
  if (text.length >= LARGEST) throw new Error(`The archive has ${text.length} characters. A secret has room for less than ${LARGEST}.`);
  return text;
}

function read(archive) {
  try {
    return JSON.parse(gunzipSync(Buffer.from(archive.trim(), 'base64'), { maxOutputLength: MOST_BYTES }).toString('utf8'));
  } catch {
    /* The message of the error can have a part of the archive in it. */
    throw new Error('BADGES_ARCHIVE is not an archive of badges.');
  }
}

/** Writes nothing at all when something in the archive is wrong. */
export function unpack(archive, folder, names = FILES) {
  const drawings = read(archive);
  if (!Array.isArray(drawings) || !drawings.every((drawing) => Array.isArray(drawing) && drawing.length === 2))
    throw new Error('BADGES_ARCHIVE is not an archive of badges.');
  const found = drawings.map(([name]) => name);
  const missing = names.filter((name) => !found.includes(name));
  if (missing.length) throw new Error(`BADGES_ARCHIVE has no ${missing.join(', ')}.`);
  if (found.length !== names.length) throw new Error(`BADGES_ARCHIVE has ${found.length} files, and only ${names.length} belong in it.`);
  for (const [name, text] of drawings) checkDrawing(name, text);
  if (existsSync(folder) && readdirSync(folder).length) throw new Error('The folder to unpack into is not empty.');
  mkdirSync(folder, { recursive: true });
  for (const [name, text] of drawings) writeFileSync(join(folder, name), text);
  return drawings.length;
}

function run([command, folder, file]) {
  if (command === 'pack' && folder && file) {
    const text = pack(folder);
    writeFileSync(file, text, { mode: 0o600 });
    return `${FILES.length} badges, ${text.length} characters. A secret has room for ${LARGEST}.`;
  }
  if (command === 'unpack' && folder) return `${unpack(process.env.BADGES_ARCHIVE ?? '', folder)} badges unpacked.`;
  throw new Error('Use: pack FOLDER FILE, or unpack FOLDER');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch ({ message }) {
    console.error(message);
    process.exit(1);
  }
}
