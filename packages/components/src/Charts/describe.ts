import type { ChartLabels } from './Charts.labels';
import type { Series } from './data';
import type { NumberWriter } from './format';
import type { DetailRow, Details, Place } from './Plot';

/** What is counted: one word, or a function for languages and numbers that need another one. */
export type ChartUnit = string | ((value: number) => string);

/** "420 bookings", or "No data". */
export function withUnit(value: number | null, text: string | null, unit: ChartUnit | undefined, labels: ChartLabels): string {
  if (value === null || text === null) return labels.noData;
  const word = typeof unit === 'function' ? unit(value) : unit;
  return word ? `${text} ${word}` : text;
}

interface DescribeOptions {
  place: Place;
  title: string;
  series: Series[];
  numbers: NumberWriter;
  unit?: ChartUnit;
  labels: ChartLabels;
  /** The same groups as shares of a whole. */
  shares?: Series[];
  /** Adds the sum of the groups. */
  hasTotal?: boolean;
}

/** The details of one point: every group at that place, with the chosen one marked. */
export function describeSeries({ place, title, series, numbers, unit, labels, shares, hasTotal }: DescribeOptions): Details {
  const { point, group } = place;
  const isAlone = series.length === 1;
  const textOf = (item: Series, i: number) => {
    const text = withUnit(item.values[point], numbers.value(item.values[point]), unit, labels);
    const share = shares?.[i].values[point];
    return share === undefined || share === null || item.values[point] === null ? text : `${text} (${numbers.share(share)})`;
  };
  const rows: DetailRow[] = series.flatMap((item, i) =>
    /* After eight groups, only the chosen one of the rest. Otherwise the box gets taller than the chart. */
    item.isRest && i !== group && series.length > 8
      ? []
      : [{ name: isAlone ? '' : item.name, value: textOf(item, i), slot: isAlone ? undefined : item.slot, isActive: !isAlone && i === group }]
  );
  const values = series.map((item) => item.values[point]);
  if (hasTotal && !isAlone && !values.includes(null)) {
    const sum = values.reduce<number>((total, value) => total + (value ?? 0), 0);
    rows.push({ name: labels.total, value: withUnit(sum, numbers.value(sum), unit, labels) });
  }
  const spoken = [title, isAlone ? '' : series[group].name, textOf(series[group], group)].filter(Boolean).join(', ');
  return { title, rows, spoken };
}
