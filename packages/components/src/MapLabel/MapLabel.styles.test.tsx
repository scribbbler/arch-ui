import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { MapLabel } from './MapLabel';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['MapLabel/MapLabel.css']);
const tokens = JSON.parse(readSource('../../tokens/build/json/tokens.json')) as Record<string, { hex: string }>;

describe('edge of the parts on a map', () => {
  it.each(['map-label', 'map-controls'])('%s has no line in a light theme and a clear one in a dark theme', (part) => {
    expect(tokens[`${part}-border`].hex).toMatch(/00$/);
    expect(contrast(`var(--${part}-border)`, [`var(--${part}-bg)`], 'dark')).toBeGreaterThanOrEqual(3);
  });

  it('is the same with your own colors', () => {
    const { container } = render(<MapLabel text="Closed" colors={{ background: '#7A1F1F', text: '#FFFFFF' }} />);
    expect(resolveStyle(container.firstElementChild as HTMLElement, '--superui-map-label-edge')).toBe('var(--map-label-border)');
  });
});
