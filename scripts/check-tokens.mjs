#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Fails when a component holds a fixed style value, or uses a token it should not.
 * Reads stylesheets and TSX/TS. Needs only `typescript`, which the repo already has. Run from the repo root:
 *
 *   node scripts/check-tokens.mjs                    every component; fails on anything not allowed
 *   node scripts/check-tokens.mjs Button Input       only these
 *   Options: --tokens DIR  --components DIR  --allowed DIR  --json
 *
 * A value that is right without a token goes in the component's file in scripts/token-check/, with a reason:
 *   { "allow": { "<finding>": "why this value is right" } }
 * A finding is "file | where | property | kind | value". It has no line number, so moving code changes nothing.
 * An allowed finding that is gone also fails, until you remove its entry.
 *
 * CSS can't read a token inside @media and @container, so a size there is a number. It must be one of those in
 * primitive/breakpoint.json. Write (width < 600px) and (width >= 600px), so 599 is never needed.
 *
 * Always fine, without an entry: 0 and 100%, 50% as a position (and minus), 100vh and 100vw, fr, turns of 45 degrees, scale 1,
 * opacity 0 and 1, whole numbers inside calc(), transparent, currentColor, the 1px hidden-text pattern, and the
 * shapes inside an icon's drawing. Inside @media (forced-colors: active), system colours such as Highlight and
 * GrayText are fine too: the browser would replace a token there. Every other colour still fails.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

/* ── Tokens ─────────────────────────────────────────────────────────────── */
const visible = (dir) => (existsSync(dir) ? readdirSync(dir).filter((name) => !name.startsWith('.')).sort() : []);
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** name -> { layer, type, owner } for every token in the source files. */
export function readTokens(dir) {
  const tokens = new Map();
  const walk = (node, path, info) => {
    if ('$value' in node) return void tokens.set(path.join('-'), { ...info, type: node.$type, value: node.$value });
    for (const [key, child] of Object.entries(node)) if (key[0] !== '$' && typeof child === 'object') walk(child, [...path, key], info);
  };
  for (const layer of ['primitive', 'semantic', 'component']) for (const file of visible(join(dir, layer))) {
    /* Dark and compact files only give new values to names that are already here. */
    if (!file.endsWith('.json') || /-dark|^density-/.test(file)) continue;
    walk(JSON.parse(readFileSync(join(dir, layer, file), 'utf8')), [], { layer, owner: basename(file, '.json') });
  }
  return tokens;
}

/* Folders that share one set of component tokens. */
const SHARED = {
  'checkbox-v2': 'checkbox', 'checkbox-group': 'checkbox', 'radio-v2': 'radio', 'radio-group': 'radio', 'tabs-motion': 'tabs',
  'table-semantic': 'table', 'table-grid': 'table', 'data-table': 'table', 'file-uploader-basic': 'file-upload',
  'button-timed': 'button', 'tag-group': 'tag', 'timezone-picker': 'timepicker', 'avatar-group': 'avatar',
  'calendar': 'datepicker',
};

/* ── A small stylesheet reader ──────────────────────────────────────────── */
export function readCss(css) {
  const declarations = [], conditions = [], stack = [];
  let text = '', start = 0, line = 1, quote = '', depth = 0, block = [];
  const squash = (value) => value.replace(/\s+/g, ' ').trim();
  const flush = () => {
    const match = text.match(/^\s*(-{0,2}[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (match) {
      const found = { property: match[1].startsWith('--') ? match[1] : match[1].toLowerCase(), value: squash(match[2]), line: start || line, where: stack.map((s) => s.name).join(' '), highContrast: stack.some((s) => inHighContrast(s.name)), block };
      block.push(found); declarations.push(found);
    }
    text = ''; start = 0;
  };
  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    if (char === '\n') line++;
    if (!quote && char === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2) < 0 ? css.length : css.indexOf('*/', i + 2);
      line += css.slice(i, end).split('\n').length - 1; i = end + 1; continue;
    }
    if (quote) { if (char === quote && css[i - 1] !== '\\') quote = ''; }
    else if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth++;
    else if (char === ')') depth--;
    else if (!depth && char === '{') {
      const name = squash(text);
      if (/^@(media|container|custom-media)/.test(name)) conditions.push({ value: name, line: start || line });
      stack.push({ name, block }); block = []; text = ''; start = 0; continue;
    } else if (!depth && (char === ';' || char === '}')) {
      if (/^\s*@custom-media/.test(text)) conditions.push({ value: squash(text), line: start || line });
      flush(); if (char === '}') block = stack.pop()?.block ?? []; continue;
    }
    if (!start && char.trim()) start = line;
    text += char;
  }
  return { declarations, conditions };
}

/* ── What counts as a fixed value ───────────────────────────────────────── */
const NAMES = 'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen';
const SYSTEM_NAMES = 'accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext';
const words = (names) => new RegExp(`(?<![\\w-])(?:${names.split(' ').join('|')})(?![\\w-])`, 'gi');
const NAMED = words(`${NAMES} ${SYSTEM_NAMES}`), FIXED_NAMED = words(NAMES);
/** Whether a block only applies in high contrast mode. A list, `or` and `not` can also match without it. */
const inHighContrast = (name) => /^@media\b/i.test(name) && /\(\s*forced-colors\s*:\s*active\s*\)/i.test(name) && !/,|\b(or|not)\b/i.test(name);
const HEX = /(?:#|%23)[0-9a-f]{3,8}\b/gi;
const COLOR_CALL = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk)\(/gi;
const EASING = /(?:cubic-bezier|steps|linear)\([^)]*\)|(?<![\w-])(?:ease-in-out|ease-in|ease-out|ease|linear|step-start|step-end)(?![\w-])/gi;
const NUMBER = /(?<![\w.#%-])[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?(?:[a-z]+|%)?(?![\w-])/gi;
const LENGTH = /^(px|r?em|r?ch|r?ex|pt|pc|cm|mm|in|q|r?lh|r?cap|r?ic)$/i, SCREEN = /^([sld]?v(w|h|min|max|i|b)|cq(w|h|i|b|min|max))$/i;
const TIME = /^m?s$/i, ANGLE = /^(deg|turn|rad|grad)$/i;
const SIZE_PROPERTY = /^(min-|max-)?(width|height|inline-size|block-size)$|^flex-basis$/;
const NOT_A_VALUE = /^(content|animation-name|will-change|transition-property|grid-area|grid-(row|column)(-start|-end)?|grid-template-areas|position-try(-fallbacks)?|anchor-name|position-anchor|container(-name|-type)?|view-transition-name|counter-(reset|increment|set)|quotes|src|unicode-range|font-feature-settings|syntax|order|-webkit-line-clamp|line-clamp|flex-grow|flex-shrink|aspect-ratio|column-count|orphans|widows|tab-size)$/;

/** Takes whole function calls out of a value, so nested ones count once. */
function takeCalls(value, pattern) {
  const calls = [];
  for (let match; (match = new RegExp(pattern.source, 'i').exec(value)); ) {
    let depth = 0, end = match.index;
    do { if (value[end] === '(') depth++; else if (value[end] === ')') depth--; end++; } while ((depth || !value.slice(match.index, end).includes('(')) && end < value.length);
    calls.push(value.slice(match.index, end)); value = value.slice(0, match.index) + ' ' + value.slice(end);
  }
  return [calls, value];
}

const HIDDEN = /(^|;)(clip:\s*rect\(0|clip-path:\s*inset\((50|100)%)/;

/** Every fixed value in one declaration, as { kind, value }. System colours are fine in high contrast mode. */
export function rawValues(property, value, block = '', highContrast = false) {
  const found = [];
  const add = (kind, item) => found.push({ kind, value: item.trim() });
  if (NOT_A_VALUE.test(property)) return found;
  const local = property.startsWith('--');
  let rest = value.replace(/!\s*important/gi, '').replace(/var\(\s*--[\w-]+/g, 'var(');

  /* Pictures written into the stylesheet: only their colours count. */
  rest = rest.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, (url) => {
    for (const [c] of url.matchAll(HEX)) add('raw colour', c);
    for (const [, c] of url.matchAll(/(?:fill|stroke|stop-color)(?:=\\?['"]|%3D%2[27]|:)([a-z]+)/gi)) if (!/^(none|currentcolor|url|inherit|transparent)$/i.test(c)) add('raw colour', c);
    return ' ';
  });
  if (property === 'font-family' || property === 'font') {
    const plain = rest.replace(/var\([^)]*\)/g, '').replace(/[,\s]/g, '');
    if (property === 'font-family' ? plain && !/^(inherit|initial|unset|revert)$/i.test(plain) : /["']|(sans-)?serif|monospace|system-ui/.test(rest)) { add('raw font', value); return found; }
  }
  rest = rest.replace(/"[^"]*"|'[^']*'/g, ' ');

  if (property === 'font-variation-settings') { if (/\d/.test(rest)) add('raw font', value); return found; }
  /* A huge inset shadow is a tint, not a size. */
  if (/\b\d{3,}px \d{3,}px\b/.test(rest)) { add('raw colour', value); return found; }

  const [calls, afterCalls] = takeCalls(rest, COLOR_CALL);
  calls.forEach((call) => add('raw colour', call)); rest = afterCalls;
  rest = rest.replace(HEX, (c) => (add('raw colour', c), ' '));
  if (local || /color|background|border|shadow|fill|stroke|outline|filter|image|decoration|mask|caret|column-rule/.test(property)) rest = rest.replace(highContrast ? FIXED_NAMED : NAMED, (c) => (add('raw colour', c), ' '));
  if (local || /^(-webkit-)?(animation|transition)/.test(property)) rest = rest.replace(EASING, (e) => (add('raw easing', e), ' '));
  if (/^(border|outline|column-rule)/.test(property)) rest = rest.replace(/(?<![\w-])(thin|medium|thick)(?![\w-])/g, (w) => (add('raw border', w), ' '));
  if (/^font(-size)?$/.test(property)) for (const [word] of rest.matchAll(/(?<![\w-])(?:x{1,3}-)?(?:small|large)(?:e?r)?(?![\w-])|(?<![\w-])medium(?![\w-])/g)) add('raw font', word);
  if (/^font(-weight)?$/.test(property)) for (const [word] of rest.matchAll(/(?<![\w-])(?:bold|bolder|lighter)(?![\w-])/g)) add('raw font', word);
  if (property === 'font-weight' && /^\s*normal\s*$/.test(rest)) add('raw font', 'normal');

  const hidden = HIDDEN.test(block) && /^(width|height|inline-size|block-size|margin)$/.test(property);
  const inCalc = /(calc|min|max|clamp)\(/.test(rest);
  for (const [item] of rest.matchAll(NUMBER)) {
    const amount = parseFloat(item), unit = item.match(/([a-z]+|%)$/i)?.[0] ?? '', size = Math.abs(amount);
    if (!amount) continue;
    if (LENGTH.test(unit)) { if (!(hidden && size === 1)) add(/radius/.test(property) ? 'raw corner' : /^outline/.test(property) ? 'raw focus ring' : /^font|letter|line-height/.test(property) ? 'raw font' : 'raw size', item); }
    else if (SCREEN.test(unit)) { if (size !== 100) add('raw screen size', item); }
    else if (TIME.test(unit)) add('raw time', item);
    else if (ANGLE.test(unit)) { const turn = unit === 'turn' ? amount * 360 : amount; if (!/^(deg|turn)$/i.test(unit) || turn % 45) add('raw angle', item); }
    else if (unit === '%') { if (/radius/.test(property)) add('raw corner', item); else if (/^(line-height|opacity|font)|filter/.test(property) || ![50, 100].includes(size) || (size === 50 && SIZE_PROPERTY.test(property))) add('raw share', item); }
    else if (unit) continue; /* fr, dpi, x */
    else if (property === 'z-index') add('raw layer', item);
    else if (/^(line-height|font-weight)$/.test(property)) add('raw font', item);
    else if (/opacity$/.test(property)) { if (amount !== 1) add('raw opacity', item); }
    else if (/^(transform|scale|zoom)$/.test(property)) { if (size !== 1 && !(inCalc && Number.isInteger(amount))) add('raw scale', item); }
    else if (!Number.isInteger(amount) && !/^(flex|stroke)/.test(property)) add('raw multiplier', item);
  }
  return found;
}

/* ── A real token in the wrong place ────────────────────────────────────── */
const TYPES = [
  [/^(color|fill|stroke|background-color|caret-color|accent-color|text-decoration-color|(border|outline).*-color)$/, ['color']],
  [/^background$/, ['color', 'dimension']],
  [/^(border|outline|column-rule)(?!.*(radius|-color|-spacing|-style|-image))/, ['color', 'dimension']],
  [/^(padding|margin|gap|row-gap|column-gap|inset|top|left|right|bottom|font-size|letter-spacing|scroll-)|radius$|^outline-offset$/, ['dimension', 'number']],
  [/^(min-|max-)?(width|height|inline-size|block-size)$|^flex-basis$/, ['dimension', 'number']],
  [/^(animation|transition)-(duration|delay)$/, ['duration']], [/^(animation|transition)-timing-function$/, ['cubicBezier']],
  [/^(animation|transition)/, ['duration', 'cubicBezier']], [/^box-shadow$/, ['shadow', 'color', 'dimension']],
  [/^(z-index|opacity)$/, ['number']], [/^line-height$/, ['dimension', 'number', 'lineHeight']], [/^font-weight$/, ['fontWeight', 'number']], [/^font-family$/, ['fontFamily', 'string']],
];
/* [property, semantic names it must not use]. Component tokens are named after their property, so only their type is checked. */
const MISUSE = [
  [/^background(-color|-image)?$/, /^color-(text|border)-|^color-.*-text(-|$)|^color-field-(text|label|placeholder|border)/],
  [/^(border|outline)/, /^color-(text|background|surface)-|^color-.*-text$/],
  [/^color$/, /^color-(background|border|surface)-/], [/^(fill|stroke)$/, /^color-(background|surface)-/],
  [/^(min-|max-)?(width|height|inline-size|block-size)$|^flex-basis$|^padding|^margin|gap$|^inset|^(top|left|right|bottom)$/, /^(typography|radius|z|opacity)-/],
  /* Sizes come from size tokens. Inside calc(), spacing is the room left around something. */
  [/radius$/, /^(?!radius-)/], [/^font-size$/, /^(?!typography-|size-)/], [/^(line-height|font-weight|font-family|letter-spacing)$/, /^(?!typography-)/],
  [/^z-index$/, /^(?!z-)/], [/^opacity$/, /^(?!opacity-)/], [/^(animation|transition)/, /^(?!motion-)/], [/^outline-offset$/, /^(?!spacing-|border-width-)/],
];

/** Every token problem in one value. `locals` holds the values of the component's own custom properties. */
function tokenProblems(property, value, ctx, seen = new Set()) {
  const found = [];
  for (const [, name] of value.matchAll(/var\(\s*--([\w-]+)/g)) {
    const token = ctx.tokens.get(name), item = `var(--${name})`;
    if (!token) {
      const inner = ctx.locals.get(name);
      if (!inner && !ctx.setInCode.has(name)) found.push({ kind: 'unknown token', value: item });
      /* A colour passed through a local property is still used as what this property is. */
      if (inner && !property.startsWith('--') && !seen.has(name)) for (const text of inner) found.push(...tokenProblems(property, text, ctx, new Set([...seen, name])).filter((p) => p.kind === 'wrong purpose').map((p) => ({ ...p, value: `${p.value} through --${name}` })));
      continue;
    }
    if (token.layer === 'primitive') { found.push({ kind: `primitive ${name.split('-')[0]}`, value: item }); continue; }
    if (token.layer === 'component' && !ctx.owners.includes(token.owner)) { found.push({ kind: 'token of another component', value: item }); continue; }
    if (property.startsWith('--')) continue;
    const inCalc = /(calc|min|max|clamp)\(/.test(value);
    /* Half a line of text minus half an icon centres the icon on the first line. */
    if (inCalc && /^typography-.*line-height/.test(name) && /size$|width|height|^margin|^padding|^inset|^(top|bottom)$/.test(property)) continue;
    if (!inCalc && SIZE_PROPERTY.test(property) && token.layer === 'semantic' && name.startsWith('spacing-')) { found.push({ kind: 'wrong purpose', value: item }); continue; }
    const types = TYPES.find(([test]) => test.test(property))?.[1];
    if ((types && token.type && !types.includes(token.type)) || (token.layer === 'semantic' && MISUSE.some(([test, names]) => test.test(property) && names.test(name) && !(token.type === 'dimension' && /^(border|outline)/.test(property) && !/radius|offset/.test(property))))) found.push({ kind: 'wrong purpose', value: item });
  }
  return found;
}

/* ── Stylesheets ────────────────────────────────────────────────────────── */
export function checkCss(file, css, ctx) {
  const { declarations, conditions } = readCss(css);
  const results = [], breakpoints = [];
  const pixels = (size) => parseFloat(size) * (size.endsWith('em') ? 16 : 1);
  const steps = [...ctx.tokens].filter(([name]) => name.startsWith('breakpoint-')).map(([, token]) => pixels(token.value));
  for (const { value, line } of conditions) for (const [item] of value.matchAll(/(?:\d*\.)?\d+(?:px|r?em)\b/g)) if (parseFloat(item)) {
    const found = { file, line, where: value, property: value.match(/^@[\w-]+/)[0], value: item };
    breakpoints.push({ ...found, kind: 'breakpoint' });
    if (!steps.includes(pixels(item))) results.push({ ...found, kind: 'unknown breakpoint' });
  }
  for (const { property, value, line, where, highContrast, block } of declarations) {
    const text = block.map((d) => `${d.property}:${d.value}`).join(';');
    for (const problem of [...tokenProblems(property, value, ctx), ...rawValues(property, value, text, highContrast)]) results.push({ file, line, where, property, ...problem });
  }
  return { results, breakpoints };
}

/* ── TSX and TS ─────────────────────────────────────────────────────────── */
const TIME_NAME = /(delay|duration|timeout|interval)s?(_?(ms|seconds))?$/i;
const SIZE_NAME = /(^|[a-z_-])(gap|offset|distance|margin|padding|width|height|radius|inset|spacing|elevation|z_?index|opacity|font_?size|icon_?size|blur|thickness)s?(_?px)?$/i;
/* Objects such as SIZES = { small: 16 }. */
const SIZE_MAP = /(^|[a-z_])(sizes|widths|heights|gaps|offsets|paddings|radii|spacings?)(_?px)?$/i;
const SIZE_ATTRIBUTE = /^(width|height|size|fontSize|gap|padding|margin|radius|(min|max)(Width|Height)|offset|borderRadius)$/;
const MEASURED = /(\.|^)(top|left|right|bottom|width|height|x|y|(inner|outer|client|offset|scroll)(Width|Height|Top|Left|X|Y)|page[XY]|client[XY])$/;
const SHAPES = /^(rect|circle|ellipse|line|path|polygon|polyline|mask|pattern|image|use|filter|linearGradient|radialGradient|clipPath|foreignObject|symbol|marker|g|stop|text|tspan|fe[A-Z]\w+)$/;
const TOKEN_NAME = /^(color|spacing|radius|typography|shadow|motion|size|z|border|opacity)-[a-z0-9]+(-[a-z0-9]+)*$/;
const CSS_NAME = /^(border|color|size|spacing|z)-(box|radius|width|style|color|collapse|spacing|block|inline|index|scheme|mix|top|bottom|left|right|adjust|image)/;
const camel = (name) => (name.startsWith('--') ? name : kebab(name));

export function checkCode(file, source, ctx, ts) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const results = [], done = new Set();
  const text = (node) => node.getText(tree);
  const add = (node, property, kind, value) => results.push({ file, line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, where: '', property, kind, value });
  const bare = (node) => { while (node && (ts.isJsxExpression(node) || ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression?.(node) || ts.isNonNullExpression(node))) node = node.expression; return node; };
  /** The number in 8, -8 or +8. */
  const number = (node) => { node = bare(node); if (!node) return; if (ts.isNumericLiteral(node)) return +node.text; if (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand)) return (node.operator === ts.SyntaxKind.MinusToken ? -1 : 1) * +node.operand.text; };
  const literal = (node) => { node = bare(node); if (node && ts.isStringLiteralLike(node)) return node.text; const n = number(node); return n === undefined ? undefined : String(n); };
  const nameOf = (node) => (ts.isIdentifier(node) || ts.isStringLiteralLike(node) ? node.text : text(node));
  const values = (node, label, property, value) => {
    for (const p of [...tokenProblems(property, value, ctx), ...rawValues(property, value)]) add(node, label, p.kind, p.value);
  };
  /** Numbers in a branch or fallback: a ? 8 : 4, x ?? 8. */
  const branches = (node) => { node = bare(node); if (!node) return []; if (ts.isConditionalExpression(node)) return [...branches(node.whenTrue), ...branches(node.whenFalse)]; if (ts.isBinaryExpression(node) && /^(\?\?|\|\|)$/.test(node.operatorToken.getText(tree))) return [...branches(node.left), ...branches(node.right)]; return [node]; };
  const isStyle = (object) => {
    for (let node = object.parent, i = 0; node && i < 5; i++, node = node.parent) {
      if ((ts.isAsExpression(node) || ts.isVariableDeclaration(node) || ts.isSatisfiesExpression?.(node)) && node.type) { if (/CSSProperties/.test(text(node.type))) return true; }
      if (ts.isJsxAttribute(node)) return /[sS]tyle$/.test(text(node.name));
      if (ts.isCallExpression(node)) return /set\w*Style/.test(text(node.expression)) || (/Object\.assign$/.test(text(node.expression)) && /\.style$/.test(text(node.arguments[0])));
      if (ts.isBlock(node)) return false;
    }
    return false;
  };
  /* Objects handed to style by name: const box = {...}; <div style={box}> */
  const styleNames = new Set([...source.matchAll(/[sS]tyle=\{\s*(?:\{\s*\.\.\.)?([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  const holder = (object) => { let node = object.parent; while (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node) || ts.isParenthesizedExpression(node))) node = node.parent; return node && (ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node) || ts.isBindingElement(node)) ? text(node.name) : ''; };
  const inAnimate = (object) => { for (let node = object.parent, i = 0; node && i < 4; i++, node = node.parent) if (ts.isCallExpression(node)) return /\.animate$/.test(text(node.expression)); return false; };

  const named = (node, name, value, group = '') => {
    for (const part of branches(value)) {
      const n = number(part);
      if (!n) continue;
      if (TIME_NAME.test(name) || TIME_NAME.test(group)) { done.add(part); add(node, name, 'raw time in code', String(n)); }
      else if ((SIZE_NAME.test(name) || SIZE_MAP.test(group)) && !(n === 1 && /opacity/i.test(name))) { done.add(part); add(node, name, 'raw size in code', String(n)); }
    }
  };

  const walk = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;

    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = text(node.name), tag = text(node.parent.parent.tagName), own = /^[a-z]/.test(tag), value = literal(node.initializer);
      if (/^(d|viewBox|xmlns|points|transform|className|id|key|role|lang|title|placeholder|htmlFor|href|type)$|^(aria|data)-/.test(name)) { const v = bare(node.initializer); if (v && ts.isStringLiteralLike(v)) done.add(v); }
      else if (value !== undefined && SIZE_ATTRIBUTE.test(name) && !SHAPES.test(tag) && /^-?[\d.]/.test(value)) {
        done.add(bare(node.initializer));
        if (/^-?[\d.]+$/.test(value)) { if (+value) add(node, `${tag} ${name}`, own ? 'svg size' : 'raw size in code', value); }
        else values(node, `${tag} ${name}`, 'width', value);
      } else if (value !== undefined && /^(fill|stroke|color|stopColor|floodColor)$/.test(name) && own) { done.add(bare(node.initializer)); values(node, `${tag} ${name}`, name === 'color' ? 'color' : 'fill', value); }
      else if (value !== undefined && /^stroke|[oO]pacity$/.test(name) && SHAPES.test(tag) || tag === 'svg' && /^stroke/.test(name)) done.add(bare(node.initializer));
      else named(node, name, node.initializer);
    }

    if (ts.isObjectLiteralExpression(node)) {
      const group = holder(node), style = isStyle(node) || styleNames.has(group), animate = !style && inAnimate(node);
      for (const item of node.properties) if (ts.isPropertyAssignment(item)) {
        const name = nameOf(item.name);
        if (style) for (const part of branches(item.initializer)) {
          const value = literal(part); if (value === undefined) continue;
          done.add(part);
          if (name.startsWith('--')) values(item, `style ${name}`, name, value); else add(item, `style ${name}`, 'inline style', value);
        } else if (animate) for (const part of branches(item.initializer)) {
          const value = literal(part); if (value === undefined) continue;
          done.add(part);
          if (/^(duration|delay|endDelay)$/.test(name)) { if (+value) add(item, `animate ${name}`, 'raw time in code', value); } else values(item, `animate ${name}`, name === 'easing' ? 'transition' : camel(name), value);
        } else named(item, group && (TIME_NAME.test(group) || SIZE_MAP.test(group)) ? `${group}.${name}` : name, item.initializer, group);
      }
    }

    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      const left = text(node.left), property = left.match(/\.style\.(\w+)$|\.style\[['"]([\w-]+)['"]\]$/);
      if (property) for (const part of branches(node.right)) { const value = literal(part); if (value !== undefined) { done.add(part); values(node, left, camel(property[1] ?? property[2]), value); } }
      else named(node, left.replace(/['"\]]+$/, ''), node.right);
    }

    /* A number added to a measured position: rect.bottom + 8, Math.max(8, rect.left). */
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.PlusToken, ts.SyntaxKind.MinusToken].includes(node.operatorToken.kind)) {
      const measured = (side) => { let hit = false; const look = (n) => { if (ts.isPropertyAccessExpression(n) && MEASURED.test(text(n)) || ts.isIdentifier(n) && MEASURED.test(n.text)) hit = true; if (!ts.isCallExpression(n) || /^Math\./.test(text(n.expression))) ts.forEachChild(n, look); }; look(side); return hit; };
      for (const [one, other] of [[node.left, node.right], [node.right, node.left]]) if (number(one) && !done.has(one) && measured(other)) { done.add(one); add(node, text(other).replace(/\s+/g, ' ').slice(0, 60), 'raw size in code', String(number(one))); }
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AsteriskToken) for (const [one, other] of [[node.left, node.right], [node.right, node.left]]) if (number(one) && !Number.isInteger(number(one)) && MEASURED.test(text(bare(other)))) add(node, text(other), 'raw size in code', String(number(one)));
    if (ts.isCallExpression(node)) {
      const call = text(node.expression), args = node.arguments;
      if (/^Math\.(min|max)$/.test(call) && args.some((a) => { let hit = false; const look = (n) => { if (ts.isPropertyAccessExpression(n) && MEASURED.test(text(n))) hit = true; ts.forEachChild(n, look); }; look(a); return hit; })) for (const a of args) if (Math.abs(number(a) ?? 0) > 1) add(a, call, 'raw size in code', String(number(a)));
      if (/(^|\.)set(Timeout|Interval)$/.test(call)) for (const part of args[1] ? branches(args[1]) : []) if (number(part)) { done.add(part); add(node, call.split('.').pop(), 'raw time in code', String(number(part))); }
      if (/\.style\.setProperty$/.test(call)) { const [name, value] = [literal(args[0]), literal(args[1])]; if (value !== undefined) { done.add(bare(args[1])); values(node, `style ${name ?? ''}`, name ?? '--x', value); } }
    }

    if ((ts.isVariableDeclaration(node) || ts.isBindingElement(node) || ts.isParameter(node) || ts.isPropertyDeclaration(node)) && node.initializer) named(node, text(node.name), node.initializer);

    if ((ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && !done.has(node)) {
      const value = node.text, parent = node.parent;
      const owner = (ts.isBindingElement(parent) || ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent) || ts.isParameter(parent)) ? text(parent.name).replace(/['"]/g, '') : 'text';
      const sentence = /[a-z]{2,} [a-z]{2,} [a-z]{2,}/i.test(value) && !/[(:]/.test(value);
      if (!sentence) {
        for (const [item, unit] of value.matchAll(/(?<![\w.#-])-?(?:\d*\.)?\d+(px|r?em|ms|s|pt|ch|[sld]?v[wh]|vmin|vmax)(?![\w-])/g)) if (parseFloat(item) && !(/v/.test(unit) && Math.abs(parseFloat(item)) === 100)) add(node, owner, /^m?s$/.test(unit) ? 'raw time in code' : 'raw size in code', item);
        for (const [item] of value.matchAll(/(?<![\w&/])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|color-mix)\(|cubic-bezier\(/gi)) add(node, owner, /bezier/.test(item) ? 'raw easing' : 'raw colour', item);
        if (/[cC]olor$|^(fill|stroke|background)$/.test(owner) && new RegExp(`^(?:${NAMED.source})$`, 'i').test(value)) add(node, owner, 'raw colour', value);
        for (const [, call, plain] of value.matchAll(/var\(--([\w-]+)|^([a-z][a-z0-9-]+)$/g)) {
          const name = call ?? plain; if (!name || name.endsWith('-')) continue;
          const token = ctx.tokens.get(name);
          if (token?.layer === 'primitive') add(node, 'token name', `primitive ${name.split('-')[0]}`, name);
          else if (token?.layer === 'component' && !ctx.owners.includes(token.owner)) { if (call) add(node, 'token name', 'token of another component', name); }
          else if (!token && TOKEN_NAME.test(name) && !CSS_NAME.test(name) && ![...ctx.tokens.keys()].some((k) => k.startsWith(`${name}-`))) add(node, 'token name', 'unknown token', name);
        }
      }
    }
    ts.forEachChild(node, walk);
  };
  walk(tree);
  return results;
}

/* ── One component folder ───────────────────────────────────────────────── */
export function checkFolder(dir, folder, tokens, ts) {
  const files = [];
  const collect = (path, prefix) => { for (const name of visible(path)) { const full = join(path, name); if (statSync(full).isDirectory()) { if (name !== 'node_modules' && name !== 'test-utils') collect(full, `${prefix}${name}/`); } else if (/\.css$|\.tsx?$/.test(name) && !/\.(test|stories|spec)\.|\.d\.ts$/.test(name)) files.push([prefix + name, readFileSync(full, 'utf8')]); } };
  collect(dir, '');
  const own = kebab(folder), locals = new Map();
  for (const [name, text] of files) if (name.endsWith('.css')) for (const d of readCss(text).declarations) if (d.property.startsWith('--')) locals.set(d.property.slice(2), [...(locals.get(d.property.slice(2)) ?? []), d.value]);
  const setInCode = new Set(files.filter(([name]) => !name.endsWith('.css')).flatMap(([, text]) => [...text.matchAll(/['"`]--([\w-]+)/g)].map((m) => m[1])));
  const ctx = { tokens, locals, setInCode, owners: [own, SHARED[own]].filter(Boolean) };
  const results = [], breakpoints = [];
  for (const [name, text] of files) {
    if (name.endsWith('.css')) { const r = checkCss(name, text, ctx); results.push(...r.results); breakpoints.push(...r.breakpoints); }
    else results.push(...checkCode(name, text, ctx, ts));
  }
  return { results, breakpoints, files: files.length };
}
export const findingKey = (f) => [f.file, f.where, f.property, f.kind, f.value].map((part) => part.replace(/\s+/g, ' ')).join(' | ');

/** Splits findings into new and allowed, and lists allowed entries that match nothing or have no reason. */
export function compare(findings, allow = {}) {
  const unused = new Set(Object.keys(allow)), fresh = [], allowed = [];
  for (const f of findings) {
    const key = findingKey(f);
    if (Object.hasOwn(allow, key)) { unused.delete(key); allowed.push(f); }
    else fresh.push(f);
  }
  const weak = Object.entries(allow).filter(([, why]) => typeof why !== 'string' || why.trim().length < 12).map(([key]) => key);
  return { fresh, allowed, unused: [...unused], weak };
}

/* ── Command line ───────────────────────────────────────────────────────── */
function main() {
  const args = process.argv.slice(2);
  const option = (name, fallback) => { const at = args.indexOf(`--${name}`); return at < 0 ? fallback : args.splice(at, 2)[1]; };
  const flag = (name) => { const at = args.indexOf(`--${name}`); return at >= 0 && Boolean(args.splice(at, 1)); };
  const tokens = readTokens(option('tokens', 'packages/tokens/src')), root = option('components', 'packages/components/src'), allowedDir = option('allowed', 'scripts/token-check');
  const asJson = flag('json');
  const stop = (message) => { console.error(message); process.exit(2); };
  const odd = args.find((a) => a.startsWith('--')); if (odd) stop(`Unknown option ${odd}.`);
  let ts; try { ts = createRequire(join(process.cwd(), 'package.json'))('typescript'); } catch { stop('Cannot find typescript. Run this from the repo root, after pnpm install.'); }
  const folders = visible(root).filter((name) => name !== 'test-utils' && statSync(join(root, name)).isDirectory());
  if (!folders.length || !tokens.size) stop('Found no components or no tokens. Check --components and --tokens.');
  const missing = args.find((name) => !folders.includes(name)); if (missing) stop(`No component called ${missing}.`);
  const files = visible(allowedDir).filter((name) => name.endsWith('.json'));
  const read = (name) => (existsSync(join(allowedDir, `${name}.json`)) ? JSON.parse(readFileSync(join(allowedDir, `${name}.json`), 'utf8')) : {});

  const report = {}; let count = 0;
  for (const folder of args.length ? args : folders) {
    const { results, breakpoints, files: n } = checkFolder(join(root, folder), folder, tokens, ts); count += n;
    report[folder] = { ...compare(results, read(folder).allow), breakpoints };
  }
  const lost = args.length ? [] : files.map((f) => f.slice(0, -5)).filter((name) => !folders.includes(name));
  const sum = (key) => Object.values(report).reduce((total, r) => total + r[key].length, 0);
  if (asJson) console.log(JSON.stringify(report, null, 1));
  else {
    const line = (folder, f) => `  ${folder}/${f.file}:${f.line}  ${f.property}: ${f.value}  (${f.kind})`;
    for (const [folder, r] of Object.entries(report)) {
      r.fresh.forEach((f) => console.log(line(folder, f)));
      r.unused.forEach((k) => console.log(`  ${folder}: allowed, but no longer there. Remove the entry.  ${k}`));
      r.weak.forEach((k) => console.log(`  ${folder}: allowed without a reason.  ${k}`));
    }
    lost.forEach((name) => console.log(`  ${name}.json belongs to no component. Remove or rename it.`));
    console.log(`${count} files. ${sum('fresh')} new, ${sum('allowed')} allowed with a reason, ${sum('breakpoints')} screen sizes compared with breakpoint.json.`);
  }
  const failed = sum('fresh') + sum('unused') + sum('weak') + lost.length;
  process.exitCode = failed ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
