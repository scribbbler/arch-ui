import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Alert } from '../Alert';
import { Banner } from '../Banner';
import { Dialog } from '../Dialog';
import { EmptyState } from '../EmptyState';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';

/* Every place for a badge. The library has no drawings, so a gray square stands in for one. */

const badge = <svg data-testid="badge" viewBox="0 0 48 48"><rect width="48" height="48" /></svg>;
const getSlot = () => screen.getByTestId('badge').parentElement as Element;
const getStyle = createStyleResolver([
  'illustration-slot/IllustrationSlot.css', 'Alert/Alert.css', 'Banner/Banner.css', 'EmptyState/EmptyState.css', 'Dialog/Dialog.css',
]);
const noop = () => undefined;

const places: [string, React.ReactElement<{ illustration?: React.ReactNode }>, string][] = [
  ['Alert', <Alert title="Hi" illustration={badge} />, 'xsmall'],
  ['Banner', <Banner illustration={badge}>Hi</Banner>, 'xsmall'],
  ['EmptyState', <EmptyState title="Hi" illustration={badge} />, 'large'],
  ['a small EmptyState', <EmptyState title="Hi" size="small" illustration={badge} />, 'small'],
  ['Dialog', <Dialog isOpen onClose={noop} onConfirm={noop} title="Hi" illustration={badge} />, 'large'],
  ['Dialog, small', <Dialog isOpen onClose={noop} onConfirm={noop} title="Hi" illustration={badge} illustrationSize="medium" />, 'medium'],
  ['Dialog, large', <Dialog isOpen onClose={noop} onConfirm={noop} title="Hi" illustration={badge} illustrationSize="xlarge" />, 'xlarge'],
];

describe('A badge', () => {
  it.each(places)('has its own size in %s, and is hidden from screen readers', async (_, element, size) => {
    const { baseElement } = render(element);
    expect(getStyle(getSlot(), 'inline-size')).toBe(`var(--size-slot-${size})`);
    expect(getStyle(getSlot(), 'block-size')).toBe(`var(--size-slot-${size})`);
    expect(getStyle(screen.getByTestId('badge'), 'inline-size')).toBe('100%');
    expect(getSlot()).toHaveAttribute('aria-hidden', 'true');
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it.each(places)('is read out in %s when it has a name of its own', (_, element) => {
    render(React.cloneElement(element, { illustration: <img src="/cup.svg" alt="First prize" /> }));
    expect(screen.getByRole('img', { name: 'First prize' })).toBeInTheDocument();
  });

  it('takes the place of the icon', () => {
    const { container } = render(<><Alert title="Hi" illustration={badge} /><Banner illustration={<svg />}>Hi</Banner></>);
    expect(container.querySelector('.superui-alert__icon, .superui-banner__icon')).toBeNull();
    expect(container.querySelectorAll('svg')).toHaveLength(2);
  });

  it('stands in the middle beside the text, with the same space on all sides', () => {
    const { container } = render(<><Alert title="Hi" illustration={badge} onClose={noop} /><Banner illustration={<svg />}>Hi</Banner></>);
    const alert = container.querySelector('.superui-alert') as Element;
    expect(getStyle(alert, 'align-items')).toBe('center');
    expect(getStyle(alert, 'gap')).toBe('var(--alert-padding)');
    expect(getStyle(alert.querySelector('.superui-alert__close') as Element, 'align-self')).toBe('flex-start');
    const slot = container.querySelector('.superui-banner__illustration') as Element;
    expect(getStyle(slot, 'align-self')).toBe('center');
    expect(getStyle(slot, 'margin-block')).toBe('var(--banner-padding)');
  });

  it('has an edge only on the strong look', () => {
    const { rerender } = render(<Alert title="Hi" illustration={badge} />);
    expect(getStyle(getSlot(), 'filter')).toBe('');
    rerender(<Alert title="Hi" illustration={badge} emphasis="strong" />);
    expect(getStyle(getSlot(), 'filter')).toContain('currentColor');
    rerender(<Banner illustration={badge} emphasis="strong">Hi</Banner>);
    expect(getStyle(getSlot(), 'filter')).toContain('currentColor');
  });

  it('gives way to the picture of a Banner', () => {
    render(<Banner illustration={badge} picture={<img src="/a.jpg" alt="A lake" />}>Hi</Banner>);
    expect(screen.queryByTestId('badge')).toBeNull();
    expect(screen.getByRole('img', { name: 'A lake' })).toBeInTheDocument();
  });

  it('gives an empty state a shape of the same size while loading, but only when there is one', () => {
    const { container, rerender } = render(<EmptyState title="Hi" isLoading illustration={badge} />);
    expect(screen.queryByTestId('badge')).toBeNull();
    expect(getStyle(container.querySelector('.superui-illustration-slot') as Element, 'inline-size')).toBe('var(--size-slot-large)');
    rerender(<EmptyState title="Hi" isLoading />);
    expect(container.querySelector('.superui-illustration-slot')).toBeNull();
  });
});

describe('The icon of a message', () => {
  const variants = ['info', 'success', 'warning', 'danger'] as const;

  it.each(['light', 'dark'] as const)('has the color of the text, and stands out in the %s theme', (theme) => {
    for (const variant of variants) {
      const { container, unmount } = render(<><Alert variant={variant} title="Hi" /><Banner variant={variant}>Hi</Banner></>);
      for (const name of ['alert', 'banner']) {
        const icon = container.querySelector(`.superui-${name}__icon`) as Element;
        expect(getStyle(icon, 'color')).toBe('var(--color-icon-default)');
        const back = getStyle(icon.parentElement as Element, 'background-color');
        expect(contrast(getStyle(icon, 'color'), [back], theme)).toBeGreaterThanOrEqual(7);
      }
      unmount();
    }
  });

  it('follows the text on the strong look', () => {
    const { container } = render(<><Alert emphasis="strong" title="Hi" /><Banner emphasis="strong">Hi</Banner></>);
    for (const name of ['alert', 'banner']) {
      expect(getStyle(container.querySelector(`.superui-${name}__icon`) as Element, 'color')).toBe('inherit');
    }
  });
});
