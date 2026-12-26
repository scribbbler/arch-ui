#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Fails when a minifier changes what the component styles do. Run from the repo root:
 *
 *   node scripts/check-minified-css.mjs
 *
 * A minifier joins rules that say the same thing, such as every `opacity: 1`, and that moves some of them. If a
 * style only wins because it comes later in the file, it can then lose: the panel is there, but nobody sees it.
 * So this minifies all component styles together, with the settings of the docs site, and compares every two rules
 * that can be on one element and set one property with the same weight. Their order must stay.
 *
 * To fix a finding, make the two rules not overlap: write `.panel:not(.panel--visible) { opacity: 0 }` alone,
 * instead of a hidden `.panel` and a visible `.panel--visible`.
 *
 * A minifier also joins the sides of one property: `padding-inline: var(--x); padding-block: var(--y)` becomes
 * `padding: var(--y) var(--x)`. If an app sets only one of the two, the browser then drops both. So a value that is
 * joined from several declarations must not have a custom property that can be missing.
 *
 * To fix that, end every one of them with a value: `var(--x, 0)`.
 *
 * It only uses packages that the docs site already installs.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readTokens } from './check-tokens.mjs';

/* The docs site has the minifier, through Docusaurus. */
const docs = createRequire(resolve('apps/docs/package.json'));
const docusaurus = createRequire(docs.resolve('@docusaurus/core/package.json'));
const bundler = createRequire(docusaurus.resolve('@docusaurus/bundler'));
const minimizer = createRequire(bundler.resolve('css-minimizer-webpack-plugin'));
const postcss = minimizer('postcss');
const cssnano = minimizer('cssnano');
const cleanCss = bundler('clean-css');
const presetEnv = bundler('postcss-preset-env');

const preset = createRequire(bundler.resolve('@docusaurus/cssnano-preset'))('cssnano-preset-advanced');

const runCssnano = async (css, ...options) =>
  (await postcss([cssnano({ preset: options })]).process(css, { from: undefined })).css;

/** Ways that apps make styles smaller. */
export const MINIFIERS = [
  /* What most apps and the docs site use. */
  { name: 'cssnano', run: (css) => runCssnano(css, minimizer('cssnano-preset-default'), {}) },
  /* What Docusaurus does unless you turn it off. It also moves rules in and out of @media, which breaks hover and
     pressed styles in any design system. So this one compares only the rules that always apply. */
  {
    name: 'cssnano advanced and clean-css',
    alwaysOnly: true,
    run: async (css) =>
      new cleanCss({ level: { 1: { all: false, removeWhitespace: true }, 2: { all: true, restructureRules: true, removeUnusedAtRules: false } } })
        .minify(await runCssnano(css, preset, { autoprefixer: { add: false }, reduceIdents: { counter: false }, zindex: false })).styles,
  },
  /* What the docs site and many apps really run: older browsers first. It writes `padding-inline` as left and right,
     and only then does cssnano join the four sides. */
  {
    name: 'postcss-preset-env and cssnano',
    run: async (css) => runCssnano((await postcss([presetEnv()]).process(css, { from: undefined })).css, minimizer('cssnano-preset-default'), {}),
  },
];

/* ── Reading rules ──────────────────────────────────────────────────────── */

const squash = (text) => text.replace(/\s+/g, '').replace(/::/g, ':').replace(/["']/g, '').toLowerCase();

/** Every declaration, with the weight of its selector and the conditions around it. */
function read(css) {
  const found = [];
  postcss.parse(css).walkDecls((declaration) => {
    const { parent: rule, prop, value, important } = declaration;
    if (rule.type !== 'rule' || prop.startsWith('--')) return;
    const conditions = [];
    for (let node = rule.parent; node?.type === 'atrule'; node = node.parent) {
      if (/keyframes$/.test(node.name)) return;
      conditions.unshift(squash(node.name + node.params));
    }
    for (const selector of rule.selectors) {
      found.push({ selector, key: squash(selector), where: conditions.join(' '), prop: prop.toLowerCase(), value: squash(value), important, line: declaration.source.start.line });
    }
  });
  return found;
}

/** The classes, attributes and states of a selector, so `:not(.a)` counts as `.a` does. */
const getWeight = (selector) => {
  const text = selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
  const elements = text.replace(/\[[^\]]*\]|::?[\w-]+(\(|)|\.[\w-]+/g, ' ').match(/[a-z][\w-]*/gi) ?? [];
  const parts = text.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):(?!not\b|is\b|has\b|where\b|before\b|after\b)[\w-]+/g) ?? [];
  return `${parts.length}-${elements.length + (text.match(/::[\w-]+/g)?.length ?? 0)}`;
};

/** The element a selector is about: its last part, without what is inside brackets. */
const getSubject = (selector) => {
  const last = selector.replace(/\((?:[^()]|\([^()]*\))*\)/g, '').split(/[\s>+~]+/).at(-1);
  return { selector, classes: last.match(/\.[\w-]+/g) ?? [], pseudo: last.match(/::[\w-]+/)?.[0] ?? '' };
};

/** `.menu` and `.menu--open` can be on one element, and so can two different settings of `.menu`. */
const getBlocks = ({ classes }) => new Set(classes.map((name) => name.replace(/--.*$/, '')));
/* The only child is always the first too. */
const excludesOther = (a, b) => a.selector.endsWith(':only-child') && b.selector.includes(':not(:first-child)');
const canShare = (a, b) => a.pseudo === b.pseudo && !excludesOther(a, b) && !excludesOther(b, a) && [...getBlocks(a)].some((block) => getBlocks(b).has(block));
const sameProperty = (a, b) => a === b || a.startsWith(`${b}-`) || b.startsWith(`${a}-`);

/* ── Comparing ──────────────────────────────────────────────────────────── */

/** Finds pairs that swapped places. `checked` says how many pairs were compared. */
export async function findSwaps(files, before, { run, alwaysOnly = false }) {
  const css = files.map(({ css: text }) => text).join('\n');
  const after = new Map();
  read(await run(`${before}\n${css}`)).forEach(({ key, where, prop }, index) => {
    after.set(`${where}|${key}|${prop}`, index);
  });
  const swaps = [];
  let checked = 0;
  for (const file of files) {
    const rules = read(file.css).map((rule) => ({ ...rule, weight: getWeight(rule.selector), subject: getSubject(rule.selector) }));
    rules.forEach((first, index) => {
      for (const second of rules.slice(index + 1)) {
        if (first.weight !== second.weight || first.important !== second.important) continue;
        if (!sameProperty(first.prop, second.prop) || first.value === second.value) continue;
        if (alwaysOnly && (first.where || second.where)) continue;
        if (first.key === second.key || !canShare(first.subject, second.subject)) continue;
        const [from, to] = [first, second].map(({ where, key, prop }) => after.get(`${where}|${key}|${prop}`));
        /* The minifier wrote it another way, such as one border in place of its parts. */
        if (from === undefined || to === undefined) continue;
        checked += 1;
        if (from > to) swaps.push({ file: file.name, first, second });
      }
    });
  }
  return { swaps, checked };
}

/* ── Joined values ──────────────────────────────────────────────────────── */

/** Splits at a character that is not inside brackets. */
const splitAt = (text, isBreak) => {
  const parts = [''];
  let depth = 0;
  for (const letter of text.trim()) {
    if (letter === '(') depth += 1;
    if (letter === ')') depth -= 1;
    if (!depth && isBreak.test(letter)) parts.push('');
    else parts[parts.length - 1] += letter;
  }
  return parts.filter(Boolean);
};

/** Every `var()` in a value that is not inside another one, as [name, fallback]. */
const readVars = (value) => {
  const found = [];
  for (let from = value.indexOf('var('); from !== -1; from = value.indexOf('var(', from)) {
    let end = from + 4;
    for (let depth = 1; depth && end < value.length; end += 1) depth += { '(': 1, ')': -1 }[value[end]] ?? 0;
    const inside = value.slice(from + 4, end - 1);
    const name = inside.split(',')[0].trim();
    found.push([name, inside.includes(',') ? inside.slice(inside.indexOf(',') + 1) : undefined]);
    from = end;
  }
  return found;
};

/** The custom properties that always have a value: tokens, and those that a stylesheet sets and never empties. */
export function getAlwaysSet(files, tokens) {
  const values = new Map();
  for (const { css } of files) {
    postcss.parse(css).walkDecls(/^--/, ({ prop, value }) => values.set(prop, [...(values.get(prop) ?? []), value.trim()]));
  }
  return new Set([...[...tokens].map((name) => `--${name}`), ...[...values].filter(([, all]) => !all.includes('initial')).map(([name]) => name)]);
}

/** The custom properties that leave a value empty when an app doesn't set them. */
const getMissing = (value, isSet) =>
  readVars(value).flatMap(([name, fallback]) => (isSet.has(name) ? [] : fallback === undefined ? [name] : getMissing(fallback, isSet)));

function readValues(css) {
  const found = [];
  postcss.parse(css).walkDecls(({ prop, value, parent }) => {
    if (prop.startsWith('--') || !value.includes('var(')) return;
    found.push({ selector: parent.selector, prop, value, names: new Set(value.match(/--[\w-]+/g)), parts: new Set(splitAt(value, /\s/).map(squash)) });
  });
  return found;
}

/** Finds values that a minifier joined, and that an app empties by leaving out one custom property. */
export async function findJoined(files, before, { run }, isSet = getAlwaysSet(files, [])) {
  const css = `${before}\n${files.map(({ css: text }) => text).join('\n')}`;
  const sources = readValues(css);
  return readValues(await run(css)).flatMap(({ selector, prop, value, names, parts }) => {
    const missing = [...new Set(getMissing(value, isSet))];
    /* Someone wrote it as one value, so it was always all or nothing. */
    const isOneValue = () => sources.some((source) => source.parts.size >= parts.size && [...names].every((name) => source.names.has(name)));
    return missing.length && !isOneValue() ? [{ selector, prop, value, missing }] : [];
  });
}

/* A shorthand and what a minifier could write as one. */
const SIDES = {
  padding: /^padding(-|$)/, margin: /^margin(-|$)/, gap: /^((row|column)-)?gap$/, inset: /^(inset(-|$)|(top|right|bottom|left)$)/,
  'border-width': /^border-(.+-)?width$/, 'border-color': /^border-(.+-)?color$/, 'border-radius': /^border-(.+-)?radius$/,
};

/**
 * Finds the same in the stylesheet itself, for minifiers that this script doesn't have: sides of one property in one
 * rule, with different custom properties, of which one can be missing.
 */
export function findOpenSides(files, isSet = getAlwaysSet(files, [])) {
  return files.flatMap(({ name: file, css }) => {
    const found = [];
    postcss.parse(css).walkRules((rule) => {
      const declarations = rule.nodes.filter(({ type }) => type === 'decl');
      for (const [shorthand, pattern] of Object.entries(SIDES)) {
        const sides = declarations.filter(({ prop }) => pattern.test(prop));
        if (new Set(sides.map(({ value }) => squash(value))).size < 2) continue;
        const missing = [...new Set(sides.flatMap(({ value }) => getMissing(value, isSet)))];
        if (missing.length) found.push({ file, line: sides[0].source.start.line, selector: rule.selector, shorthand, missing });
      }
    });
    return found;
  });
}

/** The styles in the order of the docs site, and Infima, which it comes with. */
export function readStyles() {
  const root = 'packages/components/src';
  const files = readdirSync(root).filter((name) => !name.startsWith('.')).flatMap((folder) =>
    (existsSync(join(root, folder)) && !folder.includes('.') ? readdirSync(join(root, folder)) : [])
      .filter((name) => name.endsWith('.css') && !name.startsWith('.'))
      .map((name) => ({ name: `${folder}/${name}`, css: readFileSync(join(root, folder, name), 'utf8') }))
  );
  const classic = createRequire(docs.resolve('@docusaurus/preset-classic/package.json'));
  const theme = createRequire(classic.resolve('@docusaurus/theme-classic/package.json'));
  return { files, before: readFileSync(theme.resolve('infima/dist/css/default/default.css'), 'utf8') };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { files, before } = readStyles();
  const isSet = getAlwaysSet(files, readTokens('packages/tokens/src').keys());
  const open = findOpenSides(files, isSet);
  for (const { file, line, selector, shorthand, missing } of open) {
    console.log(`  ${file}:${line}  ${selector} { ${shorthand} } is lost if a minifier joins its sides and an app leaves out ${missing.join(', ')}`);
  }
  if (open.length) process.exitCode = 1;
  for (const minifier of MINIFIERS) {
    const { swaps, checked } = await findSwaps(files, before, minifier);
    for (const { file, first, second } of swaps) {
      console.log(`  ${file}:${second.line}  ${second.selector} { ${second.prop} } no longer wins over ${first.selector} (line ${first.line})`);
    }
    const joined = await findJoined(files, before, minifier, isSet);
    for (const { selector, prop, value, missing } of joined) {
      console.log(`  ${selector} { ${prop}: ${value} } is joined, and lost when an app leaves out ${missing.join(', ')}`);
    }
    console.log(`${minifier.name}: ${files.length} files, ${checked} pairs compared, ${swaps.length} changed places, ${joined.length} joined values that can be lost.`);
    if (swaps.length || joined.length || !checked) process.exitCode = 1;
  }
}
