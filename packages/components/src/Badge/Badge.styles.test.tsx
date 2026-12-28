import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Badge } from './Badge';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Badge/Badge.css']);
const themes: Theme[] = ['light', 'dark'];

const colors = {
  neutral: ['--color-background-muted', '--color-text-default'],
  info: ['--color-feedback-info-bg', '--color-feedback-info-text'],
  success: ['--color-feedback-success-bg', '--color-feedback-success-text'],
  warning: ['--color-feedback-warning-bg', '--color-feedback-warning-text'],
  danger: ['--color-feedback-danger-bg', '--color-feedback-danger-text'],
} as const;
const variants = Object.keys(colors) as (keyof typeof colors)[];

describe('Badge styles', () => {
  it.each(variants)('gives the %s variant its background and text colors', (variant) => {
    render(<Badge variant={variant}>Label</Badge>);
    const badge = screen.getByText('Label');
    const [background, text] = colors[variant];
    expect(resolveStyle(badge, 'background-color')).toBe(`var(${background})`);
    expect(resolveStyle(badge, 'color')).toBe(`var(${text})`);
  });

  describe.each(themes)('%s theme', (theme) => {
    it.each(variants)('meets the minimum text contrast in the %s variant', (variant) => {
      render(<Badge variant={variant}>Label</Badge>);
      const badge = screen.getByText('Label');
      const background = resolveStyle(badge, 'background-color') || 'transparent';
      const ratio = contrast(resolveStyle(badge, 'color'), [background], theme);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each(['small', 'medium'] as const)('has rounded ends and side padding at size %s', (size) => {
    render(<Badge size={size}>Label</Badge>);
    const badge = screen.getByText('Label');
    expect(resolveStyle(badge, 'border-radius')).toBe('var(--badge-radius)');
    expect(resolveStyle(badge, 'padding-inline')).toBe('var(--badge-padding-x)');
  });

  it('is as wide as it is tall when it shows only a dot', () => {
    render(<Badge dot aria-label="Online" />);
    const badge = screen.getByRole('img', { name: 'Online' });
    expect(resolveStyle(badge, 'min-inline-size')).toBe(resolveStyle(badge, 'height'));
    expect(resolveStyle(badge, 'border-radius')).toBe('var(--badge-radius)');
  });

  it('is a circle with one figure, and a pill with more', () => {
    render(<><Badge>3</Badge><Badge>12</Badge><Badge size="small">7</Badge></>);
    expect(resolveStyle(screen.getByText('3'), 'min-inline-size')).toBe('var(--superui-badge-height)');
    expect(resolveStyle(screen.getByText('3'), 'padding-inline')).toBe('var(--spacing-component-xsmall)');
    expect(resolveStyle(screen.getByText('12'), 'min-inline-size')).toBe('');
    expect(resolveStyle(screen.getByText('7'), '--superui-badge-height')).toBe('var(--badge-height-small)');
  });
});
