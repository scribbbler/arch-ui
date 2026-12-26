import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { RadioV2 } from './RadioV2';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['RadioV2/RadioV2.css']);
const themes: Theme[] = ['light', 'dark'];

describe('RadioV2 styles', () => {
  /** Rows: state, props, then the border and fill at rest, hovered and pressed. */
  const steps = [
    ['empty', {}, '--radio-border', ['--radio-bg', '--radio-bg-hover', '--radio-bg-active']],
    [
      'selected',
      { checked: true },
      null,
      ['--radio-bg-checked', '--radio-bg-checked-hover', '--color-accent-control-active'],
    ],
    [
      'selected with an error',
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

  const renderCircle = (props: object) => {
    const { container } = render(<RadioV2 {...props} onChange={vi.fn()} label="Label" />);
    return container.querySelector('.superui-radio-v2__circle') as HTMLElement;
  };

  it.each(steps)('colors the circle when %s', (_name, props, border, fills) => {
    const circle = renderCircle(props);
    const label = circle.closest('label') as HTMLElement;
    ([[], ['hover'], ['hover', 'active']] as const).forEach((state, i) => {
      const resolve = (property: string) => resolveStyle(circle, property, state, '', label);
      expect(resolve('background-color')).toBe(`var(${fills[i]})`);
      /* A selected circle has no outline of its own: the border has the color of the fill. */
      expect(resolve('border-color') || resolve('border')).toContain(`var(${border ?? fills[i]})`);
    });
  });

  it('shows the focus ring for the keyboard only', () => {
    const circle = renderCircle({});
    const input = circle.previousElementSibling as HTMLElement;
    expect(resolveStyle(circle, 'outline', ['focus-visible'], '', input)).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolveStyle(circle, 'outline', ['focus'], '', input)).toBe('');
  });

  it.each(themes)('has an outline you can see on the page in the %s theme', (theme) => {
    expect(contrast('var(--radio-border)', ['var(--color-background-default)'], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each(themes)('has a dot you can see when selected in the %s theme', (theme) => {
    const circle = renderCircle({ checked: true });
    const dot = resolveStyle(circle, 'background-color', [], '::after');
    expect(resolveStyle(circle, 'transform', [], '::after')).toBe('scale(1)');
    expect(contrast(dot, [resolveStyle(circle, 'background-color')], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each(['', 'superui-radio-v2--error', 'superui-radio-v2--disabled'])('shows its dot in high contrast mode (%s)', (state) => {
    const resolve = createStyleResolver(['RadioV2/RadioV2.css'], {
      queries: { '(forced-colors: active)': true },
    });
    const { container } = render(
      <span className={`superui-radio-v2 superui-radio-v2--selected ${state}`}>
        <span className="superui-radio-v2__circle" />
      </span>
    );
    const circle = container.querySelector('.superui-radio-v2__circle') as Element;
    expect(resolve(circle, 'background-color', [], '::after')).toBe('currentcolor');
    expect(resolve(circle, 'color', [], '::after')).toBe('inherit');
  });

  it('is as tall as its text, with an unseen area that is easy to press', () => {
    render(<RadioV2 value="a" label="Friday" />);
    const row = screen.getByText('Friday').closest('.superui-radio-v2') as Element;
    expect(resolveStyle(row, 'min-block-size')).toBe('');
    expect(resolveStyle(row, 'min-block-size', [], '::before')).toBe('var(--size-target-minimum)');
    expect(resolveStyle(screen.getByText('Friday'), 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });
});
