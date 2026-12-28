/* Checks the badge illustrations without having them. Run: pnpm test */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { copyBadges, listBadges } from './badges.js';

const { pictures, status } = listBadges(false);
const names = [...pictures, ...status];

function inFolder(run) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'badges-'));
  try {
    return run(path.join(folder, 'from'), path.join(folder, 'to'));
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}
const listCopies = (to) => fs.readdirSync(path.join(to, 'img/badges')).sort();

test('without a folder there are no drawings, and those of an earlier build go away', () =>
  inFolder((from, to) => {
    fs.mkdirSync(path.join(to, 'img/badges'), { recursive: true });
    fs.writeFileSync(path.join(to, 'img/badges/bell.svg'), '<svg/>');
    assert.equal(copyBadges('', to), false);
    assert.deepEqual(listCopies(to), []);
  }));

test('a folder without all drawings stops the build', () =>
  inFolder((from, to) => {
    fs.mkdirSync(from);
    assert.throws(() => copyBadges(from, to), /BADGES_FOLDER has no .*bell/);
  }));

test('only the drawings on the lists are copied, and nothing in them changes', () =>
  inFolder((from, to) => {
    fs.mkdirSync(from);
    /* The names of the files are in the message about what is missing. */
    let files = [];
    try {
      copyBadges(from, to);
    } catch ({ message }) {
      files = message.match(/[\w-]+\.svg/g);
    }
    assert.equal(files.length, names.length);
    for (const file of [...files, 'other.svg']) fs.writeFileSync(path.join(from, file), `<svg><title>${file}</title></svg>\n`);
    assert.equal(copyBadges(from, to), true);
    assert.deepEqual(listCopies(to), names.map((name) => `${name}.svg`).sort());
    const texts = listCopies(to).map((file) => fs.readFileSync(path.join(to, 'img/badges', file), 'utf8'));
    assert.deepEqual(texts.sort(), files.map((file) => `<svg><title>${file}</title></svg>\n`).sort());
  }));

test('the page Illustrations says whose drawings these are, in the words of the owner', () => {
  const text = fs.readFileSync(new URL('../src/samples/illustrations.tsx', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  const words =
    'These badges are drawn by Uber and used here for now. They aren’t part of Super UI or its license, so please don’t copy them.';
  assert.ok(text.includes(`<p> ${words} </p>`));
  const page = fs.readFileSync(new URL('../docs/foundations/illustrations.mdx', import.meta.url), 'utf8');
  assert.match(page, /^<BadgeCredit \/>$/m);
});
