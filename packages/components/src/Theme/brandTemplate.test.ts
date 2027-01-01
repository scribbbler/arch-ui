import { describe, expect, it } from 'vitest';
import { listSources, readSource } from '../test-utils/cascade';

/** The brand template only offers names that change a component. */

const readBuild = (path: string) => readSource(`../../tokens/build/${path}`);
const tokens = JSON.parse(readBuild('json/tokens.json')) as Record<string, { layer: string }>;

/* Every name each token is made from, in any mode. */
const links = new Map<string, Set<string>>();
const names = (text: string) => Array.from(text.matchAll(/var\(--([\w-]+)/g), ([, name]) => name);
for (const [, name, value] of readBuild('css/tokens.css').matchAll(/--([\w-]+): ([^;]*);/g)) {
  links.set(name, new Set([...(links.get(name) ?? []), ...names(value)]));
}

/* A type size, such as typography-scale-label-small, is put together in code. */
const sizes = /`var\(--\$\{scaleToken\}-([\w-]+)\)`/g;
const used = new Set<string>();
const scales: [string, string][] = [];
for (const file of listSources()) {
  const text = readSource(file);
  names(text).forEach((name) => used.add(name));
  /* Times and sizes that code reads */
  for (const [, name] of text.matchAll(/'--([\w-]+)'/g)) used.add(name);
  for (const [, part] of text.matchAll(sizes)) scales.push([file.split('/')[0].toLowerCase(), part]);
}
for (const [component, part] of scales) {
  for (const name of Object.keys(tokens)) {
    if (name.startsWith(`typography-scale-${component}-`) && name.endsWith(`-${part}`)) used.add(name);
  }
}

const effective = new Set<string>();
const follow = (name: string) => {
  if (effective.has(name)) return;
  effective.add(name);
  links.get(name)?.forEach(follow);
};
used.forEach(follow);

const template = readBuild('css/brand-template.css');
const offered = new Set(Array.from(template.matchAll(/\/\* --([\w-]+):/g), ([, name]) => name));

describe('brand template', () => {
  it('only offers names that change a component', () => {
    expect(offered.size).toBeGreaterThan(300);
    expect([...offered].filter((name) => !effective.has(name))).toEqual([]);
  });

  it('offers every semantic token that does', () => {
    /* These are worked out from the light and dark ones, which are offered. */
    const isWorkedOut = (name: string) => /^color-accent-(?!light-|dark-)/.test(name);
    const missing = Object.keys(tokens).filter(
      (name) =>
        tokens[name].layer === 'semantic' &&
        effective.has(name) &&
        !offered.has(name) &&
        !isWorkedOut(name),
    );
    expect(missing).toEqual([]);
  });
});
