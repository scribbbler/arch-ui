/* Number scales. No dependencies, no rounding to pixels: the charts do that. */

/** Removes the noise of binary fractions, so 0.1 * 3 is 0.3. */
const clean = (value: number) => Number(value.toPrecision(12));

/** The next round number after the largest one there is would be endless. */
const clamp = (value: number) => Math.max(-Number.MAX_VALUE, Math.min(Number.MAX_VALUE, value));

export interface Ticks {
  values: number[];
  step: number;
  /** The ends of the axis. */
  min: number;
  max: number;
}

interface TickOptions {
  /** About how many ticks fit. */
  count: number;
  /** Never puts a tick between two whole numbers. */
  whole?: boolean;
}

/** The next easy number to count in: 1, 2 or 5, with any number of zeros. */
function niceStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough));
  const share = rough / power;
  const factor = share <= 1.0001 ? 1 : share <= 2.0001 ? 2 : share <= 5.0001 ? 5 : 10;
  return factor * power;
}

/** Ticks at round numbers that reach past both ends of the values. */
export function niceTicks(low: number, high: number, { count, whole = false }: TickOptions): Ticks {
  let min = Math.min(low, high);
  let max = Math.max(low, high);
  if (min === max) {
    /* One value, or all the same. Zero stays on the axis if it is there. */
    if (min === 0) max = 1;
    else if (min > 0) min = Math.min(0, min);
    else max = 0;
  }
  /* Halved first, so the largest numbers there are don't overflow. */
  const rough = (max / 2 - min / 2) * (2 / Math.max(1, count));
  let step = niceStep(rough);
  if (!(step > 0) || !Number.isFinite(step)) step = max - min || 1;
  if (whole) step = Math.max(1, step);

  const first = Math.floor(clean(min / step));
  const last = Math.ceil(clean(max / step));
  const values: number[] = [];
  /* Counted, not added up, so a step too small to change the number can't loop forever. */
  for (let i = 0; i <= Math.min(last - first, 100); i++) values.push(clamp(clean((first + i) * step)) + 0);
  return { values, step, min: values[0], max: values[values.length - 1] };
}

/** Turns a value into a position. */
export function linearScale(min: number, max: number, from: number, to: number) {
  /* Halved, so the difference can't overflow. */
  const span = max / 2 - min / 2;
  return (value: number) => (span ? from + ((value / 2 - min / 2) / span) * (to - from) : (from + to) / 2);
}

export type Scale = ReturnType<typeof linearScale>;

export interface Bin {
  from: number;
  to: number;
  count: number;
}

/** Sorts numbers into ranges of equal width with round ends. */
export function toBins(values: number[], wanted?: number): Bin[] {
  if (!values.length) return [];
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const whole = values.every(Number.isInteger);
  /* Sturges' rule: more numbers, slightly more ranges. */
  const count = Math.max(1, Math.round(wanted ?? Math.log2(values.length) + 1));
  if (min === max) {
    const half = whole ? 0.5 : Math.abs(min) * 0.05 || 0.5;
    return [{ from: min - half, to: min + half, count: values.length }];
  }
  const { values: edges, step } = niceTicks(min, max, { count, whole });
  /* The highest value belongs in the last range, not in an empty one after it. */
  const bins = edges.slice(0, -1).map((from, i) => ({ from, to: edges[i + 1], count: 0 }));
  for (const value of values) {
    const index = Math.min(bins.length - 1, Math.max(0, Math.floor(clean((value - edges[0]) / step))));
    bins[index].count++;
  }
  return bins;
}
