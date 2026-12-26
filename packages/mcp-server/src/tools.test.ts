import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { getComponents, getParts, getTokens, loadAll } from './data.js';
import { everydayWords } from './everyday-words.js';
import * as findComponent from './tools/find-component.js';
import * as getComponent from './tools/get-component.js';
import * as listComponents from './tools/list-components.js';
import { getShownStatus } from '../../components/status.mjs';
import * as getPattern from './tools/get-pattern.js';
import * as validateUsage from './tools/validate-usage.js';

beforeAll(loadAll);

interface Check {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const validate = (component: string, props: Record<string, unknown>) =>
  validateUsage.handler({ component, props }) as Check;

describe('validate_usage', () => {
  it.each([
    ['FormControl', { id: 'email', required: true, invalid: false }],
    ['FormLabel', { endContent: '0/10' }],
    ['FormCounter', { count: 3, max: 100 }],
    ['ModalHeader', { onClose: 'closeModal' }],
    ['Button', { kind: 'primary', size: 'large' }],
    ['ButtonGroup', { size: 'xlarge', shape: 'round' }],
    ['DataTable', { columns: 'columns', data: 'rows', defaultSort: 'sort', onSortChange: 'setSort' }],
  ])('accepts correct %s code', (component, props) => {
    expect(validate(component, props)).toEqual({ valid: true, errors: [], warnings: [] });
  });

  it('still finds mistakes', () => {
    expect(validate('FormControl', { mandatory: true }).errors).toEqual([
      'Unknown prop "mandatory" on FormControl.',
    ]);
    expect(validate('Button', { kind: 'huge' }).valid).toBe(false);
    expect(validate('NotAComponent', {}).errors).toEqual(['Component "NotAComponent" not found.']);
    expect(validate('Link', {}).warnings).toEqual(['Required prop "href" is missing on Link.']);
  });

  it.each([
    ['Button', 'name'],
    ['Input', 'value'],
    ['Link', 'target'],
  ])('only warns about an HTML attribute the manifest leaves out: %s %s', (component, prop) => {
    const { errors, warnings } = validate(component, { href: '/', [prop]: 'x' });
    expect(errors.filter((error) => error.includes(prop))).toEqual([]);
    expect(warnings).toContainEqual(expect.stringContaining(`"${prop}"`));
  });

  it('says so when it knows a part but not its props', () => {
    const { valid, warnings } = validate('CardHeader', { anything: true });
    expect(valid).toBe(true);
    expect(warnings).toEqual([expect.stringContaining("weren't checked")]);
  });
});

describe('get_component', () => {
  it('gives an example for every component', () => {
    for (const { name } of Object.values(getComponents())) {
      expect(getComponent.handler({ name })).toHaveProperty('example');
    }
  });

  it('puts only required props in the example', () => {
    expect(getComponent.handler({ name: 'FormControl' })).toMatchObject({
      example: '<FormControl>Content</FormControl>',
    });
    expect(getComponent.handler({ name: 'Link' })).toMatchObject({
      example: '<Link href="example">Content</Link>',
    });
  });
});

describe('find_component', () => {
  const find = (intent: string) =>
    (findComponent.handler({ intent }) as { matches: { name: string; confidence: number }[] }).matches;

  it('puts a component first when people type its name', () => {
    for (const { name } of Object.values(getComponents())) {
      const spaced = name.replace(/([a-z\d])([A-Z])/g, '$1 $2');
      expect([name, find(name)[0].name]).toEqual([name, name]);
      expect([spaced, find(spaced)[0].name]).toEqual([spaced, name]);
    }
  });

  it.each([
    ['date picker', 'Datepicker'],
    ['dropdown', 'Select'],
    ['switch', 'Toggle'],
    ['side panel', 'Drawer'],
    ['autocomplete', 'Combobox'],
    ['form label', 'FormControl'],
    ['ask before deleting', 'Dialog'],
    ['ask before deleting something', 'Dialog'],
    ['show a loading state', 'Spinner'],
    ['show a message that goes away', 'Toast'],
    ['upload a file', 'FileUpload'],
    ['a list to reorder', 'DndList'],
  ])('answers "%s" with %s', (intent, name) => {
    expect(find(intent)[0].name).toBe(name);
  });

  it('is only sure of an exact name', () => {
    expect(find('button').filter(({ confidence }) => confidence === 1)).toHaveLength(1);
    expect(find('popup').map(({ name }) => name).slice(0, 3).sort()).toEqual(['Dialog', 'Modal', 'Popover']);
  });

  it('gives a suggestion when nothing fits', () => {
    expect(findComponent.handler({ intent: 'xylophone' })).toHaveProperty('suggestion');
    expect(find('')).toEqual([]);
  });

  it('has everyday words only for components that exist', () => {
    const names = Object.values(getComponents()).map(({ name }) => name);
    expect(Object.keys(everydayWords).filter((name) => !names.includes(name))).toEqual([]);
  });
});

describe('get_pattern', () => {
  it.each(['form', 'dialog', 'card-list', 'data-table', 'feedback'])(
    'follows our own rules in the %s example',
    (name) => {
      const { example } = getPattern.handler({ name }) as { example: string };
      expect(example).not.toMatch(/style=|\d+px|#[\da-f]{3,6}\b/i);
    },
  );

  it('uses a grid that exists for the card list', () => {
    const { example, components } = getPattern.handler({ name: 'card-list' }) as {
      example: string;
      components: string[];
    };
    const used = new Set([...example.matchAll(/<([A-Z]\w+)/g)].map(([, tag]) => tag));
    expect([...used].sort()).toEqual([...components].sort());
    expect(Object.keys(getParts(getComponents().grid).Grid ?? {})).toEqual(
      expect.arrayContaining(['columns', 'gap']),
    );
    expect(getTokens()).toHaveProperty(example.match(/gap="([^"]+)"/)?.[1] ?? 'no gap');
  });
});

describe('status', () => {
  it.each([
    ['stable', '0.0.0', 'beta'],
    ['stable', '0.9.3', 'beta'],
    ['stable', '1.0.0-rc.1', 'stable'],
    ['stable', '12.4.0', 'stable'],
    ['draft', '0.0.0', 'draft'],
    ['deprecated', '1.0.0', 'deprecated'],
    [undefined, '0.0.0', undefined],
  ])('shows %s in version %s as %s', (status, version, shown) => {
    expect(getShownStatus(status, version)).toBe(shown);
  });

  it('is the same in every tool', () => {
    const { version } = JSON.parse(readFileSync(new URL('../../components/package.json', import.meta.url), 'utf8'));
    const finished = getShownStatus('stable', version);
    const { components } = listComponents.handler({}) as { components: Array<{ name: string; status: string }> };
    expect(components.find(({ name }) => name === 'Button')).toMatchObject({ status: finished });
    expect(getComponent.handler({ name: 'Button' })).toMatchObject({ status: finished });
    expect(findComponent.handler({ intent: 'button' })).toMatchObject({
      matches: expect.arrayContaining([expect.objectContaining({ name: 'Button', status: finished })]),
    });
    expect(listComponents.handler({ status: 'stable' })).toMatchObject({ count: finished === 'stable' ? expect.any(Number) : 0 });
  });
});
