import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => JSON.parse(fs.readFileSync(path.join(HERE, '../../../packages', file), 'utf8'));

/** The choice that the homepage changes, and what it may point to. */
const CORNER = {
  semantic: 'radius-component-md',
  primitives: ['radius-none', 'radius-sm', 'radius-md', 'radius-lg', 'radius-2xl'],
};

/** Text on its background, as people see it in light mode. */
const PAIRS = [
  { label: 'Main text', text: 'color-text-default', background: 'color-background-default' },
  { label: 'Quiet text', text: 'color-text-subtle', background: 'color-background-default' },
  { label: 'Main button', text: 'color-accent-fill-text', background: 'color-accent-fill' },
  { label: 'Error message', text: 'color-feedback-danger-text', background: 'color-feedback-danger-bg' },
];

/** `{radius.md}` is another way to write `radius-md`. */
const toName = (original = '') => original.replace(/^\{(.+)\}$/, '$1').replaceAll('.', '-');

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

const readSources = () => ({
  tokens: read('tokens/build/json/tokens.json'),
  icons: read('icons/dist/catalogue.json'),
});

/** What the homepage says about Super UI, counted from the pages, the icons and the tokens. */
export function createHomeData(pages, components, { tokens, icons } = readSources()) {
  const getToken = (name) => {
    if (!tokens[name]) throw new Error(`The homepage shows ${name}, but there is no such token.`);
    return tokens[name];
  };
  const isFollower = ([, { layer, original }]) => layer === 'component' && toName(original) === CORNER.semantic;
  return {
    components: components.length,
    tested: components.filter(({ accessibilityTest }) => accessibilityTest).length,
    icons: icons.length,
    /* The ones about AI need more words than a link has. */
    patterns: pages.filter(({ id }) => /^patterns\/(?!ai-)/.test(id)).map(({ title, url }) => ({ title, url })),
    corner: {
      semantic: CORNER.semantic,
      start: toName(getToken(CORNER.semantic).original),
      primitives: CORNER.primitives.map((name) => ({ name, value: getToken(name).$value })),
      followers: Object.entries(tokens)
        .filter(isFollower)
        .map(([name]) => name),
    },
    contrast: PAIRS.map((pair) => ({
      ...pair,
      ratio: getContrast(getToken(pair.text).$value, getToken(pair.background).$value),
    })),
  };
}
