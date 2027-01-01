import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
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

  it('changes the color of a visited link on hover and press too', () => {
    /* jsdom never matches :visited, so this checks the order of the rules, which are equally strong. */
    const states = [...readSource('Link/Link.css').matchAll(/^\.superui-link:(visited|hover|active)\b/gm)];
    expect(states.map(([, state]) => state)).toEqual(['visited', 'hover', 'active']);
    expect(readSource('Link/Link.css')).not.toMatch(/\.superui-link--\w+:visited/);
  });

  describe('animateUnderline', () => {
    const renderAnimated = () => {
      render(<Link href="#" animateUnderline>More</Link>);
      return screen.getByRole('link');
    };
    const withQueries = (queries: Record<string, boolean>, reducedMotion = false) =>
      createStyleResolver(['Link/Link.css'], {
        reducedMotion,
        queries: { '(hover: none)': false, '(forced-colors: active)': false, ...queries },
      });

    it('draws a line that grows under the mouse', () => {
      const link = renderAnimated();
      const resolve = withQueries({});
      expect(resolve(link, 'background-image')).toMatch(/currentcolor/i);
      expect(resolve(link, 'background-size')).toBe('0% var(--link-underline-width)');
      expect(resolve(link, 'background-size', ['hover'])).toBe('100% var(--link-underline-width)');
      expect(resolve(link, 'transition')).toContain('background-size');
    });

    it('shows the line at once with reduced motion', () => {
      const link = renderAnimated();
      const resolve = withQueries({}, true);
      expect(resolve(link, 'transition')).toBe('none');
      expect(resolve(link, 'background-size', ['hover'])).toBe('100% var(--link-underline-width)');
    });

    it('always shows the line on a touch screen', () => {
      expect(withQueries({ '(hover: none)': true })(renderAnimated(), 'background-size')).toBe(
        '100% var(--link-underline-width)'
      );
    });

    it('is an ordinary underline in high contrast mode', () => {
      const link = renderAnimated();
      const resolve = withQueries({ '(forced-colors: active)': true });
      expect(resolve(link, 'text-decoration')).toBe('underline');
      expect(resolve(link, 'background-image')).toBe('none');
    });
  });

  it('sizes the external icon with the text', () => {
    const { container } = render(<Link href="#" external>More</Link>);
    const icon = container.querySelector('.superui-link__external-icon') as Element;
    expect(resolveStyle(icon, 'width')).toBe('var(--size-text-height)');
  });
});
