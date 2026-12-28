import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Menu } from './Menu';
import type { MenuItem } from './Menu';

const items: MenuItem[] = [
  { label: 'Edit' },
  { label: 'Copy' },
  { label: 'Delete', disabled: true },
];

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Menu — rendering', () => {
  it('renders without crashing', () => {
    render(<Menu items={items} />);
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('renders a <ul> element', () => {
    render(<Menu items={items} />);
    expect(screen.getByRole('menu').tagName).toBe('UL');
  });

  it('renders all menu items', () => {
    render(<Menu items={items} />);
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
  });

  it('renders item labels', () => {
    render(<Menu items={items} />);
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Copy')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('applies the base class', () => {
    render(<Menu items={items} />);
    expect(screen.getByRole('menu')).toHaveClass('superui-menu');
  });

  it('applies a custom className', () => {
    render(<Menu items={items} className="my-menu" />);
    expect(screen.getByRole('menu')).toHaveClass('superui-menu', 'my-menu');
  });

  it('renders empty when no items', () => {
    render(<Menu />);
    expect(screen.getByRole('menu').children).toHaveLength(0);
  });
});

/* ─── Dividers ───────────────────────────────────────────────────────────────── */

describe('Menu — dividers', () => {
  it('renders a divider as a separator', () => {
    const itemsWithDivider: MenuItem[] = [
      { label: 'Edit' },
      { label: '', divider: true },
      { label: 'Delete' },
    ];
    render(<Menu items={itemsWithDivider} />);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('applies divider class', () => {
    const itemsWithDivider: MenuItem[] = [
      { label: '', divider: true },
    ];
    render(<Menu items={itemsWithDivider} />);
    expect(screen.getByRole('separator')).toHaveClass('superui-menu__divider');
  });
});

/* ─── Disabled items ─────────────────────────────────────────────────────────── */

describe('Menu — disabled items', () => {
  it('applies disabled class', () => {
    render(<Menu items={items} />);
    const deleteItem = screen.getByText('Delete').closest('.superui-menu__item');
    expect(deleteItem).toHaveClass('superui-menu__item--disabled');
  });

  it('sets aria-disabled on disabled items', () => {
    render(<Menu items={items} />);
    const deleteItem = screen.getByText('Delete').closest('[role="menuitem"]');
    expect(deleteItem).toHaveAttribute('aria-disabled', 'true');
  });

  it('sets tabIndex=-1 on disabled items', () => {
    render(<Menu items={items} />);
    const deleteItem = screen.getByText('Delete').closest('[role="menuitem"]');
    expect(deleteItem).toHaveAttribute('tabindex', '-1');
  });
});

/* ─── Interactivity ──────────────────────────────────────────────────────────── */

describe('Menu — interactivity', () => {
  it('calls onItemSelect when a non-disabled item is clicked', async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    render(<Menu items={items} onItemSelect={onItemSelect} />);

    await user.click(screen.getByText('Edit').closest('[role="menuitem"]')!);
    expect(onItemSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenCalledWith(items[0]);
  });

  it('does not call onItemSelect when a disabled item is clicked', async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    render(<Menu items={items} onItemSelect={onItemSelect} />);

    await user.click(screen.getByText('Delete').closest('[role="menuitem"]')!);
    expect(onItemSelect).not.toHaveBeenCalled();
  });

  it('fires onItemSelect on Enter key', async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    render(<Menu items={items} onItemSelect={onItemSelect} />);

    const editItem = screen.getByText('Edit').closest('[role="menuitem"]')!;
    editItem.focus();
    await user.keyboard('{Enter}');
    expect(onItemSelect).toHaveBeenCalledTimes(1);
  });

  it('fires onItemSelect on Space key', async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    render(<Menu items={items} onItemSelect={onItemSelect} />);

    const copyItem = screen.getByText('Copy').closest('[role="menuitem"]')!;
    copyItem.focus();
    await user.keyboard(' ');
    expect(onItemSelect).toHaveBeenCalledTimes(1);
  });
});

/* ─── Icons ──────────────────────────────────────────────────────────────────── */

describe('Menu — icons', () => {
  it('renders an icon when provided', () => {
    const itemsWithIcon: MenuItem[] = [
      { label: 'Edit', icon: <span data-testid="edit-icon">E</span> },
    ];
    render(<Menu items={itemsWithIcon} />);
    expect(screen.getByTestId('edit-icon')).toBeInTheDocument();
  });
});

/* ─── forwardRef ─────────────────────────────────────────────────────────────── */

describe('Menu — forwardRef', () => {
  it('forwards a ref to the ul element', () => {
    const ref = React.createRef<HTMLUListElement>();
    render(<Menu ref={ref} items={items} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('UL');
  });
});

/* ─── Arrow keys ─────────────────────────────────────────────────────────────── */

describe('Menu — arrow keys', () => {
  const actions: MenuItem[] = [
    { label: 'Archive', disabled: true },
    { label: 'Edit' },
    { label: '', divider: true },
    { label: 'Copy' },
    { label: 'Delete', disabled: true },
    { label: 'Share' },
  ];
  const item = (name: string) => screen.getByRole('menuitem', { name });

  it('is one tab stop, on the first enabled item', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Menu items={actions} />
        <button>After</button>
      </>
    );
    await user.tab();
    expect(item('Edit')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves with the up and down arrows, skips disabled items and dividers, and wraps', async () => {
    const user = userEvent.setup();
    render(<Menu items={actions} />);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(item('Copy')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Share')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Edit')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(item('Share')).toHaveFocus();
  });

  it('jumps with Home and End', async () => {
    const user = userEvent.setup();
    render(<Menu items={actions} />);
    await user.tab();
    await user.keyboard('{End}');
    expect(item('Share')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(item('Edit')).toHaveFocus();
  });

  it('returns to the last focused item with Tab, unless it became disabled', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Menu items={actions} />);
    await user.tab();
    await user.keyboard('{End}');
    expect(item('Share')).toHaveAttribute('tabindex', '0');
    rerender(<Menu items={[...actions.slice(0, 5), { label: 'Share', disabled: true }]} />);
    expect(item('Edit')).toHaveAttribute('tabindex', '0');
  });
});

/* ─── Changing items ─────────────────────────────────────────────────────────── */

describe('Menu — changing items', () => {
  const [edit, copy, share]: MenuItem[] = [
    { label: 'Edit' },
    { label: 'Copy' },
    { label: 'Share' },
  ];
  const item = (name: string) => screen.getByRole('menuitem', { name });

  const renderFocused = (name: string, items: MenuItem[]) => {
    const { rerender } = render(<Menu items={items} />);
    act(() => item(name).focus());
    return (next: MenuItem[]) => rerender(<Menu items={next} />);
  };

  it('keeps focus on the same item when one is added or removed before it', () => {
    const setItems = renderFocused('Copy', [edit, copy, share]);
    setItems([{ label: 'New' }, edit, copy, share]);
    expect(item('Copy')).toHaveFocus();
    expect(item('Copy')).toHaveAttribute('tabindex', '0');
    setItems([copy, share]);
    expect(item('Copy')).toHaveFocus();
  });

  it('keeps items with the same label apart', () => {
    const onError = vi.spyOn(console, 'error');
    const divider = { label: '', divider: true };
    render(<Menu items={[edit, divider, edit, divider]} />);
    expect(screen.getAllByRole('menuitem', { name: 'Edit' })).toHaveLength(2);
    expect(onError).not.toHaveBeenCalled();
    onError.mockRestore();
  });

  it('moves focus to the item in the same place when the focused one is removed', () => {
    const setItems = renderFocused('Copy', [edit, copy, share]);
    setItems([edit, share]);
    expect(item('Share')).toHaveFocus();
    setItems([edit]);
    expect(item('Edit')).toHaveFocus();
  });

  it('leaves focus alone when a removed item did not have it', () => {
    const setItems = renderFocused('Copy', [edit, copy, share]);
    act(() => item('Copy').blur());
    setItems([edit, share]);
    expect(document.body).toHaveFocus();
  });

  it('still moves with the arrow keys after the focused item becomes disabled', async () => {
    const user = userEvent.setup();
    const setItems = renderFocused('Copy', [edit, copy, share]);
    setItems([edit, { ...copy, disabled: true }, share]);
    expect(item('Copy')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Share')).toHaveFocus();
  });
});

/* ─── Kinds of items ─────────────────────────────────────────────────────────── */

const names = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

describe('Menu — kinds of items', () => {
  it('turns an item on or off, and chooses one of several', async () => {
    const onSelect = vi.fn();
    render(
      <Menu
        items={[
          { type: 'checkbox', label: 'Show photos', checked: true, onSelect },
          { type: 'checkbox', label: 'Show prices' },
          { type: 'group', label: 'Sort by', items: [{ type: 'radio', label: 'Day', checked: true }, { type: 'radio', label: 'Price' }] },
        ]}
      />
    );
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show photos' })).toBeChecked();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show prices' })).not.toBeChecked();
    const group = screen.getByRole('group', { name: 'Sort by' });
    expect(within(group).getByRole('menuitemradio', { name: 'Day' })).toBeChecked();
    expect(within(group).getByRole('menuitemradio', { name: 'Price' })).not.toBeChecked();
    await userEvent.click(screen.getByText('Show photos'));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('moves into and out of a group with the arrow keys', async () => {
    render(<Menu items={[{ label: 'Edit' }, { type: 'group', label: 'Sort by', items: [{ label: 'Day' }] }]} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Day' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
  });

  it('describes an item with its extra text, and keeps that out of its name', () => {
    render(<Menu items={[{ label: 'Copy', description: 'Next week', detail: 'C', badge: <b>3</b>, danger: true }]} />);
    const item = screen.getByRole('menuitem', { name: 'Copy' });
    expect(item).toHaveAccessibleDescription('Next week C 3');
    expect(item).toHaveClass('superui-menu__item--danger');
  });

  it('says that it is empty when it has words for that', () => {
    render(<Menu labels={{ empty: 'No classes' }} />);
    expect(screen.getByRole('menuitem', { name: 'No classes' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Menu
        aria-label="Project"
        items={[
          { type: 'checkbox', label: 'Photos', checked: true },
          { type: 'group', label: 'Sort by', items: [{ type: 'radio', label: 'Day' }] },
          { label: 'Share', items: [{ label: 'Copy link' }] },
          { label: 'Copy', description: 'Next week' },
        ]}
      />
    );
    await userEvent.click(screen.getByText('Share'));
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Typing ─────────────────────────────────────────────────────────────────── */

describe('Menu — typing', () => {
  const start = async () => {
    render(<Menu items={['Anna', 'Ben', 'Bea', 'New York', 'New Jersey', 'Boris'].map((label) => ({ label, disabled: label === 'Boris' }))} />);
    await userEvent.tab();
  };

  it('jumps to what people type, with spaces', async () => {
    await start();
    await userEvent.keyboard('new j');
    expect(screen.getByRole('menuitem', { name: 'New Jersey' })).toHaveFocus();
  });

  it('goes through items with the same letter, and skips disabled ones', async () => {
    await start();
    await userEvent.keyboard('b');
    expect(screen.getByRole('menuitem', { name: 'Ben' })).toHaveFocus();
    await userEvent.keyboard('b');
    expect(screen.getByRole('menuitem', { name: 'Bea' })).toHaveFocus();
    await userEvent.keyboard('b');
    expect(screen.getByRole('menuitem', { name: 'Ben' })).toHaveFocus();
  });

  it('leaves shortcuts with Control alone', async () => {
    await start();
    await userEvent.keyboard('{Control>}b{/Control}');
    expect(screen.getByRole('menuitem', { name: 'Anna' })).toHaveFocus();
  });
});

/* ─── Submenus ───────────────────────────────────────────────────────────────── */

describe('Menu — submenus', () => {
  const nested = [
    { label: 'Edit' },
    { label: 'Share', items: [{ label: 'Copy link' }, { label: 'More', items: [{ label: 'Print' }] }] },
  ];
  const start = async (onItemSelect?: (item: MenuItem) => void) => {
    render(<Menu items={nested} onItemSelect={onItemSelect} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
  };

  it('opens with the right arrow and closes with the left one', async () => {
    await start();
    const share = screen.getByRole('menuitem', { name: 'Share' });
    expect(share).toHaveAttribute('aria-haspopup', 'menu');
    expect(share).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}');
    expect(share).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: 'Share' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.queryByText('Copy link')).not.toBeInTheDocument();
    expect(share).toHaveFocus();
  });

  it('swaps the arrows in right-to-left pages', async () => {
    /* jsdom doesn't pass the direction on to elements inside. */
    const style = document.createElement('style');
    style.textContent = '* { direction: rtl; }';
    document.head.append(style);
    try {
      await start();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.queryByText('Copy link')).not.toBeInTheDocument();
      await userEvent.keyboard('{ArrowLeft}');
      expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    } finally {
      style.remove();
    }
  });

  it('closes one level with Escape', async () => {
    await start();
    await userEvent.keyboard('{Enter}{End}{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Print' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('menuitem', { name: 'More' })).toHaveFocus();
  });

  it('tells about an item deep down, closes, and goes back to the top menu', async () => {
    const onItemSelect = vi.fn();
    await start(onItemSelect);
    await userEvent.keyboard('{Enter}{End}{Enter}{Enter}');
    expect(onItemSelect).toHaveBeenCalledExactlyOnceWith({ label: 'Print' });
    expect(names()).toEqual(['Edit', 'Share']);
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
  });

  it('opens and closes when the mouse rests on an item, without taking focus', async () => {
    vi.useFakeTimers();
    try {
      render(<Menu items={nested} />);
      fireEvent.mouseEnter(screen.getByRole('menuitem', { name: 'Share' }));
      act(() => void vi.advanceTimersByTime(300));
      expect(screen.getByRole('menuitem', { name: 'Copy link' })).not.toHaveFocus();
      fireEvent.mouseEnter(screen.getByText('Edit'));
      act(() => void vi.advanceTimersByTime(300));
      expect(screen.queryByText('Copy link')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('takes the place of its menu on a phone, with a way back', async () => {
    /* jsdom has no layout, so the page is 0 wide. */
    document.documentElement.style.setProperty('--breakpoint-small', '480px');
    try {
      await start();
      await userEvent.keyboard('{Enter}');
      expect(screen.getAllByRole('menu', { hidden: true })[0]).toHaveClass('superui-menu--covered');
      const back = screen.getByRole('menuitem', { name: 'Back' });
      expect(back).toHaveFocus();
      await userEvent.click(back);
      expect(screen.queryByText('Copy link')).not.toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    } finally {
      document.documentElement.style.removeProperty('--breakpoint-small');
    }
  });

  it('closes when focus leaves the menu', async () => {
    render(<><Menu items={nested} /><button>After</button></>);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Share' }));
    act(() => screen.getByText('After').focus());
    expect(screen.queryByText('Copy link')).not.toBeInTheDocument();
    expect(screen.getByText('After')).toHaveFocus();
  });
});
