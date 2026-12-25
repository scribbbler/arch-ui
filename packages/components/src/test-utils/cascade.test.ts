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

  it('ignores an unlisted query that does not affect the value', () => {
    const getStyle = resolve(
      '.item { color: red } @media print { .item { margin: 0 } .other { color: blue } }'
    );
    expect(getStyle(item, 'color')).toBe('red');
  });
});
