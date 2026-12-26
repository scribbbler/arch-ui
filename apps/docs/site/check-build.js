/**
 * Looks for the folder of the person who made the build. It says who they are and where they
 * work, and it is no use to anyone else.
 *
 * The website checks itself. For another folder: node apps/docs/site/check-build.js FOLDER
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

/** A path as it can stand in a file: plain, on Windows, in a string, or in an address. */
const getSpellings = (folder) => [
  ...new Set([folder, folder.replaceAll('\\', '\\\\'), JSON.stringify(folder).slice(1, -1), encodeURI(folder)]),
];

/** The files in `outDir` that have one of the `folders` in them, such as `main.js: /home/me/project`. */
function findLocalPaths(outDir, folders = [ROOT, os.homedir()]) {
  const spellings = folders.filter((folder) => path.dirname(folder) !== folder).flatMap(getSpellings);
  return fs
    .readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .flatMap((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      const content = fs.readFileSync(file);
      const found = spellings.find((spelling) => content.includes(spelling));
      return found ? [`${path.relative(outDir, file)}: ${found}`] : [];
    });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = findLocalPaths(path.resolve(process.argv[2]));
  if (found.length) process.stderr.write(`These files show a folder of this computer:\n${found.join('\n')}\n`);
  process.exitCode = found.length ? 1 : 0;
}

export { findLocalPaths };
