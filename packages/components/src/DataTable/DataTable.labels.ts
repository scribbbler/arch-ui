import type { SortDirection } from '../table-data';
import { TABLE_ANSWERS } from '../table-data/tableData.labels';
import { TABLE_LOADING } from '../Table/Table.labels';

export interface DataTableLabels {
  /** Shown while rows load. */
  loading: string;
  /** Shown when there are no rows. The `emptyState` prop takes more than words. */
  emptyState: string;

  /* ─── Search and filters ───── */
  /** Names the search field. Also shown in it. */
  search: string;
  /** On the button that opens the filters. */
  filters: (count: number) => string;
  /** On the button that closes them. */
  closeFilters: string;
  /** Takes out every filter and the search. */
  clearAll: string;
  /** Names the start of a range, such as "Tasks from". */
  from: (column: string) => string;
  /** Names the end of a range. */
  to: (column: string) => string;
  /** Shown in a field of a range. */
  least: string;
  most: string;
  /** For a yes or no column: both. */
  any: string;
  yes: string;
  no: string;
  /** On the tag of a filter with both ends, with only a start, and with only an end. */
  between: (from: string, to: string) => string;
  atLeast: (from: string) => string;
  atMost: (to: string) => string;
  /** The box that turns a filter around, and its tag. */
  exceptThese: string;
  except: (value: string) => string;
  /** Names the choice between days, weekdays, months and so on. */
  filterBy: (column: string) => string;
  /** The ways to filter a date, in that choice. */
  days: string;
  weekday: string;
  month: string;
  quarters: string;
  halves: string;
  year: string;
  time: string;
  /** One quarter, from 1 to 4, and one half, 1 or 2. */
  quarter: (quarter: number) => string;
  half: (half: number) => string;
  /** What screen readers say for the small bars above a range. */
  bars: (low: string, high: string, most: string) => string;
  /** On the tag of a filter, such as "Team: Design". */
  filter: (column: string, value: string) => string;

  /* ─── Rows ───── */
  /** How many rows there are. `total` is higher when a search or filter leaves some out. */
  rows: (matching: number, total: number) => string;
  noMatchTitle: string;
  noMatchText: string;
  /** Read by screen readers after people sort. */
  sorted: (column: string, direction: SortDirection) => string;

  /* ─── Selection ───── */
  /** Names the checkbox of one row. */
  selectRow: (row: string) => string;
  /** Names the checkbox in the header. */
  selectVisible: (count: number) => string;
  selectionColumn: string;
  /** `hidden` rows are on another page, or left out by a filter. */
  selected: (count: number, hidden: number) => string;
  /** Selects the rows on the other pages too. */
  selectAll: (count: number) => string;
  clearSelection: string;
  /** Names the bar with the actions. */
  selectionBar: string;
  actionsColumn: string;

  /* ─── Pages and widths ───── */
  pageSize: string;
  range: (first: number, last: number, total: number) => string;
  showMore: string;
  /** Names the edge people drag. */
  columnWidth: (column: string) => string;
}

const write = (count: number) => count.toLocaleString('en-US');
const countRows = (count: number) => `${write(count)} ${count === 1 ? 'row' : 'rows'}`;

export const DEFAULT_LABELS: DataTableLabels = {
  ...TABLE_LOADING,
  emptyState: 'No rows match the filter criteria defined.',

  search: 'Search',
  filters: (count) => (count ? `Filters (${count})` : 'Filters'),
  closeFilters: 'Done',
  clearAll: 'Clear all',
  from: (column) => `${column} from`,
  to: (column) => `${column} to`,
  least: 'From',
  most: 'To',
  any: 'Any',
  ...TABLE_ANSWERS,
  between: (from, to) => `${from} to ${to}`,
  atLeast: (from) => `from ${from}`,
  atMost: (to) => `up to ${to}`,
  exceptThese: 'All except these',
  except: (value) => `all except ${value}`,
  filterBy: (column) => `Filter ${column} by`,
  days: 'Days',
  weekday: 'Weekday',
  month: 'Month',
  quarters: 'Quarter',
  halves: 'Half year',
  year: 'Year',
  time: 'Time of day',
  quarter: (quarter) => `Quarter ${quarter}`,
  half: (half) => (half === 1 ? 'First half' : 'Second half'),
  bars: (low, high, most) => `From ${low} to ${high}. Most are ${most}.`,
  filter: (column, value) => `${column}: ${value}`,

  rows: (matching, total) => (matching < total ? `${write(matching)} of ${countRows(total)}` : countRows(total)),
  noMatchTitle: 'No matches',
  noMatchText: 'Try another word, or take out a filter.',
  sorted: (column, direction) =>
    direction === 'none' ? 'Back to the first order' : `Sorted by ${column}, ${direction === 'asc' ? 'up' : 'down'}`,

  selectRow: (row) => `Select ${row}`,
  selectVisible: (count) => (count === 1 ? 'Select 1 row' : `Select all ${write(count)} rows`),
  selectionColumn: 'Selection',
  selected: (count, hidden) => {
    if (!count) return 'Nothing selected';
    return hidden ? `${write(count)} selected, ${write(hidden)} not shown` : `${write(count)} selected`;
  },
  selectAll: (count) => `Select all ${write(count)}`,
  clearSelection: 'Clear',
  selectionBar: 'Selected rows',
  actionsColumn: 'Actions',

  pageSize: 'Rows per page',
  range: (first, last, total) => `${write(first)}–${write(last)} of ${write(total)}`,
  showMore: 'Show more',
  columnWidth: (column) => `Width of ${column}`,
};
