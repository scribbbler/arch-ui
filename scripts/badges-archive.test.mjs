/* Checks badges-archive.mjs with drawings made up for it. Run: node --test scripts/badges-archive.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { FILES } from '../apps/docs/site/badges.js';
import { LARGEST, pack, unpack } from './badges-archive.mjs';

const SCRIPT = fileURLToPath(new URL('./badges-archive.mjs', import.meta.url));
const NAMES = ['b.svg', 'a.svg'];
const make = (drawings) => gzipSync(JSON.stringify(drawings)).toString('base64');

function inFolder(run) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'archive-'));
  const [from, to] = [path.join(folder, 'from'), path.join(folder, 'to')];
  fs.mkdirSync(from);
  try {
    return run(from, to);
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}

test('every file comes back as it was, and no other file goes in', () =>
  inFolder((from, to) => {
    for (const name of [...NAMES, '._a.svg', 'other.svg']) fs.writeFileSync(path.join(from, name), `<svg>\r\n  <title>${name} é</title></svg>\n`);
    const archive = pack(from, NAMES);
    assert.match(archive, /^[\w+/=]+$/);
    assert.equal(unpack(`${archive}\n`, to, NAMES), 2);
    assert.deepEqual(fs.readdirSync(to).sort(), ['a.svg', 'b.svg']);
    for (const name of NAMES) assert.ok(fs.readFileSync(path.join(to, name)).equals(fs.readFileSync(path.join(from, name))));
  }));

test('the same files give the same archive, whatever their dates and order are', () =>
  inFolder((from) => {
    for (const name of NAMES) fs.writeFileSync(path.join(from, name), `<svg>${name}</svg>`);
    const first = pack(from, NAMES);
    fs.utimesSync(path.join(from, 'a.svg'), 1, 1);
    assert.equal(pack(from, [...NAMES].reverse()), first);
  }));

test('refuses what does not belong in it, and then writes nothing', () =>
  inFolder((from, to) => {
    const right = [['a.svg', '<svg></svg>'], ['b.svg', '<svg></svg>']];
    const wrong = {
      'one more file': [...right, ['c.svg', '<svg></svg>']],
      'a path': [right[0], ['../b.svg', '<svg></svg>']],
      'the same file twice': [...right, right[0]],
      'a file less': [right[0]],
      'no drawing': [right[0], ['b.svg', '#!/bin/sh']],
      'a script': [right[0], ['b.svg', '<svg><script>1</script></svg>']],
      'something else': { 'a.svg': '<svg></svg>' },
    };
    for (const [name, drawings] of Object.entries(wrong)) assert.throws(() => unpack(make(drawings), to, NAMES), Error, name);
    assert.throws(() => unpack(make([['a.svg', `<svg>${' '.repeat(2_000_000)}</svg>`], right[1]]), to, NAMES), /not an archive/);
    assert.ok(!fs.existsSync(to));
  }));

test('a message never shows what is in the archive', () =>
  inFolder((from, to) => {
    for (const secret of ['c2VjcmV0LXdvcmRz', gzipSync('secret-words {').toString('base64'), make([['secret-words', 'secret-words']])]) {
      const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, 'unpack', to], { env: { ...process.env, BADGES_ARCHIVE: secret }, encoding: 'utf8' });
      assert.equal(status, 1);
      assert.ok(!`${stdout}${stderr}`.includes('secret-words') && !`${stdout}${stderr}`.includes(secret));
    }
  }));

test('an archive too large for a secret is not made', () =>
  inFolder((from) => {
    const noise = Array.from({ length: LARGEST }, (_, index) => ((index * 7919) ** 2 % 36).toString(36)).join('');
    fs.writeFileSync(path.join(from, 'a.svg'), `<svg>${noise}${Buffer.from(Array.from({ length: LARGEST }, () => Math.random() * 256)).toString('base64')}</svg>`);
    assert.throws(() => pack(from, ['a.svg']), /has room for less/);
  }));

test('works from the command line with the files of the website', () =>
  inFolder((from, to) => {
    for (const name of FILES) fs.writeFileSync(path.join(from, name), `<svg>${name}</svg>`);
    const file = path.join(from, 'archive.txt');
    execFileSync(process.execPath, [SCRIPT, 'pack', from, file]);
    execFileSync(process.execPath, [SCRIPT, 'unpack', to], { env: { ...process.env, BADGES_ARCHIVE: fs.readFileSync(file, 'utf8') } });
    assert.deepEqual(fs.readdirSync(to).sort(), [...FILES].sort());
  }));

test('in the workflow only the step that unpacks gets the secret, and never on a command line', () => {
  const text = fs.readFileSync(new URL('../.github/workflows/storybook.yml', import.meta.url), 'utf8');
  assert.deepEqual(text.match(/.*secrets\.BADGES_ARCHIVE.*/g), ['          BADGES_ARCHIVE: ${{ secrets.BADGES_ARCHIVE }}']);
  assert.match(text, /unpack "\$RUNNER_TEMP\/badges"/);
});
