import type { Side } from './types';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * A line from the part, a bar along it, or only the name, such as the number of a space. `measure`
 * is a bar with an end on both sides, exactly as long as the part.
 */
export type Pointer = 'line' | 'bar' | 'measure' | 'none';

interface Item {
  rect: Rect;
  side: Side;
  pointer: Pointer;
  /** Its line can begin beside the middle, when that keeps the line straight. */
  isSliding?: boolean;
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
  /** The line had to bend, as the label is not beside its part. Another side may be better. */
  isBent: boolean;
}

export interface Space {
  /** From the component to the end of a line, and from there to the label. */
  reach: number;
  air: number;
  /** Between two labels in a row, and between two in a column. */
  rowGap: number;
  columnGap: number;
}

/** A bar ends a little early, so the next one doesn't touch it. */
const BAR_INSET = 4;
/** Between a bar and its number. */
const BAR_AIR = 3;
/** Half of the short line at each end of a bar that measures something. */
const BAR_END = 4;
/** How much of a label has to stay over the end of its line. */
const HOLD = 6;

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

/** More than this, and one part is in the other or over it. Then the outlines stay as they are. */
const MOST_SHARED = 6;

/**
 * Two parts right above each other, such as two lines of text, would share a line of their outlines.
 * Each outline gets a little lower, so there is `gap` between them. The parts without one are empty.
 */
export function partOutlines(outlines: (Rect | undefined)[], gap: number): (Rect | undefined)[] {
  const parted = outlines.map((outline) => outline && { ...outline });
  for (const above of parted) {
    for (const below of parted) {
      if (!above || !below || above.top >= below.top || above.bottom >= below.bottom) continue;
      if (above.right <= below.left || below.right <= above.left) continue;
      /* Between the middles of two lines, so the width of one line comes on top. */
      const missing = Math.ceil(gap + 1 - (below.top - above.bottom));
      if (missing <= 0 || missing > MOST_SHARED) continue;
      above.bottom -= Math.floor(missing / 2);
      below.top += Math.ceil(missing / 2);
    }
  }
  return parted;
}

/**
 * Where each label goes around the component, and the line to it. Lines are straight. Two names that
 * would touch move apart, and their lines stay where they are.
 */
export function placeLabels(items: Item[], component: Rect, { reach, air, rowGap, columnGap }: Space): Placed[] {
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
    const point = (away: number, along: number) => (isAcross ? `${along} ${away}` : `${away} ${along}`);
    onSide.forEach(({ item, index }, at) => {
      const { rect, pointer, isSliding } = item;
      const middle = getMiddle(item);
      const [first, last] = isAcross ? [rect.left, rect.right] : [rect.top, rect.bottom];
      const end = edge + out * reach;
      const from = { top: rect.top, bottom: rect.bottom, start: rect.left, end: rect.right }[side];
      let line = '';
      let near = end + out * air;
      let isBent = false;
      if (pointer === 'none') {
        near = edge + out * air;
      } else if (pointer === 'bar') {
        const bar = edge + (out * reach) / 2;
        line = `M${point(bar, first + BAR_INSET)}L${point(bar, last - BAR_INSET)}`;
        near = bar + out * (air ? air * 1.5 : BAR_AIR);
      } else if (pointer === 'measure') {
        const bar = edge + (out * reach) / 2;
        const [low, high] = [first + 0.5, last - 0.5];
        const drawEnd = (along: number) => `M${point(bar - BAR_END, along)}L${point(bar + BAR_END, along)}`;
        line = `${drawEnd(low)}M${point(bar, low)}L${point(bar, high)}${drawEnd(high)}`;
        near = bar + out * (BAR_END + air);
      } else {
        /* A name above or below its line can be moved aside. One beside it takes the line along,
           for as long as that still ends at the part. */
        const hold = isAcross ? item.width / 2 - HOLD : 1;
        const clamp = (place: number) => Math.min(Math.max(place, first + 1), last - 1);
        const nearest = Math.min(Math.max(middle, middles[at] - hold), middles[at] + hold);
        const start = isAcross && !isSliding ? middle : clamp(isAcross ? nearest : middles[at]);
        isBent = Math.abs(middles[at] - start) > hold;
        line = isBent
          ? `M${point(from, start)}L${point(edge + (out * reach) / 2, start)}L${point(edge + (out * reach) / 2, middles[at])}L${point(end, middles[at])}`
          : `M${point(from, start)}L${point(end, start)}`;
      }
      placed[index] = isAcross ? { x: middles[at], y: near, line, isBent } : { x: near, y: middles[at], line, isBent };
    });
  }
  return placed;
}
