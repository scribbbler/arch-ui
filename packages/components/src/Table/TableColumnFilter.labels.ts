export interface TableColumnFilterLabels {
  /** What a screen reader calls the button. `count` is how many are chosen. */
  button: (column: string, count: number) => string;
  /** The title of the list. */
  title: (column: string) => string;
  /** The field that finds a choice in a long list. */
  search: string;
  /** Shown when nothing in the list matches the search. */
  noMatch: string;
  /** Takes out every choice, so that all rows come back. */
  clear: string;
  done: string;
}

export const DEFAULT_TABLE_COLUMN_FILTER_LABELS: TableColumnFilterLabels = {
  button: (column, count) => (count ? `Filter by ${column}, ${count} chosen` : `Filter by ${column}`),
  title: (column) => `Filter by ${column}`,
  search: 'Find in this list',
  noMatch: 'No matches. Try another word.',
  clear: 'Clear',
  done: 'Done',
};
