import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStyleResolver } from './cascade';

const files = vi.hoisted(() => ({ css: '' }));

vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  const readFileSync = () => files.css;
  return { ...fs, readFileSync, default: { ...fs, readFileSync } };
});

const resolve = (css: string, queries?: Record<string, boolean>) => {
  files.css = css;
  return createStyleResolver(['test.css'], { queries });
};

describe('createStyleResolver', () => {
  let item: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<ul dir="rtl"><li class="item active"></li></ul>';
    item = document.querySelector('li') as HTMLElement;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  /* Each selector is as specific as .item.active, so the later rule wins. */
  it.each(['.item:dir(rtl)', '.item:nth-child(odd)', '.item:lang(en)'])(
    'counts %s as two classes',
    (selector) => {
      document.documentElement.lang = 'en';
      const getStyle = resolve(`${selector} { color: red } .item.active { color: blue }`);
      expect(getStyle(item, 'color')).toBe('blue');
      const reversed = resolve(`.item.active { color: blue } ${selector} { color: red }`);
      expect(reversed(item, 'color')).toBe('red');
      document.documentElement.removeAttribute('lang');
    }
  );

  it.each(['@media (width > 600px)', '@container (inline-size > 600px)'])(
    'needs to be told whether %s matches',
    (rule) => {
      const query = rule.slice(rule.indexOf('('));
      const css = `.item { color: red } ${rule} { .item { color: blue } }`;
      expect(() => resolve(css)(item, 'color')).toThrow(query);
      expect(resolve(css, { [query]: true })(item, 'color')).toBe('blue');
      expect(resolve(css, { [query]: false })(item, 'color')).toBe('red');
    }
  );

  it.each([
    ['.item:is(.active, #none .x.y)', 'not supported'],
    [':where(.item.active)', 'blue'],
    ['.item:not(.other, .a.b)', 'red'],
    ['.item:is(li, .active)', 'red'],
    ['.item:has(> .none)', 'blue'],
    ['.item[class="item active"]:is(.active, .a)', 'red'],
  ])('works out how specific %s is', (selector, expected) => {
    const run = () =>
      resolve(`${selector} { color: red } .item { color: green } li.item { color: blue }`)(item, 'color');
    if (expected === 'not supported') expect(run).toThrow(expected);
    else expect(run()).toBe(expected);
  });

  it('keeps a list inside :is() together', () => {
    const getStyle = resolve('.item:is(.none, .active), .other { color: red }');
    expect(getStyle(item, 'color')).toBe('red');
  });

  it.each(['hover', 'active', 'focus', 'focus-visible', 'focus-within', 'open'] as const)(
    'puts an element in the %s state',
    (state) => {
      const getStyle = resolve(`.item { color: red } .item:${state}:not([data-typing]) { color: blue }`);
      expect(getStyle(item, 'color')).toBe('red');
      expect(getStyle(item, 'color', [state])).toBe('blue');
    }
  );

  it('sees a state on another element through :has()', () => {
    const list = document.querySelector('ul') as HTMLElement;
    const getStyle = resolve('ul:has(.item:open)::after { rotate: 180deg }');
    expect(getStyle(list, 'rotate', [], '::after', item)).toBe('');
    expect(getStyle(list, 'rotate', ['open'], '::after', item)).toBe('180deg');
  });

  it('tells focus from focus-visible', () => {
    const getStyle = resolve('.item { color: red } .item:focus-visible { color: blue }');
    expect(getStyle(item, 'color', ['focus'])).toBe('red');
  });

  it('counts real focus', () => {
    item.tabIndex = 0;
    const getStyle = resolve('.item { color: red } .item:focus { color: blue }');
    expect(getStyle(item, 'color')).toBe('red');
    item.focus();
    expect(getStyle(item, 'color')).toBe('blue');
  });

  it('reads a layer of one color', () => {
    const layer = 'linear-gradient(var(--color-background-hover) 0 0)';
    const getStyle = resolve(`.item:hover { background-image: ${layer} }`);
    expect(getStyle(item, 'background-image', ['hover'])).toBe(layer);
  });

  it('ignores an unlisted query that does not affect the value', () => {
    const getStyle = resolve(
      '.item { color: red } @media print { .item { margin: 0 } .other { color: blue } }'
    );
    expect(getStyle(item, 'color')).toBe('red');
  });
});
