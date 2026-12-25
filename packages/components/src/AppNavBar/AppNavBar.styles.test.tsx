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
});
