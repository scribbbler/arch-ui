import { forwardRef, useCallback } from 'react';
import { placeAlong } from './along';
import { bottomHeight, BottomLabels, createFlip, Label, labelSpace, lineHeightOf } from './Axis';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { toHeading, toLegend, toRuns, toSeries, type ChartColumns, type ChartRow } from './data';
import { withUnit } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import type { Drawing, Place } from './Plot';
import { toPlaces, type RankingOrder } from './ranks';
import { Dot, round, slotClass, usePatternId } from './Slot';
import { shorten, textWidth, widest } from './text';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface RankingChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each moment along the chart. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the dates or names along the bottom. Dates can be Date objects, or text such as '2026-03-14' or '2026-03'. */
  x: string;
  /** What to call that column in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The columns to rank against each other. */
  y: ChartColumns;
  /** Who is number 1: 'most-first' for the highest number, 'least-first' for the lowest, such as the fastest time. 'given' if your numbers are places already. Defaults to 'most-first'. */
  order?: RankingOrder;
  /** The time zone of dates with a time, such as 'Europe/Paris'. Defaults to the reader's. */
  timeZone?: string;
}

/** Names at both ends leave at least this share of the picture for the lines. */
const MOST_FOR_NAMES = 0.27;
/** After this many places, the rows get closer together and the chart stays as tall. */
const MOST_ROWS = 20;
/** After this many rows, the details would cover the chart. */
const MOST_DETAILS = 12;

/** Moves names down so that none covers another. Null if they run out of the picture. */
function spreadOut(wanted: { y: number; group: number }[], line: number, bottom: number): { y: number; group: number }[] | null {
  let end = -Infinity;
  const placed = [...wanted]
    .sort((a, b) => a.y - b.y || a.group - b.group)
    .map(({ y, group }) => {
      end = Math.max(y, end + line);
      return { y: end, group };
    });
  return end > bottom + line ? null : placed;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * RankingChart
 *
 * Shows how places in a ranking change over time. Number 1 is at the top.
 * Pass the numbers behind the ranking, and the chart works out the places.
 *
 * @example
 * <RankingChart
 *   title="Most popular classes"
 *   summary="Hand building passed wheel throwing in March."
 *   data={[
 *     { month: '2026-01', wheel: 30, hand: 22, glazing: 12 },
 *     { month: '2026-02', wheel: 34, hand: 31, glazing: 15 },
 *     { month: '2026-03', wheel: 33, hand: 38, glazing: 14 },
 *   ]}
 *   x="month"
 *   y={[
 *     { key: 'wheel', name: 'Wheel throwing' },
 *     { key: 'hand', name: 'Hand building' },
 *     { key: 'glazing', name: 'Glazing' },
 *   ]}
 *   unit="bookings"
 * />
 */
export const RankingChart = forwardRef<HTMLElement, RankingChartProps>(function RankingChart(
  { data, x, xName = toHeading(x), y, order = 'most-first', timeZone, format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  /* Places are plain numbers, also when the amounts are money. */
  const plain = useNumbers(undefined, locale);
  const zone = useTimeZone(timeZone);
  const patternId = usePatternId();

  const names = readNames(data, x, numbers.locale, zone, true);
  const series = toSeries(data, y).map((item) => ({ ...item, values: names.order.map((row) => item.values[row]) }));
  const places = toPlaces(series.map((item) => item.values), order);
  const rows = names.order.length;
  const lowest = Math.max(1, ...places.map((list) => list.reduce<number>((most, place) => Math.max(most, place ?? 0), 0)));

  const isTied = (row: number, group: number) => places.some((list, i) => i !== group && list[row] !== null && list[row] === places[group][row]);
  const writePlace = (row: number, group: number) => {
    const place = places[group][row];
    if (place === null) return labels.noData;
    const text = plain.value(place) ?? '';
    return isTied(row, group) ? labels.tied(text) : text;
  };
  const writeAll = (row: number, group: number, hasUnit = false) => {
    const text = writePlace(row, group);
    const amount = series[group].values[row];
    return order === 'given' || places[group][row] === null ? text : `${text} (${withUnit(amount, numbers.value(amount), hasUnit ? unit : undefined, labels)})`;
  };

  const key = JSON.stringify([names.full, names.short, names.dates?.times, series, places]);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const radius = size.dotSize / 2;
      const tieHeight = Math.round(line * 1.1);

      /* ─── Names at both ends ─── */
      const texts = Array.from({ length: lowest }, (_, i) => plain.value(i + 1) ?? '');
      const start = widest(texts, size.fontSize) + labelSpace(size);
      const allNames = widest(series.map((item) => item.name), size.fontSize);
      const nameRoom = series.length > 1 ? Math.min(allNames, size.width * MOST_FOR_NAMES) : 0;
      const side = nameRoom ? nameRoom + radius * 3 : radius * 2;
      const [from, to] = [start + side, size.width - side];
      const { positions, bottomLabels } = placeAlong(names, from, to, size);

      /* ─── Places from top to bottom ─── */
      const under = bottomHeight(bottomLabels, size);
      const height = Math.max(size.height, Math.min(lowest, MOST_ROWS) * line * 1.5 + under);
      /* Half a mark, with its edge, so that nothing leaves the picture. */
      const top = tieHeight / 2 + size.gap;
      const bottom = height - under - tieHeight / 2 - size.gap;
      const rowHeight = lowest > 1 ? (bottom - top) / (lowest - 1) : 0;
      const sharing = (row: number, place: number) => places.flatMap((list, i) => (list[row] === place ? [i] : []));
      const heightOf = (row: number, group: number): number | null => {
        const place = places[group][row];
        if (place === null) return null;
        /* Lines that share a place end in one mark, a little apart, so that each still shows when they run on together. */
        const same = sharing(row, place);
        const nudge = Math.min(size.gap * 1.5, (tieHeight * 0.7) / Math.max(1, same.length - 1));
        return top + (place - 1) * rowHeight + (same.indexOf(group) - (same.length - 1) / 2) * nudge;
      };
      const heights = series.map((_, group) => positions.map((__, row) => heightOf(row, group)));
      const px = (row: number) => round(flip(positions[row]));

      const namesAt = (row: number) =>
        nameRoom && rowHeight * 1.05 >= line
          ? spreadOut(series.flatMap((_, group) => (places[group][row] === null ? [] : [{ y: top + ((places[group][row] ?? 1) - 1) * rowHeight, group }])), line, bottom)
          : null;
      const ends = [
        { list: namesAt(0) ?? [], x: from - radius * 2.5, anchor: 'end' as const },
        ...(rows > 1 ? [{ list: namesAt(rows - 1) ?? [], x: to + radius * 2.5, anchor: 'start' as const }] : []),
      ];
      const isNamed = (group: number) =>
        textWidth(series[group].name, size.fontSize) <= nameRoom + 1 && ends.some(({ list }) => list.some((item) => item.group === group));

      const every = Math.max(1, Math.ceil(line / Math.max(rowHeight, 0.01)));
      const lineOf = (group: number) =>
        toRuns(heights[group])
          .filter((run) => run.length > 1)
          .map((run) =>
            run
              .map((row, i) => {
                const at = `${px(row)} ${round(heights[group][row] ?? 0)}`;
                if (!i) return `M${at}`;
                const middle = round((px(run[i - 1]) + px(row)) / 2);
                return `C${middle} ${round(heights[group][run[i - 1]] ?? 0)} ${middle} ${round(heights[group][row] ?? 0)} ${at}`;
              })
              .join('')
          )
          .join('');

      /* On a crowded chart, dots would hide the lines. The ends of a line always have one. */
      const spacing = rows > 1 ? (positions[rows - 1] - positions[0]) / (rows - 1) : Infinity;
      const step = Math.max(1, Math.ceil((size.dotSize * 2) / Math.max(spacing, 0.01)));
      const dotsOf = (group: number) =>
        toRuns(heights[group]).flatMap((run) => run.filter((row, i) => !isTied(row, group) && (i === 0 || i === run.length - 1 || row % step === 0)));

      /* One mark for everyone in a place, with how many they are. Their names are in the details. */
      const tieMark = (row: number, place: number, isActive = false) => {
        const text = plain.value(sharing(row, place).length) ?? '';
        const hasText = Math.min(rowHeight || Infinity, spacing) >= line;
        const tall = hasText ? tieHeight : size.dotSize;
        const wide = hasText ? Math.max(tall, textWidth(text, size.fontSize) + size.fontSize * 0.7) : tall;
        const y = top + (place - 1) * rowHeight;
        return (
          <g key={`${row}-${place}`}>
            <rect
              x={round(px(row) - wide / 2)}
              y={round(y - tall / 2)}
              width={round(wide)}
              height={tall}
              rx={tall / 2}
              className={`superui-chart__tie${isActive ? ' superui-chart__tie--active' : ''}`}
            />
            {hasText && <Label x={positions[row]} y={y} text={text} size={size} flip={flip} className="superui-chart__label superui-chart__label--tie" />}
          </g>
        );
      };
      const ties = names.order.flatMap((_, row) =>
        Array.from(new Set(places.map((list) => list[row]).filter((place, group): place is number => place !== null && isTied(row, group)))).map((place) => ({ row, place }))
      );

      return {
        height,
        at: ({ point, group }) => ({ x: flip(positions[point]), y: heights[group]?.[point] ?? (top + bottom) / 2, reach: radius }),
        find: (mouseX, mouseY) => {
          if (!rows) return null;
          const along = flip(mouseX);
          let point = 0;
          for (let row = 1; row < rows; row++) if (Math.abs(positions[row] - along) < Math.abs(positions[point] - along)) point = row;
          let best: Place = { point, group: 0 };
          let nearest = Infinity;
          heights.forEach((list, group) => {
            const far = Math.abs((list[point] ?? Infinity) - mouseY);
            if (far < nearest) [nearest, best] = [far, { point, group }];
          });
          return best;
        },
        highlight: ({ point, group }) => {
          const { slot } = series[group];
          const y = heights[group][point];
          return (
            <>
              <path d={`M${px(point)} ${round(top)}V${round(bottom)}`} className="superui-chart__pointer" />
              <path d={lineOf(group)} className={`superui-chart__line superui-chart__line--${slot.index} superui-chart__line--chosen ${slotClass(slot)}`} />
              {dotsOf(group).map((row) => (
                <Dot key={row} slot={slot} x={px(row)} y={heights[group][row] ?? 0} r={radius} />
              ))}
              {ties.map(({ row, place }) => places[group][row] === place && tieMark(row, place, row === point))}
              {y !== null && !isTied(point, group) && <Dot slot={slot} x={px(point)} y={y} r={radius * 1.5} className="superui-chart__dot--active" />}
            </>
          );
        },
        hasNames: series.every((_, group) => isNamed(group)),
        marks: (
          <>
            {texts.map((text, i) => {
              const at = round(top + i * rowHeight);
              return (
                <g key={i}>
                  <path d={`M${round(flip(from))} ${at}H${round(flip(to))}`} className="superui-chart__grid" />
                  {(i % every === 0 || i === lowest - 1) && (i === lowest - 1 || lowest - 1 - i >= every) && (
                    <Label x={start - labelSpace(size)} y={at} text={text} size={size} flip={flip} anchor="end" className="superui-chart__label superui-chart__label--number" />
                  )}
                </g>
              );
            })}
            {series.map(({ slot, isRest }, group) => (
              <path
                key={group}
                d={lineOf(group)}
                className={`superui-chart__line superui-chart__line--${slot.index} ${slotClass(slot)}${isRest ? ' superui-chart__line--rest' : ''}`}
              />
            ))}
            {series.map(({ slot }, group) =>
              dotsOf(group).map((row) => <Dot key={`${group}-${row}`} slot={slot} x={px(row)} y={heights[group][row] ?? 0} r={radius} />)
            )}
            {ties.map(({ row, place }) => tieMark(row, place))}
            {ends.map(({ list, x: at, anchor }) =>
              list.map(({ y: down, group }) => (
                <Label
                  key={`${anchor}-${group}`}
                  x={at}
                  y={down}
                  text={shorten(series[group].name, nameRoom, size.fontSize)}
                  size={size}
                  flip={flip}
                  anchor={anchor}
                  className="superui-chart__label superui-chart__label--end"
                />
              ))
            )}
            <BottomLabels labels={bottomLabels} top={height - under} size={size} flip={flip} />
          </>
        ),
      };
    },
    [key, plain]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="ranking"
      labels={labels}
      isEmpty={!places.some((list) => list.some((place) => place !== null))}
      slots={[]}
      legend={toLegend(series, labels.other)}
      table={{
        columns: [xName, ...series.map((item) => item.name)],
        rows: names.full.map((name, row) => [name, ...series.map((_, group) => writeAll(row, group))]),
      }}
      plot={{
        draw,
        points: series.map(() => rows),
        describe: ({ point, group }) => {
          const { name } = series[group];
          /* Everyone in the same place, as the picture only says how many. A long list ends with how many more there are. */
          const isWith = (i: number) => places[i][point] !== null && places[i][point] === places[group][point];
          const byPlace = series
            .map((item, i) => ({ item, i, place: places[i][point] }))
            /* After eight groups, only the chosen one of the rest. Otherwise the box gets taller than the chart. */
            .filter(({ item, i }) => !item.isRest || i === group || isWith(i) || series.length <= 8)
            .sort((a, b) => (series.length > MOST_DETAILS ? Number(isWith(b.i)) - Number(isWith(a.i)) : 0) || (a.place ?? Infinity) - (b.place ?? Infinity) || a.i - b.i);
          const fits = byPlace.slice(0, MOST_DETAILS);
          const shown = byPlace.length <= MOST_DETAILS || fits.some(({ i }) => i === group) ? fits : [...fits.slice(1), ...byPlace.filter(({ i }) => i === group)];
          const place = places[group][point];
          const amount = series[group].values[point];
          const said = labels.place(plain.value(place) ?? '', plain.value(places.filter((list) => list[point] !== null).length) ?? '');
          const spoken =
            place === null
              ? labels.noData
              : [
                  isTied(point, group) ? labels.tied(said) : said,
                  order === 'given' ? '' : withUnit(amount, numbers.value(amount), unit, labels),
                ]
                  .filter(Boolean)
                  .join(', ');
          return {
            title: names.full[point],
            rows: [
              ...shown.map(({ item, i }) => ({ name: item.name, value: writeAll(point, i, i === group), slot: item.slot, isActive: i === group })),
              ...(byPlace.length > shown.length ? [{ name: labels.other, value: plain.value(byPlace.length - shown.length) ?? '' }] : []),
            ],
            spoken: [names.full[point], name, spoken].filter(Boolean).join(', '),
          };
        },
        keyKind: 'line',
        patternId,
      }}
    />
  );
});
