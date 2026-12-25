/* The sums behind useWindowing. See decisions/0034-draw-only-the-rows-near-the-screen.md. */

/** Where each item starts, in pixels. Has one more, which is where the list ends. */
export function getStarts(count: number, getSize: (index: number) => number): Float64Array {
  const starts = new Float64Array(count + 1);
  for (let index = 0; index < count; index++) starts[index + 1] = starts[index] + getSize(index);
  return starts;
}

/** The item at a place in the list. The first or last one when the place is outside it. */
export function findItemAt(starts: Float64Array, place: number): number {
  let low = 0;
  let high = Math.max(0, starts.length - 2);
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle] <= place) low = middle;
    else high = middle - 1;
  }
  return low;
}

export type WindowPart =
  | { type: 'item'; index: number; key: string | number }
  /** Empty room for the items that are not drawn. */
  | { type: 'gap'; size: number; key: string };

interface PartsOptions {
  starts: Float64Array;
  /** The first item to draw, and the one after the last. */
  range: [number, number];
  /** An item to draw wherever it is, with one on each side. */
  kept: number | null;
  getKey: (index: number) => string | number;
}

/** Lists what to draw from top to bottom: items, and gaps for those that are left out. */
export function getParts({ starts, range: [first, end], kept, getKey }: PartsOptions): WindowPart[] {
  const count = starts.length - 1;
  const stretches: [number, number][] = [[Math.min(first, count), Math.min(end, count)]];
  if (kept !== null && kept < count) stretches.push([Math.max(0, kept - 1), Math.min(count, kept + 2)]);
  stretches.sort((a, b) => a[0] - b[0]);

  const parts: WindowPart[] = [];
  let next = 0;
  /* A gap is named after where it starts. So all keys stay in one order, and the browser
     never has to move the item with focus, which would take focus away. */
  const addGap = (to: number) => {
    const size = starts[to] - starts[next];
    if (to > next) parts.push({ type: 'gap', size, key: `gap-${next}` });
  };
  for (const [from, to] of stretches) {
    if (from > next) addGap(from);
    for (let index = Math.max(from, next); index < to; index++) {
      parts.push({ type: 'item', index, key: getKey(index) });
    }
    next = Math.max(next, to);
  }
  addGap(count);
  return parts;
}

export type WindowAlign = 'start' | 'center' | 'end' | 'nearest';

interface ScrollOptions {
  start: number;
  size: number;
  /** What people can see now: where it starts, and how tall it is. */
  viewStart: number;
  viewSize: number;
  align: WindowAlign;
}

/** Where the view must start to show an item. */
export function getViewStartFor({ start, size, viewStart, viewSize, align }: ScrollOptions): number {
  const toEnd = start + size - viewSize;
  if (align === 'start') return start;
  if (align === 'end') return toEnd;
  if (align === 'center') return start - (viewSize - size) / 2;
  if (start < viewStart || size > viewSize) return start;
  return Math.max(viewStart, toEnd);
}
