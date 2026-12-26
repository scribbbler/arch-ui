import { forwardRef, useCallback } from 'react';
import {
  bottomHeight,
  BottomLabels,
  createFlip,
  fitNumbers,
  Label,
  labelSpace,
  lineHeightOf,
  NumbersUpright,
  numbersWidth,
  tickCount,
} from './Axis';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { readCell, readText, toHeading, toLegend, toNumber, toSeries, type ChartRow } from './data';
import { useNumbers, type ChartNumberFormat } from './format';
import type { Drawing } from './Plot';
import { linearScale, niceTicks } from './scales';
import { Dot, round, usePatternId } from './Slot';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface ScatterChartProps extends Omit<ChartBaseProps, 'unit' | 'format'> {
  /** REQUIRED. One object for each dot. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the numbers along the bottom. */
  x: string;
  /** What those numbers are. Shown on the chart. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The column with the numbers up the side. */
  y: string;
  /** What those numbers are. Shown on the chart. Defaults to `y`, with a capital letter. */
  yName?: string;
  /** Turns the dots into bubbles: the column whose numbers set their size. */
  bubble?: string;
  /** What those numbers are. Defaults to `bubble`, with a capital letter. */
  bubbleName?: string;
  /** The column that puts dots into groups, such as a type of clay. */
  group?: string;
  /** The column with the name of each dot. */
  name?: string;
  /** How to write the numbers along the bottom. */
  xFormat?: ChartNumberFormat;
  /** How to write the numbers up the side. */
  yFormat?: ChartNumberFormat;
  /** How to write the numbers behind the size of a bubble. */
  bubbleFormat?: ChartNumberFormat;
}

interface Item {
  x: number;
  y: number;
  /** null when this chart has bubbles and the row has no size. */
  amount: number | null;
  name: string;
  row: number;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * ScatterChart
 *
 * Shows whether two numbers go together. With `bubble`, the size of each dot
 * shows a third.
 *
 * @example
 * <ScatterChart
 *   title="Firing time and temperature"
 *   summary="Hotter firings take longer."
 *   data={[{ temperature: 1000, hours: 8 }, { temperature: 1220, hours: 11 }]}
 *   x="temperature"
 *   y="hours"
 * />
 */
export const ScatterChart = forwardRef<HTMLElement, ScatterChartProps>(function ScatterChart(
  {
    data, x, xName = toHeading(x), y, yName = toHeading(y), bubble, bubbleName = bubble && toHeading(bubble), group, name, xFormat, yFormat, bubbleFormat,
    locale, labels: ownLabels, ...frame
  },
  ref
) {
  const labels = useChartWords(ownLabels);
  const xNumbers = useNumbers(xFormat, locale);
  const yNumbers = useNumbers(yFormat, locale);
  const bubbleNumbers = useNumbers(bubbleFormat, locale);
  const patternId = usePatternId();

  const rows = data.map((row, i) => ({
    x: toNumber(readCell(row, x)),
    y: toNumber(readCell(row, y)),
    amount: bubble ? toNumber(readCell(row, bubble)) : null,
    name: name ? readText(row, name) : '',
    group: group ? readText(row, group) : '',
    row: i,
  }));
  /* Not [...new Set()]: some builds compile that to code that doesn't work. */
  const groupNames = group ? Array.from(new Set(rows.map((row) => row.group))) : [''];
  const series = toSeries([], groupNames);
  /* A dot needs both numbers, and a bubble also its size. The table still lists the rest. */
  const groups: Item[][] = groupNames.map((groupName) =>
    rows
      .flatMap(({ x: px, y: py, ...row }) =>
        row.group === groupName && px !== null && py !== null && (!bubble || (row.amount !== null && row.amount >= 0))
          ? [{ x: px, y: py, amount: row.amount, name: row.name, row: row.row }]
          : []
      )
      .sort((a, b) => a.x - b.x || a.y - b.y)
  );

  const key = JSON.stringify([groups, groupNames, bubble, xName, yName]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const items = groups.flat();
      const ends = (read: (item: Item) => number) =>
        items.reduce(([min, max], item) => [Math.min(min, read(item)), Math.max(max, read(item))], [Infinity, -Infinity]);
      const spread = ([min, max]: number[]) => (min > max ? [0, 1] : min === max ? [min - (Math.abs(min) * 0.1 || 1), max + (Math.abs(max) * 0.1 || 1)] : [min, max]);
      /* A bubble at the edge needs room for all of it. */
      const widen = ([min, max]: number[]) => (bubble ? [min - (max - min) * 0.08, max + (max - min) * 0.08] : [min, max]);
      const [left, right] = widen(spread(ends((item) => item.x)));
      const [low, high] = widen(spread(ends((item) => item.y)));

      const yAxis = niceTicks(low, high, { count: tickCount(size) });
      const yTexts = yNumbers.axis(yAxis);
      const start = numbersWidth(yTexts, size);
      const end = size.width - size.fontSize;
      const xAxis = niceTicks(left, right, { count: Math.max(2, Math.floor((end - start) / 90)) });
      const toX = linearScale(xAxis.min, xAxis.max, start, end);
      const bottomLabels = fitNumbers(xNumbers.axis(xAxis), xAxis.values.map(toX), size);
      const under = bottomHeight(bottomLabels, size);
      const top = line * 1.75;
      const bottom = Math.max(top, size.height - under - line - labelSpace(size) / 2);
      const toY = linearScale(yAxis.min, yAxis.max, bottom, top);

      const smallest = size.dotSize / 2;
      const largest = Math.max(smallest, Math.min(size.width / 16, (bottom - top) / 7, smallest * 7));
      const most = items.reduce((max, item) => Math.max(max, item.amount ?? 0), 0);
      /* People compare the area of a circle, not how wide it is. */
      const radiusOf = ({ amount }: Item) =>
        amount === null ? smallest * 1.1 : Math.max(smallest * 0.75, Math.sqrt(most ? amount / most : 0) * largest);

      const drawn = groups
        .flatMap((list, groupIndex) => list.map((item, point) => ({ item, point, group: groupIndex, r: radiusOf(item) })))
        /* Small bubbles go on top of large ones. */
        .sort((a, b) => b.r - a.r);
      const placeOf = (item: Item) => ({ x: flip(toX(item.x)), y: toY(item.y) });

      return {
        height: size.height,
        at: ({ point, group: at }) => ({ ...placeOf(groups[at][point]), reach: radiusOf(groups[at][point]) }),
        find: (px, py) => {
          let best: { point: number; group: number } | null = null;
          /* A finger or a shaky hand doesn't have to hit the dot itself. */
          let nearest = size.fontSize * 2;
          for (const { item, point, group: at, r } of drawn) {
            const place = placeOf(item);
            const distance = Math.hypot(place.x - px, place.y - py) - r;
            const far = distance < 0 ? distance / r - 1 : distance;
            if (far < nearest) {
              nearest = far;
              best = { point, group: at };
            }
          }
          return best;
        },
        highlight: ({ point, group: at }) => {
          const item = groups[at][point];
          const place = placeOf(item);
          return (
            <>
              <path d={`M${round(flip(start))} ${round(place.y)}H${round(place.x)}V${round(bottom)}`} className="superui-chart__pointer" />
              <Dot slot={series[at].slot} {...place} r={radiusOf(item) + size.gap} bubble={bubble ? patternId : undefined} className="superui-chart__dot--active" />
            </>
          );
        },
        marks: (
          <>
            <Label x={0} y={line / 2} text={yName} size={size} flip={flip} anchor="start" className="superui-chart__label superui-chart__label--axis" />
            <Label x={end} y={size.height - line / 2} text={xName} size={size} flip={flip} anchor="end" className="superui-chart__label superui-chart__label--axis" />
            {xAxis.values.map((tick) => (
              <path key={tick} d={`M${round(flip(toX(tick)))} ${round(top)}V${round(bottom)}`} className="superui-chart__grid" />
            ))}
            <NumbersUpright ticks={yAxis.values} texts={yTexts} scale={toY} start={start} end={end} size={size} flip={flip} />
            <path d={`M${round(flip(start))} ${round(top)}V${round(bottom)}H${round(flip(end))}`} className="superui-chart__axis" />
            {drawn.map(({ item, group: at, r }) => (
              <Dot
                key={item.row}
                slot={series[at].slot}
                {...placeOf(item)}
                r={r}
                bubble={bubble ? patternId : undefined}
              />
            ))}
            <BottomLabels labels={bottomLabels} top={bottom} size={size} flip={flip} />
          </>
        ),
      };
    },
    [key, xNumbers, yNumbers, patternId]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="scatter"
      labels={labels}
      isEmpty={!groups.some((list) => list.length)}
      slots={bubble ? series.map((item) => item.slot) : []}
      legend={toLegend(series, labels.other)}
      note={bubbleName ? labels.dotSize(bubbleName) : undefined}
      table={{
        columns: [name ?? labels.dot, ...(group ? [toHeading(group)] : []), xName, yName, ...(bubbleName ? [bubbleName] : [])],
        rows: rows.map((row, i) => [
          row.name || String(i + 1),
          ...(group ? [row.group] : []),
          xNumbers.value(row.x) ?? labels.noData,
          yNumbers.value(row.y) ?? labels.noData,
          ...(bubble ? [bubbleNumbers.value(row.amount) ?? labels.noData] : []),
        ]),
      }}
      plot={{
        draw,
        points: groups.map((list) => list.length),
        /* The dot nearest along the bottom, because groups can have different numbers of dots. */
        toGroup: (place, to) => {
          const from = groups[place.group][place.point].x;
          return groups[to].reduce((best, item, i) => (Math.abs(item.x - from) < Math.abs(groups[to][best].x - from) ? i : best), 0);
        },
        describe: ({ point, group: at }) => {
          const item = groups[at][point];
          const facts = [
            { name: xName, value: xNumbers.value(item.x) ?? '' },
            { name: yName, value: yNumbers.value(item.y) ?? '' },
            ...(bubbleName ? [{ name: bubbleName, value: bubbleNumbers.value(item.amount) ?? '' }] : []),
          ];
          const title = [item.name, groupNames[at]].filter(Boolean).join(', ');
          return {
            title,
            rows: facts,
            spoken: [title, ...facts.map((fact) => `${fact.name} ${fact.value}`)].filter(Boolean).join(', '),
          };
        },
        keyKind: bubble ? 'bubble' : 'dot',
        patternId,
      }}
    />
  );
});
