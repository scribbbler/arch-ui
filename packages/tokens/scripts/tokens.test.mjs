import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { accentFromColor, accentToCSS } from './accent-from-color.mjs';
import { contrast, distance, parse, seenWith, toHex, toOklch } from './color.mjs';

/* These read the committed build, so they also fail when someone forgets to rebuild. */
const read = (path) => readFileSync(new URL(`../build/${path}`, import.meta.url), 'utf8');
const tokens = JSON.parse(read('json/tokens.json'));
const css = read('css/tokens.css');

/** Selector -> declarations, for every rule outside @media. Rules with the same selector are joined. */
const rules = new Map();
for (const [, selector, body] of css.split('@media')[0].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const key = selector.replace(/\s+/g, ' ').trim();
  const found = rules.get(key) ?? new Map();
  for (const [, name, value] of body.matchAll(/--([\w-]+): ([^;]*);/g)) found.set(name, value);
  rules.set(key, found);
}
const rule = (selector) => {
  const found = rules.get(selector);
  assert.ok(found, `No rule for ${selector}`);
  return found;
};
const EVERY_MODE = ':root, [data-theme], .dark, [data-accent], [data-density]';

test('every token has a layer, and is in the stylesheet', () => {
  for (const [name, token] of Object.entries(tokens)) {
    assert.match(token.layer, /^(primitive|semantic|component)$/, name);
    assert.ok(rule(':root').has(name), `${name} is missing from :root`);
  }
});

test('every var() points to a token that exists', () => {
  for (const [, name] of css.matchAll(/var\(--([\w-]+)/g)) {
    assert.ok(name in tokens || /^on-(light|dark)$/.test(name), name);
  }
});

test('a token that points to another one is repeated wherever a mode can start', () => {
  const repeated = rule(EVERY_MODE);
  const sized = rule('[data-density="compact"]');
  const dark = rule('[data-theme="dark"], .dark');
  for (const [name, value] of rule(':root')) {
    /* Density sets its own sizes. Repeating them here would undo compact. */
    if (value.startsWith('var(')) assert.equal(repeated.has(name), !sized.has(name) && !dark.has(name), name);
  }
});

test('dark has shadows of its own, and light gets its own back in a light part', () => {
  const names = [...rule('[data-theme="dark"], .dark').keys()].filter((name) => name.startsWith('shadow-'));
  assert.ok(names.length > 0);
  for (const name of names) {
    assert.equal(rule('[data-theme="light"]').get(name), rule(':root').get(name), name);
    assert.ok(tokens[name].dark?.$value, `${name} has a dark value in the JSON`);
  }
  assert.match(tokens['dialog-shadow'].dark.$value, /^0 0 0 1px/, 'a dialog has an edge');
});

test('a semantic token follows its primitive, so overriding the older name still works', () => {
  const root = rule(':root');
  for (const [name, link] of Object.entries({
    'spacing-component-medium': 'spacing-12', 'radius-component-medium': 'radius-medium', 'border-width-focus': 'border-width-medium',
    'motion-semantic-duration-fast': 'motion-duration-fast', 'typography-family-body': 'typography-family-sans',
  })) {
    assert.equal(root.get(name), `var(--${link})`);
    /* A size that density changes follows in a section that sets its density. */
    const section = rule('[data-density="comfortable"]').get(name) ?? rule(EVERY_MODE).get(name);
    assert.equal(section, `var(--${link})`, `${name} in a section`);
  }
  for (const [name, token] of Object.entries(tokens)) {
    if (token.layer === 'semantic' && token.$type !== 'color') assert.match(root.get(name), /^var\(--/, name);
  }
});

test('a button of your own changes under the pointer and when pressed', () => {
  const at = (name, theme) => (theme === 'dark' && tokens[name].dark?.hex) || tokens[name].hex;
  for (const theme of ['light', 'dark']) {
    const [rest, hover, active] = ['', '-hover', '-active'].map((state) => at(`color-action-primary${state}`, theme));
    assert.ok(distance(rest, hover) >= 0.03, `${theme} hover`);
    assert.ok(distance(hover, active) >= 0.03, `${theme} pressed`);
    for (const back of [rest, hover, active]) assert.ok(contrast(at('color-action-primary-text', theme), back) >= 4.5, `${theme} text on ${back}`);
  }
});

test('the contrast check fails when an exception gets worse', () => {
  const folder = mkdtempSync(join(tmpdir(), 'superui-tokens-'));
  const run = () => spawnSync(process.execPath, [fileURLToPath(new URL('./check-contrast.mjs', import.meta.url)), '--tokens', folder], { encoding: 'utf8' });
  try {
    cpSync(new URL('../src', import.meta.url), folder, { recursive: true });
    assert.equal(run().status, 0);
    const file = join(folder, 'primitive/color.json');
    const colors = JSON.parse(readFileSync(file, 'utf8'));
    /* The see-through layer of a pressed button in dark, a little stronger */
    colors.color['white-alpha']['150'].$value = 'rgba(255, 255, 255, 0.16)';
    writeFileSync(file, JSON.stringify(colors));
    const { status, stdout } = run();
    assert.equal(status, 1);
    assert.match(stdout, /delete button, hover and pressed/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('a visited link can be read on the page and on a card, in light and dark', () => {
  const at = (name, theme) => (theme === 'dark' && tokens[name].dark?.hex) || tokens[name].hex;
  for (const theme of ['light', 'dark']) for (const back of ['color-background-default', 'color-surface-raised']) {
    assert.ok(contrast(at('color-text-link-visited', theme), at(back, theme)) >= 4.5, `${theme} on ${back}`);
  }
});

/* It once had the gray of a card in dark mode, and looked like plain text there. */
test('a second button shows its shape on every surface', () => {
  const at = (name, theme) => (theme === 'dark' && tokens[name].dark?.hex) || tokens[name].hex;
  for (const theme of ['light', 'dark']) {
    for (const back of ['color-background-default', 'color-surface-raised', 'color-surface-overlay']) {
      assert.ok(contrast(at('color-action-secondary', theme), at(back, theme)) >= 1.1, `${theme} on ${back}`);
    }
  }
  assert.equal(at('color-action-secondary', 'light').toLowerCase(), '#f3f3f3');
});

test('light and dark change the same tokens, so they can be nested', () => {
  const names = (map) => [...map.keys()].filter((name) => !name.startsWith('on-')).sort();
  assert.deepEqual(names(rule('[data-theme="light"]')), names(rule('[data-theme="dark"], .dark')));
  assert.deepEqual(names(rule('[data-density="comfortable"]')), names(rule('[data-density="compact"]')));
});

test('all six accents set the same 18 light and 18 dark values', () => {
  const names = [...rule('[data-accent="black"], [data-own-accent="black"]').keys()].sort();
  assert.equal(names.length, 36);
  for (const accent of ['blue', 'purple', 'magenta', 'teal', 'green']) {
    assert.deepEqual([...rule(`[data-accent="${accent}"], [data-own-accent="${accent}"]`).keys()].sort(), names, accent);
  }
});

test('an accent for one element changes the colors of an accent, and nothing else', () => {
  const own = rule('[data-own-accent]');
  for (const name of ['color-action-primary', 'color-accent-subtle', 'color-border-focus', 'button-spinner-primary', 'progress-bar-fill']) {
    assert.ok(own.has(name), name);
  }
  /* A theme's corners, sizes and fonts stay. */
  assert.deepEqual([...own.keys()].filter((name) => tokens[name].$type !== 'color'), []);
  for (const name of ['color-text-default', 'color-action-secondary']) assert.ok(!own.has(name), name);
});

test('a section inside a picture can start its own theme or accent', () => {
  const reset = new Set([...rule(EVERY_MODE).keys(), ...rule('[data-theme="light"]').keys()]);
  for (const name of rule('[data-on-photo]').keys()) assert.ok(reset.has(name), name);
});

test('reduced motion stops transitions, but keeps the wait before something opens', () => {
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /--motion-semantic-duration-normal: 0ms/);
  assert.doesNotMatch(reduced, /delay/);
});

test('every color has a hex value for tools that cannot read other formats', () => {
  for (const [name, token] of Object.entries(tokens)) {
    if (token.$type !== 'color') continue;
    assert.match(token.hex, /^#([0-9A-F]{6}|[0-9A-F]{8})$/, name);
    if (token.dark) assert.match(token.dark.hex, /^#([0-9A-F]{6}|[0-9A-F]{8})$/, name);
  }
});

test('colors survive a trip through OKLCH', () => {
  for (const color of ['#276EF1', '#DE1135', '#0E8345', '#161616', '#FFFFFF']) assert.equal(toHex(toOklch(color)), color);
  assert.throws(() => parse('not a color'));
  assert.equal(toHex('hsl(210 80 40)'), toHex('hsl(210, 80%, 40%)'));
  for (const color of ['hsl(210 80% 40%)', 'hsl(-150 80% 40%)', 'hsl(-510deg 80% 40%)', 'hsl(570 80% 40%)']) assert.equal(toHex(color), '#1466B8', color);
  assert.throws(() => parse('hsl(0.5turn 80% 40%)'));
});

test('a brand color becomes a full accent that can be read', () => {
  for (const color of ['#7A1FA2', '#FFD400', '#0B0B0B']) {
    const accent = accentFromColor(color);
    assert.equal(accent.light.fill, color);
    for (const [theme, page] of [['light', '#FFFFFF'], ['dark', '#161616']]) {
      const { fill, text, focus } = accent[theme];
      assert.ok(contrast(accent[theme]['fill-text'], fill) >= 4.5, `${color} ${theme} fill`);
      assert.ok(contrast(text, page) >= 4.5, `${color} ${theme} text`);
      assert.ok(contrast(focus, page) >= 3, `${color} ${theme} focus`);
    }
  }
  const names = [...accentToCSS(accentFromColor('#7A1FA2')).matchAll(/--([\w-]+):/g)].map((match) => match[1]).sort();
  assert.deepEqual(names, [...rule('[data-accent="black"], [data-own-accent="black"]').keys()].sort());
});

test('chart colors stay apart with common kinds of color blindness, in light and dark', () => {
  const hexOf = (name, theme) => (theme === 'dark' && tokens[name].dark?.hex) || tokens[name].hex;
  const far = (names, theme, kind) =>
    Math.min(...names.flatMap((a, i) => names.slice(i + 1).map((b) => {
      const [x, y] = [a, b].map((name) => hexOf(name, theme)).map((hex) => (kind ? seenWith(hex, kind) : hex));
      return distance(x, y);
    })));
  const categories = Array.from({ length: 8 }, (_, i) => `color-chart-category-${i + 1}`);
  const steps = Array.from({ length: 5 }, (_, i) => `color-chart-scale-${i + 1}`);
  const ways = ['color-chart-above', 'color-chart-below'];
  for (const theme of ['light', 'dark']) {
    assert.ok(far(categories, theme) >= 0.15, `${theme}: every two groups, ${far(categories, theme)}`);
    for (const kind of ['protan', 'deutan', 'tritan']) {
      assert.ok(far(categories, theme, kind) >= 0.075, `${theme} ${kind}: every two groups, ${far(categories, theme, kind)}`);
      assert.ok(far(ways, theme, kind) >= 0.2, `${theme} ${kind}: up and down, ${far(ways, theme, kind)}`);
    }
    for (let i = 1; i < steps.length; i++) assert.ok(far(steps.slice(i - 1, i + 1), theme) >= 0.06, `${theme}: scale step ${i}`);
  }
});
