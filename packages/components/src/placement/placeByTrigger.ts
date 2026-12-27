import { useEffect, type RefObject } from 'react';

/* Places Popover, Tooltip, Tour and menus by their trigger. Not part of the public API.
   See decisions/0020-place-popovers-and-tooltips-in-one-helper.md. */

export type Side = 'top' | 'bottom' | 'start' | 'end';

export interface Place {
  top: number;
  left: number;
  /** Where the panel ended up. It differs from the side you asked for if that had no room. */
  side: Side;
  /** True when the panel moved to stay in the window, so an arrow in its middle would miss the trigger. */
  isShifted: boolean;
}

/** What to try, in order. A panel beside the trigger goes below or above it on a narrow screen. */
const SIDES: Record<Side, Side[]> = {
  top: ['top', 'bottom'],
  bottom: ['bottom', 'top'],
  start: ['start', 'end', 'bottom', 'top'],
  end: ['end', 'start', 'bottom', 'top'],
};

/**
 * How a panel lines up with its trigger. A panel above or below it has the same middle, left
 * edge or right edge. A panel beside it has the same middle, or else the same top.
 */
export type Align = 'center' | 'left' | 'right';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** The space around the panel, in pixels: to its trigger, and to the edges of the window. */
const readGap = (panel: Element) =>
  parseFloat(getComputedStyle(panel).getPropertyValue('--spacing-component-small')) || 0;

/**
 * Works out where a panel goes, as a position on the page. It keeps the side you ask for if
 * there is room. If not, it takes another side, and moves along the trigger to stay in the
 * window. It never leaves its trigger, so it scrolls away together with it.
 *
 * `start` and `end` are always left and right, also in right-to-left pages.
 */
export function placeByTrigger(
  trigger: Element,
  panel: Element,
  preferred: Side,
  align: Align = 'center',
  /** The same for a panel beside the trigger, when it should line up with the bottom. */
  alignBeside: 'center' | 'top' | 'bottom' = align === 'center' ? 'center' : 'top'
): Place {
  const gap = readGap(panel);
  const box = trigger.getBoundingClientRect();
  const { width, height } = panel.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;

  const room: Record<Side, number> = {
    top: box.top,
    bottom: clientHeight - box.bottom,
    start: box.left,
    end: clientWidth - box.right,
  };
  const fits = (side: Side) =>
    (side === 'start' || side === 'end' ? width : height) + 2 * gap <= room[side];
  const fitting = SIDES[preferred].find(fits);
  const side = fitting ?? (room.top > room.bottom ? 'top' : 'bottom');
  const isBeside = side === 'start' || side === 'end';

  const alignedLeft = {
    center: box.left + box.width / 2 - width / 2,
    left: box.left,
    right: box.right - width,
  }[align];
  const alignedTop = {
    center: box.top + box.height / 2 - height / 2,
    top: box.top,
    bottom: box.bottom - height,
  }[alignBeside];
  const wanted = {
    top: { top: box.top - height - gap, left: alignedLeft },
    bottom: { top: box.bottom + gap, left: alignedLeft },
    start: { top: alignedTop, left: box.left - width - gap },
    end: { top: alignedTop, left: box.right + gap },
  }[side];

  const left = isBeside ? wanted.left : Math.max(gap, Math.min(wanted.left, clientWidth - width - gap));

  let { top } = wanted;
  if (isBeside || !fitting) {
    /* A panel taller than the window can't fit. It then moves with the page, so that
       people can scroll to both ends of it. */
    const lowest = clientHeight - height - gap;
    const reach = isBeside ? 0 : gap;
    top = clamp(top, Math.min(gap, lowest), Math.max(gap, lowest));
    top = clamp(top, box.top - height - reach, box.bottom + reach);
    if (lowest < gap) top = Math.max(top, gap - window.scrollY);
  }

  return {
    top: top + window.scrollY,
    left: left + window.scrollX,
    side,
    isShifted: top !== wanted.top || left !== wanted.left,
  };
}

export const isSamePlace = (a: Place | null, b: Place) =>
  a !== null &&
  a.top === b.top &&
  a.left === b.left &&
  a.side === b.side &&
  a.isShifted === b.isShifted;

/** Calls `update` when the page scrolls, the window changes size, or the panel does. */
export function useFollowTrigger(
  panelRef: RefObject<HTMLElement | null>,
  isShown: boolean,
  update: () => void
) {
  useEffect(() => {
    if (!isShown) return undefined;
    /* Scrolling doesn't bubble, so listen on the way down to hear every scrolling box. */
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    if (panelRef.current) observer?.observe(panelRef.current);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, [panelRef, isShown, update]);
}
