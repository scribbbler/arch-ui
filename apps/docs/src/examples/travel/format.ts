/** The day it is in these examples: Thursday 13 May 2027. Real dates would make the made-up bookings out of date. */
export const TODAY = new Date(2027, 4, 13);

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/* Counted without hours, so a night when the clock changes is still one night. */
const toDayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
export const countNights = (start: Date, end: Date) => toDayNumber(end) - toDayNumber(start);
export const isSameDay = (a: Date, b: Date) => toDayNumber(a) === toDayNumber(b);

const LOCALE = 'en-GB';
const shortDay = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' });
const longDay = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
const euros = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/* Some browsers write "Fri, 14 May" and others "Fri 14 May". */
const withoutComma = (text: string) => text.replace(',', '');

/** `Fri 14 May` */
export const formatDay = (date: Date) => withoutComma(shortDay.format(date));
/** `Friday 14 May` */
export const formatLongDay = (date: Date) => withoutComma(longDay.format(date));
/** `€142` */
export const formatPrice = (amount: number) => euros.format(amount);
/** `3 nights` */
export const formatCount = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** `1 h 10 min` */
export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(' ');
}
