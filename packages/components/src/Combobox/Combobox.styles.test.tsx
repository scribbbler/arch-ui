import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Combobox } from './Combobox';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Combobox/Combobox.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';
const options = [
  { id: 'us', label: 'United States' },
  { id: 'ca', label: 'Canada' },
];

const renderCombobox = (props: Partial<React.ComponentProps<typeof Combobox>> = {}) => {
  const { container } = render(<Combobox options={options} {...props} />);
  return {
    box: container.querySelector('.superui-combobox__control') as HTMLElement,
    arrow: container.querySelector('.superui-combobox__chevron') as HTMLElement,
    input: screen.getByRole('combobox'),
  };
};

describe('Combobox styles', () => {
  it('shows the ring round the box when reached with Tab, then the thick outline when typing', async () => {
    const user = userEvent.setup();
    const { box } = renderCombobox();
    await user.tab();
    expect(resolveStyle(box, 'outline')).toBe(ring);
    await user.keyboard('u');
    expect(resolveStyle(box, 'outline')).toBe(thick);
  });

  it.each([true, false])('has the thick outline and a turned arrow while open (search: %s)', async (searchable) => {
    const user = userEvent.setup();
    const { box, arrow } = renderCombobox({ searchable });
    expect(resolveStyle(arrow, 'rotate')).toBe('');
    await user.click(box);
    expect(resolveStyle(box, 'outline')).toBe(thick);
    expect(resolveStyle(arrow, 'rotate')).toBe('180deg');
    await user.keyboard('{Escape}');
    expect(resolveStyle(arrow, 'rotate')).toBe('');
  });

  it('shows no ring after a click closes the list, until a key is used', async () => {
    const user = userEvent.setup();
    const { box, input } = renderCombobox({ searchable: false });
    await user.click(box);
    await user.click(box);
    expect(input).toHaveFocus();
    expect(resolveStyle(box, 'outline')).toBe('none');
    await user.keyboard('{Home}');
    expect(resolveStyle(box, 'outline')).toBe(ring);
  });

  it('turns the arrow at once with reduced motion', () => {
    const { arrow } = renderCombobox();
    expect(resolveStyle(arrow, 'transition')).toContain('rotate');
    const reduced = createStyleResolver(['Combobox/Combobox.css'], { reducedMotion: true });
    expect(reduced(arrow, 'transition')).toBe('none');
  });

  it('dims the arrow and hides the outline when disabled', () => {
    const { box, arrow } = renderCombobox({ disabled: true, error: true });
    expect(resolveStyle(arrow, 'color')).toBe('var(--color-icon-disabled)');
    expect(resolveStyle(box, 'border-color')).toBe('var(--color-field-border-disabled)');
  });

  it('opens a list on a raised background', async () => {
    renderCombobox();
    await userEvent.click(screen.getByRole('combobox'));
    expect(resolveStyle(screen.getByRole('listbox'), 'background-color')).toBe(
      'var(--color-surface-overlay)'
    );
  });

  it.each(themes)('has readable options in %s, also when chosen and highlighted', (theme) => {
    const layers = [
      'var(--color-surface-overlay)',
      'var(--color-background-active)',
    ];
    expect(contrast('var(--color-text-default)', layers, theme)).toBeGreaterThanOrEqual(4.5);
  });

  it('marks the chosen option with a check, and only the highlighted one with a fill', async () => {
    renderCombobox({ value: 'ca', filterOptions: false });
    await userEvent.click(screen.getByRole('combobox'));
    const [us, ca] = screen.getAllByRole('option');
    expect(ca.querySelector('.superui-combobox__check')).toBeInTheDocument();
    expect(us.querySelector('.superui-combobox__check')).toBeNull();
    expect(resolveStyle(ca, 'font-weight')).toBe('');
    us.className = 'superui-combobox__option superui-combobox__option--focused';
    ca.className = 'superui-combobox__option superui-combobox__option--selected';
    expect(resolveStyle(us, 'background-color')).toBe('var(--color-background-active)');
    expect(resolveStyle(ca, 'background-color')).not.toContain('selected');
  });
});

describe('Combobox with little room', () => {
  it('keeps the icons on the line of the text, and lets chosen tags go on to a new one', () => {
    const { box, input } = renderCombobox({ clearable: true, defaultValue: 'us' });
    expect(resolveStyle(box, 'flex-wrap')).toBe('nowrap');
    expect(resolveStyle(input, 'min-inline-size')).toMatch(/^0(px)?$/);
  });

  it('wraps with tags', () => {
    const { box } = renderCombobox({ multi: true, defaultValue: ['us', 'ca'] });
    expect(resolveStyle(box, 'flex-wrap')).toBe('wrap');
  });

  it('stays as high as it says with a Clear button in the smallest size', () => {
    renderCombobox({ size: 'xsmall', clearable: true, defaultValue: 'us' });
    expect(resolveStyle(document.querySelector('.superui-combobox__clear-btn') as Element, 'margin-block')).toContain('-1');
  });
});
