import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Select } from './Select';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const queries = { 'not selector(:open)': false };
const resolveStyle = createStyleResolver(['Select/Select.css'], { queries });
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

const renderField = (props: Partial<React.ComponentProps<typeof Select>> = {}, typing = false) => {
  const { container } = render(<Select aria-label="Field" {...props} />);
  const field = container.querySelector('select') as HTMLElement;
  field.toggleAttribute('data-typing', typing);
  return field;
};

const borderColor = (field: HTMLElement) =>
  resolveStyle(field, 'border-color') || resolveStyle(field, 'border');

describe('Select styles', () => {
  it('has a thin outline at rest, in every state', () => {
    expect(resolveStyle(renderField(), 'border')).toBe(
      'var(--border-width-control) solid var(--color-field-border)'
    );
    expect(borderColor(renderField({ positive: true }))).toBe('var(--color-field-border-success)');
    expect(borderColor(renderField({ isError: true }))).toBe('var(--color-field-border-danger)');
  });

  it('shows the ring outside its own outline when reached with Tab', () => {
    const field = renderField({ isError: true });
    expect(resolveStyle(field, 'outline', ['focus'])).toBe(ring);
    expect(resolveStyle(field, 'outline-offset', ['focus'])).toBe('var(--spacing-focus-offset)');
    expect(borderColor(field)).toBe('var(--color-field-border-danger)');
  });

  it('shows a thick outline while its list is open, whatever opened it', () => {
    expect(resolveStyle(renderField(), 'outline', ['focus', 'open'])).toBe(thick);
    const color = (props: Parameters<typeof renderField>[0]) =>
      resolveStyle(renderField(props), 'outline-color', ['focus', 'open']);
    expect(color({ positive: true })).toBe('var(--color-field-border-success)');
    expect(color({ isError: true })).toBe('var(--color-field-border-danger)');
  });

  it('shows no blue ring after a click, once the list is closed', () => {
    expect(resolveStyle(renderField({}, true), 'outline', ['focus'])).toBe('none');
  });

  it('shows a thick outline after a click when the list is always in view', () => {
    expect(resolveStyle(renderField({ multiple: true }, true), 'outline', ['focus'])).toBe(thick);
  });

  it('turns the arrow while the list is open, and at once with reduced motion', () => {
    const field = renderField();
    const arrow = field.parentElement?.querySelector('.superui-select__chevron') as Element;
    expect(resolveStyle(arrow, 'rotate')).toBe('');
    expect(resolveStyle(arrow, 'rotate', ['open'], '', field)).toBe('180deg');
    expect(resolveStyle(arrow, 'transition')).toContain('rotate');
    const reduced = createStyleResolver(['Select/Select.css'], { reducedMotion: true, queries });
    expect(reduced(arrow, 'transition')).toBe('none');
  });

  it('fades the text and hides the outline when disabled', () => {
    const field = renderField({ disabled: true, positive: true });
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-disabled)');
    expect(resolveStyle(field, 'background-color')).toBe('var(--color-field-bg-disabled)');
    expect(resolveStyle(field, 'color')).toBe('var(--color-field-text-disabled)');
  });

  it.each(themes)('has readable text and a visible outline in %s', (theme) => {
    const layers = ['var(--color-field-bg)'];
    expect(contrast('var(--color-field-text)', layers, theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-field-placeholder)', layers, theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-field-border-typing)', layers, theme)).toBeGreaterThanOrEqual(3);
    expect(contrast('var(--color-field-border-success)', layers, theme)).toBeGreaterThanOrEqual(3);
    expect(contrast('var(--color-field-border-danger)', layers, theme)).toBeGreaterThanOrEqual(3);
  });
});
