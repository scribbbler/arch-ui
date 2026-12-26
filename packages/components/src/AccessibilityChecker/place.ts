import type { AccessibilityCheckerCorner } from './AccessibilityChecker';

const KEY = 'superui-checker-corner';
/* The order in which the button moves the list: around the window. */
const CORNERS: readonly AccessibilityCheckerCorner[] = ['bottom-start', 'top-start', 'top-end', 'bottom-end'];

/** The corner that people moved the list to. It is kept until they close the tab. */
export const readCorner = (): AccessibilityCheckerCorner | null => {
  try {
    const kept = sessionStorage.getItem(KEY) as AccessibilityCheckerCorner;
    return CORNERS.includes(kept) ? kept : null;
  } catch {
    return null; /* The browser blocks storage. */
  }
};

export const keepCorner = (corner: AccessibilityCheckerCorner) => {
  try {
    sessionStorage.setItem(KEY, corner);
  } catch {
    /* Then it is only kept until the page loads again. */
  }
};

const flip = (corner: AccessibilityCheckerCorner) =>
  (corner.startsWith('bottom') ? corner.replace('bottom', 'top') : corner.replace('top', 'bottom')) as AccessibilityCheckerCorner;

/** On a phone the list is as wide as the window, so it only goes up or down. */
export const nextCorner = (corner: AccessibilityCheckerCorner, panel: Element | null) =>
  panel && panel.getBoundingClientRect().width * 2 > window.innerWidth
    ? flip(corner)
    : CORNERS[(CORNERS.indexOf(corner) + 1) % CORNERS.length];

interface Box { top: number; bottom: number; left: number; right: number }

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) *
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));

/** Where the tool would be in another corner. It keeps its size and its distance to the edges. */
const boxIn = (corner: AccessibilityCheckerCorner, tool: DOMRect): Box => {
  const { clientWidth, clientHeight } = document.documentElement;
  const gapY = Math.min(tool.top, clientHeight - tool.bottom);
  const gapX = Math.min(tool.left, clientWidth - tool.right);
  const isRtl = getComputedStyle(document.documentElement).direction === 'rtl';
  const top = corner.startsWith('top') ? gapY : clientHeight - gapY - tool.height;
  const left = corner.endsWith('start') !== isRtl ? gapX : clientWidth - gapX - tool.width;
  return { top, left, bottom: top + tool.height, right: left + tool.width };
};

/**
 * Scrolls to an element, into the part of the window that the tool leaves free. When the tool
 * still covers it, gives the corner where it covers the least.
 */
export function reveal(element: Element, tool: Element, corner: AccessibilityCheckerCorner) {
  element.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const cover = tool.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  if (!overlap(box, cover)) return corner;

  const middle = corner.startsWith('bottom') ? cover.top / 2 : (cover.bottom + window.innerHeight) / 2;
  window.scrollBy?.({ top: box.top + box.height / 2 - middle, behavior: 'instant' });
  const moved = element.getBoundingClientRect();
  if (!overlap(moved, cover)) return corner;

  const covered = (one: AccessibilityCheckerCorner) => overlap(moved, boxIn(one, cover));
  return [corner, flip(corner), ...CORNERS].reduce((best, one) => (covered(one) < covered(best) ? one : best));
}
