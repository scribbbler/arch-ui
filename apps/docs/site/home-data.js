import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => JSON.parse(fs.readFileSync(path.join(HERE, '../../../packages', file), 'utf8'));

function getLight(hex) {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast of two colors, as WCAG counts it. Rounded down, so it never looks better than it is. */
export function getContrast(first, second) {
  const [light, dark] = [getLight(first), getLight(second)].sort((a, b) => b - a);
  return Math.floor(((light + 0.05) / (dark + 0.05)) * 10) / 10;
}

/** What the homepage says about Super UI, counted from the pages and the icons. */
export function createHomeData(components, icons = read('icons/dist/catalogue.json')) {
  return { components: components.length, icons: icons.length };
}
