import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readManifests } from './components.js';
import { createExampleText, readExamples } from './examples.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const FILE = path.join(HERE, '../../../llms.txt');
const TOKENS = path.join(HERE, '../../../packages/tokens/build/json/tokens.json');

/** The tokens people need most, by what they are for. The rest is in tokens.txt. */
const MAIN_TOKENS = [
  ['Text and icons', /^color-(text|icon)-/],
  ['Backgrounds and surfaces', /^color-(background|surface)-/],
  ['Borders', /^(color-border|border-width)-/],
  ['Accent, the color of main actions', /^color-accent-(?!light-|dark-)/],
  ['Messages', /^color-feedback-/],
  ['Space inside and between parts', /^spacing-(component|inline|layout)-/],
  ['Corners', /^radius-/],
  ['Shadows', /^shadow-/],
  ['Movement', /^motion-/],
  ['Fonts', /^typography-family-/],
];

const readTokens = () => JSON.parse(fs.readFileSync(TOKENS, 'utf8'));
const listTokens = (tokens) => Object.entries(tokens).filter(([, { layer }]) => layer === 'semantic');

/** `spacing-component-large` stays as it is. The sizes of text are one line for each group. */
function getMainTokens(tokens) {
  const names = listTokens(tokens).map(([name]) => name);
  const lines = MAIN_TOKENS.map(([label, pattern]) => `- ${label}: ${names.filter((name) => pattern.test(name)).join(', ')}`);
  const styles = names.flatMap((name) => name.match(/^typography-scale-(.+)-font-size$/)?.[1] ?? []);
  return [
    ...lines,
    `- Sizes of text: typography-scale-{style}-font-size, -line-height, -font-weight and -letter-spacing. Styles: ${styles.join(', ')}`,
  ].join('\n');
}

/** Every token of the middle layer, with its value in light mode. */
const createTokensText = () =>
  [
    '# Tokens of Super UI',
    'Use them in CSS as var(--name). Each has its value in light mode. Some change in dark mode, with an accent or with the compact density.',
    listTokens(readTokens())
      .map(([name, { $value }]) => `- ${name}: ${typeof $value === 'object' ? JSON.stringify($value) : $value}`)
      .join('\n'),
    '',
  ].join('\n\n');

const isPlain = (value) => value === null || typeof value !== 'object';
const isProp = (value) => !isPlain(value) && typeof value.type === 'string';

/** `size: 'small' | 'large'. Default: small. How tall it is.` */
function toPropLine(name, { type, default: start, required, description }) {
  const hasDefault = start !== undefined && start !== 'undefined';
  return [`${name}: ${type}.`, required && 'Required.', hasDefault && `Default: ${start}.`, description].filter(Boolean).join(' ');
}

/** Writes any part of a manifest as a list, however deep it goes. */
function toList(value, indent = '') {
  if (isPlain(value)) return `${indent}- ${value}`;
  const entries = Array.isArray(value) ? value.map((item) => [undefined, item]) : Object.entries(value);
  return entries
    .map(([key, item]) => {
      if (isProp(item) && (key ?? item.name)) return `${indent}- ${toPropLine(key ?? item.name, item)}`;
      if (isPlain(item)) return `${indent}- ${key === undefined ? '' : `${key}: `}${item}`;
      /* A component can also have a prop that is called `name` or `description`. */
      const words = ['name', 'description'].filter((word) => typeof item[word] === 'string');
      const label = [key, ...words.map((word) => item[word])].filter(Boolean).join(': ');
      const inside = Array.isArray(item) ? item : Object.fromEntries(Object.entries(item).filter(([word]) => !words.includes(word)));
      if (!label) return toList(inside, indent);
      return [`${indent}- ${label}`, ...(Object.keys(inside).length ? [toList(inside, `${indent}  `)] : [])].join('\n');
    })
    .join('\n');
}

const PARTS = [
  ['props', 'Props'],
  ['subcomponents', 'Other parts'],
  ['subComponents', 'Other parts'],
  ['components', 'Other parts'],
  ['hooks', 'Hooks'],
  ['context', 'Context'],
  ['helpers', 'Helpers'],
  ['snackbarProviderProps', 'Props of SnackbarProvider'],
  ['toastProviderProps', 'Props of ToastProvider'],
  ['sizes', 'Sizes'],
  ['tokens', 'Tokens it uses'],
];

/** Everything an agent needs to use one component, from its manifest. */
function createComponentText({ manifest, status }, pageUrl) {
  const { name, description, usage = {} } = manifest;
  const dont = usage.dont ?? usage.doNot;
  const sections = PARTS.flatMap(([key, title]) => {
    /* A few manifests keep their token names one step deeper. */
    const value = key === 'tokens' ? (manifest.tokens?.used ?? manifest.tokens) : manifest[key];
    if (!value || !Object.keys(value).length) return [];
    const isNames = Array.isArray(value) && value.every(isPlain);
    return [`## ${title}\n${isNames ? value.join(', ') : toList(value)}`];
  });
  return [
    `# ${name}`,
    description,
    [`Status: ${status}`, pageUrl && `Page with examples: ${pageUrl}?tab=code`].filter(Boolean).join('\n'),
    ...sections,
    usage.do && `## Do\n${toList(usage.do)}`,
    dont && `## Do not\n${toList(dont)}`,
    '',
  ]
    .filter((part) => part !== undefined)
    .join('\n\n');
}

const toKey = (name) => name.replaceAll('-', '').toLowerCase();

/** The guide without the parts that this site knows better: the components. */
function readGuide() {
  const [intro, ...sections] = fs.readFileSync(FILE, 'utf8').trimEnd().split(/\n(?=## )/);
  const isList = (section) => /^## (Components|Foundations|Do not)\b/.test(section);
  const lines = sections.filter((section) => section.startsWith('## Components')).join('\n');
  return {
    intro: [intro, ...sections.filter((section) => !isList(section))].map((part) => part.trim()).join('\n\n'),
    doNot: sections.find((section) => section.startsWith('## Do not')),
    sentences: new Map([...lines.matchAll(/^([\w-]+) — (.+)$/gm)].map(([, name, text]) => [toKey(name), text])),
  };
}

/**
 * The files for AI agents, as `{ 'llms.txt': text, … }`. The guide itself is llms.txt at the top
 * of the repo. The rest comes from the pages, the manifests and the tokens, so it is never behind.
 */
function createLlmsFiles(pages, siteUrl) {
  const { intro, doNot, sentences } = readGuide();
  const manifests = readManifests();
  const pageOf = (name) => pages.find(({ frontMatter }) => frontMatter.component_names?.includes(name));
  const inFolder = (folder) =>
    pages
      .filter(({ id }) => id.startsWith(`${folder}/`))
      .map(({ title, url, description }) => `- [${title}](${siteUrl}${url}): ${description}`)
      .join('\n');

  const components = manifests.map(({ manifest: { name, description }, status }) => {
    const sentence = sentences.get(toKey(name)) ?? description;
    return `- [${name}](${siteUrl}/llms/${name}.txt) (${status}): ${sentence}`;
  });

  const examples = readExamples();

  const guide = [
    intro,
    '## Components\nOpen the file of a component before you use it. It has the props, the values they take, the sizes and the tokens. These files are made from the code.',
    components.join('\n'),
    `## Main tokens\nIn CSS, write var(--name). In a prop that takes a token, write the name alone. [All tokens with their values](${siteUrl}/llms/tokens.txt)`,
    getMainTokens(readTokens()),
    `## Examples\nWhole screens made with Super UI, with all their code. Read one before you build something like it.\n${examples
      .map(({ id, title, description }) => `- [${title}](${siteUrl}/llms/examples/${id}.txt): ${description}`)
      .join('\n')}`,
    `## Pages on this site\nEvery component has a page too, with live examples. All of them: ${siteUrl}/components/\nAdd ?tab=code to the address of a page for the tab with code.`,
    ...['Get started', 'Foundations', 'Patterns'].map((label) => `### ${label}\n${inFolder(label.toLowerCase().replace(' ', '-'))}`),
    doNot,
    '',
  ].join('\n\n');

  const files = { 'llms.txt': guide, 'llms/tokens.txt': createTokensText() };
  for (const component of manifests) {
    const page = pageOf(component.manifest.name);
    files[`llms/${component.manifest.name}.txt`] = createComponentText(component, page && siteUrl + page.url);
  }
  for (const example of examples) files[`llms/examples/${example.id}.txt`] = createExampleText(example, siteUrl);
  return files;
}

export { createLlmsFiles };
