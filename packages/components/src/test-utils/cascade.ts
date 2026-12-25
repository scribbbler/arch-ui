import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Test helper that works out which CSS declaration wins for an element.
 *
 * jsdom can't put an element into :hover, :active, or :focus-visible, so this
 * parses the real stylesheets, swaps those pseudo-classes for data attributes
 * (which have the same specificity), and picks the winning declaration by
 * specificity, then source order.
 *
 * It doesn't check painting, transitions, or stylesheets that aren't passed in.
 */

export type State = 'hover' | 'active' | 'focus-visible';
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

/** Reads a file by its path from packages/components/src. */
export const readSource = (path: string) =>
  readFileSync(resolve(import.meta.dirname, '..', path), 'utf8');

/* ─── Cascade ────────────────────────────────────────────────────────────────── */

/**
 * Counts classes, attributes, and pseudo-classes, including those inside
 * :not(), as 100 each, and element names as 1 each.
 */
function getSpecificity(selector: string): number {
  if (/#|:(is|where|has)\(/.test(selector)) {
    throw new Error(`Selector not supported by this test: ${selector}`);
  }
  /* The text in :dir(rtl) or :nth-child(odd) isn't a selector. */
  const plain = selector.replace(/(:(?:dir|lang|nth-[\w-]+))\([^)]*\)/g, '$1');
  const classes = plain.match(/\.[\w-]+|\[[^\]]+\]|:(?!not\()[\w-]+/g) ?? [];
  const elements = plain.match(/(?<=^|[\s>+~(])[a-z][\w-]*/g) ?? [];
  return classes.length * 100 + elements.length;
}

const normalizeQuery = (query: string) => query.replace(/\s/g, '');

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
      const isMatch = queries.get(normalizeQuery(query));
      if (isMatch === false) return [];
      return flatten(cssRules, queries, isMatch ? unknownQuery : query);
    }
    const { selectorText, style } = rule as CSSStyleRule;
    return selectorText
      .split(',')
      .map((part) => {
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

/**
 * Reads a declaration, including a background color set with the `background`
 * shorthand. Only a single color or `none` is supported in the shorthand.
 */
function getValue(style: CSSStyleDeclaration, property: string): string {
  const value = style.getPropertyValue(property);
  if (value || property !== 'background-color') return value;
  const shorthand = style.getPropertyValue('background');
  return shorthand === 'none' ? 'transparent' : shorthand;
}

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
      const selector = rule.selector.replace(/:(hover|active|focus-visible)/g, '[data-test-$1]');
      if (!matches(element, selector)) continue;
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
