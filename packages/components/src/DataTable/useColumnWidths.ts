import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/* Not part of the public API. */

/** The width of each column in pixels, by column key. */
export type ColumnWidths = Record<string, number>;

/** Room for a few letters and the sort arrow. */
export const MIN_COLUMN_WIDTH = 64;

/** Pinned columns must leave room to scroll the others. */
const MOST_PINNED = 0.6;

interface ColumnWidthsOptions {
  frameRef: RefObject<HTMLElement | null>;
  /** The columns that are drawn, in order. The keys of the header cells. */
  keys: string[];
  /** Which of those are pinned. They come first. */
  pinnedKeys: string[];
  /** Whether anything needs to know the widths. */
  isNeeded: boolean;
  /** Keeps the widths of the first rows, so columns don't move while people scroll. */
  isSteady: boolean;
  /** What people chose by dragging. */
  chosen: ColumnWidths | undefined;
}

interface MeasuredWidths {
  /** Set while the browser no longer works out the widths by itself. */
  fixed: ColumnWidths | null;
  /** The widths now, or null before the first measurement. */
  current: ColumnWidths | null;
  /** The distance of each pinned column from the start. Empty when the screen is too narrow. */
  offsets: ColumnWidths;
}

const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** Whole pixels, because the browser cuts off the rest of each column, and then words wrap. */
function roundUp(widths: ColumnWidths, total: number, room: number): ColumnWidths {
  const rounded = Object.fromEntries(Object.entries(widths).map(([key, width]) => [key, Math.ceil(width)]));
  /* A table that scrolls sideways can get a little wider. */
  if (total > room + 1) return rounded;
  /* The widest column gives up what the others gained, so the table stays as wide as it was. */
  const [widest] = Object.keys(rounded).sort((a, b) => rounded[b] - rounded[a]);
  rounded[widest] -= Object.values(rounded).reduce((sum, width) => sum + width, 0) - Math.floor(total);
  return rounded;
}

const isSame = (a: ColumnWidths | null, b: ColumnWidths) =>
  a !== null && Object.keys(b).length === Object.keys(a).length && Object.entries(b).every(([key, width]) => a[key] === width);

/**
 * Reads how wide the browser made each column, and holds on to that when it has to. A table
 * works out its columns from the rows that are drawn, so with other rows they would move.
 */
export function useColumnWidths({
  frameRef,
  keys,
  pinnedKeys,
  isNeeded,
  isSteady,
  chosen,
}: ColumnWidthsOptions): MeasuredWidths {
  const [natural, setNatural] = useState<ColumnWidths | null>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const allKeys = keys.join('\n');

  const hasChosen = Boolean(chosen && Object.keys(chosen).length);
  const isFixed = isNeeded && natural !== null && (isSteady || hasChosen);
  const latest = useRef({ isFixed, hasChosen });

  const measure = useCallback(() => {
    const table = frameRef.current?.querySelector('table');
    const cells = frameRef.current?.querySelectorAll<HTMLElement>('th[data-column]') ?? [];
    const exact = Object.fromEntries(
      Array.from(cells, (cell) => [cell.dataset.column ?? '', cell.getBoundingClientRect().width])
    );
    if (!table || !Object.values(exact).some(Boolean)) return;
    const widths = roundUp(exact, table.getBoundingClientRect().width, frameRef.current?.clientWidth ?? 0);
    setNatural((old) => (isSame(old, widths) ? old : widths));
  }, [frameRef]);

  /* Other columns have other widths. */
  const [measuredKeys, setMeasuredKeys] = useState(allKeys);
  if (measuredKeys !== allKeys) {
    setMeasuredKeys(allKeys);
    setNatural(null);
  }

  useBrowserLayoutEffect(() => {
    latest.current = { isFixed, hasChosen };
    if (isNeeded && natural === null) measure();
  });

  useEffect(() => {
    const frame = frameRef.current;
    if (!isNeeded || !frame || typeof ResizeObserver === 'undefined') return undefined;
    let width = frame.clientWidth;
    setFrameWidth(width);
    const observer = new ResizeObserver(() => {
      const isResized = frame.clientWidth !== width;
      width = frame.clientWidth;
      setFrameWidth(width);
      if (!latest.current.isFixed) measure();
      /* Let the browser work out the widths again for the new size. */
      else if (isResized && !latest.current.hasChosen) setNatural(null);
    });
    observer.observe(frame);
    frame.querySelectorAll('th[data-column]').forEach((cell) => observer.observe(cell));

    /* With another font the words are wider or narrower. */
    let isGone = false;
    if (document.fonts?.status === 'loading') {
      void document.fonts.ready.then(() => {
        if (!isGone && !latest.current.hasChosen) setNatural(null);
      });
    }
    return () => {
      isGone = true;
      observer.disconnect();
    };
  }, [frameRef, isNeeded, measure, allKeys]);

  if (!isNeeded || !natural) return { fixed: null, current: null, offsets: {} };

  const current = { ...natural, ...chosen };
  const offsets: ColumnWidths = {};
  let start = 0;
  for (const key of pinnedKeys) {
    offsets[key] = start;
    start += current[key] ?? 0;
  }
  const hasRoom = !frameWidth || start <= frameWidth * MOST_PINNED;
  return { fixed: isFixed ? current : null, current, offsets: hasRoom ? offsets : {} };
}
