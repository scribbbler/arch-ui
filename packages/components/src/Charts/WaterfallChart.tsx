import { forwardRef, useCallback } from 'react';
import {
  barPath,
  bottomHeight,
  BottomLabels,
  createFlip,
  fitNames,
  fitValues,
  Label,
  lineHeightOf,
  NumbersUpright,
  numbersWidth,
  tickCount,
} from './Axis';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { readCell, toHeading, toNumber, type ChartRow, type ChartSeries } from './data';
import { withUnit } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import type { Drawing } from './Plot';
import { linearScale, niceTicks } from './scales';
import { round, slotClass, slotFill, usePatternId, type Slot } from './Slot';
import { widest } from './text';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface WaterfallChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each step, in order. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the names of the steps. */
  x: string;
  /** What to call that column in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The column with how much each step adds, or takes away if it is below zero. */
  y: string | ChartSeries;
  /**
   * The column that marks a total with `true`. A total starts at zero. Without a number of
   * its own it shows the sum so far. Defaults to 'total'.
   */
  total?: string;
  /** Writes the number at each bar. By default, when every number fits. */
  showValues?: boolean;
}

interface Step {
  name: string;
  short: string;
  isTotal: boolean;
  /** What the row says, or for a total the sum. null when missing. */
  value: number | null;
  from: number;
  to: number;
}

const SLOTS = {
  /* Not the accent: a blue one would look like a step up. */
  total: { color: 'category-1', index: 0 },
  above: { color: 'above', index: 2 },
  below: { color: 'below', index: 1 },
} satisfies Record<string, Slot>;

const slotOf = ({ isTotal, value }: Step) => (isTotal ? SLOTS.total : (value ?? 0) < 0 ? SLOTS.below : SLOTS.above);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * WaterfallChart
 *
 * Shows how you get from one amount to another, step by step.
 *
 * @example
 * <WaterfallChart
 *   title="Where the money went in March"
 *   summary="We kept 900 of the 4,200 we earned."
 *   data={[
 *     { step: 'Subscriptions', amount: 4200, total: true },
 *     { step: 'Supplies', amount: -1100 },
 *     { step: 'Rent', amount: -2200 },
 *     { step: 'Left over', total: true },
 *   ]}
 *   x="step"
 *   y="amount"
 * />
 */
export const WaterfallChart = forwardRef<HTMLElement, WaterfallChartProps>(function WaterfallChart(
  { data, x, xName = toHeading(x), y, total = 'total', showValues, format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  const zone = useTimeZone();
  const patternId = usePatternId();
  const column = typeof y === 'string' ? { key: y } : y;

  const names = readNames(data, x, numbers.locale, zone, false);
  let sum = 0;
  const steps = names.order.map((row, i): Step => {
    const given = toNumber(readCell(data[row], column.key));
    const isTotal = readCell(data[row], total) === true;
    const from = isTotal ? 0 : sum;
    const value = isTotal ? given ?? sum : given;
    sum = isTotal ? value ?? sum : sum + (value ?? 0);
    return { name: names.full[i], short: names.short[i], isTotal, value, from, to: sum };
  });
  /** A plus in front of what a step adds, so color is not the only sign. */
  const signed = (step: Step, write: (value: number) => string) =>
    step.value === null ? '' : `${!step.isTotal && step.value > 0 ? '+' : ''}${write(step.value)}`;

  const key = JSON.stringify([steps, showValues]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const low = steps.reduce((min, step) => Math.min(min, step.from, step.to), 0);
      const high = steps.reduce((max, step) => Math.max(max, step.from, step.to), 0);
      const axis = niceTicks(low, high, { count: tickCount(size) });
      const texts = numbers.axis(axis);
      const start = numbersWidth(texts, size);
      const band = (size.width - start) / Math.max(1, steps.length);
      const centers = steps.map((_, i) => start + band * (i + 0.5));
      const bottomLabels = fitNames(steps.map((step) => step.short), centers, band, size, false);
      const valueTexts = steps.map((step) => signed(step, numbers.short));
      const hasValues = showValues !== false && widest(valueTexts, size.fontSize) + size.fontSize * 0.4 <= band;
      const plain = { top: line / 2, bottom: Math.max(line, size.height - bottomHeight(bottomLabels, size)) };
      const room = fitValues(steps.map((step) => step.to), axis, plain.top, plain.bottom, size);
      /* A step down has its number below it, also when it ends just above zero. */
      const isUnder = steps.some((step) => (step.value ?? 0) < 0 && step.to - axis.min < (axis.max - axis.min) * 0.1);
      const top = hasValues ? room.top : plain.top;
      const bottom = hasValues && isUnder ? plain.bottom - line - size.gap : hasValues ? room.bottom : plain.bottom;
      const toY = linearScale(axis.min, axis.max, bottom, top);
      const thick = Math.max(1, Math.min(size.barMax, band * 0.7));
      const boxOf = (i: number) => {
        const [a, b] = [toY(steps[i].from), toY(steps[i].to)];
        return { x: flip(centers[i]) - thick / 2, y: Math.min(a, b), width: thick, height: Math.max(Math.abs(b - a), steps[i].value ? 1 : 0) };
      };
      return {
        height: size.height,
        at: ({ point }) => ({ x: flip(centers[point]), y: toY(steps[point].to), reach: thick / 2 }),
        find: (px) => {
          const point = Math.floor((flip(px) - start) / band);
          return point >= 0 && point < steps.length ? { point, group: 0 } : null;
        },
        highlight: ({ point }) => {
          const wide = Math.min(band, thick + size.fontSize);
          return <rect x={round(flip(centers[point]) - wide / 2)} y={0} width={round(wide)} height={round(plain.bottom)} className="superui-chart__band" />;
        },
        marks: (
          <>
            <NumbersUpright ticks={axis.values} texts={texts} scale={toY} start={start} end={size.width} size={size} flip={flip} />
            {steps.slice(0, -1).map((step, i) => (
              <path key={i} d={`M${round(flip(centers[i] + thick / 2))} ${round(toY(step.to))}H${round(flip(centers[i + 1] - thick / 2))}`} className="superui-chart__link" />
            ))}
            {steps.map((step, i) => {
              const end = (step.value ?? 0) < 0 ? 'bottom' : 'top';
              return step.value ? (
                <path
                  key={i}
                  d={barPath(boxOf(i), end, size.barRadius)}
                  className={`superui-chart__fill superui-chart__bar ${slotClass(slotOf(step))}`}
                  fill={slotFill(slotOf(step), patternId)}
                />
              ) : null;
            })}
            {hasValues &&
              steps.map((step, i) => {
                const box = boxOf(i);
                const isBelow = (step.value ?? 0) < 0;
                return (
                  <Label
                    key={i}
                    x={centers[i]}
                    y={isBelow ? box.y + box.height + line / 2 + size.gap : box.y - line / 2 - size.gap}
                    text={valueTexts[i]}
                    size={size}
                    flip={flip}
                    className="superui-chart__label superui-chart__label--value"
                  />
                );
              })}
            <BottomLabels labels={bottomLabels} top={plain.bottom} size={size} flip={flip} />
          </>
        ),
      };
    },
    [key, numbers, patternId]
  );

  const inFull = (step: Step) => signed(step, (value) => numbers.value(value) ?? '') || null;
  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="waterfall"
      labels={labels}
      isEmpty={!steps.some((step) => step.value !== null)}
      slots={[SLOTS.above, SLOTS.below]}
      table={{
        columns: [xName, column.name ?? toHeading(column.key), labels.total],
        rows: steps.map((step) => [step.name, inFull(step) ?? labels.noData, numbers.value(step.to) ?? '']),
      }}
      plot={{
        draw,
        points: [steps.length],
        describe: ({ point }) => {
          const step = steps[point];
          const value = withUnit(step.value, inFull(step), unit, labels);
          const soFar = withUnit(step.to, numbers.value(step.to), unit, labels);
          return {
            title: step.name,
            rows: [{ name: '', value }, ...(step.isTotal ? [] : [{ name: labels.total, value: soFar }])],
            spoken: [step.name, value, step.isTotal ? '' : `${labels.total} ${soFar}`].filter(Boolean).join(', '),
          };
        },
        keyKind: 'fill',
        patternId,
      }}
    />
  );
});
