import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, interactions } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Badge } from '../Badge';
import { SegmentedControl, type SegmentedControlSize } from './SegmentedControl';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['SegmentedControl/SegmentedControl.css']);
const themes: Theme[] = ['light', 'dark'];
const heights: [SegmentedControlSize, string][] = [
  ['xsmall', 'xsmall'],
  ['small', 'small'],
  ['medium', 'medium'],
  ['large', 'large'],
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
    expect(resolveStyle(screen.getByRole('radiogroup'), 'min-block-size')).toBe(`var(--size-control-${height})`);
  });

  it('gives the active segment its own background', () => {
    renderControl();
    const [active, inactive] = screen.getAllByRole('radio');
    expect(resolveStyle(active, 'background-color')).toBe('var(--segmented-control-bg-selected)');
    expect(resolveStyle(inactive, 'background-color')).toBe('transparent');
  });

  it.each(themes)('has readable labels in the %s theme', (theme) => {
    renderControl();
    const track = resolveStyle(screen.getByRole('radiogroup'), 'background-color');
    screen.getAllByRole('radio').forEach((segment) => {
      interactions.forEach(({ states }) => {
        const layers = ['background-color', 'background-image'].map((property) =>
          resolveStyle(segment, property, states)
        );
        expect(
          contrast(resolveStyle(segment, 'color', states), [track, ...layers], theme)
        ).toBeGreaterThanOrEqual(4.5);
      });
    });
  });

  it.each(themes)('keeps the selected part apart from the control in the %s theme', (theme) => {
    renderControl();
    const track = resolveStyle(screen.getByRole('radiogroup'), 'background-color');
    expect(contrast('var(--segmented-control-bg-selected)', [track], theme)).toBeGreaterThan(1.1);
  });

  it('has an edge around the selected part in the dark theme only', () => {
    renderControl();
    const track = resolveStyle(screen.getByRole('radiogroup'), 'background-color');
    const edge = 'var(--segmented-control-border-selected)';
    expect(resolveStyle(screen.getByRole('radio', { name: 'Day' }), 'box-shadow')).toContain(edge);
    expect(contrast(edge, [track], 'dark')).toBeGreaterThanOrEqual(3);
    expect(contrast(edge, [track], 'light')).toBe(1);
  });

  it('has no edge around the selected part when it is disabled', () => {
    render(<SegmentedControl aria-label="View" disabled activeId="day" onChange={() => undefined} options={[{ id: 'day', label: 'Day' }]} />);
    expect(resolveStyle(screen.getByRole('radio'), 'box-shadow')).toBe('var(--shadow-component-small)');
  });

  it('gives up the space beside the words before it scrolls', () => {
    renderControl('small');
    const segment = screen.getByRole('radio', { name: 'Day' });
    expect(resolveStyle(segment, 'flex')).toBe('1 1 auto');
    expect(resolveStyle(segment, 'min-inline-size')).toBe('min-content');
    const space = 'minmax(var(--spacing-component-small), var(--superui-segment-padding))';
    expect(resolveStyle(segment, 'grid-template-columns')).toBe(`${space} auto ${space}`);
    expect(resolveStyle(segment, '--superui-segment-padding')).toBe('var(--spacing-control-padding-x-small)');
    expect(resolveStyle(screen.getByText('Day'), 'grid-column')).toBe('2');
  });

  it.each(themes)('keeps a gray badge apart from the control in the %s theme', (theme) => {
    const resolve = createStyleResolver(['Badge/Badge.css', 'SegmentedControl/SegmentedControl.css']);
    render(
      <SegmentedControl
        options={[
          { id: 'day', label: 'Day', badge: <Badge>3</Badge> },
          { id: 'week', label: 'Week', badge: <Badge>12</Badge> },
        ]}
        activeId="day"
        onChange={() => undefined}
      />
    );
    const track = resolve(screen.getByRole('radiogroup'), 'background-color');
    ['3', '12'].forEach((text) => {
      const badge = screen.getByText(text);
      const segment = resolve(badge.closest('button') as HTMLElement, 'background-color');
      const own = resolve(badge, 'background-color');
      const under = contrast(own, [track, segment], theme);
      expect(under).toBeGreaterThan(1.1);
      expect(contrast(resolve(badge, 'color'), [track, segment, own], theme)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('lays a see-through color over the other segments on hover and press', () => {
    renderControl();
    const [active, inactive] = screen.getAllByRole('radio');
    expect(resolveStyle(inactive, 'background-image', ['hover'])).toBe(
      'linear-gradient(var(--color-background-hover) 0 0)'
    );
    expect(resolveStyle(inactive, 'background-image', ['hover', 'active'])).toBe(
      'linear-gradient(var(--color-background-active) 0 0)'
    );
    expect(resolveStyle(active, 'background-image', ['hover', 'active'])).toBe('none');
  });

  it('keeps the focus ring inside, because the control clips its edges', () => {
    renderControl();
    const [segment] = screen.getAllByRole('radio');
    expect(resolveStyle(segment, 'outline', ['focus-visible'])).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolveStyle(segment, 'outline-offset', ['focus-visible'])).toBe(
      'calc(-1 * var(--border-width-focus))'
    );
  });
});

describe('SegmentedControl label', () => {
  it('has the same weight when chosen, so the others stay where they are', () => {
    render(<SegmentedControl aria-label="View" activeId="day" onChange={() => undefined} options={[{ id: 'day', label: 'Day' }, { id: 'week', label: 'Week' }]} />);
    const resolve = createStyleResolver(['SegmentedControl/SegmentedControl.css']);
    expect(resolve(screen.getByRole('radio', { name: 'Day' }), 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });

  it('shows the other icon only while the segment is chosen', () => {
    const icons = { artwork: <i data-testid="line" />, activeArtwork: <i data-testid="filled" /> };
    render(<SegmentedControl aria-label="View" activeId="day" onChange={() => undefined} options={[{ id: 'day', label: 'Day', ...icons }, { id: 'week', label: 'Week', ...icons }]} />);
    expect(screen.getByRole('radio', { name: 'Day' })).toContainElement(screen.getByTestId('filled'));
    expect(screen.getByRole('radio', { name: 'Week' })).toContainElement(screen.getByTestId('line'));
  });
});

describe('SegmentedControl, the smallest size', () => {
  it('stays as high as it says with an icon', () => {
    const { container } = render(<SegmentedControl aria-label="View" size="xsmall" activeId="day" onChange={() => undefined} options={[{ id: 'day', label: 'Day', artwork: <svg /> }]} />);
    expect(resolveStyle(container.querySelector('svg') as Element, 'max-block-size')).toBe('var(--size-icon-medium)');
  });
});
