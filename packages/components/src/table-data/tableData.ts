/* Table logic with no visual part. See decisions/0033-keep-table-logic-apart-from-its-look.md. */

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type RowId = string | number;

/** What a column holds. It decides how values are sorted, filtered and written. */
export type TableColumnType = 'text' | 'number' | 'date' | 'boolean' | 'category';

export type SortDirection = 'asc' | 'desc' | 'none';

/** The column the rows are sorted by. `null` keeps the order they came in. */
export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface TableCategory {
  /** The value in the row. */
  value: string;
  /** What people read. Defaults to the value. */
  label?: string;
}

/** A part of a date that comes back, such as every Monday. */
export type TableDatePart = 'weekday' | 'month' | 'quarter' | 'half' | 'year';

export interface TableDateFilter {
  type: 'date';
  /** The first and last day. */
  from?: string;
  to?: string;
  /** Which part `in` is about. */
  part?: TableDatePart;
  /** Weekdays from 0 for Sunday, months from 1, quarters, halves, or years such as 2026. */
  in?: number[];
  /** The first and last minute of the day, such as '09:00'. It can go past midnight. */
  timeFrom?: string;
  timeTo?: string;
  /** Turns the filter around. */
  isExcept?: boolean;
}

/**
 * One filter for one column. Everything in it can be saved in a link. Days are written
 * 'YYYY-MM-DD', and both ends of a range count. With `isExcept`, it keeps all other rows.
 */
export type TableFilter =
  | { type: 'text'; contains: string; isExcept?: boolean }
  | { type: 'number'; min?: number; max?: number; isExcept?: boolean }
  | TableDateFilter
  | { type: 'boolean'; is: boolean }
  | { type: 'category'; in: string[]; isExcept?: boolean };

/** The filters in use, by column key. */
export type TableFilters = Record<string, TableFilter>;

export interface TableDataColumn<Row> {
  /** Unique in the table. Also the name of the property to read, unless you set getValue. */
  key: string;
  /** What the column holds. Without it, each value is taken as it is. */
  type?: TableColumnType;
  /** Reads the value from a row. Defaults to the property named `key`. */
  getValue?: (row: Row) => unknown;
  /** Writes the value as text. Search looks through this text too. */
  format?: (value: unknown, row: Row) => string;
  /** The categories, in the order to sort and list them. */
  options?: TableCategory[];
  /** Your own order, from low to high. Empty values still go last. */
  compare?: (a: Row, b: Row) => number;
  /** Set to false to leave the column out of search. */
  isSearchable?: boolean;
}

/** A row together with its id and its place in the data. */
export interface TableEntry<Row> {
  row: Row;
  id: RowId;
  index: number;
}

/* ─── Values ─────────────────────────────────────────────────────────────────── */

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A day without a time is that day everywhere. `new Date('2026-03-02')` is not: it's UTC. */
export function toDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date =
    typeof value === 'string' && DAY.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Writes a date as the day it is where the reader is. */
export function toDay(value: unknown): string {
  if (typeof value === 'string' && DAY.test(value)) return value;
  const date = toDate(value);
  if (!date) return '';
  const pad = (part: number, length: number) => String(part).padStart(length, '0');
  return [pad(date.getFullYear(), 4), pad(date.getMonth() + 1, 2), pad(date.getDate(), 2)].join('-');
}

export const toNumber = (value: unknown) =>
  typeof value === 'string' && !value.trim() ? NaN : Number(value ?? NaN);

/** A weekday, month, quarter, half or year, as a number, where the reader is. */
export function getDatePart(value: unknown, part: TableDatePart): number | null {
  const date = toDate(value);
  if (!date) return null;
  const month = date.getMonth();
  switch (part) {
    case 'weekday':
      return date.getDay();
    case 'month':
      return month + 1;
    case 'quarter':
      return Math.floor(month / 3) + 1;
    case 'half':
      return month < 6 ? 1 : 2;
    case 'year':
      return date.getFullYear();
  }
}

const toTime = (date: Date) =>
  [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');

export function isEmptyValue(value: unknown, type?: TableColumnType): boolean {
  if (value === null || value === undefined || value === '') return true;
  if (type === 'number') return Number.isNaN(toNumber(value));
  if (type === 'date') return !toDate(value);
  return typeof value === 'number' && Number.isNaN(value);
}

export function getCellValue<Row>(row: Row, column: TableDataColumn<Row>): unknown {
  return column.getValue ? column.getValue(row) : (row as Record<string, unknown>)[column.key];
}

/** Says whether a language tag, such as the page's `lang`, can be used to write numbers. */
export function isLanguage(tag: string): boolean {
  try {
    return Intl.getCanonicalLocales(tag).length > 0;
  } catch {
    return false;
  }
}

export interface TableTextOptions {
  /** A language tag, such as 'de'. */
  locale?: string;
  /** Written for true and false. */
  yes: string;
  no: string;
}

/** Turns cells into the text people read. Give it one language, and use it for every cell. */
export function createCellWriter({ locale, yes, no }: TableTextOptions) {
  /* Making a formatter is slow, and using it is fast. */
  let numbers: Intl.NumberFormat | undefined;
  let dates: Intl.DateTimeFormat | undefined;

  return function getCellText<Row>(row: Row, column: TableDataColumn<Row>): string {
    const value = getCellValue(row, column);
    if (column.format) return column.format(value, row);
    if (isEmptyValue(value, column.type)) return '';
    switch (column.type) {
      case 'number':
        numbers ??= new Intl.NumberFormat(locale);
        return numbers.format(toNumber(value));
      case 'date':
        dates ??= new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
        return dates.format(toDate(value) as Date);
      case 'boolean':
        return value ? yes : no;
      case 'category':
        return column.options?.find((option) => option.value === String(value))?.label ?? String(value);
      default:
        return typeof value === 'object' ? '' : String(value);
    }
  };
}

export type CellWriter = ReturnType<typeof createCellWriter>;

/* ─── Sort ───────────────────────────────────────────────────────────────────── */

/** The order a header goes through: up, down, and back to how the rows came in. */
export function getNextSort(sort: TableSort | null, key: string): TableSort | null {
  if (sort?.key !== key) return { key, direction: 'asc' };
  return sort.direction === 'asc' ? { key, direction: 'desc' } : null;
}

/** A value people compare, such as a number or a place in a list. Text stays text. */
function toSortValue<Row>(value: unknown, column: TableDataColumn<Row>): number | string {
  switch (column.type) {
    case 'number':
      return toNumber(value);
    case 'date':
      return (toDate(value) as Date).getTime();
    case 'boolean':
      return value ? 1 : 0;
    case 'category': {
      const text = String(value);
      const place = column.options?.findIndex((option) => option.value === text) ?? -1;
      /* A category that isn't in the list goes after those that are. */
      return column.options ? (place < 0 ? column.options.length : place) : text;
    }
    case 'text':
      return String(value);
    default:
      if (value instanceof Date) return value.getTime();
      return typeof value === 'number' || typeof value === 'boolean' ? Number(value) : String(value);
  }
}

/** Sorts a copy. Rows with the same value keep their order, and empty values go last both ways. */
export function sortEntries<Row>(
  entries: TableEntry<Row>[],
  sort: TableSort | null,
  columns: TableDataColumn<Row>[],
  locale?: string
): TableEntry<Row>[] {
  const column = columns.find(({ key }) => key === sort?.key);
  if (!sort || !column) return entries;

  const collator = new Intl.Collator(locale, { numeric: true });
  const compareValues = (a: number | string, b: number | string) => {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === typeof b) return collator.compare(a as string, b as string);
    return typeof a === 'number' ? -1 : 1;
  };

  /* Each value is read once, because sorting compares it many times. */
  const filled: { entry: TableEntry<Row>; value: number | string }[] = [];
  const empty: TableEntry<Row>[] = [];
  for (const entry of entries) {
    const value = getCellValue(entry.row, column);
    if (isEmptyValue(value, column.type)) empty.push(entry);
    else filled.push({ entry, value: column.compare ? 0 : toSortValue(value, column) });
  }

  const { compare } = column;
  const turn = sort.direction === 'asc' ? 1 : -1;
  filled.sort(
    (a, b) => turn * (compare ? compare(a.entry.row, b.entry.row) : compareValues(a.value, b.value))
  );
  return [...filled.map(({ entry }) => entry), ...empty];
}

/* ─── Filter ─────────────────────────────────────────────────────────────────── */

/** A filter with nothing filled in lets every row through. */
export function isFilterSet(filter: TableFilter | null | undefined): filter is TableFilter {
  switch (filter?.type) {
    case 'text':
      return Boolean(filter.contains.trim());
    case 'number':
      return filter.min !== undefined || filter.max !== undefined;
    case 'date':
      return Boolean(filter.from || filter.to || (filter.part && filter.in?.length) || filter.timeFrom || filter.timeTo);
    case 'boolean':
      return true;
    case 'category':
      return filter.in.length > 0;
    default:
      return false;
  }
}

function passesDate(value: unknown, filter: TableDateFilter): boolean {
  const day = toDay(value);
  if ((filter.from && day < filter.from) || (filter.to && day > filter.to)) return false;
  if (filter.part && filter.in?.length && !filter.in.includes(getDatePart(value, filter.part) as number)) return false;
  if (!filter.timeFrom && !filter.timeTo) return true;
  const time = toTime(toDate(value) as Date);
  const [from, to] = [filter.timeFrom || '00:00', filter.timeTo || '23:59'];
  /* From 22:00 to 02:00 goes past midnight. */
  return from <= to ? time >= from && time <= to : time >= from || time <= to;
}

/** An empty value passes no filter. So "all except Large" keeps the rows without a kiln. */
function passesFilter(value: unknown, text: () => string, filter: TableFilter): boolean {
  return matchesFilter(value, text, filter) !== (filter.type !== 'boolean' && Boolean(filter.isExcept));
}

function matchesFilter(value: unknown, text: () => string, filter: TableFilter): boolean {
  if (isEmptyValue(value, filter.type)) return false;
  switch (filter.type) {
    case 'text':
      return simplify(text()).includes(simplify(filter.contains.trim()));
    case 'number': {
      const number = toNumber(value);
      return number >= (filter.min ?? -Infinity) && number <= (filter.max ?? Infinity);
    }
    case 'date':
      return passesDate(value, filter);
    case 'boolean':
      return Boolean(value) === filter.is;
    case 'category':
      return filter.in.includes(String(value));
  }
}

/** Keeps the rows that pass every filter. */
export function filterEntries<Row>(
  entries: TableEntry<Row>[],
  filters: TableFilters,
  columns: TableDataColumn<Row>[],
  getCellText: CellWriter
): TableEntry<Row>[] {
  const set = columns.flatMap((column) => {
    const filter = filters[column.key];
    return isFilterSet(filter) ? [{ column, filter }] : [];
  });
  if (!set.length) return entries;
  return entries.filter(({ row }) =>
    set.every(({ column, filter }) =>
      passesFilter(getCellValue(row, column), () => getCellText(row, column), filter)
    )
  );
}

/** The categories people can choose from: your list, or every value in the rows. */
export function getCategories<Row>(rows: Row[], column: TableDataColumn<Row>, locale?: string): TableCategory[] {
  if (column.options) return column.options;
  const values = new Set<string>();
  for (const row of rows) {
    const value = getCellValue(row, column);
    if (!isEmptyValue(value)) values.add(String(value));
  }
  return Array.from(values).sort(new Intl.Collator(locale, { numeric: true }).compare).map((value) => ({ value }));
}

/* ─── Search ─────────────────────────────────────────────────────────────────── */

/** Without case and accents, so "cafe" finds "Café". */
export function simplify(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

const toWords = (search: string) => simplify(search).split(/\s+/).filter(Boolean);

/** Keeps the rows that hold every word, in any column. */
export function searchEntries<Row>(
  entries: TableEntry<Row>[],
  search: string,
  columns: TableDataColumn<Row>[],
  getCellText: CellWriter
): TableEntry<Row>[] {
  const words = toWords(search);
  if (!words.length) return entries;
  const searched = columns.filter((column) => column.isSearchable !== false);
  return entries.filter(({ row }) => {
    /* The line break keeps a word from matching across two cells. */
    const text = simplify(searched.map((column) => getCellText(row, column)).join('\n'));
    return words.every((word) => text.includes(word));
  });
}

/** Cuts text into parts, and says which of them match the search. */
export function splitBySearch(text: string, search: string): { text: string; isMatch: boolean }[] {
  const words = toWords(search);
  if (!words.length || !text) return [{ text, isMatch: false }];

  /* Simple text can be shorter or longer than the original, so remember where each letter was. */
  const letters = Array.from(text);
  const origins: number[] = [];
  let simple = '';
  letters.forEach((letter, index) => {
    const part = simplify(letter);
    simple += part;
    for (let i = 0; i < part.length; i++) origins.push(index);
  });

  const isMatched = new Array<boolean>(letters.length).fill(false);
  for (const word of words) {
    for (let at = simple.indexOf(word); at >= 0; at = simple.indexOf(word, at + word.length)) {
      for (let i = origins[at]; i <= origins[at + word.length - 1]; i++) isMatched[i] = true;
    }
  }

  const parts: { text: string; isMatch: boolean }[] = [];
  letters.forEach((letter, index) => {
    const last = parts.at(-1);
    if (last && last.isMatch === isMatched[index]) last.text += letter;
    else parts.push({ text: letter, isMatch: isMatched[index] });
  });
  return parts;
}

/* ─── Pages ──────────────────────────────────────────────────────────────────── */

/** There is always a page 1, even with no rows. */
export function getPageCount(rowCount: number, pageSize: number | undefined): number {
  return pageSize && pageSize > 0 ? Math.max(1, Math.ceil(rowCount / pageSize)) : 1;
}
