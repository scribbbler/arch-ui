import { describe, expect, it, vi } from 'vitest';
import {
  addDays, addMonths, clampDay, compareDays, formatDay, formatTime, getDateExample, getDateInWords, getDayName, getDaysInMonth, getFirstDayOfWeek,
  getMonthGrid, getMonthNames, getMonthsBetween, getMonthTitle, getPattern, getWeekdayNames, isInRange, isRangeAllowed,
  isSameDay, isSameRange, makeDay, orderRange, parseDay, parseTime,
} from './dates';

const day = (year: number, month: number, date: number) => makeDay(year, month - 1, date);
const iso = (date: Date | null) => date && formatDay(date, 'YYYY-MM-DD');

describe('days', () => {
  it('knows short months and leap years', () => {
    expect([2024, 2025, 2000, 1900].map((year) => getDaysInMonth(year, 1))).toEqual([29, 28, 29, 28]);
    expect(iso(addMonths(day(2024, 1, 31), 1))).toBe('2024-02-29');
    expect(iso(addMonths(day(2024, 2, 29), 12))).toBe('2025-02-28');
    expect(iso(addMonths(day(2026, 1, 15), -1))).toBe('2025-12-15');
    expect(getMonthsBetween(day(2025, 11, 30), day(2026, 2, 1))).toBe(3);
  });

  it('makes days in the first century', () => {
    expect(day(26, 1, 1).getFullYear()).toBe(26);
  });

  it('counts every day once when the clocks change', () => {
    const days = Array.from({ length: 366 }, (_, index) => iso(addDays(day(2026, 1, 1), index)));
    expect(new Set(days).size).toBe(366);
    expect(days[365]).toBe('2027-01-01');
  });

  it('compares days and not times', () => {
    expect(isSameDay(new Date(2026, 2, 4, 1), new Date(2026, 2, 4, 23))).toBe(true);
    expect(compareDays(new Date(2026, 2, 4, 23), new Date(2026, 2, 5, 1))).toBeLessThan(0);
    expect(isSameDay(null, null)).toBe(false);
  });

  it('gives six weeks from the first day of the week', () => {
    for (const first of [0, 1, 6]) {
      const grid = getMonthGrid(2026, 1, first);
      expect(grid).toHaveLength(6);
      expect(grid.every((week) => week.length === 7 && week[0].getDay() === first)).toBe(true);
      expect(grid[0].some((date) => iso(date) === '2026-02-01')).toBe(true);
    }
  });
});

describe('limits and ranges', () => {
  const limits = { minDate: day(2026, 3, 4), maxDate: day(2026, 3, 20), isDateBlocked: (date: Date) => date.getDate() === 10 };

  it('turns a backwards range around, and takes one of a single day', () => {
    const range = orderRange(day(2026, 3, 9), day(2026, 3, 5));
    expect([iso(range.start), iso(range.end)]).toEqual(['2026-03-05', '2026-03-09']);
    expect(isRangeAllowed(day(2026, 3, 5), day(2026, 3, 5), limits)).toBe(true);
    expect(isInRange(day(2026, 3, 5), range)).toBe(true);
    expect(isInRange(day(2026, 3, 5), { start: day(2026, 3, 5), end: null })).toBe(false);
    expect(isSameRange(range, range)).toBe(true);
    expect(isSameRange({ start: null, end: null }, { start: null, end: null })).toBe(false);
  });

  it('refuses a blocked day inside, and days outside the limits', () => {
    expect(isRangeAllowed(day(2026, 3, 9), day(2026, 3, 11), limits)).toBe(false);
    expect(isRangeAllowed(day(2026, 3, 3), day(2026, 3, 5), limits)).toBe(false);
    expect(iso(clampDay(day(2026, 1, 1), limits))).toBe('2026-03-04');
    expect(iso(clampDay(day(2027, 1, 1), limits))).toBe('2026-03-20');
  });
});

describe('names', () => {
  it('speaks the language of the reader', () => {
    expect(getDayName(day(2026, 3, 4), 'en-GB')).toMatch(/^Wednesday,? 4 March 2026$/);
    expect(getMonthTitle(day(2026, 3, 4), 'fr')).toBe('mars 2026');
    expect(getMonthNames('de')[2]).toBe('März');
    expect(getWeekdayNames('en-US', 0).map(({ short }) => short)).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
    expect(getWeekdayNames('de', 1)[0].name).toBe('Montag');
  });

  it('knows the first day of the week', () => {
    expect(['en-US', 'en-GB', 'de', 'ar-EG', 'pt-BR'].map(getFirstDayOfWeek)).toEqual([0, 1, 1, 6, 0]);
  });

  it('knows it in a browser that does not', () => {
    const { Locale } = Intl;
    vi.stubGlobal('Intl', {
      ...Intl,
      Locale: class {
        region: string | undefined;
        constructor(tag: string) {
          this.region = new Locale(tag).maximize().region;
        }
        maximize() {
          return this;
        }
      },
    });
    expect(['en', 'en-GB', 'ar-EG', 'pt-BR'].map(getFirstDayOfWeek)).toEqual([0, 1, 6, 0]);
    vi.unstubAllGlobals();
  });

  it('writes a date in the order of the language', () => {
    expect(['en-US', 'en-GB', 'de', 'sv'].map(getPattern)).toEqual(['MM/DD/YYYY', 'DD/MM/YYYY', 'DD.MM.YYYY', 'YYYY-MM-DD']);
  });
});

describe('typed dates', () => {
  const now = day(2026, 3, 4);
  const read = (text: string, pattern = 'MM/DD/YYYY', locale = 'en-US') => iso(parseDay(text, pattern, locale, now));

  it.each([
    ['3/4/2026', '2026-03-04'],
    ['03-04-26', '2026-03-04'],
    ['3 4 85', '1985-03-04'],
    ['3/4', '2026-03-04'],
    ['03042026', '2026-03-04'],
    ['030426', '2026-03-04'],
    ['2026-03-04', '2026-03-04'],
    ['4 March', '2026-03-04'],
    ['mar 4, 2027', '2027-03-04'],
    ['2/29/2024', '2024-02-29'],
  ])('reads %s', (text, expected) => expect(read(text)).toBe(expected));

  it.each(['', 'tomorrow', '2/29/2026', '13/1/2026', '0/1/2026', '4', '1/2/3/4', '3/4/202', 'March'])('refuses "%s"', (text) =>
    expect(read(text)).toBeNull()
  );

  it('reads other languages and digits', () => {
    expect(read('4.3.26', 'DD.MM.YYYY', 'de')).toBe('2026-03-04');
    expect(read('4 août 2026', 'DD/MM/YYYY', 'fr')).toBe('2026-08-04');
    expect(read('٤/٣/٢٠٢٦', 'DD/MM/YYYY', 'ar')).toBe('2026-03-04');
  });

  it.each([
    ['es', 'mar 3 abril 2026', '2026-04-03'],
    ['es', 'martes 3 mar 2026', '2026-03-03'],
    ['es', '3 mar 2026', '2026-03-03'],
    ['es', '3 marz', '2026-03-03'],
    /* Tuesday the 10th, or March? */
    ['es', 'mar 10', null],
    ['es', 'mar 10 12', null],
    ['es', '3 marzo abril 2026', null],
    ['fr', 'mar. 7 avril 2026', '2026-04-07'],
    ['fr', 'mar 3 mars 2026', '2026-03-03'],
    ['fr', 'jui 4 2026', null],
    ['fr', '4 juil 2026', '2026-07-04'],
    ['fr', '4 juin 2026', '2026-06-04'],
    ['fr', 'jui 4 avril 2026', null],
    ['vi', 'tháng 10 26', null],
  ])('never guesses a month in %s: "%s"', (locale, text, expected) => {
    expect(read(text, 'DD/MM/YYYY', locale)).toBe(expected);
  });
});

describe('typed times', () => {
  it.each([
    ['9', '09:00'], ['930', '09:30'], ['9.30', '09:30'], ['9:30 pm', '21:30'], ['9pm', '21:00'], ['9 p.m.', '21:00'],
    ['21h30', '21:30'], ['12 am', '00:00'], ['12 pm', '12:00'], ['2115', '21:15'], ['09:30 AM', '09:30'],
  ])('reads %s', (text, expected) => expect(formatTime(parseTime(text) as number, '24')).toBe(expected));

  it.each(['', '25:00', '9:75', '13 pm', '0 am', 'noon', '9:3'])('refuses "%s"', (text) => expect(parseTime(text)).toBeNull());

  it('writes 12 hours', () => {
    expect([0, 545, 720, 1439].map((minutes) => formatTime(minutes, '12'))).toEqual(['12:00 AM', '09:05 AM', '12:00 PM', '11:59 PM']);
  });
});

describe('a date in words', () => {
  const day = makeDay(2026, 2, 4);

  it.each([
    ['en-US', 'March 4, 2026'],
    ['en-GB', '4 March 2026'],
    ['de', '4. März 2026'],
    ['ru', '4 марта 2026 г.'],
    ['pt-BR', '4 de março de 2026'],
  ])('has the month as a word in %s', (locale, written) => {
    expect(getDateInWords(day, locale)).toBe(written);
    expect(getDateExample(day, getPattern(locale), locale)).toBe(written);
  });

  it.each(['ar', 'bn', 'cs', 'da', 'de', 'el', 'en-GB', 'en-US', 'es', 'fa', 'fi', 'fr', 'he', 'hi', 'hu', 'id', 'it', 'ja', 'ko', 'lt', 'nl', 'pl', 'pt', 'ro', 'ru', 'sv', 'th', 'tr', 'uk', 'vi', 'zh'])(
    'can be typed as the example says in %s',
    (locale) => {
      for (let month = 0; month < 12; month += 1) {
        const date = makeDay(2026, month, 4);
        const pattern = getPattern(locale);
        expect(parseDay(getDateExample(date, pattern, locale), pattern, locale)).toEqual(date);
      }
    }
  );
});
