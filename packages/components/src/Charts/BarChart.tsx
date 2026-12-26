import { forwardRef, useCallback } from 'react';
import {
  barPath,
  bottomHeight,
  BottomLabels,
  type Box,
  createFlip,
  type Edge,
  fitNames,
  fitNumbers,
  fitValues,
  Label,
  labelSpace,
  lineHeightOf,
  MOST_OF_WIDTH,
  NumbersUpright,
  numbersWidth,
  tickCount,
} from './Axis';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { foldSeries, toHeading, toLegend, toSeries, toShares, type ChartColors, type ChartColumns, type ChartRow } from './data';
import { describeSeries } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import type { Drawing, Place } from './Plot';
import { linearScale, niceTicks } from './scales';
import { round, slotClass, slotFill, usePatternId, type Slot } from './Slot';
import { widest, wrap } from './text';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type BarChartLayout = 'grouped' | 'stacked' | 'percent';
export type BarChartDirection = 'upright' | 'sideways';
export type BarChartOrder = 'data' | 'most-first' | 'least-first';

export interface BarChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each bar or group of bars. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the names under the bars. */
  x: string;
  /** What to call the names in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The column with the numbers, or a list for more than one group. */
  y: ChartColumns;
  /** With more than one group: side by side, on top of each other, or as shares of 100%. Defaults to 'grouped'. */
  layout?: BarChartLayout;
  /** 'sideways' leaves room for long names. Defaults to 'upright'. */
  direction?: BarChartDirection;
  /** Which bar comes first. Defaults to 'data': the order of your rows. */
  order?: BarChartOrder;
  /** 'scale' colors groups that have an order, up to 5, from light to dark. Defaults to 'category'. */
  colors?: ChartColors;
  /** Writes the number at the end of each bar. By default, when there is one group and every number fits. */
  showValues?: boolean;
  /** The time zone of dates with a time, such as 'Europe/Paris'. Defaults to the reader's. */
  timeZone?: string;
}

interface Bar extends Box {
  place: Place;
  end: Edge | null;
  slot: Slot;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * BarChart
 *
 * Compares amounts. Bars always start at zero.
 *
 * @example
 * <BarChart
 *   title="Classes booked"
 *   summary="Wheel throwing is the most popular class."
 *   data={[{ class: 'Wheel throwing', bookings: 42 }, { class: 'Glazing', bookings: 18 }]}
 *   x="class"
 *   y="bookings"
 * />
 */
export const BarChart = forwardRef<HTMLElement, BarChartProps>(function BarChart(
  {
    data, x, xName = toHeading(x), y, layout = 'grouped', direction = 'upright', order = 'data', colors = 'category', showValues,
    format, unit, locale, timeZone, labels: ownLabels, ...frame
  },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  const zone = useTimeZone(timeZone);
  const patternId = usePatternId();
  const isSideways = direction === 'sideways';
  const isGrouped = layout === 'grouped';

  const all = toSeries(data, y, colors);
  const names = readNames(data, x, numbers.locale, zone, false);
  if (order !== 'data') {
    const sum = (row: number) =>
      all.reduce<number | null>((total, { values }) => (values[row] === null ? total : (total ?? 0) + (values[row] ?? 0)), null);
    const sign = order === 'most-first' ? -1 : 1;
    const places = names.order.map((row, i) => ({ i, value: sum(row) }));
    /* Rows without a number go last, both ways. */
    places.sort((a, b) =>
      a.value === null || b.value === null ? Number(a.value === null) - Number(b.value === null) : sign * (a.value - b.value)
    );
    names.full = places.map(({ i }) => names.full[i]);
    names.short = places.map(({ i }) => names.short[i]);
    names.order = places.map(({ i }) => names.order[i]);
  }
  const rows = names.order.length;
  const sorted = all.map((item) => ({ ...item, values: names.order.map((row) => item.values[row]) }));
  const series = isGrouped ? sorted : foldSeries(sorted, labels.other);
  const shares = layout === 'percent' ? toShares(series) : undefined;
  const drawn = shares ?? series;

  /* Only what the picture depends on, so moving the pointer does not draw it again. */
  const key = JSON.stringify([names.short, drawn, layout, direction, showValues, Boolean(names.dates)]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const isStacked = layout !== 'grouped';

      /* ─── How far the bars reach ─── */
      let low = 0;
      let high = 0;
      for (let row = 0; row < rows; row++) {
        let up = 0;
        let down = 0;
        for (const { values } of drawn) {
          const value = values[row] ?? 0;
          if (!isStacked) {
            low = Math.min(low, value);
            high = Math.max(high, value);
          } else if (value > 0) up += value;
          else down += value;
        }
        low = Math.min(low, down);
        high = Math.max(high, up);
      }
      const whole = layout !== 'percent' && drawn.every(({ values }) => values.every((value) => value === null || Number.isInteger(value)));
      const writeAxis = (count: number) => {
        const ticks =
          layout === 'percent'
            ? { values: count < 4 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1], step: 0.25, min: 0, max: 1 }
            : niceTicks(low, high, { count, whole });
        return { ...ticks, texts: layout === 'percent' ? ticks.values.map(numbers.share) : numbers.axis(ticks) };
      };
      const valueTexts = drawn.length === 1 && layout !== 'percent' ? drawn[0].values.map((value) => (value === null ? '' : numbers.short(value))) : [];
      const valueWidth = widest(valueTexts, size.fontSize) + labelSpace(size);

      const bars: Bar[] = [];
      const anchors = new Map<string, { x: number; y: number; reach: number }>();
      const groups = isStacked ? 1 : drawn.length;

      /** Works out the bars of one row. `cross` is the start of its band, and `band` how wide it is. */
      const addRow = (row: number, cross: number, band: number, scale: (value: number) => number) => {
        const space = Math.min(band * 0.3, groups > 1 ? size.fontSize * 2 : band);
        const gap = groups > 1 && (band - space) / groups > size.gap * 3 ? size.gap : 0;
        const thick = Math.max(0.5, Math.min(size.barMax, (band - space - gap * (groups - 1)) / groups));
        const used = thick * groups + gap * (groups - 1);
        let up = 0;
        let down = 0;
        const lastUp = drawn.reduce((last, { values }, i) => ((values[row] ?? 0) > 0 ? i : last), -1);
        const lastDown = drawn.reduce((last, { values }, i) => ((values[row] ?? 0) < 0 ? i : last), -1);
        drawn.forEach(({ values, slot }, group) => {
          const value = values[row];
          const from = isStacked ? ((value ?? 0) < 0 ? down : up) : 0;
          const to = from + (value ?? 0);
          if (isStacked && value) {
            if (value < 0) down = to;
            else up = to;
          }
          const side = cross + (band - used) / 2 + (isStacked ? 0 : group * (thick + gap));
          const [a, b] = [scale(from), scale(to)];
          /* A stack keeps a gap between its parts, unless a part is too thin to give any away. */
          const isLast = !isStacked || group === (to < 0 ? lastDown : lastUp);
          const length = Math.abs(b - a);
          const shown = isLast || length < size.gap * 2 ? Math.max(length, value ? 1 : 0) : length - size.gap;
          const start = b > a ? a : a - shown;
          const box = isSideways
            ? { x: flip(start) - (size.isRtl ? shown : 0), y: side, width: shown, height: thick }
            : { x: flip(side) - (size.isRtl ? thick : 0), y: start, width: thick, height: shown };
          const isUp = (value ?? 0) >= 0;
          const end: Edge = isSideways ? (isUp === size.isRtl ? 'left' : 'right') : isUp ? 'top' : 'bottom';
          if (value) bars.push({ ...box, place: { point: row, group }, end: isLast ? end : null, slot });
          const middle = side + thick / 2;
          anchors.set(`${row}-${group}`, isSideways ? { x: flip(b), y: middle, reach: valueTexts.length ? valueWidth : 0 } : { x: flip(middle), y: b, reach: thick / 2 });
        });
        return thick;
      };

      const at = ({ point, group }: Place) => anchors.get(`${point}-${group}`) ?? { x: 0, y: 0, reach: 0 };
      /** The part of a row nearest to the pointer. */
      const nearest = (row: number, position: { x: number; y: number }): Place => {
        const mine = bars.filter((bar) => bar.place.point === row);
        const far = (bar: Bar) =>
          isStacked === isSideways
            ? Math.max(bar.x - position.x, position.x - bar.x - bar.width, 0)
            : Math.max(bar.y - position.y, position.y - bar.y - bar.height, 0);
        if (isStacked) return mine.sort((a, b) => far(a) - far(b))[0]?.place ?? { point: row, group: 0 };
        /* Side by side, a missing bar still has its place. */
        const along = isSideways ? 'y' : 'x';
        const list = drawn.map((_, group) => ({ point: row, group }));
        return list.sort((a, b) => Math.abs(at(a)[along] - position[along]) - Math.abs(at(b)[along] - position[along]))[0];
      };

      const paint = (thick: number) =>
        bars.map((bar) => (
          <path
            key={`${bar.place.point}-${bar.place.group}`}
            d={barPath(bar, bar.end, Math.min(size.barRadius, thick / 2))}
            className={`superui-chart__fill superui-chart__bar ${slotClass(bar.slot)}`}
            fill={slotFill(bar.slot, patternId)}
          />
        ));

      /* ─── Sideways ─── */
      if (isSideways) {
        const nameWidth = Math.min(widest(names.short, size.fontSize), size.width * MOST_OF_WIDTH.barNames);
        const start = nameWidth + labelSpace(size) * 1.5;
        const fitsValues = drawn.length === 1 && valueTexts.length > 0 && start + valueWidth * 2 < size.width;
        const hasValues = (showValues ?? true) && fitsValues;
        const room = hasValues ? valueWidth : size.fontSize;
        const from = start + (hasValues && low < 0 ? valueWidth : 0);
        const to = Math.max(from + 1, size.width - room);
        const axis = writeAxis(Math.max(2, Math.floor((to - from) / 90)));
        /* With a number on every bar, round numbers on an axis only add clutter. */
        const domain = hasValues ? { min: low, max: high || (low ? 0 : 1) } : axis;
        const scale = linearScale(domain.min, domain.max, from, to);
        const band = Math.max(size.rowSize, isGrouped ? drawn.length * (size.fontSize + size.gap) + size.fontSize : 0);
        const height = band * rows + (hasValues ? 0 : line + labelSpace(size));
        let thick = 0;
        for (let row = 0; row < rows; row++) thick = addRow(row, row * band, isStacked || groups === 1 ? Math.min(band, size.rowSize) : band, scale);
        const bottom = band * rows;
        const lines = hasValues ? [0] : axis.values;
        const texts = hasValues ? [] : fitNumbers(axis.texts, axis.values.map(scale), size);
        return {
          height,
          at,
          find: (px, py) => {
            const row = Math.floor(py / band);
            return row >= 0 && row < rows ? nearest(row, { x: px, y: py }) : null;
          },
          highlight: ({ point }) => (
            <rect x={0} y={point * band} width={size.width} height={band} className="superui-chart__band" />
          ),
          marks: (
            <>
              {lines.map((tick) => (
                <path key={tick} d={`M${flip(scale(tick))} 0V${bottom}`} className={tick === 0 ? 'superui-chart__baseline' : 'superui-chart__grid'} />
              ))}
              <BottomLabels labels={texts} top={bottom} size={size} flip={flip} />
              {names.short.map((name, row) => {
                const texts = wrap(name, nameWidth + 1, size.fontSize);
                return texts.map((text, i) => (
                  <Label
                    key={`${row}-${i}`}
                    x={nameWidth}
                    y={band * (row + 0.5) + line * (i - (texts.length - 1) / 2)}
                    text={text}
                    size={size}
                    flip={flip}
                    anchor="end"
                    className="superui-chart__label superui-chart__label--name"
                  />
                ));
              })}
              {paint(thick)}
              {hasValues &&
                valueTexts.map((text, row) => {
                  const isBelow = (drawn[0].values[row] ?? 0) < 0;
                  const position = scale(drawn[0].values[row] ?? 0) + (isBelow ? -1 : 1) * labelSpace(size);
                  return (
                    <Label
                      key={row}
                      x={position}
                      y={band * (row + 0.5)}
                      text={text || labels.noData}
                      size={size}
                      flip={flip}
                      anchor={isBelow ? 'end' : 'start'}
                      className={`superui-chart__label superui-chart__label--${text ? 'value' : 'missing'}`}
                    />
                  );
                })}
            </>
          ),
        };
      }

      /* ─── Upright ─── */
      const axis = writeAxis(tickCount(size));
      const start = numbersWidth(axis.texts, size);
      const band = Math.max(0.01, (size.width - start) / Math.max(1, rows));
      const centers = names.short.map((_, row) => start + band * (row + 0.5));
      const bottomLabels = fitNames(names.short, centers, band, size, Boolean(names.dates));
      const hasValues =
        showValues !== false && drawn.length === 1 && valueTexts.length > 0 && valueWidth <= band && (showValues ?? rows <= 12);
      const plain = { top: line / 2, bottom: Math.max(line, size.height - bottomHeight(bottomLabels, size)) };
      const { top, bottom } = hasValues
        ? fitValues(drawn[0].values.map((value) => value ?? 0), axis, plain.top, plain.bottom, size)
        : plain;
      const scale = linearScale(axis.min, axis.max, bottom, top);
      let thick = 0;
      for (let row = 0; row < rows; row++) thick = addRow(row, start + band * row, band, scale);
      return {
        height: size.height,
        at,
        find: (px, py) => {
          const row = Math.floor((flip(px) - start) / band);
          return row >= 0 && row < rows ? nearest(row, { x: px, y: py }) : null;
        },
        highlight: ({ point }) => {
          const wide = Math.min(band, Math.max(thick * groups + size.gap * groups + size.fontSize, size.fontSize));
          return (
            <rect
              x={round(flip(centers[point]) - wide / 2)}
              y={0}
              width={round(wide)}
              height={round(plain.bottom)}
              className="superui-chart__band"
            />
          );
        },
        marks: (
          <>
            <NumbersUpright ticks={axis.values} texts={axis.texts} scale={scale} start={start} end={size.width} size={size} flip={flip} />
            {paint(thick)}
            {low < 0 && <path d={`M${flip(start)} ${round(scale(0))}H${flip(size.width)}`} className="superui-chart__baseline" />}
            {hasValues &&
              valueTexts.map((text, row) => {
                const value = drawn[0].values[row] ?? 0;
                return (
                  <Label
                    key={row}
                    x={centers[row]}
                    y={scale(value) + (value < 0 ? 1 : -1) * (line / 2 + size.gap)}
                    text={text}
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
    [key, numbers, patternId, labels.noData]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="bar"
      labels={labels}
      isEmpty={!all.some((item) => item.values.some((value) => value !== null))}
      slots={series.map((item) => item.slot)}
      legend={toLegend(series, labels.other)}
      table={{
        columns: [xName, ...all.map((item) => item.name)],
        rows: names.order.map((row, i) => [names.full[i], ...all.map((item) => numbers.value(item.values[row]) ?? labels.noData)]),
      }}
      plot={{
        draw,
        points: series.map(() => rows),
        describe: (place) =>
          describeSeries({ place, title: names.full[place.point], series, numbers, unit, labels, shares, hasTotal: layout === 'stacked' }),
        keyKind: 'fill',
        patternId,
      }}
    />
  );
});
