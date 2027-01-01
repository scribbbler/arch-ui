import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Alert } from '../Alert';
import { SystemBanner } from '../SystemBanner';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Banner } from './Banner';

/* The looks and actions that Banner, Alert and SystemBanner share. */

const button = (name: string) => screen.getByRole('button', { name });
const nothing = () => undefined;

describe('Two actions', () => {
  it.each([
    ['Banner', (a: () => void, b: () => void) => <Banner actionText="Dates" onAction={a} secondaryActionText="Hide" onSecondaryAction={b}>Closed</Banner>],
    ['Alert', (a: () => void, b: () => void) => <Alert title="Closed" actionText="Dates" onAction={a} secondaryActionText="Hide" onSecondaryAction={b} />],
    ['SystemBanner', (a: () => void, b: () => void) => <SystemBanner actionLabel="Dates" onAction={a} secondaryActionLabel="Hide" onSecondaryAction={b}>Closed</SystemBanner>],
  ])('each does its own work in %s', async (_, view) => {
    const first = vi.fn();
    const second = vi.fn();
    const { container } = render(view(first, second));
    await userEvent.click(button('Dates'));
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 0]);
    await userEvent.click(button('Hide'));
    expect(second).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leaves out an action without words or without work', () => {
    render(<><Banner actionText="Dates">Closed</Banner><Alert title="Closed" onAction={nothing} /></>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('Where the actions go', () => {
  it('beside the text of a Banner, or under it', () => {
    const view = (place?: 'below') => <Banner actionText="Dates" onAction={nothing} actionPlacement={place}>Closed</Banner>;
    const { rerender } = render(view());
    expect(button('Dates').closest('.superui-banner__message')).toBeNull();
    rerender(view('below'));
    expect(button('Dates').closest('.superui-banner__message')).not.toBeNull();
  });

  it('under the text of an Alert, or beside it', () => {
    const view = (place?: 'beside') => <Alert title="Closed" actionText="Dates" onAction={nothing} actionPlacement={place} />;
    const { rerender } = render(view());
    expect(button('Dates').closest('.superui-alert__body')).not.toBeNull();
    rerender(view('beside'));
    expect(button('Dates').closest('.superui-alert__body')).toBeNull();
  });
});

describe('Banner picture and title', () => {
  it('shows the picture instead of the icon, and keeps its name', () => {
    const { container } = render(<Banner title="Team lunch" picture={<img src="table.jpg" alt="A set table" />}>Friday</Banner>);
    expect(screen.getByRole('img', { name: 'A set table' })).toBeInTheDocument();
    expect(container.querySelector('.superui-banner__icon')).toBeNull();
    expect(screen.getByText('Team lunch').tagName).toBe('STRONG');
  });

  it('translates the close button', () => {
    render(<><Banner onClose={nothing} labels={{ dismiss: 'Weg' }}>A</Banner><SystemBanner onClose={nothing} labels={{ dismiss: 'Zu' }}>B</SystemBanner></>);
    expect(button('Weg')).toBeInTheDocument();
    expect(button('Zu')).toBeInTheDocument();
  });
});

describe('SystemBanner', () => {
  it('has no icon by default, one for its variant with true, or your own', () => {
    const { container, rerender } = render(<SystemBanner>Slow</SystemBanner>);
    expect(container.querySelector('svg')).toBeNull();
    rerender(<SystemBanner icon>Slow</SystemBanner>);
    expect(container.querySelector('.superui-system-banner__status-icon')).not.toBeNull();
    rerender(<SystemBanner icon={<i data-testid="own" />}>Slow</SystemBanner>);
    expect(screen.getByTestId('own')).toBeInTheDocument();
  });

  it('is calm when it brings good news', () => {
    render(<SystemBanner variant="success">Back to normal</SystemBanner>);
    expect(screen.getByRole('status')).toHaveClass('superui-system-banner--success');
  });

  it('can be a link, named by its words, with its other buttons on their own', async () => {
    const onClose = vi.fn();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    const { container } = render(<SystemBanner href="/status" onClick={onClick} onClose={onClose}>See what is slow</SystemBanner>);
    const link = screen.getByRole('link', { name: 'See what is slow' });
    expect(link).toHaveAttribute('href', '/status');
    await userEvent.click(button('Dismiss system banner'));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('can be a button', async () => {
    const onClick = vi.fn();
    render(<SystemBanner onClick={onClick}>Show details</SystemBanner>);
    button('Show details').focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe.each(['light', 'dark'] as const)('The strong look in the %s theme', (theme) => {
  const cases = [
    ...(['info', 'success', 'warning', 'danger'] as const).flatMap((variant) => [
      { name: `Banner ${variant}`, css: 'Banner/Banner.css', view: <Banner variant={variant} emphasis="strong" actionText="Go" onAction={nothing}>A</Banner> },
      { name: `Alert ${variant}`, css: 'Alert/Alert.css', view: <Alert variant={variant} emphasis="strong" title="A" actionText="Go" onAction={nothing} /> },
    ]),
    ...(['info', 'success', 'warning', 'error'] as const).map((variant) => ({
      name: `SystemBanner ${variant}`, css: 'SystemBanner/SystemBanner.css', view: <SystemBanner icon variant={variant} emphasis="strong" actionLabel="Go" onAction={nothing}>A</SystemBanner>,
    })),
  ];

  it.each(cases)('$name is easy to read', ({ css, view }) => {
    const { container } = render(view);
    const resolve = createStyleResolver(['Button/Button.css', css], { queries: { '(hover: hover)': true } });
    const root = container.firstElementChild as Element;
    const fill = resolve(root, 'background-color');
    const color = resolve(root, 'color');
    expect(fill).toContain('-strong)');
    const layer = resolve(button('Go'), 'background', ['hover']);
    expect(contrast(color, [fill], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color, [fill, layer], theme)).toBeGreaterThanOrEqual(4.5);
    expect(resolve(root.querySelector('[class$="__icon"]') as Element, 'color')).toBe('inherit');
  });
});
