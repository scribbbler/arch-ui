import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { SystemBanner } from './SystemBanner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    /* Two shadows, inside and outside the edge, look like one ring. */
    resolve(element, 'box-shadow', ['focus-visible']),
  ].filter((ring) => ring.includes('--color-border-focus'));

describe('SystemBanner styles', () => {
  it('gives the message the free space, whatever sits beside it', () => {
    render(<SystemBanner onClose={() => undefined}>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByRole('status'), 'display')).toBe('flex');
    expect(resolveStyle(screen.getByText('Scheduled maintenance'), 'flex')).toMatch(/^1\b/);
  });

  it('has no fixed width, which would overflow with the margin', () => {
    render(<SystemBanner>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByRole('status'), 'inline-size')).toBe('');
  });

  it('has space on every side of the message', () => {
    render(<SystemBanner>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByText('Scheduled maintenance'), 'padding')).toBe(
      'var(--system-banner-padding-y) var(--system-banner-padding-x)'
    );
  });
});

describe('SystemBanner on a phone', () => {
  const desktop = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css'], { queries: { '(width < 600px)': false } });
  const phone = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css'], { queries: { '(width < 600px)': true } });
  const view = (
    <SystemBanner actionLabel="Learn more" onAction={() => undefined} onClose={() => undefined}>
      Scheduled maintenance
    </SystemBanner>
  );

  it('puts the action under the message and keeps the close button at the top', () => {
    render(view);
    const actions = screen.getByRole('button', { name: 'Learn more' }).parentElement as HTMLElement;
    const close = screen.getByRole('button', { name: 'Dismiss system banner' });
    expect(phone(actions, 'inline-size')).toBe('100%');
    /* Or its padding makes the page wider than the phone. */
    expect(phone(actions, 'box-sizing')).toBe('border-box');
    expect(phone(actions, 'order')).toBe('1');
    expect(phone(close, 'align-self')).toBe('flex-start');
    expect(desktop(actions, 'inline-size')).toBe('');
    expect(desktop(close, 'align-self')).toBe('');
  });

  it('adds no space between the action and the close button', () => {
    render(view);
    expect(desktop(screen.getByRole('button', { name: 'Learn more' }), 'margin-inline-end')).toBe('');
  });
});

describe('SystemBanner focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<SystemBanner onClose={() => undefined}>Message</SystemBanner>);
    const resolve = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

describe('System banner text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<SystemBanner variant="success">Message</SystemBanner>);
    const root = screen.getByText('Message').closest('.superui-system-banner') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(root, 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });
});
