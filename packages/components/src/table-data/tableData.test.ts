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

interface Project {
  name: string | null;
  tasks?: number | string | null;
  date?: string | Date | null;
  isDone?: boolean | null;
  team?: string | null;
}

const columns: TableDataColumn<Project>[] = [
  { key: 'name', type: 'text' },
  { key: 'tasks', type: 'number' },
  { key: 'date', type: 'date' },
  { key: 'isDone', type: 'boolean' },
  { key: 'team', type: 'category' },
];

const write = createCellWriter({ locale: 'en-US', yes: 'Yes', no: 'No' });
const toEntries = <Row,>(rows: Row[]): TableEntry<Row>[] => rows.map((row, index) => ({ row, index, id: index }));

const sortBy = (rows: Project[], sort: TableSort | null, own = columns) =>
  sortEntries(toEntries(rows), sort, own, 'en-US').map(({ index }) => index);

describe('sorting', () => {
  it('goes up, down, then back to how the rows came in', () => {
    const up = getNextSort(null, 'tasks');
    expect(up).toEqual({ key: 'tasks', direction: 'asc' });
    const down = getNextSort(up, 'tasks');
    expect(down).toEqual({ key: 'tasks', direction: 'desc' });
    expect(getNextSort(down, 'tasks')).toBeNull();
    expect(getNextSort(down, 'name')).toEqual({ key: 'name', direction: 'asc' });
  });

  it('sorts text like a dictionary, and numbers in text by size', () => {
    const rows = [{ name: 'Report 10' }, { name: 'budget' }, { name: 'Report 2' }, { name: 'Élan' }];
    expect(sortBy(rows, { key: 'name', direction: 'asc' })).toEqual([1, 3, 2, 0]);
  });

  it('sorts numbers by size, also when they came as text', () => {
    const rows = [{ name: 'a', tasks: '10' }, { name: 'b', tasks: 6 }, { name: 'c', tasks: -4 }];
    expect(sortBy(rows, { key: 'tasks', direction: 'asc' })).toEqual([2, 1, 0]);
  });

  it('sorts dates in any form by time', () => {
    const rows = [
      { name: 'a', date: '2026-03-10' },
      { name: 'b', date: new Date(2026, 1, 1) },
      { name: 'c', date: '2025-12-31T10:00:00Z' },
    ];
    expect(sortBy(rows, { key: 'date', direction: 'asc' })).toEqual([2, 1, 0]);
  });

  it('puts no before yes', () => {
    const rows = [{ name: 'a', isDone: true }, { name: 'b', isDone: false }];
    expect(sortBy(rows, { key: 'isDone', direction: 'asc' })).toEqual([1, 0]);
  });

  it('follows the order of your categories, then those it does not know', () => {
    const own = [{ key: 'team', type: 'category' as const, options: [{ value: 'support' }, { value: 'product' }] }];
    const rows = [{ name: null, team: 'research' }, { name: null, team: 'product' }, { name: null, team: 'support' }];
    expect(sortBy(rows, { key: 'team', direction: 'asc' }, own)).toEqual([2, 1, 0]);
  });

  it.each(['asc', 'desc'] as const)('keeps empty values last when it goes %s', (direction) => {
    const rows = [
      { name: 'a', tasks: null },
      { name: 'b', tasks: 4 },
      { name: 'c', tasks: '' },
      { name: 'd', tasks: 'not a number' },
      { name: 'e', tasks: 5 },
    ];
    const order = sortBy(rows, { key: 'tasks', direction });
    expect(order.slice(2)).toEqual([0, 2, 3]);
    expect(order.slice(0, 2)).toEqual(direction === 'asc' ? [1, 4] : [4, 1]);
  });

  it.each(['asc', 'desc'] as const)('keeps the order of equal rows when it goes %s', (direction) => {
    const rows = [{ name: 'x' }, { name: 'x' }, { name: 'x' }];
    expect(sortBy(rows, { key: 'name', direction })).toEqual([0, 1, 2]);
  });

  it('takes your own order, and turns it around', () => {
    const own = [{ key: 'name', compare: (a: Project, b: Project) => (a.name ?? '').length - (b.name ?? '').length }];
    const rows = [{ name: 'aaa' }, { name: 'z' }, { name: null }, { name: 'bb' }];
    expect(sortBy(rows, { key: 'name', direction: 'asc' }, own)).toEqual([1, 3, 0, 2]);
    expect(sortBy(rows, { key: 'name', direction: 'desc' }, own)).toEqual([0, 3, 1, 2]);
  });

  it('sorts a column without a type by what is in it', () => {
    const own = [{ key: 'tasks' }];
    const rows = [{ name: null, tasks: 10 }, { name: null, tasks: 9 }, { name: null, tasks: null }];
    expect(sortBy(rows, { key: 'tasks', direction: 'asc' }, own)).toEqual([1, 0, 2]);
  });

  it('leaves the rows alone without a sort, or with a column it does not know', () => {
    const rows = [{ name: 'b' }, { name: 'a' }];
    expect(sortBy(rows, null)).toEqual([0, 1]);
    expect(sortBy(rows, { key: 'gone', direction: 'asc' })).toEqual([0, 1]);
  });
});

describe('filtering', () => {
  const rows: Project[] = [
    { name: 'Café menu', tasks: 6, date: '2026-03-02', isDone: true, team: 'support' },
    { name: 'Budget', tasks: 10, date: new Date(2026, 2, 5, 23, 30), isDone: false, team: 'product' },
    { name: null, tasks: null, date: null, isDone: null, team: null },
  ];
  const filter = (key: string, by: TableFilter) =>
    filterEntries(toEntries(rows), { [key]: by }, columns, write).map(({ index }) => index);

  it('finds text without case or accents', () => {
    expect(filter('name', { type: 'text', contains: ' CAFE ' })).toEqual([0]);
  });

  it('counts both ends of a range of numbers', () => {
    expect(filter('tasks', { type: 'number', min: 6, max: 10 })).toEqual([0, 1]);
    expect(filter('tasks', { type: 'number', min: 7 })).toEqual([1]);
    expect(filter('tasks', { type: 'number', max: 0 })).toEqual([]);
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
    expect(filter('team', { type: 'category', in: ['product'], isExcept: true })).toEqual([0, 2]);
    expect(filter('name', { type: 'text', contains: 'cafe', isExcept: true })).toEqual([1, 2]);
    expect(filter('tasks', { type: 'number', min: 7, isExcept: true })).toEqual([0, 2]);
    expect(filter('date', { type: 'date', part: 'weekday', in: [1], isExcept: true })).toEqual([1, 2]);
    expect(filter('team', { type: 'category', in: [], isExcept: true })).toEqual([0, 1, 2]);
  });

  it('tells no from empty', () => {
    expect(filter('isDone', { type: 'boolean', is: false })).toEqual([1]);
  });

  it('takes any of the chosen categories', () => {
    expect(filter('team', { type: 'category', in: ['product', 'research'] })).toEqual([1]);
  });

  it('needs every filter to pass', () => {
    const both = filterEntries(
      toEntries(rows),
      { tasks: { type: 'number', min: 6 }, isDone: { type: 'boolean', is: true } },
      columns,
      write
    );
    expect(both.map(({ index }) => index)).toEqual([0]);
  });

  it('ignores filters with nothing filled in, and columns it does not know', () => {
    const entries = toEntries(rows);
    const empty = {
      name: { type: 'text', contains: ' ' },
      tasks: { type: 'number' },
      date: { type: 'date' },
      team: { type: 'category', in: [] },
      gone: { type: 'boolean', is: true },
    } as const;
    expect(filterEntries(entries, empty as never, columns, write)).toBe(entries);
  });

  it('lists the categories in the rows, unless you give them', () => {
    expect(getCategories(rows, columns[4])).toEqual([{ value: 'product' }, { value: 'support' }]);
    const options = [{ value: 'research' }];
    expect(getCategories(rows, { ...columns[4], options })).toBe(options);
  });
});

describe('searching', () => {
  const rows: Project[] = [
    { name: 'Yearly report', team: 'support', tasks: 1200, date: '2026-03-02' },
    { name: 'Monthly budget', team: 'product', tasks: 6, date: '2026-04-02' },
  ];
  const search = (text: string, own = columns) =>
    searchEntries(toEntries(rows), text, own, write).map(({ index }) => index);

  it('finds every word, in any column', () => {
    expect(search('report supp')).toEqual([0]);
    expect(search('report product')).toEqual([]);
  });

  it('looks through what people read', () => {
    expect(search('1,200')).toEqual([0]);
    expect(search('Apr')).toEqual([1]);
  });

  it('leaves out columns you say no to', () => {
    expect(search('support', columns.map((column) => ({ ...column, isSearchable: column.key !== 'team' })))).toEqual([]);
  });

  it('never matches across two cells', () => {
    expect(search('report1')).toEqual([]);
  });

  it('marks each match in the original text', () => {
    expect(splitBySearch('Crème brûlée', 'brulee cr')).toEqual([
      { text: 'Cr', isMatch: true },
      { text: 'ème ', isMatch: false },
      { text: 'brûlée', isMatch: true },
    ]);
    expect(splitBySearch('Budget', '')).toEqual([{ text: 'Budget', isMatch: false }]);
    expect(splitBySearch('ﬁre İstanbul', 'stan').filter((part) => part.isMatch)).toEqual([{ text: 'stan', isMatch: true }]);
  });
});

describe('writing', () => {
  it('writes each type in the language you give', () => {
    const german = createCellWriter({ locale: 'de', yes: 'Ja', no: 'Nein' });
    const row = { name: 'Report', tasks: 1234.5, date: '2026-03-02', isDone: false, team: 'research' };
    expect(columns.map((column) => german(row, column))).toEqual(['Report', '1.234,5', '02.03.2026', 'Nein', 'research']);
  });

  it('writes nothing for an empty value or an object', () => {
    expect(columns.map((column) => write({ name: null }, column))).toEqual(['', '', '', '', '']);
    expect(write({ name: {} } as never, columns[0])).toBe('');
  });

  it('uses your format and labels', () => {
    expect(write({ name: null, tasks: 6 }, { key: 'tasks', format: (value) => `Tasks ${value}` })).toBe('Tasks 6');
    const team = { ...columns[4], options: [{ value: 'research', label: 'Research team' }] };
    expect(write({ name: null, team: 'research' }, team)).toBe('Research team');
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
