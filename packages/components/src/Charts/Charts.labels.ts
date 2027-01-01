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
  /** One band of a flow chart. */
  flow: (from: string, to: string) => string;
  /** How much of a step goes along one band, such as "40% of Website". */
  flowShare: (share: string, from: string) => string;
  /** What comes into a step of a flow chart, and what leaves it. */
  flowIn: string;
  flowOut: string;
  /** Tells people who use the keyboard how to move around a flow chart. */
  flowHint: string;
  /** Shown when some bands go back to an earlier step, and so are only in the table. */
  flowBack: (count: number) => string;
  /** A place that more than one group has, in a ranking. */
  tied: (place: string) => string;
  /** What a screen reader says for a place in a ranking. */
  place: (place: string, count: string) => string;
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
  flow: (from, to) => `${from} to ${to}`,
  flowShare: (share, from) => `${share} of ${from}`,
  flowIn: 'In',
  flowOut: 'Out',
  flowHint:
    'Use the up and down arrow keys to move between steps, and left and right for the bands that leave a step. Press Escape to close the details.',
  flowBack: (count) =>
    count === 1 ? 'One flow goes back to an earlier step. See it in the table.' : `${count} flows go back to earlier steps. See them in the table.`,
  tied: (place) => `${place}, tied`,
  place: (place, count) => `place ${place} of ${count}`,
  dotSize: (name) => `Bigger dots mean more: ${name}`,
};
