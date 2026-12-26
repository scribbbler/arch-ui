import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPageComponents } from './component-groups.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.join(HERE, '../../..');
const SOURCE = path.join(ROOT, 'packages/components/src');
const STORIES = path.join(ROOT, 'apps/storybook/src');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const isOwnFile = (name) => !name.startsWith('._');
const isFolder = (dir) => fs.existsSync(dir) && fs.statSync(dir).isDirectory();
const listFiles = (dir) => (isFolder(dir) ? fs.readdirSync(dir).filter(isOwnFile) : []);

/** What a manifest calls it, and the word people see. */
const STATUS_LABELS = { deprecated: 'Deprecated', draft: 'Draft', beta: 'Beta', stable: 'Stable' };
const LEAST_READY_FIRST = ['deprecated', 'draft', 'beta', 'stable'];

function readManifest(folder) {
  const file = listFiles(path.join(SOURCE, folder)).find((name) => name.endsWith('.manifest.json'));
  return file && readJson(path.join(SOURCE, folder, file));
}

/** "Stable" promises that nothing breaks. We can only promise that from version 1. */
const hasStableVersion = () =>
  Number(readJson(path.join(ROOT, 'packages/components/package.json')).version.split('.')[0]) >= 1;

/** The status people see for these manifests: that of the least ready one. */
function getStatus(found) {
  if (!found.length) return undefined;
  const least = LEAST_READY_FIRST.find((status) => found.some((manifest) => manifest.status === status));
  if (least === 'stable' && !hasStableVersion()) return STATUS_LABELS.beta;
  return STATUS_LABELS[least] ?? STATUS_LABELS.draft;
}

/** The test file that runs axe on the component, if there is one. */
function findAccessibilityTest(folder) {
  const dir = path.join(SOURCE, folder);
  const main = `${folder}.test.tsx`;
  const file = listFiles(dir)
    .filter((name) => name.endsWith('.test.tsx'))
    .sort((a, b) => Number(b === main) - Number(a === main))
    .find((name) => /\baxe\(/.test(fs.readFileSync(path.join(dir, name), 'utf8')));
  return file && `packages/components/src/${folder}/${file}`;
}

/* Storybook makes an address from the title and the name of a story, in this way. */
const toStoryId = (text) =>
  text
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    /* `OnALightMap` is on-a-light-map, and `XSmall` is x-small. */
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
const toTitleId = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

/** The first story of a component, as `buttons-button--primary`. */
function findStory(folder) {
  const named = `${folder.replaceAll('-', '')}.stories.tsx`.toLowerCase();
  const file = listFiles(STORIES).find((name) => name.toLowerCase() === named);
  if (!file) return undefined;
  const text = fs.readFileSync(path.join(STORIES, file), 'utf8');
  const title = text.match(/^\s*title:\s*(['"])(.*?)\1/m)?.[2];
  const first = text.match(/^export const (\w+)/m)?.[1];
  return title && first && `${toTitleId(title)}--${toStoryId(first)}`;
}

/** Every manifest, with the status people see. */
const readManifests = () =>
  listFiles(SOURCE)
    .map((folder) => readManifest(folder))
    .filter(Boolean)
    .map((manifest) => ({ manifest, status: getStatus([manifest]) }))
    .sort((a, b) => a.manifest.name.localeCompare(b.manifest.name));

/**
 * Everything the site knows about the component on a page, from the code itself.
 * A page can name its components in its front matter: `components: [SkipNav, FocusTrap]`.
 */
function describePage(page, ownFolders) {
  const folders = (ownFolders ?? getPageComponents(page)).filter((folder) => fs.existsSync(path.join(SOURCE, folder)));
  if (!folders.length) return {};
  const tests = folders.map(findAccessibilityTest);
  return {
    names: folders.map((folder) => readManifest(folder)?.name).filter(Boolean),
    status: getStatus(folders.map(readManifest).filter(Boolean)),
    /* All of them have a test, or we don't mention it. */
    accessibilityTest: tests.every(Boolean) ? tests[0] : undefined,
    story: findStory(folders[0]),
  };
}

export { SOURCE, describePage, readManifests };
