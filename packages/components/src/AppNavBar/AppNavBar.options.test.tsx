import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { AppNavBar, type AppNavBarProps, type NavItem } from './AppNavBar';

const ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Classes',
    items: [
      { label: 'Raku', href: '/raku', description: 'Hot and fast' },
      { label: 'Glazing', href: '/glazing', content: <><b>Glazing</b> for all</> },
    ],
  },
  { label: 'Teachers', href: '/teachers' },
];
const start = (props: Partial<AppNavBarProps> = {}) => render(<AppNavBar title="Kiln Street" items={ITEMS} {...props} />);
/* The stylesheet hides it on the wide screen of the test page. */
const menuButton = () => document.querySelector('.superui-app-nav-bar__side-menu-btn') as HTMLButtonElement;
const group = () => screen.getByRole('button', { name: 'Classes' });

describe('AppNavBar — second level', () => {
  it('shows the links of a group, and hides them again', async () => {
    const { container } = start();
    expect(group()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(group());
    expect(group()).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('list', { name: 'Classes' });
    expect(group()).toHaveAttribute('aria-controls', panel.id);
    expect(within(panel).getAllByRole('link')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Glazing for all' })).toHaveAttribute('href', '/glazing');
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(group());
    expect(screen.queryByRole('list', { name: 'Classes' })).not.toBeInTheDocument();
  });

  it('closes with Escape and gives focus back, without closing a dialog around it', async () => {
    const onKeyDown = vi.fn();
    render(<div onKeyDown={onKeyDown} role="presentation"><AppNavBar items={ITEMS} /></div>);
    await userEvent.click(group());
    await userEvent.tab();
    expect(screen.getByRole('link', { name: /Raku/ })).toHaveFocus();
    onKeyDown.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(group()).toHaveFocus();
    expect(group()).toHaveAttribute('aria-expanded', 'false');
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('closes when focus or a press goes elsewhere, and after a link', async () => {
    start();
    await userEvent.click(group());
    fireEvent.focusIn(screen.getByRole('link', { name: 'Teachers' }));
    expect(group()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(group());
    fireEvent.mouseDown(document.body);
    expect(group()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(group());
    fireEvent.click(screen.getByRole('link', { name: /Raku/ }));
    expect(group()).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the group of the current page', () => {
    start({ items: [{ label: 'Classes', items: [{ label: 'Raku', href: '/raku', active: true }] }] });
    expect(group()).toHaveAttribute('aria-current', 'true');
    expect(group()).toHaveClass('superui-app-nav-bar__item--active');
  });
});

describe('AppNavBar — links', () => {
  it('uses the link of a router, and a button for an action', async () => {
    const onClick = vi.fn();
    const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router {...props} />;
    start({ items: [{ label: 'Home', href: '/' }, { label: 'Search', onClick }], linkComponent: RouterLink });
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('AppNavBar — phone menu', () => {
  it('has no menu button unless asked, or without items', () => {
    const { rerender } = start();
    expect(menuButton()).toBeNull();
    rerender(<AppNavBar hasPhoneMenu />);
    expect(menuButton()).toBeNull();
  });

  it('shows all links with the groups as headings, and closes after one', async () => {
    const { baseElement } = start({ hasPhoneMenu: true });
    expect(menuButton()).toHaveAttribute('aria-label', 'Menu');
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuButton());
    const dialog = screen.getByRole('dialog', { name: 'Kiln Street' });
    expect(within(dialog).getByRole('navigation', { name: 'Menu' })).toBeInTheDocument();
    expect(within(within(dialog).getByRole('list', { name: 'Classes' })).getAllByRole('link')).toHaveLength(2);
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    fireEvent.click(within(dialog).getByRole('link', { name: 'Teachers' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('renders on the server', () => {
    expect(renderToString(<AppNavBar items={ITEMS} hasPhoneMenu person={{ name: 'Ada Clay', items: [] }} />)).toContain('Ada Clay');
  });
});

describe('AppNavBar — person and words', () => {
  it('opens the menu of the person', async () => {
    const onItemSelect = vi.fn();
    const { container } = start({ person: { name: 'Ada Clay', items: [{ label: 'Sign out' }], onItemSelect } });
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(screen.getByRole('button', { name: 'Ada Clay, your account' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onItemSelect).toHaveBeenCalledWith(expect.objectContaining({ label: 'Sign out' }));
  });

  it('can be translated', async () => {
    start({
      title: undefined,
      hasPhoneMenu: true,
      person: { name: 'Ada', items: [] },
      labels: { navigation: 'Hauptmenü', menu: 'Menü', close: 'Zu', person: (name) => `Konto von ${name}` },
    });
    expect(screen.getByRole('navigation', { name: 'Hauptmenü' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Konto von Ada' })).toBeInTheDocument();
    expect(menuButton()).toHaveAttribute('aria-label', 'Menü');
    fireEvent.click(menuButton());
    expect(within(screen.getByRole('dialog', { name: 'Menü' })).getByRole('button', { name: 'Zu' })).toBeInTheDocument();
  });
});
