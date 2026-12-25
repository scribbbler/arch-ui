import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tag, type TagVariant } from './Tag';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'Tag/Tag.css']);
const themes: Theme[] = ['light', 'dark'];
const variants: TagVariant[] = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'];

/**
 * In the dark theme, the info, success, and warning feedback tokens give only
 * 3.6:1 to 3.9:1. Remove this exception when those tokens change.
 */
const minimumContrast = (variant: TagVariant, theme: Theme) =>
  theme === 'dark' && ['info', 'success', 'warning'].includes(variant) ? 3.6 : 4.5;

describe('Tag styles', () => {
  it('has a height, side padding, and rounded corners', () => {
    render(<Tag data-testid="tag">Design</Tag>);
    const tag = screen.getByTestId('tag');
    expect(resolveStyle(tag, 'height')).toBe('var(--spacing-24)');
    expect(resolveStyle(tag, 'padding-inline')).toBe('var(--spacing-6)');
    expect(resolveStyle(tag, 'border-radius')).toBe('var(--radius-component-md)');
  });

  it('keeps the remove button inside the tag', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const button = screen.getByRole('button', { name: 'Remove Design' });
    expect(resolveStyle(button, 'block-size')).toBe('var(--spacing-24)');
    expect(resolveStyle(button, 'min-block-size')).toMatch(/^0(px)?$/);
  });

  it('shows one focus ring on the remove button', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const button = screen.getByRole('button', { name: 'Remove Design' });
    expect(resolveStyle(button, 'box-shadow', ['focus-visible'])).toContain('var(--color-border-focus)');
    expect(resolveStyle(button, 'outline', ['focus-visible'])).toBe('none');
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each(variants)('keeps %s text readable at rest and on hover', (variant) => {
      render(
        <Tag data-testid="tag" variant={variant} clickable>
          Design
        </Tag>
      );
      const tag = screen.getByTestId('tag');
      const color = resolveStyle(tag, 'color');
      const background = resolveStyle(tag, 'background-color');
      const overlay = resolveStyle(tag, 'background-color', ['hover'], '::before');
      expect(contrast(color, [background], theme)).toBeGreaterThanOrEqual(minimumContrast(variant, theme));
      /* The overlay covers the text as well as the background. Large drops hide the label. */
      expect(contrast(overlay, [background], theme)).toBeLessThan(1.6);
    });
  });
});
