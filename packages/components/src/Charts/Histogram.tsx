import { forwardRef, useCallback } from 'react';
import {
  barPath,
  bottomHeight,
  BottomLabels,
  createFlip,
  fitNumbers,
  lineHeightOf,
  NumbersUpright,
  numbersWidth,
  tickCount,
} from './Axis';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { readCell, toHeading, toNumber, type ChartRow } from './data';
import { withUnit } from './describe';
import { useNumbers } from './format';
import type { Drawing } from './Plot';
import { linearScale, niceTicks, toBins } from './scales';
import { round, slotClass, usePatternId, type Slot } from './Slot';
import type { PlotSize } from './usePlotSize';

export interface HistogramProps extends ChartBaseProps {
  /** REQUIRED. One object for each thing you measured. The chart does the counting. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the numbers to sort into ranges. */
  x: string;
  /** What to call that column in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** About how many ranges to make. The chart picks the nearest number that gives round ends. */
  bins?: number;
}

const SINGLE: Slot = { color: 'single', index: 0 };

/**
 * Histogram
 *
 * Shows how often numbers fall in each range, such as how long deliveries take.
 * `format` writes the ranges, and `unit` says what is counted.
 *
 * @example
 * <Histogram
 *   title="How long deliveries take"
 *   summary="Most deliveries take 8 to 10 hours."
 *   data={[{ hours: 8.5 }, { hours: 9.1 }, { hours: 11 }]}
 *   x="hours"
 *   unit="deliveries"
 * />
 */
export const Histogram = forwardRef<HTMLElement, HistogramProps>(function Histogram(
  { data, x, xName = toHeading(x), bins: wanted, format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  const counts = useNumbers(undefined, locale);
  const patternId = usePatternId();

  const values = data.map((row) => toNumber(readCell(row, x))).filter((value) => value !== null);
  const bins = toBins(values, wanted);
  const nameOf = (i: number) => labels.range(numbers.value(bins[i].from) ?? '', numbers.value(bins[i].to) ?? '');

  const key = JSON.stringify(bins);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const most = bins.reduce((max, bin) => Math.max(max, bin.count), 0);
      const axis = niceTicks(0, most, { count: tickCount(size), whole: true });
      const texts = counts.axis(axis);
      const start = numbersWidth(texts, size);
      const end = size.width - size.fontSize;
      const edges = [...bins.map((bin) => bin.from), bins[bins.length - 1]?.to ?? 1];
      const toX = linearScale(edges[0], edges[edges.length - 1], start, end);
      const edgeTexts = numbers.axis({ values: edges, step: edges[1] - edges[0], min: edges[0], max: edges[edges.length - 1] });
      const bottomLabels = fitNumbers(edgeTexts, edges.map(toX), size);
      const top = line / 2;
      const bottom = Math.max(top, size.height - bottomHeight(bottomLabels, size));
      const toY = linearScale(axis.min, axis.max, bottom, top);
      const boxOf = (i: number) => {
        const [from, to] = [toX(bins[i].from), toX(bins[i].to)];
        const gap = to - from > size.gap * 3 ? size.gap : 0;
        return { x: flip(size.isRtl ? to : from) + gap / 2, y: toY(bins[i].count), width: to - from - gap, height: bottom - toY(bins[i].count) };
      };
      return {
        height: size.height,
        at: ({ point }) => {
          const box = boxOf(point);
          return { x: box.x + box.width / 2, y: box.y, reach: box.width / 2 };
        },
        find: (px) => {
          const at = flip(px);
          const point = bins.findIndex((bin) => at >= toX(bin.from) && at < toX(bin.to));
          return point < 0 ? null : { point, group: 0 };
        },
        highlight: ({ point }) => {
          const box = boxOf(point);
          return <rect x={round(box.x)} y={0} width={round(box.width)} height={round(bottom)} className="superui-chart__band" />;
        },
        marks: (
          <>
            <NumbersUpright ticks={axis.values} texts={texts} scale={toY} start={start} end={end} size={size} flip={flip} />
            {bins.map((bin, i) =>
              bin.count ? (
                <path key={i} d={barPath(boxOf(i), 'top', size.barRadius)} className={`superui-chart__fill superui-chart__bar ${slotClass(SINGLE)}`} />
              ) : null
            )}
            <BottomLabels labels={bottomLabels} top={bottom} size={size} flip={flip} />
          </>
        ),
      };
    },
    [key, numbers, counts]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="histogram"
      labels={labels}
      isEmpty={!bins.length}
      slots={[]}
      table={{
        columns: [xName, labels.count],
        rows: bins.map((bin, i) => [nameOf(i), counts.value(bin.count) ?? '']),
      }}
      plot={{
        draw,
        points: [bins.length],
        describe: ({ point }) => {
          const value = withUnit(bins[point].count, counts.value(bins[point].count), unit, labels);
          return { title: nameOf(point), rows: [{ name: '', value }], spoken: `${nameOf(point)}, ${value}` };
        },
        keyKind: 'fill',
        patternId,
      }}
    />
  );
});
