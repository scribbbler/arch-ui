import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tabs } from './Tabs';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Tabs/Tabs.css']);
const themes: Theme[] = ['light', 'dark'];

const tabs = [
  { label: 'One', value: 'one', content: 'First' },
  { label: 'Two', value: 'two', content: 'Second' },
  { label: 'Off', value: 'off', content: 'Third', disabled: true },
];

function renderTabs(props: Partial<React.ComponentProps<typeof Tabs>> = {}) {
  const { container } = render(
    <Tabs tabs={tabs} activeValue="one" onChange={() => undefined} {...props} />
  );
  const root = container.querySelector('.superui-tabs') as HTMLElement;
  return { root, active: screen.getByRole('tab', { name: 'One' }) };
}

describe('Tabs styles', () => {
  it('covers the grey line with the active line in a horizontal row', () => {
    const { root, active } = renderTabs();
    // The grey line is behind the row and ends at its lower edge.
    expect(resolveStyle(root, 'border-block-end', [], '::before')).toBe(
      'var(--border-width-divider) solid var(--tabs-divider)'
    );
    expect(resolveStyle(root, 'align-self', [], '::before')).toBe('end');
    // The active line ends at the same edge, and the row has no line of its own.
    expect(resolveStyle(active, 'inset-block-end', [], '::after')).toMatch(/^0(px)?$/);
    expect(resolveStyle(active, 'border-block-end-width', [], '::after')).toBe(
      'var(--tabs-indicator-width)'
    );
    expect(resolveStyle(screen.getByRole('tablist'), 'border-block-end')).toBe('');
  });

  it('covers the grey line with the active line in a vertical row', () => {
    const { active } = renderTabs({ orientation: 'vertical' });
    expect(resolveStyle(screen.getByRole('tablist'), 'border-inline-end')).toBe(
      'var(--border-width-divider) solid var(--tabs-divider)'
    );
    expect(resolveStyle(active, 'margin-inline-end')).toBe('calc(-1 * var(--border-width-divider))');
    expect(resolveStyle(active, 'border-inline-end-width', [], '::after')).toBe(
      'var(--tabs-indicator-width)'
    );
  });

  it('keeps the focus ring whole, with the active line inside it', () => {
    const { active } = renderTabs();
    expect(resolveStyle(active, 'outline', ['focus-visible'])).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolveStyle(active, 'inset-block-end', ['focus-visible'], '::after')).toBe(
      'var(--border-width-focus)'
    );
    expect(resolveStyle(active, 'outline')).toBe('');
  });

  it('only changes the text color on hover', () => {
    renderTabs();
    const tab = screen.getByRole('tab', { name: 'Two' });
    expect(resolveStyle(tab, 'color', ['hover'])).toBe('var(--color-text-default)');
    expect(resolveStyle(tab, 'background-color', ['hover'])).toBe('transparent');
    expect(resolveStyle(screen.getByRole('tab', { name: 'Off' }), 'color', ['hover'])).toBe(
      'var(--color-text-disabled)'
    );
  });

  it.each(themes)('has readable tabs and a visible line in the %s theme', (theme) => {
    const { active } = renderTabs();
    const color = (element: Element) => resolveStyle(element, 'color');
    expect(contrast(color(active), [], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color(screen.getByRole('tab', { name: 'Two' })), [], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--tabs-indicator)', [], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each(themes)('has a readable enclosed tab in the %s theme', (theme) => {
    const { active } = renderTabs({ variant: 'enclosed' });
    const background = resolveStyle(active, 'background-color');
    expect(contrast(resolveStyle(active, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
  });
});
