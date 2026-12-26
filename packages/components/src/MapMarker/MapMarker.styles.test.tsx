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
    expect(resolveStyle(renderMarker('default').head, 'border-radius')).toBe('var(--radius-component-md)');
  });
});
