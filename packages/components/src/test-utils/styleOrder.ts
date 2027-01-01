import { getSpecificity, splitList } from './cascade';

/**
 * Finds styles that only win because their file happens to load last.
 *
 * Say that Banner makes its close button 24px, and Button says 36px for the same button. If both
 * selectors count the same, the last file on the page wins. Each app loads the files in its own
 * order, so the button can be 24px in one app and 36px in the next.
 */

interface Declaration {
  file: string;
  /** The selector with states as attributes, and without a pseudo-element. */
  selector: string;
  written: string;
  specificity: number;
  pseudo: string;
  states: string[];
  /** The queries around the rule, such as `@media (hover: hover)`. */
  queries: string[];
  property: string;
  value: string;
  /** Its place among all declarations. */
  index: number;
}

const STATE = /:(hover|active|focus-visible|focus-within|focus|open)(?![\w-])/g;
/* A state in here has to be off, not on. */
const NOT = /:not\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g;

const SIDES = ['block-start', 'block-end', 'inline-start', 'inline-end'];
const LOGICAL: Record<string, string> = { top: 'block-start', bottom: 'block-end', left: 'inline-start', right: 'inline-end' };
const EDGE = ['width', 'style', 'color'];
const SHORTHANDS: Record<string, string[]> = {
  background: ['background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'background-clip'],
  outline: ['outline-width', 'outline-style', 'outline-color'],
  font: ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height'],
  flex: ['flex-grow', 'flex-shrink', 'flex-basis'],
  gap: ['row-gap', 'column-gap'],
  overflow: ['overflow-x', 'overflow-y'],
  transition: ['transition'],
  'text-decoration': ['text-decoration-line', 'text-decoration-style', 'text-decoration-color'],
};
const SAME: Record<string, string> = {
  width: 'inline-size', height: 'block-size', 'min-width': 'min-inline-size', 'min-height': 'min-block-size',
  'max-width': 'max-inline-size', 'max-height': 'max-block-size', 'overflow-inline': 'overflow-x', 'overflow-block': 'overflow-y',
};

/** The properties that a declaration really sets. Two files can say the same thing in other words. */
function expand(property: string): string[] {
  if (SAME[property]) return [SAME[property]];
  if (SHORTHANDS[property]) return SHORTHANDS[property];
  const name = property.replace(/\b(top|bottom|left|right)\b/, (side) => LOGICAL[side]);
  if (/^inset|^(block|inline)-(start|end)$/.test(name)) {
    const side = name.replace(/^inset-?/, '');
    return SIDES.filter((one) => one.startsWith(side)).map((one) => `inset-${one}`);
  }
  const [, box, side] = /^(padding|margin)-?(.*)$/.exec(name) ?? [];
  if (box) return SIDES.filter((one) => one.startsWith(side)).map((one) => `${box}-${one}`);
  if (/^border(?!-(radius|spacing|collapse|image|start|end|top|bottom))/.test(name)) {
    const edge = EDGE.find((one) => name.endsWith(one));
    const at = name.replace(/^border-?/, '').replace(/-?(width|style|color)$/, '');
    return SIDES.filter((one) => one.startsWith(at)).flatMap((one) => (edge ? [edge] : EDGE).map((part) => `border-${one}-${part}`));
  }
  return [property];
}

const clean = (value: string) => value.replace(/\s+/g, ' ').trim();

function read([file, source]: [string, string]): Declaration[] {
  const found: Declaration[] = [];
  const css = source.replace(/\/\*[^]*?\*\//g, '');
  const walk = (text: string, queries: string[]) => {
    let at = 0;
    for (let open = text.indexOf('{'); open >= 0; open = text.indexOf('{', at)) {
      const head = clean(text.slice(at, open).replace(/^[^]*;/, ''));
      let depth = 1;
      let end = open + 1;
      for (; depth && end < text.length; end++) depth += text[end] === '{' ? 1 : text[end] === '}' ? -1 : 0;
      const body = text.slice(open + 1, end - 1);
      at = end;
      if (/^@(media|container|supports)/.test(head)) walk(body, [...queries, head]);
      if (head.startsWith('@')) continue;
      if (body.includes('{')) throw new Error(`${file}: a rule in a rule is not supported by this test: ${head}`);
      const declarations = splitDeclarations(body);
      for (const written of splitList(head).map(clean)) {
        const [plain, pseudo = ''] = written.split('::');
        const states = [...plain.replace(NOT, '').matchAll(STATE)].map(([, state]) => state);
        for (const [property, value] of declarations) {
          for (const one of expand(property)) {
            found.push({
              file, written, states, queries, value, pseudo, property: one, index: 0,
              selector: plain.replace(STATE, '[data-test-$1]').replace(/:dir\(\w+\)/g, ''),
              specificity: getSpecificity(plain),
            });
          }
        }
      }
    }
  };
  walk(css, []);
  return found;
}

const splitDeclarations = (body: string) =>
  body.split(/;(?![^(]*\))/).filter((part) => part.includes(':')).map((part) => {
    const colon = part.indexOf(':');
    return [clean(part.slice(0, colon)), clean(part.slice(colon + 1))] as const;
  });

/** Takes the CSS of each file by its name, and gives a function that lists the clashes in a page. */
export function createOrderCheck(files: Record<string, string>) {
  /* The classes of the element itself come last in a selector. Only rules with one of them can fit. */
  const byClass = new Map<string, Declaration[]>();
  const others: Declaration[] = [];
  for (const declaration of Object.entries(files).flatMap(read).map((one, index) => ({ ...one, index }))) {
    const last = declaration.selector.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, '').split(/[\s>+~](?![^([]*[)\]])/).at(-1) as string;
    const names = [...last.matchAll(/\.([\w-]+)/g)].map(([, name]) => name);
    if (!names.length) others.push(declaration);
    for (const name of new Set(names)) byClass.set(name, [...(byClass.get(name) ?? []), declaration]);
  }

  /** The rules for the classes of an element that can clash, and stronger ones for the same property. */
  const clashes = new Map<string, Declaration[]>();
  const getClashes = ({ className, classList }: Element) => {
    let found = clashes.get(className);
    if (!found) {
      const groups = new Map<string, Declaration[]>();
      for (const one of new Set([...classList].flatMap((name) => byClass.get(name) ?? []).concat(others))) {
        const key = `${one.pseudo} ${one.property}`;
        groups.set(key, [...(groups.get(key) ?? []), one]);
      }
      const canClash = (a: Declaration, b: Declaration) => a.file !== b.file && a.specificity === b.specificity && a.value !== b.value;
      found = [...groups.values()].flatMap((group) => {
        const weights = group.filter((a) => group.some((b) => canClash(a, b))).map(({ specificity }) => specificity);
        return group.filter(({ specificity }) => specificity >= Math.min(...weights));
      });
      clashes.set(className, found);
    }
    return found;
  };

  const seen = new Set<string>();
  return (root: Element): string[] => {
    const found = new Set<string>();
    for (const element of root.querySelectorAll('[class*="superui-"]')) {
      const kind = `${element.tagName} ${element.className} < ${element.parentElement?.className} ${element.getAttributeNames().join()} ${(element as HTMLButtonElement).disabled}`;
      if (seen.has(kind)) continue;
      seen.add(kind);
      const near = getClashes(element);
      if (!near.length) continue;
      const line = [element, ...parents(element)];
      const check = (states: string[], test: () => boolean) => {
        states.forEach((state) => line.forEach((one) => one.setAttribute(`data-test-${state}`, '')));
        try {
          return test();
        } finally {
          states.forEach((state) => line.forEach((one) => one.removeAttribute(`data-test-${state}`)));
        }
      };
      /* Nobody can point at a disabled button, or move to it with Tab. */
      const isOff = element.matches(':disabled');
      const fitting = near.filter((one) => !(isOff && one.states.length) && check(one.states, () => element.matches(one.selector)));
      const groups = new Map<string, Declaration[]>();
      for (const one of fitting) groups.set(one.pseudo + one.property, [...(groups.get(one.pseudo + one.property) ?? []), one]);
      for (const group of groups.values()) {
        group.forEach((a, index) => {
          for (const b of group.slice(index + 1)) {
            if (a.file === b.file || a.specificity !== b.specificity || a.value === b.value) continue;
            const states = [...new Set([...a.states, ...b.states])];
            const queries = [...a.queries, ...b.queries];
            if (/forced-colors: active.*forced-colors: none|forced-colors: none.*forced-colors: active/.test(queries.join())) continue;
            /* A stronger rule decides, or a later one in the same file. */
            const isBeaten = (c: Declaration) =>
              c.specificity > a.specificity ||
              (c.specificity === a.specificity && [a, b].some((one) => c.file === one.file && c.index > one.index));
            const isOpen = check(states, () =>
              element.matches(a.selector) && element.matches(b.selector) &&
              !group.some((c) => isBeaten(c) && c.queries.every((query) => queries.includes(query)) && element.matches(c.selector))
            );
            if (!isOpen) continue;
            const [first, last] = [a, b].sort((x, y) => (x.file < y.file ? -1 : 1));
            const when = queries.length ? ` in ${[...new Set(queries)].join(' and ')}` : '';
            const pseudo = a.pseudo ? ` ::${a.pseudo}` : '';
            found.add(`${a.property}${pseudo}: ${first.written} { ${first.value} } and ${last.written} { ${last.value} }${when}`);
          }
        });
      }
    }
    return [...found];
  };
}

function parents(element: Element): Element[] {
  return element.parentElement ? [element.parentElement, ...parents(element.parentElement)] : [];
}
