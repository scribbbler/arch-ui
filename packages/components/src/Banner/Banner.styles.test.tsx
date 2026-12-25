import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Banner } from './Banner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Banner/Banner.css']);

/** Returns the banner's direct child that contains an element. */
const getCell = (element: Element) => element.closest('.superui-banner > *') as Element;

describe('Banner styles', () => {
  it('puts the message in the wide column, with space around it', () => {
    render(<Banner>Message</Banner>);
    expect(resolveStyle(screen.getByRole('status'), 'grid-template-columns')).toBe(
      'min-content minmax(0, 1fr) fit-content(65%)'
    );
    const cell = getCell(screen.getByText('Message'));
    expect(resolveStyle(cell, 'grid-column-start')).toBe('2');
    expect(resolveStyle(cell, 'padding-block-start')).toBe('var(--spacing-16)');
    expect(resolveStyle(cell, 'padding-block-end')).toBe('var(--spacing-16)');
  });

  it('puts the buttons side by side in the last column', () => {
    render(
      <Banner actionText="Undo" onAction={() => undefined} onClose={() => undefined}>
        Message
      </Banner>
    );
    const [action, close] = screen.getAllByRole('button');
    expect(getCell(action)).toBe(getCell(close));
    expect(resolveStyle(getCell(close), 'grid-column-start')).toBe('3');
    // An absolutely positioned close button would cover the action.
    expect(resolveStyle(close, 'position')).toBe('');
  });

  it('wraps long text and long actions, so the close button stays inside', () => {
    render(
      <Banner actionText="Update payment method" onAction={() => undefined} onClose={() => undefined}>
        Message
      </Banner>
    );
    const [action] = screen.getAllByRole('button');
    expect(resolveStyle(getCell(screen.getByText('Message')), 'overflow-wrap')).toBe('anywhere');
    expect(resolveStyle(action, 'white-space')).toBe('normal');
    expect(resolveStyle(action, 'overflow-wrap')).toBe('anywhere');
  });
});
