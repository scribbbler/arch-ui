export type PotShape = 'bowl' | 'vase' | 'mug';

export interface PotSize {
  shape: PotShape;
  /** From 1 (low) to 10 (tall). */
  height: number;
  /** From 1 (narrow) to 10 (wide). */
  width: number;
}

type Point = [x: number, y: number];

/** The size of the drawing, and the line that the pot stands on. */
export const VIEW = { width: 440, height: 400, center: 220, floor: 372 };

/* Half of each pot, from the rim to the foot: how far down, and how far out. All have six points,
   so that the browser can move one shape into another. */
const OUTLINES: Record<PotShape, Point[]> = {
  bowl: [
    [0, 1],
    [0.2, 0.98],
    [0.45, 0.86],
    [0.7, 0.62],
    [0.9, 0.42],
    [1, 0.42],
  ],
  vase: [
    [0, 0.46],
    [0.14, 0.34],
    [0.3, 0.46],
    [0.6, 1],
    [0.86, 0.78],
    [1, 0.52],
  ],
  mug: [
    [0, 0.82],
    [0.2, 0.8],
    [0.45, 0.8],
    [0.7, 0.82],
    [0.92, 0.8],
    [1, 0.68],
  ],
};

/* How much of each shape is height, and how much is width. */
const PROPORTIONS: Record<PotShape, [height: number, width: number]> = {
  bowl: [0.62, 1.05],
  vase: [1, 0.8],
  mug: [0.7, 0.82],
};

const round = (value: number) => Math.round(value * 10) / 10;
const write = (...points: Point[]) => points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' ');

/** A soft line through all points. */
function toCurve(points: Point[]): string {
  return points
    .slice(1)
    .map((end, index) => {
      const start = points[index];
      const before = points[index - 1] ?? start;
      const after = points[index + 2] ?? end;
      const from: Point = [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6];
      const to: Point = [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6];
      return `C ${write(from, to, end)}`;
    })
    .join(' ');
}

/** The lines of a pot, for an <svg>. */
export function drawPot({ shape, height, width }: PotSize) {
  const { center, floor } = VIEW;
  const [tall, wide] = PROPORTIONS[shape];
  const high = (120 + height * 22) * tall;
  const half = (62 + width * 10) * wide;
  const top = floor - high;
  const side = OUTLINES[shape].map(([down, out]): Point => [center + out * half, top + down * high]);
  const mirrored = [...side].reverse().map(([x, y]): Point => [2 * center - x, y]);
  const rim = side[0][0] - center;
  const at = (down: number) => top + down * high;

  /* The glaze runs down in five drops, each a bit longer or shorter. */
  const step = (half * 2) / 5;
  const drops = [0.62, 0.74, 0.6, 0.8, 0.66]
    .map((down, index) => {
      const x = center - half + step * index;
      return `C ${write([x + step * 0.2, at(down)], [x + step * 0.8, at(down)], [x + step, at(0.56)])}`;
    })
    .join(' ');

  return {
    body: `M ${write(side[0])} ${toCurve(side)} L ${write(mirrored[0])} ${toCurve(mirrored)} Z`,
    glaze: `M ${write([center - half, top - 40], [center - half, at(0.56)])} ${drops} L ${write([center + half, top - 40])} Z`,
    handle: `M ${write([center + half * 0.7, at(0.2)])} C ${write([center + half * 1.6, at(0.12)], [center + half * 1.6, at(0.8)], [center + half * 0.7, at(0.72)])}`,
    rim: { rx: round(rim), ry: round(rim * 0.17), cy: round(top) },
    foot: { rx: round(half * 1.15), ry: 12 },
  };
}
