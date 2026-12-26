import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './components.js';

/** What pages show, and don't import: sizes, colors, status, tests and changes. */
const SOURCES = [
  '.changeset',
  'packages/components/CHANGELOG.md',
  'packages/components/package.json',
  'packages/components/src',
  'packages/components/status.mjs',
  'packages/tokens/build/json/tokens.json',
  'apps/docs/site',
  'apps/docs/src/anatomy',
  'apps/docs/src/measurements',
  'apps/docs/src/pairs',
  'apps/storybook/src',
];

function listFiles(source) {
  const start = path.join(ROOT, source);
  if (!fs.existsSync(start)) return [];
  if (!fs.statSync(start).isDirectory()) return [start];
  return fs
    .readdirSync(start, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('._'))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

/** A short text that changes when one of these files does. Without it, a new build keeps the old sizes on a page. */
export function getSourcesVersion(sources = SOURCES) {
  const hash = createHash('sha256');
  for (const file of sources.flatMap(listFiles).sort()) hash.update(path.relative(ROOT, file)).update(fs.readFileSync(file));
  return hash.digest('hex').slice(0, 16);
}
