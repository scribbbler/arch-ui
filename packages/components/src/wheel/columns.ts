import {
  addDays,
  clampDay,
  compareDays,
  formatTime,
  getDaysInMonth,
  getMonthNames,
  isDayAllowed,
  makeDay,
  type DayLimits,
} from '../date-utils/dates';
import type { WheelColumn } from './Wheel';

/* What is in the columns of a wheel. */

const HOUR = 60;
const DAY = 24 * HOUR;
const HALF_DAY = 12 * HOUR;
/** How many days the wheel has on each side of the chosen one. */
const YEAR = 365;
/** How many years the wheel has before and after this one, without limits. The same as a calendar. */
const YEARS = { before: 100, after: 20 };

const count = (length: number) => Array.from({ length }, (_, index) => index);
const twoDigits = (number: number) => String(number).padStart(2, '0');

/* ─── Time ───────────────────────────────────────────────────────────────────── */

export interface TimeColumnLabels {
  hour: string;
  minute: string;
  amPm: string;
}

interface TimeOptions {
  /** The chosen time, in minutes. */
  minutes: number;
  /** The first and the last minute that people can choose. */
  first?: number;
  last?: number;
  step: number;
  format: '12' | '24';
  labels: TimeColumnLabels;
  onPick: (minutes: number) => void;
}

/** The minutes of an hour that a step reaches, and the chosen one if it isn't one of them. */
function getMinuteOptions(step: number, chosen: number) {
  let distance = Math.max(1, Math.round(step));
  for (let rest = HOUR; rest > 0; ) [distance, rest] = [rest, distance % rest];
  const minutes = count(HOUR / distance).map((index) => index * distance);
  return minutes.includes(chosen) ? minutes : [...minutes, chosen].sort((a, b) => a - b);
}

/** The time closest to `wanted` that people can choose, or null when there is none. */
export function getNearestTime(wanted: number, { first = 0, last = DAY - 1, step }: Pick<TimeOptions, 'first' | 'last' | 'step'>) {
  const minutes = getMinuteOptions(step, 0);
  const times = count(24).flatMap((hour) => minutes.map((minute) => hour * HOUR + minute));
  const allowed = times.filter((time) => time >= first && time <= last);
  if (wanted >= first && wanted <= last && wanted < DAY) return wanted;
  return allowed.length > 0
    ? allowed.reduce((best, time) => (Math.abs(time - wanted) < Math.abs(best - wanted) ? time : best))
    : null;
}

export function getTimeColumns({ minutes, first = 0, last = DAY - 1, step, format, labels, onPick }: TimeOptions): WheelColumn[] {
  const hour = Math.floor(minutes / HOUR);
  const minute = minutes % HOUR;
  const options = getMinuteOptions(step, minute);
  const isAllowed = (from: number, to: number) => to >= first && from <= last;
  const pick = (wanted: number) => {
    const nearest = getNearestTime(wanted, { first, last, step });
    if (nearest !== null && nearest !== minutes) onPick(nearest);
  };
  const is12 = format === '12';
  const half = is12 ? Math.floor(hour / 12) * 12 : 0;
  const columns: WheelColumn[] = [
    {
      id: 'hour',
      label: labels.hour,
      options: count(is12 ? 12 : 24).map((index) => ({
        text: is12 ? twoDigits(index || 12) : twoDigits(index),
        isAllowed: isAllowed((half + index) * HOUR, (half + index) * HOUR + HOUR - 1),
      })),
      index: hour - half,
      onPick: (index) => pick((half + index) * HOUR + minute),
    },
    {
      id: 'minute',
      label: labels.minute,
      options: options.map((option) => ({
        text: twoDigits(option),
        isAllowed: isAllowed(hour * HOUR + option, hour * HOUR + option),
      })),
      index: options.indexOf(minute),
      onPick: (index) => pick(hour * HOUR + options[index]),
    },
  ];
  if (is12) {
    columns.push({
      id: 'amPm',
      label: labels.amPm,
      options: [0, HALF_DAY].map((from) => ({
        text: formatTime(from, '12').split(' ')[1],
        isAllowed: isAllowed(from, from + HALF_DAY - 1),
      })),
      index: half / 12,
      onPick: (index) => pick((minutes % HALF_DAY) + index * HALF_DAY),
    });
  }
  return columns.map((column) => ({ ...column, isTime: true }));
}

/* ─── Date ───────────────────────────────────────────────────────────────────── */

/** The day closest to `wanted` that people can choose, or null when there is none nearby. */
export function getNearestDay(wanted: Date, limits: DayLimits) {
  const start = clampDay(wanted, limits);
  for (let distance = 0; distance <= YEAR; distance += 1) {
    for (const day of [addDays(start, distance), addDays(start, -distance)]) {
      if (isDayAllowed(day, limits)) return day;
    }
  }
  return null;
}

interface DateOptions {
  date: Date;
  limits: DayLimits;
  locale: string;
  onPick: (date: Date) => void;
}

/** One column of days, such as "Sat, Mar 14". For next to a time. */
export function getDateColumn({ date, limits, locale, onPick, label, around }: DateOptions & {
  label: string;
  /** The middle of the column. It stays the same while people spin. */
  around: Date;
}): WheelColumn {
  const { minDate, maxDate } = limits;
  const first = minDate && compareDays(minDate, addDays(around, -YEAR)) > 0 ? minDate : addDays(around, -YEAR);
  const last = maxDate && compareDays(maxDate, addDays(around, YEAR)) < 0 ? maxDate : addDays(around, YEAR);
  const days: Date[] = [];
  for (let day = first; compareDays(day, last) <= 0; day = addDays(day, 1)) days.push(day);
  const words = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  /* The same day a year later needs its year, or two rows would look the same. */
  const withYear = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return {
    id: 'date',
    label,
    options: days.map((day) => ({
      text: (day.getFullYear() === around.getFullYear() ? words : withYear).format(day),
      isAllowed: isDayAllowed(day, limits),
    })),
    index: days.findIndex((day) => compareDays(day, date) === 0),
    onPick: (index) => {
      const nearest = getNearestDay(days[index], limits);
      if (nearest) onPick(nearest);
    },
  };
}

/** A column each for the day, the month and the year, in the order of the language. */
export function getDateColumns({ date, limits, locale, onPick, labels }: DateOptions & {
  labels: { day: string; month: string; year: string };
}): WheelColumn[] {
  const { minDate, maxDate } = limits;
  const [year, month, day] = [date.getFullYear(), date.getMonth(), date.getDate()];
  const today = new Date().getFullYear();
  const firstYear = Math.min(minDate?.getFullYear() ?? today - YEARS.before, year);
  const lastYear = Math.max(maxDate?.getFullYear() ?? today + YEARS.after, year);
  /* March 31 becomes the last day of a shorter month. */
  const pick = (toYear: number, toMonth: number, toDay: number) => {
    const nearest = getNearestDay(makeDay(toYear, toMonth, Math.min(toDay, getDaysInMonth(toYear, toMonth))), limits);
    if (nearest) onPick(nearest);
  };
  const touches = (from: Date, to: Date) =>
    (!maxDate || compareDays(from, maxDate) <= 0) && (!minDate || compareDays(to, minDate) >= 0);

  const columns: Record<string, WheelColumn> = {
    day: {
      id: 'day',
      label: labels.day,
      options: count(getDaysInMonth(year, month)).map((index) => ({
        text: String(index + 1),
        isAllowed: isDayAllowed(makeDay(year, month, index + 1), limits),
      })),
      index: day - 1,
      onPick: (index) => pick(year, month, index + 1),
    },
    month: {
      id: 'month',
      label: labels.month,
      options: getMonthNames(locale).map((text, index) => ({
        text,
        isAllowed: touches(makeDay(year, index, 1), makeDay(year, index, getDaysInMonth(year, index))),
      })),
      index: month,
      onPick: (index) => pick(year, index, day),
    },
    year: {
      id: 'year',
      label: labels.year,
      options: count(lastYear - firstYear + 1).map((index) => ({
        text: String(firstYear + index),
        isAllowed: touches(makeDay(firstYear + index, 0, 1), makeDay(firstYear + index, 11, 31)),
      })),
      index: year - firstYear,
      onPick: (index) => pick(firstYear + index, month, day),
    },
  };
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', year: 'numeric' })
    .formatToParts(date)
    .map((part) => columns[part.type])
    .filter(Boolean);
}
