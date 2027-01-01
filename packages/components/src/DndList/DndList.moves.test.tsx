import { useState } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { DndList, type DndItem, type DndListProps } from './DndList';

const steps: DndItem[] = ['Wedge', 'Center', 'Open', 'Pull'].map((label) => ({ id: label, label }));

function Steps({ start = steps, onChange, ...rest }: Partial<DndListProps> & { start?: DndItem[] }) {
  const [items, setItems] = useState(start);
  return <DndList aria-label="Steps" {...rest} items={items} onChange={(next) => { setItems(next); onChange?.(next); }} />;
}
const order = () => screen.getAllByRole('listitem').map((li) => li.querySelector('.superui-dnd-list__label')?.textContent).join();
const button = (name: string) => screen.getByRole('button', { name });
const said = (text: string) => waitFor(() => expect(document.body).toHaveTextContent(text));

/* jsdom has no layout and no PointerEvent. Every row is 50 pixels high. */
function pointer(type: string, target: Element | Window, y: number, options: Record<string, unknown> = {}) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: y, button: 0 });
  Object.assign(event, {});
  for (const [key, value] of Object.entries({ pointerId: 1, isPrimary: true, pointerType: 'mouse', ...options })) {
    Object.defineProperty(event, key, { value });
  }
  act(() => { target.dispatchEvent(event); });
}

beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const index = this.tagName === 'LI' ? Array.from(this.parentElement?.children ?? []).indexOf(this) : 0;
    return new DOMRect(0, index * 50, 300, this.tagName === 'UL' ? this.children.length * 50 : 50);
  });
});
afterEach(() => { vi.restoreAllMocks(); });

describe('DndList — dragging', () => {
  it.each(['mouse', 'touch', 'pen'])('moves a row by its handle with a %s', async (pointerType) => {
    render(<Steps />);
    pointer('pointerdown', button('Reorder Wedge'), 25, { pointerType });
    pointer('pointermove', window, 130, { pointerType });
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('superui-dnd-list__item--dragging');
    expect(screen.getAllByRole('listitem')[1].style.getPropertyValue('--superui-dnd-list-shift')).toBe('-50px');
    pointer('pointerup', window, 130, { pointerType });
    expect(order()).toBe('Center,Open,Wedge,Pull');
    await said('Wedge moved to 3 of 4');
  });

  describe.each([
    ['equal', [50, 50, 50, 50]],
    ['a tall first row', [120, 40, 40, 40]],
    ['a tall last row', [40, 40, 40, 120]],
    ['mixed', [40, 90, 60, 110]],
    ['only two', [50, 50]],
    ['only two, one tall', [120, 40]],
  ])('with rows of these heights: %s', (_, heights) => {
    const names = steps.slice(0, heights.length).map(({ id }) => id);
    const last = names.length - 1;
    const topOf = (index: number) => heights.slice(0, index).reduce((sum, height) => sum + height, 0);
    /** What the list looks like when one row goes to another place. */
    const moved = (from: number, to: number) => {
      const rest = names.filter((name) => name !== names[from]);
      return [...rest.slice(0, to), names[from], ...rest.slice(to)].join();
    };
    /** Drags by this many pixels, and gives the places that the row was over on the way. */
    const drag = (from: number, distance: number, after: number[] = []) => {
      vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
        const index = Array.from(this.parentElement?.children ?? []).indexOf(this);
        return this.tagName === 'LI' ? new DOMRect(0, topOf(index), 300, heights[index]) : new DOMRect(0, 0, 300, topOf(heights.length));
      });
      render(<Steps start={steps.slice(0, heights.length)} />);
      const rows = screen.getAllByRole('listitem');
      const start = topOf(from) + 20;
      const places: number[] = [];
      pointer('pointerdown', button(`Reorder ${names[from]}`), start);
      const step = Math.sign(distance);
      const path = Array.from({ length: Math.floor(Math.abs(distance)) - 4 }, (__, i) => (i + 5) * step);
      for (const y of path.concat(after)) {
        pointer('pointermove', window, start + y);
        const away = rows.filter((row, i) => i !== from && parseFloat(row.style.getPropertyValue('--superui-dnd-list-shift') || '0') !== 0);
        places.push(from + step * away.length);
      }
      pointer('pointerup', window, start + (after.at(-1) ?? distance));
      return places;
    };
    const inOrder = (places: number[], step: number) => places.every((place, i) => !i || (place - places[i - 1]) * step >= 0);

    it('goes down to the last place, and up to the first, without going back on the way', () => {
      const down = drag(0, 500);
      expect(order()).toBe(moved(0, last));
      expect(inOrder(down, 1)).toBe(true);
      cleanup();
      const up = drag(last, -500);
      expect(order()).toBe(moved(last, 0));
      expect(inOrder(up, -1)).toBe(true);
    });

    it('goes one place each way, when it covers half of the next row', () => {
      drag(0, heights[1] / 2 + 1);
      expect(order()).toBe(moved(0, 1));
      cleanup();
      drag(last, -heights[last - 1] / 2 - 1);
      expect(order()).toBe(moved(last, last - 1));
      cleanup();
      drag(0, heights[1] / 2 - 1);
      expect(order()).toBe(names.join());
    });

    it('does not flicker at the halfway point', () => {
      const half = heights[1] / 2;
      /* Held still there, coming from above and then from below. The rows that moved don't count. */
      const places = drag(0, half - 1, [half, half, half, half + 1, half + 1, half, half, half]);
      expect(places.slice(-8)).toEqual([0, 0, 0, 1, 1, 0, 0, 0]);
      expect(order()).toBe(names.join());
    });
  });

  describe('when the app changes the rows in the middle of a drag', () => {
    const extra = { id: 'New', label: 'New' };
    const [wedge, center, open, pull] = steps;
    const setup = () => {
      vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
        return Array.from(this.parentElement?.children ?? []).indexOf(this) * 50;
      });
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50);
      const onChange = vi.fn();
      const view = render(<DndList items={steps} onChange={onChange} />);
      pointer('pointerdown', button('Reorder Center'), 75);
      pointer('pointermove', window, 90);
      return { onChange, change: (items: DndItem[]) => view.rerender(<DndList items={items} onChange={onChange} />) };
    };
    const ids = (onChange: ReturnType<typeof vi.fn>) => onChange.mock.calls.map(([items]) => items.map((item: DndItem) => item.id).join());

    it.each([
      ['a row is added above', [extra, ...steps], 'New,Wedge,Open,Center,Pull', 180],
      ['a row above goes away', [center, open, pull], 'Open,Center,Pull', 80],
    ])('keeps the same row when %s', (_, items, result, y) => {
      const { onChange, change } = setup();
      change(items);
      const row = button('Reorder Center').closest('li') as HTMLElement;
      expect(row).toHaveClass('superui-dnd-list__item--dragging');
      expect(document.querySelectorAll('.superui-dnd-list__item--dragging')).toHaveLength(1);
      /* It stays under the pointer: its middle is 15 pixels lower than where the pointer took it. */
      expect(items.indexOf(center) * 50 + parseFloat(row.style.getPropertyValue('--superui-dnd-list-shift'))).toBe(65);
      pointer('pointermove', window, y);
      pointer('pointerup', window, y);
      expect(ids(onChange)).toEqual([result]);
    });

    it.each([['the row', [wedge, open, pull]], ['every row', []]])('lets go when %s goes away', (_, items) => {
      const { onChange, change } = setup();
      change(items);
      expect(document.querySelector('.superui-dnd-list--sorting, .superui-dnd-list__item--dragging')).toBeNull();
      expect(() => { pointer('pointermove', window, 180); pointer('pointerup', window, 180); }).not.toThrow();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not bring back a removed row when Escape cancels a move by key', async () => {
      /* The click after an earlier drop is ignored for a moment. */
      await new Promise((resolve) => setTimeout(resolve));
      const onChange = vi.fn();
      const { rerender } = render(<DndList items={steps} onChange={onChange} />);
      fireEvent.click(button('Reorder Center'), { detail: 0 });
      rerender(<DndList items={[wedge, open, center]} onChange={onChange} />);
      fireEvent.keyDown(button('Reorder Center'), { key: 'Escape' });
      expect(ids(onChange)).toEqual(['Wedge,Center,Open']);
    });
  });

  it('starts anywhere on the row with a mouse, but not with a finger, which scrolls', () => {
    render(<Steps />);
    pointer('pointerdown', screen.getByText('Pull'), 175, { pointerType: 'touch' });
    pointer('pointermove', window, 10, { pointerType: 'touch' });
    pointer('pointerup', window, 10, { pointerType: 'touch' });
    expect(order()).toBe('Wedge,Center,Open,Pull');
    pointer('pointerdown', screen.getByText('Pull'), 175);
    pointer('pointermove', window, 10);
    pointer('pointerup', window, 10);
    expect(order()).toBe('Pull,Wedge,Center,Open');
  });

  it('puts the row back with Escape, and when the system takes over', () => {
    const onChange = vi.fn();
    render(<Steps onChange={onChange} />);
    for (const cancel of [() => fireEvent.keyDown(window, { key: 'Escape' }), () => pointer('pointercancel', window, 130)]) {
      pointer('pointerdown', button('Reorder Wedge'), 25);
      pointer('pointermove', window, 130);
      cancel();
      pointer('pointerup', window, 130);
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(document.querySelector('.superui-dnd-list--sorting')).toBeNull();
  });

  it('ignores a small move, the right button, a second finger and other controls', () => {
    const onChange = vi.fn();
    render(<Steps onChange={onChange} removable />);
    pointer('pointerdown', button('Reorder Wedge'), 25);
    pointer('pointermove', window, 27);
    expect(document.querySelector('.superui-dnd-list--sorting')).toBeNull();
    pointer('pointermove', window, 180, { pointerId: 2 });
    pointer('pointerup', window, 27);
    pointer('pointerdown', button('Remove Wedge'), 25);
    pointer('pointermove', window, 180);
    pointer('pointerup', window, 180);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('cleans up when it goes away during a drag', () => {
    const { unmount } = render(<Steps />);
    pointer('pointerdown', button('Reorder Wedge'), 25);
    pointer('pointermove', window, 130);
    unmount();
    expect(() => pointer('pointermove', window, 180)).not.toThrow();
  });
});

describe('DndList — keyboard', () => {
  it('moves with the arrows, keeps focus and says every move', async () => {
    render(<Steps />);
    button('Reorder Wedge').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(order()).toBe('Center,Open,Wedge,Pull');
    expect(button('Reorder Wedge')).toHaveFocus();
    await said('Wedge moved to 2 of 4');
    await said('Wedge moved to 3 of 4');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(order()).toBe('Center,Open,Pull,Wedge');
  });

  it('picks up with Space, and drops with Space', async () => {
    render(<Steps />);
    button('Reorder Pull').focus();
    await userEvent.keyboard(' ');
    await said('Pull picked up. It is 4 of 4.');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.querySelectorAll('.superui-dnd-list__item--picked')).toHaveLength(1);
    await userEvent.keyboard(' ');
    await said('Pull dropped at 3 of 4');
    expect(document.querySelector('.superui-dnd-list__item--picked')).toBeNull();
    expect(order()).toBe('Wedge,Center,Pull,Open');
  });

  it('puts everything back with Escape, and keeps Escape from a dialog', async () => {
    const onEscape = vi.fn();
    render(<div onKeyDown={(e) => e.key === 'Escape' && onEscape()}><Steps /></div>);
    button('Reorder Pull').focus();
    await userEvent.keyboard('{Enter}{ArrowUp}{ArrowUp}{Escape}');
    expect(order()).toBe('Wedge,Center,Open,Pull');
    expect(button('Reorder Pull')).toHaveFocus();
    await said('Canceled. Pull is back at 4 of 4.');
    expect(onEscape).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('drops when people Tab away', async () => {
    render(<Steps />);
    button('Reorder Wedge').focus();
    await userEvent.keyboard(' ');
    await userEvent.tab();
    expect(document.querySelector('.superui-dnd-list__item--picked')).toBeNull();
  });

  it('explains the handle', () => {
    render(<Steps />);
    expect(button('Reorder Pull')).toHaveAccessibleDescription(/arrow keys/);
  });
});

describe('DndList — buttons and words', () => {
  it('moves with buttons, which stay in reach at the ends', async () => {
    render(<Steps hasMoveButtons />);
    await userEvent.click(button('Move Center up'));
    expect(order()).toBe('Center,Wedge,Open,Pull');
    expect(button('Move Center up')).toHaveFocus();
    expect(button('Move Center up')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button('Move Center up'));
    expect(order()).toBe('Center,Wedge,Open,Pull');
  });

  it('moves focus after a removal, to the list after the last one', async () => {
    render(<Steps start={steps.slice(0, 2)} removable hasMoveButtons />);
    await userEvent.click(button('Remove Wedge'));
    await said('Wedge removed');
    expect(button('Remove Center')).toHaveFocus();
    await userEvent.click(button('Remove Center'));
    expect(screen.getByRole('list')).toHaveFocus();
  });

  it('does not take focus from somewhere else', async () => {
    const onChange = vi.fn();
    const ui = (items: DndItem[]) => (<><input aria-label="Name" /><DndList items={items} onChange={onChange} /></>);
    const { rerender } = render(ui(steps));
    button('Reorder Wedge').focus();
    await userEvent.keyboard('{ArrowDown}');
    screen.getByRole('textbox').focus();
    rerender(ui([steps[1], steps[0]]));
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('takes a name, an icon and other words', () => {
    render(
      <DndList
        items={[{ id: 'a', label: <b>File</b>, name: 'Datei' }, { id: 'b', label: <b>Photo</b> }]}
        handleIcon={<svg data-testid="own" />}
        labels={{ reorder: (item) => `${item} verschieben` }}
      />
    );
    expect(button('Datei verschieben')).toContainElement(screen.getAllByTestId('own')[0]);
    expect(button('item verschieben')).toBeInTheDocument();
  });

  it('passes axe, and renders on a server', async () => {
    const { container } = render(<Steps hasMoveButtons removable />);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<Steps hasMoveButtons />)).toContain('Move Wedge up');
  });
});
