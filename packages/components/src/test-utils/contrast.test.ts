import { describe, expect, it } from 'vitest';
import { contrast } from './contrast';

const page = 'var(--color-background-default)';
const text = 'var(--color-text-default)';

describe('contrast', () => {
  it.each(['light', 'dark'] as const)('reads the token values of the %s theme', (theme) => {
    expect(contrast(text, [page], theme)).toBeGreaterThan(7);
    expect(contrast(page, [page], theme)).toBeCloseTo(1);
  });

  it('paints a see-through layer over the fill', () => {
    const layer = 'linear-gradient(var(--color-accent-layer-hover) 0 0)';
    const fill = 'var(--color-accent-fill)';
    const plain = contrast('var(--color-accent-fill-text)', [fill], 'light');
    const hover = contrast('var(--color-accent-fill-text)', [fill, layer], 'light');
    expect(plain).toBeCloseTo(21, 1);
    expect(hover).toBeCloseTo(17.5, 0);
    expect(contrast('var(--color-accent-fill-text)', [fill, 'none'], 'light')).toBeCloseTo(plain);
  });

  it('refuses a value it cannot read', () => {
    expect(() => contrast('var(--no-such-token)', [], 'light')).toThrow('No light color');
  });
});
