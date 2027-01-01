import { getFirstDayOfWeek, getMonthNames, getWeekdayNames } from '../date-utils/words';
import type { TableDatePart } from '../table-data';
import { getCellValue, getDatePart, toNumber } from '../table-data/tableData';
import type { DataTableColumn, DataTableNumberBar } from './DataTable';
import type { DataTableLabels } from './DataTable.labels';

/* What people can pick from in a filter. Not part of the public API. */

export interface PartChoice {
  value: number;
  label: string;
}

const count = (length: number, start: number) => Array.from({ length }, (_, index) => index + start);

/** The names of the days, months and so on, in the order people expect. */
export function getPartChoices(part: TableDatePart, years: number[], labels: DataTableLabels, locale = 'en-US'): PartChoice[] {
  switch (part) {
    case 'weekday': {
      const first = getFirstDayOfWeek(locale);
      return getWeekdayNames(locale, first).map(({ name }, index) => ({ value: (first + index) % 7, label: name }));
    }
    case 'month':
      return getMonthNames(locale).map((label, index) => ({ value: index + 1, label }));
    case 'quarter':
      return count(4, 1).map((value) => ({ value, label: labels.quarter(value) }));
    case 'half':
      return count(2, 1).map((value) => ({ value, label: labels.half(value) }));
    case 'year':
      return years.map((value) => ({ value, label: String(value) }));
  }
}

/** The years in the rows, and those already chosen, with the newest first. */
export function getYears<Row>(rows: Row[], column: DataTableColumn<Row>, chosen: number[]): number[] {
  const years = new Set(chosen);
  for (const row of rows) {
    const year = getDatePart(getCellValue(row, column), 'year');
    if (year !== null) years.add(year);
  }
  return Array.from(years).sort((a, b) => b - a);
}

const MOST_BARS = 12;

/** Counts the numbers in steps of the same size. Whole numbers get whole steps. */
export function getNumberBars<Row>(rows: Row[], column: DataTableColumn<Row>): DataTableNumberBar[] {
  const numbers = rows.map((row) => toNumber(getCellValue(row, column))).filter(Number.isFinite);
  const low = numbers.reduce((a, b) => Math.min(a, b), Infinity);
  const high = numbers.reduce((a, b) => Math.max(a, b), -Infinity);
  if (!numbers.length || low === high) return [];

  const isWhole = numbers.every(Number.isInteger);
  const step = isWhole ? Math.ceil((high - low + 1) / MOST_BARS) : (high - low) / MOST_BARS;
  const bars = count(isWhole ? Math.ceil((high - low + 1) / step) : MOST_BARS, 0).map((index) => ({
    min: low + index * step,
    max: isWhole ? Math.min(high, low + (index + 1) * step - 1) : low + (index + 1) * step,
    count: 0,
  }));
  for (const number of numbers) bars[Math.min(bars.length - 1, Math.floor((number - low) / step))].count += 1;
  return bars;
}
