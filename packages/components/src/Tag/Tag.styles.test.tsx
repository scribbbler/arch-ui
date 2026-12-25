import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tag, type TagVariant } from './Tag';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'Tag/Tag.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));
const themes: Theme[] = ['light', 'dark'];
const variants: TagVariant[] = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'];

describe('Tag styles', () => {
  it('has a height, side padding, and rounded corners', () => {
    render(<Tag data-testid="tag">Design</Tag>);
    const tag = screen.getByTestId('tag');
    expect(resolveStyle(tag, 'height')).toBe('var(--tag-height-small)');
    expect(resolveStyle(tag, 'padding-inline')).toBe('var(--tag-padding-x-small)');
    expect(resolveStyle(tag, 'border-radius')).toBe('var(--tag-radius)');
  });

  it('keeps the remove button inside the tag', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const button = screen.getByRole('button', { name: 'Remove Design' });
    expect(resolveStyle(button, 'block-size')).toBe('var(--size-icon-medium)');
    expect(resolveStyle(button, 'min-block-size')).toMatch(/^0(px)?$/);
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
      expect(contrast(color, [background], theme)).toBeGreaterThanOrEqual(4.5);
      /* The overlay covers the text as well as the background. Large drops hide the label. */
      expect(contrast(overlay, [background], theme)).toBeLessThan(1.6);
    });
  });
});

describe('Tag focus ring', () => {
  it('shows exactly one ring on its remove button, whichever way Button draws its own', () => {
    render(<Tag onRemove={() => undefined}>Design</Tag>);
    const resolve = createStyleResolver(['Button/Button.css', 'Tag/Tag.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});
