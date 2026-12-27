import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Icon } from './Icon';

const resolveStyle = createStyleResolver(['Icon/Icon.css']);

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Icon — rendering', () => {
  it('renders without crashing', () => {
    const { container } = render(<Icon><svg data-testid="svg" /></Icon>);
    expect(container.querySelector('.superui-icon')).toBeInTheDocument();
  });

  it('renders children (SVG)', () => {
    render(<Icon><svg data-testid="svg" /></Icon>);
    expect(screen.getByTestId('svg')).toBeInTheDocument();
  });

  it('renders a <span> element', () => {
    const { container } = render(<Icon><svg /></Icon>);
    expect(container.querySelector('.superui-icon')?.tagName).toBe('SPAN');
  });

  it('applies a custom className', () => {
    const { container } = render(<Icon className="my-icon"><svg /></Icon>);
    expect(container.querySelector('.superui-icon')).toHaveClass('superui-icon', 'my-icon');
  });
});

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

describe('Icon — sizes', () => {
  const sizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      const { container } = render(<Icon size={size}><svg /></Icon>);
      expect(container.querySelector('.superui-icon')).toHaveClass(`superui-icon--${size}`);
    });
  });

  it('defaults to size="medium"', () => {
    const { container } = render(<Icon><svg /></Icon>);
    expect(container.querySelector('.superui-icon')).toHaveClass('superui-icon--medium');
  });
});

/* ─── Color ──────────────────────────────────────────────────────────────────── */

describe('Icon — color', () => {
  it('sets --superui-icon-color CSS variable when color is provided', () => {
    const { container } = render(<Icon color="color-text-default"><svg /></Icon>);
    const el = container.querySelector('.superui-icon') as HTMLElement;
    expect(el.style.getPropertyValue('--superui-icon-color')).toBe('var(--color-text-default)');
  });

  it('uses the token as the color of the drawing', () => {
    const { container } = render(<Icon color="color-text-danger"><svg className="superui-icon" /></Icon>);
    const icon = container.querySelector('span') as HTMLElement;
    const drawing = container.querySelector('svg') as SVGElement;
    /* The color reads the variable, and the drawing takes the color of the icon. */
    const [, name, fallback] = resolveStyle(icon, 'color').match(/^var\((--[\w-]+), (\w+)\)$/) ?? [];
    expect(icon.style.getPropertyValue(name)).toBe('var(--color-text-danger)');
    expect(fallback.toLowerCase()).toBe('currentcolor');
    expect(resolveStyle(drawing, 'fill').toLowerCase()).toBe('currentcolor');
  });

  it('does not set style when color is not provided', () => {
    const { container } = render(<Icon><svg /></Icon>);
    const el = container.querySelector('.superui-icon') as HTMLElement;
    expect(el.getAttribute('style')).toBeNull();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Icon — accessibility', () => {
  it('sets role="img" and aria-label when title is provided', () => {
    render(<Icon title="Search"><svg /></Icon>);
    const icon = screen.getByRole('img', { name: 'Search' });
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-label', 'Search');
  });

  it('sets role="presentation" and aria-hidden when no title', () => {
    const { container } = render(<Icon><svg /></Icon>);
    const icon = container.querySelector('.superui-icon');
    expect(icon).toHaveAttribute('role', 'presentation');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not set aria-hidden when title is provided', () => {
    render(<Icon title="Close"><svg /></Icon>);
    const icon = screen.getByRole('img', { name: 'Close' });
    expect(icon).not.toHaveAttribute('aria-hidden');
  });
});

/* ─── forwardRef ─────────────────────────────────────────────────────────────── */

describe('Icon — forwardRef', () => {
  it('forwards a ref to the span element', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<Icon ref={ref}><svg /></Icon>);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('SPAN');
  });
});
