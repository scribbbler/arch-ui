import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { MapMarker, type MapMarkerVariant } from './MapMarker';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['MapMarker/MapMarker.css']);
const themes: Theme[] = ['light', 'dark'];
const variants: MapMarkerVariant[] = ['default', 'active', 'muted'];

function renderMarker(variant: MapMarkerVariant) {
  render(<MapMarker label="Office" variant={variant} />);
  const label = screen.getByText('Office');
  const head = label.parentElement;
  if (!head) throw new Error('The label has no parent');
  return { label, head };
}

describe('MapMarker styles', () => {
  describe.each(themes)('%s theme', (theme) => {
    it.each(variants)('has a readable label in the %s variant', (variant) => {
      const { label, head } = renderMarker(variant);
      const own = resolveStyle(label, 'color');
      const color = own === 'inherit' ? resolveStyle(head, 'color') : own;
      expect(contrast(color, [resolveStyle(head, 'background-color')], theme)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('has rounded corners', () => {
    expect(resolveStyle(renderMarker('default').head, 'border-radius')).toBe('var(--radius-component-medium)');
  });

  it.each([
    ['small', 'var(--spacing-component-xsmall) var(--spacing-component-small)'],
    ['medium', 'var(--spacing-component-xsmall) var(--spacing-component-medium)'],
    ['large', 'var(--spacing-component-small) var(--spacing-component-large)'],
  ] as const)('leaves room beside the words in size %s', (size, padding) => {
    render(<MapMarker label="Office" size={size} />);
    const head = screen.getByText('Office').parentElement as HTMLElement;
    expect(resolveStyle(head, 'padding')).toBe(padding);
  });

  it('is a circle around an icon alone', () => {
    const { container } = render(<MapMarker icon={<svg />} aria-label="Café" />);
    const head = container.querySelector<HTMLElement>('.superui-map-marker__head') as HTMLElement;
    expect(resolveStyle(head, 'padding')).toMatch(/^0(px)?$/);
    expect(resolveStyle(head, 'min-inline-size')).toBe(resolveStyle(head, 'min-block-size'));
  });
});
