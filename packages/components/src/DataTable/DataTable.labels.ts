import type { SortDirection } from '../table-data';

export interface DataTableLabels {
  /** Shown while rows load. */
  loading: string;

  /* ─── Search and filters ───── */
  /** Names the search field. Also shown in it. */
  search: string;
  /** On the button that opens the filters. */
  filters: (count: number) => string;
  /** On the button that closes them. */
  closeFilters: string;
  /** Takes out every filter and the search. */
  clearAll: string;
  /** Names the start of a range, such as "Cone from". */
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
  /** On the tag of a filter, such as "Kiln: Large". */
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
  loading: 'Loading rows.',

  search: 'Search',
  filters: (count) => (count ? `Filters (${count})` : 'Filters'),
  closeFilters: 'Done',
  clearAll: 'Clear all',
  from: (column) => `${column} from`,
  to: (column) => `${column} to`,
  least: 'From',
  most: 'To',
  any: 'Any',
  yes: 'Yes',
  no: 'No',
  between: (from, to) => `${from} to ${to}`,
  atLeast: (from) => `from ${from}`,
  atMost: (to) => `up to ${to}`,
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
