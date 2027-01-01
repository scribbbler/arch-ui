import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { MenuButton } from '../MenuButton';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { createStyleResolver } from '../test-utils/cascade';
import { Menu, type MenuItem, type MenuProps } from '.';

const pages: MenuItem[] = [
  { label: 'Calendar' },
  { label: 'Files', href: '#files' },
  { label: '', divider: true },
  { label: 'Goals' },
  { label: 'More', type: 'group', items: [{ label: 'Help' }] },
];
const names = () => screen.getAllByRole('menuitem').map((item) => item.textContent);
const item = (name: string) => screen.getByRole('menuitem', { name });
const handle = (name: string) => item(name).querySelector('.superui-menu__item-handle') as HTMLElement;

function Sorted({ onReorder, ...props }: MenuProps) {
  const [items, setItems] = useState(props.items ?? pages);
  return (
    <Menu
      aria-label="Pages"
      {...props}
      items={items}
      onReorder={(next) => {
        setItems(next);
        onReorder?.(next);
      }}
    />
  );
}
beforeEach(clearAnnouncer);

describe('Menu — a new order', () => {
  it('moves an item with Alt and an arrow, and keeps focus on it', async () => {
    const onReorder = vi.fn();
    const { container } = render(<Sorted onReorder={onReorder} />);
    expect(item('Calendar')).toHaveAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
    expect(item('Help')).not.toHaveAttribute('aria-keyshortcuts');
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowDown}{ArrowDown}{ArrowDown}{/Alt}');
    expect(names()).toEqual(['Files', 'Goals', 'Calendar', 'Help']);
    expect(item('Calendar')).toHaveFocus();
    expect(onReorder).toHaveBeenCalledTimes(2);
    expect(onReorder.mock.lastCall?.[0].map(({ label }: MenuItem) => label)).toEqual(['Files', 'Goals', '', 'Calendar', 'More']);
    await waitFor(() => expect(heard()).toContain('Calendar moved to 3 of 3'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('moves an item with two presses, without choosing one', async () => {
    const onItemSelect = vi.fn();
    render(<Sorted onItemSelect={onItemSelect} />);
    await userEvent.click(handle('Goals'));
    expect(item('Goals')).toHaveClass('superui-menu__item--held');
    await waitFor(() => expect(heard()).toContain('Goals picked up. Press the new place.'));
    await userEvent.click(item('Calendar'));
    expect(names()).toEqual(['Goals', 'Calendar', 'Files', 'Help']);
    expect(onItemSelect).not.toHaveBeenCalled();
    await userEvent.click(item('Calendar'));
    expect(onItemSelect).toHaveBeenCalledOnce();
  });

  it('moves an item by dragging, and Escape puts it back', () => {
    render(<Sorted />);
    screen.getAllByRole('menuitem').forEach((row, index) => {
      row.getBoundingClientRect = () => ({ top: index * 40, height: 40 }) as DOMRect;
    });
    const drag = (y: number) => {
      fireEvent.pointerDown(handle('Calendar'), { button: 0, isPrimary: true, pointerId: 1, clientY: 20 });
      fireEvent.pointerMove(window, { pointerId: 1, clientY: y });
    };
    drag(70);
    expect(item('Goals')).toHaveClass('superui-menu__item--drop-before');
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(names()[0]).toBe('Calendar');
    drag(110);
    expect(item('Goals')).toHaveClass('superui-menu__item--drop-after');
    fireEvent.pointerUp(window, { pointerId: 1 });
    fireEvent.click(handle('Calendar'));
    expect(names()).toEqual(['Files', 'Goals', 'Calendar', 'Help']);
    expect(item('Calendar')).not.toHaveClass('superui-menu__item--held');
  });

  it('puts an item down with Escape before the menu closes', async () => {
    render(<MenuButton items={pages} onReorder={vi.fn()}>Pages</MenuButton>);
    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(handle('Goals'));
    await userEvent.keyboard('{Escape}');
    expect(item('Goals')).not.toHaveClass('superui-menu__item--held');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('has no handles without onReorder, or in a search', async () => {
    const { container, unmount } = render(<Menu items={pages} />);
    expect(container.querySelector('.superui-menu__item-handle')).toBeNull();
    unmount();
    render(<Sorted searchable />);
    expect(handle('Goals')).not.toBeNull();
    await userEvent.type(screen.getByRole('searchbox'), 'l');
    expect(handle('Goals')).toBeNull();
  });
});

describe('Menu — rows', () => {
  it('can be compact, also in a submenu', async () => {
    const resolveStyle = createStyleResolver(['Menu/Menu.css']);
    render(<Menu density="compact" items={[{ label: 'Move to', items: [{ label: 'Drafts' }] }]} />);
    expect(resolveStyle(item('Move to'), 'padding-block')).toBe('var(--spacing-component-xsmall)');
    item('Move to').focus();
    await userEvent.keyboard('{Enter}');
    expect(item('Drafts').parentElement).toHaveClass('superui-menu--compact');
  });

  it('can show a switch in place of a tick', async () => {
    const onItemSelect = vi.fn();
    const { container } = render(
      <Menu items={[{ label: 'Reminders', type: 'checkbox', mark: 'switch', checked: true }]} onItemSelect={onItemSelect} />
    );
    const reminders = screen.getByRole('menuitemcheckbox', { name: 'Reminders' });
    expect(reminders).toBeChecked();
    expect(container.querySelector('.superui-menu__item-mark')).toBeNull();
    expect(container.querySelector('.superui-menu__item-switch--on')).not.toBeNull();
    await userEvent.click(reminders);
    expect(onItemSelect).toHaveBeenCalledOnce();
  });
});
