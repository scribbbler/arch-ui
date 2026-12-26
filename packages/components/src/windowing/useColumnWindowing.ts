import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useBrowserLayoutEffect, useIsPrinting } from './useWindowing';
import { findItemAt, getStarts } from './windowing';

/* See decisions/0046-draw-only-the-columns-near-the-screen.md. */

export interface UseColumnWindowingOptions {
  /** How wide each column is, in pixels. The widths must be fixed, also on the page. */
  widths: readonly number[];
  /** The element that scrolls sideways. */
  scrollRef: RefObject<HTMLElement | null>;
  /** How many of the first columns stay in view. They are always drawn. */
  pinnedCount?: number;
  /** The width of what comes before the first column, such as a column with checkboxes. */
  startWidth?: number;
  /** How many columns come before the first one, so each cell gets the right number. */
  columnsBefore?: number;
  /** How many extra columns to draw on each side of what people see. Defaults to 2. */
  overscan?: number;
  /** How many columns to draw on a server, and before the first measurement. Defaults to 10. */
  initialCount?: number;
  /** Draws every column. */
  isDisabled?: boolean;
}

export type ColumnPart =
  | { type: 'column'; index: number; key: string }
  /** One empty cell for the columns that are not drawn. Give it `colSpan={count}`. */
  | { type: 'gap'; count: number; key: string };

export interface ColumnCellProps {
  'data-window-column': number;
  'aria-colindex': number;
}

export interface ColumnWindowing {
  /** What to draw in each row, in order. */
  parts: ColumnPart[];
  /** Goes on each cell, also in the header. Says which column it is in. */
  getCellProps: (index: number) => ColumnCellProps;
  /** True for print, with isDisabled, and when there are few columns. */
  isDrawingAll: boolean;
}

/**
 * useColumnWindowing
 *
 * Keeps a table with a hundred columns fast, because each row draws only the cells near what
 * people see. The column with focus stays drawn when it scrolls away. Works together with
 * useWindowing, which does the same for rows.
 *
 * @example
 * const { parts, getCellProps } = useColumnWindowing({ widths, scrollRef });
 *
 * <Tr>
 *   {parts.map((part) =>
 *     part.type === 'gap' ? (
 *       <td key={part.key} colSpan={part.count} aria-hidden="true" />
 *     ) : (
 *       <Td key={part.key} {...getCellProps(part.index)}>{row[part.index]}</Td>
 *     )
 *   )}
 * </Tr>
 */
export function useColumnWindowing({
  widths,
  scrollRef,
  pinnedCount = 0,
  startWidth = 0,
  columnsBefore = 0,
  overscan = 2,
  initialCount = 10,
  isDisabled = false,
}: UseColumnWindowingOptions): ColumnWindowing {
  const isPrinting = useIsPrinting();
  const count = widths.length;
  const isDrawingAll = isDisabled || isPrinting || count <= initialCount;
  const [[first, end], setRange] = useState<[number, number]>([0, initialCount]);
  const [focused, setFocused] = useState<number | null>(null);

  const widthsKey = widths.join(' ');
  /* The array is often new, but the widths in it are the same. */
  const starts = useMemo(() => getStarts(count, (index) => widths[index]), [count, widthsKey]);

  const latest = useRef({ first, end });
  const updateRange = useCallback(
    (isSync: boolean) => {
      const scroller = scrollRef.current;
      if (!scroller || isDrawingAll) return;
      /* In right-to-left pages the browser counts down from 0. */
      const viewStart = Math.abs(scroller.scrollLeft) - startWidth;
      const now = {
        first: Math.max(0, findItemAt(starts, viewStart + starts[pinnedCount]) - overscan),
        end: Math.min(count, findItemAt(starts, viewStart + scroller.clientWidth) + 1 + overscan),
      };
      if (now.first === latest.current.first && now.end === latest.current.end) return;
      latest.current = now;
      const set = () => setRange([now.first, now.end]);
      /* While people scroll, a wait would show empty room for a moment. */
      if (isSync) flushSync(set);
      else set();
    },
    [scrollRef, isDrawingAll, startWidth, starts, pinnedCount, overscan, count]
  );

  useBrowserLayoutEffect(() => updateRange(false), [updateRange]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || isDrawingAll) return undefined;
    const handleScroll = () => updateRange(true);
    const getColumn = (target: EventTarget | null) => {
      const cell = target instanceof Element ? target.closest<HTMLElement>('[data-window-column]') : null;
      return cell && scroller.contains(cell) ? Number(cell.dataset.windowColumn) : null;
    };
    const handleFocusIn = (event: FocusEvent) => setFocused(getColumn(event.target));
    const handleFocusOut = (event: FocusEvent) => setFocused(getColumn(event.relatedTarget));
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    scroller.addEventListener('focusin', handleFocusIn);
    scroller.addEventListener('focusout', handleFocusOut);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => updateRange(false));
    observer?.observe(scroller);
    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      scroller.removeEventListener('focusin', handleFocusIn);
      scroller.removeEventListener('focusout', handleFocusOut);
      observer?.disconnect();
    };
  }, [scrollRef, isDrawingAll, updateRange]);

  const parts = useMemo(() => {
    const list: ColumnPart[] = [];
    let skipped = 0;
    const isDrawn = (index: number) =>
      isDrawingAll ||
      index < pinnedCount ||
      (index >= first && index < end) ||
      /* With one on each side, so Tab goes to the right place. */
      (focused !== null && Math.abs(index - focused) <= 1);
    const addGap = (next: number) => {
      /* Named after where it starts, so the cell with focus never has to move. */
      if (skipped) list.push({ type: 'gap', count: skipped, key: `gap-${next - skipped}` });
      skipped = 0;
    };
    for (let index = 0; index < count; index++) {
      if (!isDrawn(index)) {
        skipped += 1;
        continue;
      }
      addGap(index);
      list.push({ type: 'column', index, key: `column-${index}` });
    }
    addGap(count);
    return list;
  }, [isDrawingAll, count, pinnedCount, first, end, focused]);

  const getCellProps = useCallback(
    (index: number): ColumnCellProps => ({ 'data-window-column': index, 'aria-colindex': index + 1 + columnsBefore }),
    [columnsBefore]
  );

  return { parts, getCellProps, isDrawingAll };
}
