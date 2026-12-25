import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { CheckboxV2 } from './CheckboxV2';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['CheckboxV2/CheckboxV2.css']);
const themes: Theme[] = ['light', 'dark'];
const marks = [
  ['tick', { checked: true }],
  ['dash', { indeterminate: true }],
] as const;

describe('CheckboxV2 styles', () => {
  describe.each(marks)('%s', (_name, state) => {
    const renderMark = () => {
      const { container } = render(<CheckboxV2 {...state} onChange={vi.fn()} label="Label" />);
      const box = container.querySelector('.superui-checkbox-v2__box') as HTMLElement;
      return { box, mark: box.querySelector('svg') as unknown as HTMLElement };
    };

    it('is thickened so it stays visible on 1x screens', () => {
      const { mark } = renderMark();
      expect(resolveStyle(mark, 'stroke')).toBe('currentcolor');
      expect(resolveStyle(mark, 'stroke-width')).toBe('var(--border-width-strong)');
    });

    it.each(themes)('has a color that stands out from the box in the %s theme', (theme) => {
      const { box, mark } = renderMark();
      const ratio = contrast(resolveStyle(mark, 'color'), [resolveStyle(box, 'background-color')], theme);
      expect(ratio).toBeGreaterThanOrEqual(3);
    });
  });

  /** Rows: state, props, then the border and fill at rest, hovered and pressed. */
  const steps = [
    ['empty', {}, '--checkbox-border', ['--checkbox-bg', '--checkbox-bg-hover', '--checkbox-bg-active']],
    [
      'checked',
      { checked: true },
      null,
      ['--checkbox-bg-checked', '--checkbox-bg-checked-hover', '--checkbox-bg-checked-active'],
    ],
    [
      'checked with an error',
      { checked: true, error: true },
      '--color-action-destructive',
      ['--color-action-destructive', '--color-action-destructive', '--color-action-destructive'],
    ],
    [
      'disabled',
      { checked: true, disabled: true },
      '--color-border-disabled',
      ['--color-background-disabled', '--color-background-disabled', '--color-background-disabled'],
    ],
  ] as const;

  const renderBox = (props: object) => {
    const { container } = render(<CheckboxV2 {...props} onChange={vi.fn()} label="Label" />);
    return container.querySelector('.superui-checkbox-v2__box') as HTMLElement;
  };

  it.each(steps)('colors the box when %s', (_name, props, border, fills) => {
    const box = renderBox(props);
    const label = box.closest('label') as HTMLElement;
    ([[], ['hover'], ['hover', 'active']] as const).forEach((state, i) => {
      const resolve = (property: string) => resolveStyle(box, property, state, '', label);
      expect(resolve('background-color')).toBe(`var(${fills[i]})`);
      /* A checked box has no outline of its own: the border has the color of the fill. */
      expect(resolve('border-color') || resolve('border')).toContain(`var(${border ?? fills[i]})`);
    });
  });

  it('shows the focus ring for the keyboard only', () => {
    const box = renderBox({});
    const input = box.previousElementSibling as HTMLElement;
    expect(resolveStyle(box, 'outline', ['focus-visible'], '', input)).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolveStyle(box, 'outline', ['focus'], '', input)).toBe('');
  });

  it.each(themes)('has an outline you can see on the page in the %s theme', (theme) => {
    expect(contrast('var(--checkbox-border)', ['var(--color-background-default)'], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each([{}, { disabled: true }, { error: true }])('shows its mark in high contrast mode (%o)', (props) => {
    const resolve = createStyleResolver(['CheckboxV2/CheckboxV2.css'], {
      queries: { '(forced-colors: active)': true },
    });
    const { container } = render(<CheckboxV2 label="Label" checked onChange={() => undefined} {...props} />);
    expect(resolve(container.querySelector('.superui-checkbox-v2__box svg') as Element, 'color')).toBe('inherit');
  });
});
