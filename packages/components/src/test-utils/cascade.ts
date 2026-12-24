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
}

interface FlatRule {
  selector: string;
  pseudo: string;
  style: CSSStyleDeclaration;
}

/** Reads a file by its path from packages/components/src. */
export const readSource = (path: string) =>
  readFileSync(resolve(import.meta.dirname, '..', path), 'utf8');

/* ─── Cascade ────────────────────────────────────────────────────────────────── */

/** Counts classes, attributes, and pseudo-classes, including those inside :not(). */
function getSpecificity(selector: string): number {
  if (/#|:(is|where|has)\(|^[a-z]|[\s>+~][a-z]/.test(selector)) {
    throw new Error(`Selector not supported by this test: ${selector}`);
  }
  return selector.match(/\.[\w-]+|\[[^\]]+\]|:(?!not\()[\w-]+/g)?.length ?? 0;
}

function flatten(rules: CSSRuleList, media: string[]): FlatRule[] {
  return Array.from(rules).flatMap((rule): FlatRule[] => {
    if ('media' in rule) {
      const { media: query, cssRules } = rule as CSSMediaRule;
      return media.includes(query.mediaText.replace(/\s/g, '')) ? flatten(cssRules, media) : [];
    }
    if (!('selectorText' in rule)) return [];
    const { selectorText, style } = rule as CSSStyleRule;
    return selectorText
      .split(',')
      .map((part) => {
        const [selector, pseudo] = part.trim().split('::');
        return { selector, pseudo: pseudo ? `::${pseudo}` : '', style };
      });
  });
}

function parse(css: string, media: string[]): FlatRule[] {
  if (/!important|@layer|@scope/.test(css)) {
    throw new Error('!important, @layer, and @scope are not supported by this test');
  }
  const element = document.createElement('style');
  element.textContent = css;
  document.head.append(element);
  const rules = element.sheet ? flatten(element.sheet.cssRules, media) : [];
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
export function createStyleResolver(paths: string[], { reducedMotion = false }: ResolverOptions = {}) {
  const media = ['(hover:hover)', ...(reducedMotion ? ['(prefers-reduced-motion:reduce)'] : [])];
  const rules = parse(paths.map(readSource).join('\n'), media);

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
