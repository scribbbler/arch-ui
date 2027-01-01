import { describe, expect, it } from 'vitest';
import { fillBox } from './boxes';
import { placeStops, planFlow } from './flow';
import { toPlaces } from './ranks';
import { foldSeries, toLegend, toNumber, toSeries, toShares, toHeading } from './data';
import { dateTicks, fromWall, parseDates, toWall } from './dates';
import { createDates, createNumbers } from './format';
import { linearScale, niceTicks, toBins } from './scales';
import { shorten, textWidth, wrap } from './text';

/** Reads dates that a test knows are right. */
function read(values: unknown[], timeZone?: string) {
  const parsed = parseDates(values, timeZone);
  if (!parsed) throw new Error('These are not dates');
  return { ...parsed, times: parsed.times.map((time) => time ?? NaN) };
}

/* Intl uses special spaces, which look the same in a failed test. */
const plain = (text: string | null) => text?.replace(/[\u00a0\u202f]/g, ' ');

describe('niceTicks', () => {
  it.each([
    [0, 42, 3, [0, 20, 40, 60]],
    [0, 100, 4, [0, 50, 100]],
    [-820, 1320, 4, [-1000, 0, 1000, 2000]],
    [0, 0.3, 3, [0, 0.1, 0.2, 0.3]],
    [0, 0, 4, [0, 0.5, 1]],
    [12, 12, 3, [0, 5, 10, 15]],
    [-7, -7, 2, [-10, -5, 0]],
  ])('from %d to %d, about %d', (low, high, count, expected) => {
    expect(niceTicks(low, high, { count, whole: false }).values).toEqual(expected);
  });

  it('never puts a tick between whole numbers', () => {
    expect(niceTicks(0, 2, { count: 8, whole: true }).values).toEqual([0, 1, 2]);
  });

  it.each([
    [0, Number.MAX_VALUE],
    [-Number.MAX_VALUE, Number.MAX_VALUE],
    [0, Number.MIN_VALUE],
    [1e15, 1e15 + 1],
    [1e300, 1.0000001e300],
  ])('stays finite and small from %d to %d', (low, high) => {
    const { values } = niceTicks(low, high, { count: 4 });
    expect(values.length).toBeLessThan(102);
    expect(values.length).toBeGreaterThan(0);
    expect(values.every(Number.isFinite)).toBe(true);
  });
});

describe('linearScale', () => {
  it('maps the ends and the middle', () => {
    const scale = linearScale(0, 10, 100, 0);
    expect([scale(0), scale(5), scale(10)]).toEqual([100, 50, 0]);
  });

  it('puts a scale without a length in the middle', () => {
    expect(linearScale(3, 3, 0, 80)(3)).toBe(40);
  });
});

describe('toBins', () => {
  it('counts every number once, with the highest in the last range', () => {
    const bins = toBins([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5);
    expect(bins.map((bin) => bin.count)).toEqual([2, 2, 2, 2, 3]);
  });

  it('makes one range when every number is the same', () => {
    expect(toBins([4, 4, 4])).toEqual([{ from: 3.5, to: 4.5, count: 3 }]);
  });

  it('puts decimals at the edge of a range in the right one', () => {
    const bins = toBins([0, 0.1, 0.2, 0.3, 0.4], 4);
    expect(bins.map((bin) => bin.count)).toEqual([1, 1, 1, 2]);
  });

  it('makes nothing out of nothing', () => {
    expect(toBins([])).toEqual([]);
  });
});

describe('data', () => {
  it.each([
    [0, 0],
    ['42', 42],
    ['', null],
    [' ', null],
    [null, null],
    [undefined, null],
    [NaN, null],
    [Infinity, null],
    ['n/a', null],
    [true, null],
    [10n, 10],
  ])('reads %s as %s', (value, expected) => {
    expect(toNumber(value)).toBe(expected);
  });

  it('keeps the color a group asks for, and gives the others the ones left', () => {
    const series = toSeries([], [{ key: 'a' }, { key: 'b', color: 1 }, 'c']);
    expect(series.map((item) => item.slot.color)).toEqual(['category-2', 'category-1', 'category-3']);
  });

  it('spreads groups with an order over the whole scale', () => {
    expect(toSeries([], ['a', 'b'] as const).map((item) => item.name)).toEqual(['a', 'b']);
    expect(toSeries([], ['a', 'b', 'c'], 'scale').map((item) => item.slot.color)).toEqual(['scale-1', 'scale-3', 'scale-5']);
  });

  const many = Array.from({ length: 11 }, (_, i) => `g${i}`);
  it('adds up the groups after the seventh, but not when one of them is missing', () => {
    const rows = [Object.fromEntries(many.map((name) => [name, 1])), Object.fromEntries(many.slice(0, 10).map((name) => [name, 1]))];
    const folded = foldSeries(toSeries(rows, many), 'Other');
    expect(folded).toHaveLength(8);
    expect(folded[7]).toMatchObject({ name: 'Other', values: [4, null] });
  });

  it('lists the gray groups once in the legend', () => {
    expect(toLegend(toSeries([], many), 'Other').map((item) => item.name)).toEqual([...many.slice(0, 8), 'Other']);
  });

  it('has no shares when a part is missing or below zero', () => {
    const rows = [{ a: 1, b: 3 }, { a: null, b: 3 }, { a: -1, b: 3 }, { a: 0, b: 0 }];
    expect(toShares(toSeries(rows, ['a', 'b'])).map((item) => item.values)).toEqual([
      [0.25, null, null, 0],
      [0.75, null, null, 0],
    ]);
  });
});

describe('dates', () => {
  it('reads a date without a time as the same day everywhere', () => {
    for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata']) {
      const dates = read(['2026-03-14'], zone);
      const writer = createDates(dates.times, dates.detail, 'en-US', dates.timeZone);
      expect(writer.inFull(dates.times[0])).toBe('Mar 14, 2026');
    }
  });

  it('tells months, days and times apart', () => {
    expect(parseDates(['2026-03'])?.detail).toBe('month');
    expect(parseDates(['2026-03-14'])?.detail).toBe('day');
    expect(parseDates(['2026-03-14T09:30'], 'UTC')?.detail).toBe('time');
  });

  it.each([[['March', 'April']], [['2026-02-31']], [['2026-13']], [[2024, 2025]], [[null]], [['2026-03-14T25:00']]])(
    'reads %j as names',
    (values) => {
      expect(parseDates(values)).toBeNull();
    }
  );

  it('keeps a missing date missing', () => {
    expect(parseDates(['2026-03', null])?.times[1]).toBeNull();
  });

  it('reads a time with an offset as that moment', () => {
    expect(parseDates(['2026-03-14T09:30+05:30'], 'Asia/Tokyo')?.times[0]).toBe(Date.UTC(2026, 2, 14, 4));
  });

  it('gets back to the same moment through the clock on the wall', () => {
    for (const zone of ['Europe/Paris', 'America/New_York', 'Asia/Kolkata', 'Australia/Lord_Howe'])
      for (let month = 0; month < 12; month++) {
        const time = Date.UTC(2026, month, 15, 12);
        expect(fromWall(toWall(time, zone), zone)).toBe(time);
      }
  });

  it('starts every day at midnight when the clocks change', () => {
    const zone = 'Europe/Paris';
    const { times } = dateTicks(Date.UTC(2026, 2, 27, 23), Date.UTC(2026, 2, 30, 22), 5, 'day', zone);
    /* 28 and 29 March start at 23:00 UTC, and 30 March at 22:00. The 29th has 23 hours. */
    expect(times.map((time) => new Date(time).toISOString())).toEqual([
      '2026-03-27T23:00:00.000Z',
      '2026-03-28T23:00:00.000Z',
      '2026-03-29T22:00:00.000Z',
      '2026-03-30T22:00:00.000Z',
    ]);
  });

  it('puts hours at the same places on the clock after the clocks go back', () => {
    const zone = 'Europe/Paris';
    const from = Date.UTC(2026, 9, 24, 22);
    const { times } = dateTicks(from, from + 13 * 36e5, 5, 'time', zone);
    expect(times.map((time) => new Date(toWall(time, zone)).getUTCHours())).toEqual([0, 3, 6, 9, 12]);
  });

  it('tells the two hours apart that share a time', () => {
    const times = [Date.UTC(2026, 9, 25, 0, 30), Date.UTC(2026, 9, 25, 1, 30)];
    const { inFull } = createDates(times, 'time', 'en-GB', 'Europe/Paris');
    expect(inFull(times[0])).not.toBe(inFull(times[1]));
  });

  it('handles the time that the clocks skip', () => {
    const [time] = read(['2026-03-29T02:30'], 'Europe/Paris').times;
    expect(new Date(toWall(time, 'Europe/Paris')).toISOString()).toBe('2026-03-29T03:30:00.000Z');
  });

  it('writes the year once, where it changes', () => {
    const { times, detail, timeZone } = read(['2025-11', '2025-12', '2026-01', '2026-02']);
    expect(createDates(times, detail, 'en-US', timeZone).axis(times, 'month')).toEqual([
      'Nov 2025',
      'Dec',
      'Jan 2026',
      'Feb',
    ]);
  });

  it.each([
    ['2026-01-01', '2026-01-02'],
    ['1900-01-01', '2100-01-01'],
    ['0001-01-01', '9999-12-31'],
  ])('finds a few ticks from %s to %s', (from, to) => {
    const { times } = dateTicks(Date.parse(from), Date.parse(to), 5, 'day', 'UTC');
    expect(times.length).toBeGreaterThan(0);
    expect(times.length).toBeLessThanOrEqual(12);
  });
});

describe('numbers', () => {
  it.each([
    ['en-US', 1234.5, '1,234.5'],
    ['de-DE', 1234.5, '1.234,5'],
    ['fr-FR', 1234.5, '1 234,5'],
    ['hi-IN', 1234567, '12,34,567'],
    ['ar-EG', 1234, '١٬٢٣٤'],
  ])('writes for %s', (locale, value, expected) => {
    expect(plain(createNumbers({}, locale).value(value))).toBe(expected);
  });

  it.each([
    [0.1 + 0.2, '0.3'],
    [-0, '0'],
    [0.00001234, '0.0000123'],
    [1.2e-9, '1.2E-9'],
    [4.5e18, '4.5E18'],
  ])('writes %d as %s', (value, expected) => {
    expect(createNumbers({}, 'en-US').value(value)).toBe(expected);
  });

  it('writes an axis in one style', () => {
    const { axis } = createNumbers({}, 'en-US');
    expect(axis(niceTicks(0, 9e9, { count: 3 }))).toEqual(['0', '5B', '10B']);
    expect(axis(niceTicks(0, 0.5, { count: 2 }))).toEqual(['0.0', '0.5']);
    expect(axis(niceTicks(0, 1e-4, { count: 1 }))[0]).toBe('0');
    expect(axis(niceTicks(0, 5e-7, { count: 1 }))).toEqual(['0E0', '5E-7']);
  });

  it('keeps numbers on an axis apart when short ones would look the same', () => {
    const { axis } = createNumbers({}, 'en-US');
    const texts = axis(niceTicks(1000100, 1000900, { count: 4 }));
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('writes money and percent', () => {
    const money = createNumbers({ style: 'currency', currency: 'EUR' }, 'en-US');
    expect(money.value(1240)).toBe('€1,240');
    expect(money.value(12.5)).toBe('€12.50');
    expect(money.short(12500)).toBe('€12.5K');
    expect(createNumbers({ style: 'percent' }, 'en-US').axis(niceTicks(0, 0.2, { count: 4 }))).toEqual([
      '0%', '5%', '10%', '15%', '20%',
    ]);
  });

  it('uses your own function everywhere', () => {
    const { value, short, axis } = createNumbers((n) => `${n} kg`, 'en-US');
    expect([value(3), short(3), ...axis(niceTicks(0, 1, { count: 1 }))]).toEqual(['3 kg', '3 kg', '0 kg', '1 kg']);
    expect(value(null)).toBeNull();
  });
});

describe('text', () => {
  it('knows that some letters are wider', () => {
    expect(textWidth('WWW', 12)).toBeGreaterThan(textWidth('iii', 12));
    expect(textWidth('会議資料', 12)).toBeGreaterThanOrEqual(48);
  });

  it('writes a heading from the key of a column', () => {
    expect(['month', 'first_visit', 'Folder', '_', 'élan'].map(toHeading)).toEqual(['Month', 'First visit', 'Folder', '_', 'Élan']);
  });

  it('shortens with three dots, and never cuts an emoji in half', () => {
    expect(shorten('Donaudampfschifffahrt', 60, 12)).toMatch(/^Donau.*…$/);
    expect(shorten('👩‍🎨👩‍🎨👩‍🎨👩‍🎨', 40, 12)).toBe('👩‍🎨👩‍🎨…');
    expect(shorten('Folder', 100, 12)).toBe('Folder');
  });

  it('breaks between words, over two lines at most', () => {
    expect(wrap('Office chairs', 60, 12)).toEqual(['Office', 'chairs']);
    expect(wrap('Floor lamps with shades and stands', 80, 12)).toHaveLength(2);
  });
});

/* ─── Boxes of a treemap ─────────────────────────────────────────────────────── */

describe('fillBox', () => {
  const whole = { x: 0, y: 0, width: 300, height: 200 };

  it.each([[[6, 6, 4, 3, 2, 2, 1]], [[1]], [[1, 5, 2, 9]], [[1e9, 1, 1e-9]], [Array.from({ length: 200 }, (_, i) => 200 - i)]])(
    'fills all of the space, by value: %j',
    (values) => {
      const boxes = fillBox(values, whole);
      const sum = values.reduce((total, value) => total + value, 0);
      boxes.forEach(({ x, y, width, height }, i) => {
        expect(width * height).toBeCloseTo((values[i] / sum) * 60000, 3);
        expect(x).toBeGreaterThanOrEqual(-1e-6);
        expect(y).toBeGreaterThanOrEqual(-1e-6);
        expect(x + width).toBeLessThanOrEqual(300 + 1e-6);
        expect(y + height).toBeLessThanOrEqual(200 + 1e-6);
      });
    }
  );

  it('makes boxes that are close to squares', () => {
    const shapes = fillBox([6, 6, 4, 3, 2, 2, 1], whole).map(({ width, height }) => Math.max(width / height, height / width));
    expect(Math.max(...shapes)).toBeLessThan(3);
  });
});

/* ─── Steps of a flow chart ──────────────────────────────────────────────────── */

describe('planFlow', () => {
  const plan = (...rows: [string, string, number][]) => planFlow(rows.map(([from, to, value]) => ({ from, to, value })));
  const columnOf = (result: ReturnType<typeof plan>) => Object.fromEntries(result.steps.map((step) => [step.name, step.column]));

  it('puts a step after everything that leads to it', () => {
    expect(columnOf(plan(['a', 'c', 1], ['a', 'b', 1], ['b', 'c', 1], ['c', 'd', 1]))).toEqual({ a: 0, b: 1, c: 2, d: 3 });
  });

  it('leaves out bands that close a circle', () => {
    const result = plan(['a', 'b', 1], ['b', 'c', 1], ['c', 'a', 1], ['b', 'b', 1]);
    expect(result.goingBack).toBe(2);
    expect(result.bands).toHaveLength(2);
    expect(plan(['a', 'a', 1]).steps).toEqual([]);
  });

  it('uncrosses bands', () => {
    const { steps } = plan(['a', 'y', 5], ['b', 'x', 5], ['c', 'y', 1]);
    const [left, right] = [0, 1].map((column) => steps.filter((step) => step.column === column).map((step) => step.name));
    expect(left.indexOf('a') < left.indexOf('b')).toBe(right.indexOf('y') < right.indexOf('x'));
  });

  it('gives every stop its own place, inside the picture', () => {
    const result = plan(['a', 'b', 5], ['b', 'c', 3], ['a', 'c', 2], ['z', 'c', 4], ['c', 'd', 9], ['a', 'd', 1]);
    const { scale, tops } = placeStops(result, 200, 16);
    for (const list of result.columns) {
      let end = 0;
      for (const stop of list) {
        expect(tops[stop]).toBeGreaterThanOrEqual(end - 1e-6);
        end = tops[stop] + result.stops[stop].amount * scale;
      }
      expect(end).toBeLessThanOrEqual(200 + 1e-6);
    }
    /* A band that skips a column has a stop of its own there. */
    expect(result.stops.length).toBeGreaterThan(result.steps.length);
  });
});

/* ─── Places in a ranking ────────────────────────────────────────────────────── */

describe('toPlaces', () => {
  it('shares a place for equal numbers, and skips the next', () => {
    expect(toPlaces([[5], [9], [5], [1], [null]], 'most-first').flat()).toEqual([2, 1, 2, 4, null]);
    expect(toPlaces([[5], [9], [5], [1]], 'least-first').flat()).toEqual([2, 4, 2, 1]);
  });
});
