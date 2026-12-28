/** The values of our tokens in light, in dark and in the compact density, for the pages about styles. */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './components.js';

const BUILD = path.join(ROOT, 'packages/tokens/build');
const TOKENS = JSON.parse(fs.readFileSync(path.join(BUILD, 'json/tokens.json'), 'utf8'));

/** The JSON has no compact values. The CSS sets them in one rule, and other tokens point to those. */
function readCompact() {
  const css = fs.readFileSync(path.join(BUILD, 'css/tokens.css'), 'utf8');
  const readRule = (selector) => {
    const start = css.indexOf(`\n${selector} {`);
    if (start < 0) throw new Error(`tokens.css has no rule for ${selector}`);
    return Object.fromEntries([...css.slice(start, css.indexOf('\n}', start)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
  };
  const rules = { ...readRule(':root'), ...readRule('[data-density="compact"]') };
  const fillIn = (value) => value.replace(/var\(--([\w-]+)\)/g, (_, name) => fillIn(rules[name]));
  return Object.fromEntries(Object.entries(rules).map(([name, value]) => [name, fillIn(value)]));
}

const VALUES = {
  light: Object.fromEntries(Object.entries(TOKENS).map(([name, token]) => [name, token.$value])),
  dark: Object.fromEntries(Object.entries(TOKENS).map(([name, token]) => [name, token.dark?.$value ?? token.$value])),
  compact: readCompact(),
};

const hasToken = (name) => name in TOKENS;

/** `mode` is light, dark or compact. */
function getValue(name, mode = 'light') {
  if (!(name in VALUES[mode])) throw new Error(`there is no token ${name}`);
  return String(VALUES[mode][name]);
}

/** Writes a value the way the pages do. */
function writeValue(value) {
  const [, red, green, blue, alpha] = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/) ?? [];
  const name = { '255,255,255': 'White', '0,0,0': 'Black' }[[red, green, blue]];
  if (alpha === '0') return 'None';
  if (alpha && name) return `${name}, ${Math.round(alpha * 100)}%`;
  if (value === '0 0 0 0 rgba(0, 0, 0, 0)') return 'No shadow';
  return value.startsWith('#') ? value.toUpperCase() : value;
}

export { getValue, hasToken, writeValue };
