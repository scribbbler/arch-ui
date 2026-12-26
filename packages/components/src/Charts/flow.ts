/* Works out where the steps and bands of a flow chart go. */

export interface Flow {
  from: string;
  to: string;
  value: number;
}

export interface Step {
  name: string;
  /** How far along the chart, from 0. */
  column: number;
  /** What comes in, and what leaves. */
  into: number;
  out: number;
  /** Numbers of bands, in the order they are drawn from top to bottom. */
  bandsIn: number[];
  bandsOut: number[];
}

export interface Band {
  from: number;
  to: number;
  value: number;
}

/** One stop of the drawing in one column: a step, or a band on its way past that column. */
interface Stop {
  column: number;
  amount: number;
  /** The band that passes here. Undefined for a step. */
  band?: number;
}

/** The part of a band between two columns that are side by side. */
interface Part {
  from: number;
  to: number;
  band: number;
}

export interface FlowPlan {
  /** Column by column, from top to bottom. */
  steps: Step[];
  bands: Band[];
  /** The steps, then the bands that pass a column. A step has the same number here as in `steps`. */
  stops: Stop[];
  parts: Part[];
  /** Numbers of stops, from top to bottom. */
  columns: number[][];
  /** How many flows go back to an earlier step. They have no place in a picture that goes one way. */
  goingBack: number;
}

/** How much a step holds. A step can lose some on the way, or start with more. */
export const amountOf = (step: Step) => Math.max(step.into, step.out);

const sumOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

/** How often stops move closer to what they are connected to. More rounds change little. */
const ROUNDS = 8;
/** Of the height, between steps. */
const MOST_FOR_SPACE = 0.6;

/** Merges flows between the same steps, and leaves out those that close a circle. */
function toBands(flows: Flow[]) {
  const names: string[] = [];
  const bands: Band[] = [];
  let goingBack = 0;
  const numberOf = (name: string) => {
    const known = names.indexOf(name);
    return known < 0 ? names.push(name) - 1 : known;
  };
  const leadsTo = (from: number, to: number): boolean => {
    const seen = [from];
    for (let i = 0; i < seen.length; i++) {
      if (seen[i] === to) return true;
      for (const band of bands) if (band.from === seen[i] && !seen.includes(band.to)) seen.push(band.to);
    }
    return false;
  };
  for (const { from, to, value } of flows) {
    if (from === to) {
      goingBack++;
      continue;
    }
    const [a, b] = [numberOf(from), numberOf(to)];
    const same = bands.find((band) => band.from === a && band.to === b);
    if (same) same.value += value;
    else if (leadsTo(b, a)) goingBack++;
    else bands.push({ from: a, to: b, value });
  }
  return { names, bands, goingBack };
}

/** Puts every step one column after the last step that leads to it. */
function toColumns(count: number, bands: Band[]): number[] {
  const column = new Array<number>(count).fill(0);
  for (let isMoving = true; isMoving; ) {
    isMoving = false;
    for (const { from, to } of bands)
      if (column[to] <= column[from]) {
        column[to] = column[from] + 1;
        isMoving = true;
      }
  }
  return column;
}

/** The middle of everything a stop is connected to on one side, or null without a connection. */
function pullOn(stop: number, parts: Part[], bands: Band[], near: 'from' | 'to', middleOf: (stop: number) => number): number | null {
  const far = near === 'to' ? 'from' : 'to';
  const own = parts.filter((part) => part[near] === stop);
  const sum = sumOf(own.map((part) => bands[part.band].value));
  return sum ? sumOf(own.map((part) => middleOf(part[far]) * bands[part.band].value)) / sum : null;
}

/** Orders every column so that few bands cross. */
function order(columns: number[][], stops: Stop[], parts: Part[], bands: Band[]) {
  const middle = stops.map(() => 0);
  const stack = (list: number[]) => {
    const sum = sumOf(list.map((stop) => stops[stop].amount)) || 1;
    let top = 0;
    for (const stop of list) {
      middle[stop] = (top + stops[stop].amount / 2) / sum;
      top += stops[stop].amount;
    }
  };
  columns.forEach(stack);
  for (let round = 0; round < ROUNDS; round++) {
    const isForward = round % 2 === 0;
    for (const list of isForward ? columns : [...columns].reverse()) {
      const pulls = new Map(
        list.map((stop) => [stop, pullOn(stop, parts, bands, isForward ? 'to' : 'from', (other) => middle[other]) ?? middle[stop]])
      );
      list.sort((a, b) => (pulls.get(a) ?? 0) - (pulls.get(b) ?? 0));
      stack(list);
    }
  }
}

export function planFlow(flows: Flow[]): FlowPlan {
  const { names, bands, goingBack } = toBands(flows);
  const column = toColumns(names.length, bands);
  const amounts = names.map((_, step) =>
    Math.max(...(['from', 'to'] as const).map((end) => sumOf(bands.filter((band) => band[end] === step).map((band) => band.value))))
  );

  const isUsed = (step: number) => amounts[step] > 0;
  const columns: number[][] = [];
  const stops: Stop[] = names.map((_, step) => ({ column: column[step], amount: amounts[step] }));
  stops.forEach((stop, i) => isUsed(i) && (columns[stop.column] ??= []).push(i));
  const parts: Part[] = [];
  /* A band that skips a column gets a stop there, so it goes around the steps and not behind them. */
  bands.forEach((band, i) => {
    let before = band.from;
    for (let at = column[band.from] + 1; at < column[band.to]; at++) {
      const stop = stops.push({ column: at, amount: band.value, band: i }) - 1;
      columns[at].push(stop);
      parts.push({ from: before, to: stop, band: i });
      before = stop;
    }
    parts.push({ from: before, to: band.to, band: i });
  });
  order(columns, stops, parts, bands);

  /* New numbers in the order people read, with the steps first. */
  const inOrder = columns.flat();
  const wanted = [...inOrder.filter((stop) => stop < names.length), ...inOrder.filter((stop) => stop >= names.length)];
  const numbers = new Map(wanted.map((old, now) => [old, now]));
  const now = (old: number) => numbers.get(old) ?? 0;
  const newColumns = columns.map((list) => list.map(now));
  const rank = new Map(newColumns.flatMap((list) => list.map((stop, i) => [stop, i])));
  const newParts = parts.map((part) => ({ ...part, from: now(part.from), to: now(part.to) }));
  const newBands = bands.map((band) => ({ ...band, from: now(band.from), to: now(band.to) }));
  const steps = wanted.slice(0, wanted.filter((stop) => stop < names.length).length).map((old, step): Step => {
    const list = (near: 'from' | 'to', far: 'from' | 'to') =>
      newParts
        .filter((part) => part[near] === step)
        .sort((a, b) => (rank.get(a[far]) ?? 0) - (rank.get(b[far]) ?? 0))
        .map((part) => part.band);
    const [bandsIn, bandsOut] = [list('to', 'from'), list('from', 'to')];
    const total = (own: number[]) => sumOf(own.map((band) => bands[band].value));
    return { name: names[old], column: column[old], into: total(bandsIn), out: total(bandsOut), bandsIn, bandsOut };
  });
  return { steps, bands: newBands, stops: wanted.map((old) => stops[old]), parts: newParts, columns: newColumns, goingBack };
}

/** How tall one unit is, and where every stop starts from the top. */
export function placeStops({ stops, parts, bands, columns }: FlowPlan, height: number, space: number): { scale: number; tops: number[] } {
  const most = Math.max(...columns.map((list) => list.length));
  /* Many small steps would leave no room for the steps themselves. */
  const between = most > 1 ? Math.min(space, (height * MOST_FOR_SPACE) / (most - 1)) : 0;
  const scale = Math.min(...columns.map((list) => (height - between * (list.length - 1)) / sumOf(list.map((stop) => stops[stop].amount))));
  const tall = stops.map((stop) => stop.amount * scale);
  const tops = stops.map(() => 0);

  /* Keeps the order and the space between them, and everything inside. */
  const settle = (list: number[], wanted: number[]) => {
    let end = 0;
    list.forEach((stop, i) => {
      tops[stop] = Math.max(end, wanted[i]);
      end = tops[stop] + tall[stop] + between;
    });
    let start = height;
    for (const stop of [...list].reverse()) {
      tops[stop] = Math.min(tops[stop], start - tall[stop]);
      start = tops[stop] - between;
    }
  };
  for (const list of columns) {
    let top = (height - sumOf(list.map((stop) => tall[stop])) - between * (list.length - 1)) / 2;
    settle(
      list,
      list.map((stop) => {
        const at = top;
        top += tall[stop] + between;
        return at;
      })
    );
  }
  for (let round = 0; round < ROUNDS; round++) {
    const isForward = round % 2 === 1;
    for (const list of isForward ? columns : [...columns].reverse())
      settle(
        list,
        list.map((stop) => {
          const pull = pullOn(stop, parts, bands, isForward ? 'to' : 'from', (other) => tops[other] + tall[other] / 2);
          return pull === null ? tops[stop] : pull - tall[stop] / 2;
        })
      );
  }
  return { scale, tops };
}
