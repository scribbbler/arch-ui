import React, { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { useWindowing, type UseWindowingOptions, type Windowing } from './index';

let api: Windowing;

function Names({ count = 1000, ...options }: Partial<UseWindowingOptions>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  api = useWindowing({ count, scrollRef, listRef, itemSize: 40, ...options });
  return (
    <div ref={scrollRef} data-testid="frame">
      <ul ref={listRef}>
        {api.parts.map((part) =>
          part.type === 'gap' ? (
            <li key={part.key} aria-hidden="true" data-gap={part.size} />
          ) : (
            <li key={part.key} {...api.getItemProps(part.index)}>
              <button>Name {part.index}</button>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

/* jsdom has no layout. These numbers are what a browser would say: a frame of 400px. */
let getHeight: (index: number) => number = () => 40;
beforeEach(() => {
  getHeight = () => 40;
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const top = this.tagName === 'UL' ? -(this.parentElement?.scrollTop ?? 0) : 0;
    const height = this.dataset.windowIndex ? getHeight(Number(this.dataset.windowIndex)) : 0;
    return { top, height } as DOMRect;
  });
});
afterEach(() => vi.restoreAllMocks());

const getDrawn = () => screen.getAllByRole('listitem').map((item) => Number(item.dataset.windowIndex));
const scrollTo = (top: number) => {
  const frame = screen.getByTestId('frame');
  frame.scrollTop = top;
  fireEvent.scroll(frame);
};

describe('useWindowing', () => {
  it('draws only what people see, and a few more', () => {
    render(<Names overscan={2} />);
    expect(getDrawn()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    scrollTo(4000);
    expect(getDrawn()[0]).toBe(98);
    expect(getDrawn().at(-1)).toBe(112);
  });

  it('leaves room for what it does not draw', () => {
    const { container } = render(<Names overscan={2} />);
    scrollTo(4000);
    const gaps = Array.from(container.querySelectorAll<HTMLElement>('[data-gap]'), (gap) => Number(gap.dataset.gap));
    expect(gaps[0] + gaps[1] + getDrawn().length * 40).toBe(40000);
  });

  it('says where each item is in the whole list', async () => {
    const { container } = render(<Names />);
    const item = screen.getByText('Name 3').parentElement;
    expect(item).toHaveAttribute('aria-posinset', '4');
    expect(item).toHaveAttribute('aria-setsize', '1000');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('gives table rows a row number that counts the header', () => {
    render(<Names headerRows={1} />);
    expect(screen.getByText('Name 3').parentElement).toHaveAttribute('aria-rowindex', '5');
    expect(screen.getByText('Name 3').parentElement).not.toHaveAttribute('aria-setsize');
  });

  it('draws a short list whole', () => {
    render(<Names count={20} />);
    expect(getDrawn()).toHaveLength(20);
    expect(api.isDrawingAll).toBe(true);
  });

  it('draws everything with isDisabled', () => {
    render(<Names count={100} isDisabled />);
    expect(getDrawn()).toHaveLength(100);
  });

  it('draws everything for print, and goes back after', () => {
    render(<Names count={100} />);
    fireEvent(window, new Event('beforeprint'));
    expect(getDrawn()).toHaveLength(100);
    fireEvent(window, new Event('afterprint'));
    expect(getDrawn().length).toBeLessThan(40);
  });

  it('keeps the item with focus, and lets go of it after', () => {
    render(<Names overscan={0} />);
    const button = screen.getByText('Name 5');
    act(() => button.focus());
    scrollTo(20000);
    expect(button).toHaveFocus();
    expect(getDrawn().slice(0, 4)).toEqual([4, 5, 6, 500]);
    act(() => button.blur());
    expect(getDrawn()[0]).toBe(500);
  });

  it('goes to an item', () => {
    render(<Names overscan={0} />);
    const frame = screen.getByTestId('frame');
    act(() => api.scrollToIndex(500));
    expect(frame.scrollTop).toBe(500 * 40 + 40 - 400);
    act(() => api.scrollToIndex(500, { align: 'start' }));
    expect(frame.scrollTop).toBe(20000);
    act(() => api.scrollToIndex(5000, { align: 'start' }));
    expect(frame.scrollTop).toBe(999 * 40);
  });

  it('measures items, and keeps what people read in place', () => {
    getHeight = (index) => (index < 200 ? 60 : 40);
    render(<Names hasChangingSizes overscan={3} />);
    /* The first ones measure 60, so that is the new guess for all others. */
    scrollTo(300 * 60);
    const { scrollTop } = screen.getByTestId('frame');
    /* Three drawn items above the view turned out 20px shorter each. */
    expect(scrollTop).toBe(300 * 60 - 3 * 20);
  });

  it('follows a list that gets shorter or empty', () => {
    const { rerender } = render(<Names />);
    scrollTo(30000);
    screen.getByTestId('frame').scrollTop = 0;
    rerender(<Names count={30} />);
    expect(getDrawn()[0]).toBe(0);
    rerender(<Names count={0} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    act(() => api.scrollToIndex(4));
  });

  it('works in StrictMode, and draws the first items on a server', () => {
    render(<React.StrictMode><Names overscan={2} /></React.StrictMode>);
    expect(getDrawn()).toHaveLength(13);
    expect(renderToString(<Names initialCount={5} />).match(/<button/g)).toHaveLength(5);
  });
});
