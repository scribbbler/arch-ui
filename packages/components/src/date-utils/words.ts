import { getDaysInMonth, makeDay } from './days';

/* Names, order and typed text for days and times, in the reader's language. The browser knows the
   words. Not part of the public API. See decisions/0031-build-dates-on-the-browser.md. */

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Making a formatter is slow, so each is made once. */
function getFormatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) {
    /* The grid is a Gregorian calendar, so its names must be too. */
    formatter = new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...options });
    formatters.set(key, formatter);
  }
  return formatter;
}

/* ─── First day of the week ──────────────────────────────────────────────────── */

/* Not every browser knows this. From the Unicode CLDR week data. All other places start on Monday. */
const SUNDAY = 'AG AS AU BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(' ');
const SATURDAY = 'AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ');

type WeekLocale = Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };

/** 0 for Sunday to 6 for Saturday. */
export function getFirstDayOfWeek(locale: string): number {
  const info = new Intl.Locale(locale) as WeekLocale;
  const known = info.getWeekInfo?.() ?? info.weekInfo;
  if (known) return known.firstDay % 7;
  const region = info.region ?? info.maximize().region ?? '';
  return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1;
}

/* ─── Names ──────────────────────────────────────────────────────────────────── */

export const getMonthNames = (locale: string) =>
  Array.from({ length: 12 }, (_, month) =>
    getFormatter(locale, { month: 'long' }).format(makeDay(2026, month, 1))
  );

/** The month and year as a heading, such as "March 2026". */
export const getMonthTitle = (date: Date, locale: string) =>
  getFormatter(locale, { month: 'long', year: 'numeric' }).format(date);

/** The names above the columns, from the first day of the week. */
export function getWeekdayNames(locale: string, firstDayOfWeek: number) {
  return Array.from({ length: 7 }, (_, index) => {
    /* 1 March 2026 was a Sunday. */
    const day = makeDay(2026, 2, 1 + firstDayOfWeek + index);
    const short = getFormatter(locale, { weekday: 'short' }).format(day).replace(/\.$/, '');
    return {
      name: getFormatter(locale, { weekday: 'long' }).format(day),
      short: /^en\b/.test(locale) ? short.slice(0, 2) : short,
    };
  });
}

/** The full name of a day, for screen readers, such as "Wednesday, March 4, 2026". */
export const getDayName = (date: Date, locale: string) =>
  getFormatter(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);

/** A date that nobody reads in two ways, such as "March 4, 2026". */
export const getDateInWords = (date: Date, locale: string) =>
  getFormatter(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);

/** The names as they stand beside a day. Some languages change them there, such as "4 марта". */
const getMonthNamesInDates = (locale: string) =>
  Array.from({ length: 12 }, (_, month) =>
    getFormatter(locale, { day: 'numeric', month: 'long', year: 'numeric' })
      .formatToParts(makeDay(2026, month, 1))
      .filter(({ type }) => type === 'month')
      .map(({ value }) => value)
      .join('')
  );

/* ─── Short dates ────────────────────────────────────────────────────────────── */

/** How a language writes a short date, such as DD.MM.YYYY. */
export const getPattern = (locale: string) =>
  getFormatter(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(makeDay(2026, 10, 25))
    .map(({ type, value }) => ({ day: 'DD', month: 'MM', year: 'YYYY' })[type as string] ?? value)
    .join('')
    /* Some languages add marks that only set the direction of the text. */
    .replace(/[\u200e\u200f\u061c]/g, '');

export const formatDay = (date: Date, pattern: string) =>
  pattern
    .replace('MM', String(date.getMonth() + 1).padStart(2, '0'))
    .replace('DD', String(date.getDate()).padStart(2, '0'))
    .replace('YYYY', String(date.getFullYear()));

/** Turns digits of other writing systems into 0 to 9. */
const toPlainDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) as number;
    let zero = code;
    /* Each system has its ten digits in a row. */
    while (code - zero < 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero -= 1;
    return String(code < 128 ? digit : code - zero);
  });

/** 26 is 2026 and 85 is 1985: up to 20 years ahead, and otherwise in the past. */
function toFullYear(year: number, thisYear: number) {
  const guess = Math.floor(thisYear / 100) * 100 + year;
  return guess > thisYear + 20 ? guess - 100 : guess;
}

/**
 * Finds the one month that the words can mean, or -1. In Spanish "mar" is March and Tuesday, and in
 * French "jui" is June and July, so it never takes the first that fits.
 */
function findMonth(words: string[], locale: string, hasFullYear: boolean): number {
  const lower = (name: string) => name.toLocaleLowerCase(locale);
  const months = [...getMonthNames(locale), ...getMonthNamesInDates(locale)].map(lower);
  const weekdays = getWeekdayNames(locale, 0).map(({ name }) => lower(name));
  const found = words
    .map((word) => ({
      fits: months.includes(word)
        ? [months.indexOf(word) % 12]
        : [...new Set(months.flatMap((name, index) => (name.startsWith(word) ? index % 12 : [])))],
      isWeekday: weekdays.some((name) => name.startsWith(word)),
    }))
    .filter(({ fits }) => fits.length);
  const sure = found.filter(({ isWeekday }) => !isWeekday);
  /* A day and a full year need a month too, so then the word can't be the weekday. */
  const used = sure.length || !hasFullYear ? sure : found;
  const shared = used.length ? used[0].fits.filter((month) => used.every(({ fits }) => fits.includes(month))) : [];
  return shared.length === 1 ? shared[0] : -1;
}

/**
 * Reads a date that someone typed. It takes any sign between the numbers, no sign at all, a short
 * year, no year, or the name of a month. Gives null for anything else, also for 30 February and
 * for a word that can mean two months.
 */
export function parseDay(text: string, pattern: string, locale: string, now = new Date()): Date | null {
  const plain = toPlainDigits(text).toLocaleLowerCase(locale).trim();
  let numbers: string[] = plain.match(/\d+/g) ?? [];
  const order = ['YYYY', 'MM', 'DD'].sort((a, b) => pattern.indexOf(a) - pattern.indexOf(b));
  const thisYear = now.getFullYear();
  let parts: { YYYY?: string; MM?: string; DD?: string } = {};

  const words = plain.match(/\p{L}{3,}/gu) ?? [];
  const month = findMonth(words, locale, numbers.some((number) => number.length === 4));

  if (month >= 0 && numbers.length <= 2) {
    const [first, second] = numbers;
    parts = first?.length === 4 ? { YYYY: first, DD: second } : { DD: first, YYYY: second };
    parts.MM = String(month + 1);
  } else {
    if (words.length) return null;
    const [only] = numbers;
    if (numbers.length === 1 && (only.length === 8 || only.length === 6)) {
      let at = 0;
      numbers = order.map((part) => {
        const size = part === 'YYYY' ? only.length - 4 : 2;
        at += size;
        return only.slice(at - size, at);
      });
    }
    const isYearFirst = numbers[0]?.length === 4;
    const used = numbers.length === 2 ? order.filter((part) => part !== 'YYYY') : isYearFirst ? ['YYYY', 'MM', 'DD'] : order;
    if (numbers.length !== used.length) return null;
    used.forEach((part, index) => {
      parts[part as 'DD'] = numbers[index];
    });
  }

  if (!parts.DD || !parts.MM || (parts.YYYY && ![2, 4].includes(parts.YYYY.length))) return null;
  const year = !parts.YYYY ? thisYear : parts.YYYY.length === 2 ? toFullYear(Number(parts.YYYY), thisYear) : Number(parts.YYYY);
  const [m, d] = [Number(parts.MM), Number(parts.DD)];
  if (m < 1 || m > 12 || d < 1 || d > getDaysInMonth(year, m - 1)) return null;
  return makeDay(year, m - 1, d);
}

/**
 * A date to copy into a field, with the month as a word. In a language where we can't read that
 * back, it is written like the dates in the field.
 */
export function getDateExample(date: Date, pattern: string, locale: string) {
  const inWords = getDateInWords(date, locale);
  return parseDay(inWords, pattern, locale)?.toDateString() === date.toDateString() ? inWords : formatDay(date, pattern);
}

/* ─── Times ──────────────────────────────────────────────────────────────────── */

/** Minutes since midnight as 09:30, or 09:30 AM. */
export function formatTime(minutes: number, format: '12' | '24'): string {
  const [hour, minute] = [Math.floor(minutes / 60), minutes % 60];
  const two = (value: number) => String(value).padStart(2, '0');
  if (format === '24') return `${two(hour)}:${two(minute)}`;
  return `${two(hour % 12 || 12)}:${two(minute)} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** For a server: 2026-03-14, or 2026-03-14T09:30 with the time. Where the reader is, and in no language. */
export function toPlainDate(date: Date | null, hasTime = false): string {
  if (!date || Number.isNaN(date.getTime())) return '';
  const pad = (part: number, length = 2) => String(part).padStart(length, '0');
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return hasTime ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

/** Reads a typed time, such as 9, 930, 9.30, 9:30 pm or 21h30, as minutes since midnight. */
export function parseTime(text: string): number | null {
  const plain = toPlainDigits(text).toLowerCase().replace(/\s+/g, '');
  const found = /^(\d{1,2})(?:[:.h,]?(\d{2}))?h?(am?|pm?|[ap]\.m\.?)?$/.exec(plain);
  if (!found) return null;
  let hour = Number(found[1]);
  const minute = Number(found[2] ?? 0);
  const half = found[3]?.[0];
  if (half && (hour < 1 || hour > 12)) return null;
  if (half) hour = (hour % 12) + (half === 'p' ? 12 : 0);
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}
