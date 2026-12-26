import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { AppNavBar } from './AppNavBar';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['AppNavBar/AppNavBar.css']);

const renderBar = () =>
  render(
    <AppNavBar
      title="App"
      items={[
        { label: 'Home', href: '#', active: true },
        { label: 'Reports', href: '#' },
      ]}
    />
  );

describe('AppNavBar styles', () => {
  it('lays the bar and its items out in a row, without list bullets', () => {
    renderBar();
    const list = screen.getByRole('list');
    expect(resolveStyle(screen.getByRole('navigation'), 'display')).toBe('flex');
    expect(resolveStyle(list, 'display')).toBe('flex');
    expect(resolveStyle(list, 'list-style')).toBe('none');
    expect(resolveStyle(list, 'gap')).toBe('var(--spacing-container-gap-xlarge)');
  });

  it('does not underline its links like text links', () => {
    renderBar();
    expect(resolveStyle(screen.getByRole('link', { name: 'Reports' }), 'text-decoration')).toBe(
      'none'
    );
  });

  it.each<Theme>(['light', 'dark'])('shows the active marker in the %s theme', (theme) => {
    renderBar();
    const color = resolveStyle(
      screen.getByRole('link', { name: 'Home' }),
      'border-block-end-color'
    );
    const background = resolveStyle(screen.getByRole('navigation'), 'background-color');
    expect(contrast(color, [background], theme)).toBeGreaterThanOrEqual(3);
  });

  it('lays the marker on the line of the bar', () => {
    renderBar();
    const list = screen.getByRole('list');
    expect(resolveStyle(list, 'align-self')).toBe('stretch');
    expect(resolveStyle(list, 'margin-block')).toBe('0 calc(-1 * var(--border-width-default))');
    expect(resolveStyle(screen.getByRole('link', { name: 'Home' }), 'padding-block')).toMatch(/^0(px)?$/);
    expect(resolveStyle(screen.getByRole('navigation'), 'padding-block')).toBe('');
  });

  it('gives links and groups the same type', () => {
    render(<AppNavBar items={[{ label: 'Home', href: '#' }, { label: 'Finance', items: [{ label: 'Reports', href: '#' }] }]} />);
    for (const item of [screen.getByRole('link'), screen.getByRole('button')]) {
      for (const part of ['font-size', 'font-weight', 'line-height']) {
        expect(resolveStyle(item, part)).toBe(`var(--typography-scale-label-medium-${part})`);
      }
    }
  });
});
