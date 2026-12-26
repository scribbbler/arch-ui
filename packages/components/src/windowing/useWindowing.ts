import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { findItemAt, getParts, getStarts, getViewStartFor, type WindowAlign, type WindowPart } from './windowing';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface UseWindowingOptions {
  /** How many items the list has. */
  count: number;
  /** The element that scrolls. It needs a height. */
  scrollRef: RefObject<HTMLElement | null>;
  /** The element around the items, such as the `<ul>` or `<tbody>`. */
  listRef: RefObject<HTMLElement | null>;
  /** How tall one item is, in pixels. With hasChangingSizes, a guess is enough. */
  itemSize: number | ((index: number) => number);
  /** Measures each item it draws. Set it when text can wrap, or items differ. */
  hasChangingSizes?: boolean;
  /** Names an item, so its size stays with it when items move. Defaults to its place. */
  getItemKey?: (index: number) => string | number;
  /** How many extra items to draw above and below what people see. Defaults to 8. */
  overscan?: number;
  /** How many items to draw on a server, and before the first measurement. Defaults to 20. */
  initialCount?: number;
  /** Set it for table rows: how many rows the header has. Items then get a row number. */
  headerRows?: number;
  /** Draws every item. */
  isDisabled?: boolean;
}

export interface WindowItemProps {
  'data-window-index': number;
  'aria-setsize'?: number;
  'aria-posinset'?: number;
  'aria-rowindex'?: number;
}

export interface Windowing {
  /** What to draw, from top to bottom. */
  parts: WindowPart[];
  /** Goes on each item. Says where it is in the whole list. */
  getItemProps: (index: number) => WindowItemProps;
  /** Brings an item into view. Defaults to the shortest way. */
  scrollToIndex: (index: number, options?: { align?: WindowAlign }) => void;
  /** True for a short list, for print, and with isDisabled. */
  isDrawingAll: boolean;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** On a server a layout effect does nothing but warn. */
export const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** The size of an item can differ by a rounding error. That is no reason to draw again. */
const IS_SAME_SIZE = 0.5;

/** Follow-up measurements after a jump. Each one gets closer, so more are never needed. */
const MAX_CORRECTIONS = 5;

interface Jump {
  index: number;
  align: WindowAlign;
  /** How far into the item the view starts. */
  offset: number;
  corrections: number;
}

/** Is true while the browser prints, so nothing is missing on paper. */
export function useIsPrinting(): boolean {
  const [isPrinting, setIsPrinting] = useState(false);
  useEffect(() => {
    /* The browser takes the picture right after the event, so React can't wait. */
    const start = () => flushSync(() => setIsPrinting(true));
    const stop = () => setIsPrinting(false);
    const query = window.matchMedia?.('print');
    const follow = () => (query?.matches ? start() : stop());
    window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', stop);
    query?.addEventListener?.('change', follow);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', stop);
      query?.removeEventListener?.('change', follow);
    };
  }, []);
  return isPrinting;
}

/* ─── Hook ───────────────────────────────────────────────────────────────────── */

/**
 * useWindowing
 *
 * Keeps a list of thousands fast, because it draws only the items near what people see. The
 * item with focus stays drawn when it scrolls away. For print, it draws all of them.
 *
 * @example
 * const { parts, getItemProps } = useWindowing({ count: names.length, scrollRef, listRef, itemSize: 44 });
 *
 * <div ref={scrollRef} className="names">
 *   <ul ref={listRef}>
 *     {parts.map((part) =>
 *       part.type === 'gap' ? (
 *         <Gap key={part.key} size={part.size} />
 *       ) : (
 *         <li key={part.key} {...getItemProps(part.index)}>{names[part.index]}</li>
 *       )
 *     )}
 *   </ul>
 * </div>
 */
export function useWindowing({
  count,
  scrollRef,
  listRef,
  itemSize,
  hasChangingSizes = false,
  getItemKey,
  overscan = 8,
  initialCount = 20,
  headerRows,
  isDisabled = false,
}: UseWindowingOptions): Windowing {
  const isPrinting = useIsPrinting();
  const isDrawingAll = isDisabled || isPrinting || count <= initialCount;

  const [range, setRange] = useState<[number, number]>([0, initialCount]);
  const [focused, setFocused] = useState<number | null>(null);

  /* ─── Sizes ────────────────────────────────────────────────────────────────── */

  const getKey = useCallback((index: number) => getItemKey?.(index) ?? index, [getItemKey]);
  const sizesRef = useRef(new Map<string | number, number>());
  /* What items that were never drawn are likely to measure, once we have seen a few. */
  const guessRef = useRef<number | null>(null);
  const [sizesVersion, setSizesVersion] = useState(0);

  const getSize = (index: number) => {
    const guess = typeof itemSize === 'number' ? (guessRef.current ?? itemSize) : itemSize(index);
    return hasChangingSizes ? (sizesRef.current.get(getKey(index)) ?? guess) : guess;
  };

  /* A function is often written in place, so it's new each time. Only a new number counts. */
  const sizeNow = typeof itemSize === 'number' ? itemSize : null;
  const starts = useMemo(() => getStarts(count, getSize), [count, sizeNow, getKey, sizesVersion, hasChangingSizes]);

  /* What event handlers and effects read. Kept up to date below. */
  const latest = useRef({ starts, count, range, overscan, isDrawingAll, getSize, getKey, hasChangingSizes });
  const shiftRef = useRef(0);
  const jumpRef = useRef<Jump | null>(null);
  const widthRef = useRef<number | null>(null);

  /** What people see of the list. The part under a pinned header doesn't count. */
  const readView = useCallback(() => {
    const scroller = scrollRef.current;
    const list = listRef.current;
    if (!scroller || !list) return null;
    const covered = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
    /* How far the top of the frame is into the list. Less than 0 above it. */
    const start = scroller.getBoundingClientRect().top + scroller.clientTop - list.getBoundingClientRect().top;
    return { scroller, covered, start: start + covered, size: scroller.clientHeight - covered };
  }, [scrollRef, listRef]);

  /** Draws what is in view now. Says whether that is something else than before. */
  const updateRange = useCallback(
    (isSync: boolean) => {
      const view = readView();
      const now = latest.current;
      if (!view || now.isDrawingAll || !now.count) return false;
      const first = Math.max(0, findItemAt(now.starts, view.start) - now.overscan);
      const end = Math.min(now.count, findItemAt(now.starts, view.start + view.size) + 1 + now.overscan);
      if (now.range[0] === first && now.range[1] === end) return false;
      now.range = [first, end];
      const set = () => setRange([first, end]);
      /* While people scroll, a wait would show empty room for a moment. */
      if (isSync) flushSync(set);
      else set();
      return true;
    },
    [readView]
  );

  /** Measures what is drawn, and says whether a size was new. What people read must not move. */
  const measure = useCallback(() => {
    const now = latest.current;
    const view = readView();
    if (!view || !now.hasChangingSizes || now.isDrawingAll) return false;
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-window-index]') ?? []);
    let hasChanged = false;
    let total = 0;
    for (const item of items) {
      const index = Number(item.dataset.windowIndex);
      const size = item.getBoundingClientRect().height;
      if (!size) continue;
      total += size;
      const change = size - now.getSize(index);
      sizesRef.current.set(now.getKey(index), size);
      if (Math.abs(change) < IS_SAME_SIZE) continue;
      hasChanged = true;
      if (now.starts[index] < view.start - IS_SAME_SIZE) shiftRef.current += change;
    }
    if (guessRef.current === null && total) {
      guessRef.current = total / items.length;
      hasChanged = true;
    }
    if (hasChanged) setSizesVersion((version) => version + 1);
    return hasChanged;
  }, [readView, listRef]);

  /** Goes to an item. Items on the way may turn out taller, so it can take a few steps. */
  const followJump = useCallback(() => {
    const jump = jumpRef.current;
    const view = readView();
    const now = latest.current;
    if (!jump || !view) return;
    const index = Math.min(jump.index, now.count - 1);
    const place = {
      start: now.starts[index],
      size: now.starts[index + 1] - now.starts[index],
      viewStart: view.start,
      viewSize: view.size,
      align: jump.align,
    };
    const change = getViewStartFor(place) + jump.offset - view.start;
    /* 'nearest' has done its work once the item is in view. After that, it stays at that edge. */
    if (jump.align === 'nearest' && change) jump.align = change < 0 ? 'start' : 'end';
    if (Math.abs(change) >= IS_SAME_SIZE) view.scroller.scrollTop += change;
    if (++jump.corrections > MAX_CORRECTIONS) jumpRef.current = null;
  }, [readView]);

  /* After every drawing: measure, keep the view still, and draw what is now in it. */
  useBrowserLayoutEffect(() => {
    latest.current = { starts, count, range, overscan, isDrawingAll, getSize, getKey, hasChangingSizes };
    if (shiftRef.current && scrollRef.current) {
      if (!jumpRef.current) scrollRef.current.scrollTop += shiftRef.current;
      shiftRef.current = 0;
    }
    followJump();
    const hasNewRange = updateRange(false);
    const hasNewSizes = measure();
    /* Nothing left to settle, so the view is free to go anywhere again. */
    if (!hasNewRange && !hasNewSizes) jumpRef.current = null;
  });

  /* ─── Scrolling, resizing and focus ────────────────────────────────────────── */

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return undefined;

    const handleScroll = () => updateRange(true);
    /* People took over, so a jump that is still settling lets go. */
    const cancelJump = () => {
      jumpRef.current = null;
    };
    const getIndex = (target: EventTarget | null) => {
      const item = target instanceof Element ? target.closest<HTMLElement>('[data-window-index]') : null;
      return item && scroller.contains(item) ? Number(item.dataset.windowIndex) : null;
    };
    const handleFocusIn = (event: FocusEvent) => setFocused(getIndex(event.target));
    const handleFocusOut = (event: FocusEvent) => setFocused(getIndex(event.relatedTarget));

    /* We keep the view still ourselves. The browser doing it too would move it twice. */
    const { overflowAnchor } = scroller.style;
    scroller.style.overflowAnchor = 'none';
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    scroller.addEventListener('wheel', cancelJump, { passive: true });
    scroller.addEventListener('touchmove', cancelJump, { passive: true });
    scroller.addEventListener('keydown', cancelJump);
    scroller.addEventListener('pointerdown', cancelJump);
    scroller.addEventListener('focusin', handleFocusIn);
    scroller.addEventListener('focusout', handleFocusOut);
    return () => {
      scroller.style.overflowAnchor = overflowAnchor;
      scroller.removeEventListener('scroll', handleScroll);
      scroller.removeEventListener('wheel', cancelJump);
      scroller.removeEventListener('touchmove', cancelJump);
      scroller.removeEventListener('keydown', cancelJump);
      scroller.removeEventListener('pointerdown', cancelJump);
      scroller.removeEventListener('focusin', handleFocusIn);
      scroller.removeEventListener('focusout', handleFocusOut);
    };
  }, [scrollRef, updateRange]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      const view = readView();
      if (!view) return;
      const hadWidth = widthRef.current;
      widthRef.current = scroller.clientWidth;
      if (hadWidth !== null && hadWidth !== scroller.clientWidth && latest.current.hasChangingSizes) {
        /* Text wraps in another way now, so no size is right. Stay at the item people read. */
        const { starts: old } = latest.current;
        const index = findItemAt(old, view.start);
        if (view.start > 0) jumpRef.current = { index, align: 'start', offset: view.start - old[index], corrections: 0 };
        sizesRef.current.clear();
        guessRef.current = null;
        setSizesVersion((version) => version + 1);
      }
      updateRange(false);
    });
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [scrollRef, readView, updateRange]);

  /* An item can also grow by itself, such as when a picture in it arrives. */
  const itemObserverRef = useRef<ResizeObserver | null>(null);
  useEffect(() => {
    if (!hasChangingSizes || typeof ResizeObserver === 'undefined') return undefined;
    itemObserverRef.current = new ResizeObserver(() => measure());
    return () => {
      itemObserverRef.current?.disconnect();
      itemObserverRef.current = null;
    };
  }, [hasChangingSizes, measure]);

  const observedRef = useRef(new Set<Element>());
  useEffect(() => {
    const observer = itemObserverRef.current;
    if (!observer) return;
    const drawn = new Set(listRef.current?.querySelectorAll('[data-window-index]'));
    observedRef.current.forEach((item) => !drawn.has(item) && observer.unobserve(item));
    drawn.forEach((item) => observer.observe(item));
    observedRef.current = drawn;
  });

  /* ─── Result ───────────────────────────────────────────────────────────────── */

  const parts = useMemo(
    () => getParts({ starts, range: isDrawingAll ? [0, count] : range, kept: isDrawingAll ? null : focused, getKey }),
    [starts, isDrawingAll, count, range, focused, getKey]
  );

  const getItemProps = useCallback(
    (index: number): WindowItemProps =>
      headerRows === undefined
        ? { 'data-window-index': index, 'aria-setsize': count, 'aria-posinset': index + 1 }
        : { 'data-window-index': index, 'aria-rowindex': index + 1 + headerRows },
    [headerRows, count]
  );

  const scrollToIndex = useCallback(
    (index: number, { align = 'nearest' }: { align?: WindowAlign } = {}) => {
      if (!latest.current.count) return;
      jumpRef.current = { index: Math.max(0, index), align, offset: 0, corrections: 0 };
      followJump();
      if (!updateRange(false)) jumpRef.current = null;
    },
    [followJump, updateRange]
  );

  return { parts, getItemProps, scrollToIndex, isDrawingAll };
}
