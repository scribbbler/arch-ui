import type { Side } from './types';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Item {
  rect: Rect;
  side: Side;
  isGroup?: boolean;
  /** The size of its label. */
  width: number;
  height: number;
}

export interface Placed {
  /** The point of the label nearest to the component, in the middle of its side. */
  x: number;
  y: number;
  /** The line from the part to the label. */
  line: string;
  /** Where that line begins, at the part. */
  start: { x: number; y: number };
}

/** Space between the component and a label, between two labels in a row, and between two in a column. */
interface Space {
  reach: number;
  rowGap: number;
  columnGap: number;
}

/** The line goes straight out of the component for this long, and only then to its label. */
const STUB = 12;
const TICK = 6;
const BRACKET_INSET = 5;
/** Between the end of a line and the words. */
const AIR = 6;
/** How far from the corner of a part its line can start. */
const EDGE = 4;

/**
 * Moves things apart along one line until none overlap, each as little as possible. `wanted` is
 * where the middle of each would like to be, in order.
 */
export function spread(wanted: number[], sizes: number[], gap: number): number[] {
  /* How far the middle of each is from the first, when they touch. */
  const offsets = sizes.map((size, index) =>
    sizes.slice(0, index).reduce((sum, other, at) => sum + (other + sizes[at + 1]) / 2 + gap, 0),
  );
  const blocks: { sum: number; count: number }[] = [];
  wanted.forEach((place, index) => {
    blocks.push({ sum: place - offsets[index], count: 1 });
    while (blocks.length > 1) {
      const [before, last] = blocks.slice(-2);
      if (before.sum / before.count <= last.sum / last.count) break;
      blocks.splice(-2, 2, { sum: before.sum + last.sum, count: before.count + last.count });
    }
  });
  return blocks
    .flatMap(({ sum, count }) => Array<number>(count).fill(sum / count))
    .map((start, index) => start + offsets[index]);
}

/** Where each label goes around the component, and the line to it. */
export function placeLabels(items: Item[], component: Rect, { reach, rowGap, columnGap }: Space): Placed[] {
  const placed: Placed[] = [];
  for (const side of ['top', 'bottom', 'start', 'end'] as const) {
    const isAcross = side === 'top' || side === 'bottom';
    const getMiddle = ({ rect }: Item) => (isAcross ? rect.left + rect.right : rect.top + rect.bottom) / 2;
    const onSide = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.side === side)
      .sort((a, b) => getMiddle(a.item) - getMiddle(b.item));
    const middles = spread(
      onSide.map(({ item }) => getMiddle(item)),
      onSide.map(({ item }) => (isAcross ? item.width : item.height)),
      isAcross ? rowGap : columnGap,
    );
    const out = side === 'top' || side === 'start' ? -1 : 1;
    const edge = { top: component.top, bottom: component.bottom, start: component.left, end: component.right }[side];
    onSide.forEach(({ item, index }, at) => {
      const { rect, isGroup } = item;
      const from = { top: rect.top, bottom: rect.bottom, start: rect.left, end: rect.right }[side];
      const middle = getMiddle(item);
      const stub = edge + out * STUB;
      const end = edge + out * reach;
      /* A bracket ends a little early, so the next one doesn't touch it. */
      const inset = isGroup ? BRACKET_INSET : 0;
      const [first, last] = isAcross
        ? [rect.left + inset, rect.right - inset]
        : [rect.top + inset, rect.bottom - inset];
      /* Straight, when the label is still beside its part. */
      const isBeside = !isGroup && middles[at] > first + EDGE && middles[at] < last - EDGE;
      const start = isBeside ? middles[at] : middle;
      const point = (away: number, along: number) => (isAcross ? `${along} ${away}` : `${away} ${along}`);
      const toLabel = `L${point(stub, start)}L${point(end, middles[at])}`;
      const tick = stub - out * TICK;
      const line = isGroup
        ? `M${point(tick, first)}L${point(stub, first)}L${point(stub, last)}L${point(tick, last)}M${point(stub, middle)}${toLabel}`
        : `M${point(from, start)}${toLabel}`;
      const near = end + out * AIR;
      placed[index] = isAcross
        ? { x: middles[at], y: near, line, start: { x: start, y: from } }
        : { x: near, y: middles[at], line, start: { x: from, y: start } };
    });
  }
  return placed;
}
