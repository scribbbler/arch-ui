import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { TabsMotion } from './TabsMotion';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['TabsMotion/TabsMotion.css']);
const calmStyle = createStyleResolver(['TabsMotion/TabsMotion.css'], { reducedMotion: true });
const themes: Theme[] = ['light', 'dark'];

function renderIndicator() {
  const { container } = render(
    <TabsMotion tabs={[{ key: 'a', label: 'Classes' }]} activeKey="a" onChange={() => undefined} />
  );
  const indicator = container.querySelector('.superui-tabs-motion__indicator');
  if (!indicator) throw new Error('No indicator');
  return indicator;
}

describe('TabsMotion styles', () => {
  it('shows the indicator along the bottom of the tabs', () => {
    const indicator = renderIndicator();
    expect(resolveStyle(indicator, 'block-size')).toBe('var(--tabs-indicator-width)');
    expect(resolveStyle(indicator, 'inset-block-end')).toMatch(/^0(px)?$/);
  });

  it.each(themes)('has an indicator that stands out in the %s theme', (theme) => {
    const color = resolveStyle(renderIndicator(), 'background-color');
    expect(contrast(color, [], theme)).toBeGreaterThanOrEqual(3);
  });

  it('only changes the text color on hover', () => {
    renderIndicator();
    const tab = screen.getByRole('tab');
    expect(resolveStyle(tab, 'background-color', ['hover'])).toBe(resolveStyle(tab, 'background-color'));
    expect(resolveStyle(tab, 'color', ['hover'])).toBe('var(--tabs-text-selected)');
  });

  it('keeps the focus ring whole, with the active line inside it', () => {
    const indicator = renderIndicator();
    const tab = screen.getByRole('tab');
    expect(resolveStyle(tab, 'outline', ['focus-visible'])).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(readSource('TabsMotion/TabsMotion.css')).toContain(
      '.superui-tabs-motion__tab:focus-visible ~ .superui-tabs-motion__indicator--horizontal {\n  inset-block-end: var(--border-width-focus);'
    );
    expect(tab.parentElement).toContainElement(indicator as HTMLElement);
  });

  it('slides, except when reduced motion is on', () => {
    const indicator = renderIndicator();
    expect(resolveStyle(indicator, 'transition')).toContain('transform');
    expect(calmStyle(indicator, 'transition')).toBe('none');
  });
});
