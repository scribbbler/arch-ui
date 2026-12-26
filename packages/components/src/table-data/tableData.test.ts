import { describe, expect, it } from 'vitest';
import {
  createCellWriter,
  filterEntries,
  getCategories,
  getNextSort,
  getPageCount,
  searchEntries,
  sortEntries,
  splitBySearch,
  toDay,
  type TableDataColumn,
  type TableEntry,
  type TableFilter,
  type TableSort,
} from './tableData';

interface Firing {
  piece: string | null;
  cone?: number | string | null;
  date?: string | Date | null;
  isGlazed?: boolean | null;
  clay?: string | null;
}

const columns: TableDataColumn<Firing>[] = [
  { key: 'piece', type: 'text' },
  { key: 'cone', type: 'number' },
  { key: 'date', type: 'date' },
  { key: 'isGlazed', type: 'boolean' },
  { key: 'clay', type: 'category' },
];

const write = createCellWriter({ locale: 'en-US', yes: 'Yes', no: 'No' });
const toEntries = <Row,>(rows: Row[]): TableEntry<Row>[] => rows.map((row, index) => ({ row, index, id: index }));

const sortBy = (rows: Firing[], sort: TableSort | null, own = columns) =>
  sortEntries(toEntries(rows), sort, own, 'en-US').map(({ index }) => index);

describe('sorting', () => {
  it('goes up, down, then back to how the rows came in', () => {
    const up = getNextSort(null, 'cone');
    expect(up).toEqual({ key: 'cone', direction: 'asc' });
    const down = getNextSort(up, 'cone');
    expect(down).toEqual({ key: 'cone', direction: 'desc' });
    expect(getNextSort(down, 'cone')).toBeNull();
    expect(getNextSort(down, 'piece')).toEqual({ key: 'piece', direction: 'asc' });
  });

  it('sorts text like a dictionary, and numbers in text by size', () => {
    const rows = [{ piece: 'Vase 10' }, { piece: 'bowl' }, { piece: 'Vase 2' }, { piece: 'Élan' }];
    expect(sortBy(rows, { key: 'piece', direction: 'asc' })).toEqual([1, 3, 2, 0]);
  });

  it('sorts numbers by size, also when they came as text', () => {
    const rows = [{ piece: 'a', cone: '10' }, { piece: 'b', cone: 6 }, { piece: 'c', cone: -4 }];
    expect(sortBy(rows, { key: 'cone', direction: 'asc' })).toEqual([2, 1, 0]);
  });

  it('sorts dates in any form by time', () => {
    const rows = [
      { piece: 'a', date: '2026-03-10' },
      { piece: 'b', date: new Date(2026, 1, 1) },
      { piece: 'c', date: '2025-12-31T10:00:00Z' },
    ];
    expect(sortBy(rows, { key: 'date', direction: 'asc' })).toEqual([2, 1, 0]);
  });

  it('puts no before yes', () => {
    const rows = [{ piece: 'a', isGlazed: true }, { piece: 'b', isGlazed: false }];
    expect(sortBy(rows, { key: 'isGlazed', direction: 'asc' })).toEqual([1, 0]);
  });

  it('follows the order of your categories, then those it does not know', () => {
    const own = [{ key: 'clay', type: 'category' as const, options: [{ value: 'stoneware' }, { value: 'porcelain' }] }];
    const rows = [{ piece: null, clay: 'raku' }, { piece: null, clay: 'porcelain' }, { piece: null, clay: 'stoneware' }];
    expect(sortBy(rows, { key: 'clay', direction: 'asc' }, own)).toEqual([2, 1, 0]);
  });

  it.each(['asc', 'desc'] as const)('keeps empty values last when it goes %s', (direction) => {
    const rows = [
      { piece: 'a', cone: null },
      { piece: 'b', cone: 4 },
      { piece: 'c', cone: '' },
      { piece: 'd', cone: 'not a number' },
      { piece: 'e', cone: 5 },
    ];
    const order = sortBy(rows, { key: 'cone', direction });
    expect(order.slice(2)).toEqual([0, 2, 3]);
    expect(order.slice(0, 2)).toEqual(direction === 'asc' ? [1, 4] : [4, 1]);
  });

  it.each(['asc', 'desc'] as const)('keeps the order of equal rows when it goes %s', (direction) => {
    const rows = [{ piece: 'x' }, { piece: 'x' }, { piece: 'x' }];
    expect(sortBy(rows, { key: 'piece', direction })).toEqual([0, 1, 2]);
  });

  it('takes your own order, and turns it around', () => {
    const own = [{ key: 'piece', compare: (a: Firing, b: Firing) => (a.piece ?? '').length - (b.piece ?? '').length }];
    const rows = [{ piece: 'aaa' }, { piece: 'z' }, { piece: null }, { piece: 'bb' }];
    expect(sortBy(rows, { key: 'piece', direction: 'asc' }, own)).toEqual([1, 3, 0, 2]);
    expect(sortBy(rows, { key: 'piece', direction: 'desc' }, own)).toEqual([0, 3, 1, 2]);
  });

  it('sorts a column without a type by what is in it', () => {
    const own = [{ key: 'cone' }];
    const rows = [{ piece: null, cone: 10 }, { piece: null, cone: 9 }, { piece: null, cone: null }];
    expect(sortBy(rows, { key: 'cone', direction: 'asc' }, own)).toEqual([1, 0, 2]);
  });

  it('leaves the rows alone without a sort, or with a column it does not know', () => {
    const rows = [{ piece: 'b' }, { piece: 'a' }];
    expect(sortBy(rows, null)).toEqual([0, 1]);
    expect(sortBy(rows, { key: 'gone', direction: 'asc' })).toEqual([0, 1]);
  });
});

describe('filtering', () => {
  const rows: Firing[] = [
    { piece: 'Café mug', cone: 6, date: '2026-03-02', isGlazed: true, clay: 'stoneware' },
    { piece: 'Bowl', cone: 10, date: new Date(2026, 2, 5, 23, 30), isGlazed: false, clay: 'porcelain' },
    { piece: null, cone: null, date: null, isGlazed: null, clay: null },
  ];
  const filter = (key: string, by: TableFilter) =>
    filterEntries(toEntries(rows), { [key]: by }, columns, write).map(({ index }) => index);

  it('finds text without case or accents', () => {
    expect(filter('piece', { type: 'text', contains: ' CAFE ' })).toEqual([0]);
  });

  it('counts both ends of a range of numbers', () => {
    expect(filter('cone', { type: 'number', min: 6, max: 10 })).toEqual([0, 1]);
    expect(filter('cone', { type: 'number', min: 7 })).toEqual([1]);
    expect(filter('cone', { type: 'number', max: 0 })).toEqual([]);
  });

  it('counts the whole last day of a range of dates', () => {
    expect(filter('date', { type: 'date', from: '2026-03-02', to: '2026-03-05' })).toEqual([0, 1]);
    expect(filter('date', { type: 'date', to: '2026-03-04' })).toEqual([0]);
  });

  it('knows the parts of a date, and the time where the reader is', () => {
    /* 2 March 2026 is a Monday, and 5 March a Thursday. */
    expect(filter('date', { type: 'date', part: 'weekday', in: [1] })).toEqual([0]);
    expect(filter('date', { type: 'date', part: 'month', in: [3] })).toEqual([0, 1]);
    expect(filter('date', { type: 'date', part: 'quarter', in: [2, 3, 4] })).toEqual([]);
    expect(filter('date', { type: 'date', part: 'half', in: [1] })).toEqual([0, 1]);
    expect(filter('date', { type: 'date', part: 'year', in: [2025] })).toEqual([]);
    expect(filter('date', { type: 'date', timeFrom: '09:00' })).toEqual([1]);
    expect(filter('date', { type: 'date', timeFrom: '22:00', timeTo: '02:00' })).toEqual([0, 1]);
    expect(filter('date', { type: 'date', timeTo: '23:29' })).toEqual([0]);
    expect(filter('date', { type: 'date', from: '2026-03-03', part: 'month', in: [3] })).toEqual([1]);
  });

  it('turns a filter around, and then keeps the empty values too', () => {
    expect(filter('clay', { type: 'category', in: ['porcelain'], isExcept: true })).toEqual([0, 2]);
    expect(filter('piece', { type: 'text', contains: 'cafe', isExcept: true })).toEqual([1, 2]);
    expect(filter('cone', { type: 'number', min: 7, isExcept: true })).toEqual([0, 2]);
    expect(filter('date', { type: 'date', part: 'weekday', in: [1], isExcept: true })).toEqual([1, 2]);
    expect(filter('clay', { type: 'category', in: [], isExcept: true })).toEqual([0, 1, 2]);
  });

  it('tells no from empty', () => {
    expect(filter('isGlazed', { type: 'boolean', is: false })).toEqual([1]);
  });

  it('takes any of the chosen categories', () => {
    expect(filter('clay', { type: 'category', in: ['porcelain', 'raku'] })).toEqual([1]);
  });

  it('needs every filter to pass', () => {
    const both = filterEntries(
      toEntries(rows),
      { cone: { type: 'number', min: 6 }, isGlazed: { type: 'boolean', is: true } },
      columns,
      write
    );
    expect(both.map(({ index }) => index)).toEqual([0]);
  });

  it('ignores filters with nothing filled in, and columns it does not know', () => {
    const entries = toEntries(rows);
    const empty = {
      piece: { type: 'text', contains: ' ' },
      cone: { type: 'number' },
      date: { type: 'date' },
      clay: { type: 'category', in: [] },
      gone: { type: 'boolean', is: true },
    } as const;
    expect(filterEntries(entries, empty as never, columns, write)).toBe(entries);
  });

  it('lists the categories in the rows, unless you give them', () => {
    expect(getCategories(rows, columns[4])).toEqual([{ value: 'porcelain' }, { value: 'stoneware' }]);
    const options = [{ value: 'raku' }];
    expect(getCategories(rows, { ...columns[4], options })).toBe(options);
  });
});

describe('searching', () => {
  const rows: Firing[] = [
    { piece: 'Tall vase', clay: 'stoneware', cone: 1200, date: '2026-03-02' },
    { piece: 'Small bowl', clay: 'porcelain', cone: 6, date: '2026-04-02' },
  ];
  const search = (text: string, own = columns) =>
    searchEntries(toEntries(rows), text, own, write).map(({ index }) => index);

  it('finds every word, in any column', () => {
    expect(search('vase stone')).toEqual([0]);
    expect(search('vase porcelain')).toEqual([]);
  });

  it('looks through what people read', () => {
    expect(search('1,200')).toEqual([0]);
    expect(search('Apr')).toEqual([1]);
  });

  it('leaves out columns you say no to', () => {
    expect(search('stoneware', columns.map((column) => ({ ...column, isSearchable: column.key !== 'clay' })))).toEqual([]);
  });

  it('never matches across two cells', () => {
    expect(search('vase1')).toEqual([]);
  });

  it('marks each match in the original text', () => {
    expect(splitBySearch('Crème brûlée', 'brulee cr')).toEqual([
      { text: 'Cr', isMatch: true },
      { text: 'ème ', isMatch: false },
      { text: 'brûlée', isMatch: true },
    ]);
    expect(splitBySearch('Bowl', '')).toEqual([{ text: 'Bowl', isMatch: false }]);
    expect(splitBySearch('ﬁre İstanbul', 'stan').filter((part) => part.isMatch)).toEqual([{ text: 'stan', isMatch: true }]);
  });
});

describe('writing', () => {
  it('writes each type in the language you give', () => {
    const german = createCellWriter({ locale: 'de', yes: 'Ja', no: 'Nein' });
    const row = { piece: 'Vase', cone: 1234.5, date: '2026-03-02', isGlazed: false, clay: 'raku' };
    expect(columns.map((column) => german(row, column))).toEqual(['Vase', '1.234,5', '02.03.2026', 'Nein', 'raku']);
  });

  it('writes nothing for an empty value or an object', () => {
    expect(columns.map((column) => write({ piece: null }, column))).toEqual(['', '', '', '', '']);
    expect(write({ piece: {} } as never, columns[0])).toBe('');
  });

  it('uses your format and labels', () => {
    expect(write({ piece: null, cone: 6 }, { key: 'cone', format: (value) => `Cone ${value}` })).toBe('Cone 6');
    const clay = { ...columns[4], options: [{ value: 'raku', label: 'Raku clay' }] };
    expect(write({ piece: null, clay: 'raku' }, clay)).toBe('Raku clay');
  });

  it('writes a day as the day it is, whatever the time zone', () => {
    expect(toDay('2026-03-02')).toBe('2026-03-02');
    expect(toDay(new Date(2026, 2, 2, 23, 59))).toBe('2026-03-02');
    expect(toDay('nonsense')).toBe('');
  });
});

describe('pages', () => {
  it('always has a first page', () => {
    expect(getPageCount(0, 20)).toBe(1);
    expect(getPageCount(40, 20)).toBe(2);
    expect(getPageCount(41, 20)).toBe(3);
    expect(getPageCount(41, undefined)).toBe(1);
  });
});
