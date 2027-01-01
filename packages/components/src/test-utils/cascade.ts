import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Test helper that works out which CSS declaration wins for an element.
 *
 * jsdom can't put an element into :hover, :active, :focus-visible or :open, so
 * this parses the real stylesheets, swaps those pseudo-classes for data
 * attributes (which have the same specificity), and picks the winning
 * declaration by specificity, then source order. An element that really has
 * focus also matches :focus and :focus-within.
 *
 * It doesn't check painting, transitions, or stylesheets that aren't passed in.
 */

export type State = 'hover' | 'active' | 'focus' | 'focus-visible' | 'focus-within' | 'open';
export type Pseudo = '' | '::before' | '::after';

interface ResolverOptions {
  /** Applies rules inside `prefers-reduced-motion: reduce`. */
  reducedMotion?: boolean;
  /**
   * Says whether other media, container, or supports queries match, such as
   * `{ '(inline-size > 600px)': true }`. Reading a value that depends on a query
   * that isn't listed throws an error.
   */
  queries?: Record<string, boolean>;
}

interface FlatRule {
  selector: string;
  pseudo: string;
  style: CSSStyleDeclaration;
  /** A query around the rule that the test didn't list */
  unknownQuery?: string;
}

const sourceFolder = resolve(import.meta.dirname, '..');

/** Reads a file by its path from packages/components/src. */
export const readSource = (path: string) => readFileSync(resolve(sourceFolder, path), 'utf8');

/** Lists the files that ship, by their path from packages/components/src. */
export const listSources = (): string[] =>
  globSync('**/*.{css,ts,tsx}', { cwd: sourceFolder }).filter(
    (path: string) => !/\.test\.|test-utils/.test(path)
  );

/* ─── Cascade ────────────────────────────────────────────────────────────────── */

/** Splits at commas, but not at those inside parentheses, brackets or quotes. */
export function splitList(list: string): string[] {
  const parts = [''];
  let depth = 0;
  let quote = '';
  for (const char of list) {
    if (quote) quote = char === quote ? '' : quote;
    else if (char === '"' || char === "'") quote = char;
    else if ('(['.includes(char)) depth++;
    else if (')]'.includes(char)) depth--;
    else if (char === ',' && !depth) {
      parts.push('');
      continue;
    }
    parts[parts.length - 1] += char;
  }
  return parts;
}

/**
 * Counts classes, attributes, and pseudo-classes as 100 each, and element names
 * as 1 each. :is(), :not() and :has() count as their most specific selector, and
 * :where() as nothing.
 */
export function getSpecificity(selector: string): number {
  let nested = 0;
  let plain = selector;
  /* Innermost first, so a list inside a list has already been counted. */
  const list = /:(is|not|has|where)\(((?:[^()"']|"[^"]*"|'[^']*'|\((?:[^()]*)\))*)\)/;
  for (let match = plain.match(list); match; match = plain.match(list)) {
    if (match[1] !== 'where') nested += Math.max(...splitList(match[2]).map(getSpecificity));
    plain = plain.replace(match[0], '');
  }
  if (plain.includes('#')) throw new Error(`Selector not supported by this test: ${selector}`);
  /* The text in :dir(rtl) or :nth-child(odd) isn't a selector. */
  plain = plain.replace(/(:(?:dir|lang|nth-[\w-]+))\([^)]*\)/g, '$1');
  const classes = plain.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) ?? [];
  const elements = plain.match(/(?<=^|[\s>+~(])[a-z][\w-]*/g) ?? [];
  return nested + classes.length * 100 + elements.length;
}

const normalizeQuery = (query: string) => query.replace(/\s/g, '');

/** Reads a query made of others, such as `(hover: hover) and (forced-colors: none)`. */
function getMatchOfParts(query: string, queries: Map<string, boolean>): boolean | undefined {
  const parts = query.split(' and ').map((part) => queries.get(normalizeQuery(part)));
  if (parts.includes(false)) return false;
  return parts.includes(undefined) ? undefined : true;
}

function flatten(
  rules: CSSRuleList,
  queries: Map<string, boolean>,
  unknownQuery?: string
): FlatRule[] {
  return Array.from(rules).flatMap((rule): FlatRule[] => {
    if (!('selectorText' in rule)) {
      /* Only a grouping rule, such as @media, has both a condition and rules. */
      const { cssRules, conditionText, containerQuery } = rule as CSSContainerRule;
      const query = containerQuery ?? conditionText;
      if (!cssRules || !query) return [];
      const isMatch = queries.get(normalizeQuery(query)) ?? getMatchOfParts(query, queries);
      if (isMatch === false) return [];
      return flatten(cssRules, queries, isMatch ? unknownQuery : query);
    }
    const { selectorText, style } = rule as CSSStyleRule;
    return splitList(selectorText).map((part) => {
      const [selector, pseudo] = part.trim().split('::');
      return { selector, pseudo: pseudo ? `::${pseudo}` : '', style, unknownQuery };
    });
  });
}

function parse(css: string, queries: Map<string, boolean>): FlatRule[] {
  if (/!important|@layer|@scope/.test(css)) {
    throw new Error('!important, @layer, and @scope are not supported by this test');
  }
  const element = document.createElement('style');
  element.textContent = css;
  document.head.append(element);
  const rules = element.sheet ? flatten(element.sheet.cssRules, queries) : [];
  element.remove();
  return rules;
}

/** The same size in other words. One file can set `width`, and another `inline-size`. */
const SAME: Record<string, string> = { 'inline-size': 'width', 'block-size': 'height', width: 'inline-size', height: 'block-size' };

/**
 * Reads a declaration, including a background color set with the `background`
 * shorthand. Only a single color or `none` is supported in the shorthand.
 */
function getValue(style: CSSStyleDeclaration, property: string): string {
  const value = style.getPropertyValue(property) || (SAME[property] ? style.getPropertyValue(SAME[property]) : '');
  if (value || property !== 'background-color') return value;
  const shorthand = style.getPropertyValue('background');
  return shorthand === 'none' ? 'transparent' : shorthand;
}

const STATES = /:(hover|active|focus-visible|focus-within|focus|open)(?![\w-])/g;

/** Swaps states for data attributes. */
const swapStates = (selector: string) => selector.replace(STATES, '[data-test-$1]');

/**
 * The same, but keeps :focus and :focus-within, for an element that really has focus.
 * jsdom remembers whether a selector matched until the page changes, and focus doesn't
 * count as a change. So each selector gets a part that is always true and never the same.
 */
let count = 0;
const keepFocus = (selector: string) =>
  selector.replace(STATES, (pseudo, state: State) =>
    /^focus(-within)?$/.test(state) ? `${pseudo}:not([data-test-${count++}])` : `[data-test-${state}]`
  );

/** Checks a selector, reading :dir() from the closest dir attribute. */
function matches(element: Element, selector: string): boolean {
  const direction = selector.match(/:dir\((\w+)\)/)?.[1];
  const actual = element.closest('[dir]')?.getAttribute('dir') ?? 'ltr';
  if (direction && direction !== actual) return false;
  return element.matches(selector.replace(/:dir\(\w+\)/, ''));
}

/**
 * Loads stylesheets, in cascade order, and returns a function that gives the
 * winning value for a property when an element is in the given states. Pass
 * `within` when the states belong to an ancestor, such as a hovered button.
 */
export function createStyleResolver(
  paths: string[],
  { reducedMotion = false, queries = {} }: ResolverOptions = {}
) {
  const allQueries = new Map(
    Object.entries({
      '(hover: hover)': true,
      '(prefers-reduced-motion: reduce)': reducedMotion,
      '(forced-colors: active)': false,
      '(forced-colors: none)': !queries['(forced-colors: active)'],
      'not selector(:open)': false,
      ...queries,
    }).map(([query, isMatch]) => [normalizeQuery(query), isMatch])
  );
  const rules = parse(paths.map(readSource).join('\n'), allQueries);

  return (
    element: Element,
    property: string,
    states: readonly State[] = [],
    pseudo: Pseudo = '',
    within: Element = element
  ): string => {
    states.forEach((state) => within.setAttribute(`data-test-${state}`, ''));
    let value = '';
    let highest = -1;
    for (const rule of rules) {
      if (rule.pseudo !== pseudo) continue;
      const declared = getValue(rule.style, property);
      if (!declared) continue;
      /* Real focus counts too, so a test can use either. */
      const isMatch = [swapStates, keepFocus].some((swap) => matches(element, swap(rule.selector)));
      if (!isMatch) continue;
      if (rule.unknownQuery) {
        throw new Error(
          `${property} depends on "${rule.unknownQuery}". List it in the queries option.`
        );
      }
      const specificity = getSpecificity(rule.selector);
      if (specificity < highest) continue;
      highest = specificity;
      value = declared;
    }
    states.forEach((state) => within.removeAttribute(`data-test-${state}`));
    return value;
  };
}

/** Pointer states to check. A press on a touch screen has no hover. */
export const interactions: { name: 'rest' | 'hover' | 'pressed'; states: State[] }[] = [
  { name: 'rest', states: [] },
  { name: 'hover', states: ['hover'] },
  { name: 'pressed', states: ['hover', 'active'] },
  { name: 'pressed', states: ['active'] },
];
