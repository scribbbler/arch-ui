import { expect, it } from 'vitest';
import { createOrderCheck } from './styleOrder';

const button = '.superui-button--small.superui-button--square { inline-size: 36%; }';

const check = (banner: string, attributes = '') => {
  document.body.innerHTML = `<div class="superui-banner">
    <button class="superui-button--small superui-button--square superui-banner__close" ${attributes}></button>
  </div>`;
  return createOrderCheck({ 'Button.css': button, 'Banner.css': banner })(document.body);
};

it('finds two sizes that count the same', () => {
  expect(check('.superui-banner .superui-banner__close { width: 24%; }')).toEqual([
    'inline-size: .superui-banner .superui-banner__close { 24% } and .superui-button--small.superui-button--square { 36% }',
  ]);
});

it('finds one that only counts in a state or a query', () => {
  const rule = '.superui-banner__close:hover { inline-size: 24%; }';
  expect(check(rule)).toHaveLength(1);
  expect(check(`@media (hover: hover) { ${rule} }`)).toEqual([expect.stringContaining('in @media (hover: hover)')]);
  /* Nobody can point at a disabled button. */
  expect(check(rule, 'disabled')).toEqual([]);
});

it.each([
  ['a stronger rule', '.superui-banner .superui-banner__close.superui-banner__close { inline-size: 24%; }'],
  ['the same value', '.superui-banner .superui-banner__close { inline-size: 36%; }'],
  ['another property', '.superui-banner .superui-banner__close { block-size: 24%; }'],
  ['another element', '.superui-toast .superui-banner__close { inline-size: 24%; }'],
])('says nothing about %s', (_, banner) => {
  expect(check(banner)).toEqual([]);
});

it('knows that a state in :not() has to be off', () => {
  const rule = '.superui-banner .superui-banner__close:where(:not(:focus-visible)) { inline-size: 24%; }';
  expect(check(rule)).toHaveLength(1);
  /* A disabled button is never in that state, so the rule counts there too. */
  expect(check(rule, 'disabled')).toHaveLength(1);
  expect(check('.superui-banner__close:not(:disabled, :hover) { inline-size: 24%; }', 'disabled')).toEqual([]);
});
