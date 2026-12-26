import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Pagination } from './Pagination';

/** How many buttons and ellipses fit on one line. The browser breaks the row after that. */
let room = 100;
let around = 1000;
let resize: () => void = () => undefined;

beforeEach(() => {
  room = 100;
  around = 1000;
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function offsetTop(this: HTMLElement) {
    const index = this.parentElement ? Array.from(this.parentElement.children).indexOf(this) : 0;
    return index < room ? 0 : 40;
  });
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => around);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const row = () => screen.getAllByRole('listitem').slice(1, -1).map((item) => item.textContent);

describe('Pagination with little room', () => {
  it.each([
    [9, ['1', '…', '9', '10', '11', '…', '20']],
    [8, ['1', '…', '10', '…', '20']],
    [6, ['10', '…', '20']],
    [4, ['10']],
  ])('with room for %i, the arrows stay on the line', (count, pages) => {
    room = count;
    render(<Pagination totalPages={20} defaultPage={10} />);
    expect(row()).toEqual(pages);
    expect(screen.getByRole('button', { name: 'Go to page 10' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Prev' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });

  it('keeps the way back to the first page when people are on the last one', () => {
    room = 5;
    render(<Pagination totalPages={20} defaultPage={20} />);
    expect(row()).toEqual(['1', '…', '20']);
  });

  it('leaves out one page on each side at a time', () => {
    room = 9;
    render(<Pagination totalPages={20} defaultPage={10} siblingCount={2} />);
    expect(row()).toEqual(['1', '…', '9', '10', '11', '…', '20']);
  });

  it('shows them again when there is more room', () => {
    room = 4;
    render(<Pagination totalPages={20} defaultPage={10} />);
    expect(row()).toEqual(['10']);
    room = 9;
    around = 1200;
    act(() => resize());
    expect(row()).toHaveLength(7);
  });

  it('fits the row again for another page', () => {
    room = 6;
    const { rerender } = render(<Pagination totalPages={20} currentPage={10} />);
    expect(row()).toEqual(['10', '…', '20']);
    rerender(<Pagination totalPages={20} currentPage={1} />);
    expect(row()).toEqual(['1', '2', '…', '20']);
  });

  it('renders every number on a server', () => {
    expect(renderToString(<Pagination totalPages={20} defaultPage={10} />)).toContain('Go to page 11');
  });
});
