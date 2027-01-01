import React, { StrictMode, forwardRef } from 'react';
import { createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { MenuButton } from '../MenuButton';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { Menu, type MenuItem } from '.';

const account: MenuItem[] = [
  { label: 'Mia Okafor', description: 'mia@example.com', picture: <img src="mia.png" alt="Mia" />, href: '#profile' },
  { label: 'Help', href: '#help', target: '_blank' },
  { label: 'Invoices', href: '#invoices', disabled: true },
  { label: 'Sign out' },
];
const projects: MenuItem[] = [
  { type: 'group', label: 'Product', items: [{ label: 'Brand meeting' }, { label: 'Page layout', description: 'With Zoë' }] },
  { label: '', divider: true },
  { label: 'Share', items: [{ label: 'Copy link' }, { label: 'Print' }] },
  { label: 'Budget day' },
];
const item = (name: string) => screen.getByRole('menuitem', { name });
const names = () => screen.getAllByRole('menuitem').map((node) => node.textContent);
/* jsdom can't go to another page. */
const stay = (event: Event) => event.preventDefault();
beforeEach(() => {
  clearAnnouncer();
  document.addEventListener('click', stay);
  return () => document.removeEventListener('click', stay);
});

describe('Menu — links', () => {
  it('renders a real link that is a menu item', async () => {
    const { container } = render(<Menu aria-label="Account" items={account} />);
    expect(item('Mia Okafor').tagName).toBe('A');
    expect(item('Mia Okafor')).toHaveAttribute('href', '#profile');
    expect(item('Mia Okafor')).toHaveAccessibleDescription('mia@example.com');
    expect(item('Help')).toHaveAttribute('target', '_blank');
    expect(item('Help')).toHaveAccessibleDescription('Opens in a new tab');
    expect(item('Sign out').tagName).toBe('LI');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('gives a disabled link no address', () => {
    const onItemSelect = vi.fn();
    render(<Menu aria-label="Account" items={account} onItemSelect={onItemSelect} />);
    expect(item('Invoices')).not.toHaveAttribute('href');
    expect(item('Invoices')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(item('Invoices'));
    expect(onItemSelect).not.toHaveBeenCalled();
  });

  it('follows it with a click, Enter and Space, and never stops the browser', async () => {
    const onItemSelect = vi.fn();
    render(<Menu aria-label="Account" items={account} onItemSelect={onItemSelect} />);
    const click = createEvent.click(item('Mia Okafor'));
    document.removeEventListener('click', stay);
    fireEvent(item('Mia Okafor'), click);
    expect(click.defaultPrevented).toBe(false);
    item('Mia Okafor').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onItemSelect.mock.calls).toEqual([[account[0]], [account[0]], [account[0]]]);
  });

  it.each([{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }])(
    'leaves a click with %o to the browser, and stays open',
    async (keys) => {
      const onItemSelect = vi.fn();
      render(<MenuButton items={account} onItemSelect={onItemSelect}>Account</MenuButton>);
      await userEvent.click(screen.getByRole('button'));
      fireEvent.click(item('Mia Okafor'), keys);
      expect(onItemSelect).not.toHaveBeenCalled();
      expect(screen.getByRole('menu')).toBeInTheDocument();
      fireEvent.click(item('Mia Okafor'));
      expect(onItemSelect).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).toBeNull();
    }
  );

  it('uses the link of a router, also in a submenu', async () => {
    const RouterLink = forwardRef<HTMLAnchorElement, React.ComponentProps<'a'>>(function RouterLink(props, ref) {
      return <a ref={ref} data-router="" {...props}>{props.children}</a>;
    });
    render(<Menu aria-label="Go" linkComponent={RouterLink} items={[account[0], { label: 'More', items: [{ label: 'Map', href: '#map' }] }]} />);
    expect(item('Mia Okafor')).toHaveAttribute('data-router');
    await userEvent.click(item('More'));
    expect(item('Map')).toHaveAttribute('data-router');
  });

  it('hides the picture, which says the same as the label', () => {
    const { container } = render(<Menu aria-label="Account" items={account} />);
    expect(container.querySelector('img')?.closest('[aria-hidden="true"]')).toBeInTheDocument();
    expect(item('Mia Okafor')).toHaveClass('superui-menu__item--person');
  });
});

describe('Menu — search', () => {
  const setup = (props: Partial<React.ComponentProps<typeof MenuButton>> = {}) => {
    const onItemSelect = vi.fn();
    render(<StrictMode><MenuButton items={projects} searchable onItemSelect={onItemSelect} {...props}>Projects</MenuButton></StrictMode>);
    return onItemSelect;
  };
  const search = () => screen.getByRole('searchbox', { name: 'Search' });
  const open = () => userEvent.click(screen.getByRole('button', { name: 'Projects' }));

  it('opens a dialog with the field in focus, and the menu beside it', async () => {
    setup();
    expect(screen.getByRole('button')).toHaveAttribute('aria-haspopup', 'dialog');
    await open();
    const box = screen.getByRole('dialog', { name: 'Projects' });
    expect(screen.getByRole('button', { name: 'Projects' })).toHaveAttribute('aria-controls', box.id);
    expect(search()).toHaveFocus();
    const menu = screen.getByRole('menu', { name: 'Projects' });
    expect(menu).not.toContainElement(search());
    expect(await axe(box)).toHaveNoViolations();
  });

  it('finds items in groups, submenus and second lines, without accents', async () => {
    setup();
    await open();
    await userEvent.keyboard('zoe');
    expect(names()).toEqual(['Page layoutWith Zoë']);
    expect(screen.getByRole('group', { name: 'Product' })).toBeInTheDocument();
    await userEvent.clear(search());
    await userEvent.keyboard('copy');
    expect(names()).toEqual(['Share']);
    expect(screen.queryByRole('separator')).toBeNull();
    await userEvent.click(item('Share'));
    expect(screen.queryByRole('menuitem', { name: 'Print' })).toBeNull();
    await userEvent.clear(search());
    await userEvent.keyboard('PRODUCT');
    expect(names()).toHaveLength(2);
  });

  it('goes between the field and the items, and gives back the item itself', async () => {
    const onItemSelect = setup();
    await open();
    await userEvent.keyboard('{ArrowDown}');
    expect(item('Brand meeting')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(search()).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(item('Budget day')).toHaveFocus();
    await userEvent.keyboard('ra');
    expect(search()).toHaveValue('ra');
    await userEvent.keyboard('{Enter}');
    expect(item('Brand meeting')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onItemSelect.mock.calls[0][0]).toBe(projects[0].items?.[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('empties the search with Escape first, then closes', async () => {
    setup();
    await open();
    await userEvent.keyboard('brand{Escape}');
    expect(search()).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('says how many it found, or that there is nothing', async () => {
    setup({ labels: { noResults: 'No project with that name' } });
    await open();
    await userEvent.keyboard('g');
    await waitFor(() => expect(heard()).toContain('3 results'), { timeout: 2000 });
    await userEvent.keyboard('q');
    expect(names()).toEqual(['No project with that name']);
    await waitFor(() => expect(heard()).toContain('No project with that name'), { timeout: 2000 });
  });

  it('works without a button, and on a server', async () => {
    const { container } = render(<Menu searchable aria-label="Projects" items={projects} className="mine" />);
    expect(container.firstChild).toHaveClass('mine');
    expect(screen.getByRole('group', { name: 'Projects' })).toBe(container.firstChild);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<Menu searchable aria-label="Projects" items={projects} />)).toContain('role="searchbox"');
  });
});
