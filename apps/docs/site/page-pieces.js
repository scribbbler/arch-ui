/**
 * Fills in the parts of a page that come from the code. A page writes one of these
 * tags, and the build puts a table or a list in its place, so the facts can't get old:
 *
 *   <SpecTable rows={{ XSmall: '.superui-button.superui-button--xsmall' }} columns={{ Height: 'min-block-size' }} />
 *   <TokenTable />
 *   <ComponentStatus />
 *   <ComponentChanges />
 *   <TokenTable tokens={{ 'color-text-default': 'Default text' }} />, on a page about styles: these tokens, and what each is for.
 *     `isCompact` compares the two densities
 *   <ContrastTable on="color-background-default" tokens={{ 'color-text-default': 4.5 }} />, with the contrast that each needs
 *   <ComponentChanges tokens="color-" />, the changes that name a token starting with one of these
 *   <TokenFigure name="EasingCurves" tokens="motion-semantic-easing-*" />, a picture with the values of these tokens
 *
 * The first four are about the component of the page. `components="Modal, Button"` names other folders
 * in packages/components/src.
 */
import path from 'node:path';
import { getChanges, getTokenChanges } from './changes.js';
import { getPageComponents } from './component-groups.js';
import { describePage } from './components.js';
import { findTokens, isColorToken, listTokens, lookUp } from './css-values.js';
import { getDocId } from './front-matter.js';
import { getContrast } from './home-data.js';
import { getValue, writeValue } from './token-values.js';

const STATUS_TEXTS = {
  Draft: 'We are still working on it. It can change a lot.',
  Beta: 'It works. Its names or its look may still change.',
  Stable: 'It works, and we won’t break it without a new main version.',
  Deprecated: 'It is going away. Use something else in new work.',
};

/* ─── Small pieces of a page ─────────────────────────────────────────────────── */

const text = (value) => ({ type: 'text', value });
const code = (value) => ({ type: 'inlineCode', value });
const tag = (name, attributes, children = []) => ({
  type: 'mdxJsxTextElement',
  name,
  attributes: Object.entries(attributes).map(([key, value]) => ({ type: 'mdxJsxAttribute', name: key, value })),
  children,
});
/** A value with a sample of its color. The sample stays on the line of the first word. */
function toColor(token, words, theme = 'light') {
  const [first, ...rest] = words.split(' ');
  const start = tag('span', { className: 'docs-color-value' }, [tag('ColorSample', { token, theme }), text(` ${first}`)]);
  return rest.length ? [start, text(` ${rest.join(' ')}`)] : [start];
}
const paragraph = (children) => ({ type: 'paragraph', children });
const heading = (words) => ({ type: 'heading', depth: 3, children: [text(words)] });
const cell = (children) => ({ type: 'tableCell', children });
const row = (cells) => ({ type: 'tableRow', children: cells.map(cell) });
const table = (rows) => ({ type: 'table', children: rows.map(row) });
const withClass = (names, node) => ({ data: { hProperties: { className: names.split(' ') } }, ...node });
const list = (items) => ({
  type: 'list',
  ordered: false,
  spread: false,
  children: items.map((children) => ({ type: 'listItem', spread: false, children: [paragraph(children)] })),
});

/** `code`, **strong** and [links](https://…) in a line of a changeset. */
function toInline(line) {
  return line
    .split(/(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      if (/^`.+`$/.test(part)) return code(part.slice(1, -1));
      if (/^\*\*.+\*\*$/.test(part)) return { type: 'strong', children: toInline(part.slice(2, -2)) };
      const [, words, url] = part.match(/^\[(.+)\]\((https?:.+|\/.+)\)$/) ?? [];
      return url ? { type: 'link', url, children: [text(words)] } : text(part);
    });
}

/* ─── What each tag becomes ──────────────────────────────────────────────────── */

const NOTHING = /^(none|transparent|0(px)?|initial|normal|rgba\(\d+, \d+, \d+, 0\))$/;
/* A corner of 9999px is as round as it can be. */
const isFullyRound = (value) => /^9{3,}px$/.test(value);
/* In a wide table the names of the tokens would hide the values. <TokenTable> lists them all. */
const MOST_COLUMNS_WITH_NAMES = 3;

/** A value as people read it: the layer of a flat gradient, and "None" for see-through. */
function toWords(value, property) {
  if (isFullyRound(value)) return 'Fully round';
  const flat = value.match(/^linear-gradient\((.+?)(?: 0 0)?\)$/)?.[1];
  const shown = flat && !/,\s*(?:#|rgb|hsl)/.test(flat.replace(/\([^)]*\)/g, '')) ? flat : value;
  if (/color|background|shadow|border(-|$)|outline/.test(property) && NOTHING.test(shown)) return 'None';
  return shown === '0px' ? '0' : shown;
}

/** `48px`, and in a small table the name of its token below it. A color also gets a sample. */
function toValueCell(found, property, hasNames) {
  const color = found.tokens.find(isColorToken);
  const words = toWords(found.text, property);
  const value = color && words !== 'None' ? toColor(color, words) : [text(words)];
  const names = (hasNames ? found.tokens : []).flatMap((name) => [tag('br', {}), tag('small', {}, [code(name)])]);
  return [...value, ...names];
}

/**
 * `columns` says what to look up: a property, or `.the-part => property` for a part inside the
 * element. After `??` come the words for when the CSS says nothing.
 */
function createSpecTable({ rows, columns, label = 'Size' }, folders) {
  if (!rows || !columns) throw new Error('needs `rows` and `columns`');
  const hasNames = Object.keys(columns).length <= MOST_COLUMNS_WITH_NAMES;
  const lines = Object.entries(rows).map(([name, element]) => [
    [{ type: 'strong', children: [text(name)] }],
    ...Object.entries(columns).map(([column, question]) => {
      const [, part = '', property, otherwise] = question.match(/^(?:(.+?)\s*=>\s*)?([\w-]+)(?:\s*\?\?\s*(.+))?$/) ?? [];
      if (!property) throw new Error(`can't read the column ${column}: "${question}"`);
      const target = part.startsWith(':') ? element + part : `${element} ${part}`.trim();
      const found = lookUp(folders, target, property);
      if (found) return toValueCell(found, property, hasNames);
      if (otherwise) return [text(otherwise)];
      throw new Error(`no rule sets ${property} on ${target}. Write "${question} ?? your words" if that is right`);
    }),
  ]);
  const rowsOfTable = [[label, ...Object.keys(columns)].map((name) => [text(name)]), ...lines];
  return [withClass('docs-spec-table', table(rowsOfTable))];
}

/** A table of sizes: a name and then the values in each row. <TokenTable> has the names of the tokens. */
const createValueTable = (head, rows) => ({
  data: { hProperties: { className: ['docs-value-table'] } },
  ...table([
    head.map((name) => [text(name)]),
    ...rows.map(([name, ...values]) => [
      [{ type: 'strong', children: [text(name)] }],
      ...values.map((value) => toValueCell(value, '')),
    ]),
  ]),
});

/** What a token is for, from the properties it is used in. */
const PURPOSES = [
  ['Text and icons', /^(color|fill|caret-color)$/],
  ['Lines', /^stroke/],
  ['Background', /^background/],
  ['Border', /^border(?!.*radius)/],
  ['Corners', /radius/],
  ['Focus and selection ring', /^outline/],
  ['Shadow', /shadow|^filter/],
  ['Space', /^(padding|margin|gap|row-gap|column-gap|inset|scroll)/],
  ['Size', /^(min-|max-)?(width|height|inline-size|block-size)$|^flex|^grid|^aspect/],
  ['Text style', /^(font|line-height|letter-spacing|text)/],
  ['Movement', /^(transition|animation|transform|translate)/],
  ['Opacity', /^opacity$/],
  ['What is on top', /^z-index$/],
  ['Blur behind it', /^backdrop-filter$/],
];

function toPurpose(properties) {
  const found = PURPOSES.filter(([, pattern]) => properties.some((name) => pattern.test(name))).map(([words]) => words);
  return found.join(', ') || 'Other';
}

/** Which picture fits a token. A color has its sample beside each value. */
const SAMPLES = [
  ['corner', /^radius-/],
  ['shadow', /^shadow-/],
  ['line', /^border-width-/],
  ['space', /^spacing-/],
];

/** The tokens of a page about styles, as `{ 'color-text-default': 'Default text' }`. A name can be two, with a comma. */
function createStyleTable({ tokens, isCompact = false }) {
  const rows = Object.entries(tokens).map(([names, use]) => ({ names: names.split(/,\s*/), use }));
  const all = rows.flatMap(({ names }) => names);
  const hasDark = all.some((name) => isColorToken(name) || getValue(name) !== getValue(name, 'dark'));
  const plain = hasDark ? [['Light', 'light'], ['Dark', 'dark']] : [['Value', 'light']];
  const modes = isCompact ? [['Comfortable', 'light'], ['Compact', 'compact']] : plain;
  const sample = SAMPLES.find(([, pattern]) => all.every((name) => pattern.test(name)))?.[0];
  const join = (names, create) => names.flatMap((name, index) => [...(index ? [text(', ')] : []), ...create(name)]);
  const toValue = (name, mode) => {
    const words = writeValue(getValue(name, mode));
    return isColorToken(name) && words !== 'None' ? toColor(name, words, mode) : [text(words)];
  };
  const head = ['Token', ...(sample ? ['Sample'] : []), ...modes.map(([label]) => label), 'For'];
  /* On a phone the first cell is the title of the row, so that is the name. */
  const lines = rows.map(({ names, use }) => [
    join(names, (name) => [code(name)]),
    ...(sample ? [names.map((token) => tag('TokenSample', { token, kind: sample }))] : []),
    ...modes.map(([, mode]) => join(names, (name) => toValue(name, mode))),
    toInline(use),
  ]);
  return [withClass('docs-token-table', table([head.map((name) => [text(name)]), ...lines]))];
}

/** How well each color can be read on another one, in both themes. */
function createContrastTable({ on, tokens }) {
  const count = (name, mode) => `${getContrast(getValue(name, mode), getValue(on, mode))}:1`;
  const rows = Object.entries(tokens).map(([name, needed]) => [[code(name)], [text(count(name, 'light'))], [text(count(name, 'dark'))], [text(`${needed}:1`)]]);
  return [withClass('docs-token-table docs-contrast-table', table([['Color', 'Light', 'Dark', 'Needed'].map((name) => [text(name)]), ...rows]))];
}

function createTokenTable(settings, folders) {
  if (settings.tokens) return createStyleTable(settings);
  const tokens = listTokens(folders);
  if (!tokens.length) return [paragraph([text('It has no tokens of its own.')])];
  const hasDark = tokens.some(({ dark }) => dark);
  const head = ['Token', 'Value', ...(hasDark ? ['In dark mode'] : []), 'Used for'];
  const rows = tokens.map(({ name, type, value, dark, properties }) => [
    [code(name)],
    type === 'color' ? toColor(name, value) : [text(value)],
    ...(hasDark ? [[text(dark && dark !== value ? dark : 'Same')]] : []),
    [text(toPurpose(properties))],
  ]);
  return [table([head.map((name) => [text(name)]), ...rows])];
}

function createStatus({ components }, folders, page, { status: own } = {}) {
  const { status = 'Draft' } = own && !components ? { status: own } : describePage(page, folders);
  return [
    paragraph([
      { type: 'strong', children: [text(`${status}.`)] },
      text(` ${STATUS_TEXTS[status]} `),
      { type: 'link', url: '/get-started/how-ready', children: [text('Component status')] },
      text(' explains each word.'),
    ]),
  ];
}

function createChanges({ tokens }, folders) {
  const releases = tokens ? getTokenChanges(tokens.split(/[\s,]+/)) : getChanges(folders);
  if (!releases.length) return [paragraph([text(tokens ? 'No change names one of these tokens yet.' : 'No changes yet.')])];
  return releases.flatMap(({ version, lines }) => [
    ...(version ? [heading(version)] : [paragraph([text('Not released yet. This comes with the next release:')])]),
    list(lines.map(toInline)),
  ]);
}

/** The picture itself comes from src/components/Figures, and the page imports it. */
function createTokenFigure({ name, tokens }) {
  const values = Object.fromEntries(tokens.split(/\s+/).flatMap(findTokens));
  return [{ type: 'mdxJsxFlowElement', name, attributes: [{ type: 'mdxJsxAttribute', name: 'values', value: JSON.stringify(values) }], children: [] }];
}

const PIECES = { TokenFigure: createTokenFigure, SpecTable: createSpecTable, TokenTable: createTokenTable, ContrastTable: createContrastTable, ComponentStatus: createStatus, ComponentChanges: createChanges };

/** The settings of a tag. They are plain values from our own pages, never something to run. */
function readSettings({ attributes }) {
  return Object.fromEntries(
    attributes.map(({ name, value }) => [name, value && typeof value === 'object' ? new Function(`return (${value.value})`)() : (value ?? true)]),
  );
}

/** The line above the other names of a component. It looks like a title, and is not a heading. */
const NAMES_TITLE = 'Common alternative names';
const isNamesTitle = ({ type, children }) =>
  type === 'paragraph' && children.length === 1 && children[0].type === 'strong' && children[0].children[0]?.value === NAMES_TITLE;

/** The remark plugin that puts them in the page. */
function pagePieces() {
  return (tree, file) => {
    const page = path.basename(getDocId(file.path) ?? file.path);
    const visit = (node) => {
      if (!node.children) return;
      node.children = node.children.flatMap((child) => {
        if (isNamesTitle(child)) child.data = { hProperties: { className: ['docs-names-title'] } };
        const create = /^mdxJsx/.test(child.type) && PIECES[child.name];
        if (!create) {
          visit(child);
          return [child];
        }
        try {
          const settings = readSettings(child);
          const folders = settings.components?.split(/[\s,]+/) ?? file.data.frontMatter?.components ?? getPageComponents(page);
          return create(settings, folders, page, file.data.frontMatter);
        } catch (error) {
          throw new Error(`<${child.name}> in ${path.basename(file.path)}, line ${child.position?.start.line}: ${error.message}`, { cause: error });
        }
      });
    };
    visit(tree);
  };
}

export { createValueTable, pagePieces };
