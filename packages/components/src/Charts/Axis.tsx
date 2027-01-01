import { round } from './Slot';
import { linearScale, type Scale } from './scales';
import { shorten, textWidth, widest, wrap } from './text';
import type { PlotSize } from './usePlotSize';

/** How much of the plot the text beside and below it can take, so the picture stays the biggest part. */
export const MOST_OF_WIDTH = { numbers: 0.4, name: 0.5, barNames: 0.38, lineNames: 0.25 };
const TICK_SPACE = 56;
const MIN_TICKS = 2;

/* Everything here is worked out from the start of the line. `flip` turns it round for right-to-left pages. */

export type Flip = (x: number) => number;

export const createFlip =
  ({ isRtl, width }: PlotSize): Flip =>
  (x) =>
    isRtl ? width - x : x;

export const lineHeightOf = (size: PlotSize) => Math.round(size.fontSize * 1.35);

/** Room between an axis and its text. */
export const labelSpace = (size: PlotSize) => size.fontSize * 0.67;

/** Text that starts with a minus keeps it on the left in a right-to-left page. */
const keepOrder = (text: string, size: PlotSize) => (size.isRtl && /^[-−+\d]/.test(text) ? `\u200e${text}` : text);

export interface LabelProps {
  x: number;
  y: number;
  text: string;
  size: PlotSize;
  flip: Flip;
  /** Which part of the text is at `x`, along the line. */
  anchor?: 'start' | 'middle' | 'end';
  className?: string;
}

export function Label({ x, y, text, size, flip, anchor = 'middle', className = 'superui-chart__label' }: LabelProps) {
  return (
    <text x={round(flip(x))} y={round(y)} textAnchor={anchor} dominantBaseline="central" className={className}>
      {keepOrder(text, size)}
    </text>
  );
}

/* ─── Numbers up the side ────────────────────────────────────────────────────── */

interface NumbersProps {
  ticks: number[];
  texts: string[];
  scale: Scale;
  /** Where the text ends and the lines begin. */
  start: number;
  end: number;
  size: PlotSize;
  flip: Flip;
}

/** How much room the numbers need. Never more than 40% of the chart. */
export const numbersWidth = (texts: string[], size: PlotSize) =>
  Math.min(widest(texts, size.fontSize) + labelSpace(size), size.width * MOST_OF_WIDTH.numbers);

export function NumbersUpright({ ticks, texts, scale, start, end, size, flip }: NumbersProps) {
  return (
    <g>
      {ticks.map((tick, i) => {
        const y = round(scale(tick));
        return (
          <g key={i}>
            <path d={`M${round(flip(start))} ${y}H${round(flip(end))}`} className={tick === 0 ? 'superui-chart__baseline' : 'superui-chart__grid'} />
            <Label
              x={start - labelSpace(size)}
              y={y}
              text={shorten(texts[i], start, size.fontSize)}
              size={size}
              flip={flip}
              anchor="end"
              className="superui-chart__label superui-chart__label--number"
            />
          </g>
        );
      })}
    </g>
  );
}

/** How many numbers go up the side: about one for every 56px, and never fewer than two. */
export const tickCount = (size: PlotSize) => Math.max(MIN_TICKS, Math.floor(size.height / TICK_SPACE));

/** Makes room above and below the bars for their numbers, but only if one would leave the plot. */
export function fitValues(ends: number[], axis: { min: number; max: number }, top: number, bottom: number, size: PlotSize) {
  const room = lineHeightOf(size) + size.gap;
  const scale = linearScale(axis.min, axis.max, bottom, top);
  const isOver = ends.some((end) => end >= 0 && scale(end) - room < 0);
  const isUnder = ends.some((end) => end < 0 && scale(end) + room > bottom);
  return { top: isOver ? room : top, bottom: isUnder ? Math.max(top, bottom - room) : bottom };
}

/* ─── Labels along the bottom ────────────────────────────────────────────────── */

export interface BottomLabel {
  /** From the start of the line. */
  at: number;
  lines: string[];
}

/** Fits names under evenly spaced points: on one line, on two, or only some of them. */
export function fitNames(names: string[], positions: number[], slot: number, size: PlotSize, canSkip: boolean): BottomLabel[] {
  const { fontSize } = size;
  const space = fontSize * 0.5;
  const room = Math.max(0, slot - space);
  const most = widest(names, fontSize);
  if (most <= room) return names.map((name, i) => ({ at: positions[i], lines: [name] }));
  /* Fewer than five letters say too little. Then skip some names instead. */
  if (!canSkip && room >= fontSize * 3.5) return names.map((name, i) => ({ at: positions[i], lines: wrap(name, room, fontSize) }));
  const cut = Math.min(most, fontSize * 9, size.width * MOST_OF_WIDTH.name);
  const every = Math.max(1, Math.ceil((cut + space * 2) / Math.max(slot, 0.01)));
  return names.flatMap((name, i) =>
    i % every ? [] : [{ at: positions[i], lines: [shorten(name, cut, fontSize)] }]
  );
}

/** Fits the numbers of an axis along the bottom. They are evenly spaced, so it keeps every second or third. */
export function fitNumbers(texts: string[], positions: number[], size: PlotSize): BottomLabel[] {
  const slot = Math.abs((positions[1] ?? Infinity) - positions[0]);
  const every = Math.max(1, Math.ceil((widest(texts, size.fontSize) + size.fontSize * 0.5) / Math.max(slot, 0.01)));
  return texts.flatMap((text, i) => (i % every ? [] : [{ at: positions[i], lines: [text] }]));
}

/** Drops labels that would touch the one before. For points that are not evenly spaced. */
export function dropTouching(names: string[], positions: number[], size: PlotSize): BottomLabel[] {
  let end = -Infinity;
  return names.flatMap((name, i) => {
    const half = textWidth(name, size.fontSize) / 2;
    const at = Math.min(Math.max(positions[i], half), size.width - half);
    if (at - half < end) return [];
    end = at + half + size.fontSize;
    return [{ at: positions[i], lines: [name] }];
  });
}

export const bottomHeight = (labels: BottomLabel[], size: PlotSize) =>
  labels.length ? Math.max(...labels.map((label) => label.lines.length)) * lineHeightOf(size) + labelSpace(size) : 0;

export function BottomLabels({ labels, top, size, flip }: { labels: BottomLabel[]; top: number; size: PlotSize; flip: Flip }) {
  const line = lineHeightOf(size);
  return (
    <g>
      {labels.map(({ at, lines }, i) => {
        /* The first and last stay inside the picture. */
        const half = widest(lines, size.fontSize) / 2;
        const x = Math.min(Math.max(at, half), Math.max(half, size.width - half));
        return lines.map((text, row) => (
          <Label key={`${i}-${row}`} x={x} y={top + labelSpace(size) + line * (row + 0.5)} text={text} size={size} flip={flip} />
        ));
      })}
    </g>
  );
}

/* ─── Bars ───────────────────────────────────────────────────────────────────── */

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type Edge = 'top' | 'bottom' | 'left' | 'right';

/** A box with two round corners at one edge: the end of a bar. */
export function barPath({ x, y, width, height }: Box, end: Edge | null, radius: number): string {
  const isUpright = end === 'top' || end === 'bottom';
  const r = end ? Math.max(0, Math.min(radius, (isUpright ? width : height) / 2, isUpright ? height : width)) : 0;
  const corner = (edge: Edge, other: Edge) => (end === edge || end === other ? r : 0);
  const topLeft = corner('top', 'left');
  const topRight = corner('top', 'right');
  const bottomRight = corner('bottom', 'right');
  const bottomLeft = corner('bottom', 'left');
  const [left, top, right, bottom] = [x, y, x + width, y + height];
  const arc = (size: number, toX: number, toY: number) =>
    size ? `A${round(size)} ${round(size)} 0 0 1 ${round(toX)} ${round(toY)}` : '';
  return [
    `M${round(left + topLeft)} ${round(top)}`,
    `H${round(right - topRight)}${arc(topRight, right, top + topRight)}`,
    `V${round(bottom - bottomRight)}${arc(bottomRight, right - bottomRight, bottom)}`,
    `H${round(left + bottomLeft)}${arc(bottomLeft, left, bottom - bottomLeft)}`,
    `V${round(top + topLeft)}${arc(topLeft, left + topLeft, top)}Z`,
  ].join('');
}
