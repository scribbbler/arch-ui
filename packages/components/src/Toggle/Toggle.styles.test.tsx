import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Toggle } from './Toggle';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Toggle/Toggle.css']);
const themes: Theme[] = ['light', 'dark'];

const renderToggle = (props: { checked: boolean; disabled?: boolean }, dir = 'ltr') => {
  const { container } = render(
    <div dir={dir}>
      <Toggle {...props} onChange={vi.fn()}>
        Label
      </Toggle>
    </div>
  );
  return {
    label: container.querySelector('label') as HTMLElement,
    input: container.querySelector('input') as HTMLElement,
    track: container.querySelector('.superui-toggle__track') as HTMLElement,
    thumb: container.querySelector('.superui-toggle__thumb') as HTMLElement,
  };
};

describe('Toggle styles', () => {
  it('follows the accent when on, and steps along it on hover and press', () => {
    const { track, label } = renderToggle({ checked: true });
    expect(resolveStyle(track, 'background-color')).toBe('var(--toggle-bg-on)');
    expect(resolveStyle(track, 'background-color', ['hover'], '', label)).toBe('var(--toggle-bg-on-hover)');
    expect(resolveStyle(track, 'background-color', ['hover', 'active'], '', label)).toBe('var(--color-accent-control-active)');
  });

  it('gets a see-through layer on hover and press when off', () => {
    const { track, label } = renderToggle({ checked: false });
    expect(resolveStyle(track, 'background-color', ['hover'], '', label)).toBe('var(--toggle-bg-off)');
    expect(resolveStyle(track, 'background-image', ['hover'], '', label)).toBe(
      'linear-gradient(var(--color-background-active) 0 0)'
    );
    expect(resolveStyle(track, 'background-image', ['hover', 'active'], '', label)).toMatch(
      /background-active.*background-active/s
    );
  });

  it('does not react to hover or press when disabled', () => {
    const { track, label } = renderToggle({ checked: true, disabled: true });
    const states = ['hover', 'active'] as const;
    expect(resolveStyle(track, 'background-color', states, '', label)).toBe('var(--color-background-disabled)');
    expect(resolveStyle(track, 'background-image', states, '', label)).toBe('none');
  });

  it('has an outline only when off', () => {
    const off = renderToggle({ checked: false });
    expect(resolveStyle(off.track, 'border')).toBe('var(--border-width-strong) solid var(--toggle-border-off)');
    const on = renderToggle({ checked: true });
    expect(resolveStyle(on.track, 'border-color')).toBe('transparent');
    expect(resolveStyle(on.track, 'border-color', ['hover', 'active'], '', on.label)).toBe('transparent');
  });

  it('moves the thumb towards the end in both directions', () => {
    const ltr = renderToggle({ checked: true });
    expect(resolveStyle(ltr.thumb, 'transform')).toBe('translateX(var(--superui-toggle-travel))');
    const rtl = renderToggle({ checked: true }, 'rtl');
    expect(resolveStyle(rtl.thumb, 'transform')).toContain('-1 * var(--superui-toggle-travel)');
  });

  it('shows the focus ring for the keyboard only', () => {
    const { track, input } = renderToggle({ checked: false });
    expect(resolveStyle(track, 'outline', ['focus-visible'], '', input)).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolveStyle(track, 'outline', ['focus'], '', input)).toBe('');
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each([true, false])('has a shape and a thumb you can see (on: %s)', (checked) => {
      const { track, thumb } = renderToggle({ checked });
      const fill = resolveStyle(track, 'background-color');
      const edge = checked ? fill : 'var(--toggle-border-off)';
      expect(contrast(edge, ['var(--color-background-default)'], theme)).toBeGreaterThanOrEqual(3);
      expect(contrast(resolveStyle(thumb, 'background-color'), [fill], theme)).toBeGreaterThanOrEqual(3);
    });

    it('looks clearly different on and off', () => {
      const [on, off] = [true, false].map((checked) =>
        resolveStyle(renderToggle({ checked }).track, 'background-color')
      );
      expect(contrast(on, [off], theme)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each([
    { checked: true },
    { checked: false },
    { checked: true, disabled: true },
  ])('shows its thumb in high contrast mode (%o)', (props) => {
    const resolve = createStyleResolver(['Toggle/Toggle.css'], {
      queries: { '(forced-colors: active)': true },
    });
    const { thumb } = renderToggle(props);
    expect(resolve(thumb, 'background-color')).toBe('currentcolor');
    expect(resolve(thumb, 'color')).toBe('inherit');
  });

  it('has a medium label in the middle of the switch', () => {
    const { getByText } = render(<Toggle checked onChange={() => undefined}>Reminders</Toggle>);
    const label = getByText('Reminders');
    expect(resolveStyle(label, 'font-weight')).toBe('var(--typography-emphasis-medium)');
    expect(resolveStyle(label, 'padding-block-start')).toBe('var(--spacing-inline-xsmall)');
  });

  it('has the smallest switch in the middle of a row of 24px', () => {
    const { container, getByText } = render(<Toggle size="xsmall" checked onChange={() => undefined}>Reminders</Toggle>);
    expect(resolveStyle(container.querySelector('.superui-toggle') as Element, 'min-block-size')).toBe('var(--size-control-xxsmall)');
    expect(resolveStyle(container.querySelector('.superui-toggle__track') as Element, 'margin-block')).toBe(
      'calc((var(--size-control-xxsmall) - var(--size-selection-track-y-xsmall)) / 2)'
    );
    /* A line of 20px, in the middle of 24px. */
    expect(resolveStyle(getByText('Reminders'), 'padding-block-start')).toBe('var(--spacing-inline-xsmall)');
  });

  it('never has a larger label on a smaller switch', () => {
    const { getByText } = render(<Toggle size="xsmall" checked onChange={() => undefined}>Reminders</Toggle>);
    expect(resolveStyle(getByText('Reminders'), 'font-size')).toBe('var(--typography-scale-paragraph-small-font-size)');
  });
});
