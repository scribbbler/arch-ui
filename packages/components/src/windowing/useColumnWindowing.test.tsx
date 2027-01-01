import React, { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../DataTable';
import { useColumnWindowing, type UseColumnWindowingOptions } from './index';

function Wide({ widths = Array.from({ length: 60 }, () => 100), ...options }: Partial<UseColumnWindowingOptions>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { parts, getCellProps } = useColumnWindowing({ widths, scrollRef, ...options });
  return (
    <div ref={scrollRef} data-testid="frame">
      <table>
        <tbody>
          <tr>
            {parts.map((part) =>
              part.type === 'gap' ? (
                <td key={part.key} colSpan={part.count} aria-hidden="true" data-gap="" />
              ) : (
                <td key={part.key} {...getCellProps(part.index)}>
                  <button>Cell {part.index}</button>
                </td>
              )
            )}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
});
afterEach(() => vi.restoreAllMocks());

const getDrawn = (root: Element = document.body) =>
  Array.from(root.querySelectorAll<HTMLElement>('tr:first-child [data-window-column]'), (cell) => Number(cell.dataset.windowColumn));
const countCells = () =>
  Array.from(document.querySelector('tr')?.children ?? []).reduce((sum, cell) => sum + (cell as HTMLTableCellElement).colSpan, 0);
const scrollTo = (frame: HTMLElement, left: number) => {
  frame.scrollLeft = left;
  fireEvent.scroll(frame);
};
const frame = () => screen.getByTestId('frame');

describe('useColumnWindowing', () => {
  it('draws the columns people see, and two on each side', () => {
    render(<Wide />);
    expect(getDrawn()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    scrollTo(frame(), 3050);
    expect(getDrawn()).toEqual([28, 29, 30, 31, 32, 33, 34, 35, 36]);
    expect(countCells()).toBe(60);
  });

  it('counts back from 0 in right-to-left pages', () => {
    render(<Wide />);
    scrollTo(frame(), -3050);
    expect(getDrawn()[0]).toBe(28);
  });

  it('always draws pinned columns, and knows what they cover', () => {
    render(<Wide pinnedCount={2} startWidth={50} columnsBefore={1} />);
    scrollTo(frame(), 3050);
    expect(getDrawn()).toEqual([0, 1, 30, 31, 32, 33, 34, 35, 36]);
    expect(screen.getByText('Cell 30').parentElement).toHaveAttribute('aria-colindex', '32');
  });

  it('keeps the column with focus, with one on each side', () => {
    render(<Wide />);
    const button = screen.getByText('Cell 3');
    act(() => button.focus());
    scrollTo(frame(), 3050);
    expect(getDrawn().slice(0, 4)).toEqual([2, 3, 4, 28]);
    expect(button).toHaveFocus();
    act(() => button.blur());
    expect(getDrawn()[0]).toBe(28);
  });

  it('draws a few columns whole, and everything for print or when it is off', () => {
    const { rerender } = render(<Wide widths={[100, 100, 100]} />);
    expect(getDrawn()).toEqual([0, 1, 2]);
    rerender(<Wide isDisabled />);
    expect(getDrawn()).toHaveLength(60);
    rerender(<Wide />);
    expect(getDrawn()).toHaveLength(7);
    act(() => void window.dispatchEvent(new Event('beforeprint')));
    expect(getDrawn()).toHaveLength(60);
    act(() => void window.dispatchEvent(new Event('afterprint')));
    expect(getDrawn()).toHaveLength(7);
  });

  it('draws the first ten on a server', () => {
    expect(renderToString(<Wide />).match(/<button/g)).toHaveLength(10);
  });
});

describe('DataTable with many columns', () => {
  const columns = Array.from({ length: 40 }, (_, index) => ({ key: `c${index}`, title: `Column ${index}`, sortable: true, isPinned: index === 0 }));
  const data = [1, 2, 3].map((id) => ({ id, ...Object.fromEntries(columns.map(({ key }) => [key, `${key} of ${id}`])) }));

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { top: 0, height: 0, width: this.tagName === 'TABLE' ? 4100 : 100 } as DOMRect;
    });
  });

  it('draws the same columns in the header and in each row', () => {
    render(<DataTable aria-label="Log" columns={columns} data={data} isColumnWindowed isSelectable sortable />);
    const table = screen.getByRole('table');
    expect(table).toHaveAttribute('aria-colcount', '41');
    scrollTo(table.parentElement as HTMLElement, 2000);
    const drawn = Array.from(table.querySelectorAll('tr'), (row) => getDrawnIn(row));
    expect(drawn).toHaveLength(4);
    expect(drawn[0]).toEqual([0, 18, 19, 20, 21, 22, 23, 24, 25]);
    expect(new Set(drawn.map(String)).size).toBe(1);
    expect(screen.getByRole('columnheader', { name: 'Column 20' })).toHaveAttribute('aria-colindex', '22');
    for (const row of Array.from(table.rows)) {
      expect(Array.from(row.cells).reduce((sum, cell) => sum + cell.colSpan, 0)).toBe(41);
    }
  });

  it('draws them all unless you ask', () => {
    render(<DataTable aria-label="Log" columns={columns} data={data} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(40);
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-colcount');
    expect(document.querySelector('[data-window-column]')).toBeNull();
  });
});

const getDrawnIn = (row: Element) =>
  Array.from(row.querySelectorAll<HTMLElement>('[data-window-column]'), (cell) => Number(cell.dataset.windowColumn));
