import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Accordion } from './Accordion';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Accordion/Accordion.css']);

describe('Accordion styles', () => {
  it('lines the open text up with its title', () => {
    render(<Accordion items={[{ title: 'Title', content: 'Text' }]} />);
    const content = screen.getByText('Text').closest('.superui-accordion__content') as Element;
    expect(resolveStyle(content, 'padding-inline')).toBe('var(--accordion-padding-x)');
    expect(resolveStyle(screen.getByRole('button'), 'padding-inline')).toBe('var(--accordion-padding-x)');
  });

  it('has a medium title in a tall row, and gray text right under it', () => {
    const { rerender } = render(<Accordion items={[{ title: 'Title', content: 'Text' }]} />);
    const title = screen.getByRole('button');
    const content = screen.getByText('Text').closest('.superui-accordion__content') as Element;
    expect(resolveStyle(title, 'font-weight')).toBe('var(--typography-emphasis-medium)');
    expect(resolveStyle(title, 'min-block-size')).toBe('var(--accordion-row-height)');
    expect(resolveStyle(content, 'padding-block-start')).toBe('');
    expect(resolveStyle(content, 'color')).toBe('var(--color-text-subtle)');
    rerender(<Accordion density="compact" items={[{ title: 'Title', content: 'Text' }]} />);
    expect(resolveStyle(title, 'min-block-size')).toBe('var(--accordion-row-height-compact)');
  });

  it('shows hover and press, but not when disabled', () => {
    render(<Accordion items={[{ title: 'Title', content: 'Text' }, { title: 'Closed', content: 'No', disabled: true }]} />);
    const [title, closed] = screen.getAllByRole('button');
    expect(resolveStyle(title, 'background-color', ['hover'])).toBe('var(--color-background-hover)');
    expect(resolveStyle(title, 'background-color', ['hover', 'active'])).toBe('var(--color-background-active)');
    expect(resolveStyle(closed, 'background-color', ['hover', 'active'])).not.toContain('background-active');
  });
});
