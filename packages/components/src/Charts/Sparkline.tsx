import React, { forwardRef } from 'react';
import { linearScale } from './scales';
import { round } from './Slot';
import './Charts.css';

export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'children' | 'values'> {
  /** REQUIRED. The numbers, first to last. `null` leaves a gap. */
  values: readonly (number | null)[];
  /** 'area' tints the space under the line. Defaults to 'line'. */
  kind?: 'line' | 'area';
}

/* The space it draws in. CSS sets the real size, with the same proportions. */
const [WIDE, TALL, EDGE] = [96, 24, 4];

/**
 * Sparkline
 *
 * A tiny line that sits next to its number. Screen readers skip it, so the
 * number and the words beside it must say what matters.
 *
 * @example
 * <p>42 bookings this week <Sparkline values={[28, 31, 30, 38, 42]} /></p>
 */
export const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(
  { values, kind = 'line', className, ...rest },
  ref
) {
  const known = values.filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const low = known.reduce((min, value) => Math.min(min, value), Infinity);
  const high = known.reduce((max, value) => Math.max(max, value), -Infinity);
  const toX = linearScale(0, Math.max(0, values.length - 1), EDGE, WIDE - EDGE);
  const toY = linearScale(low, high, TALL - EDGE, EDGE);

  const runs: { x: number; y: number }[][] = [[]];
  values.forEach((value, i) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) runs.push([]);
    else runs[runs.length - 1].push({ x: round(toX(i)), y: round(toY(value)) });
  });
  const lines = runs.filter((run) => run.length);
  const last = lines[lines.length - 1]?.at(-1);
  const pathOf = (run: { x: number; y: number }[]) => `M${run.map(({ x, y }) => `${x} ${y}`).join('L')}`;

  return (
    <svg
      {...rest}
      ref={ref}
      viewBox={`0 0 ${WIDE} ${TALL}`}
      aria-hidden="true"
      focusable="false"
      className={['superui-sparkline superui-chart-slot--single', className].filter(Boolean).join(' ')}
    >
      {kind === 'area' &&
        lines.map((run, i) =>
          run.length > 1 ? (
            <path key={i} d={`${pathOf(run)}V${TALL}H${run[0].x}Z`} className="superui-chart__wash" />
          ) : null
        )}
      {lines.map((run, i) =>
        run.length > 1 ? (
          <path key={i} d={pathOf(run)} className="superui-chart__line" />
        ) : (
          <circle key={i} cx={run[0].x} cy={run[0].y} r={1.5} className="superui-chart__fill" />
        )
      )}
      {last && <circle cx={last.x} cy={last.y} r={2.5} className="superui-chart__fill" />}
    </svg>
  );
});
