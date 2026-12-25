export interface ChartLabels {
  /** The button that swaps the chart for a table. */
  showTable: string;
  /** The button that swaps the table for the chart. */
  showChart: string;
  loading: string;
  empty: string;
  error: string;
  /** Said and shown for a value that is missing. */
  noData: string;
  /** Everything after the eighth group, or the smallest slices of a pie. */
  other: string;
  /** The sum of a stack or a pie, and the bars of a waterfall that start at zero. */
  total: string;
  /** The column of a table, and the word for the share of a pie. */
  share: string;
  /** The column of a histogram's table that says how many. */
  count: string;
  /** The first column of a scatter chart's table, when the dots have no names. */
  dot: string;
  /** What a screen reader calls the picture. */
  chart: string;
  /** Tells people who use the keyboard how to move around. */
  keyboardHint: string;
  /** A range of a histogram. */
  range: (from: string, to: string) => string;
  /** What the size of a dot shows. */
  dotSize: (name: string) => string;
}

export const DEFAULT_CHART_LABELS: ChartLabels = {
  showTable: 'Show as table',
  showChart: 'Show as chart',
  loading: 'Loading chart',
  empty: 'Nothing to show yet',
  error: 'This chart didn’t load',
  noData: 'No data',
  other: 'Other',
  total: 'Total',
  share: 'Share',
  count: 'Count',
  dot: 'Dot',
  chart: 'chart',
  keyboardHint: 'Use the arrow keys to move between points. Press Escape to close the details.',
  range: (from, to) => `${from} to ${to}`,
  dotSize: (name) => `Bigger dots mean more: ${name}`,
};
