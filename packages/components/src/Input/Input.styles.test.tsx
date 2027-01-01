import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Input } from './Input';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Input/Input.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

const renderField = (props: Partial<React.ComponentProps<typeof Input>> = {}, typing = false) => {
  const { container } = render(<Input aria-label="Field" {...props} />);
  const field = container.querySelector('input') as HTMLElement;
  field.toggleAttribute('data-typing', typing);
  return field;
};

const borderColor = (field: HTMLElement) =>
  resolveStyle(field, 'border-color') || resolveStyle(field, 'border');

describe('Input styles', () => {
  it('has a thin outline at rest, in every state', () => {
    expect(resolveStyle(renderField(), 'border')).toBe(
      'var(--border-width-control) solid var(--color-field-border)'
    );
    expect(borderColor(renderField({ positive: true }))).toBe('var(--color-field-border-success)');
    expect(borderColor(renderField({ 'aria-invalid': true }))).toBe('var(--color-field-border-danger)');
  });

  it('shows the ring outside its own outline when reached with Tab', () => {
    const field = renderField({ 'aria-invalid': true });
    expect(resolveStyle(field, 'outline', ['focus'])).toBe(ring);
    expect(resolveStyle(field, 'outline-offset', ['focus'])).toBe('var(--spacing-focus-offset)');
    expect(borderColor(field)).toBe('var(--color-field-border-danger)');
  });

  it('shows a thick outline over the thin one while typing', () => {
    const field = renderField({}, true);
    expect(resolveStyle(field, 'outline', ['focus'])).toBe(thick);
    expect(resolveStyle(field, 'outline-offset', ['focus'])).toBe('calc(-1 * var(--border-width-strong))');
    const color = (props: Parameters<typeof renderField>[0]) =>
      resolveStyle(renderField(props, true), 'outline-color', ['focus']);
    expect(color({ positive: true })).toBe('var(--color-field-border-success)');
    expect(color({ 'aria-invalid': true })).toBe('var(--color-field-border-danger)');
  });

  it('is grey when read-only, and never gets the thick outline', () => {
    const field = renderField({ readOnly: true }, true);
    expect(resolveStyle(field, 'background-color')).toBe('var(--color-field-bg-readonly)');
    expect(resolveStyle(field, 'outline', ['focus'])).toBe('none');
    expect(resolveStyle(renderField({ readOnly: true }), 'outline', ['focus'])).toBe(ring);
  });

  it.each([
    ['success', { positive: true }],
    ['danger', { 'aria-invalid': true }],
  ] as const)('keeps a thin %s outline on the gray fill when read-only', (name, props) => {
    for (const typing of [false, true]) {
      const field = renderField({ readOnly: true, ...props }, typing);
      expect(borderColor(field)).toBe(`var(--color-field-border-${name})`);
      expect(resolveStyle(field, 'background-color')).toBe('var(--color-field-bg-readonly)');
      expect(resolveStyle(field, 'outline', ['focus'])).toBe(typing ? 'none' : ring);
    }
  });

  it.each(['xsmall', 'small', 'medium', 'large'] as const)('has a skeleton as tall as the %s field', (size) => {
    const height = resolveStyle(renderField({ size }), 'block-size');
    const { container } = render(<Input aria-label="Field" size={size} preloading />);
    const wrapper = container.firstElementChild as HTMLElement;
    expect((wrapper.firstElementChild as HTMLElement).style.blockSize).toBe(height);
    /* On a line of text, an empty box leaves a gap below it. */
    expect(resolveStyle(wrapper, 'display')).toBe('flex');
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

describe('Input clear button', () => {
  const resolve = createStyleResolver(['Input/Input.css', 'Button/Button.css']);

  it('has a cross as large as the other icons, 16px from the edge like the arrow of a Select', () => {
    const { container } = render(<Input aria-label="Field" clearable defaultValue="Text" />);
    const cross = container.querySelector('.superui-input__buttons svg') as Element;
    expect(resolve(cross, 'inline-size')).toBe('var(--size-icon-medium)');
    expect(resolve(cross, 'block-size')).toBe('var(--size-icon-medium)');
    expect(resolve(container.querySelector('.superui-input__buttons') as Element, 'inset-inline-end')).toBe(
      'calc(var(--spacing-field-padding-x) - (var(--size-control-xsmall) - var(--size-icon-medium)) / 2)'
    );
  });
});
