import type { Slot } from './Slot';

/** One row of data, such as `{ month: 'March', bookings: 42 }`. */
export type ChartRow = object;

export interface ChartSeries {
  /** The name of the column in `data`. */
  key: string;
  /** What people read. Defaults to `key`. */
  name?: string;
  /** Always gives this group the same color, 1 to 8, whatever else is shown. */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

/** The columns to draw: one name, or a list of names or groups. */
export type ChartColumns = string | ChartSeries | readonly (string | ChartSeries)[];

/** How groups are colored. 'scale' is for groups with an order, such as levels. */
export type ChartColors = 'category' | 'scale';

export const MAX_GROUPS = 8;
const SCALE_STEPS = 5;

export const readCell = (row: ChartRow, key: string): unknown => (row as Record<string, unknown> | null)?.[key];

/** The words in a cell. Empty for anything else. */
export function readText(row: ChartRow, key: string): string {
  const value = readCell(row, key);
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

/** A number, or null for anything that is not one. Databases often send numbers as text. */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'bigint') return Number(value);
  const number = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number) ? number : null;
}

export interface Series {
  key: string;
  name: string;
  slot: Slot;
  values: (number | null)[];
  /** True for groups after the eighth. */
  isRest?: boolean;
}

/** Gives each group its color. A group keeps the one it asks for. */
function pickSlots(series: ChartSeries[], colors: ChartColors): Slot[] {
  if (series.length === 1 && !series[0].color) return [{ color: 'single', index: 0 }];
  if (colors === 'scale' && series.length <= SCALE_STEPS) {
    const step = series.length > 1 ? (SCALE_STEPS - 1) / (series.length - 1) : 0;
    return series.map((_, i) => ({ color: `scale-${1 + Math.round(i * step)}`, index: i }));
  }
  const taken = new Set(series.map((item) => item.color).filter(Boolean));
  let next = 1;
  return series.map((item): Slot => {
    if (item.color) return { color: `category-${item.color}`, index: item.color - 1 };
    while (taken.has(next as 1)) next++;
    const mine = next++;
    return mine <= MAX_GROUPS ? { color: `category-${mine}`, index: mine - 1 } : { color: 'rest', index: 0 };
  });
}

export function toSeries(data: readonly ChartRow[], columns: ChartColumns, colors: ChartColors = 'category'): Series[] {
  const list = (typeof columns === 'string' || 'key' in columns ? [columns] : columns).map((item) =>
    typeof item === 'string' ? { key: item } : item
  );
  const slots = pickSlots(list, colors);
  return list.map((item, i) => ({
    key: item.key,
    name: item.name ?? item.key,
    slot: slots[i],
    isRest: slots[i].color === 'rest',
    values: data.map((row) => toNumber(readCell(row, item.key))),
  }));
}

/** A heading for a column without a name of its own: 'first_visit' becomes 'First visit'. */
export function toHeading(key: string): string {
  const words = key.replace(/[_-]+/g, ' ').trim() || key;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Adds up every group after the seventh, when there are more than eight. Only right for parts of a whole. */
export function foldSeries(series: Series[], otherName: string): Series[] {
  if (series.length <= MAX_GROUPS) return series;
  const kept = series.slice(0, MAX_GROUPS - 1);
  const folded = series.slice(MAX_GROUPS - 1);
  return [
    ...kept,
    {
      key: '\u0000other',
      name: otherName,
      slot: { color: 'rest', index: 0 },
      isRest: true,
      values: folded[0].values.map((_, row) =>
        /* Part of a sum is not the sum. */
        folded.some((item) => item.values[row] === null) ? null : folded.reduce((sum, item) => sum + (item.values[row] ?? 0), 0)
      ),
    },
  ];
}

/** The runs of points without a missing one between them. */
export function toRuns(values: (number | null)[]): number[][] {
  const runs: number[][] = [];
  values.forEach((value, i) => {
    if (value === null) return;
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === i - 1) run.push(i);
    else runs.push([i]);
  });
  return runs;
}

/** Turns a row into shares of its sum. Null if a part is missing or below zero, because then there are no shares. */
export function toShares(series: Series[]): Series[] {
  const rows = series[0]?.values.length ?? 0;
  const sums = Array.from({ length: rows }, (_, row) =>
    series.reduce<number | null>((sum, { values }) => {
      const value = values[row];
      return sum === null || value === null || value < 0 ? null : sum + value;
    }, 0)
  );
  return series.map((item) => ({
    ...item,
    values: item.values.map((value, row) => {
      const sum = sums[row];
      return sum === null || value === null ? null : sum ? value / sum : 0;
    }),
  }));
}

/** What the legend lists. One group needs none, and the groups after the eighth share one entry. */
export function toLegend(series: Series[], otherName: string): { name: string; slot: Slot }[] {
  if (series.length < 2) return [];
  const rest = series.find((item) => item.isRest);
  const own = series.filter((item) => !item.isRest).map(({ name, slot }) => ({ name, slot }));
  return rest ? [...own, { name: otherName, slot: rest.slot }] : own;
}
