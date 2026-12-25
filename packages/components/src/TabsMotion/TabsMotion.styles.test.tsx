import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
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
    expect(resolveStyle(indicator, 'block-size')).toBe('var(--spacing-4)');
    expect(resolveStyle(indicator, 'inset-block-end')).toMatch(/^0(px)?$/);
  });

  it.each(themes)('has an indicator that stands out in the %s theme', (theme) => {
    const color = resolveStyle(renderIndicator(), 'background-color');
    expect(contrast(color, [], theme)).toBeGreaterThanOrEqual(3);
  });

  it('slides, except when reduced motion is on', () => {
    const indicator = renderIndicator();
    expect(resolveStyle(indicator, 'transition')).toContain('transform');
    expect(calmStyle(indicator, 'transition')).toBe('none');
  });
});
