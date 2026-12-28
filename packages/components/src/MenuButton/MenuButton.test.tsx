import React, { StrictMode, createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Dialog } from '../Dialog';
import type { MenuItem } from '../Menu';
import { MenuButton, type MenuButtonProps } from './MenuButton';

const items: MenuItem[] = [
  { label: 'Edit' },
  { label: 'Move', disabled: true },
  { label: 'Share', items: [{ label: 'Copy link' }] },
  { type: 'checkbox', label: 'Show photos' },
  { label: 'Cancel class', danger: true },
];
const setup = (props: Partial<MenuButtonProps> = {}) =>
  render(
    <StrictMode>
      <MenuButton items={items} {...props}>Actions</MenuButton>
      <button>After</button>
    </StrictMode>
  );
const button = () => screen.getByRole('button', { name: 'Actions' });
const menu = () => screen.queryByRole('menu', { name: 'Actions' });

describe('MenuButton — opening', () => {
  it.each([['{Enter}', 'Edit'], [' ', 'Edit'], ['{ArrowDown}', 'Edit'], ['{ArrowUp}', 'Cancel class']])(
    'opens with %s on %s',
    async (key, item) => {
      setup();
      expect(button()).toHaveAttribute('aria-haspopup', 'menu');
      expect(button()).toHaveAttribute('aria-expanded', 'false');
      button().focus();
      await userEvent.keyboard(key);
      expect(menu()).toBeInTheDocument();
      expect(button()).toHaveAttribute('aria-controls', menu()?.id);
      expect(button()).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menuitem', { name: item })).toHaveFocus();
    }
  );

  it('opens and closes with a click', async () => {
    setup();
    await userEvent.click(button());
    expect(menu()).toBeInTheDocument();
    await userEvent.click(button());
    expect(menu()).not.toBeInTheDocument();
  });

  it.each([{ disabled: true }, { isLoading: true }])('stays closed when %o', async (props) => {
    render(<MenuButton items={items} defaultIsOpen {...props}>Actions</MenuButton>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'ArrowDown' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('lets the app stop it with preventDefault', async () => {
    setup({ onClick: (event) => event.preventDefault() });
    await userEvent.click(button());
    expect(menu()).not.toBeInTheDocument();
  });

  it('says when there is nothing in it', async () => {
    setup({ items: [], labels: { empty: 'No actions yet' } });
    await userEvent.click(button());
    expect(screen.getByRole('menuitem', { name: 'No actions yet' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(button()).toHaveFocus();
  });
});

describe('MenuButton — closing', () => {
  it('goes back to the button with Escape, also from a submenu', async () => {
    setup();
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('menuitem', { name: 'Share' }));
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('moves on with Tab', async () => {
    setup();
    await userEvent.click(button());
    /* The browser moves focus after this, from the button. */
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Edit' }), { key: 'Tab' });
    expect(menu()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('closes on a press outside, or when focus goes elsewhere', async () => {
    setup();
    await userEvent.click(button());
    await userEvent.click(document.body);
    expect(menu()).not.toBeInTheDocument();
    await userEvent.click(button());
    fireEvent.focusIn(screen.getByText('After'));
    expect(menu()).not.toBeInTheDocument();
  });

  it('closes first, then tells which item it was', async () => {
    const calls: string[] = [];
    setup({ onOpenChange: (isOpen) => calls.push(`open ${isOpen}`), onItemSelect: ({ label }) => calls.push(label) });
    await userEvent.click(button());
    await userEvent.keyboard('{Enter}');
    expect(calls).toEqual(['open true', 'open false', 'Edit']);
    expect(button()).toHaveFocus();
  });

  it('stays open for a checkbox, and for an item that asks for it', async () => {
    setup({ items: [...items, { label: 'Load more', keepOpen: true }] });
    await userEvent.click(button());
    await userEvent.click(screen.getByRole('menuitemcheckbox'));
    await userEvent.click(screen.getByText('Load more'));
    expect(menu()).toBeInTheDocument();
  });

  it('leaves a dialog around it open', async () => {
    const onClose = vi.fn();
    render(<Dialog isOpen onClose={onClose} title="Order"><MenuButton items={items}>Actions</MenuButton></Dialog>);
    await userEvent.click(button());
    await userEvent.keyboard('{Escape}');
    expect(menu()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('MenuButton — the rest', () => {
  it('can be kept by the app', async () => {
    const onOpenChange = vi.fn();
    setup({ isOpen: false, onOpenChange });
    await userEvent.click(button());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(menu()).not.toBeInTheDocument();
  });

  it('works with an app that keeps it', async () => {
    const App = () => {
      const [isOpen, setIsOpen] = useState(false);
      return <MenuButton items={items} isOpen={isOpen} onOpenChange={setIsOpen}>Actions</MenuButton>;
    };
    render(<App />);
    await userEvent.click(button());
    await userEvent.keyboard('{Escape}');
    expect(menu()).not.toBeInTheDocument();
  });

  it('forwards the ref, class and other props to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<MenuButton ref={ref} id="more" className="mine" aria-label="More" showArrow={false} items={items} />);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'More' }));
    expect(ref.current).toHaveClass('mine');
    expect(ref.current).toHaveAttribute('id', 'more');
    expect(ref.current?.querySelector('svg')).toBeNull();
  });

  it('renders on a server', () => {
    expect(renderToString(<MenuButton items={items}>Actions</MenuButton>)).toContain('aria-haspopup="menu"');
  });

  it('has no accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(button());
    expect(await axe(container)).toHaveNoViolations();
  });
});
