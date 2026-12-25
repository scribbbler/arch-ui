import { useCallback, type ReactNode, type Ref } from 'react';
import {
  bottomHeight,
  BottomLabels,
  createFlip,
  dropTouching,
  fitNames,
  Label,
  lineHeightOf,
  MOST_OF_WIDTH,
  NumbersUpright,
  numbersWidth,
  tickCount,
} from './Axis';
import { ChartFrame, mergeLabels, type ChartBaseProps } from './ChartFrame';
import { foldSeries, toLegend, toSeries, toShares, type ChartColors, type ChartColumns, type ChartRow, type Series } from './data';
import { dateTicks } from './dates';
import { describeSeries } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import type { Drawing, Place } from './Plot';
import { linearScale, niceTicks } from './scales';
import { Dot, round, slotClass, slotFill, usePatternId } from './Slot';
import { widest } from './text';
import type { PlotSize } from './usePlotSize';

export interface LineBaseProps extends ChartBaseProps {
  /** REQUIRED. One object for each point along the chart. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the dates or names along the bottom. Dates can be Date objects, or text such as '2026-03-14' or '2026-03'. */
  x: string;
  /** What to call that column in the table. Defaults to `x`. */
  xName?: string;
  /** REQUIRED. The column with the numbers, or a list for more than one line. */
  y: ChartColumns;
  /** 'scale' colors groups that have an order, up to 5, from light to dark. Defaults to 'category'. */
  colors?: ChartColors;
  /** The time zone of dates with a time, such as 'Europe/Paris'. Defaults to the reader's. */
  timeZone?: string;
}

interface Props extends LineBaseProps {
  frameRef: Ref<HTMLElement>;
  kind: 'line' | 'area';
  layout: 'overlap' | 'stacked' | 'percent';
  startAtZero: boolean;
}

/** The runs of points without a missing one between them. */
function toRuns(values: (number | null)[]): number[][] {
  const runs: number[][] = [];
  values.forEach((value, i) => {
    if (value === null) return;
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === i - 1) run.push(i);
    else runs.push([i]);
  });
  return runs;
}

/** Puts every group on top of the one before. A row with a missing part has no known sum, so all of it is a gap. */
function stack(series: Series[]): { from: number[]; to: (number | null)[] }[] {
  const rows = series[0]?.values.length ?? 0;
  const sums = new Array<number>(rows).fill(0);
  const broken = sums.map((_, row) => series.some(({ values }) => values[row] === null));
  return series.map(({ values }) => {
    const from = [...sums];
    const to = values.map((value, row) => (broken[row] ? null : (sums[row] += value ?? 0)));
    return { from, to };
  });
}

/** Draws LineChart and AreaChart. */
export function LineBase({
  frameRef, kind, layout, startAtZero, data, x, xName = x, y, colors = 'category', timeZone,
  format, unit, locale, labels: ownLabels, ...frame
}: Props) {
  const labels = mergeLabels(ownLabels);
  const numbers = useNumbers(format, locale);
  const zone = useTimeZone(timeZone);
  const patternId = usePatternId();
  const isStacked = layout !== 'overlap';

  const names = readNames(data, x, numbers.locale, zone, true);
  const all = toSeries(data, y, colors).map((item) => ({ ...item, values: names.order.map((row) => item.values[row]) }));
  const series = isStacked ? foldSeries(all, labels.other) : all;
  const shares = layout === 'percent' ? toShares(series) : undefined;
  const drawn = shares ?? series;
  const rows = names.order.length;
  const isAlone = drawn.length === 1;

  const key = JSON.stringify([names.full, names.short, names.dates?.times, drawn, layout, kind, startAtZero]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const radius = size.dotSize / 2;
      const layers = isStacked ? stack(drawn) : drawn.map(({ values }) => ({ from: [] as number[], to: values }));

      /* ─── Numbers ─── */
      let low = Infinity;
      let high = -Infinity;
      for (const { to } of layers)
        for (const value of to) {
          if (value === null) continue;
          low = Math.min(low, value);
          high = Math.max(high, value);
        }
      if (low > high) low = high = 0;
      if (startAtZero) {
        low = Math.min(0, low);
        high = Math.max(0, high);
      }
      const count = tickCount(size);
      const whole = layout !== 'percent' && drawn.every(({ values }) => values.every((value) => value === null || Number.isInteger(value)));
      const axis =
        layout === 'percent'
          ? { values: count < 4 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1], step: 0.25, min: 0, max: 1 }
          : niceTicks(low, high, { count, whole });
      const texts = layout === 'percent' ? axis.values.map(numbers.share) : numbers.axis(axis);

      /* ─── Along the bottom ─── */
      const start = numbersWidth(texts, size);
      const nameSpace = size.width >= 520 && drawn.length > 1 && drawn.length <= 4 ? widest(drawn.map((item) => item.name), size.fontSize) + radius * 3 : 0;
      const top = line / 2;

      const place = (end: number) => {
        const inset = Math.min(radius * 2, (end - start) / 4);
        const [from, to] = [start + inset, end - inset];
        const times = names.dates?.times;
        const time = times && linearScale(times[0], times[rows - 1], from, to);
        const positions = Array.from({ length: rows }, (_, row) =>
          rows === 1 ? (from + to) / 2 : time ? time(times[row]) : from + ((to - from) * row) / (rows - 1)
        );
        let bottomLabels = fitNames(names.short, positions, rows > 1 ? (to - from) / (rows - 1) : to - from, size, false);
        if (names.dates && times && time && rows > 1) {
          /* A few points each have their own date. */
          bottomLabels = dropTouching(names.short, positions, size);
          if (bottomLabels.length < rows) {
            const { detail, timeZone: dateZone, axis: write } = names.dates;
            const most = Math.floor((to - from) / (size.fontSize * 4));
            /* The most round dates that fit. One alone says too little about how long this is. */
            for (let wanted = most; wanted > 1; wanted--) {
              const ticks = dateTicks(times[0], times[rows - 1], wanted, detail, dateZone);
              const fitted = dropTouching(write(ticks.times, ticks.unit), ticks.times.map(time), size);
              if (fitted.length > 1 && fitted.length === ticks.times.length) {
                bottomLabels = fitted;
                break;
              }
            }
          }
        }
        return { positions, bottomLabels };
      };

      let end = size.width;
      let { positions, bottomLabels } = place(end);
      let bottom = Math.max(top, size.height - bottomHeight(bottomLabels, size));
      let scale = linearScale(axis.min, axis.max, bottom, top);

      /* Names at the ends of the lines, if they all end at the same place and well apart. */
      let endNames: { y: number; text: string }[] = [];
      if (nameSpace && nameSpace < size.width * MOST_OF_WIDTH.lineNames && layers.every(({ to }) => to[rows - 1] !== null)) {
        const wanted = layers.map(({ from, to }, i) => {
          const value = to[rows - 1] ?? 0;
          return { y: scale(isStacked ? (value + from[rows - 1]) / 2 : value), text: drawn[i].name };
        });
        const heights = wanted.map((item) => item.y).sort((a, b) => a - b);
        if (heights.every((height, i) => !i || height - heights[i - 1] >= line * 1.2)) {
          end = size.width - nameSpace;
          ({ positions, bottomLabels } = place(end));
          bottom = Math.max(top, size.height - bottomHeight(bottomLabels, size));
          scale = linearScale(axis.min, axis.max, bottom, top);
          endNames = wanted;
        }
      }

      const px = (row: number) => round(flip(positions[row]));
      const py = (value: number) => round(scale(value));
      const zero = py(Math.max(axis.min, Math.min(axis.max, 0)));
      const spacing = rows > 1 ? (positions[rows - 1] - positions[0]) / (rows - 1) : Infinity;
      /* Shapes tell lines apart, so they repeat along a line. On short lines, every point has one. */
      const every = Math.max(1, Math.ceil((spacing >= size.dotSize * 3 ? 1 : size.dotSize * 10) / Math.max(spacing, 0.01)));

      const marks: ReactNode[] = [];
      const dots: ReactNode[] = [];
      layers.forEach(({ from, to }, group) => {
        const { slot, isRest } = drawn[group];
        toRuns(to).forEach((run, part) => {
          const over = `M${run.map((row) => `${px(row)} ${py(to[row] ?? 0)}`).join('L')}`;
          const partKey = `${group}-${part}`;
          if (kind === 'area' && run.length > 1) {
            const under = isStacked
              ? [...run].reverse().map((row) => `L${px(row)} ${py(from[row])}`).join('')
              : `L${px(run[run.length - 1])} ${zero}L${px(run[0])} ${zero}`;
            marks.push(
              <path
                key={`area-${partKey}`}
                d={`${over}${under}Z`}
                className={`${isStacked ? 'superui-chart__fill superui-chart__layer' : 'superui-chart__wash'} ${slotClass(slot)}`}
                fill={isStacked ? slotFill(slot, patternId) : undefined}
              />
            );
          }
          if (run.length > 1 && !isStacked)
            marks.push(
              <path
                key={`line-${partKey}`}
                d={over}
                className={`superui-chart__line superui-chart__line--${slot.index} ${slotClass(slot)}${isRest ? ' superui-chart__line--rest' : ''}`}
              />
            );
          for (const row of run) {
            const isEnd = row === rows - 1;
            /* A point with a gap on both sides has no line, so it needs a dot. */
            const isLone = run.length === 1;
            const isMarked = !isStacked && !isRest && (isAlone ? isEnd : isEnd || row % every === 0);
            if (isLone || isMarked)
              dots.push(<Dot key={`${group}-${row}`} slot={slot} x={px(row)} y={py(to[row] ?? 0)} r={isLone || !isAlone ? radius * 0.9 : radius} />);
          }
        });
      });

      const isKnown = (row: number, group: number) => layers[group].to[row] !== null;
      const heightOf = ({ point, group }: Place) => {
        const value = layers[group]?.to[point];
        return value === null || value === undefined ? (top + bottom) / 2 : scale(value);
      };
      return {
        height: size.height,
        at: (at) => ({ x: flip(positions[at.point]), y: heightOf(at), reach: radius }),
        find: (mouseX, mouseY) => {
          if (!rows) return null;
          const along = flip(mouseX);
          let point = 0;
          for (let row = 1; row < rows; row++) if (Math.abs(positions[row] - along) < Math.abs(positions[point] - along)) point = row;
          const known = drawn.map((_, group) => group).filter((group) => isKnown(point, group));
          const far = (group: number) => Math.abs(heightOf({ point, group }) - mouseY);
          /* In a stack, the layer under the pointer. Otherwise, the nearest line. */
          const inside = isStacked ? known.find((group) => scale(layers[group].to[point] ?? 0) <= mouseY) : undefined;
          return { point, group: inside ?? known.sort((a, b) => far(a) - far(b))[0] ?? 0 };
        },
        highlight: ({ point, group }) => (
          <>
            <path d={`M${px(point)} ${round(top)}V${round(bottom)}`} className="superui-chart__pointer" />
            {layers.map(({ to }, i) =>
              to[point] === null || (drawn[i].isRest && i !== group) ? null : (
                <Dot
                  key={i}
                  slot={drawn[i].slot}
                  x={px(point)}
                  y={py(to[point])}
                  r={i === group ? radius * 1.35 : radius * 0.9}
                  className={i === group ? 'superui-chart__dot--active' : undefined}
                />
              )
            )}
          </>
        ),
        hasNames: endNames.length > 0,
        marks: (
          <>
            <NumbersUpright ticks={axis.values} texts={texts} scale={scale} start={start} end={end} size={size} flip={flip} />
            {marks}
            {isStacked && <path d={`M${round(flip(start))} ${zero}H${round(flip(end))}`} className="superui-chart__baseline" />}
            {dots}
            {endNames.map(({ y: height, text }) => (
              <Label key={text} x={end + radius} y={height} text={text} size={size} flip={flip} anchor="start" className="superui-chart__label superui-chart__label--end" />
            ))}
            <BottomLabels labels={bottomLabels} top={size.height - bottomHeight(bottomLabels, size)} size={size} flip={flip} />
          </>
        ),
      };
    },
    [key, numbers, patternId]
  );

  return (
    <ChartFrame
      {...frame}
      ref={frameRef}
      kind={kind}
      labels={labels}
      isEmpty={!all.some((item) => item.values.some((value) => value !== null))}
      slots={isStacked ? series.map((item) => item.slot) : []}
      legend={toLegend(series, labels.other)}
      table={{
        columns: [xName, ...all.map((item) => item.name)],
        rows: names.full.map((name, row) => [name, ...all.map((item) => numbers.value(item.values[row]) ?? labels.noData)]),
      }}
      plot={{
        draw,
        points: series.map(() => rows),
        describe: (place) =>
          describeSeries({ place, title: names.full[place.point], series, numbers, unit, labels, shares, hasTotal: layout === 'stacked' }),
        keyKind: isStacked ? 'fill' : 'line',
        patternId,
      }}
    />
  );
}
