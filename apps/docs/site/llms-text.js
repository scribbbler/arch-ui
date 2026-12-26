import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const FILE = path.join(HERE, '../../../llms.txt');

const toLine = (siteUrl) => ({ title, url, description }) =>
  `- [${title}](${siteUrl}${url}): ${description}`;

/**
 * The text guide for AI agents: llms.txt from the top of the repo, and a list of the pages on
 * this site. The list is made from the pages, so it is never behind.
 */
function createLlmsText(pages, components, siteUrl) {
  const line = toLine(siteUrl);
  const inFolder = (folder) => pages.filter(({ id }) => id.startsWith(`${folder}/`)).map(line);
  return [
    fs.readFileSync(FILE, 'utf8').trimEnd(),
    '## Pages on this site',
    'Add `?tab=build` to the address of a page to open the tab with code, props and rules.',
    '### Get started',
    inFolder('get-started').join('\n'),
    '### Foundations',
    inFolder('foundations').join('\n'),
    '### Components',
    components.map(line).join('\n'),
    '### Patterns',
    inFolder('patterns').join('\n'),
    '',
  ].join('\n\n');
}

export { createLlmsText };
