import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPageComponents } from './component-groups.js';

const FOLDER = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/examples');
const COMPONENT_IMPORT = /^import \{([^}]*)\} from '(?:\.\.\/)+packages\/components\/src\/([\w-]+)';\n/gm;
const LOOK = /<AppProvider accent="([\w-]+)"(?: density="(\w+)")?>/;
const IMPORT = /^import (?:[^'"]*? from )?'(\.[^']+)';$/gm;

/** Components that another page explains. The rest have a page of their own, or none yet. */
const EXPLAINED_ON = {
  AppProvider: 'get-started/make-it-yours',
  CheckboxGroup: 'components/checkbox',
  CheckboxV2: 'components/checkbox',
  Display: 'foundations/typography',
  Heading: 'foundations/typography',
  Icon: 'foundations/icons',
  Label: 'foundations/typography',
  Paragraph: 'foundations/typography',
  RadioGroup: 'components/radio',
  RadioV2: 'components/radio',
  RangeSlider: 'components/slider',
  TagGroup: 'components/tag',
  VisuallyHidden: 'foundations/screen-readers',
};

const examples = JSON.parse(fs.readFileSync(path.join(FOLDER, 'examples.json'), 'utf8'));
const read = (file) => fs.readFileSync(path.join(FOLDER, file), 'utf8');

/** `../travel/stays` in website/Home.tsx is travel/stays.ts. */
function findFile(from, target) {
  const file = path.posix.join(path.posix.dirname(from), target);
  return ['', '.tsx', '.ts'].map((type) => file + type).find((name) => path.extname(name) && fs.existsSync(path.join(FOLDER, name)));
}

/** An example's own file first, then every file it needs, however deep. */
function listFiles(file, found = new Set()) {
  if (!file || found.has(file)) return found;
  found.add(file);
  for (const [, target] of read(file).matchAll(IMPORT)) if (!target.includes('packages/components')) listFiles(findFile(file, target), found);
  return found;
}

const byName = (a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''));

/** The code as people write it in their own app: one import, from the package. */
function toOwnApp(text) {
  const names = [...text.matchAll(COMPONENT_IMPORT)].flatMap(([, list]) => list.split(',').map((name) => name.trim())).filter(Boolean);
  if (!names.length) return text;
  const line = `import { ${names.sort(byName).join(', ')} } from '@superuikit/components';\n`;
  const block = `import {\n${names.map((name) => `  ${name},\n`).join('')}} from '@superuikit/components';\n`;
  let isFirst = true;
  return text.replace(COMPONENT_IMPORT, () => {
    const own = isFirst ? (line.length > 160 ? block : line) : '';
    isFirst = false;
    return own;
  });
}

/**
 * The examples, read from the files that run on the site, so that the code and the list of
 * components can't fall behind. `folders` are the components an example uses.
 * `look` is what its AppProvider sets on the page, so that the built page can have it from the start.
 */
function readExamples() {
  return examples.map(({ file, ...example }) => {
    const files = [...listFiles(file)];
    const folders = new Set(files.flatMap((name) => [...read(name).matchAll(COMPONENT_IMPORT)].map(([, , folder]) => folder)));
    const [, accent, density] = read(file).match(LOOK) ?? [];
    return {
      ...example,
      look: { accent, density },
      url: `/examples/${example.id}/`,
      folders: [...folders].sort((a, b) => a.localeCompare(b)),
      files: files.map((name) => ({ name, code: toOwnApp(read(name)) })),
    };
  });
}

/** The page about a component, or its file for AI agents when it has no page. */
function findPage(folder, pages) {
  const page =
    pages.find(({ id }) => id === EXPLAINED_ON[folder]) ??
    pages.find(({ id }) => id.startsWith('components/') && getPageComponents(id.split('/')[1]).includes(folder));
  return page ? { name: folder, url: page.url } : { name: folder, file: `/llms/${folder}.txt` };
}

const LANGUAGES = { '.tsx': 'tsx', '.ts': 'ts', '.css': 'css', '.json': 'json' };

/** One file for AI agents, with all the code of an example. */
const createExampleText = ({ title, description, url, folders, files }, siteUrl) =>
  [
    `# Example: ${title}`,
    `${description} A made-up business, with made-up data. See it at ${siteUrl}${url}full-screen/`,
    `Components it uses: ${folders.join(', ')}`,
    'Import @superuikit/tokens/css once, at the top of your app. Then these files work as they are.',
    ...files.map(({ name, code }) => `## ${name}\n\`\`\`${LANGUAGES[path.extname(name)]}\n${code.trimEnd()}\n\`\`\``),
    '',
  ].join('\n\n');

/** One entry for each example in the search. */
const createExampleEntries = () =>
  readExamples().map(({ title, description, url, folders }) => ({
    url,
    title: `${title} example`,
    section: 'Examples',
    description,
    words: 'example, demo, template, travel, screens',
    text: folders.join(' ').toLowerCase(),
  }));

export { FOLDER, createExampleEntries, createExampleText, findPage, readExamples };
