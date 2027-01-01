import { parseDates, type DateDetail, type DateUnit } from './dates';
import { readCell, type ChartRow } from './data';
import { createDates } from './format';

/** What stands along a chart: names, or dates. */
export interface Names {
  /** In full, for details and the table. */
  full: string[];
  /** Short, for under the chart. */
  short: string[];
  /** The rows in the order they are drawn. Dates come first to last. */
  order: number[];
  dates: null | {
    times: number[];
    detail: DateDetail;
    timeZone: string | undefined;
    axis: (times: number[], unit: DateUnit) => string[];
  };
}

const UNITS: Record<DateDetail, DateUnit> = { month: 'month', day: 'day', time: 'hour' };

export function readNames(
  data: readonly ChartRow[],
  column: string,
  locale: string,
  timeZone: string,
  sortDates: boolean
): Names {
  const cells = data.map((row) => readCell(row, column));
  const parsed = parseDates(cells, timeZone);
  if (!parsed) {
    const full = cells.map((cell) =>
      cell instanceof Date ? '' : typeof cell === 'number' || typeof cell === 'string' ? String(cell) : ''
    );
    return { full, short: full, order: full.map((_, i) => i), dates: null };
  }
  /* A row without a date has no place on the axis. */
  const dated = parsed.times.flatMap((time, row) => (time === null ? [] : [{ time, row }]));
  if (sortDates) dated.sort((a, b) => a.time - b.time);
  const times = dated.map(({ time }) => time);
  const writer = createDates(times, parsed.detail, locale, parsed.timeZone);
  return {
    full: times.map(writer.inFull),
    short: writer.axis(times, UNITS[parsed.detail]),
    order: dated.map(({ row }) => row),
    dates: { times, detail: parsed.detail, timeZone: parsed.timeZone, axis: writer.axis },
  };
}
