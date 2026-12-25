import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { SegmentedControl, type SegmentedControlSize } from './SegmentedControl';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['SegmentedControl/SegmentedControl.css']);
const themes: Theme[] = ['light', 'dark'];
const heights: [SegmentedControlSize, string][] = [
  ['mini', '28'],
  ['compact', '36'],
  ['default', '48'],
  ['large', '56'],
];

const renderControl = (size?: SegmentedControlSize) =>
  render(
    <SegmentedControl
      options={[
        { id: 'day', label: 'Day' },
        { id: 'week', label: 'Week' },
      ]}
      activeId="day"
      onChange={() => undefined}
      size={size}
    />
  );

describe('SegmentedControl styles', () => {
  it.each(heights)('is as tall as a %s button', (size, height) => {
    renderControl(size);
    expect(resolveStyle(screen.getByRole('radiogroup'), 'min-block-size')).toBe(`var(--spacing-${height})`);
  });

  it('gives the active segment its own background', () => {
    renderControl();
    const [active, inactive] = screen.getAllByRole('radio');
    expect(resolveStyle(active, 'background-color')).toBe('var(--color-background-default)');
    expect(resolveStyle(inactive, 'background-color')).toBe('transparent');
  });

  it.each(themes)('has readable labels in the %s theme', (theme) => {
    renderControl();
    const track = resolveStyle(screen.getByRole('radiogroup'), 'background-color');
    screen.getAllByRole('radio').forEach((segment) => {
      const layers = [track, resolveStyle(segment, 'background-color')];
      expect(contrast(resolveStyle(segment, 'color'), layers, theme)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
