/* Work with whole days, in the time zone of the person's device. Not part of the public API.
   See decisions/0031-build-dates-on-the-browser.md.

   Days are compared by year, month and day, and never by milliseconds, because a day can have
   23 or 25 hours when the clocks change. */

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DayLimits {
  /** The first day people can choose. */
  minDate?: Date;
  /** The last day people can choose. */
  maxDate?: Date;
  /** Says that a day in between can't be chosen. */
  isDateBlocked?: (date: Date) => boolean;
}

/** Makes a day. A month or day that is too high or low goes on in the next or last month or year. */
export function makeDay(year: number, month: number, day: number): Date {
  const date = new Date(2000, 0, 1);
  /* new Date(26, 0, 1) would be in 1926. */
  date.setFullYear(year, month, day);
  return date;
}

export const toDay = (date: Date) => makeDay(date.getFullYear(), date.getMonth(), date.getDate());

/** A number that grows with the days, and is the same for every time on one day. */
const toNumber = (date: Date) => date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();

/** Below 0 if `a` is the earlier day, 0 if both are on the same day, and above 0 if `a` is later. */
export const compareDays = (a: Date, b: Date) => toNumber(a) - toNumber(b);
export const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && compareDays(a, b) === 0;
export const isSameMonth = (a: Date, b: Date) =>
  a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

export const getDaysInMonth = (year: number, month: number) => makeDay(year, month + 1, 0).getDate();

export const addDays = (date: Date, count: number) =>
  makeDay(date.getFullYear(), date.getMonth(), date.getDate() + count);

/** Moves a date by whole months. In a shorter month it takes the last day. */
export function addMonths(date: Date, count: number): Date {
  const first = makeDay(date.getFullYear(), date.getMonth() + count, 1);
  const last = getDaysInMonth(first.getFullYear(), first.getMonth());
  return makeDay(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last));
}

/** How many months `b` is after `a`. */
export const getMonthsBetween = (a: Date, b: Date) =>
  (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();

/** How many days a date is after the start of its week. */
export const getDaysIntoWeek = (date: Date, firstDayOfWeek: number) =>
  (date.getDay() - firstDayOfWeek + 7) % 7;

/** Six weeks of days, from the start of the week that the month begins in. Always six, so the height stays. */
export function getMonthGrid(year: number, month: number, firstDayOfWeek: number): Date[][] {
  const start = 1 - getDaysIntoWeek(makeDay(year, month, 1), firstDayOfWeek);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (__, day) => makeDay(year, month, start + week * 7 + day))
  );
}

/* ─── Limits ─────────────────────────────────────────────────────────────────── */

export const isWithinLimits = (date: Date, { minDate, maxDate }: DayLimits) =>
  !(minDate && compareDays(date, minDate) < 0) && !(maxDate && compareDays(date, maxDate) > 0);

export const isDayAllowed = (date: Date, limits: DayLimits) =>
  isWithinLimits(date, limits) && !limits.isDateBlocked?.(date);

export function clampDay(date: Date, { minDate, maxDate }: DayLimits): Date {
  if (minDate && compareDays(date, minDate) < 0) return minDate;
  if (maxDate && compareDays(date, maxDate) > 0) return maxDate;
  return date;
}

/**
 * The limits for one end of a range, when the other end can't change. That end can be before the
 * first day people can choose, such as the start of a rental that has begun.
 */
export function getLimitsBeside(day: Date, locked: 'start' | 'end', limits: DayLimits): DayLimits {
  const { minDate, maxDate, isDateBlocked } = limits;
  return {
    minDate: locked === 'start' && !(minDate && compareDays(minDate, day) > 0) ? day : minDate,
    maxDate: locked === 'end' && !(maxDate && compareDays(maxDate, day) < 0) ? day : maxDate,
    isDateBlocked:
      isDateBlocked &&
      ((date) => {
        const [first, last] = locked === 'start' ? [addDays(day, 1), date] : [date, addDays(day, -1)];
        for (let between = first; compareDays(between, last) <= 0; between = addDays(between, 1)) {
          if (isDateBlocked(between)) return true;
        }
        return false;
      }),
  };
}

/* ─── Ranges ─────────────────────────────────────────────────────────────────── */

/** Puts the earlier day first. */
export const orderRange = (a: Date, b: Date): { start: Date; end: Date } =>
  compareDays(a, b) <= 0 ? { start: a, end: b } : { start: b, end: a };

export const isInRange = (date: Date, { start, end }: DateRange) =>
  !!start && !!end && compareDays(date, start) >= 0 && compareDays(date, end) <= 0;

export const isSameRange = (a: DateRange, b: DateRange) =>
  isSameDay(a.start, b.start) && isSameDay(a.end, b.end);

/** Says whether every day from `a` to `b` can be chosen. */
export function isRangeAllowed(a: Date, b: Date, limits: DayLimits): boolean {
  const { start, end } = orderRange(a, b);
  if (!isWithinLimits(start, limits) || !isWithinLimits(end, limits)) return false;
  if (!limits.isDateBlocked) return true;
  for (let day = start; compareDays(day, end) <= 0; day = addDays(day, 1)) {
    if (limits.isDateBlocked(day)) return false;
  }
  return true;
}
