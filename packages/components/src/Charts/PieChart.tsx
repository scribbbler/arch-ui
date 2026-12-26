import { forwardRef, useCallback } from 'react';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { readCell, toHeading, toNumber, type ChartRow, type ChartSeries } from './data';
import { withUnit } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import type { Drawing } from './Plot';
import { round, slotClass, slotFill, SlotKey, usePatternId, type Slot } from './Slot';
import { textWidth } from './text';
import type { PlotSize } from './usePlotSize';
import '../page-styles/pageStyles.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PieChartShape = 'donut' | 'pie';

export interface PieChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each part. More than 6 parts: the smallest become "Other". */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the names of the parts. */
  x: string;
  /** What to call that column in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The column with the numbers. */
  y: string | ChartSeries;
  /** 'donut' has the total in the middle. Defaults to 'donut'. */
  shape?: PieChartShape;
}

interface Part {
  name: string;
  value: number;
  slot: Slot;
}

const MAX_PARTS = 6;
/** The hole of a donut, as a share of its size. */
const HOLE = 0.64;

/* ─── Shapes ─────────────────────────────────────────────────────────────────── */

const pointAt = (center: number, radius: number, turn: number) => {
  const angle = turn * 2 * Math.PI;
  return `${round(center + Math.sin(angle) * radius)} ${round(center - Math.cos(angle) * radius)}`;
};

/** A slice from one share of the circle to another. */
function slicePath(center: number, outer: number, inner: number, from: number, to: number): string {
  /* An arc can't end where it starts, so a full circle is two halves. */
  const middle = (from + to) / 2;
  const arc = (radius: number, a: number, b: number, sweep: 0 | 1) =>
    `A${round(radius)} ${round(radius)} 0 0 ${sweep} ${pointAt(center, radius, (a + b) / 2)}A${round(radius)} ${round(radius)} 0 0 ${sweep} ${pointAt(center, radius, b)}`;
  const isFull = to - from > 0.9999;
  const edge = isFull
    ? `M${pointAt(center, outer, from)}${arc(outer, from, middle, 1)}${arc(outer, middle, to, 1)}Z`
    : `M${pointAt(center, outer, from)}${arc(outer, from, to, 1)}`;
  if (!inner) return isFull ? edge : `${edge}L${round(center)} ${round(center)}Z`;
  return isFull
    ? `${edge}M${pointAt(center, inner, to)}${arc(inner, to, middle, 0)}${arc(inner, middle, from, 0)}Z`
    : `${edge}L${pointAt(center, inner, to)}${arc(inner, to, from, 0)}Z`;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PieChart
 *
 * Shows a few parts of one whole, as a donut or a pie.
 *
 * @example
 * <PieChart
 *   title="How people found us"
 *   summary="Half of our new members came through a friend."
 *   data={[{ source: 'A friend', members: 52 }, { source: 'Walked past', members: 30 }]}
 *   x="source"
 *   y="members"
 * />
 */
export const PieChart = forwardRef<HTMLElement, PieChartProps>(function PieChart(
  { data, x, xName = toHeading(x), y, shape = 'donut', format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  const zone = useTimeZone();
  const patternId = usePatternId();

  const column = typeof y === 'string' ? { key: y } : y;
  const names = readNames(data, x, numbers.locale, zone, false);
  const rows = names.order.map((row, i) => ({ name: names.full[i], value: toNumber(readCell(data[row], column.key)) }));

  /* A part that is missing or below zero has no slice. The table still lists it. */
  const known = rows.flatMap(({ name, value }) => (value === null || value < 0 ? [] : [{ name, value }]));
  const smallest = [...known].sort((a, b) => b.value - a.value).slice(MAX_PARTS - 1);
  const isFolded = known.length > MAX_PARTS;
  const kept = isFolded ? known.filter((part) => !smallest.includes(part)) : known;
  const parts: Part[] = kept.map((part, index) => ({ ...part, slot: { color: `category-${index + 1}`, index } }));
  if (isFolded)
    parts.push({ name: labels.other, value: smallest.reduce((sum, part) => sum + part.value, 0), slot: { color: 'rest', index: 0 } });
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shareOf = (value: number) => (total ? value / total : 0);

  const key = JSON.stringify([parts, shape]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const box = Math.min(size.width, size.height);
      const center = box / 2;
      const outer = Math.max(1, center - size.gap);
      const inner = shape === 'donut' ? outer * HOLE : 0;
      let turn = 0;
      const slices = parts.map((part) => {
        const from = turn;
        turn += total ? part.value / total : 0;
        return { ...part, from, to: turn };
      });
      const room = inner * 1.7;
      const inFull = numbers.value(total) ?? '';
      const totalText = textWidth(inFull, size.fontSize * 2) <= room ? inFull : numbers.short(total);
      const path = (slice: (typeof slices)[number], grow = 0) => slicePath(center, outer + grow, inner, slice.from, slice.to);
      return {
        height: box,
        at: ({ point }) => {
          const middle = (slices[point].from + slices[point].to) * Math.PI;
          const far = inner ? (outer + inner) / 2 : outer * 0.6;
          return { x: center + Math.sin(middle) * far, y: center - Math.cos(middle) * far };
        },
        find: (px, py) => {
          const distance = Math.hypot(px - center, py - center);
          if (distance > outer || distance < inner) return null;
          const at = (Math.atan2(px - center, center - py) / (2 * Math.PI) + 1) % 1;
          const point = slices.findIndex((slice) => at >= slice.from && at < slice.to);
          return point < 0 ? null : { point, group: 0 };
        },
        highlight: ({ point }) => <path d={path(slices[point], size.gap)} className="superui-chart__chosen" fillRule="evenodd" />,
        marks: (
          <>
            {!total && <path d={slicePath(center, outer, inner, 0, 1)} className="superui-chart__empty-ring" fillRule="evenodd" />}
            {slices.map((slice, i) =>
              slice.value ? (
                <path
                  key={i}
                  d={path(slice)}
                  fillRule="evenodd"
                  className={`superui-chart__fill superui-chart__slice${slices.length > 1 ? '' : ' superui-chart__slice--whole'} ${slotClass(slice.slot)}`}
                  fill={slotFill(slice.slot, patternId)}
                />
              ) : null
            )}
            {inner > 0 && (
              <>
                <text x={center} y={center - size.fontSize * 0.4} textAnchor="middle" className="superui-chart__total">
                  {totalText}
                </text>
                <text x={center} y={center + size.fontSize * 1.2} textAnchor="middle" className="superui-chart__label">
                  {labels.total}
                </text>
              </>
            )}
          </>
        ),
      };
    },
    [key, numbers, patternId, labels.total]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="pie"
      labels={labels}
      isEmpty={!known.length}
      slots={parts.map((part) => part.slot)}
      table={{
        columns: [xName, column.name ?? toHeading(column.key), labels.share],
        rows: rows.map(({ name, value }) => [
          name,
          numbers.value(value) ?? labels.noData,
          value === null || value < 0 ? labels.noData : numbers.share(shareOf(value)),
        ]),
      }}
      aside={
        <ul className="superui-chart__parts">
          {parts.map((part, i) => (
            <li key={i} className="superui-chart__part">
              <SlotKey slot={part.slot} kind="fill" id={patternId} />
              <bdi className="superui-chart__part-name">{part.name}</bdi>
              <bdi className="superui-chart__part-value">{numbers.value(part.value)}</bdi>
              <bdi className="superui-chart__part-share">{numbers.share(shareOf(part.value))}</bdi>
            </li>
          ))}
        </ul>
      }
      plot={{
        draw,
        points: [parts.length],
        sizePrefix: 'pie-size',
        describe: ({ point }) => {
          const { name, value } = parts[point];
          const text = `${withUnit(value, numbers.value(value), unit, labels)} (${numbers.share(shareOf(value))})`;
          return { title: name, rows: [{ name: '', value: text }], spoken: `${name}, ${text}` };
        },
        keyKind: 'fill',
        patternId,
      }}
    />
  );
});
