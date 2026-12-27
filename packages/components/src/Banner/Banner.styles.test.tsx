import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Banner } from './Banner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Banner/Banner.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    /* Two shadows, inside and outside the edge, look like one ring. */
    resolve(element, 'box-shadow', ['focus-visible']),
  ].filter((ring) => ring.includes('--color-border-focus'));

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
    expect(resolveStyle(cell, 'padding-block')).toBe('var(--banner-padding)');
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

describe.each(['light', 'dark'] as const)('Banner contrast in the %s theme', (theme) => {
  it.each(['info', 'success', 'warning', 'danger'] as const)('has a readable text and icon in the %s variant', (variant) => {
    const { container } = render(<Banner variant={variant}>Message</Banner>);
    const root = container.querySelector('.superui-banner') as HTMLElement;
    const background = resolveStyle(root, 'background-color');
    expect(contrast(resolveStyle(root, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const icon = container.querySelector('.superui-banner__icon');
    expect(contrast(resolveStyle(icon as Element, 'color'), [background], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Banner in a narrow window', () => {
  const inWindow = (isNarrow: boolean) => createStyleResolver(['Button/Button.css', 'Banner/Banner.css'], { queries: { '(width < 600px)': isNarrow } });
  const view = (
    <Banner title="Room 2 is closed" actionText="See dates" onAction={() => undefined} onClose={() => undefined}>
      We are fixing it.
    </Banner>
  );
  const read = (resolve: typeof resolveStyle, name: string) => {
    const button = screen.getByRole('button', { name });
    return resolve(name === 'Dismiss banner' ? button : (button.parentElement as Element), 'grid-area').split(' / ').slice(0, 2);
  };

  it('puts the action under the text, and keeps the close button beside it', () => {
    render(view);
    const narrow = inWindow(true);
    expect(resolveCells(narrow)).toEqual(['contents', 'contents']);
    expect(read(narrow, 'See dates')).toEqual(['2', '2']);
    expect(read(narrow, 'Dismiss banner')).toEqual(['1', '3']);
  });

  it('keeps both beside the text in a wide one', () => {
    render(view);
    const wide = inWindow(false);
    expect(resolveCells(wide)).toEqual(['flex', 'flex']);
    expect(read(wide, 'See dates')).toEqual(['']);
  });

  it('leaves a banner without actions as it is', () => {
    render(<Banner onClose={() => undefined}>Message</Banner>);
    expect(resolveCells(inWindow(true))).toEqual(['flex', 'flex']);
  });

  const resolveCells = (resolve: typeof resolveStyle) =>
    ['.superui-banner__trailing', '.superui-banner__trailing-button'].map((cell) =>
      resolve(document.querySelector(cell) as Element, 'display')
    );
});

describe('Banner focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Banner onClose={() => undefined}>Message</Banner>);
    const resolve = createStyleResolver(['Button/Button.css', 'Banner/Banner.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

describe('Banner text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<Banner variant="success" title="Title">Message</Banner>);
    const root = screen.getByText('Message').closest('.superui-banner') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(screen.getByText('Title'), 'font-weight')).toBe('var(--typography-emphasis-medium)');
    expect(resolveStyle(screen.getByText('Title').parentElement as Element, 'gap')).toBe('var(--spacing-component-xsmall)');
    // The page decides on the space around it.
    expect(resolveStyle(root, 'margin')).toBe('');
  });
});
