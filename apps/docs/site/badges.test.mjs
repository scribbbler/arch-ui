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

const SITE = path.join(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(SITE, file), 'utf8');
const list = (folder, end) =>
  fs
    .readdirSync(path.join(SITE, folder), { recursive: true })
    .filter((name) => name.endsWith(end) && !path.basename(name).startsWith('.'))
    .map((name) => path.join(folder, name));

test('the credit says whose drawings these are, in the words of the owner', () => {
  const words =
    "{pictures ? `The badges in ${pictures}` : 'These badges'} are drawn by Uber and used here for now. They aren’t part of Super UI or its license, so please don’t copy them.";
  assert.ok(read('src/components/BadgeCredit.tsx').replace(/\s+/g, ' ').includes(`hasDrawings ? ( <> ${words} </>`));
  assert.match(read('docs/foundations/illustrations.mdx'), /^<BadgeCredit \/>$/m);
});

/** Files with a badge that no single page owns, and the reason that they have no credit. */
const WITHOUT_CREDIT = {
  'src/components/ExampleBadge.tsx': 'The badge itself, under another name.',
  'src/components/BadgeCredit.tsx': 'The credit itself.',
};

/** Pages with a badge, by the name of a file that shows one: [the page, the value of the tab]. */
function findPages(file, pages) {
  const name = path.basename(file, '.tsx');
  if (file.startsWith('src/components/pictures/')) return [['docs/components/index.mdx', '']];
  const [, folder] = file.match(/^src\/(anatomy|pairs|measurements|samples)\//) ?? [];
  if (!folder) return [];
  const isOnPage = (page) =>
    folder === 'samples' ? read(page).includes(`'@site/src/samples/${name}'`) : path.basename(page, '.mdx') === name;
  return pages.filter(isOnPage).map((page) => [page, folder === 'measurements' ? 'specs' : 'usage']);
}

test('the overview says which of its small pictures have a badge', () => {
  const names = list('src/components/pictures', '.tsx')
    .flatMap((file) => read(file).split(/^ {2}(?=['\w-]+: )/m).filter((picture) => picture.includes('<ExampleBadge')))
    .map((picture) => picture.match(/^'?([\w-]+)/)[1])
    .map((page) => read(`docs/components/${page}.mdx`).match(/^title: "?(.+?)"?$/m)[1]);
  const line = read('docs/components/index.mdx').match(/^<BadgeCredit isCaption pictures="(.+)" \/>$/m)?.[1];
  assert.deepEqual(line?.split(/, | and /).sort(), names.sort());
});

test('every tab that shows a badge has the credit, once', () => {
  const pages = list('docs', '.mdx');
  const files = list('src', '.tsx').filter((file) => /from '[./\w]*\/(BadgeIllustration|ExampleBadge)'/.test(read(file)));
  assert.ok(files.length > 15, `only ${files.length} files with a badge`);

  const tabs = new Set();
  for (const file of files) {
    const found = findPages(file, pages);
    if (file in WITHOUT_CREDIT) assert.deepEqual(found, [], `${file} is on a page, so take it off the list`);
    else assert.ok(found.length > 0, `No page is known for ${file}. Add the credit there, or a reason to WITHOUT_CREDIT.`);
    for (const place of found) tabs.add(place.join(' '));
  }
  assert.deepEqual(Object.keys(WITHOUT_CREDIT).filter((file) => !files.includes(file)), [], 'no badge there anymore');

  const missing = [...tabs].filter((place) => {
    const [page, tab] = place.split(' ');
    const text = tab ? (read(page).split(`<TabItem value="${tab}"`)[1]?.split('</TabItem>')[0] ?? '') : read(page);
    return text.match(/^<BadgeCredit\b.* \/>$/gm)?.length !== 1;
  });
  assert.deepEqual(missing, [], 'Put <BadgeCredit isCaption /> once under the first badge on that tab.');
});
