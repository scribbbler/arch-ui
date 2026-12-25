import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { BottomNavigation, type BottomNavigationProps, type BottomNavItem } from './BottomNavigation';

const ITEMS: BottomNavItem[] = [
  { key: 'home', label: 'Home', icon: <svg />, activeIcon: <svg data-testid="filled" /> },
  { key: 'mail', label: 'Messages', icon: <svg />, badge: 3 },
  { key: 'map', label: 'Map', icon: <svg />, href: '/map', badge: true },
  { key: 'you', label: 'You', icon: <svg /> },
  { key: 'settings', label: 'Settings', icon: <svg />, badge: 'New' },
];
const start = (props: Partial<BottomNavigationProps> = {}) => {
  const onChange = vi.fn();
  const view = render(<BottomNavigation items={ITEMS} activeKey="home" onChange={onChange} {...props} />);
  return { onChange, ...view };
};
const button = (name: string) => screen.getByRole('button', { name });

describe('BottomNavigation — items', () => {
  it('reads badges and dots with the label', async () => {
    const { container } = start();
    expect(button('Messages, 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Map, something new' })).toHaveAttribute('href', '/map');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the other icon for the current place only', () => {
    const { rerender } = start();
    expect(screen.getByTestId('filled')).toBeInTheDocument();
    rerender(<BottomNavigation items={ITEMS} activeKey="mail" />);
    expect(screen.queryByTestId('filled')).not.toBeInTheDocument();
  });

  it('uses the link of a router', () => {
    const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router {...props} />;
    start({ linkComponent: RouterLink });
    expect(screen.getByRole('link')).toHaveAttribute('data-router');
  });

  it('shows all items without maxItems, or when they fit', () => {
    const { rerender } = start();
    expect(screen.queryByRole('button', { name: /More/ })).not.toBeInTheDocument();
    rerender(<BottomNavigation items={ITEMS} maxItems={5} />);
    expect(screen.queryByRole('button', { name: /More/ })).not.toBeInTheDocument();
  });
});

describe('BottomNavigation — more places than fit', () => {
  it('opens a sheet with the rest, and goes there', async () => {
    const { onChange, baseElement } = start({ maxItems: 4 });
    expect(within(screen.getByRole('navigation')).getAllByRole('button')).toHaveLength(3);
    const more = button('More, something new');
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    const sheet = screen.getByRole('dialog', { name: 'More' });
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(2);
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    await userEvent.click(button('Settings, New'));
    expect(onChange).toHaveBeenCalledWith('settings');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(more).toHaveFocus());
  });

  it('marks More when the current place is in it', async () => {
    start({ maxItems: 4, activeKey: 'you' });
    const more = button('More, something new');
    expect(more).toHaveClass('superui-bottom-navigation__item--active');
    await userEvent.click(more);
    expect(button('You')).toHaveAttribute('aria-current', 'page');
  });

  it('can be translated', async () => {
    start({ maxItems: 4, labels: { navigation: 'Unten', more: 'Mehr', isNew: 'neu', close: 'Zu' } });
    expect(screen.getByRole('navigation', { name: 'Unten' })).toBeInTheDocument();
    await userEvent.click(button('Mehr, neu'));
    expect(button('Zu')).toBeInTheDocument();
  });
});
