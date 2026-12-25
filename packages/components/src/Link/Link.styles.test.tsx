import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Link } from './Link';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Link/Link.css']);

describe('Link styles', () => {
  it.each(['default', 'subtle'] as const)('steps the %s color on hover and press', (variant) => {
    render(<Link href="#" variant={variant}>More</Link>);
    const link = screen.getByRole('link');
    expect(resolveStyle(link, '--link-color-hover')).toBe('var(--color-text-link-hover)');
    expect(resolveStyle(link, '--link-color-active')).toBe('var(--color-accent-text-active)');
  });

  it('sizes the external icon with the text', () => {
    const { container } = render(<Link href="#" external>More</Link>);
    const icon = container.querySelector('.superui-link__external-icon') as Element;
    expect(resolveStyle(icon, 'width')).toBe('var(--size-text-height)');
  });
});
