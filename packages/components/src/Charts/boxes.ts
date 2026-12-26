import type { Box } from './Axis';

const THINNEST = 1;

/** Makes a box smaller on every side. A tiny one keeps a line, so it never disappears. */
export function inset({ x, y, width, height }: Box, by: number): Box {
  const across = Math.min(by, Math.max(0, (width - THINNEST) / 2));
  const down = Math.min(by, Math.max(0, (height - THINNEST) / 2));
  return { x: x + across, y: y + down, width: width - across * 2, height: height - down * 2 };
}

/**
 * Fills a box with one box for each value, sized by that value and as close to a square as it gets.
 * The first value is at the top, at the start of the line. Boxes are closest to squares when values go from large to small.
 */
export function fillBox(values: number[], box: Box): Box[] {
  const boxes: Box[] = [];
  let { x, y, width, height } = box;
  let left = values.reduce((sum, value) => sum + value, 0);
  let next = 0;
  while (next < values.length) {
    const isWide = width >= height;
    const side = isWide ? height : width;
    const long = isWide ? width : height;
    /* How far from a square the worst box of a row is, when the row adds up to `total`. */
    const worst = (total: number, most: number, least: number) => {
      const deep = left > 0 ? (total / left) * long : 0;
      if (!deep || !side) return Infinity;
      const lengthOf = (value: number) => (value / total) * side;
      return Math.max(lengthOf(most) / deep, deep / lengthOf(least));
    };
    let end = next + 1;
    let sum = values[next];
    let [largest, smallest] = [sum, sum];
    while (end < values.length) {
      const value = values[end];
      const [most, least] = [Math.max(largest, value), Math.min(smallest, value)];
      if (worst(sum + value, most, least) > worst(sum, largest, smallest)) break;
      [largest, smallest] = [most, least];
      sum += value;
      end++;
    }
    const deep = left > 0 ? Math.min(1, sum / left) * long : 0;
    let along = 0;
    for (const value of values.slice(next, end)) {
      const length = sum > 0 ? (value / sum) * side : 0;
      boxes.push(isWide ? { x, y: y + along, width: deep, height: length } : { x: x + along, y, width: length, height: deep });
      along += length;
    }
    if (isWide) {
      x += deep;
      width -= deep;
    } else {
      y += deep;
      height -= deep;
    }
    left -= sum;
    next = end;
  }
  return boxes;
}
