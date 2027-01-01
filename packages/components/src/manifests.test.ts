import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as Icons from '@superuikit/icons';
import * as Ui from './index';
import { readSource } from './test-utils/cascade';
import { getCodeProps } from './test-utils/componentProps';

const tokens = JSON.parse(readSource('../../tokens/build/json/tokens.json'));

/* Skips the "._" files that macOS adds on some disks. */
const manifests = readdirSync(resolve(import.meta.dirname), { recursive: true })
  .map(String)
  .filter((path: string) => /(^|\/)[^./][^/]*\.manifest\.json$/.test(path));

interface PropSpec {
  type: string;
  required?: boolean;
  description?: string;
}
type PropSpecs = Record<string, PropSpec>;

/** Every part a manifest describes, with its props if it lists them. */
const parts = manifests.flatMap((path: string) => {
  const manifest = JSON.parse(readSource(path));
  if (manifest.components) return manifest.components.map((name: string) => ({ name, props: manifest.props[name], manifest }));
  const others = Object.entries({ ...manifest.subComponents, ...manifest.subcomponents }) as Array<[string, { props?: PropSpecs }]>;
  return [{ name: manifest.name, props: manifest.props, manifest }, ...others.map(([name, part]) => ({ name, props: part?.props, manifest }))];
}) as Array<{ name: string; props?: PropSpecs; manifest: Record<string, unknown> }>;

/** These hand all other props to a Button, and leave them out of their own list. */
const BUTTONS = ['MenuButton', 'OverlayCloseButton'];
const getOwnProps = (name: string) => {
  const button = BUTTONS.includes(name) ? getCodeProps('Button') : {};
  return Object.fromEntries(Object.entries(getCodeProps(name)).filter(([prop]) => !(prop in button)));
};

/** Props that every component has, or that say what they are. */
const isPlain = (name: string) => /^(aria-.*|className|id|ref|style|children|labels)$/.test(name);

describe('Manifests', () => {
  it('are found', () => {
    expect(manifests.length).toBeGreaterThan(80);
  });

  it.each(manifests)('%s lists only tokens that exist', (path) => {
    /* One plain list, the same in every manifest. The website and the AI helpers read it. */
    const { tokens: names = [] } = JSON.parse(readSource(path));
    expect(names).toEqual(expect.any(Array));
    expect(names.filter((name: unknown) => !(typeof name === 'string' && name in tokens))).toEqual([]);
  });

  const listed = parts.filter(({ props }) => props).map(({ name, props, manifest }) => {
    /* Some keys name several props: "sort, defaultSort, onSortChange". */
    const specs = Object.fromEntries(Object.entries(props as PropSpecs).flatMap(([key, spec]) => key.split(', ').map((prop) => [prop, spec])));
    return { name, specs, manifest, code: getOwnProps(name) };
  });

  it('can be compared with the code', () => {
    expect(listed.filter(({ code }) => Object.keys(code).length > 0).length).toBeGreaterThan(110);
  });

  describe.each(listed)('of $name', ({ name, specs, manifest, code }) => {
    it('has every prop', () => {
      expect(Object.keys(code).filter((prop) => !(prop in specs) && !isPlain(prop))).toEqual([]);
    });

    it('marks the props that are needed', () => {
      const needed = Object.keys(code).filter((prop) => code[prop].isRequired && prop !== 'children');
      expect(needed.filter((prop) => !specs[prop]?.required)).toEqual([]);
      /* And no others. `children` is optional in the types of React. */
      const marked = Object.keys(specs).filter((prop) => specs[prop].required && prop in code && prop !== 'children');
      expect(marked.filter((prop) => !code[prop].isRequired)).toEqual([]);
    });

    it('has every value of a prop', () => {
      const left = Object.entries(code).flatMap(([prop, { values }]) => {
        if (!specs[prop]) return [];
        /* Some list the sizes and the looks apart from the props. */
        const text = JSON.stringify([specs[prop], prop === 'size' && manifest.sizes, prop === 'variant' && manifest.variants]);
        return values.filter((value) => !new RegExp(`['"]${value}['"\\\\]`).test(text)).map((value) => `${name} ${prop} ${value}`);
      });
      expect(left).toEqual([]);
    });
  });

  it('ask before deleting for good, and never with a slide', () => {
    const slide = JSON.parse(readSource('SlideButton/SlideButton.manifest.json'));
    expect(JSON.stringify([slide.props, slide.examples])).not.toMatch(/undone|cancel/i);
    expect(slide.usage.doNot.join()).toMatch(/delete.*Dialog/);
  });

  it('name only components that exist', () => {
    const known = new Set([...Object.keys(Ui), ...Object.keys(Icons), ...parts.map(({ name }) => name), 'App']);
    const found = manifests.flatMap((path: string) => {
      const { relatedComponents = [], examples = [] } = JSON.parse(readSource(path));
      const code: string = examples.map((example: { code?: string }) => example.code ?? '').join('\n');
      const imports = [...code.matchAll(/import (?:type )?\{([^}]*)\}/g)].flatMap(([, list]) => list.split(',').map((item) => item.trim().split(' ')[0]));
      const tags = [...code.matchAll(/<([A-Z]\w*)/g)].map(([, tag]) => tag);
      return [...relatedComponents, ...imports, ...tags].filter((name) => name && !known.has(name)).map((name) => `${path}: ${name}`);
    });
    expect(found).toEqual([]);
  });
});
