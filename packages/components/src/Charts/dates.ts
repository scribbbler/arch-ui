/* Dates on an axis. Works in one time zone, also when its clocks change. */

export type DateDetail = 'month' | 'day' | 'time';

export interface ParsedDates {
  /** The moment of each row, or null if the row has no date. */
  times: (number | null)[];
  /** The most exact thing every date says. */
  detail: DateDetail;
  /** Dates without a time are the same day everywhere, so they are read and written in UTC. */
  timeZone: string | undefined;
}

const ISO = /^(\d{4})-(\d{2})(?:-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,3})\d*)?)?\s*(Z|[+-]\d{2}:?\d{2})?)?)?$/;

const parts = new Map<string, Intl.DateTimeFormat>();
function partsIn(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? '';
  let format = parts.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      hourCycle: 'h23',
      era: 'short',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    parts.set(key, format);
  }
  return format;
}

/** What a clock on the wall shows at this moment, as if it were UTC. */
export function toWall(time: number, timeZone: string | undefined): number {
  if (timeZone === 'UTC') return time;
  const found: Record<string, string> = {};
  for (const { type, value } of partsIn(timeZone).formatToParts(time)) found[type] = value;
  const year = found.era.startsWith('B') ? 1 - Number(found.year) : Number(found.year);
  const wall = new Date(0);
  wall.setUTCFullYear(year, Number(found.month) - 1, Number(found.day));
  wall.setUTCHours(Number(found.hour), Number(found.minute), Number(found.second));
  return wall.getTime() + (((time % 1000) + 1000) % 1000);
}

/** The moment a clock on the wall shows this. A time the clocks skip becomes the one just after. */
export function fromWall(wall: number, timeZone: string | undefined): number {
  if (timeZone === 'UTC') return wall;
  const offsetAt = (time: number) => toWall(time, timeZone) - time;
  const day = 864e5;
  const before = offsetAt(wall - day);
  const after = offsetAt(wall + day);
  /* The first of the two when the clocks go back and an hour happens twice. */
  for (const offset of [Math.max(before, after), Math.min(before, after)]) {
    if (toWall(wall - offset, timeZone) === wall) return wall - offset;
  }
  return wall - before;
}

const isValidDate = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime());

/**
 * Reads a column of dates: Date objects, or text such as 2026-03, 2026-03-14 or
 * 2026-03-14T09:30. Returns null if anything in it is not a date, so the column holds names.
 */
export function parseDates(values: unknown[], timeZone?: string): ParsedDates | null {
  let detail: DateDetail = 'month';
  let hasMoments = false;
  const found = values.map((value) => {
    if (value === null || value === undefined || value === '') return null;
    if (value instanceof Date) {
      if (!isValidDate(value)) return null;
      hasMoments = true;
      return { time: value.getTime() };
    }
    const match = typeof value === 'string' ? value.trim().match(ISO) : null;
    if (!match) return undefined;
    const [, year, month, date, hour, minute, second, fraction, offset] = match;
    const wall = new Date(0);
    wall.setUTCFullYear(Number(year), Number(month) - 1, Number(date ?? 1));
    /* 2026-02-31 is a mistake, not the 3rd of March. */
    if (wall.getUTCMonth() !== Number(month) - 1) return undefined;
    if (date && detail === 'month') detail = 'day';
    if (hour === undefined) return { wall: wall.getTime() };
    wall.setUTCHours(Number(hour), Number(minute), Number(second ?? 0), Number((fraction ?? '0').padEnd(3, '0')));
    if (Number.isNaN(wall.getTime()) || Number(hour) > 24 || Number(minute) > 59) return undefined;
    hasMoments = true;
    if (!offset) return { wall: wall.getTime() };
    const [, sign, hours, minutes] = offset.match(/([+-])(\d{2}):?(\d{2})/) ?? ['', '+', '0', '0'];
    const shift = (Number(hours) * 60 + Number(minutes)) * 6e4;
    return { time: wall.getTime() - (sign === '-' ? -shift : shift) };
  });
  if (found.includes(undefined) || !found.some(Boolean)) return null;

  const zone = hasMoments ? timeZone : 'UTC';
  const times = found.map((entry) => {
    if (!entry) return null;
    return entry.time ?? fromWall(entry.wall ?? 0, zone);
  });
  if (hasMoments) {
    const walls = times.filter((time) => time !== null).map((time) => new Date(toWall(time, zone)));
    detail = walls.some((wall) => wall.getTime() % 864e5 !== 0) ? 'time' : 'day';
  }
  return { times, detail, timeZone: zone };
}

/* ─── Ticks ──────────────────────────────────────────────────────────────────── */

export type DateUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year';

const SECOND = 1e3;
const MINUTE = 6e4;
const HOUR = 36e5;
const DAY = 864e5;

/** Steps people count time in, with how long each roughly takes. */
const STEPS: [unit: DateUnit, every: number, about: number][] = [
  ...[1, 5, 15, 30].map((n): [DateUnit, number, number] => ['second', n, n * SECOND]),
  ...[1, 5, 15, 30].map((n): [DateUnit, number, number] => ['minute', n, n * MINUTE]),
  ...[1, 3, 6, 12].map((n): [DateUnit, number, number] => ['hour', n, n * HOUR]),
  ...[1, 2, 7, 14].map((n): [DateUnit, number, number] => ['day', n, n * DAY]),
  ...[1, 2, 3, 6].map((n): [DateUnit, number, number] => ['month', n, n * 30.4 * DAY]),
  ...[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].map((n): [DateUnit, number, number] => ['year', n, n * 365.25 * DAY]),
];

/** The tick at or before a time on the wall. */
function floorTo(wall: number, unit: DateUnit, every: number): number {
  const date = new Date(wall);
  if (unit === 'year') return new Date(0).setUTCFullYear(Math.floor(date.getUTCFullYear() / every) * every, 0, 1);
  if (unit === 'month')
    return new Date(0).setUTCFullYear(date.getUTCFullYear(), Math.floor(date.getUTCMonth() / every) * every, 1);
  if (unit === 'day') {
    /* Weeks start on a Monday, and 5 January 1970 was one. */
    const start = every % 7 === 0 ? 4 * DAY : 0;
    return Math.floor((wall - start) / (every * DAY)) * every * DAY + start;
  }
  const size = every * { second: SECOND, minute: MINUTE, hour: HOUR }[unit];
  return Math.floor(wall / size) * size;
}

function next(wall: number, unit: DateUnit, every: number): number {
  const date = new Date(wall);
  if (unit === 'year') return date.setUTCFullYear(date.getUTCFullYear() + every);
  if (unit === 'month') return date.setUTCMonth(date.getUTCMonth() + every);
  return wall + every * { second: SECOND, minute: MINUTE, hour: HOUR, day: DAY }[unit];
}

export interface DateTicks {
  times: number[];
  unit: DateUnit;
}

/** Ticks at round dates and times, at most `count` of them, all between the two ends. */
export function dateTicks(from: number, to: number, count: number, detail: DateDetail, timeZone?: string): DateTicks {
  const smallest = { time: 0, day: DAY, month: 28 * DAY }[detail];
  const wanted = (to - from) / Math.max(1, count);
  const [unit, every] =
    STEPS.find(([, , about]) => about >= wanted && about >= smallest) ?? STEPS[STEPS.length - 1];
  const times: number[] = [];
  let wall = floorTo(toWall(from, timeZone), unit, every);
  for (let i = 0; i < 1000; i++) {
    const time = fromWall(wall, timeZone);
    if (time > to) break;
    /* When the clocks go forward, two times on the wall are the same moment. */
    if (time >= from && time !== times[times.length - 1]) times.push(time);
    wall = next(wall, unit, every);
  }
  return { times, unit };
}
