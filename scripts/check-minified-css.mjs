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
 * It only uses packages that the docs site already installs.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/* The docs site has the minifier, through Docusaurus. */
const docs = createRequire(resolve('apps/docs/package.json'));
const docusaurus = createRequire(docs.resolve('@docusaurus/core/package.json'));
const bundler = createRequire(docusaurus.resolve('@docusaurus/bundler'));
const minimizer = createRequire(bundler.resolve('css-minimizer-webpack-plugin'));
const postcss = minimizer('postcss');
const cssnano = minimizer('cssnano');
const cleanCss = bundler('clean-css');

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
  for (const minifier of MINIFIERS) {
    const { swaps, checked } = await findSwaps(files, before, minifier);
    for (const { file, first, second } of swaps) {
      console.log(`  ${file}:${second.line}  ${second.selector} { ${second.prop} } no longer wins over ${first.selector} (line ${first.line})`);
    }
    console.log(`${minifier.name}: ${files.length} files, ${checked} pairs compared, ${swaps.length} changed places.`);
    if (swaps.length || !checked) process.exitCode = 1;
  }
}
