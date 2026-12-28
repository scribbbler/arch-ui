/**
 * Looks up what the CSS of a component really says, for the tables on the Specs tab.
 *
 * It never opens a browser. You name an element by its classes, and it works out which rules
 * win: in light mode, on a wide screen, without high contrast.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SOURCE } from './components.js';

const TOKENS = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/tokens/build/json/tokens.json'), 'utf8'));

const SCREEN_WIDTH = 1280;
const INHERITED = ['color', 'font-size', 'line-height', 'font-weight', 'letter-spacing', 'font-family', 'text-transform', 'text-align', 'cursor'];

/* ─── Reading CSS ────────────────────────────────────────────────────────────── */

/** Splits at a sign that is not inside brackets or quotes. */
function splitAt(text, isSign) {
  const parts = [''];
  let depth = 0;
  let quote = '';
  for (const char of text) {
    if (quote) quote = char === quote ? '' : quote;
    else if (char === '"' || char === "'") quote = char;
    else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    if (!depth && !quote && isSign(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}
const splitCommas = (text) => splitAt(text, (char) => char === ',');
const splitWords = (text) => splitAt(text, (char) => /\s/.test(char));

/** Whether an `@` rule counts in light mode, on a wide screen that people use with a mouse. */
function isUsed(rule) {
  const [, name, condition = ''] = rule.match(/^@([\w-]+)\s*(.*)$/s);
  if (['layer', 'supports'].includes(name)) return !/\bnot\b/.test(condition);
  if (!['media', 'container'].includes(name)) return false;
  return [...condition.matchAll(/\(([^()]*)\)/g)].every(([, test]) => {
    if (/^(hover:\s*hover|pointer:\s*fine|forced-colors:\s*none|prefers-reduced-motion:\s*no-preference)$/.test(test)) return true;
    const [, sign, size] = test.match(/^width\s*([<>]=?)\s*(\d+)px$/) ?? [];
    const [, end, limit] = test.match(/^(min|max)-width:\s*(\d+)px$/) ?? [];
    if (size) return sign.startsWith('>') ? SCREEN_WIDTH >= size : SCREEN_WIDTH < size;
    if (limit) return end === 'min' ? SCREEN_WIDTH >= limit : SCREEN_WIDTH <= limit;
    return false;
  }) && !/\bprint\b/.test(condition);
}

/** Every rule that counts, as `{ selector, declarations }`, in the order of the file. */
function readRules(css) {
  const rules = [];
  const read = (text) => {
    let start = 0;
    while (true) {
      const open = text.indexOf('{', start);
      if (open < 0) return;
      let close = open;
      for (let depth = 0; close < text.length; close += 1) {
        if (text[close] === '{') depth += 1;
        if (text[close] === '}' && --depth === 0) break;
      }
      const head = text.slice(start, open).split(';').at(-1).trim();
      const body = text.slice(open + 1, close);
      if (!head.startsWith('@')) rules.push({ selector: head, declarations: readDeclarations(body) });
      else if (isUsed(head)) read(body);
      start = close + 1;
    }
  };
  read(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  return rules;
}

const readDeclarations = (body) =>
  splitAt(body, (char) => char === ';').flatMap((line) => {
    const [, name, value, important] = line.match(/^([\w-]+)\s*:\s*([\s\S]*?)\s*(!important)?$/) ?? [];
    return name ? toLonghands(name, value.replace(/\s+/g, ' ')).map(([key, part]) => ({ name: key, value: part, isImportant: Boolean(important) })) : [];
  });

const SIDES = { top: 'block-start', bottom: 'block-end', left: 'inline-start', right: 'inline-end' };
const LOGICAL = { width: 'inline-size', height: 'block-size' };

/** One way to write each property, so that `padding` and `padding-inline` can be compared. */
function toLonghands(name, value) {
  const [, limit = '', size] = name.match(/^(min-|max-)?(width|height)$/) ?? [];
  if (size) return [[`${limit}${LOGICAL[size]}`, value]];
  const [, box, side] = name.match(/^(padding|margin|border)-(top|bottom|left|right)$/) ?? [];
  if (side) return toLonghands(`${box}-${SIDES[side]}`, value);

  const [, space, axis] = name.match(/^(padding|margin)(?:-(block|inline))?$/) ?? [];
  if (space) {
    const parts = splitWords(value);
    if (axis) return [[`${space}-${axis}-start`, parts[0]], [`${space}-${axis}-end`, parts[1] ?? parts[0]]];
    const [top, right = top, bottom = top, left = right] = parts;
    return [[`${space}-block-start`, top], [`${space}-inline-end`, right], [`${space}-block-end`, bottom], [`${space}-inline-start`, left]];
  }
  if (/^border(-(block|inline)(-(start|end))?)?$/.test(name)) return readBorder(name, value);
  if (name === 'outline') return [[name, value], ...readBorder(name, value).slice(1)];
  if (name === 'background') return [[name, value], [/url\(|gradient/.test(value) ? 'background-image' : 'background-color', value]];
  if (name === 'gap') return [[name, value], ['row-gap', splitWords(value)[0]], ['column-gap', splitWords(value).at(-1)]];
  return [[name, value]];
}

function readBorder(name, value) {
  const parts = splitWords(value);
  const isWidth = (part) => /width|^\d|^calc|ring/.test(part) && !/color/.test(part);
  const width = value === 'none' ? '0' : parts.find(isWidth);
  const color = parts.find((part) => part !== width && !/^(solid|dashed|dotted|none)$/.test(part));
  return [[name, value], ...(width ? [[`${name}-width`, width]] : []), ...(color ? [[`${name}-color`, color]] : [])];
}

/* ─── Matching an element ────────────────────────────────────────────────────── */

/** `.a:hover` as a list of simple tests, and `.a .b` as a list of those with the sign between them. */
function readSelector(selector) {
  const steps = [];
  let sign = ' ';
  let rest = selector.trim();
  while (rest) {
    const between = rest.match(/^\s*([>+~])\s*|^\s+/);
    if (between) {
      sign = between[1] ?? ' ';
      rest = rest.slice(between[0].length);
      continue;
    }
    const tests = [];
    while (rest && !/^[\s>+~]/.test(rest)) {
      const [token] = rest.match(/^(\.[\w-]+|#[\w-]+|\[[^\]]*\]|::[\w-]+|:[\w-]+|\*|[\w-]+)/) ?? [];
      if (!token) throw new Error(`Can't read the selector "${selector}"`);
      rest = rest.slice(token.length);
      let inside;
      if (token[0] === ':' && rest[0] === '(') {
        let end = 0;
        for (let depth = 0; end < rest.length; end += 1) {
          if (rest[end] === '(') depth += 1;
          if (rest[end] === ')' && --depth === 0) break;
        }
        inside = rest.slice(1, end);
        rest = rest.slice(end + 1);
      }
      tests.push({ token, inside });
    }
    steps.push({ sign, tests });
    sign = ' ';
  }
  return steps;
}

const toKey = (token) => token.replace(/["'\s]/g, '');
/** `:has(option)` counts when the element is written with the same words. */
const toName = ({ token, inside }) => toKey(inside === undefined ? token : `${token}(${inside})`);

/**
 * An element with the ones around it, from `.superui-card .superui-card__title:hover`. What isn't
 * named isn't true, so a rule with `:not(:disabled)` counts and one with `:disabled` doesn't.
 */
const readElement = (selector) => readSelector(selector).map(({ tests }) => new Set(tests.map(toName)));

/** `[1, 2, 0]` for how much a selector counts, or undefined when it isn't about this element. */
function match(steps, chain) {
  const last = steps.at(-1);
  const element = chain.at(-1);
  if (!element) return undefined;
  const isPart = (set) => [...set].some((key) => key.startsWith('::'));
  if (isPart(element) !== last.tests.some(({ token }) => token.startsWith('::'))) return undefined;

  const weight = [0, 0, 0];
  const add = (more) => more.forEach((amount, index) => (weight[index] += amount));
  for (const { token, inside } of last.tests) {
    if ([':is', ':where', ':not'].includes(token)) {
      const options = splitCommas(inside).map(readSelector);
      /* What is inside is about the element itself, not about its ::before. */
      const own = [...chain.slice(0, -1), new Set([...element].filter((key) => !key.startsWith('::')))];
      const found = options.map((option) => match(option, own)).filter(Boolean);
      if (token === ':not' ? found.length : !found.length) return undefined;
      if (token !== ':where') add((token === ':not' ? options.map(weigh) : found).sort(compare).at(-1));
    } else if (token === '*') continue;
    else if (inside !== undefined) {
      if (token !== ':has' || !element.has(toName({ token, inside }))) return undefined;
      add(splitCommas(inside).map((part) => weigh(readSelector(part))).sort(compare).at(-1));
    } else if (element.has(toKey(token))) add(weighToken(token));
    else return undefined;
  }
  if (steps.length === 1) return weight;
  if ('+~'.includes(last.sign)) return undefined;
  for (let end = chain.length - 1; end > 0; end -= 1) {
    const outer = match(steps.slice(0, -1), chain.slice(0, end));
    if (outer) return weight.map((amount, index) => amount + outer[index]);
  }
  return undefined;
}

const weighToken = (token) => (token[0] === '#' ? [1, 0, 0] : token.startsWith('::') || /^\w/.test(token) ? [0, 0, 1] : [0, 1, 0]);
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const weigh = (steps) =>
  steps.flatMap(({ tests }) => tests).reduce((sum, { token, inside }) => {
    if (token === ':where' || token === '*') return sum;
    const more = inside === undefined ? weighToken(token) : splitCommas(inside).map((part) => weigh(readSelector(part))).sort(compare).at(-1);
    return sum.map((amount, index) => amount + more[index]);
  }, [0, 0, 0]);

/* ─── Values ─────────────────────────────────────────────────────────────────── */

const cssFiles = (folder) =>
  fs
    .readdirSync(path.join(SOURCE, folder), { recursive: true })
    .map(String)
    .filter((name) => /(^|\/)[^./][^/]*\.css$/.test(name))
    .sort();

const styles = new Map();

/** The rules of a component. They are read again when a file changes. */
function getRules(folder) {
  const files = cssFiles(folder).map((name) => path.join(SOURCE, folder, name));
  const stamp = files.map((file) => fs.statSync(file).mtimeMs).join();
  if (styles.get(folder)?.stamp !== stamp) {
    const css = files.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
    const rules = readRules(css).flatMap(({ selector, declarations }) =>
      splitCommas(selector).map((one) => ({ steps: readSelector(one), declarations })),
    );
    styles.set(folder, { stamp, css, rules });
  }
  return styles.get(folder);
}

function findOwn(rules, chain, name) {
  let best;
  for (const { steps, declarations } of rules) {
    const found = declarations.findLast((declaration) => declaration.name === name);
    const weight = found && match(steps, chain);
    if (!weight) continue;
    const isStronger = !best || Number(found.isImportant) - Number(best.found.isImportant) || compare(weight, best.weight);
    if (isStronger === true || isStronger >= 0) best = { found, weight };
  }
  return best?.found.value;
}

/** What a property is on an element, as the CSS says it. */
function findValue(rules, chain, name) {
  const own = findOwn(rules, chain, name);
  const goesDown = INHERITED.includes(name) || name.startsWith('--');
  if (own === 'inherit' || (own === undefined && goesDown)) return chain.length > 1 ? findValue(rules, chain.slice(0, -1), name) : undefined;
  if (own === 'currentColor') return findValue(rules, chain, 'color') ?? own;
  return own;
}

/** Works out `calc(2 * 4px)`. What it can't work out stays as it is. */
function calculate(text) {
  const inside = text.match(/^calc\((.*)\)$/s)?.[1];
  if (!inside || !/^[\d\s.+*/()-]*(px[\d\s.+*/()-]*)*$/.test(inside)) return text;
  const result = new Function(`return ${inside.replaceAll('px', '')}`)();
  return `${Number(result.toFixed(2))}px`;
}

/** The value without `var()`, and the tokens it came from. */
function resolve(rules, chain, value, tokens = [], depth = 0) {
  if (depth > 12) throw new Error(`"${value}" points to itself`);
  let text = value;
  for (let start = text.indexOf('var('); start >= 0; start = text.indexOf('var(')) {
    let end = start + 3;
    for (let open = 0; end < text.length; end += 1) {
      if (text[end] === '(') open += 1;
      if (text[end] === ')' && --open === 0) break;
    }
    const [name, fallback] = splitCommas(text.slice(start + 4, end));
    const own = findValue(rules, chain, name);
    const token = TOKENS[name.slice(2)];
    let found;
    if (own !== undefined) found = resolve(rules, chain, own, tokens, depth + 1).text;
    else if (token) {
      tokens.push(name.slice(2));
      found = String(token.$value);
    } else if (fallback !== undefined) found = resolve(rules, chain, fallback, tokens, depth + 1).text;
    else return { text: undefined, tokens };
    text = text.slice(0, start) + found + text.slice(end + 1);
  }
  return { text: calculate(text), tokens: [...new Set(tokens)] };
}

/** `padding-inline` for `padding-inline-start` and `-end`, when a rule sets only one of them. */
function toQuestions(name) {
  const [, box, axis] = name.match(/^(padding|margin)(?:-(block|inline))?$/) ?? [];
  if (!box) return toLonghands(name, 'x').slice(0, 1).map(([key]) => key);
  if (axis) return [`${box}-${axis}-start`, `${box}-${axis}-end`];
  return ['block-start', 'inline-end', 'block-end', 'inline-start'].map((side) => `${box}-${side}`);
}

/**
 * What `property` is on `element` in the CSS of `folders`: `{ text: '48px', tokens: ['button-height-medium'] }`,
 * or undefined when no rule sets it. It throws when a class isn't in the CSS at all.
 */
function lookUp(folders, element, property) {
  const found = folders.map(getRules);
  const css = found.map((style) => style.css).join('\n');
  for (const name of element.match(/\.[\w-]+/g) ?? []) {
    if (!new RegExp(`\\${name}(?![\\w-])`).test(css)) throw new Error(`there is no class ${name} in the CSS of ${folders.join(' and ')}`);
  }
  const rules = found.flatMap((style) => style.rules);
  const chain = readElement(element);
  const answers = toQuestions(property).map((name) => {
    const value = findValue(rules, chain, name);
    return value === undefined ? undefined : resolve(rules, chain, value);
  });
  if (answers.every((answer) => answer?.text === undefined)) return undefined;
  const texts = answers.map((answer) => answer?.text ?? '0');
  /* `8px 16px 8px 16px` is `8px 16px`, and that of one value is that value. */
  if (texts.length === 4 && texts[3] === texts[1]) texts.pop();
  if (texts.length === 3 && texts[2] === texts[0]) texts.pop();
  if (texts.length === 2 && texts[1] === texts[0]) texts.pop();
  return { text: texts.join(' '), tokens: [...new Set(answers.flatMap((answer) => answer?.tokens ?? []))] };
}

/** Every `[property, value]` in the CSS of `folders`. */
const listDeclarations = (folders) =>
  folders.flatMap((folder) => {
    const css = getRules(folder).css.replace(/\/\*[\s\S]*?\*\//g, '');
    return [...css.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)/g)].map(([, property, value]) => [property, value]);
  });

/** What a property is for. A variable such as `--superui-floating-bg` stands for the properties that use it. */
function followProperty(property, declarations, seen = []) {
  if (!property.startsWith('--')) return [property];
  if (seen.includes(property)) return [];
  const users = declarations.filter(([, value]) => new RegExp(`var\\(${property}(?![\\w-])`).test(value));
  return users.flatMap(([user]) => followProperty(user, declarations, [...seen, property]));
}

/** Every token in the CSS of `folders`, with the properties it is used for. */
function listTokens(folders) {
  const found = new Map();
  const declarations = listDeclarations(folders);
  for (const [property, value] of declarations) {
    for (const [, name] of value.matchAll(/var\(--([\w-]+)/g)) {
      if (TOKENS[name]) found.set(name, new Set([...(found.get(name) ?? []), ...followProperty(property, declarations)]));
    }
  }
  return [...found]
    .map(([name, properties]) => ({ name, type: TOKENS[name].$type, value: String(TOKENS[name].$value), dark: TOKENS[name].dark && String(TOKENS[name].dark.$value), properties: [...properties] }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** `[name, value]` of one token, or of all that start with what is before the `*`. */
function findTokens(question) {
  const names = Object.keys(TOKENS).filter((name) => (question.endsWith('*') ? name.startsWith(question.slice(0, -1)) : name === question));
  if (!names.length) throw new Error(`there is no token ${question}`);
  return names.map((name) => [name, String(TOKENS[name].$value)]);
}

const isColorToken = (name) => TOKENS[name]?.$type === 'color';

export { findTokens, isColorToken, listTokens, lookUp };
