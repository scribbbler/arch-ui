import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Badge } from './Badge';

const resolveStyle = createStyleResolver(['Badge/Badge.css']);
const badge = () => screen.getByText('3');

describe('Badge — places', () => {
  it.each([
    ['top', 'inset-block-start', 'inset-inline-start'],
    ['bottom', 'inset-block-end', 'inset-inline-start'],
    ['left', 'inset-inline-start', 'inset-block-start'],
    ['right', 'inset-inline-end', 'inset-block-start'],
  ] as const)('goes to the middle of the %s edge', (placement, edge, middle) => {
    render(<Badge placement={placement}>3</Badge>);
    expect(resolveStyle(badge(), 'position')).toBe('absolute');
    expect(resolveStyle(badge(), edge)).toBe('var(--superui-badge-inset, 0)');
    expect(resolveStyle(badge(), middle)).toBe('50%');
  });

  it('stays inside when asked', () => {
    render(<Badge placement="topRight" isInside>3</Badge>);
    expect(resolveStyle(badge(), 'transform')).toBe('none');
    expect(resolveStyle(badge(), '--superui-badge-inset')).toBe('var(--spacing-component-small)');
  });

  it('has no place without placement', () => {
    render(<Badge isInside>3</Badge>);
    expect(badge()).not.toHaveClass('superui-badge--inside');
    expect(resolveStyle(badge(), 'position')).not.toBe('absolute');
  });
});
